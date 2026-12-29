import { html, Icon, IconBtn, Btn, Card, CheckBox, Sheet, Page, DateNav, Month, TextField, DayPicker, Stat, Empty, Bar } from '../ui/kit.js';
import { Bars } from '../ui/charts.js';
import { day, setDay, openSheet, closeSheet, setDraft, toast, tab, setTab } from '../ui/state.js';
import * as D from '../core/dates.js';
import * as M from '../core/model.js';
import { get, list, patch, save, uid } from '../core/store.js';
import { HABIT_ICONS } from '../core/defaults.js';

export const toggleHabit = (h, d) => patch('habitlogs', d, { done: { ...get('habitlogs', d)?.done, [h.id]: !M.habitDone(h, d) } });
const tint = p => p == null ? '' : `--a:${p === 0 ? 0 : 20 + p * 80}%`;
export function Habits() {
  const d = day(), H = M.habitsOn(d), all = M.habits(), ws = M.weekOf(d), wd = D.range(ws, 7), t = D.today(), off = all.filter(h => !M.dueOn(h, d)), id = tab('habit', 'all'), one = all.find(h => h.id === id);
  const since = d => d >= M.startDate() && d <= t, last30 = D.range(D.add(t, -29), 30).filter(since), test = one ? M.habitTest(one) : null, ever = D.between(M.startDate(), t);
  const pct = one ? M.rate(last30, test)?.pct : (() => { const r = all.map(h => M.rate(last30, M.habitTest(h))).filter(Boolean); return r.length ? M.sum(r.map(x => x.n)) / M.sum(r.map(x => x.of)) : null; })();
  const weeks = Array.from({ length: 8 }, (_, i) => { const a = D.add(M.weekOf(t), (i - 7) * 7), W = M.week(a), r = one ? W.habits.find(x => x.h.id === one.id)?.r?.pct : W.habitRate; return { label: D.fmtShort(a), title: 'Week of ' + D.fmtShort(a), v: r == null ? null : Math.round(r * 100) }; });
  const total = one ? ever.filter(x => M.habitDone(one, x)).length : M.sum(ever.map(x => M.habitsOn(x).n)), perfect = x => { const h = M.habitsOn(x); return h.total ? h.n === h.total : null; };
  const row = h => html`<${CheckBox} key=${h.id} on=${M.habitDone(h, d)} label=${h.name} icon=${h.icon} sub=${M.streak(M.habitTest(h)) > 1 ? `${M.streak(M.habitTest(h))} day streak` : D.daysLabel(M.currentDays(h))} onClick=${() => toggleHabit(h, d)} right=${html`<div class="wk" aria-label="This week">${wd.map(x => html`<u key=${x} class=${x > t || !M.dueOn(h, x) ? 'off' : M.habitDone(h, x) ? 'full' : 'none'} title=${D.fmtMed(x)}></u>`)}</div><${IconBtn} n="edit" label=${'Edit ' + h.name} onClick=${() => openSheet('habit', { ...h, days: M.currentDays(h) })}/>`}/>`;
  return html`<${Page} title="Habits" color="gold" right=${html`<${DateNav}/>`}>${!all.length ? html`<${Card}><${Empty} icon="check" title="No habits yet" text="Start with one you can do every day in under ten minutes."><${Btn} kind="main" icon="plus" onClick=${() => openSheet('habit', { days: [0, 1, 2, 3, 4, 5, 6], icon: 'star' })}>New habit</${Btn}></${Empty}></${Card}>` : html`<div class="cols"><div>
    <${Card} title=${`${H.n} of ${H.total} done`} action=${html`<${Btn} kind="small main" icon="plus" onClick=${() => openSheet('habit', { days: [0, 1, 2, 3, 4, 5, 6], icon: 'star' })}>New</${Btn}>`}><${Bar} v=${H.pct || 0}/>${H.due.map(row)}${off.length > 0 && html`<h3>Not scheduled this day</h3>${off.map(row)}`}</${Card}></div>
    <div><div class="chips">${[{ id: 'all', name: 'All habits' }, ...all].map(h => html`<button type="button" key=${h.id} aria-pressed=${(one?.id || 'all') === h.id} dir="auto" onClick=${() => setTab('habit', h.id)}>${h.name}</button>`)}</div>
    <${Card} title=${one ? one.name : 'All habits'}><div class="stats"><${Stat} label="Last 30 days" value=${pct == null ? null : Math.round(pct * 100)} unit="%"/><${Stat} label=${one ? 'Current streak' : 'Full days in a row'} value=${M.streak(test || perfect)} unit=${M.streak(test || perfect) === 1 ? 'day' : 'days'}/><${Stat} label="Best streak" value=${M.bestStreak(test || perfect)} unit=${M.bestStreak(test || perfect) === 1 ? 'day' : 'days'}/><${Stat} label="Times done" value=${total}/></div>
      <${Month} id="habits" onPick=${setDay} cell=${x => { if (!since(x)) return null; const p = one ? (test(x) == null ? null : +test(x)) : M.habitsOn(x).pct; return { cls: p == null ? '' : 'heat', style: tint(p), text: p == null ? 'not scheduled' : Math.round(p * 100) + ' percent' }; }}/></${Card}>
    <${Card} title="Weekly consistency"><${Bars} items=${weeks} max=${100} label="Completion by week" fmt=${v => v + '%'}/></${Card}></div></div>`}</${Page}>`;
}
const HabitSheet = ({ draft: f }) => {
  const e = !f.name?.trim() ? 'Give the habit a name.' : '', noDays = !f.days.length;
  const submit = () => {
    if (e || noDays) return setDraft({ tried: true });
    const old = f.id && get('habits', f.id), base = { ...(old || { order: M.habits().length }), name: f.name.trim(), icon: f.icon };
    base.auto = f.auto || null;
    save('habits', f.id || uid(), old && JSON.stringify(M.currentDays(old)) === JSON.stringify([...f.days].sort()) ? base : M.withSchedule(base, f.days)); closeSheet(); toast(f.id ? 'Habit updated' : 'Habit added');
  };
  return html`<${Sheet} title=${f.id ? 'Edit habit' : 'New habit'} onSave=${submit} onDelete=${f.id && (() => { const old = get('habits', f.id); patch('habits', f.id, { ended: D.today() }); closeSheet(); toast('Habit deleted. Past days are kept.', () => save('habits', f.id, old)); })}>
    <${TextField} label="Habit" value=${f.name} maxlength="80" error=${f.tried && e} onInput=${name => setDraft({ name })}/>
    <div class="field"><label>Icon</label><div class="icons">${HABIT_ICONS.map(i => html`<button type="button" key=${i} aria-label=${i} aria-pressed=${f.icon === i} onClick=${() => setDraft({ icon: i })}><${Icon} n=${i}/></button>`)}</div></div>
    <div class=${'field' + (f.tried && noDays ? ' bad' : '')}><label>Repeat on</label><${DayPicker} value=${f.days} onChange=${days => setDraft({ days })}/>${f.tried && noDays && html`<p class="err">Choose at least one day.</p>`}</div>
    <div class="field"><label for="h-auto">Tick automatically</label><select id="h-auto" onChange=${x => setDraft({ auto: x.target.value || null })}>${[['', 'Never'], ['workout', 'When a workout is finished'], ['sleep', 'When sleep reaches the target']].map(([v, l]) => html`<option key=${v} value=${v} selected=${(f.auto || '') === v}>${l}</option>`)}</select></div></${Sheet}>`;
};
export const sheets = { habit: HabitSheet };
