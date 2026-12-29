// Pure reads over the store: schedules, scores, streaks, records and weekly statistics.
import { get, list, memo } from './store.js';
import * as D from './dates.js';
import { MEASURES, POSITIVE, NEGATIVE } from './defaults.js';

export const settings = () => ({ weekFirst: 0, sleepTarget: 480, restDefault: 90, goals: {}, measures: [], ...get('settings', 'main') });
export const isSetUp = () => !!get('settings', 'main')?.startDate;
export const startDate = () => get('settings', 'main')?.startDate || D.today();
export const weekOf = d => D.weekStart(d, settings().weekFirst);
export const measures = () => [...MEASURES, ...settings().measures];
export const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
export const avg = a => { const b = a.filter(x => x != null); return b.length ? sum(b) / b.length : null; };
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

/* Schedules are dated versions, so changing one never rewrites past days. */
export const scheduleOn = (it, date) => { let v = null; for (const x of it.versions || []) if (x.from <= date) v = x; return v?.days || []; };
export const currentDays = it => it.versions?.at(-1)?.days || [];
export const withSchedule = (it, days, from = D.today()) => ({ ...it, versions: [...(it.versions || []).filter(v => v.from < from), { from, days: [...days].sort() }] });
export const alive = (it, date) => (it.versions?.[0]?.from || '9') <= date && (!it.ended || date < it.ended);
export const dueOn = (it, date) => alive(it, date) && scheduleOn(it, date).includes(D.dow(date));

/* Skincare */
export const products = r => list('products').filter(p => !p.ended && (!r || p.routine === r)).sort(byOrder);
export const routine = memo('routine', (date, r) => {
  const done = get('skinlogs', date)?.done || {};
  const all = list('products').filter(p => p.routine === r && alive(p, date)).sort(byOrder);
  const due = all.filter(p => dueOn(p, date)), n = due.filter(p => done[p.id]).length;
  const state = !due.length ? 'none' : n === due.length ? 'done' : date >= D.today() ? (n ? 'partial' : 'open') : n ? 'partial' : 'missed';
  return { due, extra: all.filter(p => !dueOn(p, date)), done, n, total: due.length, pct: due.length ? n / due.length : null, state };
});
export const activeUse = (p, days) => D.range(D.add(D.today(), 1 - days), days).filter(d => get('skinlogs', d)?.done?.[p.id]);

/* Workouts */
export const exKey = n => n.trim().toLowerCase().replace(/\s+/g, ' ');
export const e1rm = (w, r) => !w || !r ? 0 : r === 1 ? w : w * (1 + r / 30);
export const doneSets = e => e.sets.filter(s => s.done && s.r > 0);
export const volume = s => sum(s.exercises.flatMap(e => doneSets(e).map(x => (x.w || 0) * x.r)));
export const sessions = memo('sessions', () => list('sessions').filter(s => s.finished).sort((a, b) => a.date.localeCompare(b.date) || a.started - b.started));
export const activeSession = () => list('sessions').filter(s => !s.finished).sort((a, b) => b.started - a.started)[0];
export const activeProgram = () => list('programs').find(p => p.active);
export const plannedDay = date => activeProgram()?.days.find(d => d.days?.includes(D.dow(date)));
const statsOf = sets => ({ top: Math.max(0, ...sets.map(s => s.w || 0)), e1: Math.max(0, ...sets.map(s => e1rm(s.w, s.r))), reps: Math.max(0, ...sets.map(s => s.r)), vol: sum(sets.map(s => (s.w || 0) * s.r)) });
export const exHistory = memo('exHistory', () => {
  const m = new Map();
  for (const s of sessions()) for (const e of s.exercises) {
    const sets = doneSets(e); if (!sets.length) continue;
    const k = exKey(e.name); if (!m.has(k)) m.set(k, { name: e.name, rows: [] });
    m.get(k).rows.push({ date: s.date, session: s.id, sets, ...statsOf(sets) });
  }
  return m;
});
export const lastPerformance = (name, exceptSession) => exHistory().get(exKey(name))?.rows.filter(r => r.session !== exceptSession).at(-1);
export const best = (name, exceptSession) => {
  const rows = exHistory().get(exKey(name))?.rows.filter(r => r.session !== exceptSession) || [];
  return rows.length ? { top: Math.max(...rows.map(r => r.top)), e1: Math.max(...rows.map(r => r.e1)), reps: Math.max(...rows.map(r => r.reps)) } : null;
};
// A set is a record when it beats every earlier session: by estimated 1RM, or by reps when no weight is used.
export const isPR = (set, b) => !!b && set.r > 0 && (b.top > 0 ? set.w > 0 && e1rm(set.w, set.r) > b.e1 + 0.01 : !set.w && set.r > b.reps);
export const records = memo('records', () => {
  const out = [];
  for (const { name, rows } of exHistory().values()) {
    let b = null;
    for (const r of rows) {
      if (b) { const p = r.sets.filter(s => isPR(s, b)).sort((x, y) => e1rm(y.w, y.r) - e1rm(x.w, x.r) || y.r - x.r)[0]; if (p) out.push({ name, date: r.date, w: p.w || 0, r: p.r, gain: b.top > 0 ? e1rm(p.w, p.r) / b.e1 - 1 : p.r / b.reps - 1 }); }
      b = b ? { top: Math.max(b.top, r.top), e1: Math.max(b.e1, r.e1), reps: Math.max(b.reps, r.reps) } : { top: r.top, e1: r.e1, reps: r.reps };
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
});
export const setLabel = s => s.w ? `${s.w} kg × ${s.r}` : `${s.r} reps`;

/* Nutrition */
export const macros = (f, amount) => { const k = amount / (f.per || 100), r = x => Math.round((x || 0) * k * 10) / 10; return { kcal: Math.round((f.kcal || 0) * k), p: r(f.p), c: r(f.c), f: r(f.f) }; };
export const meals = date => get('meals', date)?.items || [];
export const totals = memo('totals', date => { const m = meals(date); return { n: m.length, kcal: sum(m.map(x => x.kcal)), p: sum(m.map(x => x.p)), c: sum(m.map(x => x.c)), f: sum(m.map(x => x.f)) }; });

/* Sleep, journal, habits */
export const sleepMinutes = s => s ? s.duration ?? spanMinutes(s.bed, s.wake) : null;
export const spanMinutes = (a, b) => { if (!a || !b) return null; const t = x => { const [h, m] = x.split(':').map(Number); return h * 60 + m; }; return (t(b) - t(a) + 1440) % 1440; };
export const hasText = o => Object.values(o || {}).some(v => v?.trim?.());
export const journaled = date => { const j = get('journal', date); return !!j && (!!j.mood || hasText(j.pos) || hasText(j.neg) || !!j.note?.trim()); };
export const habits = () => list('habits').filter(h => !h.ended).sort(byOrder);
export const habitDone = (h, date) => {
  const v = get('habitlogs', date)?.done?.[h.id];
  if (v != null) return v;
  if (h.auto === 'workout') return sessions().some(s => s.date === date);
  if (h.auto === 'sleep') return (sleepMinutes(get('sleep', date)) ?? 0) >= settings().sleepTarget;
  return false;
};
export const habitsOn = memo('habitsOn', date => { const due = list('habits').filter(h => dueOn(h, date)).sort(byOrder), n = due.filter(h => habitDone(h, date)).length; return { due, n, total: due.length, pct: due.length ? n / due.length : null }; });

/* Day score: the plain average of everything that applied that day. */
export const dayParts = memo('dayParts', date => {
  if (date < startDate() || date > D.today()) return [];
  const am = routine(date, 'am'), pm = routine(date, 'pm'), h = habitsOn(date), plan = plannedDay(date), trained = sessions().some(s => s.date === date);
  return [
    ['am', am.pct], ['pm', pm.pct], ['habits', h.pct], ['workout', plan || trained ? +trained : null],
    ['nutrition', +(totals(date).n > 0)], ['journal', +journaled(date)], ['sleep', +!!get('sleep', date)],
  ].filter(x => x[1] != null).map(([key, pct]) => ({ key, pct }));
});
export const dayScore = date => { const p = dayParts(date); return p.length ? avg(p.map(x => x.pct)) : null; };

/* test(date) returns true, false, or null when the day does not count. An unfinished today never breaks a streak. */
export function streak(test) {
  let n = 0; const t = D.today(), min = startDate();
  for (let d = t; d >= min; d = D.add(d, -1)) { const v = test(d); if (v) n++; else if (v === false && d !== t) break; }
  return n;
}
export function bestStreak(test) {
  let n = 0, b = 0; const t = D.today();
  for (let d = startDate(); d <= t; d = D.add(d, 1)) { const v = test(d); if (v) b = Math.max(b, ++n); else if (v === false && d !== t) n = 0; }
  return b;
}
const full = r => d => { const x = routine(d, r); return x.total ? x.state === 'done' : null; };
export const habitTest = h => d => dueOn(h, d) ? habitDone(h, d) : null;
export const TESTS = {
  am: full('am'), pm: full('pm'), journal: journaled, nutrition: d => totals(d).n > 0, sleep: d => !!get('sleep', d),
  workout: d => sessions().some(s => s.date === d) ? true : plannedDay(d) ? false : null,
};
export const streaks = memo('streaks', () => [['am', 'Morning routine'], ['pm', 'Evening routine'], ['workout', 'Planned workouts'], ['nutrition', 'Food log'], ['journal', 'Journal'], ['sleep', 'Sleep log']]
  .map(([k, label]) => ({ k, label, n: streak(TESTS[k]) }))
  .concat(habits().map(h => ({ k: 'habits', label: h.name, n: streak(habitTest(h)) }))).filter(s => s.n > 0).sort((a, b) => b.n - a.n));

/* Body */
export const series = memo('series', id => list('body').filter(b => b[id] != null).map(b => ({ x: b.id, y: b[id] })).sort((a, b) => a.x.localeCompare(b.x)));
export const change = (id, days) => {
  const s = series(id), last = s.at(-1); if (!last) return null;
  const from = D.add(last.x, -days), before = s.filter(p => p.x <= from).at(-1);
  return before ? { d: last.y - before.y, since: before.x } : null;
};

/* Week */
export const rate = (days, test) => { const v = days.map(test).filter(x => x != null); return v.length ? { n: v.filter(Boolean).length, of: v.length, pct: v.filter(Boolean).length / v.length } : null; };
export const week = memo('week', start => {
  const t = D.today(), all = D.range(start, 7), days = all.filter(d => d <= t && d >= startDate());
  const done = sessions().filter(s => all.includes(s.date));
  const logged = days.filter(d => totals(d).n), T = logged.map(totals), nights = all.map(d => get('sleep', d)).filter(Boolean), js = all.map(d => get('journal', d)).filter(Boolean);
  const w = series('weight'), inWeek = w.filter(p => p.x >= start && p.x <= all[6]), prev = w.filter(p => p.x < start).at(-1);
  const hs = list('habits').map(h => ({ h, r: rate(days, habitTest(h)) })).filter(x => x.r);
  return {
    start, all, days, score: avg(days.map(dayScore)), scores: all.map(dayScore),
    am: rate(days, TESTS.am), pm: rate(days, TESTS.pm), sessions: done, volume: sum(done.map(volume)), planned: all.filter(plannedDay).length,
    records: records().filter(r => all.includes(r.date)), logged: logged.length, kcal: avg(T.map(x => x.kcal)), p: avg(T.map(x => x.p)), c: avg(T.map(x => x.c)), f: avg(T.map(x => x.f)),
    weight: inWeek.length ? { last: inWeek.at(-1).y, d: prev ? inWeek.at(-1).y - prev.y : inWeek.length > 1 ? inWeek.at(-1).y - inWeek[0].y : null } : null,
    sleep: avg(nights.map(sleepMinutes)), sleepQ: avg(nights.map(n => n.quality)), nights: nights.length,
    habits: hs, habitRate: hs.length ? sum(hs.map(x => x.r.n)) / sum(hs.map(x => x.r.of)) : null,
    mood: avg(js.map(j => j.mood)), energy: avg(js.map(j => j.energy)), stress: avg(js.map(j => j.stress)),
    goals: list('goals').filter(g => g.done && all.includes(g.doneAt)),
  };
});

/* Reflection: what the entries of a week have in common, stated only from what was written. */
const STOP = new Set('about after again also and any are because been before being but can could day did didnt does doing done dont down each few for from get got had has have having her him his how into its just like made make more most much not now off one only our out over really she should some still than that the their them then there they this today too try very was way well went were what when which who will with work would you your אבל אותי אותו אחרי אני אם את אז גם הוא היא היה היום היתה הייתה הייתי הכל הם זה זאת יותר כי כל כמו לא לי ליום מאוד מה מאד מתי עוד על עם פחות קצת רק של שלי שהיה שלא'.split(' '));
const texts = (days, side, keys) => days.flatMap(d => keys.map(([k]) => ({ d, k, t: get('journal', d)?.[side]?.[k]?.trim() }))).filter(x => x.t);
const themes = rows => {
  const m = new Map();
  for (const { d, t } of rows) for (const w of new Set(t.toLowerCase().match(/[\p{L}']{3,}/gu) || [])) if (!STOP.has(w)) m.set(w, (m.get(w) || new Set()).add(d));
  return [...m].filter(x => x[1].size > 1).sort((a, b) => b[1].size - a[1].size).slice(0, 4).map(([w, s]) => ({ w, n: s.size }));
};
export const reflection = memo('reflection', start => {
  const days = D.range(start, 7), pos = texts(days, 'pos', POSITIVE), neg = texts(days, 'neg', NEGATIVE), entries = days.filter(journaled);
  const moods = entries.map(d => ({ d, m: get('journal', d).mood })).filter(x => x.m), hi = [...moods].sort((a, b) => b.m - a.m);
  // Sleep and mood over the last 30 days, only when both groups have at least three days.
  const pairs = D.range(D.add(start, -23), 30).map(d => [sleepMinutes(get('sleep', d)), get('journal', d)?.mood]).filter(x => x[0] != null && x[1]);
  const a = pairs.filter(x => x[0] >= 420).map(x => x[1]), b = pairs.filter(x => x[0] < 420).map(x => x[1]);
  return { entries, pos, neg, posThemes: themes(pos), negThemes: themes(neg), best: hi[0], worst: hi.length > 1 && hi.at(-1).m < hi[0].m ? hi.at(-1) : null, sleepMood: a.length > 2 && b.length > 2 ? { long: avg(a), short: avg(b), n: pairs.length } : null };
});
