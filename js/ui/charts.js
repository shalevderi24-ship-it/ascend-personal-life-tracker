// Small SVG charts: thin marks, one axis, a tooltip on touch or hover.
import { html, useState, useEffect, useRef } from './kit.js';
import * as D from '../core/dates.js';

const useWidth = () => { const ref = useRef(), [w, set] = useState(0); useEffect(() => { const o = new ResizeObserver(() => ref.current && set(ref.current.clientWidth)); o.observe(ref.current); set(ref.current.clientWidth); return () => o.disconnect(); }, []); return [ref, w]; };
const nice = (lo, hi, n = 3) => {
  if (hi - lo < 1e-9) { const p = Math.abs(hi) * .05 || 1; lo -= p; hi += p; }
  const raw = (hi - lo) / n, m = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(k => k * m >= raw) * m;
  const a = Math.floor(lo / s + 1e-9) * s, b = Math.ceil(hi / s - 1e-9) * s, t = []; for (let v = a; v <= b + s / 2; v += s) t.push(+v.toFixed(6)); return t;
};
const short = v => Math.abs(v) >= 1e4 ? +(v / 1000).toFixed(1) + 'K' : v.toLocaleString('en-GB', { maximumFractionDigits: 1 });
const Tip = ({ x, w, children }) => html`<div class="tip" style=${`left:${Math.min(Math.max(x, 62), w - 62)}px`}>${children}</div>`;

export const Line = ({ points, h = 180, fmt = short, goal, goalLabel, min, max, ticks, label }) => {
  const [ref, w] = useWidth(), [hi, setHi] = useState(null);
  if (!points.length) return null;
  const ys = points.map(p => p.y).concat(goal ?? []), t = ticks || nice(min ?? Math.min(...ys), max ?? Math.max(...ys)), L = 40, R = 14, T = 14, B = 24;
  const x0 = points[0].x, span = Math.max(1, D.diff(points.at(-1).x, x0));
  const X = p => points.length === 1 ? (L + w - R) / 2 : L + D.diff(p.x, x0) / span * (w - L - R), Y = v => T + (1 - (v - t[0]) / (t.at(-1) - t[0])) * (h - T - B);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(p).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  const pick = e => { const x = e.clientX - ref.current.getBoundingClientRect().left; let b = 0; points.forEach((p, i) => { if (Math.abs(X(p) - x) < Math.abs(X(points[b]) - x)) b = i; }); setHi(b); };
  const cur = hi != null ? points[Math.min(hi, points.length - 1)] : null, last = points.at(-1);
  return html`<div class="chart" ref=${ref} style=${`height:${h}px`} role="img" aria-label=${`${label}. Latest ${fmt(last.y)} on ${D.fmtShort(last.x)}.`} onPointerMove=${pick} onPointerDown=${pick} onPointerLeave=${() => setHi(null)}>${w > 0 && html`<svg width=${w} height=${h}>
    ${t.map(v => html`<g key=${v}><line x1=${L} x2=${w - R} y1=${Y(v)} y2=${Y(v)} class="gl"/><text x=${L - 8} y=${Y(v) + 4} text-anchor="end">${short(v)}</text></g>`)}
    ${goal != null && html`<line x1=${L} x2=${w - R} y1=${Y(goal)} y2=${Y(goal)} class="goal"/><text x=${w - R} y=${Y(goal) - 6} text-anchor="end">${goalLabel}</text>`}
    ${points.length > 1 && html`<path d=${`${line}L${X(last)} ${h - B}L${X(points[0])} ${h - B}Z`} fill="var(--c)" opacity=".1"/><path d=${line} class="ln"/>`}
    ${points.length < 14 && points.map(p => html`<circle key=${p.x} cx=${X(p)} cy=${Y(p.y)} r="4" class="dot"/>`)}
    <circle cx=${X(cur || last)} cy=${Y((cur || last).y)} r="5" class="dot"/>${cur && html`<line x1=${X(cur)} x2=${X(cur)} y1=${T} y2=${h - B} class="cross"/>`}
    <text x=${points.length > 1 ? L : X(last)} y=${h - 6} text-anchor=${points.length > 1 ? 'start' : 'middle'}>${D.fmtShort(points[0].x)}</text>${points.length > 1 && html`<text x=${w - R} y=${h - 6} text-anchor="end">${D.fmtShort(last.x)}</text>`}</svg>`}
    ${cur && html`<${Tip} x=${X(cur)} w=${w}><b>${fmt(cur.y)}</b><span>${D.fmtMed(cur.x)}</span></${Tip}>`}</div>`;
};

export const Bars = ({ items, h = 170, fmt = short, goal, goalLabel, max, ticks, label, onPick }) => {
  const [ref, w] = useWidth(), [hi, setHi] = useState(null);
  const t = ticks || nice(0, max ?? Math.max(1, goal || 0, ...items.map(i => i.v || 0))), L = 40, R = 6, T = 16, B = 24, step = (w - L - R) / items.length, bw = Math.min(24, step * .62), Y = v => T + (1 - v / t.at(-1)) * (h - T - B), every = Math.ceil(items.length / Math.max(1, Math.floor((w - L) / 44)));
  const pick = e => { const i = Math.floor((e.clientX - ref.current.getBoundingClientRect().left - L) / step); setHi(i >= 0 && i < items.length ? i : null); };
  const cur = hi != null && items[hi];
  return html`<div class="chart" ref=${ref} style=${`height:${h}px`} role="img" aria-label=${`${label}: ${items.map(i => `${i.title || i.label} ${i.v == null ? 'no data' : fmt(i.v)}`).join(', ')}`} onPointerMove=${pick} onPointerDown=${pick} onPointerLeave=${() => setHi(null)} onClick=${() => cur && onPick?.(cur)}>${w > 0 && html`<svg width=${w} height=${h}>
    ${t.map(v => html`<g key=${v}><line x1=${L} x2=${w - R} y1=${Y(v)} y2=${Y(v)} class="gl"/><text x=${L - 8} y=${Y(v) + 4} text-anchor="end">${short(v)}</text></g>`)}
    ${items.map((it, i) => { const x = L + step * i + (step - bw) / 2, y = Y(it.v || 0), H = h - B - y, r = Math.min(4, H, bw / 2); return html`<g key=${i}>${it.v > 0 && html`<path d=${`M${x} ${h - B}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${h - B}Z`} fill=${it.color || 'var(--c)'} opacity=${hi == null || hi === i ? 1 : .45}/>`}${i % every === 0 && html`<text x=${x + bw / 2} y=${h - 6} text-anchor="middle">${it.label}</text>`}</g>`; })}
    ${goal != null && goal > 0 && html`<line x1=${L} x2=${w - R} y1=${Y(goal)} y2=${Y(goal)} class="goal"/><text x=${w - R} y=${Y(goal) - 5} text-anchor="end" class="halo">${goalLabel}</text>`}</svg>`}
    ${cur && html`<${Tip} x=${L + step * (hi + .5)} w=${w}><b>${cur.v == null ? 'No data' : fmt(cur.v)}</b><span>${cur.title || cur.label}</span></${Tip}>`}</div>`;
};

/* The week as a climb: each day's completion is its altitude. Last week stands behind it. */
const curve = p => p.map((q, i) => { if (!i) return `M${q[0]} ${q[1]}`; const a = p[i - 1], m = (a[0] + q[0]) / 2; return `C${m} ${a[1]} ${m} ${q[1]} ${q[0]} ${q[1]}`; }).join('');
export const Ridge = ({ days, scores, before, selected, onPick }) => {
  const [ref, w] = useWidth(), h = 190, base = h - 40, top = 26, step = w / 7, t = D.today(), X = i => step * (i + .5), Y = v => base - 8 - (v || 0) * (base - top - 8);
  const now = days.filter(d => d <= t).length, pts = scores.slice(0, now).map((v, i) => [X(i), Y(v)]), wide = p => [[-10, p[0][1] + 12], ...p];
  const end = pts.at(-1), front = pts.length ? wide(pts).concat(now < 7 ? [[end[0] + step * .95, h + 4]] : [[w + 10, end[1] + 10]]) : null, back = wide(before.map((v, i) => [X(i), Y(v) - 4])).concat([[w + 10, Y(before[6]) + 8]]);
  return html`<div class="ridge" ref=${ref}>${w > 0 && html`<svg width=${w} height=${h} aria-hidden="true"><defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a4b"/><stop offset="1" stop-color="#7a2f2c"/></linearGradient></defs>
    <path d=${curve(back) + `V${h}H-10Z`} fill="#352a28"/>
    ${front && html`<path d=${curve(front) + `V${h}H-10Z`} fill="url(#dawn)"/><path d=${curve(wide(pts))} fill="none" stroke="#ffd2b0" stroke-width="2" stroke-linecap="round"/>`}
    ${pts.map((p, i) => html`<circle key=${i} cx=${p[0]} cy=${p[1]} r=${days[i] === selected ? 6 : 3.5} fill=${days[i] === selected ? '#fff' : '#ffd2b0'} stroke="#7a2f2c" stroke-width="2"/>`)}</svg>`}
    <div>${days.map((d, i) => html`<button type="button" key=${d} aria-pressed=${d === selected} disabled=${d > t} aria-label=${`${D.fmtLong(d)}, ${scores[i] == null ? 'nothing tracked' : Math.round(scores[i] * 100) + ' percent'}`} onClick=${() => onPick(d)}><b>${scores[i] == null ? '' : Math.round(scores[i] * 100)}</b><span>${D.DAYS[D.dow(d)]}</span></button>`)}</div></div>`;
};
