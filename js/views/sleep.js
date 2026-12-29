import { html, Btn, IconBtn, Card, Page, Sheet, Seg, Stat, Empty, TextField, DateField, NumField, Scale, Area, Icon } from '../ui/kit.js';
import { Bars, Line } from '../ui/charts.js';
import { openSheet, closeSheet, setDraft, toast, tab, setTab, day } from '../ui/state.js';
import * as D from '../core/dates.js';
import * as M from '../core/model.js';
import { get, list, save, remove } from '../core/store.js';

// Average clock time, measured from noon so that 23:50 and 00:10 average to midnight.
const clockAvg = a => { const v = a.filter(Boolean).map(x => M.spanMinutes('12:00', x)); if (!v.length) return null; const m = Math.round(M.avg(v) + 720) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export function Sleep() {
  const n = tab('sleepRange', 7), t = D.today(), days = D.range(D.add(t, 1 - n), n), before = D.range(D.add(days[0], -n), n), rows = days.map(d => get('sleep', d)).filter(Boolean), old = before.map(d => get('sleep', d)).filter(Boolean), all = list('sleep').sort((a, b) => b.id.localeCompare(a.id)), T = M.settings().sleepTarget, A = M.avg(rows.map(M.sleepMinutes)), B = M.avg(old.map(M.sleepMinutes)), last = get('sleep', t), q = days.filter(d => get('sleep', d)?.quality).map(d => ({ x: d, y: get('sleep', d).quality })), dl = A != null && B != null ? Math.round(A - B) : null;
  const add = (d = day()) => openSheet('sleep', { date: d, ...get('sleep', d) });
  if (!all.length) return html`<${Page} title="Sleep" color="blue"><${Card}><${Empty} icon="moon" title="No nights logged" text="Enter when you went to bed and when you woke up. Trends begin with the second night."><${Btn} kind="main" onClick=${() => add()}>Log last night</${Btn}></${Empty}></${Card}></${Page}>`;
  return html`<${Page} title="Sleep" color="blue" right=${html`<${Btn} kind="main" icon=${last ? 'edit' : 'plus'} onClick=${() => add(t)}>${last ? 'Edit last night' : 'Log last night'}</${Btn}>`}><${Seg} label="Range" options=${[[7, 'Week'], [30, 'Month']]} value=${n} onChange=${v => setTab('sleepRange', v)}/><div class="cols"><div>
    <${Card} title="Time asleep"><p class="big">${D.hm(A)}</p><p class="muted">Average over ${rows.length} ${rows.length === 1 ? 'night' : 'nights'}${dl != null ? `, ${dl === 0 ? 'the same as' : Math.abs(dl) + ' min ' + (dl > 0 ? 'more than' : 'less than')} the ${n} days before` : ''}</p><${Bars} h=${200} items=${days.map(d => { const m = M.sleepMinutes(get('sleep', d)); return { d, label: n === 7 ? D.DAYS[D.dow(d)] : String(+d.slice(8)), title: D.fmtMed(d), v: m == null ? null : m / 60 }; })} goal=${T / 60} goalLabel=${'Target ' + D.hm(T)} fmt=${v => D.hm(v * 60)} label="Hours of sleep" onPick=${i => add(i.d)}/></${Card}>
    <${Card} title="Averages"><div class="stats"><${Stat} label="Bedtime" value=${clockAvg(rows.map(r => r.bed))}/><${Stat} label="Wake-up" value=${clockAvg(rows.map(r => r.wake))}/><${Stat} label="Quality" value=${M.avg(rows.map(r => r.quality))?.toFixed(1)} unit="/10"/><${Stat} label="Awakenings" value=${M.avg(rows.map(r => r.awakenings))?.toFixed(1)}/><${Stat} label="Nights on target" value=${rows.filter(r => M.sleepMinutes(r) >= T).length} note=${'of ' + rows.length}/></div></${Card}></div>
    <div>${q.length > 1 && html`<${Card} title="Quality"><${Line} points=${q} min=${0} max=${10} h=${150} label="Sleep quality from 1 to 10"/></${Card}>`}<${Card} title="Nights" action=${html`<${Btn} kind="link" onClick=${() => add(D.add(t, -1))}>Add earlier night</${Btn}>`}>${all.slice(0, 60).map(s => html`<button type="button" class="line" key=${s.id} onClick=${() => add(s.id)}><span>${D.fmtMed(s.id)}</span><em dir="auto">${s.bed ? `${s.bed} to ${s.wake}` : ''}${s.note ? ' · ' + s.note : ''}</em><b>${D.hm(M.sleepMinutes(s))}</b></button>`)}</${Card}></div></div></${Page}>`;
}
const SleepSheet = ({ draft: f }) => {
  const span = M.spanMinutes(f.bed, f.wake), manual = f.duration != null, bad = !manual && !(span > 0) ? 'Enter both times, or a total duration.' : '';
  const submit = () => { if (bad) return setDraft({ tried: true }); const { date, tried, id, ...s } = f; save('sleep', date, s); closeSheet(); toast(`Sleep saved: ${D.hm(M.sleepMinutes(s))}`); };
  return html`<${Sheet} title="Sleep" onSave=${submit} onDelete=${get('sleep', f.date) && (() => { const old = get('sleep', f.date); remove('sleep', f.date); closeSheet(); toast('Night deleted', () => save('sleep', f.date, old)); })}>
    <${DateField} label="Morning you woke up" value=${f.date} onInput=${date => openSheet('sleep', { date, ...(get('sleep', date) || { ...f, date }) })}/>
    <div class="two"><${TextField} type="time" label="Bedtime" value=${f.bed} onInput=${bed => setDraft({ bed })}/><${TextField} type="time" label="Wake-up time" value=${f.wake} onInput=${wake => setDraft({ wake })}/></div>
    ${span != null && !manual && html`<p class="calc">${D.hm(span)} asleep</p>`}${f.tried && bad && html`<p class="err" role="alert">${bad}</p>`}
    <div class="two"><${NumField} label="Total sleep, if different" unit="hours" value=${manual ? +(f.duration / 60).toFixed(2) : null} max=${24} onNum=${h => setDraft({ duration: h == null ? null : Math.round(h * 60) })}/><${NumField} label="Awakenings" int=${true} max=${50} value=${f.awakenings} onNum=${awakenings => setDraft({ awakenings })}/></div>
    <${Scale} label="Sleep quality" value=${f.quality} onPick=${quality => setDraft({ quality })} low="Restless" high="Restful"/><${Area} label="Notes" value=${f.note} onInput=${note => setDraft({ note })}/></${Sheet}>`;
};
export const sheets = { sleep: SleepSheet };
