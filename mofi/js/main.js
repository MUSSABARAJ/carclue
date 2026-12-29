// Start-up, controls and the main loop.
{load();// the saved language, or the one chosen in the daily puzzle's first version, or else the phone's own
const want=S.lang||DAILY.oldLang()||((navigator.languages||[navigator.language||'ar']).map(l=>(l||'').slice(0,2).toLowerCase().replace('ak','tw')).find(c=>LANGS.some(L=>L[0]==c))||'ar');applyLang(want=='ar'||want=='en'?want:'en');
const cvs=$('cv'),touch=matchMedia('(pointer:coarse)').matches;let q=2,acc=0,frames=0,last=0,pr=min(window.devicePixelRatio||1,2),slow=0;const PR=[.75,1,1.35,2],DK='apricot-detail';try{const d=localStorage.getItem(DK);if(d!==null)q=clamp(+d,0,3)}catch(e){}
let failed=0;const err=t=>{failed=1;$('play').textContent=t};
function init(){
  ren=new THREE.WebGLRenderer({canvas:cvs,antialias:!touch||pr<2,powerPreference:'high-performance'});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xffffff,.001);cam=new THREE.PerspectiveCamera(60,1,.4,3600);sun=new THREE.DirectionalLight();sun.castShadow=true;const sm=touch?1536:2048;sun.shadow.mapSize.set(sm,sm);sun.shadow.normalBias=.35;sun.shadow.bias=-.0004;hemi=new THREE.HemisphereLight();scene.add(sun,sun.target,hemi);
  setupIsles();for(const I of ISLES){I.out=[];for(let i=0;i<64;i++){const s=shore(I,i/64*TAU,.05);I.out.push([s.x,s.z])}}
  U.uNoise.value=noiseTex();U.uNorm.value=normTex();U.uMap.value=heightTex();makeMats();scene.add(makeSky(),makeSea());buildWorld(scene);makeFx();for(let i=0;i<5;i++)makeWake();for(const w of wakes)w.o.visible=false;
  crateGeo=makeCrate();barrelG=barrelGeo();bottleG=bottleGeo();paperG=paperGeo();ballMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.58,10,8),MAT.ball,80);MAT.ball.color.set(0xffffff);MAT.ball.metalness=0;ballMesh.setColorAt(0,FRUIT.me);ballMesh.count=0;ballMesh.frustumCulled=false;scene.add(ballMesh);makeArms();
  aimRing=new THREE.Mesh(new THREE.RingGeometry(.93,1,48),new THREE.MeshBasicMaterial({color:0xff4a30,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));aimRing.rotation.x=-PI/2;aimRing.renderOrder=4;aimRing.visible=false;scene.add(aimRing);
  digMark=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.8),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,map:cv(128,128,(x,w)=>{x.strokeStyle='#c8321f';x.lineWidth=22;x.lineCap='round';x.beginPath();x.moveTo(24,26);x.quadraticCurveTo(70,58,102,104);x.moveTo(104,24);x.quadraticCurveTo(58,62,24,102);x.stroke()})}));digMark.rotation.x=-PI/2;digMark.visible=false;scene.add(digMark);
  {const c=new THREE.PlaneGeometry(9,80);c.translate(0,39,0);G.pil=new THREE.Mesh(c,new THREE.MeshBasicMaterial({color:0xffc46a,transparent:true,opacity:.8,map:cv(64,128,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);const d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const u=(i%w)/w*2-1,v=floor(i/w)/h,k=pow(max(0,1-abs(u)),2.2)*v*v*255;d.data.set([k,k,k,255],i*4)}x.putImageData(d,0,0)}),blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));G.pil.visible=false;scene.add(G.pil)}
  lampLight=new THREE.PointLight(0xffb45a,0,24,1.4);scene.add(lampLight);G.cap={m:makePerson(LOOK.cap),x:0,z:0,a:0,hp:100};G.goat={m:makeGoat(),x:0,z:0,a:0};buildMe(HOME.dock.x+6,HOME.dock.z+30,.25);dropBottles();size();applyDay(sun,hemi,scene);
  try{ren.compile(scene,cam)}catch(e){}
}
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(min(pr,PR[q]));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();FX.m.uniforms.uPx.value=h*min(pr,PR[q])*.85;sun.castShadow=q>0}
addEventListener('resize',()=>ren&&size());
function begin(at){SND.start();SND.mute(S.mute);show($('start'),0);G.mode='sea';G.cam.cut=1;hud.mode();$('gold').lastChild.textContent=S.gold;typeof at=='number'?startChapter(at):startChapter(S.ch)}
let pick1=0;G.detail=n=>{if(n){q=(q+n)%4;pick1=1;size();try{localStorage.setItem(DK,q)}catch(e){}}return q};
$('play').onclick=()=>begin();$('dly').onclick=()=>DAILY.open(1);$('lang').onclick=()=>{hud.langs()};$('part').onclick=()=>{begin(PART2)};$('snd').onclick=()=>{S.mute=!S.mute;SND.mute(S.mute);if(S.mute)VOX.stop();save();lbl()};
$('next').onclick=e=>{e.stopPropagation();hud.next()};$('skip').onclick=e=>{e.stopPropagation();hud.skip()};$('talk').onclick=()=>hud.next();$('say').onclick=e=>{e.stopPropagation();hud.read()};$('goal').onclick=()=>hud.readGoal();$('goal').addEventListener('keydown',e=>{if(e.code=='Enter'||e.code=='Space'){e.preventDefault();e.stopPropagation();hud.readGoal()}});for(const[i,v]of[['me1',true],['me2',false]])$(i).onclick=()=>{S.easy=v;save();SND.fx('tap');lbl()};$('hear').onclick=()=>VOX.say($('tag').textContent,'grandpa');$('map').onclick=()=>hud.menu();
// touch: left half steers, right half looks
const P=new Map(),st=$('stick');
cvs.addEventListener('pointerdown',e=>{if(G.mode=='title')return;try{cvs.setPointerCapture(e.pointerId)}catch(x){}const left=e.clientX<innerWidth*.5&&![...P.values()].some(p=>p.s);P.set(e.pointerId,{s:left,x:e.clientX,y:e.clientY});if(left){G.stick.on=1;G.stick.x=G.stick.y=0;st.style.left=e.clientX+'px';st.style.top=e.clientY+'px';st.firstChild.style.transform='';show(st,1)}});
cvs.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(p.s){const l=hypot(dx,dy)||1,m=min(l,50);G.stick.x=dx/l*m/50;G.stick.y=-dy/l*m/50;st.firstChild.style.transform=`translate(${dx/l*m}px,${dy/l*m}px)`}else{G.cam.off-=dx*.0062;G.cam.pit=clamp(G.cam.pit+dy*.005,-.55,1.2);G.cam.idle=0;p.x=e.clientX;p.y=e.clientY}});
const up=e=>{const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);if(p.s){G.stick.on=0;G.stick.x=G.stick.y=0;show(st,0)}};for(const n of['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(n,up);
const fire=()=>G.mode=='land'?swing():playerFire();let held=0;const fb=$('fire');fb.addEventListener('pointerdown',e=>{e.preventDefault();held=1;fire()});for(const n of['pointerup','pointercancel','pointerleave'])fb.addEventListener(n,()=>held=0);
const act=()=>{const c=context();if(c){SND.fx('tap');c.f()}};$('act').addEventListener('pointerdown',e=>{e.preventDefault();act()});$('dash').addEventListener('pointerdown',e=>{e.preventDefault();boostGo()});
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'};
addEventListener('keydown',e=>{const k=KM[e.code];if(k){G.keys[k]=1;e.preventDefault();return}if(e.repeat||G.mode=='title')return;if(e.code=='KeyM'&&!DAILY.on&&hud.isOpen()){if(hud.dismissible())hud.close();return}const ae=document.activeElement;if(DAILY.on||hud.isOpen()||ae&&ae.closest&&ae.closest('#daily,#box,#talk'))return;if(hud.talking()){if(/Space|Enter|KeyE/.test(e.code)){e.preventDefault();hud.next()}return}if(e.code=='Space'||e.code=='KeyF'){e.preventDefault();fire()}else if(e.code=='KeyE'||e.code=='Enter')act();else if(/Shift/.test(e.code))boostGo();else if(e.code=='KeyM')hud.isOpen()?hud.close():hud.menu()});addEventListener('keyup',e=>{const k=KM[e.code];if(k)G.keys[k]=0});addEventListener('blur',()=>{G.keys={};held=0});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{last=0;if(SND.ctx)document.hidden?SND.ctx.suspend():SND.ctx.resume()});
addEventListener('pointerup',()=>{if(SND.ctx&&SND.ctx.state!='running'&&!document.hidden)SND.ctx.resume()});

let amb=2,hullT=0;
function step(dt){G.time+=dt;if(G.pause)return;for(let i=0;i<timers.length;i++){const t=timers[i];if((t.t-=dt)<=0){timers.splice(i--,1);t.f()}}
  if(G.mode=='sea')seaTick(dt);else if(G.mode=='land')landTick(dt);else floatShip(G.me,dt);
  for(const f of G.foes)foeTick(f,dt);G.foes=G.foes.filter(f=>!f.gone);if(G.mode!='title')pushShips();boardTick(dt);shotTick(dt);crateTick(dt);if(G.arms.length||armMesh.count)armTick(dt);towerTick(dt);chestTick(dt);
  const h=G.gran;if(h.visible){h.position.y+=((G.granUp?-1.4:-19)-h.position.y)*min(1,dt*1.5);h.rotation.z=sin(G.time*.9)*.04;if(!G.granUp&&h.position.y<-18)h.visible=false}
  if((amb-=dt)<0&&!G.wv){amb=2.5;ambient()}waveTick();storyTick(dt);moreTick(dt)}
function frame(t){requestAnimationFrame(frame);let dt=last?(t-last)/1000:.016;last=t;
  // drop detail when the phone struggles, remember it
  if(dt<.5&&!G.pause){acc+=dt;if(++frames>=80){const a=acc/frames;acc=frames=0;if(a>.031&&q>0&&!pick1){if(++slow>1){q--;slow=0;size();try{localStorage.setItem(DK,q)}catch(e){}}}else slow=0}}
  dt=min(dt,.05);if(!isFinite(dt)||dt<=0)dt=.016;if(!G.pause)SEA.t+=dt;if(held&&!G.busy&&(G.mode=='land'||G.aim&&G.aim.ok))fire();step(dt);
  if(!G.pause){U.uT.value=SEA.t;if(TOD.hold!==null){const w=((TOD.hold-TOD.t)%1+1.5)%1-.5;TOD.t=(TOD.t+clamp(w,-dt*.09,dt*.09)+1)%1}else if(G.mode!='title')TOD.t=(TOD.t+dt*TOD.speed*(TOD.night>.5?2.2:1))%1;
    const s=G.me,fg=smooth(430,240,hypot(s.x-FOGI.x,s.z-FOGI.z));TOD.fogA=(TOD.fogA||0)+(fg-(TOD.fogA||0))*min(1,dt*1.2);SEA.amp=U.uAmp.value=lerp(1,.6,TOD.fogA)}
  applyDay(sun,hemi,scene);camTick(dt);folkTick(G.pause?0:dt,G.cam.x,G.cam.z,G.time);
  const l=G.mode=='land',c=l?G.cap:G.me;U.uC.value.set(cam.position.x+(c.x-cam.position.x)*.6,0,cam.position.z+(c.z-cam.position.z)*.6);
  const R=l?26:G.mode=='title'?24:62,sc=sun.shadow.camera;if(sc.right!=R){sc.left=sc.bottom=-R;sc.right=sc.top=R;sc.near=1;sc.far=420;sc.updateProjectionMatrix()}const tx=G.look?G.look.o.x:c.x,tz=G.look?G.look.o.z:c.z,g=R*2/sun.shadow.mapSize.x*4;sun.target.position.set(Math.round(tx/g)*g,0,Math.round(tz/g)*g);sun.position.copy(sun.target.position).addScaledVector(U.uSun.value,200);
  const near=[G.me,...G.foes,...WORLD.boats.map(b=>({x:b.position.x,z:b.position.z,a:b.rotation.y,g:b}))].filter(s=>!(s.sink>3)).sort((a,b)=>hypot(a.x-c.x,a.z-c.z)-hypot(b.x-c.x,b.z-c.z));for(let i=0;i<7;i++){const s=near[i],v=U.uHull.value[i];if(s){v.set(s.x,s.z,sin(s.a),cos(s.a));const hs=s.g.userData.hs;U.uHs.value[i].set(hs[0],hs[1])}else v.set(1e5,1e5,0,1)}
  WORLD.boats.forEach((b,i)=>{b.position.y=waveY(b.position.x,b.position.z)*.5;b.rotation.z=sin(G.time*1.1+i*2)*.06});WORLD.mill.rotation.z=G.time*.45;WORLD.beam.rotation.y=G.time*.4;MAT.beam.opacity=TOD.night*.11;WORLD.beam.visible=TOD.night>.05;MAT.glow.color.set(0xffc46a).multiplyScalar(.38+TOD.night*1.5);
  let PL=G.pillar;if(!PL&&EASY()&&!G.busy&&G.mode!='title'){const g=G.mode=='land'&&G.dig&&!G.dig.done?G.dig:goalAt();if(g&&hypot(g.x-c.x,g.z-c.z)>(l?5:45))PL=[g.x,g.z]}if(G.pil.visible=!!PL){G.pil.position.set(PL[0],0,PL[1]);G.pil.rotation.y=atan2(cam.position.x-PL[0],cam.position.z-PL[1]);G.pil.material.opacity=.75+sin(G.time*2)*.12}
  const a=G.mode=='sea'&&!G.busy&&G.aim;aimRing.visible=!!a;if(a){const t=a.t,r=t.L?t.L*.62:t.mesh?11:5;aimRing.scale.set(r,r,r);aimRing.position.set(t.x,waveY(t.x,t.z)+.7,t.z);aimRing.material.color.set(a.ok?0xff4a30:0xfff2d0);aimRing.material.opacity=a.ok?.95:.5}
  lampLight.intensity=TOD.night*(l?15:34);lampLight.position.set(c.x+(l?.8:0),(l?G.cap.y:G.me.y)+(l?2.6:5.5),c.z);
  fxTick(G.pause?0:dt);SND.battle=G.mode!='title'&&(G.foes.some(f=>f.fight)||G.arms.length||G.guards.some(e=>e.st!='idle'&&e.st!='out')||G.towersOn)?1:0;SND.tick(abs(G.me.v),l?0:1);hud.tick(dt);ren.render(scene,cam)}
let up1=0;const wait=()=>{lbl();if(failed)err(T('تلفونك ما قدر يشغّل الرسم الثلاثي الأبعاد','This device could not start 3D graphics'));else if(!up1)$('play').textContent=T('لحظة، بنفرد الشراع…','One moment, raising the sail…')};wait();if(want!=LANG){const my=++langReq;loadLang(want,ok=>{if(my!==langReq)return;if(ok){applyLang(want);wait()}})}
// a shared result links straight to the day's treasure
if(/daily/.test(location.hash))DAILY.open();
setTimeout(()=>{try{init()}catch(e){console.error(e);err(T('تلفونك ما قدر يشغّل الرسم الثلاثي الأبعاد','This device could not start 3D graphics'));return}$('play').disabled=false;up1=1;lbl();requestAnimationFrame(frame)},40);
window.__game={G,S:()=>S,CH,TOD,WORLD,ISLES,ROCKS,cam:()=>cam,ren:()=>ren,goalAt,context,playerFire,swing,boostGo,startChapter,hud,jump,setLang,RACE,walkH,groundH,buildMe,step,startWaves,SEA,U,errq:()=>q};}
