// Round 3: Mofi with damaged localStorage — does the game still boot, sail, and open the daily puzzle? Decides whether ChatGPT's safe-save.mjs is needed.
const {chromium}=require('playwright');const {serve}=require('./server');const fs=require('fs');
const ROOT=process.argv[2]||'.';
const CASES={
 'A: save is not JSON':{'apricot-pirates-1':'not json{'},
 'B: save is v1 with wrong types':{'apricot-pirates-1':JSON.stringify({v:1,ch:'x',gold:'lots',own:null,bottles:'x',digs:5,seen:null,cl:'bad',top:null,easy:'y'})},
 'C: save is an array':{'apricot-pirates-1':'[]'},
 'D: daily stats/day/seen damaged':{'kanz.stats':'{"played":"x","dist":null,"streak":null}','kanz.day':'"garbage"','kanz.seen':'123'},
 'E: detail and language damaged':{'apricot-detail':'{{','kanz.lang':'{"a":1}','kanz.day':'{"d":-5,"g":"x","cells":null}'},
};
const CASE_F='F1: today record with a clue missing its fields',CASE_F2='F2: today record with broken digs (repeat, off board, rock, text, win not last)';
(async()=>{const {server,base}=await serve(ROOT,{},{});const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const R={};
for(const [name,kv] of [...Object.entries(CASES),[CASE_F,null],[CASE_F2,null]]){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await c.route(u=>!u.href.startsWith(base),r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(base+'mofi/');
 if(kv)await p.evaluate(kv=>{for(const k in kv)localStorage.setItem(k,kv[k])},kv);
 else{ // F: make one real dig so the record carries today's key, then break the digs: a clue without fields, a repeat, an off-board cell, a rock
  await p.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled,null,{timeout:60000});await p.evaluate(()=>DAILY.open(1));await p.waitForTimeout(300);
  await p.evaluate(()=>{const cells=[...document.querySelectorAll('#daily .dcell.sea')].filter(c=>!c.textContent.trim());cells[3].click()});await p.waitForTimeout(300);
  await p.evaluate(name=>{const d=JSON.parse(localStorage.getItem('kanz.day'));const rock=[...document.querySelectorAll('#daily .dcell')].findIndex(c=>!c.classList.contains('sea'));const real=d.digs[0].cell;d.digs=name.startsWith('F1')?[{cell:real}]:[{cell:real},{cell:real},{cell:99},{cell:rock},'x',{cell:(real+1)%49,win:true}];/* F1: the real dig stripped to its cell (valid on any date); F2: repeat, off board, rock, text, a win that is not last */if(!name.startsWith('F1')){d.done=true;d.won=true}localStorage.setItem('kanz.day',JSON.stringify(d))},name);
  await p.evaluate(()=>document.getElementById('dBack').click());}
 await p.reload();
 const r={boot:false,sail:null,daily:null,pageErrors:errs};
 try{await p.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled,null,{timeout:60000});r.boot=true;
  await p.evaluate(()=>DAILY.open(1));await p.waitForTimeout(300);const boardState=()=>({digs:[...document.querySelectorAll('#daily .dcell')].filter(c=>!c.classList.contains('sea')&&c.textContent.trim()!=='🪨').length,done:!!document.getElementById('dRes')&&!document.getElementById('dRes').hidden}); // what the game accepted: dug cells on the board (rocks excluded), and whether the round is over
  r.dayBefore=await p.evaluate(boardState);const dug=await p.evaluate(()=>{const cells=[...document.querySelectorAll('#daily .dcell.sea')].filter(c=>!c.textContent.trim());if(cells.length)cells[3].click();return {cells:document.querySelectorAll('#daily .dcell').length,clicked:cells.length>0}});await p.waitForTimeout(300);
  r.daily=Object.assign(dug,{marked:await p.evaluate(()=>[...document.querySelectorAll('#daily .dcell')].filter(c=>c.textContent.trim()).length),statsOpen:await p.evaluate(()=>{try{document.getElementById('dStats').click();return true}catch(e){return e.message}})});await p.evaluate(()=>document.getElementById('dBack').click());
  await p.click('#play');await p.waitForTimeout(300);for(let i=0;i<40;i++){await p.evaluate(()=>{for(let i=0;i<20;i++)__game.step(0.05)});const st=await p.evaluate(()=>({busy:__game.G.busy,talking:__game.hud.talking(),open:__game.hud.isOpen()}));if(st.talking)await p.evaluate(()=>__game.hud.next());else if(st.open)await p.evaluate(()=>{if(__game.hud.dismissible())__game.hud.close()});else if(!st.busy)break}
  const pos0=await p.evaluate(()=>[__game.G.me.x,__game.G.me.z]);await p.keyboard.down('ArrowUp');await p.evaluate(()=>{for(let i=0;i<40;i++)__game.step(0.05)});await p.keyboard.up('ArrowUp');const pos1=await p.evaluate(()=>[__game.G.me.x,__game.G.me.z]);r.sail=+Math.hypot(pos1[0]-pos0[0],pos1[1]-pos0[1]).toFixed(1);
  r.port=await p.evaluate(()=>{try{__game.hud.port();const ok=!!document.getElementById('skins');__game.hud.close&&__game.hud.close();return ok}catch(e){return 'threw: '+e.message}});
  r.bottle=await p.evaluate(()=>{try{__game.hud.bottle(3);return 'ok'}catch(e){return 'threw: '+e.message}});
  r.statsPanelText=await p.evaluate(()=>{DAILY.open(1);document.getElementById('dStats').click();const t=document.getElementById('daily').innerText.replace(/\s+/g,' ').slice(0,120);document.getElementById('dBack').click();return t});
  r.saveAfter=await p.evaluate(()=>{try{const s=JSON.parse(localStorage.getItem('apricot-pirates-1'));return {v:s&&s.v,ownIsArray:Array.isArray(s&&s.own),goldType:typeof (s&&s.gold)}}catch(e){return 'unreadable'}});
 r.dayDigsAfter=await p.evaluate(()=>{try{const d=JSON.parse(localStorage.getItem('kanz.day'));return d&&Array.isArray(d.digs)?d.digs.length:null}catch(e){return 'unreadable'}}); // what the game then saved
 }catch(e){r.error=e.message.slice(0,200)}
 R[name]=r;await c.close();}
const failures=[];for(const [name,r] of Object.entries(R)){const wantBefore=name.startsWith('F1')?1:name.startsWith('F2')?0:null; // F1: the one valid dig is rebuilt; F2: the record is rejected. Then the click adds one dig unless the record was already done
 const bad=[];if(!r.boot)bad.push('boot');if(!(r.sail>0))bad.push('sail');if(!r.daily||!r.dayBefore||r.dayDigsAfter!==r.dayBefore.digs+(r.dayBefore.done?0:1))bad.push('daily: digs '+(r.dayBefore&&r.dayBefore.digs)+' -> '+r.dayDigsAfter);if(r.port!==true)bad.push('port');if(r.bottle!=='ok')bad.push('bottle');if(r.pageErrors.length)bad.push('pageErrors');if(r.error)bad.push('error');if(wantBefore!==null&&(!r.dayBefore||r.dayBefore.digs!==wantBefore))bad.push('record '+(r.dayBefore&&r.dayBefore.digs)+' digs, wanted '+wantBefore);
 if(bad.length)failures.push(name+': '+bad.join(', '))}
R.failures=failures;
fs.mkdirSync('results',{recursive:true});fs.writeFileSync('results/mofi-damaged-save.json',JSON.stringify(R,null,1));console.log(JSON.stringify(R,null,1));await b.close();server.close();if(failures.length){console.error('FAILED',failures);process.exit(1)}console.log('ALL CASES PASSED')})();
