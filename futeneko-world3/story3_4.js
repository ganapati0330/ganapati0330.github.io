'use strict';
/* =====================================================================
   だい3しょう だい4わ「けいさんどおりの うそ」
   story3_3.js の あとに 読みこむ。きかいの ていこく・汽車の やね・
   はぐるまの むき・くろがね ゴーレム・ダブル ねこスラッシュ・むらの えき。
   ===================================================================== */
const W3_4=1;
/* サンダーと トルネードの 名前の きろくに 説明文が まじって、まほうが でなかったのを なおす */
for(const s of SPELLS){const m=/(thunder|wind)$/.exec(s.id);if(m&&s.id!==m[1]){s.id=m[1];if(!/こうかばつぐん/.test(s.d))s.d+=m[1]==='thunder'?'。みずの まものと きかいに こうかばつぐん':'。くさの まものに こうかばつぐん';}}
Object.assign(W3SH,{piko:W3IMG+'piko_sheet.webp'+W3V,bolt:W3IMG+'bolt_sheet.webp'+W3V,gia:W3IMG+'gia_sheet.webp'+W3V,koba:W3IMG+'koba_sheet.webp'+W3V});
const n4Do=k=>!!W3F()['n4'+k];

/* ---------- 地図 ---------- */
const S4P={x:262,y:-212,w:32,h:22},S4C={x:205,y:-262,w:56,h:40},S4T={x:322,y:-300,w:42,h:4},S4TA={x:300,y:-316,w:86,h:36},S4F={x:140,y:-388,w:34,h:52};
const N4={pier:[296,-201],kuro0:[285,-200],train:[270,-200],roof:[343,-298],king:[232,-247],school:[214,-226],hei:[212,-245],fdoor:[212,-248],in0:[157,-341],p1:[152,-345],p2:[152,-363],boss:[157,-378],stn:[247,-227]};
const N4GEAR=[{k:'R',n:'あか',x:146,y:-378,c:'#e0503a',p:'e_gearR'},{k:'Y',n:'きいろ',x:157,y:-382,c:'#f0b82a',p:'e_gearY'},{k:'B',n:'あお',x:168,y:-378,c:'#3a86e0',p:'e_gearB'}];
const N4BELT=[{y:-355,h:2,v:78},{y:-358,h:2,v:-88},{y:-361,h:2,v:96}],N4VENT=[[148,-353],[164,-353],[153,-356],[166,-359],[149,-362]];
const N4B=[
 {p:'e_fac',x:272,y:-206,w:250,s:[3,3]},{p:'e_crane',x:289,y:-204,w:190,s:[1,1]},{p:'e_stn',x:268,y:-199,w:200,s:[2,2],d:-3},{p:'e_houseA',x:281,y:-207,w:150,s:[2,2]},{p:'e_houseB',x:282,y:-193,w:150,s:[2,2]},{p:'e_coal',x:277,y:-196,w:56,s:[0,0]},
 {p:'e_pal',x:232,y:-250,w:300,s:[4,4]},{p:'e_fac',x:212,y:-250,w:290,s:[4,4]},{p:'e_fac',x:251,y:-249,w:250,s:[3,3]},{p:'e_sch',x:214,y:-228,w:180,s:[2,2]},{p:'e_houseA',x:225,y:-236,w:150,s:[2,2]},{p:'e_houseB',x:240,y:-237,w:150,s:[2,2]},{p:'e_houseA',x:253,y:-237,w:150,s:[2,2]},{p:'e_houseB',x:241,y:-229,w:150,s:[2,2]},{p:'e_stn',x:248,y:-226,w:200,s:[2,2]},
 {p:'e_lamp',x:227,y:-243,w:30,s:[0,0]},{p:'e_lamp',x:238,y:-243,w:30,s:[0,0]},{p:'e_lamp',x:220,y:-231,w:30,s:[0,0]},{p:'e_sig',x:256,y:-225,w:40,s:[0,0]},{p:'e_coal',x:257,y:-246,w:56,s:[0,0]},{p:'e_pipe',x:205,y:-252,w:60,s:[0,0]}];
const N4M=[[222,-244],[244,-244],[233,-228]];
const N4MS=[{x:-50,y:-48,n:'むらの にし',d:'🌾 ひろい のはらが みわたせる'},{x:-32,y:-68,n:'むらの きた',d:'❄️ ゆきの くにへ いちばん ちかい'},{x:-31,y:-34,n:'むらの みなみ',d:'🌲 もりの ちかくで しずか'}];
{const _g=genMap;genMap=function(){_g();
  const set=(x,y,t,o)=>{if(!inMap(x,y))return;const i=idx(x,y);if(t!=null)tiles[i]=t;objs[i]=o||0;deco[i]=0;},P=(x0,y0,w,h,t)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)set(x,y,t);};
  P(S4P.x,S4P.y,S4P.w-2,S4P.h,T.STONE);P(290,-203,12,4,T.BRIDGE);
  P(S4C.x,S4C.y,S4C.w,S4C.h,T.STONE);P(S4C.x+S4C.w,-228,6,3,T.PATH);
  for(let y=S4TA.y;y<S4TA.y+S4TA.h;y++)for(let x=S4TA.x;x<S4TA.x+S4TA.w;x++)set(x,y,T.WATER);
  P(S4T.x,S4T.y,S4T.w,S4T.h,T.BRIDGE);
  for(let y=-391;y<-322;y++)for(let x=132;x<194;x++)set(x,y,T.CAVE,O.CWALL);
  const cv=(x,y,w,h)=>P(x,y,w,h,T.CAVE);cv(148,-347,19,9);cv(155,-350,4,3);cv(144,-364,27,14);cv(155,-367,4,3);cv(142,-385,31,18);
  for(const q of N4MS)P(q.x-8,q.y-5,17,9,T.GRASS);P(-42,-48,2,4,T.PATH);
};}
AREAS.unshift({x:S4P.x,y:S4P.y,w:S4P.w,h:S4P.h,name:'てつの みなと'},{x:S4C.x,y:S4C.y,w:S4C.w,h:S4C.h,name:'てつの みやこ'},{x:S4T.x,y:S4T.y,w:S4T.w,h:S4T.h,name:'きしゃの やね'},{x:S4F.x,y:S4F.y,w:S4F.w,h:S4F.h,name:'だいこうじょう'});
MOB.w3nezu={n:'はぐるまネズミ',base:'wolf',sc:.8,pal:{body:'#a8683a',leg:'#5a3a20',eye:'#7aff6a'},hp:190,atk:36,def:11,exp:95,g:[34,52],spd:92,aggro:160,drop:[['iron_ore',.4]],r:12};
MOB.w3susu={n:'すすスライム',base:'slime',pal:{c1:'#6a6470',c2:'#28242e'},hp:220,atk:32,def:9,exp:90,g:[30,48],spd:44,aggro:140,drop:[['iron_ore',.3]],r:12};
ZONES.w3works={x:S4F.x+3,y:-364,w:28,h:13,name:'だいこうじょう',mobs:['w3nezu','w3susu'],max:5,lv:'24〜26'};
const n4Rs=[S4P,S4C,S4TA,S4F],n4R=(x,y)=>n4Rs.some(r=>inRect(x,y,r)),n4Pin=r=>{const p=G.player;return inRect(Math.floor(p.x/TS),Math.floor((p.y-4)/TS),r);},n4InF=()=>n4Pin(S4F);
{const z=zoneAt;zoneAt=function(x,y){if(inRect(x,y,ZONES.w3works))return 'w3works';if(n4R(x,y))return null;return z(x,y);};
 const n=noWild;noWild=function(x,y){return n4R(x,y)||n(x,y);};const a=areaLv;areaLv=function(x,y){return n4R(x,y)?26:a(x,y);};
 const s=seaSpawn;seaSpawn=function(dt){if(G.player&&S&&S.ch3&&n4Pin(S4TA))return;return s(dt);};}
WARPP.w3iron=[232,-240,'てつの みやこ'];

/* ---------- ボスと てつの へいたい ---------- */
const n4MB=(n,o)=>Object.assign({n,base:'golem',sc:2,pal:{b1:'#4a4a52',b2:'#b8743a',b3:'#ffb03f',eye:'#ff4a2a'},hp:900,atk:36,def:10,exp:200,g:[0,0],spd:0,aggro:900,drop:[['iron_ore',2]],r:20,boss:1,skills:['slam'],lv:26},o);
MOB.w3tori=n4MB('からくりどり',{r:16,lv:25});MOB.w3washi=n4MB('てつの おおワシ',{r:30,exp:1800,g:[700,1000],lv:26});MOB.w3hei=n4MB('てつの へいたい',{r:16,spd:62,lv:26});MOB.w3golem=n4MB('くろがね ゴーレム',{sc:3,r:46,spd:44,exp:3200,g:[1400,2000],lv:28,drop:[['iron_ore',10],['herb',5]]});
w3BossSheet('w3tori','boss_washi',320,300,.3);w3BossSheet('w3washi','boss_washi',320,300,.8);w3BossSheet('w3hei','boss_hei',260,260,.42);w3BossSheet('w3golem','boss_golem',380,360,.82);
const n4RE=/^w3(tori|washi|hei|golem)$/,n4All=t=>G.monsters.filter(m=>m.type===t&&m.hp>0);
function n4Purge(){G.monsters=G.monsters.filter(m=>!n4RE.test(m.type));}
function n4Birds(n){for(let i=0;i<n;i++){const p=G.player,m=n3Up('w3tori',343,-298,2.6,.55);if(m){m.x=p.x+(i%2?1:-1)*(260+i*30);m.y=p.y-200;m.at={st:'fly',t:1.2+i*.8,a:i*2.1};}}}
function n4Train(){if(G.n4b)return;G.n4b={k:'train',w:1};n4Birds(3);banner('⚔️ からくりどりの むれ！');SFX.boss&&SFX.boss();}
function n4Washi(){const m=n3Up('w3washi',343,-298,36,.9);if(!m)return;m.y-=240;m.at={st:'fly',t:1.8,a:0};G.n4b={k:'washi',ph:0,hi:0};G.shake=.5;SFX.boss&&SFX.boss();banner('⚔️ '+MOB.w3washi.n);}
function n4Hei(){if(G.n4b)return;G.n4b={k:'hei'};[[208,-243],[216,-243],[210,-240],[214,-240]].forEach(([x,y],i)=>{const m=n3Up('w3hei',x,y,7,.65);if(m)m.at={st:'walk',t:1+i*.7};});SFX.boss&&SFX.boss();banner('⚔️ てつの へいたい！');toast('⚡ サンダーで しびれさせると、こうげきが とおるよ（⇄ ボタンで まほうを えらぶ）');S.mp=maxMp();}
function n4Golem(){if(w3Mob('w3golem'))return;const m=n3Up('w3golem',...N4.boss,40,1);if(!m)return;m.at={st:'walk',t:1.6,n:0};G.n4b={k:'golem',ph:0,g:0,st:'walk',t:0};G.shake=.7;SFX.boss&&SFX.boss();banner('⚔️ '+MOB.w3golem.n);S.mp=maxMp();}
/* うける ダメージの きまり */
function n4Allow(m,dmg){const N=G.n4b;if(!N||N.end)return 0;
  if(m.type==='w3washi'){if(N.hi)return 0;return N.ph===0?Math.min(dmg,Math.max(1,Math.ceil(m.hp-m.maxHp*.5))):dmg;}
  if(m.type==='w3hei')return m.at&&m.at.st==='zap'?dmg*1.5:Math.max(1,dmg*.12);
  if(m.type==='w3golem'){if(N.st!=='stun')return 0;return Math.min(dmg,Math.max(0,m.hp-m.maxHp*[.6,.12][N.ph]));}
  return dmg;}
{const d0=dealDamage;dealDamage=function(m,dmg,ang,kb,o){if(!n4RE.test(m.type))return d0(m,dmg,ang,kb,o);const N=G.n4b,a=n4Allow(m,dmg);
   if(N&&!N.end&&(a<=0||m.type==='w3hei'&&m.at.st!=='zap')){const now=performance.now();if(!m.bt||now-m.bt>800){m.bt=now;tone(900,.06,'square',.03);floatText(m.x,m.y-MOB[m.type].r*2.6,m.type==='w3washi'?'たかすぎて とどかない！':m.type==='w3hei'?'カキン！ ⚡で しびれさせよう':N.st==='stun'?'いまだ！ ダブル ねこスラッシュ！':'カーン！ はぐるまを ぎゃくに まわそう','#ffe28a',13);}if(a<=0)return;}
   return d0(m,Math.max(1,Math.round(a)),ang,m.type==='w3hei'?kb:0,o);};
 const h=applyHit;applyHit=function(m,dmg,ang,kb,...a){if(!n4RE.test(m.type))return h(m,dmg,ang,kb,...a);const N=G.n4b;if(!N||N.end||m.hp<=0)return;const d=m.n4sl?dmg:n4Allow(m,dmg);if(d<=0)return;
   if(m.hp-d<=0&&(m.type==='w3washi'||m.type==='w3golem')){m.hp=1;m.type==='w3washi'?n4WashiEnd(m):n4GolemEnd(m);return;}
   if(m.hp-d<=0){m.hp=0;G.monsters=G.monsters.filter(o=>o!==m);for(let k=0;k<22;k++)burst(m.x+rnd(-14,14),m.y-rnd(0,40),k%2?'#d89a5a':'#ffe28a',2);SFX.crit&&SFX.crit();gainExp(Math.round(needExp(S.lv|0)*.02));floatText(m.x,m.y-50,m.type==='w3hei'?'ていし しました':'ガシャン！','#fff',14);return;}
   h(m,d,ang,m.type==='w3hei'?kb:0,...a);
   if(m.type==='w3washi'&&N.ph===0&&m.hp<=m.maxHp*.5+1){N.ph=1;N.hi=1;m.at={st:'fly',t:2,a:0};floatText(m.x,m.y-120,'ギャアアア！ そらへ にげた！','#ffd0b0',16);toast('🐉 ドラゴンを よぼう！');}};}
/* ⚡ かみなり */
function n4Thunder(){const N=G.n4b,p=G.player;if(!N)return;if(N.k==='hei'||N.k==='golem')for(const m of n4All('w3hei').filter(m=>w3d(m,250)&&!(m.at&&m.at.st==='zap')).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,2)){m.at={st:'zap',t:4};floatText(m.x,m.y-56,'しびれた！','#fff36b',14);G.fx.push({k:'bolt',x:m.x,y:m.y-10,t:.35});}
  if(N.k==='golem'&&N.st==='walk'){let b=-1,bd=290;N4GEAR.forEach((g,i)=>{if(i<N.g)return;const q=w3p(g.x,g.y),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=i;}});if(b>=0){const q=w3p(N4GEAR[b].x,N4GEAR[b].y);G.fx.push({k:'bolt',x:q.x,y:q.y-30,t:.4});n4Turn(b);}}}
{const c=castSpell;castSpell=function(){const sp=G.forceSp||curSpell(),mp=S?S.mp:0;c();if(sp&&S&&S.mp<mp&&/^(thunder|tbolt)$/.test(sp.id))n4Thunder();};}
/* はぐるまを ぎゃくに まわす（あか → きいろ → あお） */
function n4Turn(i){const N=G.n4b;if(!N||N.k!=='golem'||N.st!=='walk'||i<N.g||N.end)return;const g=N4GEAR[i],q=w3p(g.x,g.y),m=w3Mob('w3golem');G.shake=.25;
  if(i===N.g){N.g++;SFX.harvest&&SFX.harvest();tone(300+N.g*120,.25,'square',.06,120);for(let k=0;k<16;k++)burst(q.x+rnd(-24,24),q.y-rnd(0,60),g.c,2);floatText(q.x,q.y-80,'ギギギ…… '+g.n+'が ぎゃくに まわった！','#9fff9f',15);
    if(N.g>=3&&m){N.st='stun';N.t=11;N.sl=0;m.at={st:'walk',t:1.5,n:0};G.shake=.6;floatText(m.x,m.y-170,'うごきが とまった！ いまだ！','#9fff9f',19);}}
  else{N.g=0;SFX.bad&&SFX.bad();floatText(q.x,q.y-80,'ガガガ！ じゅんばんが ちがう！','#ff9a8a',15);toast('🔧 まちがえたって だいじょうぶ。あか → きいろ → あお の じゅんだよ');n4Steam(m);}}
function n4Steam(m){if(!m)return;noise(.5,.2,2200);const d=MOB.w3golem;for(let k=0;k<6;k++){const a=k/6*6.283+rnd(0,.5);addWarn({x:m.x+Math.cos(a)*105,y:m.y+Math.sin(a)*80,r:36,t:1.05,max:1.05,dmg:d.atk*.55,col:'255,170,90'});}}
function n4Slash(){const N=G.n4b,m=w3Mob('w3golem');if(!N||!m||N.st!=='stun'||N.sl)return;N.sl=1;{const p=G.player;p.x=m.x+74;p.y=Math.max(m.y+26,-383*TS);p.dir='left';KU.x=m.x-74;KU.y=p.y;KU.dir='right';}G.n4sl={t:0,x:m.x,y:m.y-80};SFX.swing&&SFX.swing();faceTo(m.x,m.y);floatText(G.player.x,G.player.y-76,'「いくぞ、クロネコ！」','#ffb03f',15);floatText(KU.x,KU.y-76,'「おう！」','#7ad0ff',15);
  setTimeout(()=>{if(!G.n4b||m.hp<=0||N.end)return;G.shake=.8;noise(.5,.3,900);SFX.crit&&SFX.crit();for(let k=0;k<40;k++)burst(m.x+rnd(-60,60),m.y-rnd(20,150),k%2?'#ffb03f':'#7ad0ff',2);floatText(m.x,m.y-190,'ダブル ねこスラッシュ！！','#fff36b',22);
    if(N.ph===0){m.n4sl=1;dealSl(m,m.hp-m.maxHp*.5);m.n4sl=0;N.ph=1;N.g=0;N.st='walk';m.at={st:'walk',t:2.2,n:0};setTimeout(()=>{if(G.n4b!==N||N.end)return;toast('🔥 はぐるまが もとに もどった！ もう いちど、あか → きいろ → あお！');floatText(m.x,m.y-170,'ガ……ガガ……！','#ff9a8a',18);[[150,-372],[164,-372]].forEach(([x,y])=>{const h=n3Up('w3hei',x,y,4,.5);if(h)h.at={st:'walk',t:1.5};});},900);}
    else{m.n4sl=1;applyHit(m,m.hp+9,0,0,0,S.pid);m.n4sl=0;}},620);}
function dealSl(m,d){d=Math.max(1,Math.round(d));floatText(m.x,m.y-140,'!'+d,'#ffe14d',22);applyHit(m,d,0,0,0,S.pid);}
/* うごき */
function n4Bird(m,dt){const N=G.n4b,p=G.player,d=MOB[m.type],big=m.type==='w3washi',A=m.at=m.at||{st:'fly',t:1.5,a:0};A.t-=dt;const go=(x,y,v)=>{const dx=x-m.x,dy=y-m.y,L=Math.hypot(dx,dy)||1,s=Math.min(L,v*dt);m.x+=dx/L*s;m.y+=dy/L*s;return L;};
  if(A.st==='fly'){A.a+=dt*(big?.8:1.2);const hi=big&&N.hi;go(p.x+Math.cos(A.a)*(big?150:125),p.y-(hi?170:big?100:78)+Math.sin(A.a)*20,hi?240:210);m.dir=p.x>m.x?1:-1;m.w3f=[0,1,2,1][Math.floor(G.t*(big?6:9))%4];
    if(A.t<=0){if(hi){A.t=2.6;A.sh=.7;for(let k=0;k<3;k++)addWarn({x:p.x+(k?rnd(-120,120):0),y:clamp(p.y+(k?rnd(-30,30):0),S4T.y*TS+10,(S4T.y+S4T.h)*TS-6),r:34,t:1.1+k*.15,max:1.1+k*.15,dmg:d.atk*.5,col:'255,190,120'});}else{A.st='prep';A.t=big?.85:.75;A.tx=p.x;A.ty=p.y;addWarn({x:p.x,y:p.y-4,r:big?46:28,t:A.t+.25,max:A.t+.25,dmg:d.atk,col:'255,90,42'});}}
    if(A.sh>0){A.sh-=dt;m.w3f=5;}}
  else if(A.st==='prep'){m.w3f=3;m.dir=A.tx>m.x?1:-1;if(A.t<=0){A.st='dive';A.t=.8;noise(.2,.12,1400);}}
  else if(A.st==='dive'){m.w3f=4;const L=go(A.tx,A.ty,big?620:560);if(L<8||A.t<=0){A.st='rest';A.t=big?2.4:1.5;if(big)G.shake=.25;}}
  else{m.w3f=A.fall?6:7;m.y=clamp(m.y,S4T.y*TS+16,(S4T.y+S4T.h)*TS-6);m.x=clamp(m.x,S4T.x*TS+20,(S4T.x+S4T.w)*TS-20);if(A.t<=0){A.st='fly';A.t=rnd(1.4,2.6);A.fall=0;}}}
function n4HeiAI(m,dt){const p=G.player,d=MOB.w3hei,A=m.at=m.at||{st:'walk',t:1};A.t-=dt;const dx=p.x-m.x,dy=p.y-m.y,L=Math.hypot(dx,dy)||1;
  if(A.st==='zap'){m.w3f=6;if(Math.random()<.25)G.parts.push({x:m.x+rnd(-12,12),y:m.y-rnd(8,46),vx:0,vy:-20,life:.3,col:'#fff36b',sz:3,g:0});if(A.t<=0){A.st='walk';A.t=1;}return;}
  if(A.st==='walk'){m.dir=dx>0?1:-1;m.w3f=[1,0,2,0][Math.floor(G.t*6+m.x)%4];if(L>44)moveEnt(m,dx/L*d.spd*dt,dy/L*d.spd*dt,10);if(A.t<=0&&L<78){A.st='prep';A.t=.8;addWarn({x:p.x,y:p.y-4,r:30,t:.8,max:.8,dmg:d.atk,col:'255,90,42'});}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='hit';A.t=.4;}}else{m.w3f=4;if(A.t<=0){A.st='walk';A.t=rnd(1.3,2.4);}}}
function n4GolemAI(m,dt){const N=G.n4b,p=G.player,d=MOB.w3golem,A=m.at;if(N.st==='stun'){m.w3f=6;if(!N.sl){N.t-=dt;if(N.t<=0){N.st='walk';N.g=0;toast('⚙️ はぐるまが もどって しまった。もう いちど！');}}return;}
  A.t-=dt;const dx=p.x-m.x,dy=p.y-m.y,L=Math.hypot(dx,dy)||1;
  if(A.st==='walk'){m.dir=-1;m.w3f=[1,0,2,0][Math.floor(G.t*4)%4];const hx=w3p(...N4.boss);if(L>80&&Math.hypot(m.x+dx/L*20-hx.x,m.y+dy/L*20-hx.y)<250)moveEnt(m,dx/L*d.spd*(N.ph?1.25:1)*dt,dy/L*d.spd*(N.ph?1.25:1)*dt,14);
    if(A.t<=0){A.n++;if(A.n%3===0){A.st='steam';A.t=1.1;n4Steam(m);floatText(m.x,m.y-160,'プシューッ！','#ffd0a0',15);}else{A.st='prep';A.t=N.ph?.95:1.1;A.tx=p.x;A.ty=p.y;addWarn({x:p.x,y:p.y-4,r:58,t:A.t,max:A.t,dmg:d.atk,col:'255,80,40'});}}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='slam';A.t=.8;G.shake=.4;noise(.3,.25,300);}}
  else if(A.st==='slam'){m.w3f=4;if(A.t<=0){A.st='walk';A.t=rnd(1.4,2.2);}}
  else{m.w3f=5;if(A.t<=0){A.st='walk';A.t=rnd(1.4,2.2);}}}
{const _u=updateBoss;updateBoss=function(m,dt){if(!n4RE.test(m.type))return _u(m,dt);const N=G.n4b;if(!N||G.dead||N.end||G.c2pg){m.w3f=m.type==='w3golem'?6:m.w3f||0;return;}m.type==='w3hei'?n4HeiAI(m,dt):m.type==='w3golem'?n4GolemAI(m,dt):n4Bird(m,dt);};}
{const k=musSpecial;musSpecial=function(){if(G.n4b&&!G.n4b.end&&(w3Mob('w3washi')||w3Mob('w3golem')))return 'res';return k();};
 const t=n3KuT;n3KuT=function(){const N=G.n4b;if(!N)return t();const near=L=>L.sort((a,b)=>Math.hypot(a.x-KU.x,a.y-KU.y)-Math.hypot(b.x-KU.x,b.y-KU.y))[0]||null;if(N.k==='golem')return N.st==='stun'?w3Mob('w3golem'):near(n4All('w3hei').filter(m=>m.at&&m.at.st==='zap'));if(N.k==='hei')return near(n4All('w3hei').filter(m=>m.at&&m.at.st==='zap'));return near([...n4All('w3tori'),...n4All('w3washi')].filter(m=>m.at&&m.at.st==='rest'));};
 const a=w3KuAt;w3KuAt=function(){const st=mqStep(),f=W3F();if(st==='n4_port')return w3p(...N4.kuro0);if(st==='n4_train')return n4Pin(S4TA)?'fight':w3p(273,-198);if(/^n4_(king|mach|school)$/.test(st||''))return w3p(221,-233);if(st==='n4_hei')return n4Pin(S4C)?'fight':w3p(214,-240);if(st==='n4_in'||st==='n4_core')return w3p(157,-381);if(st==='n4_golem')return 'fight';if(st==='n4_shard')return w3p(160,-376);if(st==='n4_fin'){const q=n4SP();return {x:q.x+100,y:q.y+44};}return a();};}

/* ---------- はぐるまの え ---------- */
function n4G(x,y,r,col,o){o=o||{};const n=o.n||10;let d='';for(let i=0;i<n;i++){if(o.miss===i)continue;const a=i/n*360;d+=`<rect x="${-r*.17}" y="${-r-r*.2}" width="${r*.34}" height="${r*.34}" rx="2" transform="rotate(${a})"/>`;}
  const ar=o.dir?`<text y="${-r-r*.42}" text-anchor="middle" font-size="${Math.max(13,r*.6)}" font-weight="bold" fill="#b0301a">${o.dir>0?'↻':'↺'}</text>`:'',an=o.dir?`<animateTransform attributeName="transform" type="rotate" from="0" to="${o.dir>0?360:-360}" dur="${o.dur||4}s" repeatCount="indefinite"/>`:'';
  return `<g transform="translate(${x} ${y})" ${o.at||''}><g><g fill="${col}" stroke="#4a3018" stroke-width="1.5">${d}<circle r="${r}"/></g><circle r="${r*.62}" fill="rgba(255,255,255,.22)"/><circle r="${r*.2}" fill="#4a3018"/><circle cy="${-r*.6}" r="${r*.1}" fill="#fff"/>${an}</g>${ar}${o.t?`<text y="${r+20}" text-anchor="middle" font-size="12" font-weight="bold" fill="#4a3018">${o.t}</text>`:''}</g>`;}
const n4Svg=(w,h,g)=>`<svg viewBox="0 0 ${w} ${h}" style="display:block;margin:6px auto;width:min(100%,460px);max-height:44vh;background:#f3e4c4;border-radius:12px">${g}</svg>`,N4C=['#e0705a','#5a9ae0','#f0b83a','#6ab86a','#b07ad0'];
const n4Chain=(n,d1)=>{const r=n>4?24:28,g=r*2.12;return n4Svg(330,126,[...Array(n)].map((_,i)=>n4G(165-(n-1)*g/2+i*g,62,r,N4C[i%5],{dir:d1?d1*(i%2?-1:1):0,t:i===0?'🖐️ ハンドル':i===n-1?'🚪 とびら':''})).join(''));};
/* きかいを しらべる：はの かけた はぐるまを さがす */
function n4Look(i,done){G.n4lk={k:Math.floor(Math.random()*5),ng:0,done};openPanel('⚙️ とまった きかい',()=>{const K=G.n4lk;if(!K)return '';return `<div class="msg" style="line-height:1.6;display:block">はぐるまが 5つ。<b>はが ひとつ かけて いる</b> のは、どれ？<br><small>👆 はぐるまを タップしてね</small></div>`+n4Svg(330,150,[[50,48],[112,96],[166,46],[222,98],[282,50]].map(([x,y],j)=>n4G(x,y,27,N4C[(j+i)%5],{n:12,miss:j===K.k?(j*3+i)%12:-1,at:`data-n4lk="${j}" style="cursor:pointer"`})).join(''))+`<div style="text-align:center;min-height:1.6em">${K.ng?'🤔 この はぐるまは ぜんぶ そろって いる。すきまが ひろい ところを さがそう':''}</div>`;});}
document.addEventListener('click',ev=>{const K=G.n4lk,b=ev.target&&ev.target.closest&&ev.target.closest('[data-n4lk]');if(!K||!b)return;if(+b.dataset.n4lk===K.k){G.n4lk=null;SFX.harvest&&SFX.harvest();closePanel();K.done();}else{K.ng=1;SFX.bad&&SFX.bad();refreshPanel();}});
/* もんだい（がっこう・とびら・じゅんばん） */
const N4A='まだみぬわがこへなくもえちん',N4QZ=[['くも',['くち','くも','くま']],['こま',['こま','こめ','へま']],['えがお',['えかお','えがく','えがお']],['わがこへ',['わがこへ','わがまま','わがこえ']]];
const N4GQ=[{h:'となりどうしの はぐるまは、はと はを おしあって まわるの。<br><b>あかを みぎまわり（とけいと おなじ）に まわす</b>と、となりの あおは？',n:2,a:['みぎまわり','ひだりまわり'],ok:'ひだりまわり',ng:'🤔 おしい！ くっついた ところは おなじ ほうへ うごく。すると、まわる むきは……？'},{h:'では、<b>3つめの きいろ</b>は？<br>あか → みぎ、あお → ひだり、きいろ → ？',n:3,a:['みぎまわり','ひだりまわり'],ok:'みぎまわり',ng:'🤔 おしい！ ひとつ となりへ いくたびに、むきが ひっくりかえるよ'},{h:'あおの はぐるまは、<b>はが 1つ かけて いる</b>。かけた ところでは、きいろを おせない。きいろは どう なる？',n:4,miss:1,a:['おして もらえず とまる','もっと はやく まわる'],ok:'おして もらえず とまる',ng:'🤔 おしい！ おして くれる はが ない ところを、かんがえて みよう'}];
const N4DQ=[[{n:2,w:1},{n:3,w:-1}],[{n:4,w:-1},{n:5,w:1}]];
function n4Quiz(kind,done){G.n4q={kind,i:0,ng:0,ok:0,done};const T0={gear:'🏫 はぐるまの むき',abc:'🏫 むかしの もじ',d0:'🚪 はぐるまの とびら',d1:'🚪 はぐるまの とびら',ord:'🔧 とめる じゅんばん'}[kind];
  openPanel(T0,()=>{const K=G.n4q;if(!K)return '';const btn=L=>`<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px">${L.map(w=>`<button class="big" data-n4a="${w}">${w}</button>`).join('')}</div>`,ng=t=>`<div style="text-align:center;min-height:1.6em;margin-top:6px">${K.ng?t:''}</div>`,msg=h=>`<div class="msg" style="line-height:1.6;display:block">${h}</div>`;
    if(K.kind==='gear'){const q=N4GQ[K.i],r=30;return msg('せんせい「'+q.h+'」')+n4Svg(330,112,[...Array(q.n)].map((_,i)=>n4G(165-(q.n-1)*32+i*64,64,r,N4C[i%5],{n:10,miss:q.miss===i?0:-1,dir:q.miss!=null?(i===0?1:0):i===0?1:(i<K.i?(i%2?-1:1):0)})).join(''))+`<div style="text-align:center"><small>もんだい ${K.i+1}/3</small></div>`+btn(q.a)+ng(q.ng);}
    if(K.kind==='abc'){const q=N4QZ[K.i];return msg('せんせい「さいごの 14もじよ。これで、34もじ ぜんぶ！」')+`<div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;background:#fff8e6;border-radius:10px;padding:6px">${[...N4A].map(ch=>`<span style="display:inline-block;text-align:center;width:40px">${n2Gly(ch,0,30)}<br><b>${ch}</b></span>`).join('')}</div><div style="text-align:center;margin:8px 0 2px"><small>もんだい ${K.i+1}/4　なんと よむ？${K.i===2?'<br>うみで ならった もじ：'+n2Gly('お',0,20)+'お':''}</small><br>${n2Word(q[0],q[0].length>3?40:50)}</div>`+btn(q[1])+ng('🤔 おしい！ ひとつずつ、おてほんと くらべて みよう');}
    if(K.kind==='ord'){return msg('👨‍🏭「<b>あおを さきに まわして、はを おって しまった</b>。あおは、いちばん さいごだ」<br>👩「わたしは、<b>あかより さきに きいろを まわして</b>、ゆげを ふきださせた。あかが さきよ」<br><br>はぐるまを ぎゃくに まわす じゅんばんは？')+btn(['あか → きいろ → あお','きいろ → あか → あお','あお → きいろ → あか'])+ng('🤔 あおは いちばん さいご。あかは、きいろより さき');}
    const q=N4DQ[K.kind==='d1'?1:0][K.i];return msg(`とびらの はぐるまを <b>${q.w>0?'みぎまわり ↻':'ひだりまわり ↺'}</b> に すると あく。<br>はぐるまは <b>${q.n}つ</b>。ハンドルを どっちへ まわす？`)+n4Chain(q.n,K.ok||0)+(K.ok?`<div style="text-align:center;font-size:18px">⭕ ガコン、ガコン……！</div>`:btn(['みぎまわり ↻','ひだりまわり ↺'])+ng('🤔 おしい！ となりへ いくたびに、むきが ひっくりかえる。ひとつずつ ゆびで たどって みよう'));});}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n4a]'),K=G.n4q;if(!b||!K||K.ok)return;const v=b.dataset.n4a,door=/^d/.test(K.kind);let ok,n;
  if(door){const L=N4DQ[K.kind==='d1'?1:0],q=L[K.i];n=L.length;const d=/^みぎ/.test(v)?1:-1;ok=d*(q.n%2?1:-1)===q.w;if(ok){K.ok=d;K.ng=0;SFX.harvest&&SFX.harvest();refreshPanel();setTimeout(()=>{if(G.n4q!==K)return;K.ok=0;K.i++;if(K.i>=n){G.n4q=null;closePanel();K.done();}else refreshPanel();},1500);return;}}
  else{n=K.kind==='gear'?3:K.kind==='abc'?4:1;ok=v===(K.kind==='gear'?N4GQ[K.i].ok:K.kind==='abc'?N4QZ[K.i][0]:'あか → きいろ → あお');if(ok){SFX.harvest&&SFX.harvest();K.i++;K.ng=0;if(K.i>=n){G.n4q=null;closePanel();K.done();return;}refreshPanel();return;}}
  K.ng++;SFX.bad&&SFX.bad();refreshPanel();});

/* ---------- 会話・できごと ---------- */
const n4Pg=(L,cb)=>c2Pages(L,cb),n4Lv=k=>gainExp(Math.round(needExp(S.lv|0)*k));
function n4Go(){const f=W3F();n4Pg([
  {t:'⛵ きかいの ていこくへ',ic:w3Face('riku'),h:'リク「クロネコなら、もう ふねで いったよ。『おせーから さきに いく』だってさ」<br><br>おじいさんは、つつみを ふたつ もって きた。<br>「<b>べんとうばこは、かえって きた。</b>あらって、また つめて おいたぞ。ふたりぶんじゃ」'},
  {t:'🏭 てつの みなと',ic:W3FU,pic:'w3:e_port',h:'ゆきの のこる、くろい いわやま。あかれんがの まち。<br><br>にあげの きかいは とまったまま。まちの ひとは、こまった かおを して いる。<br>それなのに、ひとりの しょうぐんが むねを はった。<br>「ワハハ！ わが くには <b>しっぱい ゼロ</b>！ なにもかも、<b>けいさんどおり！</b>」<br><br>フテ猫は、えんとつの もりを みあげた。けむりは、<b>3ぼんだけ</b>。',b:'▶ みなとへ おりる'}],()=>{f.n4go=1;S.wv=S.wv||{};n2Tele(297,-201,'left');setTimeout(w3Go,700);});}
function n4Port(){const f=W3F();n4Pg([
  {t:'🐾 おそいぞ',ic:W3KU,h:'クロネコ「おせーよ。……べ、べつに、まってた わけじゃ ねーぞ」<br><br>フテ猫は、つつみを ひとつ わたした。<br>クロネコ「……じいさんの か」<br>「うん」<br>クロネコは、くんくんと においを かいで、マントの したに しまった。'},
  {t:'🔧 みならい ぎし ピコ',ic:w3Face('piko'),h:'ピコ「あの……！ たびの ひと？ わたし、ピコ。みならいの ぎし なの。<br><br>きかいが、つぎつぎに とまってるの。でもね、だれに きいても『<b>けいさんどおり</b>』って いうの」<br><br>ピコは、ぶあつい ノートを ぎゅっと かかえた。ひょうしに「だいじっけん」と かいて ある。'},
  {t:'🎖️ しょうぐん ボルト',ic:w3Face('bolt'),h:'ボルト「みならいが よけいな ことを いうな！ とまって など おらん。<b>やすませて おるのだ。けいさんどおり！</b>」<br><br>ピコは、くちを とじて しまった。<br>クロネコ「……なんか、むずむず する くにだな」<br><br>ピコ（こごえ）「みやこへ いく きしゃが でるよ。えきへ きて」',b:'▶ えきへ'}],()=>{f.n4port=1;w3Go();});}
function n4Ride(){const f=W3F();n4Pg([
  {t:'🚂 はしる きしゃ',ic:w3Face('piko'),h:'シュッ、シュッ、ポォーッ！<br><br>ゆきの はらを、きしゃが はしる。<br>ピコ「たいへん！ とりの きかいが いうことを きかないの！ <b>やねに あつまって くる！</b>」<br>クロネコ「よっしゃ、うえだ！」'},
  {t:'🦅 やねの うえ',ic:W3KU,pic:'w3:e_train',h:'ふたりは、やねへ とびだした。かぜが ごうごう なって いる。<br><br>クロネコ「うしろは まかせろ！」<br>フテ猫「……ひとりで できる」<br>クロネコ「おまえ、いつも それな」<br><br><small>💡 あかい しるしが でたら はなれよう。とりは たかい ところ。<b>いつなら けんが とどくかな？</b></small>',b:'▶ たたかう'}],()=>{n2Tele(...N4.roof,'left');setTimeout(()=>{w3Go();n4Train();},900);});}
function n4WashiEnd(m){const f=W3F(),N=G.n4b;if(N.end)return;N.end=1;m.w3f=6;SFX.crit&&SFX.crit();G.shake=.5;burst(m.x,m.y-40,'#ffe28a',34);setTimeout(()=>{n4Purge();G.n4b=null;G.w3killT=performance.now();n4Lv(.5);gainGold(900);n4Pg([
  {t:'🦅 とまった ワシ',ic:w3Face('piko'),h:'ワシは、やねの うえで しずかに とまった。<br><br>ピコが、むねの ふたを あける。<br>「……<b>はぐるまの はが、ひとつ かけてる</b>。だから、くるくる まわって おりられなかったんだ」<br><br>ピコは ノートに かいた。「しっぱい 214ばん。はが かけると、とりは おりられない」'},
  {t:'🏭 てつの みやこ',ic:W3FU,h:'クロネコ「なんで、そんなの かいてんだ？」<br>ピコ「しっぱいは、つぎの ための ページ なの。……でも、<b>ひとには みせられない</b>。しっぱい ゼロの くに だから」<br><br>ポォーッ。きしゃは、おおきな とけいの ある みやこに ついた。',b:'▶ みやこへ'}],()=>{f.n4train=1;S.hp=maxHp();S.mp=maxMp();S.wv=S.wv||{};S.wv.w3iron=1;n2Tele(247,-223,'up');setTimeout(w3Go,700);});},1000);}
function n4King(){const f=W3F();n4Pg([
  {t:'👑 こうてい ギア',ic:w3Face('gia'),pic:'w3:e_king',h:'ギア「ようこそ、<b>しっぱい ゼロの くに</b>へ！ ぼくが こうていの ギア。この くにの きかいは、ぜーんぶ ぼくの けいさんで うごいて いるのさ！」<br><br>うしろの おおきな はぐるまは、とまって いた。<b>はが、ひとつ ない。</b>'},
  {t:'👑 こうてい ギア',ic:w3Face('gia'),h:'フテ猫「……それ、かけてる」<br><br>ギアの かたが、ぴくっと うごいた。<br>「か、かけて ない！ けいさんどおりだ！ ……さむかった この くにを、あたためたのは ぼくの きかいだぞ。<b>ぼくが まちがえたら、みんなが こまるだろ</b>」<br><br>ピコは、なにか いいかけて、ノートで かおを かくした。'},
  {t:'⚙️ とまった こうじょう',ic:W3KU,h:'クロネコ「かけてるって、みりゃ わかるのにな」<br>フテ猫「……ほかの きかいも、みて くる」<br><br><small>💡 まちに、とまった きかいが 3つ。どの はぐるまが わるいのか、しらべよう</small>',b:'▶ まちを しらべる'}],()=>{f.n4king=1;w3Go();});}
const n4MN=()=>[0,1,2].filter(i=>n4Do('m'+i)).length;
function n4Mach(i){const f=W3F();n4Look(i,()=>{f['n4m'+i]=1;const last=n4MN()>=3;n4Pg([[{t:'👨‍🏭 こうばの おじさん',ic:w3Face('koba'),h:'フテ猫「……ここ、はが かけてる」<br>おじさん「<b>し、しーっ！</b> おおきな こえで いうな。……けいさんどおりだ。な？」<br><br>おじさんの てが、ふるえて いた。'}],[{t:'👩 パンこうばの おばさん',ic:w3Face('pankoba'),h:'フテ猫「……ここも」<br>おばさん「となりの こうばが とまったから、うちも とまったのよ。でも、となりは『けいさんどおり』って……。<b>だから、うちも そう いったの</b>」'}],[{t:'🧵 ぬのこうばの おねえさん',ic:w3Face('nunokoba'),h:'おねえさん「いちばん さいしょに かけたのが どこか、だれも しらないの。みんな『うちじゃ ない』って いうから」'}]][i].concat(last?[{t:'🌑 おおきく なる かげ',ic:'🌑',h:'「けいさんどおり……」「けいさんどおり……」<br><br>えんとつの かげから、<b>おとなほども ある くろい かげ</b>が、こっちを みて いた。くちの なかに、うその ことばが ならんで いる。<br><br>ピコ「はが かけた ところまで まわると、<b>つぎの はぐるまを おせない</b>の。だから、その さきが ぜんぶ とまっちゃう。……がっこうで、はぐるまの ことを ちゃんと おしえて もらおう」',b:'▶ がっこうへ'}]:[]),()=>{if(!last)toast('⚙️ とまった きかい '+n4MN()+'/3');w3Go();});});}
function n4School(){const f=W3F(),T0='👩‍🔬 ためして みる がっこう';n4Pg([{t:T0,ic:'👩‍🔬',h:'せんせい「いらっしゃい！ ここの あいことばは『<b>しっぱい、ひとつ ゲット！</b>』。……そとでは、ないしょよ」',b:'▶ ならう'}],()=>n4Quiz('gear',()=>n4Pg([{t:T0,ic:'👩‍🔬',h:'せんせい「そのとおり！ <b>となりへ いくたびに、むきが ひっくりかえる</b>。だいこうじょうの とびらも、おなじ しくみよ。<br><br>あら、その てがみ……。むかしの もじの、さいごの 14もじね」',b:'▶ もじを ならう'}],()=>n4Quiz('abc',()=>{f.n4abc=1;SFX.lvl&&SFX.lvl();n4Lv(.15);
  openPanel('📜 よめない てがみ',()=>`<div class="msg" style="line-height:1.7;display:block">さいごの もじが、ひとつずつ ひかって、いまの もじに かわった。<br>これで、ぜんぶ よめる。</div><div style="background:#f6e6bd;border-radius:12px;padding:26px 6px;text-align:center;box-shadow:inset 0 0 18px rgba(140,90,30,.35)"><b style="font-size:26px;color:#b0401a">まだ みぬ わがこへ</b></div><div style="text-align:right;margin-top:8px"><button class="big" data-act="cancel">▶ つづける</button></div>`,()=>{n4Pg([
   {t:'📜 とうちゃんの てがみ',ic:W3FU,pic:'w3:e_letter',h:'「まだ みぬ わがこへ」<br><br>フテ猫の てが、とまった。<br><b>とうちゃんから、ぼくへの てがみだ。</b><br><br>つづきも、もう よめる。<br>でも、フテ猫は そっと てがみを とじた。<br>「……これは、<b>じいちゃんと いっしょに よむ</b>」'},
   {t:'🐾 さきに いくぞ',ic:W3KU,h:'クロネコは、なにも きかなかった。<br><br>「……だいこうじょうが、ぜんぶの はぐるまの おおもと なんだろ。みに いこうぜ」<br><br>ピコ「でも、<b>てつの へいたい</b>が みはってるの。かたくて、けんが きかないよ。よわいのは……<b>かみなり！</b>」',b:'▶ だいこうじょうへ'}],()=>{f.n4sch=1;if((S.lv|0)>=8){const k=knownSpells().findIndex(s=>s.id==='thunder');if(k>=0){S.spell=k;updateHud(true);toast('⚡ まほうを サンダーに かえたよ');}}w3Go();});});}))));}
function n4HeiWin(){const f=W3F();G.n4b=null;G.w3killT=performance.now();gainGold(500);n4Pg([{t:'🤖 とまった へいたい',ic:w3Face('piko'),h:'ピコ「この こたちも、はが かけてた。<b>とめる ごうれいが、きこえなく なってたんだ</b>」<br><br>クロネコ「よし、いちばんのりは おれだ！ さきに いくぞ！」<br>「あ、まって！ なかの レバーは <b>さわらないで！</b>」<br><br>クロネコは、もう みえない。',b:'▶ なかへ'}],()=>{f.n4hei=1;S.hp=maxHp();S.mp=maxMp();w3Go();});}
function n4Core(){const f=W3F();n4Pg([
  {t:'🕹️ ガコン',ic:W3KU,pic:'w3:e_lever',h:'いちばん おく。おおきな レバーの まえに、クロネコが いた。<br><br>「これを ひけば、ぜんぶ うごくんだろ？」<br><b>ガコン。</b><br><br>ゴゴゴゴゴ……。くろい てつの やまが、たちあがった。<br>この くにで いちばん ふるい きかい。<b>くろがね ゴーレム</b>。'},
  {t:'💥 あぶない！',ic:W3FU,h:'てつの こぶしが、クロネコの うえに おちて くる。<br><br>「<b>クロネコ！</b>」<br><br>フテ猫が、つきとばした。ガシャーン！ かぶとの はしが、ちぎれて とんだ。'},
  {t:'🐾 おれが、まちがえた',ic:W3KU,pic:'w3:e_sorry',h:'クロネコ「おい、つかまれ」<br>フテ猫「……へいきだ」<br>たとうとして、よろける。<br><br>ピコ「どうして うごいたの！？」<br>クロネコ「き、<b>きかいが かってに</b>——」<br><br>クロネコは、とちゅうで とまった。フテ猫の、やぶれた かぶとを みた。<br><br>「……ちがう。<b>おれが、まちがえた。おれが レバーを ひいた</b>」'},
  {t:'👥 じつは……',ic:w3Face('koba'),pic:'w3:e_tell',h:'いりぐちに、まちの ひとたちが いた。みんな、いまの ことばを きいて いた。<br><br>こうばの おじさん「……じつは、わしもだ。<b>さいしょに かけたのは、うちの はぐるまだ</b>。いえなかった」<br>パンこうばの おばさん「わたしも……」<br>「おれも」「ぼくも」<br><br>ピコ「しっぱいが、こんなに！ <b>これ、ぜんぶ つなげたら、とめかたが わかる！</b>」',b:'▶ しっぱいを つなげる'}],()=>n4Quiz('ord',()=>n4Pg([
  {t:'🔧 とめかたが わかった',ic:w3Face('piko'),h:'ピコ「<b>あか → きいろ → あお</b> の じゅんに、ぎゃくに まわす！ とまったら、むねの あかりを ねらって！」<br><br>クロネコ「フテ猫。<b>おれと いっしょに、やってくれ</b>」<br>フテ猫「……うん」<br><br><b style="color:#b0401a">がったいわざ「ダブル ねこスラッシュ」を おぼえた！</b><br><small>💡 はぐるまの まえで「⚙️ ぎゃくに まわす」。とおくからでも、⚡サンダーで まわせるよ</small>',b:'▶ たたかう'}],()=>{f.n4core=1;S.hp=maxHp();S.mp=maxMp();w3Go();n4Golem();})));}
function n4GolemEnd(m){const f=W3F(),N=G.n4b;if(N.end)return;N.end=1;m.w3f=6;G.shake=.9;SFX.crit&&SFX.crit();for(let k=0;k<50;k++)burst(m.x+rnd(-70,70),m.y-rnd(0,160),k%2?'#ffe28a':'#fff',2);G.monsters=G.monsters.filter(o=>o.type!=='w3hei');setTimeout(()=>{n4Purge();G.n4b=null;G.w3killT=performance.now();n4Lv(.8);gainGold(1800);f.n4golem=1;S.hp=maxHp();S.mp=maxMp();n4Pg([
  {t:'💤 おやすみ',ic:w3Face('gia'),pic:'w3:e_slash',h:'オレンジと あおの ひかりが、まじわった。<br><br>ゴーレムは、ひざを ついて、しずかに めを とじた。<br><br>かけこんで きた ギアが、おおきな てを なでる。<br>「……1ごう。いちばん さいしょに つくった、ぼくの きかい。<b>ずっと まえから、はが かけてた。……ぼく、しってたんだ</b>」'},
  {t:'👑 しっぱい 1ごう',ic:w3Face('gia'),h:'ギア「<b>ぼくが、まちがえた。</b>いえなかった。しっぱい ゼロの くに だから」<br><br>ピコが、だいじっけんノートを ひらいて、さしだした。<br>「へいか。しっぱいは、<b>つぎの ための ページ</b>です」<br><br><b>パチン。パチン。パチン。</b><br>くろい かげの くちが、つぎつぎに われて いく。',b:'▶ クロネコの ところへ'}],w3Go);},1100);}
function n4Shard(){const f=W3F();w3Retry(()=>n4Pg([
  {t:'🛡️ よっつめの かけら',ic:w3Face('koba'),pic:'w3:e_shard',h:'みんなで、そとの ひろばに でた。えんとつの けむりが、たくさん もどって いる。<br>こうばの おじさんが、ぴかぴかの かけらを もって きた。<br><br>「これは、くろいの、<b>おまえに</b>。<br><b>まちがえたって、はじめに いって くれた。</b>だから、わしらも いえたんだ」<br><br>うらの ことばは、<br><b style="font-size:18px;color:#2a6ab0">「まちがえたと いう」</b>'},
  {t:'🐾 かけら',ic:W3KU,h:'クロネコ「……まちがえて、もらうのかよ」<br>フテ猫「……へんな くにだ」<br><br>クロネコは、ふきだした。フテ猫の くちも、ほんの すこし うごいた。<br><br>これで、かけらは <b>よっつ</b>。クロネコが ふたつ、フテ猫が ふたつ。'},
  {t:'🎖️ しょうぐん ボルト',ic:w3Face('bolt'),h:'ギア「きしゃの せんろを、きみの まちまで のばそう！ <b>ふうしゃと えき</b>の つくりかたも おしえるよ。……しっぱいしたら、また なおそう」<br><br>みんなが わらった。<br>ボルトだけは、わらわなかった。「……わしは、まちがえて おらん。わしの けいさんは、<b>いつも ただしい</b>」',b:'▶ まぜこぜの まちへ'}],()=>{f.n4shard=1;gainGold(800);w3Go();}));}
const n4SP=()=>{const s=N4MS[(W3F().n4site||1)-1];return w3p(s.x,s.y);};
function n4SiteAsk(i){const s=N4MS[i];w3Say('🚉 えきの ばしょ',W3FU,`ここは「<b>${s.n}</b>」。<br>${s.d}<br><br>ここに えきと ふうしゃを たてる？`,`<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px"><button class="big gray" data-act="cancel">ほかも みる</button><button class="big" data-n4site="${i}">🔨 ここに たてる</button></div>`);}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n4site]');if(!b||!S)return;const f=W3F();if(f.n4site)return;f.n4site=+b.dataset.n4site+1;closePanel();const q=n4SP(),p=G.player;if(Math.abs(p.x-q.x)<240&&p.y<q.y+8&&p.y>q.y-90)p.y=q.y+40;for(let k=0;k<16;k++)setTimeout(()=>{burst(q.x+rnd(-120,120),q.y-rnd(0,100),'#e8d0a0',4);if(k%3===0)tone(300+k*20,.08,'square',.04);},k*90);setTimeout(()=>{SFX.lvl&&SFX.lvl();banner('🚉 えきと ふうしゃが できた！');toast('👑 まぜこぜの まちは「みやこ」に なった！');tone(660,.7,'sine',.08);w3Go();},1600);});
const N4GU=[{k:'gk',sh:'koyuki',n:'🐑 コユキ',dx:-96,h:'コユキ「わあ、ほんとに きしゃで きちゃった！ ゆきの くにから、1にちだよ！<br><br>……ねえ、きしゃの なかで きいたの。『<b>この きしゃ、へいたいを はこぶんだって</b>』って。……うそだよね？」<br>フテ猫「……だれが いってた」<br>コユキ「わかんない。みんな」'},{k:'gr',sh:'riku',n:'🕯️ リク',dx:-36,h:'リク「おれも きたぞ！ さかなの おみやげ！<br><br>……みなとでも いってたな。『<b>まおうの みやこに、へいが あつまってる</b>』って。おれは、<b>みて ないから、わかんない</b>って こたえといた」'},{k:'gp',sh:'piko',n:'🔧 ピコ',dx:28,h:'ピコ「ふうしゃ、まわってる！ はぐるまの むき、ばっちり！<br><br>わたしね、ノートを <b>がっこうの かべに はったの</b>。みんなの しっぱいも、どんどん ふえてるよ！」'}];
const n4GN=()=>N4GU.filter(g=>n4Do(g.k)).length;
function n4Guest(i){const f=W3F(),g=N4GU[i];f['n4'+g.k]=1;if(n4GN()<3){w3Say(g.n,w3Face(g.sh),g.h);w3Go();return;}
  n4Pg([{t:g.n,ic:w3Face(g.sh),h:g.h},{t:'🍲 テーブルの まんなか',ic:w3Face('rumama'),pic:'w3:e_station',h:'ソラの おとうさんと、ルルの おかあさんが、ながい テーブルを えきまで はこんで きた。<br><br>「とおくから、おつかれさま！」「スープ、あついよ！」<br><br>さいしょは、はしと はしに わかれて いた ふたつの かぞくが、いまは <b>まんなかで、かたを ならべて</b> いる。<br>ルル「ふるさとが ちがう ひとと、<b>いっしょに すわるの、もう ふつうだね</b>」',b:'▶ つづける'}],()=>{f.n4mukae=1;w3Go();});}
function n4Fin(){const f=W3F();n4Pg([
  {t:'🌙 よるの えき',ic:W3KU,pic:'w3:e_promise',h:'さいごの きしゃが でて いった。ホームに、ふたりだけ。<br><br>クロネコは、ふたつの かけらを だした。フテ猫も、ふたつ だした。<br><br>クロネコ「なあ。<b>しまで、いっしょに くっつけようぜ</b>」<br>フテ猫「……うん」'},
  {t:'🌙 もうひとつ',ic:W3KU,h:'クロネコ「……なあ。おれ、ひろばで……<b>もうひとつ、まちがえたことが ある</b>」<br>フテ猫「ん？」<br><br>クロネコの くちが、ひらいて、とじた。<br>「……<b>なんでもねえ</b>。べんとう、うまかったって いっとけ」<br><br>クロネコの うしろの くろい かげは、もう、<b>おとなの おおきさ</b>だった。'},
  {t:'🌅 くにざかいの みはりだい',ic:'🔭',pic:'w3:e_shadow',h:'あさひが のぼる。ていこくの みはりが、ぼうえんきょうを のぞいた。<br><br>ながく のびた、<b>くろい かげ</b>。ずらりと ならんで、こっちへ のびて くる。<br><br>「あ、あれは……」<br>だれも、ちかくへ <b>みに いかなかった</b>。<br><br>「<b>まおうぐんだ！ みやこの ほうから、こっちへ くるぞ！</b>」',b:'▶ つづく'}],()=>{f.n4end=1;n4Lv(.5);w3Go();SFX.lvl&&SFX.lvl();shiPop(c2Pic('w3:e_shadow')+'<div style="font-size:20px;color:#ffd23f">だい4わ「けいさんどおりの うそ」 おしまい</div><div style="font-size:14px;margin-top:6px;font-weight:normal;line-height:1.7">つぎの おはなし：だい5わ<br><b>もんを あける よる</b><br>ひとつの まちがいが、よっつの くにを うごかす。<br><br><small>えきの クロネコに はなしかけよう</small></div>','#ff9a5a',14000);});}

/* ---------- ひと ---------- */
const n4On=()=>n4Do('go');
W3NPC.push(
 {b2:1,k:'piko',sh:'piko',h:60,x:274,y:-197,n:'🔧 ピコ',on:()=>n4On()&&!n4Do('train')},{b2:1,k:'bolt',sh:'bolt',h:74,x:281,y:-198,n:'🎖️ ボルト',on:()=>n4On()&&!n4Do('train')},
 {b2:1,k:'pk1',sh:'niage',h:72,x:285,y:-205,n:'👨‍🏭 にあげの ひと',on:n4On},{b2:1,k:'pk2',sh:'machi',h:66,x:278,y:-204,n:'👩 まちの ひと',on:n4On},
 {b2:1,k:'gia',sh:'gia',h:76,x:232,y:-247,n:'👑 こうてい ギア',on:()=>n4Do('train')},{b2:1,k:'bolt2',sh:'bolt',h:74,x:227,y:-246,n:'🎖️ ボルト',on:()=>n4Do('train')},
 {b2:1,k:'piko2',sh:'piko',h:60,x:236,y:-245,n:'🔧 ピコ',on:()=>n4Do('train')&&!n4Do('hei')},{b2:1,k:'piko3',sh:'piko',h:60,x:152,y:-376,n:'🔧 ピコ',on:()=>n4Do('golem')},
 {b2:1,k:'km0',sh:'koba',h:70,x:224,y:-243,n:'👨‍🏭 こうばの おじさん',on:()=>n4Do('train')},{b2:1,k:'km1',sh:'pankoba',h:66,x:246,y:-243,n:'👩 パンこうば',on:()=>n4Do('train')},{b2:1,k:'km2',sh:'nunokoba',h:66,x:235,y:-227,n:'🧵 ぬのこうば',on:()=>n4Do('train')},
 {b2:1,k:'gsen',sh:'teisen',h:66,x:216,y:-225,n:'👩‍🔬 せんせい',on:()=>n4Do('train')},{b2:1,k:'koba4',sh:'koba',h:70,x:163,y:-375,n:'👨‍🏭 こうばの おじさん',on:()=>n4Do('golem')},{b2:1,k:'gia4',sh:'gia',h:76,x:157,y:-374,n:'👑 ギア',on:()=>n4Do('golem')&&!n4Do('shard')},
 ...N4GU.map(g=>({b2:1,k:g.k,sh:g.sh,h:60,x:0,y:0,n:g.n,on:()=>!!W3F().n4site})));
Object.assign(N2TALK,{piko:()=>'「きしゃ、もうすぐ でるよ！」',bolt:()=>'「けいさんどおり！ すべて けいさんどおり！」',pk1:()=>n4Do('shard')?'「はぐるま、とりかえたら うごいたよ！」':'「……けいさんどおり、です」',pk2:()=>n4Do('shard')?'「けむりが もどった！ しっぱいって、いえば なおるのね」':'「こまって……ません。けいさんどおり」',gia:()=>n4Do('golem')?'「しっぱい 1ごう。ぼくの、いちばん だいじな ページさ」':'「しっぱい ゼロ！」',bolt2:()=>'「わしの けいさんは、いつも ただしい。……いつもだ」',piko2:()=>'「はの かけた はぐるま、さがして みて」',piko3:()=>'「しっぱい、ひとつ ゲット！」',km0:()=>n4Do('golem')?'「いって、すっきりした」':'「しーっ！」',km1:()=>n4Do('golem')?'「パンも やけるように なったわ」':'「けいさんどおり、よ……」',km2:()=>n4Do('golem')?'「いちばん さいしょが わかれば、なおせるのね」':'「うちじゃ ないの」',gsen:()=>'「となりへ いくたびに、むきが ひっくりかえる。しっぱい、ひとつ ゲット！」',koba4:()=>'「はじめに いうのが、いちばん こわいんだ」',gia4:()=>'「1ごうは、なおして、まちの とけいだいで はたらいて もらうよ」',gk:()=>'「みやこって、あったかいね」',gr:()=>'「みて ない ことは、みて ない！」',gp:()=>'「ふうしゃの はぐるま、みぎ・ひだり・みぎ！」'});

/* ---------- クエスト ---------- */
const n4N=(q,n)=>{const p=G.player,far=(p.y/TS<-170)!==(q[1]<-170);return n2N(q,n);};
MQ.push({n:'けいさんどおりの うそ',steps:[
 {id:'n4_go',t:()=>'かわの みなとの リクに あおう',h:'まぜこぜの むらの ひがし、みずうみの さんばし',nav:()=>n4N([14,-55],'🕯️ リク'),ok:()=>n4Do('go')},
 {id:'n4_port',t:()=>'みなとの クロネコに こえを かけよう',h:'さんばしの さきに いる',nav:()=>n4N([285,-200],'🐾 クロネコ'),ok:()=>n4Do('port')},
 {id:'n4_train',t:()=>{const N=G.n4b;return !N?'きしゃに のろう':N.k==='washi'?(N.hi?'🐉 ドラゴンを よぼう！':'てつの おおワシを たおそう'):'からくりどりを たおそう（のこり '+n4All('w3tori').length+'）';},h:'とりが おりて きた ときが、こうげきの チャンス',nav:()=>G.n4b||n4Pin(S4TA)?null:n4N([270,-198],'🚂 えき'),ok:()=>n4Do('train')},
 {id:'n4_king',t:()=>'こうてい ギアに あおう',h:'おおきな とけいの きゅうでんの まえ',nav:()=>n4N([232,-246],'👑 ギア'),ok:()=>n4Do('king')},
 {id:'n4_mach',t:()=>'とまった きかいを しらべよう（'+n4MN()+'/3）',h:'はが ひとつ かけた はぐるまを さがそう',nav:()=>{const i=[0,1,2].find(i=>!n4Do('m'+i));return i==null?null:n4N(N4M[i],'⚙️ とまった きかい');},ok:()=>n4MN()>=3},
 {id:'n4_school',t:()=>'ためして みる がっこうへ いこう',h:'はぐるまの かんばんの たてもの',nav:()=>n4N([214,-226],'🏫 がっこう'),ok:()=>n4Do('sch')},
 {id:'n4_hei',t:()=>G.n4b?'⚡ サンダーで へいたいを とめよう（のこり '+n4All('w3hei').length+'）':'だいこうじょうへ いこう',h:'⇄ ボタンで まほうを サンダーに。しびれて いる あいだに こうげき！',nav:()=>G.n4b?null:n4N([212,-243],'🏭 だいこうじょう'),ok:()=>n4Do('hei')},
 {id:'n4_in',t:()=>!n4InF()?'だいこうじょうに はいろう':n4Do('d1')?'ふたつめの とびらを あけよう':'はぐるまの とびらを あけよう',h:'となりへ いくたびに、まわる むきが ひっくりかえるよ',nav:()=>!n4InF()?n4N([212,-247],'🏭 いりぐち'):n4N(n4Do('d1')?[153,-362]:[153,-344],'🚪 ハンドル'),ok:()=>n4Do('d2')},
 {id:'n4_core',t:()=>'おくへ すすもう',h:'クロネコが、さきに いって いる',nav:()=>!n4InF()?n4N([212,-247],'🏭 いりぐち'):n4N([157,-374],'🐾 クロネコ'),ok:()=>n4Do('core')},
 {id:'n4_golem',t:()=>{const N=G.n4b;return !N||N.k!=='golem'?'ゴーレムの ところへ もどろう':N.st==='stun'?'⚔️ ダブル ねこスラッシュ！':'ぎゃくに まわそう：'+N4GEAR.map((g,i)=>i<N.g?'✅':g.n).join(' → ');},h:'はぐるまの まえで「ぎゃくに まわす」。⚡サンダーなら とおくからでも まわせる',nav:()=>{const N=G.n4b;if(!n4InF())return n4N([212,-247],'🏭 いりぐち');if(!N)return n4N([157,-373],'⚙️ ゴーレム');if(N.st==='walk'&&N.k==='golem'){const g=N4GEAR[N.g];return g&&n4N([g.x,g.y],'⚙️ '+g.n);}return null;},ok:()=>n4Do('golem')},
 {id:'n4_shard',t:()=>'クロネコの ところへ',h:'だいこうじょうの おく',nav:()=>!n4InF()?n4N([212,-247],'🏭 いりぐち'):n4N([160,-375],'🐾 クロネコ'),ok:()=>n4Do('shard')},
 {id:'n4_site',t:()=>'えきを たてる ばしょを えらぼう',h:'まぜこぜの まちの そとに、たてふだが 3つ（にし・きた・みなみ）。ワープストーンが はやいよ',nav:()=>{const p=G.player;if(p.y/TS<-90||p.x/TS>60)return n4N([-22,-47],'🏠 まぜこぜの まち');const L=N4MS.map(q=>[q,Math.hypot(p.x/TS-q.x,p.y/TS-q.y)]).sort((a,b)=>a[1]-b[1])[0][0];return n4N([L.x,L.y],'🪧 '+L.n);},ok:()=>!!W3F().n4site},
 {id:'n4_mukae',t:()=>'えきで おきゃくさんを むかえよう（'+n4GN()+'/3）',h:'えきの まえに、たびで あった ともだちが きて いる',nav:()=>Object.assign({},n4SP(),{n:'🚉 えき'}),ok:()=>n4Do('mukae')},
 {id:'n4_fin',t:()=>'えきの クロネコと はなそう',h:'ホームの はしに いる',nav:()=>{const q=n4SP();return {x:q.x+100,y:q.y+44,n:'🐾 クロネコ'};},ok:()=>n4Do('end')},
 {id:'n4_end',t:()=>'🎉 だい4わ おしまい！',h:'つぎは だい5わ「もんを あける よる」',nav:()=>null,ok:()=>typeof W3_5!=='undefined'}]});
{const r=w3Resp;w3Resp=function(st){const e=st||'';if(!/^n4_/.test(e))return r(st);n4Purge();G.n4b=null;G.n3b=null;G.n2=null;G.w3sled=0;return /^n4_train$/.test(e)?[[272,-197],'つぎの えきで、ピコに てあてして もらった…']:/^n4_(king|mach|school|hei)$/.test(e)?[[232,-240],'きゅうでんの まえで めが さめた…']:/^n4_(in|core)$/.test(e)?[[157,-341],'だいこうじょうの いりぐちで めが さめた…']:/^n4_(golem|shard)$/.test(e)?[[157,-366],'クロネコ「しっかりしろ！ もう いっかいだ！」']:e==='n4_port'?[[290,-199],'みなとで めが さめた…']:[[-22,-47],'まぜこぜの まちで めが さめた…'];};}

/* ---------- 毎フレーム ---------- */
function n4Tick(dt){if(!S||!S.mq||!G.playing)return;const f=W3F(),st=mqStep(),p=G.player;if(G.n4sl){G.n4sl.t+=dt;if(G.n4sl.t>1.1)G.n4sl=null;}
  if(f.n4site&&!G.n4gp){G.n4gp=1;}if(f.n4site){const q=N4MS[f.n4site-1];for(const g of N4GU){const n=W3NPC.find(o=>o.k===g.k);n.x=q.x+g.dx/TS;n.y=q.y+1.3;}}
  if(G.scene!=='out'||G.dead||G.c2pg)return;S.wv=S.wv||{};if(f.n4train&&!S.wv.w3iron)S.wv.w3iron=1;const N=G.n4b;
  if(N&&!N.end){if(N.k==='train'){if(!n4All('w3tori').length){if(N.w===1){N.w=2;n4Birds(4);toast('🦅 まだ くるぞ！');}else if(N.w===2){N.w=3;setTimeout(()=>{if(G.n4b===N&&!G.dead)n4Washi();},1200);}}}
      else if(N.k==='washi'){if(!w3Mob('w3washi'))G.n4b=null;}
      else if(N.k==='hei'){if(!n4All('w3hei').length){N.end=1;setTimeout(n4HeiWin,700);}else if(!n4Pin(S4C)){const a=w3p(S4C.x,S4C.y),b=w3p(S4C.x+S4C.w,S4C.y+S4C.h),x=clamp(p.x,a.x+34,b.x-34),y=clamp(p.y,a.y+34,b.y-34);if(Math.hypot(x-p.x,y-p.y)<150){p.x=x;p.y=y;if(!G.n4wT||G.t>G.n4wT){G.n4wT=G.t+3;toast('🤖 へいたいを とめないと、いけない！');}}else{n4Purge();G.n4b=null;}}}
      else if(N.k==='golem'){if(!w3Mob('w3golem'))G.n4b=null;else{const q=S4F;p.y=Math.min(p.y,-368*TS+20);}}}
  const again=(k,cond,fn)=>{if(!G.n4b&&cond&&!w3JustWon()&&!G.n4rt){G.n4rt=1;setTimeout(()=>{G.n4rt=0;if(mqStep()===k&&!G.n4b&&!G.c2pg&&!G.dead)fn();},800);}};
  if(st==='n4_train')again(st,n4Pin(S4TA),n4Train);if(st==='n4_golem')again(st,n4InF()&&p.y/TS<-369,n4Golem);
  if(n4InF()){const tx=p.x/TS,ty=(p.y-4)/TS;for(const b of N4BELT)if(ty>=b.y&&ty<b.y+b.h)moveEnt(p,b.v*dt,0,9);
    G.n4vt=(G.n4vt||2)-dt;if(G.n4vt<=0&&ty<-350&&ty>-365){G.n4vt=2.3;for(const v of N4VENT)if(Math.random()<.7){const q=w3p(...v);addWarn({x:q.x,y:q.y,r:34,t:1.1,max:1.1,dmg:maxHp()*.07,col:'255,200,150'});}}}
}
{const u=update;update=function(dt){u(dt);try{n4Tick(dt);}catch(e){if(!G._n4t){G._n4t=1;console.warn('n4Tick',e);}}};}

/* ---------- ボタン ---------- */
function n4Action(){if(!S||!S.mq||G.scene!=='out')return null;const f=W3F(),st=mqStep(),p=G.player,at=(q,r)=>w3d(w3p(...q),r),N=G.n4b;if(!/^n4_/.test(st||'')&&!f.n4go)return null;
  if(N){if(N.end)return null;if(N.k==='washi'&&N.hi)return {l:'🐉 ドラゴンを よぶ',f:()=>{const m=w3Mob('w3washi');if(!m||N.cl)return;N.cl=1;const P=curPet();toast('🐉 '+((P&&P.name)||'ドラゴン')+'、たのむ！');n2Fly(m.x,m.y-40,()=>{N.cl=0;if(G.n4b!==N)return;N.hi=0;const g=G.player;m.x=clamp(g.x+(m.x>g.x?70:-70),S4T.x*TS+30,(S4T.x+S4T.w)*TS-30);m.y=g.y;m.at={st:'rest',t:6.5,a:0,fall:1};G.shake=.5;floatText(m.x,m.y-110,'おちて きた！ いまだ！','#9fff9f',18);});}};
    if(N.k==='golem'){if(N.st==='stun'&&!N.sl&&w3d(w3Mob('w3golem')||p,330))return {l:'⚔️ ダブル ねこスラッシュ',f:n4Slash};if(N.st==='walk')for(const [i,g] of N4GEAR.entries())if(i>=N.g&&at([g.x,g.y+1],64))return {l:'⚙️ ぎゃくに まわす',f:()=>{swing();n4Turn(i);}};}return null;}
  if(st==='n4_go'&&at([14,-55],84))return {l:'💬 リク',f:n4Go};
  if(st==='n4_port'&&at(N4.kuro0,90))return {l:'💬 クロネコ',f:n4Port};
  if(st==='n4_train'&&at([270,-198],110))return {l:'🚂 きしゃに のる',f:n4Ride};
  if(st==='n4_king'&&at(N4.king,96))return {l:'💬 ギア',f:n4King};
  if(st==='n4_mach')for(let i=0;i<3;i++)if(!n4Do('m'+i)&&at([N4M[i][0],N4M[i][1]+1],70))return {l:'🔍 しらべる',f:()=>n4Mach(i)};
  if(st==='n4_school'&&at([214,-226],84))return {l:'🏫 がっこう',f:n4School};
  if(st==='n4_hei'&&at([212,-243],190))return {l:'⚔️ ちかづく',f:n4Hei};
  if(f.n4hei&&at([212,-248],92))return {l:'🏭 はいる',f:()=>n2Tele(...N4.in0,'up')};
  if(n4InF()){if(!f.n4d1&&at(N4.p1,72))return {l:'🖐️ ハンドル',f:()=>n4Quiz('d0',()=>{f.n4d1=1;G.shake=.5;noise(.8,.2,300);banner('🚪 とびらが あいた！');w3Go();})};
    if(!f.n4d2&&at(N4.p2,72))return {l:'🖐️ ハンドル',f:()=>n4Quiz('d1',()=>{f.n4d2=1;G.shake=.5;noise(.8,.2,300);banner('🚪 とびらが あいた！');w3Go();})};
    if(st==='n4_core'&&at([157,-377],150))return {l:'💬 クロネコ',f:n4Core};if(st==='n4_shard'&&at([160,-376],110))return {l:'💬 クロネコ',f:n4Shard};
    if(at([157,-339],52))return {l:'🚪 そとへ',f:()=>n2Tele(212,-245,'down')};if(f.n4golem&&at([157,-368],50))return {l:'🚪 そとへ',f:()=>n2Tele(212,-245,'down')};}
  if(st==='n4_site')for(let i=0;i<3;i++)if(at([N4MS[i].x,N4MS[i].y+1],72))return {l:'🪧 ここを みる',f:()=>n4SiteAsk(i)};
  if(st==='n4_mukae'){const q=n4SP();let b=-1,bd=70;N4GU.forEach((g,i)=>{const d=Math.hypot(p.x-q.x-g.dx,p.y-q.y-44);if(!n4Do(g.k)&&d<bd){bd=d;b=i;}});if(b>=0)return {l:'👋 むかえる',f:()=>n4Guest(b)};}
  if(st==='n4_fin'){const q=n4SP();if(w3d({x:q.x+100,y:q.y+44},76))return {l:'💬 クロネコ',f:n4Fin};}
  return null;}
{const a=c2Action;c2Action=function(){const q=n4Action();return q||a();};
 const fa=findAction;findAction=function(){const N=G.n4b;if(!N)return fa();return n4Action()||{l:'こうげき',f:()=>{const m=nearestMob(80);if(m)faceTo(m.x,m.y);swing();}};};
 const cy=n3CamY;n3CamY=function(){const N=G.n4b,k=N&&N.k==='golem'?1.15:N&&N.k==='washi'?.6:0;G.n4cy=(G.n4cy||0)+(k-(G.n4cy||0))*.06;return cy()+(G.n4cy<.01?0:G.n4cy*Math.min(96,G.vh*.24));};}

/* ---------- え を かく ---------- */
function n4Gear(c,g,x,y,w,rot,on){const im=w3Im('p_'+g.p);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y,w*.4,w*.1,0,0,7);c.fill();c.fillStyle='#3a3038';c.fillRect(x-8,y-w*.55,16,w*.55);c.save();c.translate(x,y-w*.62);if(on){c.shadowColor=g.c;c.shadowBlur=16;}c.rotate(rot);if(im)c.drawImage(im,-w/2,-w/2,w,w*im.naturalHeight/im.naturalWidth);else{c.fillStyle=g.c;c.beginPath();c.arc(0,0,w*.4,0,7);c.fill();}c.restore();w3Lbl(c,x,y+14,(on?'✅ ':'')+g.n,'#fff',12);}
function n4Rail(c,x0,x1,y){c.fillStyle='#5a4634';for(let x=x0;x<x1;x+=18)c.fillRect(x,y-9,9,18);c.fillStyle='#8a8a94';c.fillRect(x0,y-7,x1-x0,3);c.fillRect(x0,y+4,x1-x0,3);}
function n4TrainDraw(c,x,y,n){const a=w3Im('p_e_loco'),b=w3Im('p_e_car');let X=x;if(a){const w=170,h=w*a.naturalHeight/a.naturalWidth;c.drawImage(a,X,y-h,w,h);X+=w-6;}if(b)for(let i=0;i<n;i++){const w=150,h=w*b.naturalHeight/b.naturalWidth;c.drawImage(b,X,y-h,w,h);X+=w-4;}}
function n4Layer(c,L){if(!S||!S.mq||G.scene!=='out')return;const p=G.player,f=W3F(),st=mqStep(),T0=G.t||0,vis=q=>Math.abs(q.x-p.x)<G.vw*.75+240&&Math.abs(q.y-p.y)<G.vh*.75+440,add=(q,fn,dy)=>{if(vis(q))L.push({y:q.y+(dy||0),f:fn});};
  if(p.y/TS<-180&&p.y/TS>-275&&p.x/TS>190&&p.x/TS<310){
    for(const [x0,x1,y] of [[262,290,-194.5],[205,261,-223]]){const q=w3p(clamp(p.x/TS,x0,x1),y);if(vis(q))L.push({y:-1e9,f:()=>n4Rail(c,x0*TS,x1*TS,y*TS+16)});}
    if(st!=='n4_train'||!n4Pin(S4TA)){const q=w3p(268,-194);add(q,()=>n4TrainDraw(c,q.x-190,q.y+6,1),-2);if(f.n4train){const r=w3p(246,-222);add(r,()=>n4TrainDraw(c,r.x-230,r.y-6,2),-2);}}
    for(const b of N4B){const q=w3p(b.x,b.y);add(q,()=>w3Prop(c,b.p,q.x,q.y,b.w));if(b.p==='e_fac'&&vis(q)&&(f.n4golem||b.x===251))L.push({y:q.y+400,f:()=>{for(let k=0;k<5;k++){const u=(T0*.25+k*.2)%1;c.fillStyle=`rgba(235,235,240,${.5*(1-u)})`;c.beginPath();c.arc(q.x-40+u*70+Math.sin(k+T0)*5,q.y-b.w*1.02-u*110,10+u*22,0,7);c.fill();}}});}
    N4M.forEach(([x,y],i)=>{const q=w3p(x,y);add(q,()=>{w3Prop(c,'e_mach',q.x,q.y,84);if(st==='n4_mach'&&!n4Do('m'+i))w3Lbl(c,q.x,q.y-88+Math.sin(T0*4)*3,'❗','#ffe28a',18);});});
    if(/^n4_(king|mach|school)$/.test(st)&&n4MN()>1){const q=w3p(238,-232);add(q,()=>w3HisoDraw(c,q.x,q.y,58,'けいさんどおり…'));}}
  if(n4Pin(S4TA)){L.push({y:-1e9,f:()=>{const x0=G.cam.x-40,y0=G.cam.y-40,w=G.vw+80,h=G.vh+80,off=(T0*420)%640;c.fillStyle='#e8eff6';c.fillRect(x0,y0,w,h);const HB=Math.max(780,h*1.12),BG=w3BgX(c,'b_yuki',x0,y0,w,h,T0*420,(S4T.y+S4T.h/2)*TS+14-HB*.46,HB);if(!BG){c.fillStyle='rgba(150,180,210,.35)';for(let k=-1;k<w/160+2;k++)for(let j=0;j<h/90+1;j++){const X=Math.floor(x0/160)*160+k*160+((off*(1+((j*7)%3)*.0))%160),Y=Math.floor(y0/90)*90+j*90;c.fillRect(X+((j*53)%120),Y+((j*31)%60),70,4);}}
      const ry=(S4T.y+S4T.h)*TS+20;c.fillStyle='#5a4634';for(let k=-2;k<w/26+2;k++)c.fillRect(Math.floor(x0/26)*26+k*26+(off%26),ry-10,12,24);c.fillStyle='#8a8a94';c.fillRect(x0,ry-6,w,4);c.fillRect(x0,ry+8,w,4);
      const tr=w3Im('p_stump');if(!BG)for(let j=0;j<2;j++){const Y=j?ry+110:S4T.y*TS-60,o=(T0*420+j*200)%360;for(let k=-1;k<w/360+2;k++){const X=Math.floor(x0/360)*360+k*360+o;c.fillStyle='rgba(90,120,150,.25)';c.beginPath();c.ellipse(X,Y,30,8,0,0,7);c.fill();c.fillStyle='#3a5a4a';c.beginPath();c.moveTo(X-26,Y);c.lineTo(X,Y-78);c.lineTo(X+26,Y);c.fill();c.fillStyle='#f4f9ff';c.beginPath();c.moveTo(X-13,Y-40);c.lineTo(X,Y-78);c.lineTo(X+13,Y-40);c.fill();}}
      const im=w3Im('p_e_roof'),cw=14*TS,b=Math.sin(T0*18)*1;for(let k=0;k<3;k++){const X=S4T.x*TS+k*cw,Y=S4T.y*TS-6+b;c.fillStyle='#2a2028';c.fillRect(X,Y+S4T.h*TS-2,cw,22);if(im)c.drawImage(im,X+2,Y,cw-4,S4T.h*TS+12);else{c.fillStyle='#a8683a';c.fillRect(X+2,Y,cw-4,S4T.h*TS+12);}if(k){c.fillStyle='#4a4a52';c.fillRect(X-9,Y+46,18,36);}}
      for(let k=0;k<7;k++){const u=(T0*.7+k/7)%1;c.fillStyle=`rgba(230,230,235,${.4*(1-u)})`;c.beginPath();c.arc(S4T.x*TS-60+u*1500,S4T.y*TS-60-Math.sin(u*3)*50,18+u*46,0,7);c.fill();}}});}
  if(n4InF()){L.push({y:-1e9,f:()=>{for(let y=S4F.y;y<S4F.y+S4F.h;y++)for(let x=S4F.x;x<S4F.x+S4F.w;x++){if(objs[idx(x,y)]||tiles[idx(x,y)]!==T.CAVE)continue;if(Math.abs(x*TS-p.x)>G.vw*.7||Math.abs(y*TS-p.y)>G.vh*.85)continue;if(w3Tx('g_factory'))continue;c.fillStyle=(x+y)&1?'#6a5a58':'#5e504f';c.fillRect(x*TS,y*TS,TS,TS);c.fillStyle='rgba(255,200,150,.16)';c.fillRect(x*TS+3,y*TS+3,3,3);c.fillRect(x*TS+26,y*TS+26,3,3);}
      for(const b of N4BELT){const X=144*TS,W=27*TS,Y=b.y*TS,H=b.h*TS;c.fillStyle='#2e2a32';c.fillRect(X,Y,W,H);c.fillStyle='#c8883a';c.fillRect(X,Y,W,3);c.fillRect(X,Y+H-3,W,3);c.strokeStyle='rgba(255,210,120,.55)';c.lineWidth=4;const s=Math.sign(b.v),o=(T0*Math.abs(b.v))%48;c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();for(let k=-1;k<W/48+1;k++){const x=X+k*48+(s>0?o:48-o);c.beginPath();c.moveTo(x-8*s,Y+14);c.lineTo(x+8*s,Y+H/2);c.lineTo(x-8*s,Y+H-14);c.stroke();}c.restore();}
      for(const v of N4VENT){const q=w3p(...v);c.fillStyle='#1e1a22';c.beginPath();c.ellipse(q.x,q.y,18,11,0,0,7);c.fill();c.strokeStyle='#b8743a';c.lineWidth=3;c.stroke();}}});
    for(const [k,y,d] of [['d1',-348,N4.p1],['d2',-365,N4.p2]]){if(!f['n4'+k]){const q={x:157*TS,y:y*TS+20};add(q,()=>w3Prop(c,'e_door',q.x,q.y,132));}const r=w3p(...d);add(r,()=>{w3Prop(c,'e_lever',r.x,r.y,50);if(!f['n4'+k])w3Lbl(c,r.x,r.y+14,'🖐️ ハンドル','#ffe28a',12);});}
    for(const [k,x,y,w] of [['e_mach',149,-343,80],['e_mach',165,-343,80],['e_fire',145,-368,86],['e_fire',170,-368,86],['e_pipe',148,-364,64],['e_pipe',167,-364,64],['e_lever',157,-383.5,64]]){const q=w3p(x,y);add(q,()=>w3Prop(c,k,q.x,q.y,w));}
    const N=G.n4b;N4GEAR.forEach((g,i)=>{const q=w3p(g.x,g.y+(i===1?.6:0)),on=N&&N.k==='golem'?i<N.g||N.st==='stun':f.n4golem;add(q,()=>n4Gear(c,g,q.x,q.y,82,T0*(on?-2.4:N?1.6:0)*(i%2?-1:1),on));});
    if(/^n4_(in|core)$/.test(st)||f.n4golem&&!f.n4shard){const q=w3p(157,-379);add({x:q.x,y:q.y-6},()=>{const B=BOSSIMG.w3golem;if(!B)return;const m=B.s['xw3golem6'],w=310,h=w*360/380;c.drawImage(B.img,m[0],m[1],m[2],m[3],q.x-w/2,q.y-h,w,h);});}
    if(G.n4sl){const a=G.n4sl;L.push({y:p.y+7000,f:()=>{const u=clamp((a.t-.35)/.35,0,1),R=190;if(u<=0)return;c.save();c.globalAlpha=1-clamp((a.t-.8)/.3,0,1);c.lineCap='round';for(const [s,col] of [[1,'#ffb03f'],[-1,'#5ac8ff']])for(const [lw,cl] of [[26,col],[10,'#fff']]){c.strokeStyle=cl;c.lineWidth=lw;c.beginPath();c.moveTo(a.x-R*s,a.y-R*.7);c.lineTo(a.x-R*s+2*R*s*u,a.y-R*.7+1.4*R*u);c.stroke();}c.restore();}});}}
  if(p.y/TS<-15&&p.y/TS>-95&&p.x/TS<40&&p.x/TS>-75){
    if(st==='n4_site')N4MS.forEach(s0=>{const q=w3p(s0.x,s0.y);add(q,()=>{w3Prop(c,'sign',q.x,q.y,58);w3Lbl(c,q.x,q.y+16,s0.n,'#ffe28a',12);});});
    if(f.n4site){const b=n4SP();if(vis(b))L.push({y:-1e9,f:()=>n4Rail(c,b.x-8*TS-16,b.x+8*TS+16,b.y+82)});add(b,()=>{w3Prop(c,'e_stn',b.x-40,b.y,190);w3Lbl(c,b.x-40,b.y-150,'🚉 みやこの えき','#ffe28a',12);});const w=w3p(N4MS[f.n4site-1].x+5,N4MS[f.n4site-1].y-1);add(w,()=>w3Prop(c,'e_mill',w.x,w.y,150));add({x:b.x,y:b.y+92},()=>n4TrainDraw(c,b.x-250,b.y+92,1));}
    if(st==='n4_fin'){const q=n4SP();add({x:q.x+142,y:q.y+36},()=>w3HisoDraw(c,q.x+142,q.y+36,60,''));}}
}
{const cl=c2CastleL;c2CastleL=function(c,L){try{n4Layer(c,L);}catch(e){if(!G._n4d){G._n4d=1;console.warn('n4Layer',e);}}cl(c,L);};}
{const s=isSolid;isSolid=function(tx,ty){if(S&&S.ch3&&S.mq){const f=S.mq.f||{};
    if(ty<-185&&ty>-268&&tx>200&&tx<300){for(const b of N4B)if(tx>=b.x-b.s[0]&&tx<=b.x+b.s[0]&&ty>=b.y-b.s[1]&&ty<=b.y)return true;for(const q of N4M)if(ty===q[1]&&Math.abs(tx-q[0])<=1)return true;}
    if(ty<-336&&tx>=140&&tx<174){if(tx>=155&&tx<=158){if(!f.n4d1&&(ty===-348||ty===-349))return true;if(!f.n4d2&&(ty===-365||ty===-366))return true;}if(ty===-343&&(tx===149||tx===165))return true;for(const g of N4GEAR)if(tx===g.x&&ty===g.y)return true;}
    if(f.n4site&&ty>-75&&ty<-28){const q=N4MS[f.n4site-1];if(ty>=q.y-1&&ty<=q.y&&tx>=q.x-4&&tx<=q.x+1)return true;if(ty===q.y-1&&Math.abs(tx-q.x-5)<=1)return true;}}
  return s(tx,ty);};}
Object.assign(window.__w3,{N4,N4M,N4MS,N4GEAR,N4GU,N4DQ,n4b:()=>G.n4b,n4lk:()=>G.n4lk,n4SP,n4All,findAction:()=>findAction(),isSolid:(x,y)=>isSolid(x,y),castSpell:()=>castSpell(),curSpell:()=>curSpell()});
