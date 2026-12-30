// Cross-browser smoke on WebKit (Safari's engine) and Firefox, in addition to Chrome. Run: node crossbrowser.test.js <site folder> <results json>
const path = require('path'), fs = require('fs'), pw = require('playwright');
const {serve} = require('./server');
const ROOT = path.resolve(process.argv[2] || '_site'), OUT = process.argv[3] || 'results/crossbrowser.json';
const PATCH = {'index.html': [['if(!openVs())start("daily");', 'window.__cc={get target(){return target},get guesses(){return guesses},get over(){return over},CARS,dayIdx,get S(){return S}};if(!openVs())start("daily");']]};
(async () => {
  const {server, base} = await serve(ROOT, PATCH);
  const R = {};
  for (const name of ['webkit', 'firefox', 'chromium']) {
    const r = R[name] = {};
    const browser = name === 'chromium' ? await pw.chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}) : await pw[name].launch();
    r.version = browser.version();
    const c = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', timezoneId: 'Asia/Amman'}); await c.route(u => !u.href.startsWith(base), x => x.abort());
    const errs = []; const p = await c.newPage(); p.on('pageerror', e => errs.push('carclue: ' + e.message));
    try {
      await p.goto(base, {waitUntil: 'load'}); if (await p.isVisible('#help.open').catch(() => false)) await p.keyboard.press('Escape');
      await p.evaluate(() => { window.__clip = []; try { navigator.clipboard.writeText = t => { window.__clip.push(t); return Promise.resolve(); }; } catch (e) {} });
      const langs = []; for (const l of ['ar', 'ja', 'hi', 'en']) { await p.selectOption('#lang', l); await p.waitForTimeout(100); langs.push(await p.evaluate(l => ({l, dir: document.documentElement.dir, overflow: document.documentElement.scrollWidth > innerWidth, broken: /undefined|NaN|\{\w\}/.test(document.body.innerText)}), l)); }
      const wrong = await p.evaluate(() => __cc.CARS.filter(c => c.name !== __cc.target.name).slice(0, 6).map(c => c.name));
      for (const n of wrong) { await p.fill('#q', n); await p.waitForTimeout(80); await (await p.$('#opts .opt')).click(); await p.waitForTimeout(450); }
      await p.waitForSelector('#share', {timeout: 8000}); await p.click('#share'); await p.waitForTimeout(300);
      const txt = (await p.evaluate(() => window.__clip))[0] || '';
      await p.reload({waitUntil: 'load'}); await p.waitForSelector('#share', {state: 'attached', timeout: 8000});
      r.carclue = {langs, played: await p.evaluate(() => __cc.S.played), rowsAfterReload: await p.$$eval('#rows .row', x => x.length), shareHasHashtag: txt.includes('#CarClue'), shareCaptured: !!txt, offlineSupport: await p.evaluate(() => 'serviceWorker' in navigator)};
    } catch (e) { r.carclue = {error: e.message.slice(0, 200)}; }
    const p2 = await c.newPage(); p2.on('pageerror', e => errs.push('mofi: ' + e.message));
    try {
      await p2.goto(base + 'mofi/', {waitUntil: 'load'});
      await p2.waitForFunction(() => window.__game && (!document.getElementById('play').disabled || /3D/.test(document.getElementById('play').textContent)), null, {timeout: 60000});
      const boot = await p2.evaluate(() => ({playEnabled: !document.getElementById('play').disabled, playText: document.getElementById('play').textContent, webgl: (() => { try { const g = __game.ren().getContext(); return !!g; } catch (e) { return false; } })()}));
      const langs = []; for (const l of ['ar', 'am', 'zh']) { const ok = await p2.evaluate(code => new Promise(ok => __game.setLang(code, ok)), l); await p2.waitForTimeout(150); langs.push({l, ok, dir: await p2.evaluate(() => document.documentElement.dir), play: await p2.textContent('#play')}); }
      await p2.evaluate(() => DAILY.open(1)); await p2.waitForTimeout(400);
      let digs = 0; for (let i = 0; i < 3; i++) { const ok = await p2.evaluate(() => { const cells = [...document.querySelectorAll('#daily .dcell.sea')].filter(c => !c.textContent.trim()); if (!cells.length) return false; cells[0].click(); return true; }); if (!ok) break; digs++; await p2.waitForTimeout(250); }
      const dug = await p2.evaluate(() => [...document.querySelectorAll('#daily .dcell')].filter(c => c.textContent.trim()).length);
      r.mofi = {...boot, langs, digsMade: digs, cellsMarked: dug};
      if (boot.playEnabled) { await p2.evaluate(() => document.getElementById('dBack').click()); await p2.waitForTimeout(300); await p2.click('#play'); await p2.waitForTimeout(500); r.mofi.modeAfterPlay = await p2.evaluate(() => __game.G.mode); r.mofi.fps5s = await p2.evaluate(() => new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 5000) requestAnimationFrame(f); else ok(+(n / 5).toFixed(1)); }; requestAnimationFrame(f); })); }
    } catch (e) { r.mofi = {error: e.message.slice(0, 200)}; }
    r.pageErrors = errs; await browser.close();
    console.log(name, JSON.stringify(r));
  }
  server.close(); fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
})().catch(e => { console.error('FAILED', e); process.exit(1); });
