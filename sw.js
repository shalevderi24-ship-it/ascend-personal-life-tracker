// Offline support for the installed app: network first, saved copy when offline.
const CACHE = 'ascend-v4';
const FILES = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'data/foods.json', 'vendor/preact-htm.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'js/app.js',
  ...['dates', 'backends', 'store', 'defaults', 'model', 'foods', 'media', 'backup', 'energy'].map(f => `js/core/${f}.js`), ...['state', 'kit', 'charts'].map(f => `js/ui/${f}.js`),
  ...['today', 'skincare', 'photos', 'journal', 'workouts', 'nutrition', 'body', 'habits', 'sleep', 'goals', 'report', 'preferences', 'calculator', 'install'].map(f => `js/views/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ascend-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
