// Interface state as plain JSON, so an app update can put an open form back exactly as it was.
import { emit } from '../core/store.js';
import { today } from '../core/dates.js';
export const ui = { route: 'today', date: null, sheet: null, tabs: {}, sub: null, toast: null, timer: null };
export const setUi = p => { Object.assign(ui, p); emit(); };
export const day = () => ui.date || today();                       // null means "today", also after midnight
export const setDay = d => setUi({ date: d === today() ? null : d });
export const go = (route, sub = null) => {
  setUi({ route, sub, sheet: null });
  if (location.hash.slice(1) !== route) location.hash = route;
  scrollTo(0, 0);
};
export const openSheet = (name, draft = {}) => setUi({ sheet: { name, draft: JSON.parse(JSON.stringify(draft)), key: Date.now() } });
export const closeSheet = () => setUi({ sheet: null });
export const setDraft = p => { if (ui.sheet) { Object.assign(ui.sheet.draft, p); emit(); } };
export const tab = (k, d) => ui.tabs[k] ?? d;
export const setTab = (k, v) => { ui.tabs[k] = v; emit(); };
let tt; let undoFn = null;
export const toast = (text, undo) => { clearTimeout(tt); undoFn = undo || null; setUi({ toast: { text, undo: !!undo } }); tt = setTimeout(() => setUi({ toast: null }), undo ? 6000 : 3000); };
export const runUndo = () => { undoFn?.(); undoFn = null; clearTimeout(tt); setUi({ toast: null }); };

/* Rest timer, kept as an end time so it stays right while the phone sleeps. */
let audio = null, tick = 0;
const KEY = 'ascend-timer';
const store = () => { try { ui.timer ? localStorage.setItem(KEY, JSON.stringify(ui.timer)) : localStorage.removeItem(KEY); } catch {} };
const loop = () => { clearInterval(tick); tick = setInterval(() => {
  if (!ui.timer) return clearInterval(tick);
  if (Date.now() >= ui.timer.end) { const late = Date.now() - ui.timer.end > 5000; ui.timer = null; store(); clearInterval(tick); if (!late) ring(); toast('Rest is over. Next set.'); }
  emit();
}, 250); };
export const startTimer = sec => {
  if (!sec) return;
  try { audio ??= new (self.AudioContext || self.webkitAudioContext)(); audio.resume(); } catch {}
  ui.timer = { end: Date.now() + sec * 1000, total: sec }; store(); emit(); loop();
};
export const extendTimer = s => { if (ui.timer) { ui.timer = { end: Math.max(Date.now(), ui.timer.end + s * 1000), total: Math.max(ui.timer.total + s, 1) }; store(); emit(); } };
export const stopTimer = () => { ui.timer = null; store(); emit(); };
export const resumeTimer = () => { try { const t = JSON.parse(localStorage.getItem(KEY)); if (t?.end > Date.now()) { ui.timer = t; loop(); } } catch {} };
function ring() {
  navigator.vibrate?.([200, 100, 200]);
  if (audio) [0, .22, .44].forEach((t, i) => { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t; o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(.18, at); g.gain.exponentialRampToValueAtTime(.001, at + .2); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + .22); });
}
