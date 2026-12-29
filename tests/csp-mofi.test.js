// Serves Mofi with an ENFORCING Content-Security-Policy and plays it: boot, 3 languages, daily dig, sailing. Any CSP violation is logged.
const {chromium}=require('playwright');const {serve}=require('./server');const fs=require('fs');
const ROOT=process.argv[2]||'.';const CSP=`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'none'; worker-src 'self'; manifest-src 'self'`;
(async()=>{const {server,base}=await serve(ROOT,{},{'Content-Security-Policy':CSP});const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await c.route(u=>!u.href.startsWith(base),r=>r.abort());const p=await c.newPage();const viol=[],errs=[];
p.on('console',m=>{if(/Content Security Policy|Refused to/.test(m.text()))viol.push(m.text().slice(0,160))});p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'mofi/');await p.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled,null,{timeout:60000});
const boot=await p.evaluate(()=>({play:document.getElementById('play').textContent,fontOk:document.fonts.check('16px Rakkas'),styled:getComputedStyle(document.getElementById('play')).backgroundColor}));
const langs=[];for(const l of ['ar','am','hi']){const ok=await p.evaluate(code=>new Promise(ok=>__game.setLang(code,ok)),l);langs.push(l+':'+ok)}
await p.evaluate(()=>DAILY.open(1));await p.waitForTimeout(300);await p.evaluate(()=>{[...document.querySelectorAll('#daily .dcell.sea')][3].click()});await p.waitForTimeout(300);const dug=await p.evaluate(()=>[...document.querySelectorAll('#daily .dcell')].filter(c=>c.textContent.trim()).length);await p.evaluate(()=>document.getElementById('dBack').click());
await p.click('#play');await p.waitForTimeout(300);for(let i=0;i<40;i++){await p.evaluate(()=>{for(let i=0;i<20;i++)__game.step(0.05)});const st=await p.evaluate(()=>({busy:__game.G.busy,talking:__game.hud.talking()}));if(st.talking)await p.evaluate(()=>__game.hud.next());else if(!st.busy)break}
const pos0=await p.evaluate(()=>[__game.G.me.x,__game.G.me.z]);await p.keyboard.down('ArrowUp');await p.evaluate(()=>{for(let i=0;i<40;i++)__game.step(0.05)});await p.keyboard.up('ArrowUp');const pos1=await p.evaluate(()=>[__game.G.me.x,__game.G.me.z]);
const sound=await p.evaluate(()=>!!(__game.G&&typeof SND!=='undefined'));
const out={csp:CSP,boot,langs,dailyCellsMarked:dug,moved:+Math.hypot(pos1[0]-pos0[0],pos1[1]-pos0[1]).toFixed(1),soundModule:sound,cspViolations:viol,pageErrors:errs};
fs.writeFileSync('results/csp-mofi.json',JSON.stringify(out,null,1));console.log(JSON.stringify(out,null,1));await b.close();server.close()})();
