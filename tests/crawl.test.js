// Every page of the site opens, fits a phone, and its internal links lead somewhere. Run: node crawl.test.js <site folder>
const {chromium}=require('playwright');const {serve}=require('./server');
(async()=>{const {server,base}=await serve(process.argv[2]);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:375,height:667}});await c.route(u=>!u.href.startsWith(base),r=>r.abort());
const seen=new Set(),todo=['','mofi/','mofi/privacy.html','itch/','samples/'],bad=[],wide=[],errs=[];let n=0;
while(todo.length){const u=todo.pop();if(seen.has(u))continue;seen.add(u);
 const r=await c.request.get(base+u);if(r.status()!==200){bad.push(u+' -> '+r.status());continue}
 if(!/html/.test(r.headers()['content-type']))continue;n++;
 const p=await c.newPage();p.on('pageerror',e=>errs.push(u+': '+e.message));await p.goto(base+u,{waitUntil:'load'});await p.waitForTimeout(150);
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))wide.push(u);
 for(const h of await p.$$eval('a[href]',a=>a.map(x=>x.href.split(/[#?]/)[0])))if(h.startsWith(base))todo.push(h.slice(base.length));
 await p.close()}
console.log(JSON.stringify({pagesOpened:n,urlsChecked:seen.size,missing:bad,widerThanPhone:wide,pageErrors:errs}));await b.close();server.close()})();
