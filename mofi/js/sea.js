// Waves, sea surface, sky, time of day, and the height map of the islands' ground.
const TAU=Math.PI*2,{sin,cos,abs,min,max,hypot,atan2,PI,floor,sqrt,exp,pow}=Math;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const wrap=a=>{a=(a+PI)%TAU;return(a<0?a+TAU:a)-PI};
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(a,r=Math.random)=>a[floor(r()*a.length)];

// ---- value noise
const NP=new Float32Array(65536);{const r=seeded(77);for(let i=0;i<65536;i++)NP[i]=r()}
function noise(x,y){const xi=floor(x),yi=floor(y);let u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const a=(xi&255)+((yi&255)<<8),b=(xi+1&255)+((yi&255)<<8),c=(xi&255)+((yi+1&255)<<8),d=(xi+1&255)+((yi+1&255)<<8);
  return lerp(lerp(NP[a],NP[b],u),lerp(NP[c],NP[d],u),v)}
const fbm=(x,y)=>noise(x,y)*.53+noise(x*2.1+7,y*2.1+3)*.27+noise(x*4.3+1,y*4.3+9)*.13+noise(x*9,y*9)*.07;

// ---- ground: height above the sea in metres, negative under water
const ISLES=[],PIERS=[],MAPR=1300,DEEP=-14;
function rawH(I,x,z){
  const dx=x-I.x,dz=z-I.z,D=hypot(dx,dz);if(D>I.r*1.75)return DEEP;
  const d=D/I.r+(fbm(dx/I.r*2.2+I.seed,dz/I.r*2.2+I.seed*2)-.5)*.62;let h;
  if(d<1){const t=1-d;h=1.9*smooth(0,.2,t)+t*1.2+I.h*pow(smooth(.2,.95,t),1.25)*(.45+1.1*fbm(dx/26+I.seed,dz/26))}
  else h=-(d-1)*I.r*.3;
  for(const f of I.flats){const k=smooth(f.r,f.r*.62,hypot(x-f.x,z-f.z));if(k)h=lerp(h,f.h,k)}
  return max(h,DEEP)}
// the drawn ground and the ground you walk on are the same grid
const GN=96;function makeGrid(I){const n=GN,s=I.r*2.9/n,o=-I.r*1.45,h=new Float32Array((n+1)*(n+1));for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)h[j*(n+1)+i]=rawH(I,I.x+o+i*s,I.z+o+j*s);I.hg=h;I.gs=s}
function isleH(I,x,z){if(!I.hg)return rawH(I,x,z);const n=GN,X=(x-I.x+I.r*1.45)/I.gs,Z=(z-I.z+I.r*1.45)/I.gs;if(X<0||Z<0||X>=n||Z>=n)return rawH(I,x,z);const i=floor(X),j=floor(Z),u=X-i,v=Z-j,k=j*(n+1)+i,h=I.hg,b=h[k+1],c=h[k+n+1];return u+v<1?h[k]+(b-h[k])*u+(c-h[k])*v:h[k+n+2]+(c-h[k+n+2])*(1-u)+(b-h[k+n+2])*(1-v)}
function groundH(x,z){let h=DEEP;for(const I of ISLES)if(abs(x-I.x)<I.r*1.75&&abs(z-I.z)<I.r*1.75)h=max(h,isleH(I,x,z));return h}
function walkH(x,z){let h=groundH(x,z);for(const p of PIERS){const dx=x-p.x,dz=z-p.z,l=dx*p.sx+dz*p.sz,w=abs(dx*p.sz-dz*p.sx);if(l>-1&&l<p.len+.5&&w<p.w/2)h=max(h,p.y)}return h}

// ---- waves, the same sum in JS and in the shader
const WV=[[.8,.6,.40,47],[-.35,.94,.27,29],[.97,-.24,.15,16],[-.7,-.71,.075,8.6]].map(([x,z,a,l])=>{const m=hypot(x,z),k=TAU/l;return{x:x/m,z:z/m,a,l,k,w:sqrt(9.8*k)*.82}});
const SEA={amp:1,t:0};
function waveY(x,z,t=SEA.t){let y=0;for(const w of WV)y+=w.a*sin(w.k*(x*w.x+z*w.z)-w.w*t);return y*SEA.amp}
const shoreK=(x,z)=>smooth(0,7,-groundH(x,z));

// ---- shared shader pieces
const U={uT:{value:0},uAmp:{value:1},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},
  uSun:{value:new THREE.Vector3(0,1,0)},uNight:{value:0},uDeep:{value:new THREE.Color()},uShal:{value:new THREE.Color()},uFog:{value:.0011},uNoise:{value:null},uNorm:{value:null},uMap:{value:null},
  uC:{value:new THREE.Vector3()},uHull:{value:Array.from({length:7},()=>new THREE.Vector4(1e5,1e5,0,1))},uHs:{value:Array.from({length:7},()=>new THREE.Vector2(9,3))},uWarm:{value:0},uCloud:{value:.5}};
const SKYFN=`
uniform vec3 uZen,uHor,uGlow,uSunC,uSun;uniform float uNight,uT,uCloud;uniform sampler2D uNoise;
vec3 skyBase(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);
 vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.62));
 float low=pow(1.-y,5.);c=mix(c,uGlow,low*pow(max(dot(normalize(d.xz+1e-4),normalize(uSun.xz+1e-4))*.5+.5,0.),3.)*.85);
 c+=uSunC*(pow(s,9.)*.10+pow(s,90.)*.16);return c;}`;

function noiseTex(){const n=256,d=new Uint8Array(n*n*4),pn=(x,y,p,o)=>{const xi=floor(x),yi=floor(y);let u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(i,j)=>NP[((i%p+p)%p+o*37&255)+(((j%p+p)%p+o*91&255)<<8)];return lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,i=(y*n+x)*4;let a=0,b=0,s=.5,p=6;for(let o=0;o<5;o++){a+=s*pn(u*p,v*p,p,o);b+=s*pn(u*p,v*p,p,o+9);s*=.52;p*=2}
    // cell pattern for foam
    let m=9;const P=10,cx=floor(u*P),cy=floor(v*P);for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const gx=((cx+k)%P+P)%P,gy=((cy+j)%P+P)%P,px=cx+k+NP[gx+gy*256+5000],py=cy+j+NP[gx+gy*256+30000];m=min(m,hypot(u*P-px,v*P-py))}
    d[i]=clamp(a)*255;d[i+1]=clamp(b)*255;d[i+2]=clamp(m)*255;d[i+3]=255}
  return tile(d,n)}
function normTex(){const n=256,h=new Float32Array(n*n),r=seeded(5),d=new Uint8Array(n*n*4);
  for(let k=0;k<34;k++){const f=2+floor(pow(r(),1.5)*17),a=r()*TAU,fx=Math.round(cos(a)*f),fy=Math.round(sin(a)*f),p=r()*TAU,A=1/(2+hypot(fx,fy));for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]+=A*(1-2*abs(sin((fx*x+fy*y)/n*PI*1+p)))*( (fx+fy)%2?0:1)+A*.7*sin((fx*x+fy*y)/n*TAU+p)}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const g=(a,b)=>h[((b+n)%n)*n+(a+n)%n],sx=(g(x-1,y)-g(x+1,y))*3.2,sy=(g(x,y-1)-g(x,y+1))*3.2,i=(y*n+x)*4;d[i]=clamp(sx*.5+.5)*255;d[i+1]=clamp(sy*.5+.5)*255;d[i+2]=clamp(h[y*n+x]*.35+.5)*255;d[i+3]=255}
  return tile(d,n)}
function tile(d,n){const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function heightTex(){const n=1024,d=new Uint8Array(n*n*4),s=MAPR*2/n;d.fill(0);
  for(const I of ISLES){const a=I.r*1.75,x0=max(0,floor((I.x-a+MAPR)/s)),x1=min(n-1,floor((I.x+a+MAPR)/s)),z0=max(0,floor((I.z-a+MAPR)/s)),z1=min(n-1,floor((I.z+a+MAPR)/s));
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const h=isleH(I,(x+.5)*s-MAPR,(z+.5)*s-MAPR),i=(z*n+x)*4,v=clamp((h+14)/18)*255;if(v>d[i])d[i]=v}}
  const t=new THREE.DataTexture(d,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

function makeSea(){
  const R=[],S=132;for(let r=0,st=1.1;r<1900;r+=st,st*=1.052)R.push(r);
  const pos=[0,0,0],idx=[];for(let i=1;i<R.length;i++)for(let j=0;j<S;j++){const a=j/S*TAU+(i%2)*PI/S;pos.push(cos(a)*R[i],0,sin(a)*R[i])}
  const at=(i,j)=>i?1+(i-1)*S+j%S:0;for(let i=1;i<R.length;i++)for(let j=0;j<S;j++){if(i==1)idx.push(0,at(1,j+1),at(1,j));else{const o=i%2?0:1,a=at(i-1,j),b=at(i-1,j+1),c=at(i,j),d=at(i,j+1);if(o)idx.push(a,b,c,b,d,c);else idx.push(a,d,c,a,b,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const wl=WV.map(w=>`vec4(${w.x.toFixed(5)},${w.z.toFixed(5)},${w.a.toFixed(4)},${w.k.toFixed(6)})`),ww=WV.map(w=>w.w.toFixed(5)),ln=WV.map(w=>w.l.toFixed(1));
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:`
uniform float uT,uAmp;uniform vec3 uC;uniform sampler2D uMap;varying vec3 vP;varying float vH,vA;varying vec2 vO;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){vec3 p=position+vec3(uC.x,0.,uC.z);vO=p.xz;float r=length(position.xz);
 float dep=14.-texture2D(uMap,(p.xz+${MAPR}.)/${MAPR*2}.).r*18.;float k=smoothstep(0.,7.,dep)*uAmp;vA=k;float h=0.;vec2 s=vec2(0.);
 ${wl.map((w,i)=>`{vec4 w=${w};float f=1.-smoothstep(${ln[i]}*6.,${ln[i]}*16.,r);float q=w.w*dot(w.xy,vO)-${ww[i]}*uT;h+=w.z*sin(q)*f;s+=w.xy*w.z*cos(q)*.55*f;}`).join('\n')}
 p.y=h*k;p.xz-=s*k*smoothstep(0.,14.,r);vH=h*k;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 #include <logdepthbuf_vertex>
}`,fragmentShader:`
#define SEA
varying vec3 vP;varying float vH,vA;varying vec2 vO;uniform float uAmp,uFog,uWarm;uniform vec3 uDeep,uShal,uC;uniform sampler2D uMap,uNorm;uniform vec4 uHull[7];uniform vec2 uHs[7];
#include <common>
#include <logdepthbuf_pars_fragment>
${SKYFN}
void main(){
 #include <logdepthbuf_fragment>
 vec3 V=cameraPosition-vP;float D=length(V);V/=D;float dep=14.-texture2D(uMap,(vO+${MAPR}.)/${MAPR*2}.).r*18.;
 vec2 s=vec2(0.);${wl.map((w,i)=>`{vec4 w=${w};s+=w.xy*w.z*w.w*cos(w.w*dot(w.xy,vO)-${ww[i]}*uT);}`).join('')}
 s*=vA*mix(1.,.55,smoothstep(150.,900.,D));
 vec3 n1=texture2D(uNorm,vO*.083+vec2(uT*.03,uT*.02)).xyz,n2=texture2D(uNorm,vO*.0131-vec2(uT*.0061,-uT*.0043)).xyz,n3=texture2D(uNorm,vO*.27+vec2(-uT*.055,uT*.04)).xyz;
 float near=1.-smoothstep(12.,110.,D),mid=1.-smoothstep(120.,900.,D);
 vec2 dt=(n1.xy-.5)*.42*mix(.35,1.,mid)+(n2.xy-.5)*.42+(n3.xy-.5)*.34*near;s-=dt*mix(.35,1.,smoothstep(0.,4.,dep));
 vec3 N=normalize(vec3(-s.x,1.,-s.y));
 float nv=max(dot(N,V),0.02);float fr=.025+.9*pow(1.-nv,4.6);
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;R=normalize(R);vec3 sky=skyBase(R);
 float ab=1.-exp(-max(dep,0.)*.24);vec3 body=mix(uShal,uDeep,ab);
 float lit=.42+.58*max(dot(N,uSun),0.);body*=lit;
 float crest=smoothstep(-.1,1.,vH)*pow(max(dot(-V.xz,uSun.xz)*.5+.5,0.),2.);body+=uShal*crest*.34*(1.-uNight*.8);
 body+=uShal*.10*smoothstep(.4,.75,n2.z)*ab;
 vec3 col=mix(body,sky,fr);
 vec3 H=normalize(V+uSun);float sp=max(dot(N,H),0.);float gl=pow(sp,520.)*7.*near+pow(sp,150.)*1.5+pow(sp,34.)*.13;
 vec4 nz=texture2D(uNoise,vO*.021+uT*.004);float spk=smoothstep(.45,.8,n3.z*.6+nz.r*.6);
 col+=uSunC*gl*(.55+spk);
 // foam: crests, shore, hulls
 vec4 f1=texture2D(uNoise,vO*.055+vec2(uT*.012,-uT*.008)),f2=texture2D(uNoise,vO*.13-vec2(uT*.02,uT*.013));
 float cell=1.-smoothstep(.12,.5,f1.b*.62+f2.b*.38);
 float fo=smoothstep(.55,1.15,vH+f1.r*.55-.12)*smoothstep(.35,.62,f1.g)*.7*(1.-smoothstep(200.,700.,D));
 float sh=dep+sin(uT*.7+f1.r*7.)*.45;fo+=(1.-smoothstep(.05,1.5,sh))*(.55+.45*cell)+(1.-smoothstep(1.,4.2,sh+f1.g*2.2))*.42*smoothstep(.42,.6,f1.r);
 float shade=0.;
 for(int i=0;i<7;i++){vec4 h=uHull[i];vec2 q=vO-h.xy;vec2 l=vec2(q.x*h.w-q.y*h.z,q.x*h.z+q.y*h.w)/uHs[i].yx;float e=length(l);if(e<4.){fo+=(1.-smoothstep(1.,1.5,e+f1.r*.55))*(.12+.88*cell)*.8;
   vec2 q2=q+normalize(uSun.xz+1e-4)*2.6*uHs[i].y*.8;vec2 l2=vec2(q2.x*h.w-q2.y*h.z,q2.x*h.z+q2.y*h.w)/uHs[i].yx;shade=max(shade,1.-smoothstep(.8,1.7,length(l2)));col=mix(col,vec3(.13,.06,.035)*(uHor+.15),(1.-smoothstep(1.0,1.5,e+(n3.x-.5)*.6))*.38);}}
 col*=1.-shade*.42;
 fo=clamp(fo,0.,1.)*mix(1.,.6+.6*n1.z,.8);vec3 fc=(uSunC*.55*max(uSun.y+.15,0.)+uHor*.62)*1.15;col=mix(col,fc,clamp(fo,0.,.93));
 vec3 fd=normalize(vec3(-V.x,0.02,-V.z));float fg=1.-exp(-pow(D*uFog,2.));col=mix(col,skyBase(fd),fg);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;return o}

function makeSky(){
  const g=new THREE.SphereGeometry(1700,32,20),m=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,depthTest:false,vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
  fragmentShader:`varying vec3 vD;
#include <common>
${SKYFN}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float s=dot(d,uSun);
 if(uNight>.02){vec3 a=abs(d);vec2 q=a.y>.55?d.xz/d.y:(a.x>a.z?d.yz/d.x*vec2(1.,1.):d.xy/d.z);q*=46.;vec2 i=floor(q);float r=h2(i+floor(d.x*2.)*7.);vec2 f=fract(q)-.5-(vec2(h2(i+3.),h2(i+9.))-.5)*.7;
  float st=step(.86,r)*smoothstep(.11,.0,length(f))*(.5+.5*sin(uT*2.+r*90.))*smoothstep(0.,.2,d.y);c+=vec3(.9,.95,1.)*st*uNight*1.3;}
 c+=uSunC*(smoothstep(.99955,.9998,s)*mix(9.,2.4,uNight)+smoothstep(.9965,.9999,s)*.35);
 if(d.y>.005){vec2 p=d.xz/(d.y+.11);vec2 w=vec2(uT*.0021,uT*.0011);float a=texture2D(uNoise,p*.055+w).r,b=texture2D(uNoise,p*.17+w*2.1).g,e=texture2D(uNoise,p*.52+w*3.).r;
  float n=a*.62+b*.27+e*.11;float k=smoothstep(uCloud,uCloud+.17,n)*smoothstep(.0,.16,d.y);
  float a2=texture2D(uNoise,(p+uSun.xz*.9)*.055+w).r*.62+texture2D(uNoise,(p+uSun.xz*.5)*.17+w*2.1).g*.27+.055;float li=clamp(.55+(n-a2)*3.4,0.,1.);
  vec3 dark=mix(uZen,uHor,.55)*.86,lite=uHor*.55+uSunC*.42;vec3 cl=mix(dark,lite,li);cl+=uSunC*pow(max(s,0.),14.)*.5*(1.-k*.6);c=mix(c,cl,k*.9);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-10;return o}

// ---- time of day: 0 midnight, .5 noon
const DAY=[//t, zenith, horizon, glow, sun colour, sun power, sky light, deep, shallow
 [0,0x0b1a3c,0x27426b,0x3b5b86,0x9fc0ff,1.15,.95,0x072a4a,0x23788a],
 [.2,0x12244a,0x4a5480,0xd0745a,0xa8bcff,1.0,.85,0x07253f,0x246f7d],
 [.27,0x3a6ea8,0xf2b48c,0xff9a4d,0xffc08a,2.0,.8,0x0b4660,0x3fb0a8],
 [.36,0x2f7fca,0xbfe3ee,0xffe2b0,0xffe9c4,3.0,1.0,0x07597c,0x4fd0c0],
 [.55,0x2174c9,0xb5e0f0,0xe8f4ee,0xfff4de,3.2,1.05,0x066188,0x57d8c6],
 [.68,0x2d6fb8,0xf3d3a2,0xffb255,0xffd08a,2.9,.92,0x0a5673,0x56c4ad],
 [.76,0x34508f,0xf79a63,0xff7a35,0xff9a55,2.2,.75,0x123f5c,0x4fa294],
 [.82,0x1f2f63,0x8a5a7c,0xe2603f,0xd08a90,1.1,.8,0x0b2a48,0x2b7a85],
 [.88,0x0e1d44,0x2f4872,0x46608c,0x9fc0ff,1.15,.95,0x072a4a,0x23788a],
 [1,0x0b1a3c,0x27426b,0x3b5b86,0x9fc0ff,1.15,.95,0x072a4a,0x23788a]];
const TOD={t:.7,speed:1/600,hold:null,fogK:1,storm:0,night:0};const cA=new THREE.Color(),cB=new THREE.Color();
function applyDay(sun,hemi,scene){
  const t=TOD.t;let i=0;while(i<DAY.length-2&&DAY[i+1][0]<t)i++;const A=DAY[i],B=DAY[i+1],k=smooth(A[0],B[0],t),mx=(n,o)=>o.copy(cA.setHex(A[n])).lerp(cB.setHex(B[n]),k);
  mx(1,U.uZen.value);mx(2,U.uHor.value);mx(3,U.uGlow.value);mx(4,U.uSunC.value);mx(7,U.uDeep.value);mx(8,U.uShal.value);
  const F=TOD.fogA||0;if(F){cA.setRGB(.55,.63,.64).multiplyScalar(1-TOD.night*.7);U.uZen.value.lerp(cA,F*.8);U.uHor.value.lerp(cA,F*.9);U.uGlow.value.lerp(cA,F*.9);U.uDeep.value.lerp(cA,F*.25)}
  const pw=lerp(A[5],B[5],k)*(1-F*.55);hemi.intensity=lerp(A[6],B[6],k)*3.0;
  const night=t<.23?1-smooth(.2,.27,t):t>.78?smooth(.78,.86,t):0;TOD.night=night;U.uNight.value=night;
  let el,az;if(night>.5){el=.75;az=2.2}else{const u=(t-.23)/.58;el=sin(clamp(u,.03,.97)*PI)*1.12;az=lerp(-1.25,1.9,u)}
  el=max(el,.1);U.uSun.value.set(sin(az)*cos(el),sin(el),cos(az)*cos(el)).normalize();
  sun.color.copy(U.uSunC.value);sun.intensity=pw*(night>.5?1.1:1);hemi.color.copy(U.uZen.value).lerp(U.uHor.value,.55);hemi.groundColor.copy(U.uDeep.value).lerp(U.uHor.value,.45);
  U.uSunC.value.multiplyScalar(night>.5?.5:clamp(pw/2.6,.3,1.15));
  scene.fog.color.copy(U.uHor.value).lerp(U.uGlow.value,.25);scene.fog.density=U.uFog.value=lerp(.00105,.0085,F);U.uCloud.value=lerp(.5,.3,F)}
