// CarClue real-browser test suite (headless Chrome via Playwright). Run: node carclue.test.js <site folder> <results json>
// Everything here is an actual browser run, not a simulation. External hosts (fonts, ads) are blocked so numbers describe the site itself.
const assert = require('assert/strict'), path = require('path'), fs = require('fs'), {chromium} = require('playwright'), zlib = require('zlib');
const {serve} = require('./server');
const ROOT = path.resolve(process.argv[2] || '_site'), OUT = process.argv[3] || 'results/carclue.json';
const SHOTS = path.join(path.dirname(OUT), 'shots-carclue'); fs.mkdirSync(SHOTS, {recursive: true});
const R = {site: ROOT, started: new Date().toISOString(), languages: [], viewports: [], gameplay: {}, offline: {}, perf: {}, a11y: {}, errors: []};
const RTL = new Set(['ar', 'ur', 'fa', 'he']);
const VIEWPORTS = [['iPhone SE', 375, 667, true], ['iPhone 15', 393, 852, true], ['Pixel 8', 412, 915, true], ['iPad', 768, 1024, true], ['Laptop', 1366, 768, false], ['Desktop', 1920, 1080, false]];
// test-only instrumentation: expose the round state to the test (never shipped)
const PATCH = {'index.html': [
  ['if(!openVs())start("daily");', 'window.__cc={get target(){return target},get guesses(){return guesses},get over(){return over},get mode(){return mode},get cat(){return cat},dailyFor,carOn,CARS,CATS,dayIdx,get S(){return S},garage};if(!openVs())start("daily");'],
  ["location.protocol==='https:'", "/^https?:$/.test(location.protocol)"]]};

(async () => {
  const {server, base} = await serve(ROOT, PATCH);
  const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']});
  const ctx = async (o = {}) => {
    const c = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', timezoneId: 'Asia/Amman', hasTouch: !!o.touch, isMobile: !!o.touch, ...o});
    await c.route(u => !u.href.startsWith(base), r => r.abort());
    return c;
  };
  const open = async (c, url = '', errs = []) => { const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); }); await p.goto(base + url, {waitUntil: 'load'}); return p; };
  const closeHelp = async p => { if (await p.isVisible('#help.open').catch(() => false)) await p.keyboard.press('Escape'); };
  const broken = t => { const m = t.match(/undefined|NaN|\[object |\{\w\}/g); return m ? [...new Set(m)] : []; };

  // ---------- A. every language, phone size ----------
  {
    const errs = []; const c = await ctx(); const p = await open(c, '', errs); await closeHelp(p);
    const langs = await p.$$eval('#lang option', o => o.map(x => ({v: x.value, n: x.textContent})));
    for (const l of langs) {
      await p.selectOption('#lang', l.v); await p.waitForTimeout(120);
      const info = await p.evaluate(() => ({lang: document.documentElement.lang, dir: document.documentElement.dir, w: document.documentElement.scrollWidth, iw: innerWidth, text: document.body.innerText, ph: document.getElementById('q').placeholder, go: document.getElementById('go').textContent, heads: [...document.querySelectorAll('#heads *')].map(e => e.textContent.trim()).filter(Boolean)}));
      const row = {code: l.v, name: l.n, dir: info.dir, langAttr: info.lang === l.v, dirOk: info.dir === (RTL.has(l.v) ? 'rtl' : 'ltr'), overflow: info.w > info.iw, broken: broken(info.text + info.ph + info.go), headings: info.heads.length, errors: errs.splice(0).length};
      await p.screenshot({path: path.join(SHOTS, `lang-${l.v}.png`)});
      R.languages.push(row);
    }
    R.languageCount = langs.length; await c.close();
  }

  // ---------- B. viewports, en and ar ----------
  for (const [name, w, h, touch] of VIEWPORTS) for (const lg of ['en', 'ar']) {
    const errs = []; const c = await ctx({viewport: {width: w, height: h}, touch}); const p = await open(c, '', errs); await closeHelp(p);
    await p.selectOption('#lang', lg); await p.waitForTimeout(100);
    const m = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }; return {overflow: document.documentElement.scrollWidth > innerWidth, input: v('#q'), guess: v('#go'), rows: v('#rows'), car: v('#car'), cats: v('#cats'), lang: v('#lang'), tiles: document.querySelectorAll('#heads *').length, tileW: Math.min(...[...document.querySelectorAll('#heads *')].map(e => e.getBoundingClientRect().width))}; });
    await p.screenshot({path: path.join(SHOTS, `vp-${name.replace(/ /g, '')}-${lg}.png`)});
    R.viewports.push({device: name, w, h, lang: lg, ...m, errors: errs.length});
    await c.close();
  }

  // ---------- C. gameplay ----------
  const G = R.gameplay;
  {
    const errs = []; const c = await ctx(); const p = await open(c, '', errs); await closeHelp(p);
    const st = await p.evaluate(() => ({day: __cc.dayIdx, target: __cc.target.name, cars: __cc.CARS.length, cats: __cc.CATS.map(x => x.id), challengeOn: Date.now() >= Date.UTC(2026, 11, 14, 21) && Date.now() < Date.UTC(2027, 0, 14, 21)}));
    G.dayIdx = st.day; G.dailyNumber = st.day + 1; G.todayTarget = st.target; G.catalog = st.cars; G.challengeWindowOpen = st.challengeOn;
    // clipboard capture
    await p.evaluate(() => { window.__clip = []; navigator.clipboard.writeText = t => { window.__clip.push(t); return Promise.resolve(); }; });
    // lose: six wrong guesses typed the way a player types
    const wrong = await p.evaluate(() => __cc.CARS.filter(c => c.name !== __cc.target.name).slice(0, 6).map(c => c.name));
    for (const n of wrong) { await p.fill('#q', n); await p.waitForTimeout(80); const opt = await p.$('#opts .opt'); await opt.click(); await p.waitForTimeout(500); }
    await p.waitForSelector('#share', {timeout: 5000});
    const lose = await p.evaluate(() => ({over: __cc.over, rows: document.querySelectorAll('#rows .row').length, reveal: document.getElementById('reveal').textContent, played: __cc.S.played, wins: __cc.S.wins, streak: __cc.S.streak, dist: __cc.S.dist.slice()}));
    await p.click('#share'); await p.waitForTimeout(200);
    const txt = (await p.evaluate(() => window.__clip))[0] || '';
    G.lose = {...lose, shareText: txt, shareHasHashtag: txt.includes('#CarClue'), shareHasUrl: txt.includes(base), shareDayNumber: (txt.match(/#(\d+)/) || [])[1], gridRows: txt.split('\n').filter(l => /^[🟩🟨⬛]+$/.test(l)).length, shareLastLineIsHashtag: txt.trim().split('\n').pop() === '#CarClue'};
    // reload: still over, counted once
    await p.reload({waitUntil: 'load'}); await p.waitForSelector('#share', {state: 'attached'});
    G.persistence = await p.evaluate(() => ({over: __cc.over, rows: document.querySelectorAll('#rows .row').length, played: __cc.S.played}));
    // next-day countdown is on the page
    G.countdownShown = await p.isVisible('#cd');
    // practice mode
    await p.click('#mFree'); await p.waitForTimeout(200);
    const freeTarget = await p.evaluate(() => __cc.target.name);
    await p.fill('#q', freeTarget); await p.waitForTimeout(80); await (await p.$('#opts .opt')).click(); await p.waitForTimeout(500);
    G.practice = await p.evaluate(() => ({mode: __cc.mode, wonInOne: __cc.over && __cc.guesses.length === 1, nextButton: !!document.getElementById('again'), shareButtonHidden: !document.getElementById('share'), playedUnchanged: __cc.S.played}));
    // categories: each has its own car; finishing one does not touch the main stats
    await p.click('#mDaily'); await p.waitForTimeout(200);
    const chipCount = (await p.$$('#cats button')).length;
    G.categories = [];
    for (let i = 1; i < chipCount; i++) {
      await (await p.$$('#cats button'))[i].click(); await p.waitForTimeout(200);
      const t = await p.evaluate(() => ({cat: __cc.cat, target: __cc.target.name, over: __cc.over}));
      if (!t.over) { await p.fill('#q', t.target); await p.waitForTimeout(80); await (await p.$('#opts .opt')).click(); await p.waitForTimeout(500); }
      const after = await p.evaluate(() => ({over: __cc.over, played: __cc.S.played, share: !!document.getElementById('share')}));
      G.categories.push({cat: t.cat, target: t.target, finished: after.over, mainStatsUntouched: after.played === 1, shareButton: after.share});
    }
    G.categoryTargetsDistinct = new Set(G.categories.map(x => x.target)).size;
    G.errors = errs.slice(); await c.close();
  }
  // win flow in a fresh profile, Arabic, phone with touch (navigator.share path)
  {
    const errs = []; const c = await ctx({touch: true}); const p = await open(c, '', errs); await closeHelp(p);
    await p.selectOption('#lang', 'ar'); await p.waitForTimeout(100);
    await p.evaluate(() => { window.__shared = []; navigator.share = d => { window.__shared.push(d.text); return Promise.resolve(); }; });
    const target = await p.evaluate(() => __cc.target.name);
    await p.fill('#q', target); await p.waitForTimeout(100); // the full name: a short prefix can match more cars than the suggestion list shows (Toyota RAV4 on 30 Dec)
    const opts = await p.$$eval('#opts .opt', o => o.map(x => x.textContent.trim()));
    const idx = opts.findIndex(o => o.includes(target)); await (await p.$$('#opts .opt'))[idx >= 0 ? idx : 0].click(); await p.waitForTimeout(600);
    await p.waitForSelector('#share', {timeout: 5000});
    const w = await p.evaluate(() => ({over: __cc.over, won: __cc.guesses.at(-1) === __cc.target.name, tries: __cc.guesses.length, wins: __cc.S.wins, streak: __cc.S.streak, msg: document.getElementById('endMsg').textContent, dir: document.documentElement.dir}));
    await p.click('#share'); await p.waitForTimeout(200);
    const txt = (await p.evaluate(() => window.__shared))[0] || '';
    G.win = {...w, sharedViaNavigatorShare: !!txt, shareText: txt, shareHasHashtag: txt.includes('#CarClue'), score: (txt.match(/ (\d|X)\/6/) || [])[1]};
    // friend challenge link
    const dare = await p.$('#dare'); if (dare) { await dare.click(); await p.waitForTimeout(200); const d = (await p.evaluate(() => window.__shared))[1] || ''; G.friendChallenge = {text: d, hasVsLink: /#vs-\d+-[1-6x]/.test(d), nothingPersonal: !/@|name|email/i.test(d)}; }
    // open a vs link as a new player (fresh profile): banner before playing, comparison line after
    const c2 = await ctx(); const p2 = await open(c2, '#vs-' + (G.dailyNumber) + '-3', errs); await closeHelp(p2);
    const banner = {visible: await p2.isVisible('#vsB'), text: (await p2.textContent('#vsB')).trim()};
    const t2 = await p2.evaluate(() => __cc.target.name); await p2.fill('#q', t2); await p2.waitForTimeout(80); await (await p2.$('#opts .opt')).click(); await p2.waitForTimeout(600);
    G.vsLink = {bannerVisible: banner.visible, bannerText: banner.text, resultLine: (await p2.textContent('.vsr').catch(() => '')).trim(), sameCarAsLink: await p2.evaluate(() => __cc.dayIdx + 1) === G.dailyNumber};
    await c2.close();
    await p.screenshot({path: path.join(SHOTS, 'win-ar.png')});
    G.winErrors = errs.slice(); await c.close();
  }
  // keyboard: Enter submits, Escape closes help, Tab reaches the input
  {
    const errs = []; const c = await ctx({viewport: {width: 1366, height: 768}}); const p = await open(c, '', errs);
    const helpOpen = await p.isVisible('#help.open'); await p.keyboard.press('Escape'); const helpClosed = !(await p.isVisible('#help.open'));
    await p.click('#q'); const target = await p.evaluate(() => __cc.target.name); await p.keyboard.type(target); await p.waitForTimeout(100); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    G.keyboard = {helpOpenedOnFirstVisit: helpOpen, escapeCloses: helpClosed, enterSubmitsGuess: await p.evaluate(() => __cc.guesses.length === 1), errors: errs.length};
    await c.close();
  }
  // damaged saves still start a game (same idea as the repo smoke test)
  {
    G.damagedSaves = [];
    for (const v of ['{"days":null,"dist":null}', '[1,2]', '"text"', '{broken', '{"played":-3,"dist":"x","days":{"5":{"g":["No such car"],"done":true}}}',
      // keys that are not day numbers (a garage/stats crash on an earlier build): they must be dropped, and the garage must still open
      '{"days":{"bad":{"g":["Toyota Corolla"],"done":true},"-1":{"g":[],"done":true},"euro:x":{"g":[],"done":true},"nope:5":{"g":[],"done":true},"ev:99999":{"g":[],"done":true},"99999":{"g":["Toyota Corolla"],"done":true,"counted":true},"20":{"g":["Toyota Corolla"],"done":true}},"late":{"abc":{"g":[],"done":true}}}']) {
      const errs = []; const c = await ctx(); await c.addInitScript(v => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage['cardle-v1'] = v; } }, v); const p = await open(c, '', errs); await closeHelp(p);
      const ok = await p.evaluate(() => !!document.getElementById('q') && !!__cc.target && Array.isArray(__cc.S.dist) && __cc.S.dist.length === 6);
      const garage = await p.evaluate(() => { try { return {ok: true, keys: Object.keys(__cc.S.days), late: Object.keys(__cc.S.late || {}), cars: __cc.garage().length, futureCounted: !!(__cc.S.days['99999'] && __cc.S.days['99999'].counted)}; } catch (e) { return {ok: false, error: e.message}; } });
      G.damagedSaves.push({save: v, gameStarts: ok, errors: errs.length, garage}); await c.close();
      assert(ok && errs.length === 0 && garage.ok, 'damaged save not recovered: ' + v + ' ' + JSON.stringify({ok, errs, garage}));
      const expectKeys = {'{"played":-3,"dist":"x","days":{"5":{"g":["No such car"],"done":true}}}': ['5']}[v] || (v.includes('"bad"') ? ['20', '99999', 'ev:99999'] : []) // a future-dated round is kept (a clock set back must not lose it) but garage() ignores it;
      assert.deepEqual([garage.keys, garage.late], [expectKeys, []], 'unexpected saved keys for ' + v);
      if (v.includes('"99999"')) assert(garage.futureCounted, 'a finished round dated after today (device clock set back) lost its counted flag');
    }
  }

  // ---------- D. service worker and offline ----------
  {
    const errs = []; const c = await ctx(); const p = await open(c, '', errs);
    const sw = await p.evaluate(async () => { try { const r = await Promise.race([navigator.serviceWorker.ready, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 8000))]); return {registered: true, scope: r.scope, active: !!r.active}; } catch (e) { return {registered: false, why: e.message}; } });
    await p.waitForTimeout(1500);
    const cached = await p.evaluate(async () => { const ks = await caches.keys(); const out = {}; for (const k of ks) out[k] = (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname); return out; });
    await c.setOffline(true);
    let offline = {};
    try { await p.reload({waitUntil: 'load', timeout: 10000}); offline = {loaded: true, title: await p.title(), playable: await p.isVisible('#q')}; } catch (e) { offline = {loaded: false, why: e.message.slice(0, 80)}; }
    R.offline = {serviceWorker: sw, cached, offline, errors: errs.length};
    await c.close();
  }

  // ---------- E. performance ----------
  {
    const c = await ctx(); const p = await c.newPage(); const reqs = [];
    p.on('response', async r => { if (r.url().startsWith(base)) { try { const b = await r.body(); reqs.push({url: r.url().slice(base.length) || '/', bytes: b.length, type: r.headers()['content-type']}); } catch (e) {} } });
    const t0 = Date.now(); await p.goto(base, {waitUntil: 'networkidle'}); const wall = Date.now() - t0;
    const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const paint = Object.fromEntries(performance.getEntriesByType('paint').map(x => [x.name, Math.round(x.startTime)])); return {domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), transferSize: n.transferSize, ...paint, jsHeapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, domNodes: document.getElementsByTagName('*').length}; });
    const html = fs.readFileSync(path.join(ROOT, 'index.html'));
    R.perf = {wallClockMs: wall, ...nav, requests: reqs.length, bytesTotal: reqs.reduce((a, b) => a + b.bytes, 0), files: reqs, indexBytes: html.length, indexGzip: zlib.gzipSync(html).length, indexBrotli: zlib.brotliCompressSync(html).length};
    // third-party hosts the page would contact in production
    R.perf.externalHosts = [...new Set((html.toString().match(/https?:\/\/[a-z0-9.-]+/gi) || []).map(u => u.replace(/^https?:\/\//, '')))].filter(h => !/playcarclue|schema.org|w3.org|example.com|aliexpress|portals/.test(h));
    await c.close();
  }

  // ---------- F. accessibility (axe-core) ----------
  {
    const c = await ctx({viewport: {width: 1366, height: 768}}); const p = await open(c); await closeHelp(p);
    await p.addScriptTag({path: (() => { try { return require.resolve('axe-core/axe.min.js'); } catch (e) { return path.join(__dirname, 'node_modules/axe-core/axe.min.js'); } })()});
    const run = async () => { const r = await p.evaluate(async () => await axe.run(document, {runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']})); return r.violations.map(v => ({id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, sample: v.nodes[0] && v.nodes[0].target.join(' ')})); };
    R.a11y.en = await run();
    await p.selectOption('#lang', 'ar'); await p.waitForTimeout(100); R.a11y.ar = await run();
    await c.close();
  }

  await browser.close(); server.close();
  R.finished = new Date().toISOString();
  fs.mkdirSync(path.dirname(OUT), {recursive: true}); fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
  // summary
  const L = R.languages, bad = L.filter(l => !l.langAttr || !l.dirOk || l.overflow || l.broken.length || l.errors);
  console.log(`languages: ${L.length} tested, ${L.length - bad.length} clean${bad.length ? ', issues: ' + JSON.stringify(bad) : ''}`);
  const V = R.viewports, vbad = V.filter(v => v.overflow || !v.input || !v.guess || !v.rows || v.errors);
  console.log(`viewports: ${V.length} runs, ${V.length - vbad.length} clean${vbad.length ? ', issues: ' + JSON.stringify(vbad) : ''}`);
  console.log('gameplay:', JSON.stringify({day: G.dailyNumber, lose: {rows: G.lose.rows, hashtag: G.lose.shareHasHashtag, dayNo: G.lose.shareDayNumber, grid: G.lose.gridRows}, persistence: G.persistence, win: {won: G.win.won, tries: G.win.tries, hashtag: G.win.shareHasHashtag, share: G.win.sharedViaNavigatorShare}, cats: G.categories.length, distinct: G.categoryTargetsDistinct, vs: G.vsLink.bannerVisible, keyboard: G.keyboard, damaged: G.damagedSaves.every(x => x.gameStarts), errors: G.errors.length + G.winErrors.length}));
  console.log('offline:', JSON.stringify({sw: R.offline.serviceWorker, offline: R.offline.offline}));
  console.log('perf:', JSON.stringify({wall: R.perf.wallClockMs, dcl: R.perf.domContentLoaded, load: R.perf.load, fcp: R.perf['first-contentful-paint'], requests: R.perf.requests, bytes: R.perf.bytesTotal, indexGzip: R.perf.indexGzip, heap: R.perf.jsHeapMB, nodes: R.perf.domNodes, external: R.perf.externalHosts}));
  console.log('a11y en:', R.a11y.en.length, 'violations', JSON.stringify(R.a11y.en.map(v => v.id + ':' + v.impact + ':' + v.nodes)), '| ar:', R.a11y.ar.length);
})().catch(e => { console.error('FAILED', e); process.exit(1); });
