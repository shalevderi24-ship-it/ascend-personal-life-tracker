import { html, Btn, Card, Page, DateNav, Tabs, Month, Area, Scale, Sheet, Empty, Stat, Face, Icon } from '../ui/kit.js';
import { day, setDay, setTab, tab, setDraft, closeSheet, toast, go } from '../ui/state.js';
import * as D from '../core/dates.js';
import * as M from '../core/model.js';
import { get, list, patch } from '../core/store.js';
import { POSITIVE, NEGATIVE, MOODS } from '../core/defaults.js';
import { MoodPicker } from './today.js';
import { Line } from '../ui/charts.js';

const Prompts = ({ d, side, title, items }) => { const j = get('journal', d) || {}; return html`<${Card} title=${title} cls=${side}>${items.map(([k, l]) => html`<${Area} key=${k} id=${`j-${side}-${k}`} label=${l} rows="1" value=${j[side]?.[k]} onInput=${v => patch('journal', d, { [side]: { ...get('journal', d)?.[side], [k]: v } }, 600)}/>`)}</${Card}>`; };
const Write = ({ d }) => {
  const j = get('journal', d) || {}, set = p => patch('journal', d, p), s = get('sleep', d);
  return html`<div class="pair"><${Card} cls="wide2" title="Mood"><${MoodPicker} d=${d} big=${true}/><div class="three"><${Scale} label="Energy" value=${j.energy} onPick=${energy => set({ energy })}/><${Scale} label="Stress" value=${j.stress} onPick=${stress => set({ stress })}/><${Scale} label="Sleep quality" value=${j.sleepQ ?? s?.quality} onPick=${sleepQ => set({ sleepQ })}/></div></${Card}>
    <${Prompts} d=${d} side="pos" title="Positive" items=${POSITIVE}/><${Prompts} d=${d} side="neg" title="Negative" items=${NEGATIVE}/>
    <${Card} cls="wide2" title="Notes"><${Area} id="j-note" label="Anything else" rows="3" value=${j.note} onInput=${note => patch('journal', d, { note }, 600)}/><p class="muted">Everything here saves as you write.</p></${Card}></div>`;
};
const quote = (r, set) => html`<button type="button" class="noteitem" key=${r.d + r.k} onClick=${() => set(r.d)}><small>${D.fmtMed(r.d)}</small><p dir="auto">${r.t}</p></button>`;
export const Reflection = ({ start }) => {
  const R = M.reflection(start), W = M.week(start), open = d => { setDay(d); setTab('journal', 'write'); go('journal'); };
  if (!R.entries.length) return html`<${Empty} icon="book" title="No entries this week" text="Write on two or three days and the patterns between them show up here."/>`;
  const words = (t, l) => t.length > 0 && html`<p>${l} ${t.map((x, i) => html`<span key=${x.w}>${i ? ', ' : ''}<b dir="auto">${x.w}</b> (${x.n} days)</span>`)}.</p>`;
  return html`<div class="stats"><${Stat} label="Entries" value=${R.entries.length} note="of 7 days"/><${Stat} label="Mood" value=${W.mood && MOODS[Math.round(W.mood) - 1]} note=${W.mood && W.mood.toFixed(1) + ' of 5'}/><${Stat} label="Energy" value=${W.energy?.toFixed(1)} unit="/10"/><${Stat} label="Stress" value=${W.stress?.toFixed(1)} unit="/10"/></div>
    <div class="prose">${R.best && html`<p>Your best day was ${D.fmtLong(R.best.d)} (${MOODS[R.best.m - 1].toLowerCase()})${R.worst ? `, and the hardest was ${D.fmtLong(R.worst.d)} (${MOODS[R.worst.m - 1].toLowerCase()})` : ''}.</p>`}${words(R.posThemes, 'On the positive side you kept coming back to')}${words(R.negThemes, 'On the negative side you kept coming back to')}
    ${R.sleepMood && Math.abs(R.sleepMood.long - R.sleepMood.short) >= .3 && html`<p>Over the last 30 days your mood averaged ${R.sleepMood.long.toFixed(1)} after nights of 7 hours or more and ${R.sleepMood.short.toFixed(1)} after shorter ones.</p>`}${!R.posThemes.length && !R.negThemes.length && html`<p class="muted">No word came up on more than one day, so there is no repeated theme yet.</p>`}</div>
    <div class="two quotes"><div><h3>Positive</h3>${R.pos.length ? R.pos.slice(0, 6).map(r => quote(r, open)) : html`<p class="muted">Nothing written.</p>`}</div><div><h3>Negative</h3>${R.neg.length ? R.neg.slice(0, 6).map(r => quote(r, open)) : html`<p class="muted">Nothing written.</p>`}</div></div>`;
};
const History = () => {
  const js = list('journal').filter(j => M.journaled(j.id)).sort((a, b) => b.id.localeCompare(a.id)), open = d => { setDay(d); setTab('journal', 'write'); }, q = tab('jq', ''), n = q.trim().toLowerCase(), text = j => [...Object.values(j.pos || {}), ...Object.values(j.neg || {}), j.note].filter(Boolean).join(' · ');
  const hits = js.filter(j => !n || text(j).toLowerCase().includes(n)), pts = js.filter(j => j.mood && D.diff(D.today(), j.id) < 60).map(j => ({ x: j.id, y: j.mood })).reverse();
  return html`<div class="cols"><div><${Card} title="Calendar"><${Month} id="journal" onPick=${open} cell=${d => { const m = get('journal', d)?.mood; return m ? { cls: 'mood', style: `--m:var(--mood${m})`, text: MOODS[m - 1] } : { dots: M.journaled(d) ? ['full'] : null }; }} legend=${MOODS.map((l, i) => [`var(--mood${i + 1})`, l])}/></${Card}>${pts.length > 1 && html`<${Card} title="Mood, last 60 days"><${Line} points=${pts} ticks=${[1, 3, 5]} h=${150} label="Mood from 1 to 5" fmt=${v => MOODS[v - 1]}/></${Card}>`}</div>
    <${Card} title="Entries"><input id="jsearch" class="search" type="search" dir="auto" placeholder="Search your journal" aria-label="Search your journal" value=${q} onInput=${e => setTab('jq', e.target.value)}/>${hits.length ? hits.slice(0, 40).map(j => html`<button type="button" class="entry" key=${j.id} onClick=${() => open(j.id)}><span style=${j.mood ? `color:var(--mood${j.mood})` : ''}>${j.mood ? html`<${Face} m=${j.mood} s=${26}/>` : html`<${Icon} n="edit"/>`}</span><div><b>${D.fmtFull(j.id)}</b><p dir="auto">${text(j) || 'Mood only'}</p></div></button>`) : html`<p class="muted">${n ? 'No entry matches that search.' : 'Your entries will be listed here.'}</p>`}</${Card}></div>`;
};
export const WeekNav = ({ k }) => { const cur = M.weekOf(D.today()), s = tab(k, null) || cur; return html`<div class="datenav"><button type="button" class="ib" aria-label="Previous week" disabled=${s <= M.weekOf(M.startDate())} onClick=${() => setTab(k, D.add(s, -7))}><${Icon} n="left"/></button><span>${s === cur ? 'This week' : `${D.fmtShort(s)} – ${D.fmtShort(D.add(s, 6))}`}</span><button type="button" class="ib" aria-label="Next week" disabled=${s >= cur} onClick=${() => setTab(k, D.add(s, 7))}><${Icon} n="right"/></button></div>`; };
export function Journal() {
  const v = tab('journal', 'write'), wk = tab('jweek', null) || M.weekOf(D.today());
  return html`<${Page} title="Journal" color="violet" right=${v === 'write' ? html`<${DateNav}/>` : v === 'week' && html`<${WeekNav} k="jweek"/>`}><${Tabs} id="journal" options=${[['write', 'Write'], ['week', 'Weekly reflection'], ['history', 'History']]}/>${v === 'write' ? html`<${Write} key=${day()} d=${day()}/>` : v === 'week' ? html`<${Card}><${Reflection} start=${wk}/></${Card}>` : html`<${History}/>`}</${Page}>`;
}
const Note = ({ draft }) => html`<${Sheet} title=${'Note, ' + D.relative(draft.date).toLowerCase()} onSave=${() => { patch('journal', draft.date, { note: draft.note.trim() }); closeSheet(); toast('Note saved'); }}><${Area} label="Your note" rows="5" value=${draft.note} onInput=${note => setDraft({ note })}/></${Sheet}>`;
export const sheets = { note: Note };
