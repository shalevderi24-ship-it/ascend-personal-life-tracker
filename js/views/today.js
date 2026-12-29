import { html, Icon, IconBtn, Btn, Card, Bar, Ring, Face, CheckBox, Sheet, Page, DateNav } from '../ui/kit.js';
import { Ridge } from '../ui/charts.js';
import { go, day, setDay, openSheet, toast } from '../ui/state.js';
import * as D from '../core/dates.js';
import * as M from '../core/model.js';
import { get, patch } from '../core/store.js';
import { MOODS } from '../core/defaults.js';
import { toggleHabit } from './habits.js';
import { toggleRoutine } from './skincare.js';
import { startDay } from './workouts.js';
import { InstallCard } from './install.js';

export const setMood = (d, m) => { const j = get('journal', d) || {}; patch('journal', d, { mood: j.mood === m ? null : m }); };
export const MoodPicker = ({ d, big }) => { const m = get('journal', d)?.mood; return html`<div class=${'moods' + (big ? ' big' : '')} role="group" aria-label="Mood">${MOODS.map((l, i) => html`<button type="button" key=${l} aria-pressed=${m === i + 1} aria-label=${l} style=${`--m:var(--mood${i + 1})`} onClick=${() => setMood(d, i + 1)}><${Face} m=${i + 1} s=${big ? 34 : 30}/><span>${l}</span></button>`)}</div>`; };

const Routine = ({ d, r, title }) => {
  const x = M.routine(d, r); if (!x.total) return html`<button type="button" class="tile" style="--c:var(--rose)" onClick=${() => go('skincare')}><${Icon} n="drop"/><b>${title}</b><span>Nothing scheduled</span></button>`;
  return html`<div class="tile" style="--c:var(--rose)"><button type="button" class="cover" aria-label=${title + ', open skincare'} onClick=${() => go('skincare')}></button><${Ring} v=${x.pct} size=${46} w=${5}><${Icon} n=${x.state === 'done' ? 'check' : 'drop'} s=${18}/></${Ring}><b>${title}</b><span>${x.state === 'done' ? 'Complete' : x.state === 'missed' ? 'Missed' : `${x.n} of ${x.total} steps`}</span>${x.state !== 'done' && html`<${Btn} kind="small" onClick=${() => toggleRoutine(d, r)}>Complete all</${Btn}>`}</div>`;
};

export function Today() {
  const d = day(), t = D.today(), ws = M.weekOf(d), W = M.week(ws), prev = M.week(D.add(ws, -7)), score = M.dayScore(d), H = M.habitsOn(d), T = M.totals(d), goal = M.settings().goals.kcal;
  const plan = M.plannedDay(d), did = M.sessions().filter(s => s.date === d), live = M.activeSession(), st = M.streaks().slice(0, 4), delta = W.score != null && prev.score != null ? Math.round((W.score - prev.score) * 100) : null, sl = get('sleep', d), note = get('journal', d)?.note;
  const line = [W.am && ['Morning routine', W.am], W.pm && ['Evening routine', W.pm], W.planned && ['Workouts', { n: W.sessions.length, of: W.planned, pct: W.sessions.length / W.planned }], ['Food logged', { n: W.logged, of: W.days.length, pct: W.days.length ? W.logged / W.days.length : 0 }], W.habitRate != null && ['Habits', { pct: W.habitRate }]].filter(Boolean);
  return html`<main class="page today" style="--c:var(--ember)">
    <section class="hero"><div class="htop"><div><h1>${D.relative(d) === D.fmtMed(d) ? D.fmtLong(d) : D.relative(d)}</h1><p>${D.fmtLong(d)}</p></div><div class="score"><b>${score == null ? '–' : Math.round(score * 100)}<small>%</small></b><span>${score === 1 ? 'Every item done' : 'of the day done'}</span></div></div>
      <${Ridge} days=${W.all} scores=${W.scores} before=${prev.scores} selected=${d} onPick=${setDay}/>
      <div class="hfoot"><${IconBtn} n="left" label="Previous week" disabled=${ws <= M.startDate()} onClick=${() => setDay(D.add(d, -7) < M.startDate() ? M.startDate() : D.add(d, -7))}/><p>${W.score == null ? 'No days tracked this week' : html`Week average <b>${Math.round(W.score * 100)}%</b>${delta != null ? `, ${delta === 0 ? 'level with' : Math.abs(delta) + (delta > 0 ? ' points above' : ' points below')} the week before` : ''}`}</p><${IconBtn} n="right" label="Next week" disabled=${D.add(ws, 7) > t} onClick=${() => setDay(D.add(d, 7) > t ? t : D.add(d, 7))}/></div></section>
    ${live && html`<button type="button" class="livebar" onClick=${() => go('workouts')}><${Icon} n="dumbbell"/><span dir="auto">${live.name} in progress</span><b>Resume</b></button>`}
    <${InstallCard} where="today"/>
    <div class="quick">${[['plus', 'Meal', () => openSheet('food', { date: d })], ['dumbbell', 'Workout', () => go('workouts')], ['check', 'Habit', () => openSheet('habitTick', { date: d })], ['edit', 'Note', () => openSheet('note', { date: d, note: note || '' })]].map(([i, l, f]) => html`<${Btn} key=${l} icon=${i} onClick=${f}>${l}</${Btn}>`)}</div>
    <div class="cols"><div>
      <div class="tiles"><${Routine} d=${d} r="am" title="Morning routine"/><${Routine} d=${d} r="pm" title="Evening routine"/>
        <div class="tile" style="--c:var(--orange)"><button type="button" class="cover" aria-label="Workout, open training" onClick=${() => go('workouts')}></button><${Ring} v=${did.length ? 1 : 0} size=${46} w=${5}><${Icon} n=${did.length ? 'check' : 'dumbbell'} s=${18}/></${Ring}><b dir="auto">${did[0]?.name || plan?.name || 'Workout'}</b><span>${did.length ? `${Math.round(M.sum(did.map(M.volume))).toLocaleString('en-GB')} kg lifted` : plan ? `${plan.exercises.length} ${plan.exercises.length === 1 ? 'exercise' : 'exercises'} planned` : 'Rest day'}</span>${!did.length && plan && !live && d === t && html`<${Btn} kind="small" onClick=${() => startDay(plan)}>Start</${Btn}>`}</div>
        <div class="tile" style="--c:var(--teal)"><button type="button" class="cover" aria-label="Nutrition, open food log" onClick=${() => go('nutrition')}></button><${Ring} v=${goal ? T.kcal / goal : T.n ? 1 : 0} size=${46} w=${5}><${Icon} n="food" s=${18}/></${Ring}><b>${T.kcal.toLocaleString('en-GB')} kcal</b><span>${T.n ? `${Math.round(T.p)} g protein` : 'Nothing logged yet'}</span><${Btn} kind="small" onClick=${() => openSheet('food', { date: d })}>Add food</${Btn}></div></div>
      <${Card} title="How do you feel?" action=${html`<${Btn} kind="link" onClick=${() => go('journal')}>Open journal</${Btn}>`}><${MoodPicker} d=${d}/>${note && html`<p class="quote" dir="auto">${note}</p>`}</${Card}>
      <${Card} title="Habits" action=${html`<span class="muted">${H.n} of ${H.total}</span>`}>${H.total ? H.due.map(h => html`<${CheckBox} key=${h.id} on=${M.habitDone(h, d)} label=${h.name} icon=${h.icon} onClick=${() => toggleHabit(h, d)}/>`) : html`<p class="muted">No habits are scheduled for this day.</p>`}</${Card}>
    </div><div>
      <${Card} title="This week">${line.map(([l, r]) => html`<div class="row" key=${l}><span>${l}</span><${Bar} v=${r.pct}/><b>${r.of ? `${r.n}/${r.of}` : Math.round(r.pct * 100) + '%'}</b></div>`)}<${Btn} kind="wide" onClick=${() => go('report')}>See the weekly report</${Btn}></${Card}>
      <${Card} title="Current streaks">${st.length ? html`<div class="streaks">${st.map(s => html`<div key=${s.label}><b>${s.n}</b><small>${s.n === 1 ? 'day' : 'days'}</small><span dir="auto">${s.label}</span></div>`)}</div>` : html`<p class="muted">Finish a routine, a habit or a log today and its streak starts here.</p>`}</${Card}>
      <${Card} title="Last night" action=${html`<${Btn} kind="link" onClick=${() => openSheet('sleep', { date: d, ...sl })}>${sl ? 'Edit' : 'Log sleep'}</${Btn}>`}>${sl ? html`<p class="big">${D.hm(M.sleepMinutes(sl))}</p><p class="muted">${sl.bed && sl.wake ? `${sl.bed} to ${sl.wake}` : ''}${sl.quality ? `, quality ${sl.quality}/10` : ''}</p>` : html`<p class="muted">Bedtime and wake-up time are enough. The duration is worked out for you.</p>`}</${Card}>
    </div></div></main>`;
}

const HabitTick = ({ draft }) => { const H = M.habitsOn(draft.date); return html`<${Sheet} title=${'Habits, ' + D.relative(draft.date).toLowerCase()}>${H.total ? H.due.map(h => html`<${CheckBox} key=${h.id} on=${M.habitDone(h, draft.date)} label=${h.name} icon=${h.icon} onClick=${() => toggleHabit(h, draft.date)}/>`) : html`<p class="muted">No habits are scheduled for this day.</p>`}<${Btn} kind="wide" icon="plus" onClick=${() => openSheet('habit', { days: [0, 1, 2, 3, 4, 5, 6], icon: 'star' })}>New habit</${Btn}></${Sheet}>`; };
const QuickAdd = () => { const d = day(); return html`<${Sheet} title="Add"><div class="menu">${[['food', 'Meal', () => openSheet('food', { date: d }), 'teal'], ['dumbbell', 'Workout', () => go('workouts'), 'orange'], ['check', 'Habit', () => openSheet('habitTick', { date: d }), 'gold'], ['edit', 'Daily note', () => openSheet('note', { date: d, note: get('journal', d)?.note || '' }), 'violet'], ['moon', 'Sleep', () => openSheet('sleep', { date: d, ...get('sleep', d) }), 'blue'], ['ruler', 'Weight', () => openSheet('body', { date: d, ...get('body', d) }), 'green']].map(([i, l, f, c]) => html`<button type="button" key=${l} style=${`--c:var(--${c})`} onClick=${f}><${Icon} n=${i} s=${24}/><span>${l}</span></button>`)}</div></${Sheet}>`; };
export const sheets = { habitTick: HabitTick, quick: QuickAdd };
