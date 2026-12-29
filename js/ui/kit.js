// Shared building blocks. Everything on screen is made from these.
import { html, useState, useEffect, useRef, useLayoutEffect } from '../../vendor/preact-htm.js';
import * as D from '../core/dates.js';
import { ui, day, setDay, closeSheet, setTab, tab } from './state.js';
import { settings, startDate } from '../core/model.js';
export { html, useState, useEffect, useRef, useLayoutEffect };

const P = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', drop: 'M12 3s7 7.2 7 12a7 7 0 0 1-14 0c0-4.800 7-12 7-12z', book: 'M4 5c3-1 6-.5 8 1.500C14 4.500 17 4 20 5v14c-3-1-6-.5-8 1.500C10 18.500 7 18 4 19zM12 6.500v14',
  dumbbell: 'M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10', food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2.500 1.500-3 5-3 9h3zM17 12v9', ruler: 'M3 15.500L15.500 3 21 8.500 8.500 21zM7 11.500l2 2M10 8.500l2.500 2.500M13 5.500l2 2',
  check: 'M5 12.500l4.500 4.500L19 7', moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', flag: 'M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 7h7M17 7h3M4 17h3M13 17h7M14 5v4M10 15v4', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', timer: 'M12 6a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM12 10v4l2.500 1.500M9.500 3h5',
  flame: 'M12 3c1 4 5 5.500 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C11 9 10.500 6 12 3z', star: 'M12 4l2.500 5.200 5.500.8-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.8z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.500 4.500',
  water: 'M6 4h12l-1.500 16h-9zM6.800 11c2-1.500 3.500 1 5.200 0s3-1.200 5 0', stretch: 'M12 4a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM4 6l8 4 8-4M12 10v5M12 15l-5 6M12 15l5 6', run: 'M14.500 4a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM6 11l4-3 4 2 1 3 3 1M12 10l-2 5 4 2v4M9 16l-4 3', pill: 'M5 12.500L12.500 5a4.200 4.200 0 0 1 6 6L11 18.500a4.200 4.200 0 0 1-6-6zM9 9l6 6',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.500.8 1 .8 2h5.400c0-1 .3-1.500.8-2A6 6 0 0 0 12 3z', phone: 'M7 3h10v18H7zM11 18h2', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z', more: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', play: 'M8 5l11 7-11 7z', trophy: 'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1.500 4.500 4 5M16 6h4c0 3-1.500 4.500-4 5M12 14v4M8 20h8',
};
export const Icon = ({ n, s = 20 }) => html`<svg class="ic" width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${P[n] || P.star} /></svg>`;
const FACE = ['M8.500 16.500c2-2.500 5-2.500 7 0', 'M8.500 16c2-1.500 5-1.500 7 0', 'M8.500 15.500h7', 'M8.500 14.500c2 2 5 2 7 0', 'M8 13.500c1 4.500 7 4.500 8 0z'];
export const Face = ({ m, s = 28 }) => html`<svg class="ic" width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d=${'M9 9.500v.6M15 9.500v.6' + FACE[m - 1]} /></svg>`;

export const Btn = ({ kind = '', icon, children, ...p }) => html`<button type="button" class=${'btn ' + kind} ...${p}>${icon && html`<${Icon} n=${icon} s=${18}/>`}${children}</button>`;
export const IconBtn = ({ n, label, ...p }) => html`<button type="button" class="ib" aria-label=${label} title=${label} ...${p}><${Icon} n=${n}/></button>`;
export const Card = ({ title, action, children, cls = '' }) => html`<section class=${'card ' + cls}>${(title || action) && html`<header><h2>${title}</h2>${action}</header>`}${children}</section>`;
export const Empty = ({ icon = 'star', title, text, children }) => html`<div class="empty"><span><${Icon} n=${icon} s=${26}/></span><h3>${title}</h3><p>${text}</p>${children}</div>`;
export const Bar = ({ v = 0, color = 'var(--c)' }) => html`<div class="bar"><i style=${`width:${Math.min(100, Math.max(0, v * 100))}%;background:${color}`}></i></div>`;
export const Stat = ({ label, value, unit, note }) => html`<div class="stat"><span>${label}</span><b>${value ?? '–'}${value != null && unit ? html`<small> ${unit}</small>` : ''}</b>${note && html`<em>${note}</em>`}</div>`;
export const Seg = ({ options, value, onChange, label }) => html`<div class="seg" role="tablist" aria-label=${label}>${options.map(([k, l]) => html`<button type="button" role="tab" key=${k} aria-selected=${k === value} onClick=${() => onChange(k)}>${l}</button>`)}</div>`;
export const Tabs = ({ id, options }) => html`<${Seg} label="Section" options=${options} value=${tab(id, options[0][0])} onChange=${v => setTab(id, v)}/>`;
export const Ring = ({ v = 0, size = 64, w = 6, color = 'var(--c)', children }) => { const r = (size - w) / 2, c = 2 * Math.PI * r; return html`<div class="ring" style=${`width:${size}px;height:${size}px`}><svg width=${size} height=${size} aria-hidden="true"><circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke=${color} stroke-opacity=".17" stroke-width=${w}/><circle class="arc" cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke=${color} stroke-width=${w} stroke-linecap="round" stroke-dasharray=${c} stroke-dashoffset=${c * (1 - Math.min(1, v || 0))} opacity=${v ? 1 : 0} transform=${`rotate(-90 ${size / 2} ${size / 2})`}/></svg><div>${children}</div></div>`; };
export const CheckBox = ({ on, label, onClick, sub, icon, right, disabled }) => html`<div class=${'check' + (on ? ' on' : '')}><button type="button" role="checkbox" aria-checked=${!!on} onClick=${onClick} disabled=${disabled}><i><${Icon} n="check" s=${15}/></i>${icon && html`<${Icon} n=${icon} s=${19}/>`}<span dir="auto">${label}${sub && html`<small>${sub}</small>`}</span></button>${right}</div>`;

/* Fields */
let fid = 0;
export const useId = p => { const r = useRef(null); return r.current ??= `${p || 'f'}-${++fid}`; };
export const Field = ({ label, error, hint, children, id }) => html`<div class=${'field' + (error ? ' bad' : '')}><label for=${id}>${label}</label>${children}${error ? html`<p class="err" role="alert">${error}</p>` : hint && html`<p>${hint}</p>`}</div>`;
export const TextField = ({ label, value, onInput, error, hint, type = 'text', ...p }) => { const id = useId(); return html`<${Field} ...${{ label, error, hint, id }}><input id=${id} type=${type} dir=${type === 'text' ? 'auto' : undefined} value=${value ?? ''} aria-invalid=${!!error} onInput=${e => onInput(e.target.value)} ...${p}/></${Field}>`; };
export const Area = ({ label, value, onInput, id: gid, ...p }) => {
  const own = useId(), id = gid || own, ref = useRef();
  useLayoutEffect(() => { const e = ref.current; e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; }, [value]);
  return html`<div class="field"><label for=${id}>${label}</label><textarea ref=${ref} id=${id} dir="auto" rows="2" value=${value ?? ''} onInput=${e => onInput(e.target.value)} ...${p}></textarea></div>`;
};
// Keeps what was typed ("12.") while passing on a clean number or null.
export const parseNum = s => { const t = String(s ?? '').trim().replace(',', '.'); if (!t) return null; const n = Number(t); return Number.isFinite(n) ? n : NaN; };
export const Num = ({ value, onNum, min = 0, max = 1e6, int, label, id, ...p }) => {
  const [t, setT] = useState(null), ok = n => n === null || (!Number.isNaN(n) && n >= min && n <= max && (!int || Number.isInteger(n)));
  const bad = t !== null && !ok(parseNum(t));
  return html`<input id=${id} class=${bad ? 'num bad' : 'num'} type="text" inputmode=${int ? 'numeric' : 'decimal'} autocomplete="off" aria-label=${label} aria-invalid=${bad} value=${t ?? value ?? ''}
    onFocus=${e => { setT(value == null ? '' : String(value)); e.target.select(); }} onInput=${e => { setT(e.target.value); const n = parseNum(e.target.value); if (ok(n)) onNum(n); }} onBlur=${() => setT(null)} ...${p}/>`;
};
export const NumField = ({ label, unit, hint, error, ...p }) => { const id = useId(); return html`<${Field} label=${label} id=${id} hint=${hint} error=${error}><div class="unit"><${Num} id=${id} ...${p}/>${unit && html`<span>${unit}</span>`}</div></${Field}>`; };
export const DateField = ({ label = 'Date', value, onInput, max = D.today(), ...p }) => html`<${TextField} type="date" label=${label} value=${value} max=${max} onInput=${v => D.isDate(v) && onInput(v)} ...${p}/>`;
export const Scale = ({ label, value, onPick, low, high }) => html`<div class="scale" role="group" aria-label=${label}><div><span>${label}</span><b>${value ? value + '/10' : '–'}</b></div><p>${Array.from({ length: 10 }, (_, i) => html`<button type="button" key=${i} class=${value > i ? 'on' : ''} aria-label=${`${label} ${i + 1} of 10`} aria-pressed=${value === i + 1} onClick=${() => onPick(value === i + 1 ? null : i + 1)}>${i + 1}</button>`)}</p>${low && html`<div class="ends"><small>${low}</small><small>${high}</small></div>`}</div>`;
export const DayPicker = ({ value, onChange }) => { const o = Array.from({ length: 7 }, (_, i) => (i + settings().weekFirst) % 7); return html`<div class="days" role="group" aria-label="Days">${o.map(i => html`<button type="button" key=${i} aria-pressed=${value.includes(i)} onClick=${() => onChange(value.includes(i) ? value.filter(x => x !== i) : [...value, i])}>${D.DAYS[i]}</button>`)}</div>`; };
export const Switch = ({ label, hint, on, onChange }) => html`<button type="button" class="switch" role="switch" aria-checked=${!!on} onClick=${() => onChange(!on)}><span>${label}${hint && html`<small>${hint}</small>`}</span><i></i></button>`;

/* Page pieces */
export const DateNav = ({ max = D.today() }) => { const d = day(); return html`<div class="datenav"><${IconBtn} n="left" label="Previous day" onClick=${() => setDay(D.add(d, -1))}/><label><span>${D.relative(d)}</span><input type="date" aria-label="Choose a date" value=${d} max=${max} onChange=${e => D.isDate(e.target.value) && e.target.value <= max && setDay(e.target.value)}/></label><${IconBtn} n="right" label="Next day" disabled=${d >= max} onClick=${() => setDay(D.add(d, 1))}/></div>`; };
export const Page = ({ title, color, right, children }) => html`<main class="page" style=${`--c:var(--${color || 'ember'})`}><div class="top"><h1>${title}</h1>${right}</div>${children}</main>`;
export const Month = ({ id, cell, onPick, legend }) => {
  const m = tab('month-' + id, null) || D.today().slice(0, 7) + '-01', first = settings().weekFirst, pad = (D.dow(m) - first + 7) % 7, n = D.diff(D.addMonths(m, 1), m), t = D.today();
  return html`<div class="month"><div class="mh"><${IconBtn} n="left" label="Previous month" disabled=${m <= startDate().slice(0, 7) + '-01'} onClick=${() => setTab('month-' + id, D.addMonths(m, -1))}/><b>${D.fmtMonth(m)}</b><${IconBtn} n="right" label="Next month" disabled=${D.addMonths(m, 1) > t} onClick=${() => setTab('month-' + id, D.addMonths(m, 1))}/></div>
  <div class="grid7">${Array.from({ length: 7 }, (_, i) => html`<small key=${i}>${D.DAYS[(i + first) % 7][0]}</small>`)}${Array.from({ length: pad }, (_, i) => html`<span key=${'p' + i}></span>`)}${D.range(m, n).map(d => { const c = d <= t ? cell(d) : null; return html`<button type="button" key=${d} class=${(c?.cls || '') + (d === t ? ' now' : '') + (d === day() ? ' sel' : '')} style=${c?.style} disabled=${d > t} aria-label=${D.fmtLong(d) + (c?.text ? ': ' + c.text : '')} onClick=${() => onPick?.(d)}><span>${+d.slice(8)}</span>${c?.dots && html`<i>${c.dots.map((k, i) => html`<u key=${i} class=${k}></u>`)}</i>`}</button>`; })}</div>${legend && html`<div class="legend">${legend.map(([k, l]) => html`<span key=${l}><u class=${k} style=${k.startsWith('var') || k.startsWith('color') ? 'background:' + k : ''}></u>${l}</span>`)}</div>`}</div>`;
};

/* Sheets: one at a time, slides up on a phone and sits centred on a wide screen. */
export const Sheet = ({ title, children, onSave, saveLabel = 'Save', onDelete, deleteLabel = 'Delete', disabled }) => {
  const ref = useRef(), [sure, setSure] = useState(false);
  useEffect(() => {
    const was = document.activeElement; ref.current.focus({ preventScroll: true });
    const key = e => {
      if (e.key === 'Escape') closeSheet();
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll('button:not(:disabled),input,select,textarea')].filter(x => x.offsetParent); if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === ref.current)) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    };
    addEventListener('keydown', key); document.documentElement.classList.add('locked');
    return () => { removeEventListener('keydown', key); document.documentElement.classList.remove('locked'); was?.focus?.({ preventScroll: true }); };
  }, []);
  return html`<div class="scrim" onClick=${e => e.target === e.currentTarget && closeSheet()}><form class="sheet" ref=${ref} tabindex="-1" role="dialog" aria-modal="true" aria-label=${title} novalidate onSubmit=${e => { e.preventDefault(); if (onSave && !disabled) onSave(); }}>
    <header><h2 dir="auto">${title}</h2><${IconBtn} n="close" label="Close" onClick=${closeSheet}/></header><div class="body">${children}</div>
    ${(onSave || onDelete) && html`<footer>${onDelete && html`<${Btn} kind=${sure ? 'danger' : 'quiet'} onClick=${() => sure ? onDelete() : setSure(true)}>${sure ? 'Tap again to confirm' : deleteLabel}</${Btn}>`}${onSave && html`<button class="btn main" disabled=${disabled}>${saveLabel}</button>`}</footer>`}</form></div>`;
};
