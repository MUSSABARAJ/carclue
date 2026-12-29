// The story, in eight chapters. Every line is a pair: Arabic, English.
const WHO={najma:['نجمة','Najma'],salem:['أم سالم','Umm Salem'],goat:['مشمش','Mishmish'],cap:['موفي','Mofi'],shah:['الشهبندر','The Shahbandar'],gran:['جدّة البحر','Sea Grandma'],fisher:['أبو سنّارة','Abu Sinnara'],grandpa:['رسالة جدّك','Grandpa’s letter'],tax:['جابي الضرايب','Tax collector']};
const near=(x,z,r)=>hypot(G.me.x-x,G.me.z-z)<r;
const calm=v=>G.calm=v;
function put(kind,x,z,a,o){const s=addShip(kind,x,z,a,o);G.foes.push(s);return s}
const q=()=>G.q;
const CH=[
{n:['أول موجة','The first wave'],gold:60,steps:[
 {say:[['grandpa','يا موفي يا حفيدي! الناس بتسألني: وين الكنز؟ وأنا بقول: «بالمشمش!» يعني «ولا مرة». فبيضحكوا.','Mofi, my grandchild! People ask me: where is the treasure? I say “In the apricots!” Here, that means “never”. So they laugh.'],
   ['grandpa','السفينة إلك، والماعز كمان. لمّ أربع قطع من خريطتي، وبتعرف ليش كنت أضحك!','The ship is yours, and the goat too. Find four pieces of my map, and you will know why I laughed!'],
   ['najma','أنا نجمة. بقرا النجوم. والشهبندر بياخد مصاري على كل موجة!','I’m Najma. I read the stars. The Shahbandar takes money for every single wave!'],
   ['salem','وأنا أم سالم. بطبخ الصبح، وبرمي مشمش المسا. نفس الطنجرة!','And I’m Umm Salem. I cook in the morning and fire apricots in the evening. Same pot!'],
   ['goat','بااااع!','Baaaa!']],
  t:['لمّ البراميل الثلاثة من البحر','Collect the three barrels at sea'],hint:['حرّك إصبعك عالشمال عشان تسوق. اسحب عاليمين عشان تتفرّج','Drag on the left to steer. Drag on the right to look around'],
  on(){calm(1);q().n=0;q().c=[[34,262],[-20,330],[52,392]].map(([x,z])=>addCrate(x,z,'barrel',10,{keep:1,got:()=>q().n++}))},cnt:()=>`${q().n}/3`,at:()=>q().c.find(c=>!c.dead),ok:()=>q().n>=3},
 {say:[['salem','هاي مدافعي. بترمي مشمش! لِفّ جنب السفينة، واكبس «نار».','These are my cannons. They fire apricots! Turn the ship’s side, and tap Fire.']],
  t:['ارمي مشمش عالمركبين القدام','Splat the two old boats'],hint:['الدايرة الحمرا يعني: هلأ!','A red ring means: now!'],
  on(){q().f=[[70,470],[-10,500]].map(([x,z],i)=>put('boat',x,z,i*2,{hp:14,side:'tax',set:{still:1,guns:0,loot:12,prac:1},model:{crew:0,sail:'merchant'}}))},cnt:()=>`${q().f.filter(f=>f.hp<=0).length}/2`,at:()=>q().f.find(f=>f.hp>0),ok:()=>q().f.every(f=>f.hp<=0)}],
 end:[['najma','برافو يا موفي! صرنا قراصنة! قراصنة لطيفين.','Well done, Mofi! We’re pirates now! Nice pirates.']]},

{n:['جابي الضرايب','The tax collector'],gold:90,steps:[
 {say:[['fisher','يا ناس! الجابي بده مصاري على سمك ما صدته لسا!','Help! He wants money for fish I haven’t caught yet!'],['tax','بند ٤٧: السمك المتوقّع. ادفع!','Rule 47: expected fish. Pay up!'],['salem','متوقّع؟ أنا متوقّعة مشمشة على طربوشه.','Expected? I’m expecting an apricot on his hat.']],
  t:['أنقذ أبو سنّارة من الجابي','Save Abu Sinnara from the collector'],
  on(){calm(0);q().b=put('boat',250,395,1,{side:'folk',hp:60,set:{still:1},model:{sail:'mint'}});q().f=put('cutter',285,372,2,{hp:36,dmg:4,set:{home:[270,385],see:150,loot:40}})},at:()=>q().f,ok:()=>q().f.hp<=0||q().f.won},
 {say:[['fisher','شكراً يا موفي! جدّك كان يمرّ من هون ومعه رفش. رايح على جزيرة القرون.','Thank you, Mofi! Your grandpa used to pass by with a shovel. He was going to Horn Isle.'],['najma','رفش؟ مشمش، شمّ شمّ!','A shovel? Mishmish, sniff sniff!'],['salem','أول إشي، بنرجع عالميناء ونقوّي السفينة.','First, back to the harbour to make the ship stronger.']],
  t:['ارجع عالميناء وقوّي السفينة','Go to the harbour and make the ship stronger'],hint:['قرّب من الرصيف وخفّف','Go near the pier and slow down'],at:()=>HOME.dock,on(){q().seen=0},ok:()=>q().seen}],
 end:null},

{n:['جزيرة القرون','Horn Isle'],gold:120,steps:[
 {t:['أبحر لجزيرة القرون وانزل عالشط','Sail to Horn Isle and land'],say:[['najma','شايف الصخرتين زي قرون الماعز؟ هناك!','See the two rocks like goat horns? That’s it!']],at:()=>HORN.moor,ok:()=>G.isle==HORN},
 {say:[['goat','باع! باع!','Baa! Baa!'],['najma','الحق مشمش! لما يصيّح بسرعة، الكنز قريب.','Follow Mishmish! When he bleats fast, the treasure is near.']],
  t:['الحق الماعز واحفر عند العلامة','Follow the goat and dig at the mark'],hint:['الحرّاس بيحبّوا المغرفة؟ لأ! اكبس «مغرفة»','Do the guards like the ladle? No! Tap Ladle'],
  on(){const f=HORN.flats[0];for(const[x,z]of[[-9,5],[7,9],[-2,16]])addGuard(f.x+x,f.z+z);setDig(f.x-3,f.z-4,{got:()=>q().got=1})},at:()=>G.isle==HORN?null:HORN.moor,ok:()=>q().got,re:()=>G.isle!=HORN},
 ],end:[['najma','أول قطعة! ومعها ورقة من جدّك: «لسا بدري. اشرب شاي».','The first piece! And a note from Grandpa: “Too early. Have some tea.”'],['salem','صح. الشاي عالنار.','He’s right. The tea is on.']],piece:1},

{n:['قافلة الملح','The salt convoy'],gold:170,steps:[
 {say:[['najma','القطعة الثانية على سفينة الملح. وهي رايحة عالقلعة!','The second piece is on the salt ship. It’s going to the fortress!'],['salem','ارمي عليها مشمش، قرّب منها، واطلع عليها!','Splat it with apricots, get close, and climb aboard!']],
  t:['ارمي مشمش على سفينة الملح واطلع عليها','Splat the salt ship and climb aboard'],hint:['لما يصير الخط أصفر، قرّب واكبس «اطلع»','When its bar turns yellow, get close and tap Climb'],
  on(){const x=-330,z=130;q().f=put('merchant',x,z,1.3,{hp:EASY()?50:90,side:'trade',set:{hold:1,path:[[-200,260],[60,330],[300,420],[430,470]],pace:EASY()?.34:.72,arrive:()=>q().lost=1}});for(const[a,b]of[[-26,30],[24,-34]])q().f2=put('cutter',x+a,z+b,1.3,{dmg:5,set:{path:[[-200+a,260+b],[60+a,330+b],[300+a,420+b],[420,470]],pace:.55,see:130}})},at:()=>q().f,ok:()=>q().f.won,bad:()=>q().lost,badT:['السفينة وصلت القلعة. نجرّب مرة ثانية!','The ship reached the fortress. Let’s try again!'],cnt:()=>{const p=q().f;return T('للقلعة {0} م','To the fortress {0} m',floor(hypot(p.x-430,p.z-470)))}},
 ],end:[['cap','لقيت الخريطة! كانت ملفوفة على ساندويشة.','I found the map! It was wrapped around a sandwich.'],['salem','زعتر! صاحبها عنده ذوق.','Za’atar! Someone has good taste.']],piece:2},

{n:['ليلة القناديل','Night of lanterns'],gold:200,steps:[
 {say:[['najma','هاي الجزيرة سرّها بالليل. لازم نولّع أربع قناديل.','This island has a night secret. We must light four lanterns.']],t:['أبحر لجزيرة القناديل','Sail to Lantern Isle'],on(){TOD.hold=.93},at:()=>LAMP.moor,ok:()=>G.isle==LAMP},
 {t:['ولّع القناديل الأربعة','Light the four lanterns'],hint:['قرّب من القنديل واكبس «ولّع»','Walk up to a lantern and tap Light'],
  on(){for(const l of WORLD.lamps)setLamp(l,0);const f=LAMP.flats[0];for(const l of WORLD.lamps.slice(0,3))addGuard(l.x+3,l.z+3).see=13;G.use=()=>{const c=G.cap,l=WORLD.lamps.find(l=>!l.on&&hypot(l.x-c.x,l.z-c.z)<3.2);return l&&{k:'lamp',t:T('ولّع','Light'),f:()=>{setLamp(l,1);SND.fx('good',.6)}}}},
  cnt:()=>`${WORLD.lamps.filter(l=>l.on).length}/4`,at:()=>{if(G.isle!=LAMP)return LAMP.moor;const c=G.cap;return WORLD.lamps.filter(l=>!l.on).sort((a,b)=>hypot(a.x-c.x,a.z-c.z)-hypot(b.x-c.x,b.z-c.z))[0]},ok:()=>WORLD.lamps.every(l=>l.on),re:()=>G.isle!=LAMP},
 {say:[['goat','بااااااع!!','Baaaaaa!!'],['najma','شوف الضو! بنص الحجار!','Look at the light! In the middle of the stones!']],t:['احفر بنص الحجار','Dig in the middle of the stones'],
  on(){G.use=null;const f=LAMP.flats[0];setDig(f.x+1,f.z,{got:()=>q().got=1});G.pillar=[f.x+1,f.z]},at:()=>G.isle==LAMP?G.dig:LAMP.moor,ok:()=>q().got,re:()=>G.isle!=LAMP}],
 end:[['grandpa','«القطعة الثالثة! على فكرة: أنا ما كنت أمزح.»','“The third piece! By the way: I wasn’t joking.”'],['najma','ما كان يمزح بشو؟','Wasn’t joking about what?']],piece:3,off(){TOD.hold=null;G.pillar=null}},

{n:['جدّة البحر','The Sea Grandma'],gold:260,steps:[
 {say:[['fisher','جزيرة التنهيدة؟ هناك البحر بيعمل: آآآه…','Sigh Isle? The sea there goes: aaah…'],['salem','وأنا كمان، لما أجلي الصحون. يلا!','Me too, when I wash the dishes. Let’s go!']],t:['ادخل ضباب جزيرة التنهيدة','Enter the fog of Sigh Isle'],at:()=>({x:-470,z:330}),ok:()=>near(-470,330,75)},
 {say:[['najma','سامعين؟ البحر بيقول: آآآه…','Do you hear it? The sea says: aaah…'],['goat','…','…'],['salem','مشمش ساكت! أول مرة بحياته.','Mishmish is quiet! That’s a first.']],t:['ارمي مشمش عالأذرع البنفسجية','Splat the purple arms'],hint:['لما الذراع ترجع لورا، ابعد عنها','When an arm leans back, move away'],
  on(){calm(1);SND.fx('roar');G.shake=1;const m=G.me;G.arms=[0,1,2,3,4,5].map(i=>{const a=i/6*TAU,r=i%2?46:38;return{arm:1,x:m.x+sin(a)*r,z:m.z+cos(a)*r,ty:6,hp:EASY()?16:34,max:EASY()?16:34,up:0,t:rnd(9),ph:i*1.9,cd:3+i*1.1}})},cnt:()=>`${6-G.arms.filter(a=>!a.dead).length}/6`,at:()=>null,ok:()=>G.arms.filter(a=>!a.dead).length==0,leave:()=>hypot(G.me.x+470,G.me.z-330)>300},
 {pre(){const m=G.me,h=G.gran;let a=m.a+.75;for(let i=0;i<12&&groundH(m.x+sin(a)*34,m.z+cos(a)*34)>-4;i++)a+=.5;h.position.set(m.x+sin(a)*34,-16,m.z+cos(a)*34);h.rotation.y=a+PI;h.visible=true;G.granUp=1;G.look={o:h.position,a:a,d:29,h:9,y:6,t:999};SND.fx('roar',.6);splash(h.position.x,h.position.z,3)},
  say:[['gran','مين اللي بيدقّ بابي بالمشمش؟!','Who is knocking on my door with apricots?!'],['cap','…خالتو؟','…Auntie?'],['gran','أنا جدّة البحر! وكنت نايمة. …استنى! مش هاي ماعز الريّس غيث؟','I’m the Sea Grandma! I was asleep. …Wait! Isn’t that Captain Ghaith’s goat?'],['goat','باع.','Baa.'],['gran','جدّك كان يجيبلي مشمش، يمّي! خد قطعة الخريطة. ولا تنسى مشمشاتي!','Your grandpa brought me apricots, yum! Take this map piece. And don’t forget my apricots!']],t:['',''],ok:()=>1}],
 end:[['najma','صار معنا أربع قطع! بس الحبر ممسوح. والحبر بقلعة الشهبندر.','We have all four! But the ink is gone. The ink is in the Shahbandar’s fortress.'],['salem','طبعاً. لو كانت سهلة، كانت بالمشمش.','Of course. If it were easy, it would be in the apricots.']],piece:4,off(){calm(0);G.look=null;G.granUp=0}},

{n:['قلعة الميزان','Scale Fortress'],gold:500,steps:[
 {say:[['najma','ثلاث أبراج. ارمي مشمش وضلّك ماشي!','Three towers. Fire apricots and keep moving!']],t:['غطّي الأبراج الثلاثة بالمشمش','Cover the three towers in apricots'],hint:['قوّي السفينة بالميناء قبل ما تيجي','Make the ship stronger at the harbour first'],
  on(){G.towersOn=1;for(const t of WORLD.towers){t.max=t.hp=EASY()?35:70;coat(t,0);t.cd=rnd(1,3);t.ty=9;t.fall=0;t.mesh.rotation.z=0;t.mesh.position.y=0}},cnt:()=>`${WORLD.towers.filter(t=>t.hp<=0).length}/3`,at:()=>WORLD.towers.filter(t=>t.hp>0).sort((a,b)=>hypot(a.x-G.me.x,a.z-G.me.z)-hypot(b.x-G.me.x,b.z-G.me.z))[0],ok:()=>WORLD.towers.every(t=>t.hp<=0)},
 {ck:1,pre(){const a=FORT.dir+1.25,s=shore(FORT,a,-9);const f=q().f=put('boss',s.x+sin(a)*40,s.z+cos(a)*40,FORT.dir,{name:['الميزان','The Scale'],hp:EASY()?200:undefined,dmg:7,set:{hunt:1,noBoard:0}});G.look={o:f,a:FORT.dir+PI-.5,d:62,h:16,y:9,t:999}},
  say:[['shah','مين كبّ مشمش على أبراجي؟! هاد عليه ضريبة تنظيف!','Who put apricots all over my towers?! There’s a cleaning tax!'],['shah','سفينتي «الميزان» أكبر من سفينتك!','My ship, The Scale, is bigger than yours!'],['salem','يا سلام. جيبوا الطنجرة الكبيرة.','Lovely. Bring the big pot.']],
  t:['ارمي مشمش على «الميزان» واطلع عليها','Splat The Scale and climb aboard'],hint:['لما يصير الخط أصفر، قرّب واطلع','When its bar turns yellow, get close and climb'],on(){G.look=null;q().f.hold=1},at:()=>q().f,ok:()=>q().f.won}],
 end:[['shah','خلص! استسلمت! خد الحبر. بس لا مشمش كمان!','Enough! I give up! Take the ink. Just no more apricots!'],['najma','الخريطة رجعت! والعلامة… عند بيتنا؟!','The map is back! And the X is… at our home?!'],['shah','بيتكم؟ أنا دوّرت بكل البحر!','Your home? I looked in the whole sea!'],['najma','أكيد دوّرت بكل مكان، إلا بالمشمش.','You looked everywhere, except in the apricots.']],off(){G.towersOn=0;G.look=null},map:1},

{n:['بالمشمش','In the apricots'],gold:1000,steps:[
 {t:['ارجع لمرسى أبو الريح وانزل','Go home to Windfather Harbour and land'],hint:['من الميناء اختار «انزل عالبر»','In the harbour menu, choose Go ashore'],on(){TOD.hold=.69},at:()=>G.isle==HOME?null:HOME.dock,ok:()=>G.isle==HOME},
 {say:[['goat','بااااع! باع! بااااع!','Baaaa! Baa! Baaaa!'],['cap','مشمش! وين رايح؟ …استنى. مش معقول!','Mishmish! Where are you going? …Wait. No way!']],t:['الحق مشمش','Follow Mishmish'],on(){setDig(HOME.tree.x+2.6,HOME.tree.z+4.6,{got:()=>q().got=1})},at:()=>G.isle==HOME?null:HOME.dock,ok:()=>q().got,re:()=>G.isle!=HOME}],
 end:[['grandpa','«قلتلهم: الكنز بالمشمش. تحت شجرة المشمش! وما حدا راح يحفر.»','“I told them: the treasure is in the apricots. Under the apricot tree! And nobody went to dig.”'],['grandpa','«اسمع منيح يا موفي، حتى لما الناس تمزح.»','“Listen well, Mofi, even when people are joking.”'],['najma','لفّينا كل البحر، والكنز كان جنب البيت!','We sailed the whole sea, and the treasure was next to home!'],['salem','بس صار عنا أصحاب، وسفينة. مين بده مشمش؟','But we got friends, and a ship. Who wants apricots?']],off(){TOD.hold=null},win:1}];

function setLamp(l,on){l.on=!!on;l.f.material.color.set(on?0xffc46a:0x3a3a3a);if(on)glit(l.x,l.y+2,l.z,24)}
function startChapter(i,quiet){const c=CH[i];S.ch=i;save();G.q={ch:i,st:-1};S.top=max(S.top,i);if(i>=PART2)G.mercy=max(G.mercy||0,clamp(4-S.hull-S.guns-S.pow,0,4));G.use=null;if(!c){hud.goal();calm(0);return}
  if(quiet)nextStep();else hud.title(c.n,i,nextStep)}
function nextStep(){const Q=G.q,c=CH[Q.ch];Q.st++;const s=c.steps[Q.st];if(!s)return endChapter();Q.on=0;s.pre&&s.pre();const go=()=>{if(G.q!=Q)return;Q.on=1;s.on&&s.on();hud.goal();if(s.hint)hud.hint(T(...s.hint))},ask=()=>s.ask?hud.ask(s.ask,i=>{const r=s.ask.o[i][2];r?hud.say(r,go):go()}):go(),l=typeof s.say=='function'?s.say():s.say;l?hud.say(l,ask):ask()}
function endChapter(){const c=CH[G.q.ch],i=G.q.ch;const fin=()=>{c.off&&c.off();if(G.dig)G.dig=G.dig.done?null:G.dig;later(.1,()=>{if(G.chest)later(6,()=>G.chest.visible=false)});if(c.piece)S.pieces=max(S.pieces,c.piece);S.ch=i+1;const first=!S.cl.includes(i);if(first){S.cl.push(i);S.gold+=c.gold}G.mercy=0;save();hud.reward(c,()=>{if(c.win){S.done=max(S.done,c.win);if(c.win==2&&!S.own.includes('ghaith'))S.own.push('ghaith');save();hud.win(()=>startChapter(i+1),c.win)}else startChapter(i+1)})};G.q={ch:i,st:99,done:1};hud.goal();c.end?hud.say(c.end,fin):fin()}
function storyTick(dt){const Q=G.q;if(Q)Q.dt=dt;if(!Q||Q.done||!Q.on||G.busy||G.over)return;const c=CH[Q.ch];if(!c)return;const s=c.steps[Q.st];if(!s)return;
  s.tick&&s.tick(Q.dt||.016);if(G.busy)return;if(s.ok())return nextStep();if(s.bad&&s.bad()){hud.flash(T(...s.badT));resetChapter();return}
  if(s.leave&&s.leave()){hud.flash(T('البحر بيستنى. ارجع لما تجهز.','The sea can wait. Come back when you’re ready.'));resetChapter();return}
  // left the island in the middle of an island step: do the step again on return
  if(s.re&&s.re()){Q.on=0;Q.wait=1;const I=s.I?s.I():Q.ch==2?HORN:Q.ch==4?LAMP:HOME;G.onLand=J=>{if(J==I&&G.q==Q){G.onLand=null;if(!G.dig||G.dig.bonus)s.on();Q.on=1}};G.dig=null}}
function resetChapter(){const i=G.q.ch,c=CH[i],st=G.q.st,ck=c.steps[st]&&c.steps[st].ck;c.off&&c.off();for(const f of G.foes)if(!f.amb)dropShip(f);G.foes=G.foes.filter(f=>!f.gone);G.arms=[];G.shots=[];for(const k of G.crates)if(k.keep&&k.type!='bottle'){scene.remove(k.m);k.dead=1}calm(0);G.onLand=null;G.dig=null;if(ck){G.q={ch:i,st:st-1};G.use=null;nextStep()}else startChapter(i,1)}
function goalAt(){const Q=G.q;if(!Q)return null;const c=CH[Q.ch],s=c&&c.steps[Q.st];if(!s)return G.hunt&&G.hunt.hp>0&&!G.hunt.won?G.hunt:null;if(Q.wait&&!Q.on)return s.I?s.I().moor:[HORN,HOME,LAMP][Q.ch==2?0:Q.ch==4?2:1].moor;return Q.on&&s.at?s.at():null}

// ---- small treasures and messages in bottles, outside the story
const BONUS={half:{g:180,t:['«نص الكنز هون. النص الثاني أكلته الماعز.»','“Half the treasure is here. The goat ate the other half.”']},inlaw:{g:220,t:['«برافو! حفرت لحالك!»','“Well done! You dug all by yourself!”']}};
function bonusLand(I){const b=BONUS[I.id];if(b&&!S.digs.includes(I.id)){const f=I.flats[0];setDig(f.x-2,f.z-3,{bonus:1,got:()=>{S.digs.push(I.id);gain(b.g,G.cap.x,G.cap.z);hud.say([['grandpa',...b.t]],()=>{});G.dig=null;later(5,()=>G.chest.visible=false)}})}}
const BOT=[['البحر ما بيزعل من حدا.','The sea is never angry with anyone.'],['إذا ضعت، اسأل الماعز.','If you get lost, ask the goat.'],['اللي بيصيّح كثير، شراعه فاضي.','If you shout a lot, your sail stays empty.'],['دفعت مصاري على موجة. وراحت الموجة!','I paid for a wave. Then the wave left!'],['لا تعدّ الذهب وإنت بتسوق. أنا خبطت بصخرة!','Don’t count gold while you steer. I hit a rock!'],['ارفع الشراع، والريح بتساعدك.','Raise the sail, and the wind will help you.'],['قلتلهم وين الكنز. ضحكوا. وأنا ضحكت أكثر!','I told them where the treasure is. They laughed. I laughed more!'],['أم سالم بتقلي سمك وبترمي مشمش. مرة خربطت!','Umm Salem fries fish and fires apricots. Once she mixed them up!'],['المرساة ثقيلة. مع صاحبك بتصير خفيفة.','The anchor is heavy. With a friend, it’s light.'],['خلّصت القنينة؟ رجّعها فاضية، لو سمحت.','Finished with the bottle? Return it empty, please.']];
const BOTP=[[210,250],[-190,300],[300,90],[-330,-120],[250,-520],[-300,-620],[-760,-150],[700,150],[-430,720],[380,780]];
function dropBottles(){BOTP.forEach(([x,z],i)=>{if(!S.bottles.includes(i))addCrate(x,z,'bottle',25,{keep:1,id:i})})}

// ---- wave challenge and bounties
function startWaves(){G.wv={n:0,sc:0,on:1};calm(1);for(const f of G.foes)dropShip(f);G.foes=[];nextWave()}
function nextWave(){const w=G.wv;w.n++;G.hard=max(.55,1-w.n*.04);const m=G.me,k=min(6,1+floor(w.n*.75)),L=[];for(let i=0;i<k;i++)L.push(w.n%5==0&&i==0?'boss':rnd()<min(.7,(w.n-1)*.13)?'brig':'cutter');later(1.2,()=>{if(G.wv!==w)return;L.forEach((t,i)=>{let x,z,n=0;do{const a=rnd(TAU),r=rnd(190,270);x=m.x+sin(a)*r;z=m.z+cos(a)*r}while(n++<30&&(groundH(x,z)>-7||hypot(x,z)>1080));put(t,x,z,rnd(6),{hp:t=='boss'?220+w.n*12:undefined,set:{hunt:1,wv:1}})});w.live=1});hud.pop(T('الموجة {0}','Wave {0}',w.n));hud.goal()}
function waveTick(){const w=G.wv;if(!w||!w.on||!w.live||G.over)return;if(!G.foes.some(f=>f.wv&&!f.sink&&!f.won)){w.live=0;w.sc+=w.n*100;const g=20+w.n*12;gain(g);heal(18);nextWave()}}
function endWaves(){const w=G.wv;if(!w)return;G.wv=null;G.hard=1;for(const f of G.foes)if(f.wv)dropShip(f);G.foes=G.foes.filter(f=>!f.gone);if(w.sc>S.best){S.best=w.sc;save()}startChapter(S.ch,1);return w}
const BNAME=[['أبو شوال','Sack-Beard'],['زعيم الزعل','The Grumbler'],['الكابتن مخدّة','Captain Pillow'],['الكابتن فستق','Captain Pistachio'],['العمّ صدأ','Uncle Rust'],['بنت الريح','Wind Daughter']];
function bounty(){const n=BNAME[S.sunk%BNAME.length],m=G.me;let x,z,k=0;do{const a=rnd(TAU),r=rnd(300,520);x=sin(a)*r;z=cos(a)*r}while(k++<40&&(groundH(x,z)>-8||z<150&&abs(x)<240));const f=put('brig',x,z,rnd(6),{hp:110+S.sunk*3,name:n,loot:170+S.sunk*4,model:{sail:'rose',flag:'rose'},set:{see:170,home:[x,z],bnt:1}});G.hunt=f;return n}
