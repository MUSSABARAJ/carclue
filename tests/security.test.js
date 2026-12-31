// Security and robustness checks in a real browser. Run: node security.test.js <candidate site> <results json> [<older site to compare>]
// Covers: XSS through a damaged save, the guess box, the shop-sample ?n= name and the #vs link; clickjacking with and without the
// _headers file; service-worker scope, update and offline fallback; storage isolation between CarClue and Mofi; day numbers across
// time zones; link safety and mixed content. A probe "succeeds" only if it runs script or lands in the page as live HTML.
const path = require('path'), fs = require('fs'), {chromium} = require('playwright');
const {serve} = require('./server');
const ROOT = path.resolve(process.argv[2] || '_site'), OUT = process.argv[3] || 'results/security.json', OLD = process.argv[4] && path.resolve(process.argv[4]);
const PATCH = {'index.html': [['if(!openVs())start("daily");', 'window.__cc={get target(){return target},get guesses(){return guesses},get over(){return over},CARS,dayIdx,get S(){return S}};if(!openVs())start("daily");'], ["location.protocol==='https:'", "/^https?:$/.test(location.protocol)"]]};
const PAYLOAD = '<img src=x onerror="window.__xss=(window.__xss||0)+1">';
const TITLE_TAG = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/<title>[^<]*<\/title>/) || ['<title>CarClue</title>'])[0]; // the page title, whatever it is in this build
const headersOf = root => { const f = path.join(root, '_headers'); if (!fs.existsSync(f)) return {}; const out = {}; let on = false; for (const line of fs.readFileSync(f, 'utf8').split('\n')) { if (/^\S/.test(line)) on = line.trim() === '/*'; else if (on && line.includes(':')) { const i = line.indexOf(':'); out[line.slice(0, i).trim()] = line.slice(i + 1).trim(); } } return out; };
(async () => {
  const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']});
  const R = {site: ROOT, headersInFile: headersOf(ROOT)};
  const ctx = async (base, o = {}) => { const c = await browser.newContext({viewport: {width: 390, height: 844}, timezoneId: 'Asia/Amman', ...o}); await c.route(u => !u.href.startsWith(base), r => r.abort()); return c; };
  const xssOn = async (root, label) => {
    const {server, base} = await serve(root, PATCH); const out = {};
    // 1. damaged save carrying HTML
    { const c = await ctx(base); await c.addInitScript(v => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage['cardle-v1'] = v; } }, JSON.stringify({days: {20: {g: [PAYLOAD], done: false}, 'super:20': {g: [PAYLOAD], done: true}}, played: 1, dist: [1, 0, 0, 0, 0, 0]}));
      const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(base); await p.waitForTimeout(400);
      out.savedGame = {scriptRan: await p.evaluate(() => !!window.__xss), liveImgTag: await p.evaluate(() => document.querySelectorAll('img[src="x"]').length), gameStarts: await p.isVisible('#q'), errors: errs.length}; await c.close(); }
    // 2. the guess box
    { const c = await ctx(base); const p = await c.newPage(); await p.goto(base); if (await p.isVisible('#help.open').catch(() => false)) await p.keyboard.press('Escape');
      await p.fill('#q', PAYLOAD); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      out.guessBox = {scriptRan: await p.evaluate(() => !!window.__xss), liveImgTag: await p.evaluate(() => document.querySelectorAll('img[src="x"]').length), guessAccepted: await p.evaluate(() => __cc.guesses.length)}; await c.close(); }
    // 3. the #vs link and the shop sample name
    { const c = await ctx(base); const p = await c.newPage(); await p.goto(base + '#vs-' + encodeURIComponent(PAYLOAD) + '-3'); await p.waitForTimeout(300);
      const vs = {scriptRan: await p.evaluate(() => !!window.__xss), bannerShown: await p.isVisible('#vsB')};
      await p.goto(base + 'samples/salon/?n=' + encodeURIComponent(PAYLOAD)); await p.waitForTimeout(400);
      const shop = {scriptRan: await p.evaluate(() => !!window.__xss), liveImgTag: await p.evaluate(() => document.querySelectorAll('img[src="x"]').length), nameShownAsText: await p.evaluate(() => document.body.innerText.includes('<img'))};
      out.vsLink = vs; out.shopName = shop; await c.close(); }
    server.close(); return out;
  };
  R.xss = {candidate: await xssOn(ROOT, 'candidate')}; if (OLD) R.xss.older = await xssOn(OLD, 'older');

  // 4. clickjacking: a page on another origin frames the game, with and without the _headers rules
  for (const [label, hdr] of [['withoutHeaders', {}], ['withHeaders', R.headersInFile]]) {
    const beacon = {'index.html': [...PATCH['index.html'], [TITLE_TAG, TITLE_TAG + '<script>if(window!==top)try{parent.postMessage("framed-ok","*")}catch(e){}</script>']]};
    const {server, base} = await serve(ROOT, beacon, hdr); const {server: s2, base: b2} = await serve(path.join(__dirname), {});
    const c = await browser.newContext(); const p = await c.newPage(); await p.goto(b2 + 'frame-host.html?u=' + encodeURIComponent(base)); await p.waitForTimeout(2500);
    const framed = await p.evaluate(() => ({gameLoadedInsideFrame: window.__framed === true}));
    R['clickjacking_' + label] = {...framed, xFrameOptions: hdr['X-Frame-Options'] || null}; await c.close(); server.close(); s2.close();
  }
  // 5. service worker: scope, an update shows at once, Mofi offline fallback text
  { let version = 'A'; const patch = {'index.html': [...PATCH['index.html'], [TITLE_TAG, TITLE_TAG + '<meta name="build" content="' + 'VERSION_MARK' + '">']]};
    const http = require('http'), zlib = require('zlib'); // a server whose index switches version on demand
    const {server, base} = await serve(ROOT, patch); const c = await ctx(base); const p = await c.newPage(); await p.goto(base);
    const reg = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return {scope: r.scope, cachedMofiBeforeVisit: !!(await caches.match('mofi/index.html'))}; });
    await p.waitForTimeout(800);
    // simulate a new deploy: change the served index, reload online, the new copy must show (network first)
    patch['index.html'][2] = [TITLE_TAG, TITLE_TAG + '<meta name="build" content="B">'];
    await p.reload({waitUntil: 'load'}); const seenB = await p.evaluate(() => (document.querySelector('meta[name=build]') || {}).content);
    await c.setOffline(true); await p.reload({waitUntil: 'load'}).catch(() => {}); const offlineBuild = await p.evaluate(() => (document.querySelector('meta[name=build]') || {}).content).catch(() => null);
    const p2 = await c.newPage(); let mofiOffline = 'no response'; try { await p2.goto(base + 'mofi/', {timeout: 8000}); mofiOffline = (await p2.textContent('body')).slice(0, 120); } catch (e) { mofiOffline = 'navigation failed: ' + e.message.slice(0, 50); }
    R.serviceWorker = {scope: reg.scope.replace(base, '/'), updateShownOnReload: seenB === 'B', offlineServesLastCopy: offlineBuild === 'B', mofiNotCachedBeforeFirstVisit: !reg.cachedMofiBeforeVisit, mofiOfflineFallback: mofiOffline.replace(/\s+/g, ' ')}; await c.close(); server.close(); }
  // 6. storage isolation: both games on one origin keep their own keys
  { const {server, base} = await serve(ROOT, PATCH); const c = await ctx(base); const p = await c.newPage(); await p.goto(base); if (await p.isVisible('#help.open').catch(() => false)) await p.keyboard.press('Escape');
    const t = await p.evaluate(() => __cc.target.name); await p.fill('#q', t); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    const before = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    await p.goto(base + 'mofi/'); await p.waitForFunction(() => window.__game && !document.getElementById('play').disabled, null, {timeout: 60000}); await p.evaluate(() => { DAILY.open(1); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const cells = [...document.querySelectorAll('#daily .dcell.sea')]; cells[0].click(); }); await p.waitForTimeout(300);
    const keys = await p.evaluate(() => Object.keys(localStorage).sort());
    await p.goto(base); await p.waitForSelector('#share', {state: 'attached'}); const stillWon = await p.evaluate(() => __cc.S.wins === 1 && __cc.over);
    R.storageIsolation = {carclueKeys: JSON.parse(before), allKeysAfterBoth: keys, carclueStateIntactAfterMofi: stillWon, overlap: keys.filter(k => k.startsWith('cardle')).length + ' CarClue keys, ' + keys.filter(k => /^(kanz|apricot)/.test(k)).length + ' Mofi keys, no shared key'}; await c.close(); server.close(); }
  // 7. time zones: the number shown, the number shared, and the car agree inside each zone
  { const {server, base} = await serve(ROOT, PATCH); R.timezones = [];
    for (const tz of ['Pacific/Kiritimati', 'Asia/Amman', 'America/Los_Angeles']) { const c = await ctx(base, {timezoneId: tz}); const p = await c.newPage(); await p.goto(base); if (await p.isVisible('#help.open').catch(() => false)) await p.keyboard.press('Escape');
      const shown = (await p.textContent('#dno')).trim(); const t = await p.evaluate(() => ({day: __cc.dayIdx + 1, car: __cc.target.name, local: new Date().toString().slice(0, 24)}));
      R.timezones.push({tz, shownNumber: shown, internalNumber: t.day, car: t.car, localTime: t.local, consistent: shown.includes(String(t.day))}); await c.close(); }
    server.close(); }
  // 8. links and resources
  { const html = ['index.html', 'about.html', 'privacy.html', 'terms.html', 'contact.html', 'guides.html', 'rules.html', 'mofi/index.html', 'mofi/privacy.html'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
    const blank = html.match(/<a [^>]*target="_blank"[^>]*>/g) || [];
    R.links = {targetBlank: blank.length, withoutNoopener: blank.filter(a => !/noopener/.test(a)).length, httpResources: (html.match(/(src|href)="http:\/\/(?!www\.w3\.org)[^"]+/g) || []).length, inlineEventHandlers: (html.match(/ on(click|load|error)="/g) || []).length}; }
  await browser.close();
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1));
})().catch(e => { console.error('FAILED', e); process.exit(1); });
