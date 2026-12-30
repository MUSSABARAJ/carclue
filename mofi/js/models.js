// Everything you see is built here from code: ships, people, the goat, trees, houses, the sea grandma's arms.
const WIND={value:0};
function paintMat(o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0,...o});
  m.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.uniforms.uNoise=U.uNoise;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;uniform float uT;'+(o.userData?.sway?'attribute float sway;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;'+(o.userData?.sway?`
#ifdef USE_INSTANCING
 vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);
#else
 vec4 ip=vec4(0.);
#endif
 float sw=sway*sway;transformed.x+=(sin(uT*1.1+ip.x*.2+ip.z*.1)*.35+sin(uT*2.7+position.y*.7+ip.x)*.09)*sw;transformed.z+=cos(uT*.9+ip.z*.2)*.22*sw;`:''));
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;uniform sampler2D uNoise;').replace('#include <color_fragment>',`#include <color_fragment>
 {float g=texture2D(uNoise,vOb.xz*.21+vOb.y*vec2(.13,.17)).r*.6+texture2D(uNoise,vec2(vOb.y*.9,(vOb.x+vOb.z)*.17)).g*.4;diffuseColor.rgb*=.76+.5*g;}`)};
  m.customProgramCacheKey=()=>'p'+(o.userData?.sway?1:0);return m}
const MAT={};
function makeMats(){
  MAT.solid=paintMat();MAT.two=paintMat({side:THREE.DoubleSide});MAT.leaf=paintMat({side:THREE.DoubleSide,userData:{sway:1},roughness:.7});
  MAT.metal=new THREE.MeshStandardMaterial({color:0xe0a83a,metalness:.55,roughness:.32,emissive:0x5a3500,emissiveIntensity:.6});
  MAT.glow=new THREE.MeshBasicMaterial({color:0xffc46a});MAT.rope=new THREE.LineBasicMaterial({color:0x3b2a1c});
  MAT.ball=new THREE.MeshStandardMaterial({color:0x1b1c20,roughness:.45,metalness:.5});
  MAT.beam=new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
}
// geometry bag: many coloured parts baked into one mesh
class Bag{constructor(){this.p=[];this.n=[];this.c=[];this.s=null}
  add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const M=Bag.M.compose(Bag.V.set(x,y,z),Bag.Q.setFromEuler(Bag.E.set(rx,ry,rz)),Bag.S.set(sx,sy,sz));return this.addM(g,col,M)}
  addM(g,col,M){if(g.index)g=g.toNonIndexed();const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,W=g.attributes.sway,nm=Bag.N.getNormalMatrix(M),v=Bag.V2,k=Bag.C.set(col??0xffffff);
    const flip=M.determinant()<0;for(let i=0;i<P.count;i++){const j=flip?i-i%3+[0,2,1][i%3]:i;v.fromBufferAttribute(P,j).applyMatrix4(M);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);if(C)this.c.push(C.getX(j)*k.r,C.getY(j)*k.g,C.getZ(j)*k.b);else this.c.push(k.r,k.g,k.b);if(this.s)this.s.push(W?W.getX(j):0)}return this}
  box(w,h,d,c,x,y,z,rx,ry,rz){return this.add(GEO.box,c,x,y,z,rx,ry,rz,w,h,d)}
  cyl(r1,r2,h,c,x,y,z,rx,ry,rz,n=8){return this.add(new THREE.CylinderGeometry(r1,r2,h,n),c,x,y,z,rx,ry,rz)}
  sph(r,c,x,y,z,sx=1,sy=1,sz=1){return this.add(r>.6?GEO.sph:GEO.sphS,c,x,y,z,0,0,0,r*sx,r*sy,r*sz)}
  cone(r,h,c,x,y,z,rx,ry,rz,n=8){return this.add(new THREE.ConeGeometry(r,h,n),c,x,y,z,rx,ry,rz)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(this.s)g.setAttribute('sway',new THREE.Float32BufferAttribute(this.s,1));return g}
  mesh(m=MAT.solid,shadow=true){const o=new THREE.Mesh(this.geo(),m);o.castShadow=shadow;o.receiveShadow=true;return o}}
Bag.M=new THREE.Matrix4();Bag.V=new THREE.Vector3();Bag.V2=new THREE.Vector3();Bag.S=new THREE.Vector3();Bag.Q=new THREE.Quaternion();Bag.E=new THREE.Euler();Bag.N=new THREE.Matrix3();Bag.C=new THREE.Color();
const GEO={box:new THREE.BoxGeometry(1,1,1),sph:new THREE.SphereGeometry(1,18,12),sphS:new THREE.SphereGeometry(1,10,8)};
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

// ---- emblems on sails
const EMB={
  apricot(x,s){x.save();x.fillStyle='#f08a2c';x.beginPath();x.moveTo(0,-s*.55);x.bezierCurveTo(s*.75,-s*.85,s*.95,s*.45,s*.08,s*.8);x.bezierCurveTo(-s*.95,s*.65,-s*.95,-s*.7,0,-s*.55);x.fill();x.strokeStyle='#b9551a';x.lineWidth=s*.07;x.beginPath();x.moveTo(0,-s*.52);x.quadraticCurveTo(s*.32,s*.1,s*.06,s*.78);x.stroke();x.fillStyle='#3f7d4a';x.beginPath();x.moveTo(0,-s*.55);x.quadraticCurveTo(s*.2,-s*1.15,s*.75,-s*1.0);x.quadraticCurveTo(s*.55,-s*.55,0,-s*.55);x.fill();x.restore()},
  goat(x,s){x.save();x.fillStyle='#24343b';x.beginPath();x.moveTo(-s*.32,-s*.2);x.quadraticCurveTo(-s*.95,-s*.55,-s*.75,-s*1);x.quadraticCurveTo(-s*.45,-s*.5,-s*.08,-s*.42);x.lineTo(s*.08,-s*.42);x.quadraticCurveTo(s*.45,-s*.5,s*.75,-s*1);x.quadraticCurveTo(s*.95,-s*.55,s*.32,-s*.2);x.lineTo(s*.62,-s*.02);x.lineTo(s*.28,s*.1);x.quadraticCurveTo(s*.2,s*.6,0,s*1);x.quadraticCurveTo(-s*.2,s*.6,-s*.28,s*.1);x.lineTo(-s*.62,-s*.02);x.closePath();x.fill();x.restore()},
  star(x,s){x.fillStyle='#e0a83a';for(let i=0;i<8;i++){x.save();x.rotate(i*PI/4);x.beginPath();const l=i%2?s*.55:s;x.moveTo(0,-l);x.lineTo(s*.16,-s*.16);x.lineTo(-s*.16,-s*.16);x.fill();x.restore()}x.beginPath();x.arc(0,0,s*.24,0,TAU);x.fill()},
  scale(x,s){x.strokeStyle='#e8c25a';x.fillStyle='#e8c25a';x.lineWidth=s*.11;x.beginPath();x.moveTo(0,-s*.8);x.lineTo(0,s*.75);x.moveTo(-s*.4,s*.8);x.lineTo(s*.4,s*.8);x.moveTo(-s*.75,-s*.35);x.lineTo(s*.75,-s*.65);x.stroke();for(const[a,b]of[[-.75,-.35],[.75,-.65]]){x.lineWidth=s*.05;x.beginPath();x.moveTo(a*s,b*s);x.lineTo(a*s-s*.28,b*s+s*.55);x.moveTo(a*s,b*s);x.lineTo(a*s+s*.28,b*s+s*.55);x.stroke();x.beginPath();x.arc(a*s,b*s+s*.55,s*.32,0,PI);x.fill()}},
  drop(x,s){x.fillStyle='#fff';x.beginPath();x.moveTo(0,-s);x.bezierCurveTo(s*.9,s*.1,s*.6,s*.9,0,s*.9);x.bezierCurveTo(-s*.6,s*.9,-s*.9,s*.1,0,-s);x.fill()}};
const SAILS={apricot:['#fbf0da','#ef7f45','apricot'],night:['#1f3d52','#2c566f','star'],goat:['#f7ead0','#d9c49a','goat'],mint:['#e9f5e6','#5fae97','apricot'],rose:['#fde4dc','#d9586b','star'],
  tax:['#3a2352','#4b2f69','scale'],merchant:['#d9d2bd','#c4ba9f','drop'],boss:['#2a1535','#6b1f3a','scale']};
const sailMats={};
function sailMat(k){if(sailMats[k])return sailMats[k];const[a,b,e]=SAILS[k];
  const t=cv(512,512,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;for(let i=0;i<8;i+=2)x.fillRect((i+.5)*w/8,0,w/8,h);
    x.strokeStyle='rgba(60,40,20,.16)';x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();x.moveTo(i*w/8,0);x.lineTo(i*w/8,h);x.stroke()}for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,i*h/5);x.lineTo(w,i*h/5+6);x.stroke()}
    x.save();x.translate(w*.5,h*.52);x.fillStyle=a;x.beginPath();x.arc(0,0,w*.235,0,TAU);x.fill();EMB[e](x,w*.165);x.restore();
    const r=seeded(4);for(let i=0;i<50;i++){x.fillStyle=`rgba(${r()<.5?'90,60,30':'255,255,255'},.05)`;x.beginPath();x.ellipse(r()*w,r()*h,r()*60,r()*26,r()*3,0,TAU);x.fill()}});
  const m=new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.9});
  // light through the cloth
  m.onBeforeCompile=s=>{s.uniforms.uSun=U.uSun;s.uniforms.uSunC=U.uSunC;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSun,uSunC;').replace('#include <opaque_fragment>',`{vec3 ws=(viewMatrix*vec4(uSun,0.)).xyz;float b=max(-dot(normal,ws),0.);outgoingLight+=diffuseColor.rgb*uSunC*b*.42;}
#include <opaque_fragment>`)};
  return sailMats[k]=m}
// patch between 4 corners (three.Vector3-like arrays) with belly pushed along +axis; local belly axis scales with the wind
function sailMesh(c,belly,key,axis,n=9){
  const p=[],uv=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,q=[0,1,2].map(k=>lerp(lerp(c[0][k],c[1][k],u),lerp(c[3][k],c[2][k],u),v));const b=belly*pow(sin(PI*clamp(u*.96+.02)),.7)*pow(sin(PI*clamp(v*.9+.05)),.6);q[axis]+=b;p.push(...q);uv.push(u,1-v)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,sailMat(key));m.castShadow=true;m.receiveShadow=false;return m}

// ---- hull
function hullGeo(S){
  const N=30,M=13,{L,B}=S,P=[],C=[],idx=[],c=new THREE.Color();
  const beam=u=>B/2*(u<.45?lerp(S.stern??.7,1,smooth(0,.45,u)):pow(max(0,1-pow((u-.45)/.55,2.3)),.72)),
    top=u=>S.deck+.85+S.rise*pow(max(0,u-.45)/.55,2.1)*1.25+(S.aft??1)*pow(max(0,.32-u)/.32,1.4),keel=u=>-1.5*S.k*(1-pow(max(0,u-.72)/.28,2)*1.0-pow(max(0,.12-u)/.12,2)*.6);
  const zAt=(u,v)=>(u-.5)*L+pow(u,5)*v*v*S.rake-pow(1-u,6)*v*(S.rake*.35);
  const plank=[S.c1,S.c2];
  for(let s=-1;s<2;s+=2)for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N,v=j/M,b=beam(u)+.03,y=lerp(keel(u),top(u),v),x=b*pow(v,.46+.25*pow(u,4))*(1-.09*pow(v,5));P.push(s*x,y,zAt(u,v));
    c.set(y<.12?S.cb:v>.93?S.trim:v>.78&&v<.87?S.band:plank[(j+(i>>3))%2]);const w=y<.6&&y>=.12?.8:1;C.push(c.r*w,c.g*w,c.b*w)}
  const row=M+1;for(let s=0;s<2;s++){const o=s*(N+1)*row;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=o+i*row+j,b=a+1,d=a+row,e=d+1;s?idx.push(a,d,b,b,d,e):idx.push(a,b,d,b,e,d)}}
  // stern plate
  const base=P.length/3;for(let j=0;j<=M;j++)for(const s of[0,1]){const k=(s*(N+1)*row+j)*3;P.push(P[k],P[k+1],P[k+2]);c.set(j>M-3?S.band:j%2?S.c1:S.c2);C.push(c.r,c.g,c.b)}for(let j=0;j<M;j++){const a=base+j*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(idx);g.computeVertexNormals();
  return{g,beam,top,zAt,deckY:u=>top(u)-.85}}
const SHIPS={
  player:{L:19,B:5.6,deck:1.55,rise:2.3,aft:1.3,k:1,rake:2.6,c1:0x8a5630,c2:0x774626,cb:0x274a4c,band:0xef7f45,trim:0xf3e3bf,rig:'lateen',sail:'apricot',guns:2,hp:100,sp:13},
  boat:{L:9,B:2.8,deck:.7,rise:1,aft:.5,k:.6,rake:1,c1:0xb98955,c2:0xa87845,cb:0x2f6a70,band:0x3fa7a0,trim:0xf3e3bf,rig:'one',sail:'mint',guns:0,hp:40,sp:4},
  cutter:{L:14,B:4.2,deck:1.3,rise:1.5,aft:.7,k:.8,rake:1.6,c1:0x6a5468,c2:0x5b465c,cb:0x1c1b2a,band:0xe8c25a,trim:0x7d5aa0,rig:'one',sail:'tax',guns:1,hp:42,sp:10.5},
  brig:{L:23,B:6.4,deck:1.9,rise:1.9,aft:1.7,k:1.1,rake:2.2,c1:0x685063,c2:0x574256,cb:0x1c1b2a,band:0xe8c25a,trim:0x7d5aa0,rig:'square',masts:2,sail:'tax',guns:3,hp:95,sp:10.2},
  merchant:{L:23,B:7.6,deck:2.0,rise:1.6,aft:1.9,k:1.1,rake:1.6,stern:.85,c1:0x9a734a,c2:0x8a643e,cb:0x4a2f22,band:0xb5472f,trim:0xe8d9b4,rig:'square',masts:2,sail:'merchant',guns:1,hp:80,sp:7.2},
  boss:{L:36,B:9.6,deck:2.9,rise:2.6,aft:3,k:1.4,rake:3,c1:0x5e3448,c2:0x4d293d,cb:0x140f1c,band:0xe8c25a,trim:0xa5324b,rig:'square',masts:3,sail:'boss',guns:6,hp:430,sp:9}};
function makeShip(kind,o={}){
  const S={...SHIPS[kind],...o},R=new THREE.Group(),H=hullGeo(S),b=new Bag(),two=new Bag(),{L,B}=S,wood=0x6b4224,dark=0x2f2018,lines=[];
  two.addM(H.g,0xffffff,new THREE.Matrix4());
  // deck, in strips
  {const p=[],c=[],K=new THREE.Color(),N=22,W=9;for(let i=0;i<N;i++)for(let j=0;j<W;j++){const u0=.02+i/N*.95,u1=.02+(i+1)/N*.95,q=(u,w)=>[(w/W*2-1)*H.beam(u)*.965,H.deckY(u),H.zAt(u,.85)];const a=q(u0,j),d=q(u0,j+1),e=q(u1,j),f=q(u1,j+1);p.push(...a,...e,...d,...d,...e,...f);K.set(j%2?0xc09664:0xb48957).multiplyScalar(.92+.16*NP[j*7+(i>>1)*13]);for(let k=0;k<6;k++)c.push(K.r,K.g,K.b)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();two.addM(g,0xffffff,new THREE.Matrix4())}
  // rail posts and cap
  const NU=16;for(const s of[-1,1])for(let i=0;i<NU;i++){const u=.04+i/NU*.88,u2=.04+(i+1)/NU*.88,x=s*H.beam(u)*.9,y=H.top(u),z=H.zAt(u,1),x2=s*H.beam(u2)*.9,y2=H.top(u2),z2=H.zAt(u2,1),l=hypot(x2-x,y2-y,z2-z);b.box(.2,.12,l+.05,S.trim,(x+x2)/2,(y+y2)/2+.03,(z+z2)/2,-atan2(y2-y,hypot(x2-x,z2-z)),atan2(x2-x,z2-z),0)}
  // stern house
  const big=kind!='boat';let helm=[0,H.deckY(.12),H.zAt(.13,.9)];
  if(big){const hh=S.L>20?1.7:1.15,z0=H.zAt(.0,.9)+.35,zl=L*.2,y0=H.deckY(.12),w=H.beam(.1)*1.62;b.box(w,hh,zl,S.c1,0,y0+hh/2-.2,z0+zl/2);b.box(w*1.04,.16,zl*1.05,0xb48957,0,y0+hh-.15,z0+zl/2);b.box(w*1.06,.14,.16,S.band,0,y0+hh*.55,z0+zl+.02);
    for(const s of[-1,1]){b.box(.12,.75,zl,S.trim,s*w*.5,y0+hh+.2,z0+zl/2);}b.box(w,.75,.12,S.trim,0,y0+hh+.2,z0);b.box(.8,hh*.75,.1,dark,0,y0+hh*.4-.1,z0+zl+.02);helm=[0,y0+hh-.07,z0+zl*.62];
    const gl=new Bag();const nW=S.L>30?5:3;for(let i=0;i<nW;i++){const x=(i-(nW-1)/2)*w*.27;gl.box(w*.16,.62,.06,0xffffff,x,y0+hh*.42,z0-.38*(S.L/20));b.box(w*.2,.76,.05,S.band,x,y0+hh*.42,z0-.34*(S.L/20))}
    for(const s of[-1,1]){gl.sph(.2,0xffffff,s*w*.42,y0+hh+1.15,z0);b.cyl(.05,.05,.7,dark,s*w*.42,y0+hh+.75,z0);b.cone(.26,.25,S.band,s*w*.42,y0+hh+1.42,z0)}
    const gm=new THREE.Mesh(gl.geo(),MAT.glow);R.add(gm);
    // wheel
    b.cyl(.09,.14,.8,wood,0,helm[1]+.4,helm[2]+.75);const t=new THREE.TorusGeometry(.5,.06,5,14);b.add(t,wood,0,helm[1]+1.0,helm[2]+.8);for(let i=0;i<4;i++)b.box(.05,1.3,.05,wood,0,helm[1]+1.0,helm[2]+.8,0,0,i*PI/4);
  }
  // bowsprit
  {const u=.97,y=H.top(.97);b.cyl(.09,.18,L*.24,wood,0,y+L*.035,H.zAt(1,1)+L*.06,PI/2-.32,0,0,7)}
  // cargo on deck
  if(big){const r=seeded(kind.length*7);for(let i=0;i<(kind=='merchant'?11:5);i++){const z=lerp(-.12,.2,r())*L,x=(r()-.5)*B*.5,u=z/L+.5,y=H.deckY(u);r()<.5?b.box(.8,.75,.8,pick([0xc09a5e,0xa87c48],r),x,y+.38,z,0,r(),0):(b.cyl(.36,.36,.85,0x9a6a3c,x,y+.42,z,0,0,0,9),b.cyl(.385,.385,.09,dark,x,y+.62,z,0,0,0,9),b.cyl(.385,.385,.09,dark,x,y+.22,z,0,0,0,9))}}
  // guns
  const guns=[];for(let i=0;i<S.guns;i++){const u=S.guns==1?.46:lerp(.28,.66,i/(S.guns-1)),z=H.zAt(u,.9),y=H.deckY(u)+.5;for(const s of[-1,1]){const x=s*H.beam(u)*.92;b.cyl(.15,.21,1.5,0x23252b,x,y+.06,z,0,0,PI/2*(s>0?-1:1),9);b.cyl(.2,.2,.14,0x23252b,x+s*.68,y+.06,z,0,0,PI/2,9);b.box(.8,.34,.6,wood,x-s*.35,y-.24,z);two.box(.05,.62,.66,dark,x+s*.03,y+.02,z);guns.push([x+s*.9,y+.1,z,s])}}
  // masts and sails
  const sails=[],hT=L*.72+3;let flagAt;
  const shroud=(x,y,z,z2,n)=>{for(const s of[-1,1])for(let i=0;i<n;i++){const zz=z2+(i-(n-1)/2)*.7,u=clamp(zz/L+.5,.05,.95);lines.push(0,y,z,s*H.beam(u)*.93,H.top(u),zz)}};
  if(S.rig=='lateen'||S.rig=='one'){
    const M=S.rig=='one'?[[.06,1]]:[[.1,1],[-.24,.72]];
    for(const[mz,k]of M){const z=mz*L,h=(S.rig=='one'?L*.95+1:hT)*k,y0=H.deckY(mz+.5)-.3;b.cyl(.1*k+.02,.24*k,h,wood,0,y0+h/2,z,0,0,0,9);b.sph(.17,S.band,0,y0+h,z);
      const Y=h*1.12,f=[0,y0+1.25+(mz<0?1.4:0),z+L*.36*k],t=[0,y0+Y,z-L*.17*k],cl=[0,y0+1.5+(mz<0?1.6:0),z-L*.36*k];
      const dy=t[1]-f[1],dz=t[2]-f[2],l=hypot(dy,dz);const yb=new Bag();yb.cyl(.06,.1,l*1.05,wood,-.05,(f[1]+t[1])/2,(f[2]+t[2])/2-z,atan2(dz,dy),0,0,6);
      const s=sailMesh([[0,f[1],f[2]],[0,t[1],t[2]],[0,t[1]-.05,t[2]-.05],[0,cl[1],cl[2]]],L*.1*k,S.sail,0,10);
      // uv so the emblem sits in the triangle's middle
      {const P=s.geometry.attributes.position,q=s.geometry.attributes.uv,cy=(f[1]+t[1]+cl[1])/3,cz=(f[2]+t[2]+cl[2])/3,sz=L*.72*k;for(let i=0;i<P.count;i++)q.setXY(i,(P.getZ(i)-cz)/sz+.5,(P.getY(i)-cy)/sz+.48)}
      s.geometry.translate(0,0,-z);s.position.set(.25,0,z);s.add(yb.mesh());R.add(s);sails.push(s);lines.push(0,y0+h,z,0,H.top(.98),H.zAt(1,1));shroud(0,y0+h*.86,z,z-.4,3);if(k==1)flagAt=[0,y0+h+.1,z]}
  }else{
    const n=S.masts;for(let m=0;m<n;m++){const mz=n==2?[.17,-.14][m]:[.25,.0,-.24][m],k=n==2?[.92,1][m]:[.9,1,.78][m],z=mz*L,h=hT*k*(n==3?.92:1),y0=H.deckY(mz+.5)-.3;b.cyl(.13,.3,h,wood,0,y0+h/2,z,0,0,0,9);
      const rows=n==3?3:2,w0=B*1.32*k;for(let r=0;r<rows;r++){const ya=y0+h*(rows==3?[.23,.52,.76][r]:[.26,.64][r]),yb=y0+h*(rows==3?[.49,.74,.93][r]:[.6,.92][r]),wa=w0*(1-r*.17),wb=w0*(.9-r*.19);b.cyl(.07,.07,wb*1.12,wood,0,yb,z+.2,0,0,PI/2,6);
        const s=sailMesh([[-wb/2,yb,0],[wb/2,yb,0],[wa/2,ya,.1],[-wa/2,ya,.1]],B*.3,S.sail,2,7);s.position.z=z+.25;if(r!=(rows==3?1:0)){const q=s.geometry.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i),q.getY(i)*.2+.01)}R.add(s);sails.push(s)}
      if(m==(n==3?1:1)){const yy=y0+h*.78;b.cyl(.75,.5,.7,wood,0,yy,z-.1,0,0,0,10)}
      b.sph(.2,S.band,0,y0+h,z);shroud(0,y0+h*.75,z,z-.3,4);lines.push(0,y0+h,z,0,H.top(.98),H.zAt(1,1)+(m?0:L*.12));if(m==(n==3?1:1))flagAt=[0,y0+h+.1,z]}
  }
  R.add(two.mesh(MAT.two),b.mesh());
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));R.add(new THREE.LineSegments(g,MAT.rope))}
  // crew
  const crew=[];if(o.crew!==0){const n={boat:1,cutter:3,brig:5,merchant:4,boss:8,player:0}[kind];if(n){const c=new Bag(),r=seeded(9+L);for(let i=0;i<n;i++){const u=lerp(.3,.78,(i+.5)/n),x=(i%2?1:-1)*H.beam(u)*(.35+r()*.25);dummy(c,x,H.deckY(u),H.zAt(u,.85),r()*6,kind=='merchant'||kind=='boat'?pick([0xd9c49a,0x5fae97,0xc7603d],r):0x5a3f7a,r)}const m=c.mesh();R.add(m);crew.push(m)}}
  const fl=makeFlag(S.flag??S.sail);fl.position.set(...flagAt);R.add(fl);
  R.userData={S,guns,sails,helm,crew,flag:fl,L,B,H,top:flagAt[1],hs:[L*.53,B*.6]};return R}
// a still sailor for busy decks
function dummy(b,x,y,z,a,col,r){const s=sin(a),c=cos(a),sk=pick([0xa9714b,0x8a5636,0xc58a60],r),at=(g,k,dx,dy,dz,sx,sy,sz)=>b.add(g,k,x+dx*c+dz*s,y+dy,z-dx*s+dz*c,0,a,0,sx,sy,sz);
  at(GEO.box,0x3a3340,-.13,.35,0,.2,.7,.24);at(GEO.box,0x3a3340,.13,.35,0,.2,.7,.24);at(GEO.sphS,col,0,1.0,0,.33,.45,.25);at(GEO.sphS,sk,0,1.6,.02,.19,.21,.19);at(GEO.sphS,pick([0xf3e3bf,0xb5472f,0x2c566f],r),0,1.7,-.02,.215,.15,.215);at(GEO.box,sk,-.36,1.0,.14,.12,.12,.5);at(GEO.box,sk,.36,1.0,.14,.12,.12,.5)}
function makeFlag(key){const g=new THREE.PlaneGeometry(2.6,1.4,9,3);g.translate(1.3,-.7,0);const[a,b,e]=SAILS[key]||SAILS.apricot,k='f'+key;
  if(!sailMats[k])sailMats[k]=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9,map:cv(256,128,(x,w,h)=>{x.fillStyle=b;x.fillRect(0,0,w,h);x.fillStyle=a;x.beginPath();x.arc(w/2,h/2,h*.4,0,TAU);x.fill();x.translate(w/2,h/2);EMB[e](x,h*.28)})});
  const m=new THREE.Mesh(g,sailMats[k]);m.userData.o=g.attributes.position.array.slice();return m}
function waveFlag(f,t){const P=f.geometry.attributes.position,o=f.userData.o;for(let i=0;i<P.count;i++){const x=o[i*3];P.setZ(i,sin(x*2.6-t*7)*.17*x/1.5);P.setY(i,o[i*3+1]-x*x*.05+sin(x*2-t*5)*.04*x)}P.needsUpdate=true}

// ---- people with moving arms and legs. Units are metres, face looks along +z
function makePerson(o={}){
  const R=new THREE.Group(),b=new Bag(),sk=o.skin??0xb67c52,r=o.robe??0x2c7a7b,pan=o.pants??0xe6d6b4,h=o.h??1,W=o.wide??1;
  // torso
  if(o.long){b.cyl(.2*W,.36*W,.95,r,0,.62,0,0,0,0,12)}else{b.cyl(.21*W,.27*W,.36,r,0,.86,0,0,0,0,12)}
  b.sph(.27*W,r,0,1.2,0,1.0,1.05,.78);b.cyl(.225*W,.235*W,.13,o.sash??0xef7f45,0,.95,0,0,0,0,12);if(!o.long)b.box(.09,.34,.03,o.sash??0xef7f45,.14*W,.8,.2*W);
  if(o.vest)for(const s of[-1,1])b.sph(.275*W,o.vest,s*.075,1.19,-.02,.75,1.04,.8);
  b.cyl(.075,.09,.14,sk,0,1.45,0);b.sph(.2,sk,0,1.66,0,.93,1.08,.96);b.sph(.045,sk,0,1.64,.195,.8,1,1.1);
  for(const s of[-1,1]){b.sph(.043,0xffffff,s*.075,1.7,.158,1,1.15,.7);b.sph(.025,0x1c1310,s*.075,1.7,.19,1,1.2,.6);b.box(.085,.022,.03,o.hair??0x2a1b14,s*.077,1.765,.18,0,0,s*.16);b.sph(.04,sk,s*.19,1.66,0)}
  if(o.beard){b.sph(.17,o.beard,0,1.555,.07,.95,.72,.8);b.box(.16,.035,.05,o.beard,0,1.595,.185)}
  else b.box(.08,.017,.02,0x8a3f30,0,1.57,.18);
  const hc=o.hatC??0xf3e3bf;
  if(o.hat=='turban'){b.add(new THREE.TorusGeometry(.165,.075,7,14),hc,0,1.81,-.01,PI/2,0,0);b.sph(.17,hc,0,1.86,-.01,1,.6,1);b.sph(.045,o.sash??0xef7f45,0,1.84,.225)}
  else if(o.hat=='captain'){b.sph(.215,hc,0,1.79,-.015,1,.62,1.02);b.add(new THREE.TorusGeometry(.3,.05,6,18),hc,0,1.8,-.02,PI/2,0,0,1,.8,1.3);b.cyl(.2,.31,.16,hc,0,1.83,-.02,0,0,0,14);b.box(.44,.035,.03,0xe0a83a,0,1.875,.2);b.add(new THREE.ConeGeometry(.06,.5,5),0xef7f45,-.22,2.02,-.08,-.5,0,.5)}
  else if(o.hat=='scarf'){b.sph(.225,hc,0,1.7,-.035,1,1.08,1);b.sph(.23,hc,0,1.42,-.03,1.1,.6,1);b.sph(.185,sk,0,1.665,.035,.92,1,.96);for(const s of[-1,1]){b.sph(.043,0xffffff,s*.072,1.7,.187,1,1.15,.6);b.sph(.025,0x1c1310,s*.072,1.7,.21,1,1.2,.6);b.box(.08,.02,.03,0x2a1b14,s*.077,1.76,.2,0,0,s*.16)}b.box(.08,.017,.02,0xa1443a,0,1.575,.2);b.sph(.04,sk,0,1.64,.22)}
  else if(o.hat=='straw'){b.cyl(.36,.38,.035,hc,0,1.79,0,0,0,0,14);b.cyl(.16,.2,.17,hc,0,1.87,0,0,0,0,12)}
  else if(o.hat=='tax'){b.cyl(.19,.21,.26,0x3a2352,0,1.87,0,0,0,0,12);b.cyl(.215,.215,.06,0xe8c25a,0,1.77,0,0,0,0,12)}
  else b.sph(.212,o.hair??0x2a1b14,0,1.725,-.035,1,.85,1);
  R.add(b.mesh());
  const limb=(x,y,f)=>{const g=new THREE.Group(),q=new Bag();f(q);g.add(q.mesh());g.position.set(x,y,0);R.add(g);return g};
  const leg=s=>limb(s*.12,.8,q=>{q.cyl(.12,.1,.62,pan,0,-.3,0);q.cyl(.09,.08,.2,o.boot??0x4a2f20,0,-.66,0);q.sph(.1,o.boot??0x4a2f20,0,-.74,.06,.85,.6,1.5)});
  const arm=s=>limb(s*.29*W,1.33,q=>{q.cyl(.095,.075,.34,o.sleeve??r,0,-.15,0);q.cyl(.055,.05,.26,sk,0,-.42,0);q.sph(.07,sk,0,-.58,0);if(o.ladle&&s<0){q.cyl(.03,.035,.95,0xb98046,0,-.58,.42,PI/2,0,0);q.sph(.16,0xc98f52,0,-.54,.98,1,.62,1);q.sph(.115,0x6b4224,0,-.47,.98,1,.4,1)}if(o.pencil&&s<0){q.cyl(.07,.07,.95,0xe9c542,0,-.58,.45,PI/2,0,0,6);q.cone(.07,.18,0xf4e6cc,0,-.58,1.01,PI/2,0,0);q.cone(.028,.07,0x22150f,0,-.58,1.09,PI/2,0,0);q.cyl(.072,.072,.12,0xd9586b,0,-.58,-.08,PI/2,0,0,8)}if(o.shovel&&s<0){q.cyl(.03,.03,1.5,0x9a6a3c,0,-.6,.1,1.2,0,0);q.box(.26,.03,.34,0x8c979c,0,-.35,.86,1.2-PI/2,0,0)}});
  const L=leg(1),Rr=leg(-1),aL=arm(1),aR=arm(-1);R.scale.setScalar(h);R.userData={L,R:Rr,aL,aR,ph:rnd(9)};return R}
function animPerson(p,dt,v){const u=p.userData;u.ph+=dt*(v>.2?v*1.75:1.4);const w=clamp(v/5);const s=sin(u.ph)*w*.95;u.L.rotation.x=s;u.R.rotation.x=-s;const id=sin(u.ph)*.05*(1-w);u.aL.rotation.x=-s*.9+id;u.aL.rotation.z=.12;if(!u.sw){u.aR.rotation.x=s*.9-id;u.aR.rotation.z=-.12;u.aR.rotation.y=0}else{u.sw=max(0,u.sw-dt*3.4);const k=1-u.sw;u.aR.rotation.x=-2.6+k*2.6;u.aR.rotation.z=-.6+k*.9}p.children[0].position.y=abs(sin(u.ph))*.05*w}
function makeGoat(){const R=new THREE.Group(),b=new Bag(),w=0xf6efe0,a=0xe08b3e,d=0x6a4a30;
  b.sph(.62,w,0,.86,0,.5,.5,.86);b.sph(.3,a,.13,1.0,-.2,.7,.7,1);b.sph(.26,a,-.16,.95,.18,.6,.8,.9);b.cyl(.13,.2,.5,w,0,1.2,.46,.6,0,0);b.sph(.2,w,0,1.45,.66,.72,.8,1.25);b.sph(.11,0xe9c9b0,0,1.38,.9,.8,.7,.7);
  b.add(new THREE.TorusGeometry(.17,.035,6,10,PI*1.05),d,.08,1.62,.46,0,PI/2,.4,1);b.add(new THREE.TorusGeometry(.17,.035,6,10,PI*1.05),d,-.08,1.62,.46,0,PI/2,.4,1);
  for(const s of[-1,1]){b.sph(.1,a,s*.2,1.5,.55,1.4,.45,.6);b.sph(.036,0x1c1310,s*.115,1.5,.77)}b.cone(.07,.26,0xe9dcc4,0,1.2,.86,PI,0,0);b.cyl(.17,.17,.08,0xef7f45,0,1.22,.5,.6,0,0,10);b.sph(.06,0xe0a83a,0,1.1,.63);b.sph(.09,w,0,1.08,-.56,.7,1.3,.7);R.add(b.mesh());
  const lg=[];for(const[x,z]of[[.17,.3],[-.17,.3],[.17,-.32],[-.17,-.32]]){const g=new THREE.Group(),q=new Bag();q.cyl(.07,.045,.56,w,0,-.28,0);q.cyl(.055,.06,.1,d,0,-.58,0);g.add(q.mesh());g.position.set(x,.64,z);R.add(g);lg.push(g)}R.userData={lg,ph:0};return R}
function animGoat(g,dt,v){const u=g.userData;u.ph+=dt*(3+v*2.2);const k=clamp(v/4);u.lg.forEach((l,i)=>l.rotation.x=sin(u.ph+(i%3?PI:0))*k*.7);g.children[0].position.y=abs(sin(u.ph))*.07*k;g.children[0].rotation.x=sin(u.ph*.5)*.03*(1-k)}

// ---- plants and rocks (one geometry each, drawn many times)
function palmGeo(){const b=new Bag();b.s=[];let x=0,y=0;for(let i=0;i<9;i++){const h=.95,a=.05+i*.026;const g=new THREE.CylinderGeometry(.17-.007*i,.21-.007*i,h,7),n=g.attributes.position.count;g.setAttribute('sway',new THREE.Float32BufferAttribute(new Float32Array(n).fill(y/9),1));b.add(g,i%2?0x8a6a48:0x7a5b3c,x+sin(a)*h/2,y+h/2,0,0,0,-a);x+=sin(a)*h;y+=cos(a)*h}
  for(let i=0;i<13;i++){const A=i/13*TAU+(i%2)*.2,up=i%3==0?.5:i%3==1?.15:-.15,n=7,p=[],s=[],ix=[],L=3.6;for(let k=0;k<=n;k++){const t=k/n,yy=up*L*t*1.1-pow(t,2.1)*2.3,r=L*t*(1-.12*t),w=.42*sin(PI*pow(t*.93+.04,.7));p.push(r,yy-w*.45,w,r,yy+.05,0,r,yy-w*.45,-w);s.push(1+t*.5,1+t*.5,1+t*.5)}for(let k=0;k<n;k++){const a=k*3;ix.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('sway',new THREE.Float32BufferAttribute(s,1));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();b.add(g,[0x3f8a4a,0x55a052,0x2f7544][i%3],x,y,0,0,A,0)}
  for(let i=0;i<4;i++){const g=new THREE.SphereGeometry(.17,7,6);g.setAttribute('sway',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1));b.add(g,0x9a5b2c,x+cos(i*1.6)*.27,y-.2,sin(i*1.6)*.27)}
  return b.geo()}
function bushGeo(c1,c2,fr){const b=new Bag(),r=seeded(3);b.s=[];for(let i=0;i<6;i++){const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position;for(let k=0;k<P.count;k++){const n=.85+.3*noise(P.getX(k)*2+i*9+50,P.getY(k)*2+P.getZ(k)*2+50);P.setXYZ(k,P.getX(k)*n,P.getY(k)*n,P.getZ(k)*n)}g.computeVertexNormals();g.setAttribute('sway',new THREE.Float32BufferAttribute(new Float32Array(P.count).fill(.25),1));for(let k=0;k<P.count;k++){Bag.V.fromBufferAttribute(P,k).normalize();g.attributes.normal.setXYZ(k,Bag.V.x*.8+g.attributes.normal.getX(k)*.35,Bag.V.y*.8+.25,Bag.V.z*.8+g.attributes.normal.getZ(k)*.35)}const s=.45+r()*.35;b.add(g,i%2?c1:c2,(r()-.5)*1.3,.4+r()*.5,(r()-.5)*1.3,0,r()*6,0,s,s*.8,s);if(fr)for(let j=0;j<2;j++)b.add(new THREE.IcosahedronGeometry(.09,0),fr,(r()-.5)*1.6,.6+r()*.6,(r()-.5)*1.6)}return b.geo()}
function rockGeo(seed){const g=new THREE.IcosahedronGeometry(1,2),P=g.attributes.position,C=[],k=new THREE.Color();for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=.62+.62*fbm(x*1.3+seed+20,y*1.3+z*1.7+20);P.setXYZ(i,x*n*1.1,y*n*(y<0?.5:1),z*n)}g.computeVertexNormals();for(let i=0;i<P.count;i++){k.set(0x9a8d7c).lerp(new THREE.Color(0x6d6a64),NP[i%997]*.7);if(P.getY(i)>.45)k.lerp(new THREE.Color(0x8aa06a),.35);C.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
function grassGeo(){const b=new Bag();b.s=[];for(let i=0;i<7;i++){const a=i*.9,g=new THREE.BufferGeometry(),h=.5+.35*(i%3)/2;g.setAttribute('position',new THREE.Float32BufferAttribute([-.05,0,0,.05,0,0,.12,h,.08],3));g.setAttribute('sway',new THREE.Float32BufferAttribute([0,0,.45],1));g.computeVertexNormals();for(let k=0;k<3;k++)g.attributes.normal.setXYZ(k,0,1,0);b.add(g,i%2?0x7fa84e:0x5d8f43,cos(a)*.18,0,sin(a)*.18,0,a*2,0)}return b.geo()}
// the apricot tree: the star of the last chapter
function makeApricotTree(){const R=new THREE.Group(),b=new Bag(),l=new Bag(),r=seeded(12);l.s=[];const br=(x,y,z,dx,dy,dz,len,w,d)=>{const X=x+dx*len,Y=y+dy*len,Z=z+dz*len,q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx,dy,dz).normalize());b.addM(new THREE.CylinderGeometry(w*.7,w,len*1.04,8),d%2?0x6d4a34:0x5f3f2c,new THREE.Matrix4().compose(new THREE.Vector3((x+X)/2,(y+Y)/2,(z+Z)/2),q,new THREE.Vector3(1,1,1)));
    if(d==0){for(let i=0;i<3;i++){const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position;for(let k=0;k<P.count;k++){const n=.8+.4*noise(P.getX(k)*3+i*9+X*3+90,P.getY(k)*3+P.getZ(k)*3+90);P.setXYZ(k,P.getX(k)*n,P.getY(k)*n,P.getZ(k)*n)}g.computeVertexNormals();g.setAttribute('sway',new THREE.Float32BufferAttribute(new Float32Array(P.count).fill(.3),1));for(let k=0;k<P.count;k++){Bag.V.fromBufferAttribute(P,k).normalize();g.attributes.normal.setXYZ(k,Bag.V.x*.8+g.attributes.normal.getX(k)*.35,Bag.V.y*.8+.25,Bag.V.z*.8+g.attributes.normal.getZ(k)*.35)}const s=1.0+r()*.55;l.add(g,pick([0x5f9a48,0x74ad55,0x4d8640],r),X+(r()-.5)*1.4,Y+(r()-.5)*.9,Z+(r()-.5)*1.4,0,r()*6,0,s,s*.78,s);for(let j=0;j<4;j++)b.sph(.15,0xff9a2e,X+(r()-.5)*2.5,Y-.35+(r()-.5)*1.2,Z+(r()-.5)*2.5)}return}
    for(let i=0;i<(d==3?4:3);i++){const a=i/(d==3?4:3)*TAU+r()*.9,sp=.62+r()*.3;let v=new THREE.Vector3(dx*.5+cos(a)*sp,dy*.75+.15,dz*.5+sin(a)*sp).normalize();br(X,Y,Z,v.x,v.y,v.z,len*(.68+r()*.12),w*.62,d-1)}};
  br(0,-.2,0,.08,1,.04,2.6,.42,2);R.add(b.mesh(),(()=>{const m=l.mesh(MAT.leaf);return m})());return R}
function makeChest(){const R=new THREE.Group(),b=new Bag(),l=new Bag(),w=0x8a5630,g=0xe0a83a;b.box(1.3,.62,.8,w,0,.31,0);for(const x of[-.55,0,.55])b.box(.1,.66,.84,g,x,.32,0);b.box(1.34,.08,.84,g,0,.6,0);b.box(1.16,.1,.66,0xffd35e,0,.62,0);for(let i=0;i<16;i++)b.sph(.09,0xffcf4d,rnd(-.5,.5),.68+rnd(.1),rnd(-.26,.26),1.2,.6,1.2);l.add(new THREE.CylinderGeometry(.4,.4,1.3,12,1,false,0,PI),w,0,0,.4,0,0,PI/2);for(const x of[-.55,0,.55])l.add(new THREE.CylinderGeometry(.43,.43,.1,12,1,false,0,PI),g,x,0,.4,0,0,PI/2);l.box(.2,.24,.07,g,0,-.02,.83);const L=l.mesh(MAT.two);L.position.set(0,.64,-.4);R.add(b.mesh(),L);R.userData.lid=L;return R}
function makeCrate(){const b=new Bag();b.box(1.3,1.1,1.3,0xb98955,0,.3,0);for(const y of[-.2,.8])for(const s of[-1,1]){b.box(1.4,.16,.1,0x7a4f2c,0,y,s*.66);b.box(.1,.16,1.4,0x7a4f2c,s*.66,y,0)}b.box(.5,.04,.5,0xef7f45,0,.87,0);return b.geo()}
function barrelGeo(){const b=new Bag();b.cyl(.55,.55,1.3,0x9a6a3c,0,.2,0,0,0,0,12);b.cyl(.62,.62,.6,0xa8763f,0,.2,0,0,0,0,12);for(const y of[-.25,.65])b.cyl(.63,.63,.1,0x3b2a1c,0,y,0,0,0,0,12);return b.geo()}
function bottleGeo(){const b=new Bag();b.cyl(.28,.28,.8,0x5fc0a8,0,.2,0,0,0,0,10);b.sph(.28,0x5fc0a8,0,.6,0,1,.7,1);b.cyl(.1,.12,.4,0x7fd6c0,0,.9,0);b.cyl(.11,.09,.16,0xc99a5e,0,1.12,0);b.cyl(.12,.12,.5,0xfbf0da,0,.25,.22);return b.geo()}
