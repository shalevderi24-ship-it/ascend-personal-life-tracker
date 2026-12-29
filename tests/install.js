// Installation card, served from a sub-folder as on GitHub Pages. Run: node tests/install.js [screenshot-folder]
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2], base = '/ascend/', T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webmanifest: 'application/manifest+json' };
const missing = [], srv = http.createServer((q, r) => { let f = q.url.split('?')[0]; f = f.startsWith(base) ? f.slice(base.length) || 'index.html' : null; if (!f || !fs.existsSync(path.join(root, f))) { missing.push(q.url); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(path.join(root, f)).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(4174, r));
  const b = await chromium.launch({ slowMo: 45 }), url = 'http://localhost:4174' + base, errs = [], card = p => p.locator('.install');
  const open = async d => { const cx = await b.newContext(devices[d]), p = await cx.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.getByText('Set up your day').waitFor(); return p; };
  const setUp = async p => { for (let i = 0; i < 4; i++) await p.getByRole('button', { name: 'Next', exact: true }).click(); await p.getByRole('button', { name: 'Start tracking' }).click(); await p.locator('.today').waitFor(); };
  const wide = async p => assert((await p.evaluate(() => document.documentElement.scrollWidth)) <= p.viewportSize().width, 'page too wide');
  const i = await open('iPhone 13'); await card(i).getByText('Add to Home Screen').waitFor(); await card(i).getByText('Do this before you start').waitFor(); await wide(i); if (out) await i.screenshot({ path: out + '/install-iphone.png' });
  await setUp(i); await card(i).getByText('starts empty').waitFor(); await wide(i); await card(i).getByRole('button', { name: 'Not now' }).click(); assert.equal(await card(i).count(), 0); await i.reload(); await i.locator('.today').waitFor(); assert.equal(await card(i).count(), 0); console.log('ok   iPhone steps, hide');
  const a = await open('Pixel 7'); await card(a).getByText('Add to Home screen').waitFor();
  await a.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.prompted = 1; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); });
  if (out) await a.screenshot({ path: out + '/install-android.png' }); await card(a).getByRole('button', { name: 'Install app' }).click(); assert.equal(await a.evaluate(() => window.prompted), 1);
  await a.evaluate(() => dispatchEvent(new Event('appinstalled'))); await a.waitForTimeout(300); assert.equal(await card(a).count(), 0); console.log('ok   Android one-tap install');
  const cdp = await a.context().newCDPSession(a), m = await cdp.send('Page.getAppManifest'), bad = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId !== 'in-incognito'); assert.deepEqual(m.errors, []); assert.deepEqual(bad, []); console.log('ok   browser accepts it as installable');
  await a.evaluate(() => navigator.serviceWorker.ready); await a.reload(); await a.waitForTimeout(800); await a.context().setOffline(true); srv.closeAllConnections(); await a.reload(); await a.getByText('Set up your day').waitFor(); console.log('ok   offline from a sub-folder');
  assert.deepEqual(missing.filter(u => u !== '/favicon.ico'), []); assert.deepEqual(errs, []); await b.close(); srv.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
