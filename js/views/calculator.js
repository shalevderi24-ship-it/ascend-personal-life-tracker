// BMI and calorie calculator, used in setup and as a sheet.
import { html, NumField, Seg, Stat, Sheet } from '../ui/kit.js';
import { setDraft, closeSheet, toast } from '../ui/state.js';
import { energy, ACTIVITY, AIMS, bmiLabel } from '../core/energy.js';
import { get, save } from '../core/store.js';
import { series } from '../core/model.js';

export const Calculator = ({ v, set }) => {
  const r = energy(v), g = r?.goals, n = x => x.toLocaleString('en-GB');
  return html`<div class="calcu"><div class="two"><${NumField} label="Height" unit="cm" min=${100} max=${250} value=${v.height} onNum=${height => set({ height })}/><${NumField} label="Weight" unit="kg" min=${25} max=${350} value=${v.weight} onNum=${weight => set({ weight })}/><${NumField} label="Age" unit="years" int=${true} min=${5} max=${110} value=${v.age} onNum=${age => set({ age })}/><div class="field"><label>Sex, for the formula</label><${Seg} label="Sex, for the formula" options=${[['m', 'Male'], ['f', 'Female']]} value=${v.sex} onChange=${sex => set({ sex })}/></div></div>
    <div class="field"><label for="c-act">Activity</label><select id="c-act" onChange=${e => set({ activity: +e.target.value })}>${ACTIVITY.map(([k, l]) => html`<option key=${k} value=${k} selected=${(v.activity || 1.55) === k}>${l}</option>`)}</select></div>
    <div class="field"><label>Goal</label><${Seg} label="Goal" options=${Object.entries(AIMS).map(([k, a]) => [k, a[0]])} value=${v.aim || 'keep'} onChange=${aim => set({ aim })}/></div>
    ${r && html`<div class="result"><div class="stats"><${Stat} label="BMI" value=${r.bmi.toFixed(1)} note=${r.minor ? null : bmiLabel(r.bmi)}/>${g && html`<${Stat} label="To maintain" value=${n(r.use)} unit="kcal"/>`}</div>
      ${r.minor ? html`<p>Under 18, adult BMI ranges and calorie formulas do not apply. A doctor or dietitian can set a target that leaves room for growth.</p>` : g ? html`<p class="muted">${AIMS[r.noCut ? 'keep' : v.aim || 'keep'][0]}: daily target</p><p class="big">${n(g.kcal)} <small>kcal</small></p><p>Protein ${g.protein} g, carbs ${g.carbs} g, fat ${g.fat} g</p>${r.noCut && html`<p class="err" role="status">Your BMI is already in the underweight range, so no calorie cut is suggested. This is the amount that maintains your weight.</p>`}${r.floor && html`<p class="muted">Kept at your resting needs instead of going lower.</p>`}<p class="muted">An estimate for healthy adults: 15% under maintenance for a cut, 10% over for a bulk. Follow your weight for two to three weeks and adjust. BMI does not tell muscle from fat.</p>` : html`<p class="muted">Add your age and sex to get a calorie target.</p>`}</div>`}</div>`;
};
export const calcStart = () => ({ activity: 1.55, aim: 'keep', ...get('settings', 'main')?.profile, ...(series('weight').length ? { weight: series('weight').at(-1).y } : {}) });
const CalcSheet = ({ draft: f }) => { const g = energy(f)?.goals; return html`<${Sheet} title="BMI and calories" saveLabel="Use as my daily goals" disabled=${!g} onSave=${() => { save('settings', 'main', { ...get('settings', 'main'), profile: f, goals: g }); closeSheet(); toast(`Daily goal set to ${g.kcal.toLocaleString('en-GB')} kcal`); }}><${Calculator} v=${f} set=${setDraft}/></${Sheet}>`; };
export const sheets = { calc: CalcSheet };
