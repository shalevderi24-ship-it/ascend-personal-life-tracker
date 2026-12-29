# ASCEND
Personal life tracker: skincare, habits, journal, training, nutrition, sleep, body, goals, weekly report. No build step.

- `js/core` data and logic: `store.js` (state, write queue), `backends.js` (Claude database or on-device IndexedDB), `model.js` (scores, streaks, records, weekly statistics)
- `js/ui` shared components and charts, `js/views` one file per section, `js/app.js` shell and routes
- `data/foods.json` USDA FoodData Central SR Legacy per 100 g, `[name, kcal, protein, carbs, fat]`, via tempo-food-db (CC BY 4.0, "Food nutrition data from TempoLife (tempolife.app)")

Run locally: `python3 -m http.server` in this folder. Test: `node tests/e2e.js` (needs Playwright).
Install on a phone: serve this folder over HTTPS (GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`), open the address on the phone and follow the card at the top. After changing files, raise `CACHE` in `sw.js`.
