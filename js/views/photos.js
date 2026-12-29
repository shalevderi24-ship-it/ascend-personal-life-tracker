// Progress photos, shared by Skincare and Body.
import { html, Btn, Card, Sheet, Empty, TextField, DateField, Icon, useState, useEffect } from '../ui/kit.js';
import { openSheet, closeSheet, setDraft, toast, tab, setTab } from '../ui/state.js';
import * as D from '../core/dates.js';
import { list, save, remove, uid, status } from '../core/store.js';
import { storePhoto } from '../core/media.js';

export const Photo = ({ id, alt }) => {
  const [s, set] = useState({}); useEffect(() => { let on = true; set({}); status.backend.photoUrl(id).then(u => on && set({ u })).catch(() => on && set({ bad: 1 })); return () => { on = false; }; }, [id]);
  return s.bad ? html`<div class="noimg">Photo unavailable</div>` : s.u ? html`<img src=${s.u} alt=${alt} draggable="false" onError=${() => set({ bad: 1 })}/>` : html`<div class="noimg load"></div>`;
};
const Upload = ({ kind, tag }) => {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const pick = async e => {
    const files = [...e.target.files]; e.target.value = ''; if (!files.length) return; setBusy(true); setErr('');
    try { let last; for (const f of files) { const asset = await storePhoto(f), id = uid(); const p = { kind, asset, date: D.today(), tag: tag || '', note: '' }; save('photos', id, p); last = { ...p, id }; } if (files.length === 1) openSheet('photo', last); else toast(`${files.length} photos added`); }
    catch (x) { setErr(x?.message || 'The photo could not be saved.'); }
    setBusy(false);
  };
  return html`<label class=${'btn main file' + (busy ? ' busy' : '')}><${Icon} n="camera" s=${18}/>${busy ? 'Saving photo…' : 'Add photo'}<input type="file" accept="image/*" multiple disabled=${busy} onChange=${pick}/></label>${err && html`<p class="err" role="alert">${err}</p>`}`;
};
const Compare = ({ a, b }) => { const [x, set] = useState(50); return html`<div class="compare" style=${`--x:${x}%`}><${Photo} id=${b.asset} alt=${'After, ' + D.fmtFull(b.date)}/><div class="over"><${Photo} id=${a.asset} alt=${'Before, ' + D.fmtFull(a.date)}/></div><i></i><span>${D.fmtFull(a.date)}</span><span>${D.fmtFull(b.date)}</span><input type="range" min="0" max="100" value=${x} aria-label="Slide between before and after" onInput=${e => set(+e.target.value)}/></div>`; };

export const Photos = ({ kind }) => {
  const all = list('photos').filter(p => p.kind === kind).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)), tags = [...new Set(all.map(p => p.tag).filter(Boolean))], tk = 'ptag-' + kind, flt = tags.includes(tab(tk, '')) ? tab(tk, '') : '', ps = all.filter(p => !flt || p.tag === flt);
  const A = ps.find(p => p.id === tab('pa-' + kind)) || ps[0], B = ps.find(p => p.id === tab('pb-' + kind)) || ps.at(-1), sel = (k, v) => html`<select id=${k + kind} aria-label=${k === 'pa-' ? 'Before photo' : 'After photo'} value=${v.id} onChange=${e => setTab(k + kind, e.target.value)}>${ps.map(p => html`<option key=${p.id} value=${p.id} selected=${p.id === v.id}>${D.fmtFull(p.date)}${p.tag ? ', ' + p.tag : ''}</option>`)}</select>`;
  if (!all.length) return html`<${Card}><${Empty} icon="camera" title="No photos yet" text="Take one now in good light. In a few weeks you can slide between the two."><${Upload} kind=${kind}/></${Empty}></${Card}>`;
  return html`${tags.length > 0 && html`<div class="chips">${['', ...tags].map(t => html`<button type="button" key=${t} aria-pressed=${t === flt} onClick=${() => setTab(tk, t)}>${t || 'All'}</button>`)}</div>`}<div class="cols"><${Card} title="Before and after">${ps.length > 1 ? html`<div class="two">${sel('pa-', A)}${sel('pb-', B)}</div><${Compare} a=${A} b=${B}/>${D.diff(B.date, A.date) !== 0 && html`<p class="muted">${Math.abs(D.diff(B.date, A.date))} days apart</p>`}` : html`<p class="muted">Add a second photo to compare them.</p>`}</${Card}>
    <${Card} title="All photos" action=${html`<${Upload} kind=${kind} tag=${flt}/>`}><div class="gallery">${[...ps].reverse().map(p => html`<button type="button" key=${p.id} aria-label=${'Photo from ' + D.fmtFull(p.date)} onClick=${() => openSheet('photo', p)}><${Photo} id=${p.asset} alt=""/><span>${D.fmtShort(p.date)}</span></button>`)}</div></${Card}></div>`;
};
const PhotoSheet = ({ draft: f }) => {
  const [err, setErr] = useState('');
  return html`<${Sheet} title="Photo" onSave=${() => { const { id, ...p } = f; save('photos', id, p); closeSheet(); }} onDelete=${async () => { try { await status.backend.dropPhoto(f.asset); remove('photos', f.id); closeSheet(); toast('Photo deleted'); } catch (e) { setErr('The photo could not be deleted. Try again.'); } }}><div class="preview"><${Photo} id=${f.asset} alt=${'Photo from ' + D.fmtFull(f.date)}/></div>${err && html`<p class="err">${err}</p>`}<${DateField} value=${f.date} onInput=${date => setDraft({ date })}/><${TextField} label="Angle or area" placeholder="Front, left side, forehead" maxlength="40" value=${f.tag} onInput=${tag => setDraft({ tag })}/><${TextField} label="Note" maxlength="300" value=${f.note} onInput=${note => setDraft({ note })}/></${Sheet}>`;
};
export const sheets = { photo: PhotoSheet };
