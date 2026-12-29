// In-memory copy of every collection + optimistic writes, queued one at a time per document.
import { claudeBackend, localBackend } from './backends.js';

export const COLLECTIONS = ['settings', 'products', 'skinlogs', 'journal', 'programs', 'sessions', 'meals', 'foods', 'body', 'photos', 'habits', 'habitlogs', 'sleep', 'goals'];
const data = Object.fromEntries(COLLECTIONS.map(c => [c, new Map()]));
const seen = new Set(), confirmed = new Set(), subs = new Set(), queue = new Map(), cache = new Map();
export const status = { phase: 'loading', slow: false, stale: false, error: null, failed: null, backend: null };

let raf = 0;
export const onChange = f => { subs.add(f); return () => subs.delete(f); };
export const emit = () => { cache.clear(); if (!raf) raf = requestAnimationFrame(() => { raf = 0; subs.forEach(f => f()); }); };
// Derived values are cached until the next data change.
export const memo = (name, fn) => (...a) => {
  const k = name + '|' + a.join('|');
  if (!cache.has(k)) cache.set(k, fn(...a));
  return cache.get(k);
};

export const get = (c, id) => data[c].get(id);
export const list = c => [...data[c]].map(([id, d]) => ({ ...d, id }));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const strip = ({ id, ...d }) => JSON.parse(JSON.stringify(d));

export function save(c, id, doc, wait = 0) {
  if (!confirmed.has(c)) { status.failed = { message: 'Still connecting to your saved data. That change was not saved.' }; emit(); return false; }
  const d = strip(doc);
  data[c].set(id, d); push(c, id, d, wait); emit();
  return true;
}
export const patch = (c, id, part, wait) => save(c, id, { ...get(c, id), ...part }, wait);
export function remove(c, id) {
  if (!confirmed.has(c)) return;
  data[c].delete(id); push(c, id, null, 0); emit();
}

function push(c, id, d, wait) {
  const k = c + '/' + id, q = queue.get(k) || { c, id };
  q.next = { d }; queue.set(k, q);
  clearTimeout(q.timer);
  if (!q.busy) q.timer = setTimeout(() => flush(k), wait);
}
// At most six writes travel at once, so a large restore does not hit rate limits.
let busy = 0; const waiting = [];
const enter = () => busy < 6 ? (busy++, Promise.resolve()) : new Promise(r => waiting.push(r));
const leave = () => { const n = waiting.shift(); n ? n() : busy--; };

async function flush(k) {
  const q = queue.get(k); if (!q || q.busy || !q.next) return;
  clearTimeout(q.timer);
  const { d } = q.next; q.next = null; q.busy = true;
  const b = status.backend, go = () => d ? b.set(q.c, q.id, d) : b.remove(q.c, q.id);
  await enter();
  try {
    for (let i = 0; ; i++) {
      try { await go(); break; } catch (e) {
        if (i > 2 || !/unavailable|resource_exhausted/.test(e?.code || '')) throw e;
        await new Promise(r => setTimeout(r, (400 + Math.random() * 600) * 2 ** i));
      }
    }
    q.busy = false;
    if (status.failed?.key === k) { status.failed = null; emit(); }
    if (q.next) flush(k); else queue.delete(k);
  } catch (e) {
    q.busy = false; q.next ??= { d };
    status.failed = { key: k, message: e?.code === 'quota_exceeded' ? 'Storage is full. Export a backup, then remove old photos or entries.' : 'Some changes are not saved yet.', retry: true };
    emit();
  } finally { leave(); }
}
export const flushAll = () => [...queue.keys()].forEach(flush);
export const pendingWrites = () => [...queue.values()].filter(q => q.next).map(q => [q.c, q.id, q.next.d]);
export const dismissFailure = () => { status.failed = null; emit(); };

export async function start(restore = []) {
  const slow = setTimeout(() => { status.slow = true; if (seen.size === COLLECTIONS.length && status.phase === 'loading') { status.phase = 'ready'; status.stale = true; } emit(); }, 1e4);
  try {
    status.backend = window.claude?.use ? await claudeBackend() : await localBackend();
    if (!status.backend) throw new Error('Sign in to Claude and open ASCEND again to reach your saved data.');
  } catch (e) { clearTimeout(slow); status.phase = 'error'; status.error = e?.message || 'Storage is not available.'; emit(); return; }
  for (const c of COLLECTIONS) status.backend.subscribe(c, (map, sure) => {
    for (const q of queue.values()) if (q.c === c && (q.next || q.busy)) { const cur = data[c].get(q.id); cur ? map.set(q.id, cur) : map.delete(q.id); }
    data[c] = map; seen.add(c); if (sure) confirmed.add(c);
    if (confirmed.size === COLLECTIONS.length) {
      clearTimeout(slow); status.stale = false; status.phase = 'ready';
      for (const [rc, id, d] of restore.splice(0)) d ? save(rc, id, d) : remove(rc, id);
    } else if (status.slow && seen.size === COLLECTIONS.length && status.phase === 'loading') { status.phase = 'ready'; status.stale = true; }
    emit();
  }, e => {
    clearTimeout(slow);
    if (status.phase === 'ready') status.failed = { message: 'Connection to your data was lost. Reopen ASCEND to keep saving.' };
    else { status.phase = 'error'; status.error = e?.message || 'Your data could not be loaded.'; }
    emit();
  });
}
addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flushAll());
addEventListener('pagehide', flushAll);
