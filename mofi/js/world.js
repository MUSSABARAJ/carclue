// Islands, the harbour town, the fortress, and the people who live there.
function isle(id,ar,en,x,z,r,h,seed,dir,flats=[]){const I={id,ar,en,x,z,r,h,seed,dir,flats:flats.map(f=>({x:x+f[0],z:z+f[1],r:f[2],h:f[3]})),solids:[],folk:[]};ISLES.push(I);return I}
const HOME=isle('home','مرسى أبو الريح','Windfather Harbour',0,0,150,21,3.1,0,[[0,72,62,2.6],[0,40,30,3.4]]),
 HORN=isle('horn','جزيرة القرون','Horn Isle',430,-330,108,36,8.4,-.95,[[-20,-6,24,7]]),
 LAMP=isle('lamp','جزيرة القناديل','Lantern Isle',-520,-430,132,24,14.2,.7,[[6,0,34,6]]),
 FOGI=isle('fog','جزيرة التنهيدة','Sigh Isle',-620,480,115,34,21.7,2.2,[[0,10,22,5]]),
 FORT=isle('fort','قلعة الميزان','Scale Fortress',620,560,138,3,27.5,-2.3,[[0,0,96,5.5]]),
 HALF=isle('half','جزيرة النُّص','Halfway Isle',150,520,62,12,33.3,-2.7,[[0,0,16,3.4]]),
 INLAW=isle('inlaw','جزيرة الحماة','Mother-in-Law Isle',-120,-690,68,22,39.9,.4,[[4,4,18,4]]);
const ROCKS=[];
function shore(I,dir,want=.5){let r=I.r*.35;while(r<I.r*1.7){const x=I.x+sin(dir)*r,z=I.z+cos(dir)*r;if(isleH(I,x,z)<want)return{x,z,r};r+=.7}return{x:I.x,z:I.z,r:0}}
function setupIsles(){
  for(const I of ISLES)makeGrid(I);
  {const s=shore(HOME,0,1.0);const p={x:s.x,z:s.z-5,sx:0,sz:1,len:58,w:5.4,y:2.0};PIERS.push(p);HOME.pier=p;HOME.dock={x:p.x+11,z:p.z+p.len*.8}}
  for(const I of ISLES){if(I==HOME){I.land={x:PIERS[0].x,z:PIERS[0].z+PIERS[0].len-6};I.moor=HOME.dock;continue}
    const s=shore(I,I.dir,.9),m=shore(I,I.dir,-3.6);I.land={x:s.x,z:s.z};I.moor={x:m.x+sin(I.dir)*7,z:m.z+cos(I.dir)*7}}
  const r=seeded(91);let n=0;while(n<15){const x=(r()-.5)*2000,z=(r()-.5)*2000;if(ISLES.some(I=>hypot(x-I.x,z-I.z)<I.r*1.9+40)||hypot(x,z-230)<120)continue;ROCKS.push({x,z,s:3.5+r()*5.5,a:r()*6});n++}
}
function terrain(I){const n=GN,s=I.gs,p=[],c=[],ix=[],o=-I.r*1.45,K=new THREE.Color(),sand=new THREE.Color(0xecd3a0),wet=new THREE.Color(0xb79a6c),gr=new THREE.Color(I==FOGI?0x6f8a72:0x7faa55),gr2=new THREE.Color(I==FOGI?0x56705f:0x5a8c46),rk=new THREE.Color(I==FORT?0xb0a3a6:0xb39c7c),dirt=new THREE.Color(0xc9ab7c);
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=o+i*s,z=o+j*s,h=isleH(I,I.x+x,I.z+z),e=2,sx=isleH(I,I.x+x+e,I.z+z)-h,sz=isleH(I,I.x+x,I.z+z+e)-h,sl=hypot(sx,sz)/e,nn=fbm((x+I.x)/9,(z+I.z)/9);p.push(x,h,z);
    K.copy(sand).lerp(wet,1-smooth(-.3,.7,h));const g=smooth(1.9,3.1,h+nn*1.4-.5);K.lerp(cA.copy(gr).lerp(gr2,nn*1.3),g*(I==FORT?.35:1));K.lerp(rk,smooth(.5,.95,sl+nn*.2));
    for(const f of I.flats){const k=smooth(f.r*.75,f.r*.4,hypot(I.x+x-f.x,I.z+z-f.z));K.lerp(dirt,k*(I==HOME?.8:.45)*(.6+.6*nn))}c.push(K.r,K.g,K.b)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,q=[a,a+1,a+n+1,a+n+2];if(q.every(k=>p[k*3+1]<-6))continue;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,MAT.solid);m.position.set(I.x,0,I.z);m.receiveShadow=true;m.castShadow=false;return m}
function inst(geo,mat,list,shadow=true){const m=new THREE.InstancedMesh(geo,mat,list.length),M=Bag.M;let bx=new THREE.Box3();list.forEach((o,i)=>{M.compose(Bag.V.set(o.x,o.y,o.z),Bag.Q.setFromEuler(Bag.E.set(o.rx||0,o.a||0,0)),Bag.S.setScalar(o.s||1));m.setMatrixAt(i,M);bx.expandByPoint(Bag.V)});m.castShadow=shadow;m.receiveShadow=true;bx.expandByScalar(12);m.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());return m}
const WORLD={lamps:[],towers:[],folkMeshes:[]};
function house(b,gl,x,y,z,a,w,d,h,col,o={}){ // o.dome, o.awn, o.two
  const c=cos(a),s=sin(a),P=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c],bx=(w,h,d,k,dx,dy,dz)=>{const q=P(dx,dy,dz);b.box(w,h,d,k,...q,0,a,0)},gx=(w,h,dx,dy,dz)=>{const q=P(dx,dy,dz);gl.box(w,h,.06,0xffffff,...q,0,a,0)};
  bx(w,h,d,col,0,h/2-.4,0);bx(w+.3,.3,d+.3,0xf6ead0,0,h-.4,0);for(const e of[-1,1]){bx(.25,.5,d+.3,col,e*w/2,h-.05,0);bx(w+.3,.5,.25,col,0,h-.05,e*d/2)}
  bx(1.25,2.1,.12,0x2c6d73,0,.75,d/2+.03);bx(1.6,.18,.2,0xf6ead0,0,1.9,d/2+.05);
  for(const e of[-1,1]){bx(.95,1.15,.1,0xf6ead0,e*w*.31,1.55,d/2+.02);gx(.62,.82,e*w*.31,1.55,d/2+.06)}
  for(const e of[-1,1]){const q=P(e*(w/2+.03),1.6,0);gl.box(.62,.8,.06,0xffffff,...q,0,a+PI/2,0)}
  if(o.two){bx(w*.62,h*.75,d*.8,col,-w*.17,h*1.3-.3,0);bx(w*.66,.25,d*.84,0xf6ead0,-w*.17,h*1.68-.3,0);gx(.7,.9,-w*.17,h*1.32,d*.4+.05);for(let i=0;i<3;i++)bx(.06,1.3,.06,0x6b4224,w*.12+i*w*.16,h+.7,d*.3);bx(w*.4,.05,d*.5,0xef7f45,w*.29,h+1.3,d*.15)}
  if(o.dome){const q=P(0,h-.2,0);b.sph(w*.36,o.dome,...q,1,.85,1);b.sph(.16,0xe0a83a,q[0],q[1]+w*.33,q[2])}
  if(o.awn)for(let i=0;i<6;i++){const q=P(-w/2+(i+.5)*w/6,2.35,d/2+.85);b.box(w/6,.07,1.8,i%2?0xfbf0da:o.awn,...q,.32,a,0)}
}
function buildWorld(scene,progress){
  const palms={},add=o=>{scene.add(o);return o};const PG=palmGeo(),BG=bushGeo(0x5c8f4a,0x79a855),FG=bushGeo(0x4e8a56,0x6da06a,0xe0567a),RG=[rockGeo(1),rockGeo(5),rockGeo(9)],GG=grassGeo();
  for(const I of ISLES){add(terrain(I));const r=seeded(floor(I.seed*100)),pl=[],bu=[],fl=[],gr=[],rk=[[],[],[]];
    const spot=()=>{const a=r()*TAU,d=sqrt(r())*I.r*1.05;return[I.x+cos(a)*d,I.z+sin(a)*d]};
    const clear=(x,z,m)=>!I.flats.some(f=>hypot(x-f.x,z-f.z)<f.r*m)&&hypot(x-I.land.x,z-I.land.z)>9&&!(I==HOME&&abs(x-PIERS[0].x)<7&&z>60);
    const n=I.r;for(let i=0;i<n*7;i++){const[x,z]=spot(),h=isleH(I,x,z);if(h<.9)continue;if(!clear(x,z,I==FORT?.95:.62))continue;const q=r();
      if(h<7&&q<.34&&pl.length<n*.85){pl.push({x,y:h-.25,z,a:r()*6.28,s:.75+r()*.55});I.solids.push([x,z,.5])}
      else if(q<.6&&h>2.2)(r()<.35?fl:bu).push({x,y:h-.15,z,a:r()*6.28,s:.7+pow(r(),2)*1.3});
      else if(q>.92){const s=.7+r()*2.2;rk[i%3].push({x,y:h-.1,z,a:r()*6.28,s});if(s>1)I.solids.push([x,z,s])}}
    for(let i=0;i<n*5;i++){const[x,z]=spot(),h=isleH(I,x,z);if(h>2.4&&clear(x,z,I==HOME?.7:.2))gr.push({x,y:h-.05,z,a:r()*6.28,s:.7+r()*.9})}
    for(let i=0;i<14;i++){const a=r()*TAU,s=shore(I,a,-1.2),q=1.2+r()*3;if(hypot(s.x-I.land.x,s.z-I.land.z)>32&&!(I==HOME&&s.z>60&&abs(s.x)<50))rk[i%3].push({x:s.x,y:-1,z:s.z,a:r()*6.28,s:q})}
    if(I==HORN){for(const e of[-1,1])for(let k=0;k<7;k++){const x=I.x+34+e*(9-k*.2+pow(k/6,2)*7),z=I.z+20,y=isleH(I,I.x+34,I.z+20)+k*4.6-2;rk[k%3].push({x,y,z,a:k,s:6.6*(1-k*.125)})}I.solids.push([I.x+26,I.z+20,9],[I.x+42,I.z+20,9])}
    const near=new THREE.Group();near.userData.I=I;if(pl.length)add(inst(PG,MAT.leaf,pl));if(bu.length)add(inst(BG,MAT.leaf,bu));if(fl.length)add(inst(FG,MAT.leaf,fl));rk.forEach((l,i)=>l.length&&add(inst(RG[i],MAT.solid,l)));if(gr.length){const g=inst(GG,MAT.leaf,gr,false);near.add(g)}add(near);I.near=near}
  // sea rocks
  {const l=[[],[],[]];ROCKS.forEach((k,i)=>{l[i%3].push({x:k.x,y:-1.2,z:k.z,a:k.a,s:k.s});l[(i+1)%3].push({x:k.x+k.s*1.1,y:-1.6,z:k.z+k.s*.4,a:k.a+2,s:k.s*.55})});l.forEach((q,i)=>add(inst(RG[i],MAT.solid,q)))}
  // ---- harbour town
  const b=new Bag(),g=new Bag(),I=HOME,Y=2.6,p=PIERS[0];
  const cols=[0xf4e6cc,0xf0d3b4,0xe9b896,0xf7efe0,0xdfc7a0,0xcfe0d8];
  const H=[[-34,96,.25,8,6.5,4,0,{awn:0xef7f45}],[-22,97,.12,7,6,3.8,3,{two:1}],[22,97,-.12,7.5,6,4,1,{awn:0x2c8a86}],[34,93,-.35,8,6.5,3.8,2,{two:1}],[-44,80,1.0,7,6,4.2,5,{dome:0x3f9a94}],[45,76,-1.1,8,7,4,3,{}],[-42,62,1.5,7.5,6,3.8,1,{two:1}],[42,58,-1.55,7,6,4,0,{awn:0xd9586b}],[-26,44,2.4,7,6,3.9,2,{}],[24,42,-2.5,7,6,4.1,4,{dome:0xe08b3e}],[0,33,PI,9,7,4.6,3,{two:1}],[-12,28,2.9,6,5.5,3.8,1,{}],[13,28,-2.9,6,5.5,3.8,5,{}],[-55,94,.6,7,6,4,3,{two:1}],[56,90,-.7,7.5,6,4,2,{dome:0x3f9a94}],[-58,70,1.4,6.5,6,3.8,0,{}],[60,68,-1.4,7,6,4,1,{two:1}],[-52,48,1.9,7,6,3.9,4,{two:1}],[53,44,-1.9,7,6,3.9,0,{}],[-24,14,2.8,7,6,4,2,{two:1}],[23,16,-2.8,7,6,4,3,{two:1}],[0,14,3.14,7,6,4.2,1,{dome:0xe08b3e}]];
  for(const[x,z,a,w,d,h,c,o]of H){const y=isleH(I,x,z);if(z>90&&y<1.6)continue;const face=a+((z>90)?PI:0);house(b,g,x,y,z,face,w*1.12,d*1.1,h*1.12,cols[c],o);I.solids.push([x,z,max(w,d)*.58])}
  const ty=isleH(I,0,64);WORLD.tree=makeApricotTree();WORLD.tree.position.set(0,ty,64);add(WORLD.tree);I.solids.push([0,64,1.1]);b.add(new THREE.TorusGeometry(3.2,.28,6,22),0xf6ead0,0,ty+.15,64,PI/2);I.tree={x:0,z:64};
  for(const a of[.6,2.2,3.9,5.4]){b.box(2.2,.16,.6,0x9a6a3c,sin(a)*4.4,ty+.55,64+cos(a)*4.4,0,a,0);for(const e of[-1,1])b.box(.14,.5,.5,0x7a4f2c,sin(a)*4.4+cos(a)*e*.8,ty+.28,64+cos(a)*4.4-sin(a)*e*.8,0,a,0)}
  // market stalls, nets, barrels
  for(const[x,z,a,c]of[[-13,84,.3,0xef7f45],[13,84,-.3,0x2c8a86],[-18,72,1.2,0xd9586b],[18,70,-1.2,0xe0a83a]]){const y=isleH(I,x,z),C=cos(a),S=sin(a);for(const[dx,dz]of[[-1.7,-.9],[1.7,-.9],[-1.7,.9],[1.7,.9]])b.cyl(.06,.06,2.5,0x6b4224,x+dx*C+dz*S,y+1.2,z-dx*S+dz*C);b.box(3.6,.9,1.3,0x9a6a3c,x,y+.5,z,0,a,0);for(let i=0;i<6;i++){const dx=-1.75+(i+.5)*.6;b.box(.6,.06,2.6,i%2?0xfbf0da:c,x+dx*C,y+2.5,z-dx*S,.14,a,0)}for(let i=0;i<14;i++){const dx=rnd(-1.5,1.5),dz=rnd(-.4,.4);b.sph(.13,pick([0xf08a2c,0xd9402f,0xe9c542,0x5f9a48]),x+dx*C+dz*S,y+1.03,z-dx*S+dz*C)}I.solids.push([x,z,1.9])}
  // pier
  for(let i=0;i<p.len/1.05;i++){const z=p.z+i*1.05;b.box(p.w,.16,.96,i%2?0xa87a4c:0x98693f,p.x,p.y-.08,z);if(i%5==0)for(const e of[-1,1]){b.cyl(.2,.22,8,0x6b4224,p.x+e*p.w*.48,p.y-3.1,z);b.sph(.25,0xf3e3bf,p.x+e*p.w*.48,p.y+.95,z)}}
  for(const[x,z]of[[-1.9,22],[2,30],[1.9,31.4],[-2,44],[-1.7,45.3]])b.cyl(.45,.45,1,0x9a6a3c,p.x+x,p.y+.5,p.z+z,0,0,0,10);b.box(1.2,1,1.2,0xb98955,p.x+1.8,p.y+.5,p.z+14);
  for(let i=0;i<5;i++){const z=p.z+4+i*12,x=p.x+(i%2?1:-1)*2.6;b.cyl(.07,.09,3,0x3b2a1c,x,p.y+1.5,z);b.cone(.34,.3,0xef7f45,x,p.y+3.45,z);g.sph(.22,0xffffff,x,p.y+3.12,z)}
  // lighthouse on the west shore
  {const s=shore(I,-1.05,2.2),y=isleH(I,s.x,s.z)-1,x=s.x,z=s.z;const st=9;for(let i=0;i<st;i++)b.cyl(2.7-i*.15,2.85-i*.15,2.1,i%2?0xf7efe0:0xe07a45,x,y+1+i*2.1,z,0,0,0,18);b.cyl(2.1,1.9,.35,0xf6ead0,x,y+19,z,0,0,0,18);g.cyl(1.05,1.05,1.7,0xffffff,x,y+20,z,0,0,0,12);for(let i=0;i<6;i++)b.cyl(.06,.06,1.8,0x2c6d73,x+cos(i*TAU/6)*1.3,y+20,z+sin(i*TAU/6)*1.3);b.cone(1.75,1.3,0x2c8a86,x,y+21.5,z,0,0,0,18);b.sph(.2,0xe0a83a,x,y+22.3,z);I.solids.push([x,z,3]);
    const c=new THREE.CylinderGeometry(.5,9,150,14,1,true);c.translate(0,-75,0);c.rotateX(-PI/2);const m=new THREE.Mesh(c,MAT.beam);m.position.set(x,y+20,z);m.frustumCulled=false;add(m);WORLD.beam=m}
  // windmill on the hill
  {const x=-34,z=8,y=isleH(I,x,z)-.6;b.cyl(2.2,3.1,8.5,0xf4e6cc,x,y+4.2,z,0,0,0,14);b.cone(2.6,2.4,0xd9586b,x,y+9.6,z,0,0,0,14);b.box(1.1,2,.3,0x2c6d73,x,y+1.5,z+3);const w=new Bag();for(let i=0;i<4;i++){const a=i*PI/2;w.box(.16,6.5,.12,0x6b4224,sin(a)*3.2,cos(a)*3.2,0,0,0,-a);w.box(1.3,4.6,.05,i%2?0xfbf0da:0xef7f45,sin(a)*3.9+cos(a)*.7,cos(a)*3.9-sin(a)*.7,0,0,0,-a)}const m=w.mesh(MAT.two);m.position.set(x,y+8.1,z+2.9);add(m);WORLD.mill=m;I.solids.push([x,z,3.6])}
  // little moored boats
  WORLD.boats=[];for(const[x,z,a]of[[-11,20,.3],[-14,38,2.9],[-26,28,1.2]]){const s=makeShip('boat',{crew:0,sail:['mint','rose','goat'][WORLD.boats.length]});s.position.set(p.x+x,0,p.z+z);s.rotation.y=a;add(s);WORLD.boats.push(s)}
  // ---- fortress
  {const F=FORT,y=5.5,wall=0xb7a6a0,wl=0xcbbcb0,R=74;const N=20;for(let i=0;i<N;i++){const a=i/N*TAU,a2=(i+1)/N*TAU,x=F.x+cos(a)*R,z=F.z+sin(a)*R,x2=F.x+cos(a2)*R,z2=F.z+sin(a2)*R,l=hypot(x2-x,z2-z),m=[(x+x2)/2,(z+z2)/2],an=-atan2(z2-z,x2-x);b.box(l+.6,8,2.6,wall,m[0],y+2.5,m[1],0,an,0);for(let k=0;k<5;k++){const t=(k+.5)/5;b.box(l/9,1.3,2.8,wl,lerp(x,x2,t),y+7,lerp(z,z2,t),0,an,0)}}
    b.box(34,14,26,wall,F.x,y+6,F.z);b.box(35,1,27,wl,F.x,y+13,F.z);b.box(16,11,16,wl,F.x,y+18,F.z);for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]]){b.cyl(3.4,3.9,20,wl,F.x+a*17,y+9,F.z+c*13,0,0,0,12);b.cone(4.6,7,0x4b2f69,F.x+a*17,y+22.5,F.z+c*13,0,0,0,12);b.sph(.5,0xe0a83a,F.x+a*17,y+26.2,F.z+c*13);for(let i=0;i<3;i++)g.box(1,1.6,8.05,0xffffff,F.x+a*17,y+5+i*5,F.z+c*13)}
    b.sph(8.4,0xe0a83a,F.x,y+23,F.z,1,.92,1);b.cyl(.2,.3,5,0xe0a83a,F.x,y+32,F.z);for(let i=0;i<7;i++)for(const e of[-1,1])g.box(1.6,2.6,.1,0xffffff,F.x-13+i*4.3,y+7,F.z+e*13.05);
    for(const a of[F.dir-.62,F.dir,F.dir+.62]){const s=shore(F,a,2.0),x=s.x,z=s.z;const t=new THREE.Group(),q=new Bag();q.cyl(5.2,6.6,17,wall,0,5,0,0,0,0,16);q.cyl(6.2,5.4,2,wl,0,14,0,0,0,0,16);for(let i=0;i<10;i++)q.box(1.6,1.6,1.1,wl,sin(i*TAU/10)*5.7,15.7,cos(i*TAU/10)*5.7,0,i*TAU/10,0);for(let i=0;i<8;i++){const A=i*TAU/8;q.cyl(.36,.5,2.6,0x23252b,sin(A)*6,10.5,cos(A)*6,PI/2,0,-A)}q.cyl(5.5,5.5,.6,0xe8c25a,0,8,0,0,0,0,16);t.add(q.mesh());const f=makeFlag('boss');f.scale.setScalar(2);f.position.set(0,21,0);const pole=new Bag();pole.cyl(.12,.16,8,0x3b2a1c,0,17.5,0);t.add(pole.mesh(),f);t.position.set(x,0,z);t.userData={flag:f,top:15};add(t);WORLD.towers.push({x,z,mesh:t})}}
  // ---- lantern isle: four stone lanterns
  {const F=LAMP;WORLD.lamps=[];for(const A of[.2,1.75,3.35,4.9]){const R=min(58,shore(F,A,2.2).r*.72);let x=F.x+sin(A)*R,z=F.z+cos(A)*R;const y=isleH(F,x,z),q=new Bag();q.cyl(.7,.9,.5,0x9a8d7c,0,.1,0,0,0,0,8);q.cyl(.35,.45,1.5,0xb0a18c,0,1,0,0,0,0,8);q.box(1.2,.2,1.2,0x9a8d7c,0,1.8,0);for(const[a,c]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])q.box(.16,.9,.16,0xb0a18c,a,2.3,c);q.cone(1.1,.8,0x8a7c6a,0,3.1,0,0,PI/4,0,4);const m=q.mesh();m.position.set(x,y,z);add(m);const f=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),new THREE.MeshBasicMaterial({color:0x3a3a3a}));f.position.set(x,y+2.3,z);add(f);F.solids.push([x,z,1]);WORLD.lamps.push({x,y,z,f,on:false})}
    const y=isleH(F,F.x+6,F.z);for(let i=0;i<7;i++){const a=i/7*TAU;b.box(1.4,3.4+NP[i+40]*2.4,1,0x9a8d7c,F.x+6+cos(a)*13,y+1.2,F.z+sin(a)*13,0,-a+PI/2,(NP[i]-.5)*.3);F.solids.push([F.x+6+cos(a)*13,F.z+sin(a)*13,1])}}
  // rowboats and flags at landings
  for(const L of ISLES)if(L!=HOME){const y=isleH(L,L.land.x,L.land.z),x=L.land.x+cos(L.dir)*4,z=L.land.z-sin(L.dir)*4;b.cyl(.07,.1,4.5,0x6b4224,x,y+2,z);const f=makeFlag('apricot');f.position.set(x,y+4.2,z);add(f);L.flag=f}
  add(b.mesh());const gm=new THREE.Mesh(g.geo(),MAT.glow);add(gm);
  // ---- townsfolk
  const r=seeded(5),skins=[0xb67c52,0x9a6240,0xc98f63,0x7d4d30,0xd9a67c],robes=[0x2c7a7b,0xd9586b,0xf4e6cc,0xe08b3e,0x3f5f8a,0x7a9a4a,0x8a4f6d,0xc9b28a];
  const mk=(I,x,z,o,still)=>{const m=makePerson({skin:pick(skins,r),robe:pick(robes,r),h:.92+r()*.14,wide:.9+r()*.3,...o});const f={m,x,z,a:r()*6,tx:x,tz:z,wait:r()*5,still,I,v:0};m.position.set(x,walkH(x,z),z);m.rotation.y=f.a;I.near.add(m);I.folk.push(f);return f};
  for(let i=0;i<13;i++){const a=r()*TAU,d=8+r()*20,k=i%4;mk(HOME,sin(a)*d,70+cos(a)*d*.8,k==0?{hat:'scarf',long:1,hatC:pick([0xf4e6cc,0xd9a5a0,0x9fc6bd],r)}:k==1?{hat:'turban',beard:0xd9d2c5,long:1}:k==2?{hat:'straw',vest:0x6b4224}:{beard:r()<.5?0x2a1b14:0,vest:0x3f5f8a})}
  for(let i=0;i<3;i++)mk(HOME,rnd(-6,6),90+i,{h:.66,wide:.85});
  mk(HOME,p.x-1.6,p.z+p.len-10,{hat:'straw',vest:0x6b4224},1);mk(HOME,p.x+1.7,p.z+20,{hat:'turban',beard:0xece6da,long:1,robe:0xf4e6cc},1);
  for(const[x,z]of[[-13,82],[13,82],[-20,72],[20,70]])mk(HOME,x,z,{hat:pick(['turban','scarf','straw'],r),long:1},1).a=atan2(-x,-(z-90));
  mk(HALF,HALF.x+5,HALF.z+3,{hat:'straw',beard:0xece6da,robe:0x7a9a4a},1);mk(INLAW,INLAW.x+8,INLAW.z+8,{hat:'scarf',long:1,robe:0x8a4f6d},1);
}
function folkTick(dt,cx,cz,t){for(const I of ISLES){const d=hypot(cx-I.x,cz-I.z);I.near.visible=d<I.r+190;if(!I.near.visible||!I.folk.length)continue;
    for(const f of I.folk){if(!f.still){if(f.wait>0){f.wait-=dt;f.v=0;if(f.wait<=0){for(let k=0;k<8;k++){const a=rnd(TAU),r=rnd(6,28),x=sin(a)*r,z=70+cos(a)*r*.8;if(walkH(x,z)>1.4&&!I.solids.some(s=>hypot(x-s[0],z-s[1])<s[2]+1)){f.tx=x;f.tz=z;break}}}}
      else{const dx=f.tx-f.x,dz=f.tz-f.z,l=hypot(dx,dz);if(l<.6)f.wait=rnd(1,6);else{let ax=dx/l,az=dz/l;for(const s of I.solids){const ox=f.x-s[0],oz=f.z-s[1],q=hypot(ox,oz),R=s[2]+1.2;if(q<R&&q>.01){ax+=ox/q*(R-q)*1.6;az+=oz/q*(R-q)*1.6}}const m=hypot(ax,az)||1;f.v=1.5;f.x+=ax/m*f.v*dt;f.z+=az/m*f.v*dt;f.a+=wrap(atan2(ax,az)-f.a)*min(1,dt*6);if((f.stuck=(f.stuck||0)+dt)>14){f.wait=1;f.stuck=0}}}
      f.m.position.set(f.x,walkH(f.x,f.z),f.z)}
      f.m.rotation.y=f.a;animPerson(f.m,dt,f.v);if(f.still)f.m.userData.aR.rotation.x=-1.1+sin(t*2.2+f.x)*.35}
    if(I.flag)waveFlag(I.flag,t)}}
