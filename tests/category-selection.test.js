// Category Selection V2: real-browser tests on the patched page. Run: node category-selection.test.js <patched site> <original site> <baseline json out>
// Checks: days before 37 unchanged (against the original page and the saved baseline), no duplicates from day 37,
// main car untouched, same table in Arabic and English, in any order of access and after a reload, freshness kept,
// pool sizes, and that a car added later through JOINS changes no earlier day.
const path = require('path'), fs = require('fs'), assert = require('assert/strict'), {chromium} = require('playwright');
const {serve} = require('./server');
const PATCHED = path.resolve(process.argv[2]), ORIGINAL = path.resolve(process.argv[3]), BASE_OUT = process.argv[4] || 'results/CarClue daily baseline.json';
const EXPOSE = [['if(!openVs())start("daily");', 'window.__cc={CARS,CATS,carOn,carOnV2:typeof carOnV2==="function"?carOnV2:null,pool,GAP,JOINS,fairPlan,uniqueDays:typeof uniqueDays==="object"?uniqueDays:null,dayIdx,MJADay:window.MJADay};if(!openVs())start("daily");']];
const DAYS = 400, JOIN_DAY = 100; // JOIN_DAY: the simulated join day of a car added later
(async () => {
  const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']});
  const table = async (root, locale, order) => { // {day: {cat: name}} for days 0..DAYS-1
    const {server, base} = await serve(root, {'index.html': EXPOSE}); const c = await browser.newContext({locale, timezoneId: 'Asia/Amman'}); await c.route(u => !u.href.startsWith(base), r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(base);
    const t = await p.evaluate(({DAYS, order}) => { const f = __cc.carOnV2 || __cc.carOn, days = order === 'desc' ? [...Array(DAYS).keys()].reverse() : [...Array(DAYS).keys()], out = {}; for (const d of days) { out[d] = {}; for (const c of (order === 'cats-reversed' ? [...__cc.CATS].reverse() : __cc.CATS)) out[d][c.id] = f(c.id, d).name; } return out; }, {DAYS, order});
    const pools = await p.evaluate(() => Object.fromEntries(__cc.CATS.map(c => [c.id, __cc.pool(c.id).length])));
    await c.close(); server.close(); return {t, pools, errs};
  };
  const SAVED = path.join(__dirname, 'CarClue daily baseline.json');
  // the committed baseline is regenerated only on purpose (WRITE_BASELINE=1 with an original site); a validation run never overwrites it
  if (path.resolve(BASE_OUT) === path.resolve(SAVED) && process.env.WRITE_BASELINE !== '1') { console.error('refusing to overwrite the saved baseline; set WRITE_BASELINE=1 to regenerate it from an original site'); process.exit(2); }
  const R = {days: DAYS}; fs.mkdirSync(path.dirname(BASE_OUT), {recursive: true}); fs.mkdirSync('results', {recursive: true});
  const orig = await table(ORIGINAL, 'en-US', 'asc'), v2 = await table(PATCHED, 'en-US', 'asc'), v2ar = await table(PATCHED, 'ar', 'asc'), v2desc = await table(PATCHED, 'en-US', 'desc'), v2rev = await table(PATCHED, 'en-US', 'cats-reversed');
  R.pageErrors = [orig.errs, v2.errs, v2ar.errs, v2desc.errs, v2rev.errs].flat();
  R.pools = v2.pools;
  // 1. baseline: days 0..36 identical to the original page, every category; and save the original table as the regression baseline
  let same = 0, diff = []; for (let d = 0; d < 37; d++) for (const k in orig.t[d]) { if (orig.t[d][k] === v2.t[d][k]) same++; else diff.push([d, k, orig.t[d][k], v2.t[d][k]]); }
  R.before37 = {cellsCompared: same + diff.length, identical: same, differences: diff};
  fs.writeFileSync(BASE_OUT, JSON.stringify({savedAt: new Date().toISOString(), start: '2026-12-09', note: 'Car per category per day from the live 29 Dec page (before V2), days 0-399. Days 0-36 (every category) and the main car of every day must never change. Day 0 = 9 Dec 2026.', days: Object.fromEntries(Object.entries(orig.t).slice(0, DAYS))}, null, 1));
  // 2. main car never changes, any day
  let mainSame = 0; for (let d = 0; d < DAYS; d++) if (orig.t[d].all === v2.t[d].all) mainSame++;
  R.mainCarUnchanged = {days: DAYS, same: mainSame};
  // 3. duplicates per day, before and after
  const dupDays = t => { let n = 0, ex = []; for (let d = 0; d < DAYS; d++) { const seen = new Map(); for (const k in t[d]) { if (seen.has(t[d][k])) { n++; if (ex.length < 5) ex.push(d + ':' + seen.get(t[d][k]) + '=' + k + ':' + t[d][k]); break; } seen.set(t[d][k], k); } } return {daysWithDuplicate: n, examples: ex}; };
  R.duplicatesOriginal = dupDays(orig.t); R.duplicatesV2from37 = (() => { const sub = {}; for (let d = 37; d < DAYS; d++) sub[d] = v2.t[d]; let n = 0; for (const d in sub) { const s = new Set(Object.values(sub[d])); if (s.size < Object.keys(sub[d]).length) n++; } return {daysChecked: DAYS - 37, daysWithDuplicate: n}; })();
  // 4. how many chip picks were replaced, per category
  const replaced = {}; for (let d = 37; d < DAYS; d++) for (const k in v2.t[d]) if (k !== 'all' && v2.t[d][k] !== orig.t[d][k]) replaced[k] = (replaced[k] || 0) + 1;
  R.replacedPicks = {total: Object.values(replaced).reduce((a, b) => a + b, 0), perCategory: replaced, ofChipDays: (DAYS - 37) * 7};
  // 5. determinism: language, order of days, order of categories
  const canon = t => JSON.stringify(Object.keys(t).sort((a, b) => a - b).map(d => Object.keys(t[d]).sort().map(k => t[d][k])));
  R.sameInArabic = canon(v2.t) === canon(v2ar.t); R.sameWhenComputedBackwards = canon(v2.t) === canon(v2desc.t); R.sameWithCategoriesReversed = canon(v2.t) === canon(v2rev.t);
  // 6. freshness: a car does not come back inside its category's gap (original plan guarantees it from day 37; count violations after replacement)
  const gapOf = k => Math.min(k === 'ev' ? 14 : Math.floor(v2.pools[k] / 2), v2.pools[k] - 1);
  const fresh = {}; for (const k of Object.keys(v2.pools)) { if (k === 'all') continue; let bad = 0; for (let d = 37; d < DAYS; d++) for (let e = Math.max(0, d - gapOf(k)); e < d; e++) if (v2.t[d][k] === v2.t[e][k]) { bad++; break; } fresh[k] = bad; }
  const freshOrig = {}; for (const k of Object.keys(v2.pools)) { if (k === 'all') continue; let bad = 0; for (let d = 37; d < DAYS; d++) for (let e = Math.max(0, d - gapOf(k)); e < d; e++) if (orig.t[d][k] === orig.t[e][k]) { bad++; break; } freshOrig[k] = bad; }
  R.repeatInsideGap = {v2: fresh, original: freshOrig};
  // 7. every car of a category still appears (coverage over the window)
  R.coverage = {}; for (const k of Object.keys(v2.pools)) { const s = new Set(); for (let d = 37; d < DAYS; d++) s.add(v2.t[d][k]); R.coverage[k] = {distinctShown: s.size, pool: v2.pools[k]}; }
  // 8. reload stability + a car added later through JOINS changes nothing before its day
  {
    const {server, base} = await serve(PATCHED, {'index.html': EXPOSE}); const c = await browser.newContext({timezoneId: 'Asia/Amman'}); await c.route(u => !u.href.startsWith(base), r => r.abort()); const p = await c.newPage(); await p.goto(base);
    const first = await p.evaluate(() => [...Array(80).keys()].map(d => __cc.CATS.map(c => __cc.carOnV2(c.id, d).name).join('|')));
    await p.reload(); await p.evaluate(() => 0);
    const second = await p.evaluate(() => [...Array(80).keys()].map(d => __cc.CATS.map(c => __cc.carOnV2(c.id, d).name).join('|')));
    R.sameAfterReload = JSON.stringify(first) === JSON.stringify(second);
    const joins = await p.evaluate(JOIN_DAY => { const before = [...Array(120).keys()].map(d => __cc.CATS.map(c => __cc.carOnV2(c.id, d).name).join('|'));
      const extra = {name: 'Test Car ZZ', brand: 'Test', country: 'Germany', body: 'SUV', cls: 'Premium', year: 2026, ev: true}; __cc.CARS.push(extra); __cc.JOINS['Test Car ZZ'] = JOIN_DAY;
      for (const k in __cc.fairPlan) delete __cc.fairPlan[k]; for (const k in __cc.uniqueDays) delete __cc.uniqueDays[k];
      const after = [...Array(120).keys()].map(d => __cc.CATS.map(c => __cc.carOnV2(c.id, d).name).join('|'));
      let firstChange = -1; for (let d = 0; d < 120; d++) if (before[d] !== after[d]) { firstChange = d; break; }
      return {firstChangedDay: firstChange, newCarAppears: after.some(x => x.includes('Test Car ZZ')), joinDay: JOIN_DAY}; }, JOIN_DAY);
    R.joinsLater = joins; await c.close(); server.close();
  }
  // 9. the saved baseline (tests/CarClue daily baseline.json, taken from the live page before V2): days 0..36 in every category, and the main car up to day 120, must match the patched page
  // every frozen cell must be present in the baseline and equal on the patched page: all categories for days 0-36, the main car for days 0-399
  { const base = fs.existsSync(SAVED) ? JSON.parse(fs.readFileSync(SAVED, 'utf8')).days : {}; let cells = 0; const bad = [], missing = []; const cats = Object.keys(v2.pools);
    const REQUIRED = ['all', 'super', 'jdm', 'usa', 'euro', 'offroad', 'classic', 'ev']; for (const k of REQUIRED) assert(cats.includes(k), 'the page no longer exposes category ' + k);
    for (let d = 0; d < DAYS; d++) for (const k of (d < 37 ? REQUIRED : ['all'])) { cells++; const want = base[d] && base[d][k]; if (want === undefined) missing.push([d, k]); else if (v2.t[d][k] !== want) bad.push([d, k, want, v2.t[d][k]]); }
    R.savedBaseline = {file: SAVED, cellsChecked: cells, missing: missing.length, missingSample: missing.slice(0, 5), differences: bad}; }
  await browser.close();
  fs.writeFileSync('results/category-selection-v2.json', JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  assert.equal(R.before37.differences.length, 0); assert.equal(R.savedBaseline.missing, 0, 'saved baseline incomplete'); assert.equal(R.savedBaseline.differences.length, 0, 'saved baseline'); assert.equal(R.mainCarUnchanged.same, DAYS); assert.equal(R.duplicatesV2from37.daysWithDuplicate, 0);
  assert.equal(Object.values(R.repeatInsideGap.v2).reduce((a, b) => a + b, 0), 0, 'a car came back inside its category gap');
  // a car added with a JOINS day 40 days ahead may change replacement days inside the biggest gap before it, never a day already published (today or earlier)
  const maxGap = Math.max(...Object.entries(v2.pools).filter(([k]) => k !== 'all').map(([k, n]) => Math.min(k === 'ev' ? 14 : Math.floor(n / 2), n - 1)));
  assert(R.joinsLater.newCarAppears, 'the added car never appears'); assert(R.joinsLater.firstChangedDay === -1 || R.joinsLater.firstChangedDay > JOIN_DAY - 40, 'an added car changed a day inside the 40-day lead time'); assert(R.joinsLater.firstChangedDay === -1 || R.joinsLater.firstChangedDay >= JOIN_DAY - maxGap, 'an added car changed a day beyond the biggest gap');
  assert(R.sameInArabic && R.sameWhenComputedBackwards && R.sameWithCategoriesReversed && R.sameAfterReload); assert.equal(R.pageErrors.length, 0);
  console.log('ALL CHECKS PASSED');
})().catch(e => { console.error('FAILED', e); process.exit(1); });
