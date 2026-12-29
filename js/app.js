// Shell: navigation, routing, sheets, toasts, rest timer and loading states.
import { render, useErrorBoundary } from '../vendor/preact-htm.js';
import { html, Icon, Btn, IconBtn, Sheet, useState, useEffect } from './ui/kit.js';
import { ui, setUi, go, openSheet, setDay, runUndo, extendTimer, stopTimer, resumeTimer } from './ui/state.js';
import { start, status, onChange, emit, flushAll, dismissFailure, pendingWrites } from './core/store.js';
import * as D from './core/dates.js';
import { isSetUp } from './core/model.js';
import * as today from './views/today.js';
import * as skincare from './views/skincare.js';
import * as photos from './views/photos.js';
import * as journal from './views/journal.js';
import * as workouts from './views/workouts.js';
import * as nutrition from './views/nutrition.js';
import * as body from './views/body.js';
import * as habits from './views/habits.js';
import * as sleep from './views/sleep.js';
import * as goals from './views/goals.js';
import * as report from './views/report.js';
import * as prefs from './views/preferences.js';
import * as calculator from './views/calculator.js';

// To add a section: write its view, then add one line here.
const ROUTES = [
  ['today', 'Today', 'home', today.Today, 'ember'], ['workouts', 'Training', 'dumbbell', workouts.Workouts, 'orange'], ['nutrition', 'Nutrition', 'food', nutrition.Nutrition, 'teal'],
  ['skincare', 'Skincare', 'drop', skincare.Skincare, 'rose'], ['habits', 'Habits', 'check', habits.Habits, 'gold'], ['journal', 'Journal', 'book', journal.Journal, 'violet'], ['sleep', 'Sleep', 'moon', sleep.Sleep, 'blue'],
  ['body', 'Body', 'ruler', body.Body, 'green'], ['goals', 'Goals', 'flag', goals.Goals, 'red'], ['report', 'Weekly report', 'chart', report.Report, 'ember'], ['preferences', 'Preferences', 'gear', prefs.Preferences, 'muted'],
];
const MoreSheet = () => html`<${Sheet} title="All sections"><div class="menu">${ROUTES.slice(3).map(([k, l, i, , c]) => html`<button type="button" key=${k} style=${`--c:var(--${c})`} onClick=${() => go(k)}><${Icon} n=${i} s=${24}/><span>${l}</span></button>`)}</div></${Sheet}>`;
const SHEETS = Object.assign({ more: MoreSheet }, ...[today, skincare, photos, journal, workouts, nutrition, body, habits, sleep, goals, prefs, calculator].map(m => m.sheets));

const Timer = () => { const t = ui.timer; if (!t) return null; const left = t.end - Date.now(); return html`<div class="timer" role="timer" aria-label="Rest timer"><i style=${`width:${Math.max(0, Math.min(100, left / t.total / 10))}%`}></i><${Icon} n="timer"/><b>${D.clock(left)}</b><span>Rest</span><${Btn} kind="small" onClick=${() => extendTimer(-15)}>−15</${Btn}><${Btn} kind="small" onClick=${() => extendTimer(15)}>+15</${Btn}><${Btn} kind="small" onClick=${stopTimer}>Skip</${Btn}></div>`; };
const Loading = () => html`<div class="loading" role="status"><svg width="120" height="56" viewBox="0 0 120 56" aria-hidden="true"><path d="M4 50C24 46 34 30 48 34S78 40 116 6" pathLength="1"/></svg><p>${status.slow ? 'Still connecting to your saved data. Check your connection.' : 'Loading your data'}</p></div>`;

// A fault in one section leaves the rest of the app usable.
const Guard = ({ children }) => { const [err, reset] = useErrorBoundary(e => console.error(e)); return err ? html`<div class="loading"><h1>This section hit a problem</h1><p>Your data is safe. Try again, or open another section.</p><${Btn} kind="main" onClick=${reset}>Try again</${Btn}></div>` : children; };

function App() {
  const [, tick] = useState(0); useEffect(() => { const f = () => tick(x => x + 1), off = onChange(f); f(); return off; }, []); // f(): data may have arrived before this ran
  if (status.phase === 'loading') return html`<${Loading}/>`;
  if (status.phase === 'error') return html`<div class="loading"><h1>ASCEND could not open</h1><p>${status.error}</p><${Btn} kind="main" onClick=${() => location.reload()}>Try again</${Btn}></div>`;
  const S = ui.sheet && SHEETS[ui.sheet.name], sheet = S && html`<${Guard} key=${ui.sheet.key}><${S} draft=${ui.sheet.draft}/></${Guard}>`, toast = html`<div class="toast" role="status">${ui.toast && html`<div><span dir="auto">${ui.toast.text}</span>${ui.toast.undo && html`<button type="button" onClick=${runUndo}>Undo</button>`}</div>`}</div>`;
  const note = status.failed ? html`<div class="notice" role="alert"><span>${status.failed.message}</span>${status.failed.retry ? html`<button type="button" onClick=${flushAll}>Retry</button>` : html`<button type="button" onClick=${dismissFailure}>Dismiss</button>`}</div>` : status.stale && html`<div class="notice"><span>Showing a saved copy. Changes can be made once the connection is back.</span></div>`;
  if (!isSetUp()) return status.stale ? html`<${Loading}/>` : html`${note}<${prefs.Setup}/>${sheet}${toast}`;
  const r = ROUTES.find(x => x[0] === ui.route) || ROUTES[0], V = r[3], link = ([k, l, i, , c]) => html`<a key=${k} href=${'#' + k} aria-current=${r[0] === k ? 'page' : null} style=${`--c:var(--${c})`} onClick=${e => { e.preventDefault(); go(k); }}><${Icon} n=${i}/><span>${l}</span></a>`;
  return html`<nav class="side" aria-label="Sections"><strong>ASCEND</strong>${ROUTES.map(link)}</nav><div class="content" key=${r[0]}>${note}<${Guard}><${V}/></${Guard}></div>
    <nav class="tabs" aria-label="Main">${ROUTES.slice(0, 2).map(link)}<button type="button" class="add" aria-label="Add" onClick=${() => openSheet('quick')}><${Icon} n="plus" s=${26}/></button>${link(ROUTES[2])}<button type="button" aria-current=${ROUTES.slice(3).includes(r) ? 'page' : null} onClick=${() => openSheet('more')}><${Icon} n="more"/><span>More</span></button></nav>
    <${Timer}/>${sheet}${toast}`;
}

const route = () => { const h = location.hash.slice(1); if (ROUTES.some(r => r[0] === h) && h !== ui.route) setUi({ route: h, sub: null, sheet: null }); };
addEventListener('hashchange', route);
addEventListener('visibilitychange', () => document.visibilityState === 'visible' && emit());
setInterval(() => document.visibilityState === 'visible' && !ui.sheet && emit(), 6e4); // keeps "today" and running minutes true

const boot = saved => {
  if (saved?.ui) Object.assign(ui, saved.ui, { toast: null });
  route(); resumeTimer();
  render(html`<${App}/>`, document.getElementById('app'));
  start(saved?.pending || []);
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ui: { ...ui, toast: null }, pending: pendingWrites() }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
if (!window.claude && 'serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost' && !window.claude) navigator.serviceWorker?.register('sw.js').catch(() => {});
