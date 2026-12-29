import { html, Icon, IconBtn, Btn, Card, CheckBox, Ring, Sheet, Page, DateNav, Tabs, Month, TextField, Area, Seg, DayPicker, Switch, Stat, Empty, Bar } from '../ui/kit.js';
import { day, setDay, setTab, tab, openSheet, closeSheet, setDraft, toast } from '../ui/state.js';
import * as D from '../core/dates.js';
import * as M from '../core/model.js';
import { get, list, patch, save, uid } from '../core/store.js';
import { SYMPTOMS, LEVELS } from '../core/defaults.js';
import { Line, Bars } from '../ui/charts.js';
import { Photos } from './photos.js';

export const toggleProduct = (d, id) => { const done = { ...get('skinlogs', d)?.done }; done[id] ? delete done[id] : done[id] = true; patch('skinlogs', d, { done }); };
export const toggleRoutine = (d, r) => { const x = M.routine(d, r), done = { ...get('skinlogs', d)?.done }; x.due.forEach(p => x.state === 'done' ? delete done[p.id] : done[p.id] = true); patch('skinlogs', d, { done }); };
const nextDue = (p, d) => { for (let i = 1; i < 8; i++) if (M.dueOn(p, D.add(d, i))) return D.DAYS[D.dow(D.add(d, i))]; };
const NAMES = { am: 'Morning routine', pm: 'Evening routine' };

const RoutineCard = ({ d, r }) => {
  const x = M.routine(d, r);
  return html`<${Card} title=${NAMES[r]} action=${html`<${Btn} kind="link" icon="edit" onClick=${() => openSheet('routine', { r })}>Customize</${Btn}>`}>
    <div class="rhead"><${Ring} v=${x.pct || 0} size=${58} w=${6}><b>${x.n}/${x.total}</b></${Ring}><p>${{ done: 'Complete. Well kept.', missed: 'This routine was missed.', none: d < M.startDate() ? `Tracking began on ${D.fmtShort(M.startDate())}.` : 'Nothing is scheduled.', open: `${x.total} steps to go`, partial: d < D.today() ? 'Partly done' : `${x.total - x.n} left` }[x.state]}</p>${x.total > 0 && html`<${Btn} kind=${x.state === 'done' ? 'small' : 'small main'} onClick=${() => toggleRoutine(d, r)}>${x.state === 'done' ? 'Clear' : 'Complete all'}</${Btn}>`}</div>
    ${x.due.map(p => html`<${CheckBox} key=${p.id} on=${x.done[p.id]} label=${p.name} sub=${p.active ? 'Active ingredient' : null} onClick=${() => toggleProduct(d, p.id)}/>`)}
    ${x.extra.length > 0 && html`<h3>Not scheduled ${d === D.today() ? 'today' : 'this day'}</h3>${x.extra.map(p => html`<${CheckBox} key=${p.id} on=${x.done[p.id]} label=${p.name} sub=${nextDue(p, d) ? 'Next on ' + nextDue(p, d) : 'No days chosen yet'} onClick=${() => toggleProduct(d, p.id)}/>`)}`}</${Card}>`;
};

const Condition = ({ d }) => {
  const s = get('skinlogs', d) || {}, set = p => patch('skinlogs', d, p, 500);
  return html`<${Card} title="Skin today" cls="wide2"><div class="five" role="group" aria-label="Overall skin condition">${['Bad', 'Poor', 'Fair', 'Good', 'Clear'].map((l, i) => html`<button type="button" key=${l} aria-pressed=${s.condition === i + 1} onClick=${() => set({ condition: s.condition === i + 1 ? null : i + 1 })}>${l}</button>`)}</div>
    <div class="symptoms">${SYMPTOMS.map(([k, l]) => html`<div key=${k}><span>${l}</span><div class="lv" role="group" aria-label=${l}>${LEVELS.map((t, i) => html`<button type="button" key=${t} aria-pressed=${s.symptoms?.[k] === i} onClick=${() => set({ symptoms: { ...s.symptoms, [k]: s.symptoms?.[k] === i ? null : i } })}>${t}</button>`)}</div></div>`)}</div>
    <div class="two"><${Area} id="skin-note" label="Notes" placeholder="Breakouts, redness, irritation, a new product" value=${s.note} onInput=${note => set({ note })}/><${Area} id="skin-better" label="Improvements" placeholder="What looks or feels better" value=${s.better} onInput=${better => set({ better })}/></div></${Card}>`;
};

const mark = s => ({ done: 'full', partial: 'half', missed: 'miss', open: 'none', none: 'none' }[s]);
const History = () => {
  const t = D.today(), days = D.range(D.add(t, -29), 30).filter(d => d >= M.startDate()), am = M.rate(days, M.TESTS.am), pm = M.rate(days, M.TESTS.pm), act = list('products').filter(p => p.active);
  const missed = days.flatMap(d => ['am', 'pm'].map(r => ({ d, r, s: M.routine(d, r).state }))).filter(x => x.s === 'missed' || (x.s === 'partial' && x.d < t)).reverse(), sk = days.filter(d => get('skinlogs', d)?.condition).map(d => ({ x: d, y: get('skinlogs', d).condition }));
  const notes = list('skinlogs').filter(s => s.note?.trim() || s.better?.trim()).sort((a, b) => b.id.localeCompare(a.id)).slice(0, 12);
  return html`<div class="cols"><div><${Card} title="Calendar"><${Month} id="skin" onPick=${d => { setDay(d); setTab('skin', 'routine'); }} cell=${d => { const a = M.routine(d, 'am').state, p = M.routine(d, 'pm').state; return { cls: a === 'done' && p === 'done' ? 'filled' : '', dots: d >= M.startDate() ? [mark(a), mark(p)] : null, text: `morning ${a}, evening ${p}` }; }} legend=${[['full', 'Done'], ['half', 'Partly'], ['miss', 'Missed']]}/><p class="muted">Left mark is the morning, right mark is the evening.</p></${Card}>
    <${Card} title="Missed or unfinished, last 30 days">${missed.length ? html`<div class="scrolly">${missed.map(x => html`<button type="button" class="line" key=${x.d + x.r} onClick=${() => { setDay(x.d); setTab('skin', 'routine'); }}><span>${D.fmtMed(x.d)}</span><em>${NAMES[x.r]}, ${x.s === 'missed' ? 'missed' : 'partly done'}</em><${Icon} n="right" s=${16}/></button>`)}</div>` : html`<p class="muted">Nothing missed.</p>`}</${Card}></div>
    <div><${Card} title="Last 30 days"><div class="stats"><${Stat} label="Mornings complete" value=${am ? Math.round(am.pct * 100) : null} unit="%" note=${am && `${am.n} of ${am.of}`}/><${Stat} label="Evenings complete" value=${pm ? Math.round(pm.pct * 100) : null} unit="%" note=${pm && `${pm.n} of ${pm.of}`}/></div></${Card}>
    <${Card} title="Active ingredients">${act.length ? act.map(p => { const u = M.activeUse(p, 30), wk = Array.from({ length: 6 }, (_, i) => { const a = D.add(M.weekOf(t), (i - 5) * 7); return { label: D.fmtShort(a), title: 'Week of ' + D.fmtShort(a), v: D.range(a, 7).filter(d => get('skinlogs', d)?.done?.[p.id]).length }; }); return html`<div class="active" key=${p.id}><h3 dir="auto">${p.name}${p.ended ? ' (removed)' : ''}</h3><p class="muted">Used ${u.length} times in 30 days${u.length ? `, last on ${D.fmtShort(u.at(-1))}` : ''}. ${p.ended ? '' : 'Scheduled: ' + D.daysLabel(M.currentDays(p)) + '.'}</p><${Bars} h=${120} items=${wk} ticks=${[0, 3, 7]} label=${p.name + ' uses per week'} fmt=${v => v + ' uses'}/></div>`; }) : html`<p class="muted">Mark a product as an active ingredient to follow how often you use it.</p>`}</${Card}>
    <${Card} title="Skin condition">${sk.length ? html`<${Line} points=${sk} ticks=${[1, 3, 5]} h=${150} label="Skin condition from 1 to 5" fmt=${v => ['', 'Bad', 'Poor', 'Fair', 'Good', 'Clear'][v]}/>` : html`<p class="muted">Rate your skin on a few days and the trend shows here.</p>`}</${Card}>
    ${notes.length > 0 && html`<${Card} title="Notes">${notes.map(s => html`<div class="noteitem" key=${s.id}><small>${D.fmtMed(s.id)}</small>${s.note && html`<p dir="auto">${s.note}</p>`}${s.better && html`<p dir="auto">Better: ${s.better}</p>`}</div>`)}</${Card}>`}</div></div>`;
};

export function Skincare() {
  const d = day(), v = tab('skin', 'routine');
  return html`<${Page} title="Skincare" color="rose" right=${v === 'routine' && html`<${DateNav}/>`}><${Tabs} id="skin" options=${[['routine', 'Routine'], ['history', 'History'], ['photos', 'Photos']]}/>
    ${v === 'routine' ? html`<div class="pair"><${RoutineCard} d=${d} r="am"/><${RoutineCard} d=${d} r="pm"/><${Condition} key=${d} d=${d}/></div>` : v === 'history' ? html`<${History}/>` : html`<${Photos} kind="skin"/>`}</${Page}>`;
}

const RoutineSheet = ({ draft }) => {
  const r = draft.r, ps = M.products(r);
  const move = (i, n) => { const a = [...ps]; [a[i], a[i + n]] = [a[i + n], a[i]]; a.forEach((p, o) => p.order !== o && patch('products', p.id, { order: o })); };
  return html`<${Sheet} title=${NAMES[r]}><p class="muted">Changes apply from today. Past days keep the schedule they had.</p>${ps.length === 0 && html`<p class="muted">No products yet.</p>`}${ps.map((p, i) => html`<div class="edrow" key=${p.id}><button type="button" onClick=${() => openSheet('product', { ...p, days: M.currentDays(p), back: r })}><b dir="auto">${p.name}</b><small>${M.currentDays(p).length ? D.daysLabel(M.currentDays(p)) : 'Choose days'}${p.active ? ', active ingredient' : ''}</small></button><${IconBtn} n="up" label=${'Move ' + p.name + ' up'} disabled=${!i} onClick=${() => move(i, -1)}/><${IconBtn} n="down" label=${'Move ' + p.name + ' down'} disabled=${i === ps.length - 1} onClick=${() => move(i, 1)}/></div>`)}<${Btn} kind="wide" icon="plus" onClick=${() => openSheet('product', { routine: r, days: [0, 1, 2, 3, 4, 5, 6], back: r })}>Add product</${Btn}></${Sheet}>`;
};
const ProductSheet = ({ draft: f }) => {
  const ok = f.name?.trim(), done = () => f.back ? openSheet('routine', { r: f.back }) : closeSheet();
  const submit = () => {
    if (!ok) return setDraft({ tried: true });
    const old = f.id && get('products', f.id), base = { ...(old || { order: M.products(f.routine).length }), name: f.name.trim(), routine: f.routine, active: !!f.active };
    const same = old && JSON.stringify(M.currentDays(old)) === JSON.stringify([...f.days].sort());
    save('products', f.id || uid(), same ? base : M.withSchedule(base, f.days)); done(); toast('Routine updated');
  };
  return html`<${Sheet} title=${f.id ? 'Edit product' : 'New product'} onSave=${submit} deleteLabel="Remove" onDelete=${f.id && (() => { const old = get('products', f.id); patch('products', f.id, { ended: D.today() }); done(); toast('Product removed. Past days are kept.', () => save('products', f.id, old)); })}>
    <${TextField} label="Product name" value=${f.name} maxlength="80" error=${f.tried && !ok && 'Give the product a name.'} onInput=${name => setDraft({ name })}/>
    <${Seg} label="Routine" options=${[['am', 'Morning'], ['pm', 'Evening']]} value=${f.routine} onChange=${routine => setDraft({ routine })}/>
    <div class="field"><label>Use on</label><${DayPicker} value=${f.days} onChange=${days => setDraft({ days })}/><p>${f.days.length ? D.daysLabel(f.days) : 'With no days chosen it waits under "Not scheduled".'}</p></div>
    <${Switch} label="Active ingredient" hint="Tracks how often you use it" on=${f.active} onChange=${active => setDraft({ active })}/></${Sheet}>`;
};
export const sheets = { routine: RoutineSheet, product: ProductSheet };
