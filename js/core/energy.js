// BMI and daily energy estimate for adults.
// Resting energy: Mifflin-St Jeor (1990). BMI ranges: World Health Organization, adults.
export const ACTIVITY = [[1.2, 'Mostly sitting, little exercise'], [1.375, 'Light exercise, 1 to 3 days a week'], [1.55, 'Training 3 to 5 days a week'], [1.725, 'Hard training 6 to 7 days a week'], [1.9, 'Physical job and hard training']];
export const AIMS = { cut: ['Cut', -.15], keep: ['Maintain', 0], bulk: ['Bulk', .1] };
export const bmiLabel = b => b < 18.5 ? 'Underweight range' : b < 25 ? 'Healthy range' : b < 30 ? 'Overweight range' : 'Obesity range';
export function energy({ sex, age, height, weight, activity = 1.55, aim = 'keep' }) {
  if (!height || !weight) return null;
  const m = height / 100, bmi = weight / (m * m), out = { bmi: Math.round(bmi * 10) / 10 };
  if (!age) return out;
  // Adult BMI ranges and these formulas do not fit people who are still growing.
  if (age < 18) return { ...out, minor: true };
  if (!sex) return out;
  const rest = 10 * weight + 6.25 * height - 5 * age + (sex === 'm' ? 5 : -161), use = rest * activity;
  const under = bmi < 18.5, real = under && aim === 'cut' ? 'keep' : aim, raw = use * (1 + AIMS[real][1]), ten = x => Math.round(x / 10) * 10;
  const kcal = ten(Math.max(raw, rest)); // never below resting needs
  // Protein by body weight; above BMI 30 by the weight at BMI 25, so it is not overstated.
  const protein = Math.round((aim === 'cut' ? 2 : 1.8) * (bmi > 30 ? 25 * m * m : weight)), fat = Math.round(kcal * .25 / 9);
  return { ...out, rest: ten(rest), use: ten(use), noCut: under && aim === 'cut', floor: raw < rest, goals: { kcal, protein, fat, carbs: Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4)) } };
}
