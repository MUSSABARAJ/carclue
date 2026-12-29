// All sound is made in the browser: sea, wind, cannons, and a small oud band in the hijaz scale.
const SND={ctx:null,on:true,battle:0};
{const A=SND;let master,musicG,fxG,seaG,windG,windF,noiseB,plucks={},step=0,next=0;
const hz=n=>220*pow(2,n/12);
A.start=()=>{if(A.ctx){A.ctx.resume&&A.ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const c=A.ctx=new C();
  master=c.createGain();master.gain.value=A.on?.9:0;const cp=c.createDynamicsCompressor();master.connect(cp);cp.connect(c.destination);musicG=c.createGain();musicG.gain.value=.34;musicG.connect(master);fxG=c.createGain();fxG.gain.value=.8;fxG.connect(master);
  const n=c.sampleRate*3;noiseB=c.createBuffer(1,n,c.sampleRate);const d=noiseB.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.96+w*.04;d[i]=w*.4+l*3}
  const loop=(f,q,type,g)=>{const s=c.createBufferSource();s.buffer=noiseB;s.loop=true;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const a=c.createGain();a.gain.value=g;s.connect(b);b.connect(a);a.connect(master);s.start(0,Math.random()*2);return[a,b]};
  [seaG]=loop(420,.4,'lowpass',.12);[windG,windF]=loop(900,1.4,'bandpass',.02);
  // plucked strings, computed once per note
  for(const k of[-17,-12,-10,-7,-5,-4,-1,0,1,4,5,7,8,11,12,13,16,17]){const f=hz(k),N=floor(c.sampleRate/f),L=floor(c.sampleRate*1.7),b=c.createBuffer(1,L,c.sampleRate),o=b.getChannelData(0),q=new Float32Array(N);for(let i=0;i<N;i++)q[i]=(Math.random()*2-1)*(i<N*.55?1:.35);let p=0,z=0;for(let i=0;i<L;i++){const v=q[p],m=q[(p+1)%N];q[p]=(v*.52+m*.48)*.9965;p=(p+1)%N;z+=(v-z)*.42;o[i]=z*1.5*min(1,(L-i)/4000)}plucks[k]=b}
  next=c.currentTime+.3}catch(e){A.ctx=null}};
const pl=(k,t,g,r=1)=>{const c=A.ctx;if(!plucks[k])return;const s=c.createBufferSource(),a=c.createGain();s.buffer=plucks[k];s.playbackRate.value=r;a.gain.value=g;s.connect(a);a.connect(musicG);s.start(t)};
const drum=(t,hi,g)=>{const c=A.ctx,o=c.createOscillator(),a=c.createGain();o.frequency.setValueAtTime(hi?420:150,t);o.frequency.exponentialRampToValueAtTime(hi?250:58,t+.12);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+(hi?.09:.3));o.connect(a);a.connect(musicG);o.start(t);o.stop(t+.35);if(hi)burst(t,.05,3800,g*.4,musicG,'highpass')};
const burst=(t,len,f,g,to=fxG,type='lowpass',f2)=>{const c=A.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();s.buffer=noiseB;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(b);b.connect(a);a.connect(to);s.start(t,Math.random()*2);s.stop(t+len+.05)};
const tone=(f,f2,len,g,type='sine',d=0)=>{const c=A.ctx,t=c.currentTime+d,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(20,f2),t+len);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(a);a.connect(fxG);o.start(t);o.stop(t+len+.05)};
// two eight-bar tunes of our own; . is a rest
const CALM='0 . 1 4 5 . 4 1 0 . . -5 -4 . -1 0|5 . 7 8 7 . 5 4 1 . 4 . 0 . . .|0 . 1 4 5 . 7 8 7 . 5 . 4 5 4 1|0 . -1 0 1 . 0 -1 -5 . . . -5 . . .|12 . 11 8 7 . 8 7 5 . 4 . 5 . . .|7 . 5 4 1 . 4 5 4 . 1 . 0 . . .|0 1 4 5 7 . 5 . 8 . 7 5 4 . 1 .|0 . -5 . -4 . -1 . 0 . . . . . . .'.split('|').map(b=>b.split(' '));
const FIGHT='0 0 1 0 4 1 0 . 0 0 1 4 5 4 1 .|5 5 7 5 8 7 5 . 4 5 4 1 0 . 0 .|12 . 11 12 8 . 7 8 5 . 4 5 1 . 0 .|7 8 7 5 4 5 4 1 0 1 0 -1 0 . 0 .'.split('|').map(b=>b.split(' '));
A.tick=(sp,wet)=>{const c=A.ctx;if(!c)return;const now=c.currentTime;if(c.state!='running')return;if(seaG){const T=now;seaG.gain.setTargetAtTime(.075+.05*wet+.03*sin(T*.45)+sp*.0035,T,.4);windG.gain.setTargetAtTime(.012+sp*.0016+.007*sin(T*.31),T,.6);windF.frequency.setTargetAtTime(700+250*sin(T*.23)+sp*16,T,.8)}
  if(next<now-.5)next=now+.1;while(next<now+.25){const f=A.battle>.5,P=f?FIGHT:CALM,bar=P[floor(step/16)%P.length],i=step%16,n=bar[i],d=f?.128:.2;
    if(n!='.'){const k=+n;pl(k,next,i%4?.42:.55);if(!f&&i%8==0)pl(k-12,next+.012,.34)}
    if(i%8==0)pl([0,0,5,-5][floor(step/16)%4]-12<-17?-12:[0,0,5,-5][floor(step/16)%4]-12,next,.4);
    if(f){if('1..1..1.1..1....'[i]=='1')drum(next,0,.8);if('..1.11...11.1.11'[i]=='1')drum(next,1,.32)}else{if(i==0||i==10)drum(next,0,.4);if(i==4||i==7||i==12)drum(next,1,.13)}
    next+=d*(i%2?.94:1.06);step++}};
A.duck=v=>{if(musicG)musicG.gain.setTargetAtTime(v?.1:.34,A.ctx.currentTime,.12)};
A.mute=v=>{A.on=!v;if(master)master.gain.setTargetAtTime(v?0:.9,A.ctx.currentTime,.05)};
A.fx=(k,g=1)=>{const c=A.ctx;if(!c||!A.on||g<.02)return;const t=c.currentTime;try{
  if(k=='gun'){burst(t,.22,1500,.6*g,fxG,'lowpass',160);tone(190,75,.24,.6*g);tone(420,160,.12,.2*g,'triangle')}
  else if(k=='hit'){burst(t,.2,900,.6*g,fxG,'bandpass',260);tone(330,120,.14,.3*g,'triangle')}
  else if(k=='splash')burst(t,.5,1300,.34*g,fxG,'bandpass',420);
  else if(k=='boom'){burst(t,.6,1200,.7*g,fxG,'lowpass',90);tone(150,50,.4,.6*g);tone(520,900,.3,.1*g,'triangle',.18)}
  else if(k=='coin'){[0,.07,.14].forEach((d,i)=>tone(1180*pow(1.19,i),1180*pow(1.19,i),.2,.14*g,'triangle',d))}
  else if(k=='good'){[0,4,7,12].forEach((n,i)=>tone(hz(n+12),hz(n+12),.42,.16*g,'triangle',i*.1))}
  else if(k=='bad'){[5,1,0].forEach((n,i)=>tone(hz(n),hz(n)*.98,.42,.18*g,'triangle',i*.17))}
  else if(k=='tap')tone(620,420,.06,.12*g,'triangle');
  else if(k=='sword')burst(t,.2,700,.35*g,fxG,'bandpass',1500);
  else if(k=='clang'){tone(560,390,.13,.4*g,'triangle');tone(840,600,.09,.16*g)}
  else if(k=='dig'){burst(t,.2,800,.6*g,fxG,'bandpass',260)}
  else if(k=='baa'){const o=c.createOscillator(),a=c.createGain(),l=c.createOscillator(),lg=c.createGain(),b=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(430,t);o.frequency.linearRampToValueAtTime(360,t+.55);l.frequency.value=17;lg.gain.value=55;l.connect(lg);lg.connect(o.frequency);b.type='bandpass';b.frequency.value=1100;b.Q.value=1.1;a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.24*g,t+.05);a.gain.setValueAtTime(.24*g,t+.38);a.gain.exponentialRampToValueAtTime(.001,t+.62);o.connect(b);b.connect(a);a.connect(fxG);o.start(t);l.start(t);o.stop(t+.65);l.stop(t+.65)}
  else if(k=='honk'){tone(520,380,.16,.16*g,'sawtooth');tone(560,400,.2,.16*g,'sawtooth',.19)}
  else if(k=='gull'){tone(1500,980,.22,.09*g,'sawtooth');tone(1650,1000,.26,.09*g,'sawtooth',.26)}
  else if(k=='pop'){burst(t,.35,2400,.8*g,fxG,'lowpass',200);for(let i=0;i<7;i++)burst(t+.15+Math.random()*.7,.05,5200,.16*g,fxG,'highpass')}
  else if(k=='whoosh')burst(t,.7,500,.4*g,fxG,'bandpass',1700);
  else if(k=='roar'){tone(260,150,1.1,.26*g);tone(175,240,.9,.2*g,'sine',.9);burst(t,1.6,420,.2*g,fxG,'lowpass',120)}
}catch(e){}};}
