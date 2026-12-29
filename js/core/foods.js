// Food search over the bundled USDA SR Legacy table (per 100 g). Hebrew words map to English search terms.
let rows = null, loading = null;
export const loadFoods = () => loading ??= fetch('data/foods.json').then(r => { if (!r.ok) throw new Error('Food database did not load'); return r.json(); })
  .then(d => rows = d.map(([name, kcal, p, c, f]) => ({ name, kcal, p, c, f, per: 100, unit: 'g', key: name.toLowerCase(), db: true }))).catch(e => { loading = null; throw e; });
const HE = { 'חזה עוף': 'chicken breast', 'עוף': 'chicken', 'הודו': 'turkey', 'בקר': 'beef', 'בשר טחון': 'beef ground', 'סטייק': 'beef steak', 'כבש': 'lamb', 'סלמון': 'salmon', 'טונה': 'tuna', 'דג': 'fish', 'ביצה': 'egg whole', 'ביצים': 'egg whole', 'חלבון ביצה': 'egg white', 'חביתה': 'egg omelet', 'אורז': 'rice', 'אורז מלא': 'rice brown', 'פסטה': 'pasta', 'ספגטי': 'spaghetti', 'לחם': 'bread', 'לחם מלא': 'bread whole-wheat', 'פיתה': 'pita', 'שיבולת שועל': 'oats', 'קוואקר': 'oats', 'קינואה': 'quinoa', 'בורגול': 'bulgur', 'קוסקוס': 'couscous', 'תפוח אדמה': 'potatoes', 'תפוחי אדמה': 'potatoes', 'בטטה': 'sweet potato', 'צ׳יפס': 'french fried', "צ'יפס": 'french fried', 'עדשים': 'lentils', 'חומוס': 'hummus', 'גרגירי חומוס': 'chickpeas', 'טחינה': 'tahini', 'פלאפל': 'falafel', 'טופו': 'tofu', 'שעועית': 'beans', 'אפונה': 'peas', 'חלב': 'milk', 'יוגורט': 'yogurt', 'יוגורט יווני': 'yogurt greek', "קוטג'": 'cheese cottage', 'קוטג׳': 'cheese cottage', 'קוטג': 'cheese cottage', 'גבינה': 'cheese', 'גבינה צהובה': 'cheese gouda', 'גבינת שמנת': 'cream cheese', 'מוצרלה': 'mozzarella', 'פטה': 'feta', 'חמאה': 'butter', 'שמן זית': 'oil olive', 'שמן': 'oil', 'מיונז': 'mayonnaise', 'קטשופ': 'catsup', 'אבוקדו': 'avocado', 'בננה': 'bananas', 'תפוח': 'apples', 'תפוז': 'oranges', 'ענבים': 'grapes', 'אבטיח': 'watermelon', 'מלון': 'melons', 'תות': 'strawberries', 'תותים': 'strawberries', 'אוכמניות': 'blueberries', 'מנגו': 'mangos', 'אגס': 'pears', 'אפרסק': 'peaches', 'תמר': 'dates', 'תמרים': 'dates', 'רימון': 'pomegranates', 'עגבניה': 'tomatoes', 'עגבנייה': 'tomatoes', 'עגבניות': 'tomatoes', 'מלפפון': 'cucumber', 'גזר': 'carrots', 'פלפל': 'peppers', 'בצל': 'onions', 'חסה': 'lettuce', 'ברוקולי': 'broccoli', 'כרובית': 'cauliflower', 'כרוב': 'cabbage', 'תרד': 'spinach', 'חציל': 'eggplant', 'קישוא': 'squash zucchini', 'פטריות': 'mushrooms', 'תירס': 'corn', 'שקדים': 'almonds', 'אגוזי מלך': 'walnuts', 'קשיו': 'cashew', 'בוטנים': 'peanuts', 'חמאת בוטנים': 'peanut butter', 'גרעינים': 'sunflower seeds', 'שוקולד': 'chocolate', 'גלידה': 'ice cream', 'עוגה': 'cake', 'עוגיות': 'cookies', 'דבש': 'honey', 'סוכר': 'sugars', 'קפה': 'coffee', 'תה': 'tea', 'מיץ תפוזים': 'orange juice', 'קולה': 'cola', 'בירה': 'beer', 'יין': 'wine', 'פיצה': 'pizza', 'המבורגר': 'hamburger', 'נקניק': 'salami', 'גרנולה': 'granola', 'קורנפלקס': 'corn flakes', 'אבקת חלבון': 'protein powder' };
export const translate = q => {
  if (!/[\u0590-\u05FF]/.test(q)) return q;
  let s = ' ' + q.trim() + ' ';
  for (const k of Object.keys(HE).sort((a, b) => b.length - a.length)) s = s.replace(' ' + k + ' ', ' ' + HE[k] + ' ');
  return s.trim();
};
export function searchFoods(q, max = 40) {
  if (!rows) return [];
  const words = translate(q).toLowerCase().split(/[\s,]+/).filter(Boolean); if (!words.length) return [];
  const stem = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
  const out = [];
  for (const r of rows) {
    let s = 0, ok = true;
    for (const w of words) { const i = r.key.indexOf(stem(w)); if (i < 0) { ok = false; break; } s += i === 0 ? 0 : /[\s,(-]/.test(r.key[i - 1]) ? 4 + i / 10 : 25; }
    if (ok) out.push([s + r.key.length / 12 + (/\b(raw|cooked|plain)\b/.test(r.key) ? -1.5 : 0) + (/babyfood|industrial|restaurant|fast foods/.test(r.key) ? 12 : 0), r]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]);
}
