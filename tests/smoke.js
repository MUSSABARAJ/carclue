// Plays the built site in a real browser. Run: ./build.sh && node tests/smoke.js   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const {chromium} = require('playwright');
const root = path.join(__dirname, '../_site');
const types = {html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json'};
const server = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html'; // Netlify's Pretty URLs: /contact serves contact.html
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end() }
  r.writeHead(200, {'content-type': types[f.split('.').pop()] || 'text/plain'}); r.end(fs.readFileSync(f));
});
(async () => {
  await new Promise(ok => server.listen(0, ok));
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch(), bad = [];
  const context = async () => { const c = await browser.newContext({viewport: {width: 390, height: 800}, locale: 'en'}); await c.route(u => !u.href.startsWith(base), r => r.abort()); return c };
  const page = async (ctx, url = '') => { const p = await ctx.newPage(); p.on('pageerror', e => bad.push(url + ': ' + e.message)); await p.goto(base + url); return p };
  const saved = p => p.evaluate(() => JSON.parse(localStorage['cardle-v1']));

  // A guess the way a player makes it, until the round ends
  const play = async p => {
    if (await p.isVisible('#help.open')) await p.keyboard.press('Escape');
    for (let i = 0; i < 6 && !(await p.$('#share')); i++) { await p.fill('#q', 'a', {timeout: 3000}); await p.click('#opts .opt', {timeout: 3000}); await p.waitForTimeout(550) }
    await p.waitForSelector('#share');
  };

  // Today's round is counted once and is still there after a reload
  let ctx = await context(), p = await page(ctx); await play(p);
  let s = await saved(p); assert.equal(s.played, 1); assert.equal(s.wins, s.dist.reduce((a, b) => a + b)); const rows = await p.$$eval('#rows .row', r => r.length);
  await p.reload(); await p.waitForSelector('#share', {state: 'attached'}); assert.equal(await p.$$eval('#rows .row', r => r.length), rows); assert.equal((await saved(p)).played, 1);
  for (const l of await p.$$eval('#lang option', o => o.map(x => x.value))) { await p.selectOption('#lang', l); assert(!/undefined|NaN|\{\w\}/.test(await p.innerText('body')), 'broken text in ' + l) }
  await ctx.close();

  // Damaged or strange saves still start a game
  for (const v of ['{"days":null,"dist":null}', '{"days":{"1":null,"5":{"g":["No such car"],"done":true}},"dist":"x","played":-3}', '[1,2]', '"text"', '{broken']) {
    ctx = await context(); await ctx.addInitScript(v => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage['cardle-v1'] = v } }, v);
    p = await page(ctx); await play(p);
    s = await saved(p); assert.equal(s.played, 1, v); assert.equal(s.dist.length, 6, v); await ctx.close();
  }

  // Every page opens, fits a phone, and its links to this site lead somewhere
  ctx = await context(); const seen = new Set(), todo = [''];
  while (todo.length) {
    const u = todo.pop(); if (seen.has(u)) continue; seen.add(u);
    const r = await ctx.request.get(base + u); assert.equal(r.status(), 200, 'missing page: ' + u);
    if (!/html/.test(r.headers()['content-type'])) continue;
    p = await page(ctx, u); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), u + ' is wider than a phone');
    for (const h of await p.$$eval('a[href]', a => a.map(x => x.href.split(/[#?]/)[0]))) if (h.startsWith(base)) todo.push(h.slice(base.length));
    await p.close();
  }
  assert(seen.size > 6); assert.deepEqual(bad, []);
  await browser.close(); server.close(); server.closeAllConnections(); console.log('ok', [...seen].join(' '));
})().catch(e => { console.error(e); process.exit(1) });
