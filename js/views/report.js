import { html, Icon, Btn, Card, Page, Bar, Stat, Empty, Ring } from '../ui/kit.js';
import { Bars, Line } from '../ui/charts.js';
import { tab, go } from '../ui/state.js';
import * as D from '../core/dates.js';
import * as M from '../core/model.js';
import { WeekNav, Reflection } from './journal.js';

const pc = x => Math.round(x * 100) + '%';
// The strongest thing that happened, in a fixed order of weight.
export function achievement(W) {
  const pr = [...W.records].sort((a, b) => b.gain - a.gain)[0], perfect = W.scores.filter(s => s === 1).length, h = [...W.habits].filter(x => x.r.of > 2).sort((a, b) => b.r.pct - a.r.pct || b.r.of - a.r.of)[0];
  if (W.goals.length) return ['flag', `Completed the goal "${W.goals[0].title}"`, W.goals.length > 1 ? `and ${W.goals.length - 1} more this week` : 'A finished goal outranks any daily number.'];
  if (pr) return ['trophy', `${pr.name}: ${M.setLabel(pr)}`, `${(pr.gain * 100).toFixed(1)}% above your previous best`];
  if (perfect) return ['star', `${perfect} ${perfect === 1 ? 'day' : 'days'} with everything done`, 'Routines, habits and logs all complete'];
  if (h && h.r.pct >= .8) return ['check', `${h.h.name}: ${h.r.n} of ${h.r.of} days`, 'Your most consistent habit'];
  if (W.sessions.length) return ['dumbbell', `${W.sessions.length} ${W.sessions.length === 1 ? 'workout' : 'workouts'} finished`, `${Math.round(W.volume).toLocaleString('en-GB')} kg lifted in total`];
  return null;
}
export function improvements(W) {
  const S = M.settings(), o = [], miss = (r, l) => r && r.pct < .8 && o.push([1 - r.pct, l, `Complete on ${r.n} of ${r.of} days.`]);
  miss(W.am, 'Morning skincare'); miss(W.pm, 'Evening skincare');
  if (W.planned && W.sessions.length < W.planned && D.add(W.start, 6) < D.today()) o.push([1 - W.sessions.length / W.planned, 'Training', `${W.sessions.length} of ${W.planned} planned workouts done.`]);
  if (W.sleep != null && W.sleep < S.sleepTarget - 15) o.push([Math.min(1, (S.sleepTarget - W.sleep) / 120), 'Sleep', `${D.hm(W.sleep)} on average, ${Math.round(S.sleepTarget - W.sleep)} minutes under target.`]);
  if (W.days.length && W.logged / W.days.length < .7) o.push([.6 * (1 - W.logged / W.days.length), 'Food log', `Food logged on ${W.logged} of ${W.days.length} days, so the averages say little.`]);
  if (W.p != null && S.goals.protein && W.p < S.goals.protein * .9) o.push([1 - W.p / S.goals.protein, 'Protein', `${Math.round(W.p)} g a day against a goal of ${S.goals.protein} g.`]);
  if (W.kcal != null && S.goals.kcal && Math.abs(W.kcal / S.goals.kcal - 1) > .12) o.push([Math.abs(W.kcal / S.goals.kcal - 1), 'Calories', `${Math.round(W.kcal).toLocaleString('en-GB')} a day, ${Math.round(Math.abs(W.kcal - S.goals.kcal))} ${W.kcal > S.goals.kcal ? 'above' : 'below'} the goal.`]);
  if (W.stress != null && W.stress >= 7) o.push([.5, 'Stress', `Averaged ${W.stress.toFixed(1)} of 10.`]);
  W.habits.filter(x => x.r.of > 1 && x.r.pct < .5).forEach(x => o.push([.8 * (1 - x.r.pct), x.h.name, `Done on ${x.r.n} of ${x.r.of} days.`]));
  return o.sort((a, b) => b[0] - a[0]).slice(0, 4);
}
export function Report() {
  const cur = M.weekOf(D.today()), s = tab('rweek', null) || cur, W = M.week(s), P = M.week(D.add(s, -7)), best = achievement(W), imp = improvements(W), wt = M.series('weight').filter(p => p.x <= D.add(s, 6) && p.x > D.add(s, -50));
  const head = html`<${WeekNav} k="rweek"/>`;
  if (W.score == null) return html`<${Page} title="Weekly report" color="ember" right=${head}><${Card}><${Empty} icon="chart" title="Nothing tracked this week" text="The report builds itself from what you log. Check back after a day or two."/></${Card}></${Page}>`;
  const lab = d => D.DAYS[D.dow(d)], rows = [W.am && ['Morning skincare', W.am, P.am, '--rose'], W.pm && ['Evening skincare', W.pm, P.pm, '--rose'], ...W.habits.map(x => [x.h.name, x.r, P.habits.find(y => y.h.id === x.h.id)?.r, '--gold'])].filter(Boolean);
  // Strength: estimated max this week against each exercise's last session before it.
  const strength = [...M.exHistory().values()].map(h => { const a = h.rows.filter(r => W.all.includes(r.date) && r.e1), b = h.rows.filter(r => r.date < s && r.e1).at(-1); return a.length && b ? { name: h.name, d: Math.max(...a.map(r => r.e1)) / b.e1 - 1 } : null; }).filter(Boolean).sort((a, b) => b.d - a.d);
  return html`<${Page} title="Weekly report" color="ember" right=${head}>
    <div class="rtop"><${Card} cls="flat"><${Ring} v=${W.score} size=${132} w=${11}><b>${Math.round(W.score * 100)}%</b><small>average day</small></${Ring}><p>${P.score != null ? (Math.round((W.score - P.score) * 100) === 0 ? 'Level with the week before.' : `${Math.abs(Math.round((W.score - P.score) * 100))} points ${W.score > P.score ? 'above' : 'below'} the week before (${pc(P.score)}).`) : 'Your first tracked week.'}</p></${Card}>
    <${Card} title="Best achievement" cls="bestc">${best ? html`<${Icon} n=${best[0]} s=${34}/><h3 dir="auto">${best[1]}</h3><p>${best[2]}</p>` : html`<p class="muted">Log a workout, finish a routine or complete a goal and it is named here.</p>`}</${Card}></div>
    <div class="cols"><div>
      <${Card} title="Day by day"><${Bars} items=${W.all.map((d, i) => ({ label: lab(d), title: D.fmtMed(d), v: W.scores[i] == null ? null : Math.round(W.scores[i] * 100) }))} max=${100} fmt=${v => v + '%'} label="Completion by day"/></${Card}>
      <${Card} title="Consistency">${rows.map(([l, r, p, c]) => html`<div class="row" key=${l} title=${p ? `Week before: ${p.n}/${p.of}` : ''}><span dir="auto">${l}</span><${Bar} v=${r.pct} color=${`var(${c})`}/><b>${r.n}/${r.of}</b></div>`)}</${Card}>
      <${Card} title="Training" ><div class="stats" style="--c:var(--orange)"><${Stat} label="Workouts" value=${W.sessions.length} note=${W.planned ? `of ${W.planned} planned` : `week before ${P.sessions.length}`}/><${Stat} label="Volume" value=${Math.round(W.volume).toLocaleString('en-GB')} unit="kg" note=${P.volume ? `week before ${Math.round(P.volume).toLocaleString('en-GB')}` : null}/><${Stat} label="Records" value=${W.records.length}/></div>${strength.length > 0 && html`<h3>Strength against the last session</h3>${strength.slice(0, 6).map(x => html`<div class="line" key=${x.name}><span dir="auto">${x.name}</span><b class=${Math.abs(x.d) < .0005 ? 'muted' : x.d > 0 ? 'up' : 'dn'}>${Math.abs(x.d) < .0005 ? 'Same' : `${x.d > 0 ? '+' : '−'}${Math.abs(x.d * 100).toFixed(1)}%`}</b></div>`)}`}</${Card}></div>
    <div><${Card} title="Needs attention">${imp.length ? imp.map(([, l, t]) => html`<div class="imp" key=${l}><b dir="auto">${l}</b><p>${t}</p></div>`) : html`<p>Nothing stands out. Everything tracked is on course.</p>`}</${Card}>
      <${Card} title="Nutrition"><div class="stats"><${Stat} label="Average calories" value=${W.kcal != null ? Math.round(W.kcal).toLocaleString('en-GB') : null} note=${P.kcal ? `week before ${Math.round(P.kcal).toLocaleString('en-GB')}` : null}/><${Stat} label="Average protein" value=${W.p != null ? Math.round(W.p) : null} unit="g" note=${P.p ? `week before ${Math.round(P.p)} g` : null}/><${Stat} label="Days logged" value=${W.logged} note=${`of ${W.days.length}`}/></div>${W.logged > 0 && html`<div style="--c:var(--teal)"><${Bars} h=${140} items=${W.all.map(d => ({ label: lab(d), title: D.fmtMed(d), v: M.totals(d).n ? M.totals(d).kcal : null }))} goal=${M.settings().goals.kcal} goalLabel=${'Goal ' + (M.settings().goals.kcal || 0).toLocaleString('en-GB')} fmt=${v => v.toLocaleString('en-GB') + ' kcal'} label="Calories by day"/></div>`}</${Card}>
      <${Card} title="Sleep"><div class="stats"><${Stat} label="Average" value=${W.sleep != null ? D.hm(W.sleep) : null} note=${P.sleep != null ? `week before ${D.hm(P.sleep)}` : null}/><${Stat} label="Quality" value=${W.sleepQ?.toFixed(1)} unit="/10"/><${Stat} label="Nights logged" value=${W.nights}/></div></${Card}>
      <${Card} title="Weight">${W.weight ? html`<p class="big">${W.weight.last} <small>kg</small></p><p class="muted">${W.weight.d == null ? 'First weigh-in.' : `${W.weight.d > 0 ? '+' : W.weight.d < 0 ? '−' : ''}${Math.abs(W.weight.d).toFixed(1)} kg against the previous weigh-in`}</p>` : html`<p class="muted">No weigh-in this week.</p>`}${wt.length > 1 && html`<div style="--c:var(--green)"><${Line} points=${wt} h=${140} fmt=${v => v + ' kg'} label="Weight"/></div>`}</${Card}></div></div>
    <${Card} title="Journal highlights"><div style="--c:var(--violet)"><${Reflection} start=${s}/></div></${Card}></${Page}>`;
}
