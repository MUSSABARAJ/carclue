// Mofi real-browser test suite (headless Chrome + Playwright, WebGL through SwiftShader/llvmpipe software rendering).
// Run: node mofi.test.js <site folder containing mofi/> <results json>
// Frame rates measured here come from a CPU software renderer and are a floor, not what a phone GPU gives.
const path = require('path'), fs = require('fs'), {chromium} = require('playwright');
const {serve} = require('./server');
const ROOT = path.resolve(process.argv[2] || '_site'), OUT = process.argv[3] || 'results/mofi.json';
const SHOTS = path.join(path.dirname(OUT), 'shots-mofi'); fs.mkdirSync(SHOTS, {recursive: true});
const R = {site: ROOT, renderer: null, started: new Date().toISOString(), boot: [], controls: {}, fps: [], languages: [], daily: {}, privacy: {}, perf: {}, content: {}, errors: []};
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

(async () => {
  const {server, base} = await serve(ROOT);
  const M = base + 'mofi/';
  const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ARGS});
  const external = new Set(), requested = [];
  const ctx = async (o = {}) => {
    const c = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', timezoneId: 'Asia/Amman', hasTouch: !!o.touch, isMobile: !!o.touch, ...o});
    await c.route(u => { if (u.href.startsWith(base)) { requested.push(u.pathname); return false; } external.add(u.host); return true; }, r => r.abort());
    return c;
  };
  const open = async (c, errs = [], url = M) => { const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); }); const t0 = Date.now(); await p.goto(url, {waitUntil: 'load'}); p.__t0 = t0; return p; };
  const booted = async p => { await p.waitForFunction(() => window.__game && (!document.getElementById('play').disabled || /3D/.test(document.getElementById('play').textContent)), null, {timeout: 60000}); return Date.now() - p.__t0; };
  const fpsFor = async (p, secs) => p.evaluate(s => new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < s * 1000) requestAnimationFrame(f); else ok(+(n / ((performance.now() - t0) / 1000)).toFixed(1)); }; requestAnimationFrame(f); }), secs);

  // ---------- boot on three screens ----------
  for (const [name, w, h, touch] of [['iPhone 15', 393, 852, true], ['iPad', 768, 1024, true], ['Laptop', 1366, 768, false]]) {
    const errs = []; const c = await ctx({viewport: {width: w, height: h}, touch}); const p = await open(c, errs);
    const ms = await booted(p);
    const b = await p.evaluate(() => ({playEnabled: !document.getElementById('play').disabled, playText: document.getElementById('play').textContent, title: document.querySelector('#start h1').textContent, lang: document.documentElement.lang, dir: document.documentElement.dir, family: document.getElementById('fam') && document.getElementById('fam').textContent, canvasW: document.getElementById('cv').width, canvasH: document.getElementById('cv').height, dpr: devicePixelRatio, detail: __game.errq(), overflow: document.documentElement.scrollWidth > innerWidth, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null}));
    if (!R.renderer) R.renderer = await p.evaluate(() => { const g = __game.ren().getContext(); const d = g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown'; });
    await p.screenshot({path: path.join(SHOTS, `title-${name.replace(/ /g, '')}.png`)});
    R.boot.push({device: name, w, h, bootMs: ms, ...b, errors: errs.slice()});
    await c.close();
  }

  // ---------- controls and frame rate (laptop, keyboard) ----------
  // The software renderer runs at a few frames a second, so game time barely advances on its own. For the logic checks the test
  // advances the game clock itself with __game.step (the game's own update function), while key presses and touches are real browser events.
  const advance = (p, secs) => p.evaluate(s => { for (let i = 0; i < s * 20; i++) __game.step(0.05); }, secs);
  const settle = async p => { // skip the opening cut-scene and dialogue the way a player taps through it
    const lines = []; for (let i = 0; i < 40; i++) { await advance(p, 1); const st = await p.evaluate(() => ({busy: __game.G.busy, talking: __game.hud.talking(), line: document.getElementById('line').textContent.trim(), open: __game.hud.isOpen()})); if (st.talking) { if (st.line) lines.push(st.line); await p.evaluate(() => __game.hud.next()); } else if (st.open) { await p.evaluate(() => { if (__game.hud.dismissible()) __game.hud.close(); }); } else if (!st.busy) break; } return lines; };
  {
    const errs = []; const c = await ctx({viewport: {width: 1366, height: 768}}); const p = await open(c, errs); await booted(p);
    await p.click('#play'); await p.waitForTimeout(300);
    const mode = await p.evaluate(() => __game.G.mode);
    const lines = await settle(p);
    const st0 = await p.evaluate(() => ({busy: __game.G.busy, talking: __game.hud.talking(), goal: document.getElementById('goal').textContent.trim()}));
    const pos0 = await p.evaluate(() => ({x: __game.G.me.x, z: __game.G.me.z, a: __game.G.me.a}));
    await p.keyboard.down('ArrowUp'); const keyUp = await p.evaluate(() => __game.G.keys.u === 1); await advance(p, 3); await p.keyboard.up('ArrowUp');
    const pos1 = await p.evaluate(() => ({x: __game.G.me.x, z: __game.G.me.z, a: __game.G.me.a, v: __game.G.me.v}));
    await p.keyboard.down('ArrowLeft'); await advance(p, 1.5); await p.keyboard.up('ArrowLeft');
    const pos2 = await p.evaluate(() => ({a: __game.G.me.a}));
    await p.keyboard.down('KeyW'); const keyW = await p.evaluate(() => __game.G.keys.u === 1); await advance(p, 2); await p.keyboard.up('KeyW');
    const pos3 = await p.evaluate(() => ({x: __game.G.me.x, z: __game.G.me.z}));
    const keysCleared = await p.evaluate(() => !__game.G.keys.u && !__game.G.keys.l);
    const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    // quest 1: sail to the three barrels (the ship is placed beside each one, then the game clock runs), which unlocks the cannons
    const quest = await p.evaluate(async () => { const out = {before: __game.G.q && __game.G.q.n}; for (let k = 0; k < 3; k++) { const c = (__game.G.q.c || []).find(c => !c.dead); if (!c) break; __game.G.me.x = c.x + 1; __game.G.me.z = c.z + 1; for (let i = 0; i < 40; i++) __game.step(0.05); } out.after = __game.G.q && __game.G.q.n; return out; });
    const lines2 = await settle(p);
    const goal2 = await p.evaluate(() => document.getElementById('goal').textContent.trim());
    const shots0 = await p.evaluate(() => (__game.G.shots || []).length);
    await p.keyboard.press('Space'); await advance(p, 0.2);
    const shots1 = await p.evaluate(() => (__game.G.shots || []).length);
    await p.evaluate(() => __game.playerFire()); await advance(p, 0.2);
    const shots2 = await p.evaluate(() => (__game.G.shots || []).length);
    const hud = await p.evaluate(() => ({hp: document.getElementById('hp').textContent.trim(), gold: document.getElementById('gold').textContent.trim(), goal: document.getElementById('goal').textContent.trim(), hint: document.getElementById('hint').textContent.trim(), map: !document.getElementById('map').hidden}));
    R.controls = {modeAfterPlay: mode, introFinished: !st0.busy, dialogueLines: lines.concat(lines2), goalShown: st0.goal, barrelsCollected: quest, goalAfterBarrels: goal2, arrowUpRegistered: keyUp, wRegistered: keyW, movedForwardArrowUp: +d(pos0, pos1).toFixed(2), speedAfterArrowUp: +pos1.v.toFixed(3), turnedLeftRad: +(pos2.a - pos1.a).toFixed(3), movedWithW: +d(pos1, pos3).toFixed(2), keysClearedOnRelease: keysCleared, spaceFires: shots1 > shots0, fireApiCreatesShot: shots2 > shots1, shots: [shots0, shots1, shots2], hud, errors: errs.slice()};
    for (const q of [3, 1, 0]) { await p.evaluate(q => { let n = 0; while (__game.errq() !== q && n++ < 4) __game.G.detail(1); }, q); await p.waitForTimeout(400); R.fps.push({device: 'Laptop 1366x768 (software GL)', detail: q, fps: await fpsFor(p, 5)}); }
    R.controls.heapAfterPlayMB = await p.evaluate(() => performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null);
    await p.screenshot({path: path.join(SHOTS, 'sea-laptop.png')});
    await c.close();
  }
  // ---------- touch controls (phone) ----------
  {
    const errs = []; const c = await ctx({touch: true}); const p = await open(c, errs); await booted(p);
    await p.click('#play'); await p.waitForTimeout(300); await settle(p);
    const pos0 = await p.evaluate(() => ({x: __game.G.me.x, z: __game.G.me.z}));
    const cdp = await c.newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 90, y: 600}]});
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: 90, y: 600 - i * 6}]}); await p.waitForTimeout(30); }
    const stick = await p.evaluate(() => ({on: __game.G.stick.on, x: +__game.G.stick.x.toFixed(2), y: +__game.G.stick.y.toFixed(2), shown: !document.getElementById('stick').hidden}));
    await advance(p, 3);
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    const pos1 = await p.evaluate(() => ({x: __game.G.me.x, z: __game.G.me.z}));
    const stickOff = await p.evaluate(() => __game.G.stick.on);
    // right half drag turns the camera
    const cam0 = await p.evaluate(() => __game.G.cam.off);
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 300, y: 500}]});
    for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: 300 + i * 15, y: 500}]}); await p.waitForTimeout(30); }
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    const cam1 = await p.evaluate(() => __game.G.cam.off);
    const btns = await p.evaluate(() => ['act', 'dash', 'fire', 'map'].map(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return {id: i, hidden: e.hidden || r.width === 0, w: Math.round(r.width), h: Math.round(r.height)}; }));
    // the fire button, tapped
    const shots0 = await p.evaluate(() => (__game.G.shots || []).length);
    const fb = await p.$('#fire'); const fireVisible = fb && await fb.isVisible(); if (fireVisible) { await fb.dispatchEvent('pointerdown'); await advance(p, 0.2); }
    const shots1 = await p.evaluate(() => (__game.G.shots || []).length);
    R.controls.touch = {stickActivated: stick.on === 1, stickVector: stick, stickShown: stick.shown, moved: +Math.hypot(pos1.x - pos0.x, pos1.z - pos0.z).toFixed(2), stickReleased: stickOff === 0, cameraTurnedByRightDrag: +(cam1 - cam0).toFixed(3) !== 0, buttons: btns, fireButtonVisible: !!fireVisible, fireButtonShot: shots1 > shots0, errors: errs.slice()};
    R.fps.push({device: 'iPhone 15 390x844 touch (software GL)', detail: await p.evaluate(() => __game.errq()), fps: await fpsFor(p, 5)});
    await p.screenshot({path: path.join(SHOTS, 'sea-phone.png')});
    await c.close();
  }

  // ---------- every language ----------
  {
    const errs = []; const c = await ctx(); const p = await open(c, errs); await booted(p);
    const langs = await p.evaluate(() => LANGS.map(l => ({code: l[0], name: l[1], rtl: l[2] === 'rtl', font: l[3] || null})));
    for (const l of langs) {
      const ok = await p.evaluate(code => new Promise(ok => __game.setLang(code, ok)), l.code);
      await p.waitForTimeout(150);
      const info = await p.evaluate(() => ({lang: document.documentElement.lang, dir: document.documentElement.dir, play: document.getElementById('play').textContent, tag: document.getElementById('tag').textContent, fam: document.getElementById('fam').textContent, daily: document.getElementById('dly').textContent, bodyText: document.getElementById('start').innerText, overflow: document.documentElement.scrollWidth > innerWidth, fontFamily: getComputedStyle(document.body).fontFamily}));
      const bad = (info.bodyText.match(/undefined|NaN|\[object |\{\d\}/g) || []);
      const sameAsEnglish = l.code !== 'en' && /Set sail|Continue/.test(info.play);
      if (['ar', 'en', 'zh', 'am', 'ur', 'hi', 'ti', 'yo'].includes(l.code)) await p.screenshot({path: path.join(SHOTS, `lang-${l.code}.png`)});
      R.languages.push({code: l.code, name: l.name, loaded: ok, langAttr: info.lang === l.code, dirOk: info.dir === (l.rtl ? 'rtl' : 'ltr'), play: info.play, family: info.fam, broken: bad, stillEnglish: sameAsEnglish, overflow: info.overflow, errors: errs.splice(0).length});
    }
    R.languageCount = langs.length;
    R.fontsRequested = [...new Set(requested.filter(u => /\/mofi\/fonts\//.test(u)))];
    await c.close();
  }

  // ---------- daily treasure puzzle ----------
  {
    const errs = []; const c = await ctx(); const p = await open(c, errs); await booted(p);
    await p.evaluate(() => { window.__clip = []; navigator.clipboard.writeText = t => { window.__clip.push(t); return Promise.resolve(); }; });
    await p.click('#dly'); await p.waitForTimeout(600);
    const opened = await p.evaluate(() => !document.getElementById('daily').hidden);
    let digs = 0;
    for (let i = 0; i < 8; i++) {
      const done = await p.evaluate(() => { const b = document.getElementById('dShare'); return b && b.offsetParent !== null; }); if (done) break;
      const clicked = await p.evaluate(() => { const cells = [...document.querySelectorAll('#daily .dcell.sea')].filter(c => !c.textContent.trim()); if (!cells.length) return false; cells[Math.floor(cells.length / 2)].click(); return true; });
      if (!clicked) break; digs++; await p.waitForTimeout(350);
    }
    const state = await p.evaluate(() => { const d = document.getElementById('daily'); return {text: d.innerText.slice(0, 400), buttons: ['dShare', 'dPrac', 'dHelp', 'dStats', 'dLang', 'dBack'].filter(i => { const e = document.getElementById(i); return e && e.offsetParent !== null; }), cells: d.querySelectorAll('.dcell').length, seaCells: d.querySelectorAll('.dcell.sea').length, result: (document.getElementById('dResT') || {}).textContent, digs: (document.getElementById('dDigs') || {}).textContent}; });
    const shareBtn = (await p.evaluate(() => { const b = document.getElementById('dShare'); return b && b.offsetParent !== null; })) ? await p.$('#dShare') : null;
    let share = null; if (shareBtn) { await shareBtn.click(); await p.waitForTimeout(200); share = (await p.evaluate(() => window.__clip))[0] || null; }
    await p.screenshot({path: path.join(SHOTS, 'daily.png')});
    await p.reload({waitUntil: 'load'}); await booted(p); await p.click('#dly'); await p.waitForTimeout(500);
    const after = await p.evaluate(() => ({text: document.getElementById('daily').innerText.slice(0, 300), stored: Object.keys(localStorage)}));
    R.daily = {opened, cells: state.cells, seaCells: state.seaCells, result: state.result, digsShown: state.digs, digsMade: digs, boardText: state.text, buttons: state.buttons, shareText: share, shareHasNumber: share ? /Mofi #\d+/.test(share) : null, shareNoUrlNoNames: share ? !/@|http/.test(share) : null, keptAfterReload: after.text.slice(0, 120), localStorageKeys: after.stored, errors: errs.slice()};
    await c.close();
  }

  // ---------- performance ----------
  {
    const c = await ctx(); const p = await c.newPage(); const files = [];
    p.on('response', async r => { if (r.url().startsWith(base)) { try { files.push({url: r.url().slice(base.length), bytes: (await r.body()).length}); } catch (e) {} } });
    const t0 = Date.now(); await p.goto(M, {waitUntil: 'networkidle'}); const wall = Date.now() - t0;
    const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const paint = Object.fromEntries(performance.getEntriesByType('paint').map(x => [x.name, Math.round(x.startTime)])); return {domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), ...paint, domNodes: document.getElementsByTagName('*').length}; });
    const boot = await booted(p);
    const zlib = require('zlib'); const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, 'mofi', f))).length;
    R.perf = {wallClockMs: wall, bootMs: boot, ...nav, requests: files.length, bytesTotal: files.reduce((a, b) => a + b.bytes, 0), files: files.sort((a, b) => b.bytes - a.bytes).slice(0, 12), threeGzip: gz('three.min.js'), jsGzip: fs.readdirSync(path.join(ROOT, 'mofi/js')).filter(f => f.endsWith('.js')).reduce((a, f) => a + gz('js/' + f), 0), heapMB: await p.evaluate(() => performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null)};
    await c.close();
  }

  // ---------- privacy: what left the device ----------
  R.privacy = {externalHostsContacted: [...external], localFilesRequested: [...new Set(requested)].length, thirdPartyScriptsInHtml: (fs.readFileSync(path.join(ROOT, 'mofi/index.html'), 'utf8').match(/<script[^>]+src="https?:[^"]+"/g) || []), fetchCallsInCode: (fs.readdirSync(path.join(ROOT, 'mofi/js')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(ROOT, 'mofi/js', f), 'utf8')).join('\n').match(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie|geolocation|getUserMedia/g) || [])};

  // ---------- content scan for a 5+ audience (ar + en strings and all language packs) ----------
  {
    const words = ['kill', 'killed', 'die', 'dead', 'death', 'blood', 'gun', 'shoot', 'weapon', 'sword', 'knife', 'hell', 'damn', 'stupid', 'idiot', 'drunk', 'rum', 'beer', 'wine', 'cigar', 'smoke', 'sex', 'hate', 'murder', 'corpse', 'skull', 'bomb', 'explode',
      'اقتل', 'قتل', 'موت', 'مات', 'دم', 'سلاح', 'سيف', 'سكين', 'غبي', 'حمار', 'خمر', 'بيرة', 'سيجارة', 'كره', 'جثة', 'جمجمة', 'قنبلة', 'انفجار', 'مسدس', 'بندقية'];
    const src = ['js/story.js', 'js/ui.js', 'js/play.js', 'js/more.js', 'js/daily.js', 'js/world.js', 'js/main.js'].map(f => fs.readFileSync(path.join(ROOT, 'mofi', f), 'utf8')).join('\n');
    const hits = {}; for (const w of words) { const re = new RegExp('(^|[^a-z\\u0600-\\u06FF])' + w + '([^a-z\\u0600-\\u06FF]|$)', 'gi'); let m; while ((m = re.exec(src))) { (hits[w] = hits[w] || []).push(src.slice(Math.max(0, m.index - 60), m.index + 70).replace(/\s+/g, ' ')); if (hits[w].length > 4) break; } }
    R.content = {wordsChecked: words.length, hits};
  }

  await browser.close(); server.close();
  R.finished = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
  console.log('renderer:', R.renderer);
  console.log('boot:', JSON.stringify(R.boot.map(b => ({d: b.device, ms: b.bootMs, play: b.playEnabled, text: b.playText, heap: b.heapMB, overflow: b.overflow, errs: b.errors.length}))));
  console.log('controls:', JSON.stringify({...R.controls, dialogueLines: R.controls.dialogueLines.length, errors: R.controls.errors.length, touch: {...R.controls.touch, errors: R.controls.touch.errors.length}}));
  console.log('fps:', JSON.stringify(R.fps));
  const L = R.languages, bad = L.filter(l => !l.loaded || !l.langAttr || !l.dirOk || l.broken.length || l.stillEnglish || l.overflow || l.errors);
  console.log(`languages: ${L.length} tested, ${L.length - bad.length} clean${bad.length ? ' issues: ' + JSON.stringify(bad) : ''}; fonts requested: ${R.fontsRequested.length}`);
  console.log('daily:', JSON.stringify({...R.daily, boardText: R.daily.boardText.slice(0, 80), errors: R.daily.errors.length}));
  console.log('perf:', JSON.stringify({...R.perf, files: R.perf.files.slice(0, 4)}));
  console.log('privacy:', JSON.stringify(R.privacy));
  console.log('content hits:', JSON.stringify(Object.fromEntries(Object.entries(R.content.hits).map(([k, v]) => [k, v.length]))));
})().catch(e => { console.error('FAILED', e); process.exit(1); });
