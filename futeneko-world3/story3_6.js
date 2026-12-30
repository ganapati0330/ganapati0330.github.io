'use strict';
/* =====================================================================
   だい3しょう さいごの おはなし だい6わ「うわさの まおう」
   story3_5.js の あとに 読みこむ。よつかど島・四つの こころ・
   クロネコを うごかす ばめん・さいごの たたかい・とうちゃんの てがみ。
   ===================================================================== */
const W3_6=1;
Object.assign(W3SH,{umidai:W3IMG+'umidai_sheet.webp'+W3V});
const n6Do=k=>!!W3F()['n6'+k];

/* ---------- 地図：よつかど島（うみの まんなか）と、さいごの そら ---------- */
const S6I={x:224,y:66,w:52,h:44},S6S={x:330,y:78,w:26,h:14};
const N6={table:[250,83],dock:[250,103],land:[250,96],riku:[14,-55],hold:[248,89],tiny:[257,93],sky:[343,89],sboss:[343,83.6],boss:[250,80]};
const N6G=[{k:'fubuki',n:'フブキ',x:237,y:87,s:'w3kita',w:'w_flagB'},{k:'tobiuo',n:'トビウオ',x:263,y:87,s:'w3umi',w:'w_flagN'},{k:'bolt',n:'ボルト',x:250,y:76,s:'w3tetu',w:'w_flagR'}];
const N6CH=[{x:243,y:82,k:'king',n:'👑 おうさま'},{x:257,y:82,k:'yukino',n:'👑 ユキノ'},{x:243,y:88,k:'umidai',n:'👑 うみの だいひょう'},{x:257,y:88,k:'gia',n:'👑 ギア'}];
{const _g=genMap;genMap=function(){_g();const R=mulberry32(60606),set=(x,y,t,o,d)=>{if(!inMap(x,y))return;const i=idx(x,y);tiles[i]=t;objs[i]=o||0;deco[i]=d||0;};
  for(let y=S6I.y;y<S6I.y+S6I.h;y++)for(let x=S6I.x;x<S6I.x+S6I.w;x++){const d=((x-250)/21)**2+((y-85)/14.5)**2,e=((x-250)/11.5)**2+((y-85)/7.2)**2;if(d>1.16)continue;if(d>1){set(x,y,T.SAND);continue;}if(e<=1){set(x,y,T.STONE);continue;}const path=Math.abs(x-250)<=1&&y>85;set(x,y,path?T.PATH:T.GRASS,!path&&d>.86&&R()<.3?O.TREE:0,!path&&R()<.22?1:0);}
  for(let y=97;y<=105;y++)for(let x=249;x<=251;x++)set(x,y,y<100?T.PATH:T.BRIDGE);
  for(let y=S6S.y;y<S6S.y+S6S.h;y++)for(let x=S6S.x;x<S6S.x+S6S.w;x++)set(x,y,T.BRIDGE);
};}
AREAS.unshift({x:S6I.x,y:S6I.y,w:S6I.w,h:S6I.h,name:'よつかど島'},{x:S6S.x,y:S6S.y,w:S6S.w,h:S6S.h,name:'しまの そら'});
const n6R=(x,y)=>inRect(x,y,S6I)||inRect(x,y,S6S),n6I=()=>n4Pin(S6I),n6S=()=>n4Pin(S6S);
{const z=zoneAt;zoneAt=function(x,y){return n6R(x,y)?null:z(x,y);};const n=noWild;noWild=function(x,y){return n6R(x,y)||n(x,y);};const a=areaLv;areaLv=function(x,y){return n6R(x,y)?30:a(x,y);};
 const s=seaSpawn;seaSpawn=function(dt){if(G.player&&S&&S.ch3&&(n6I()||n6S()))return;return s(dt);};}
WARPP.w3isle=[250,97,'よつかど島'];
ITEMS.yusha_tate={n:'ゆうしゃの たて',ic:'🛡️',cat:'s',def:44,mag:6,req:20};

/* ---------- かげの へいと うわさの まおう ---------- */
MOB.w3kage=n5MB('かげの へい',{r:15,spd:78,lv:30,exp:80});MOB.w3kageB=n5MB('おおきな かげ',{r:22,spd:84,lv:30,exp:220});MOB.w3uwasa=n5MB('うわさの まおう',{sc:3,r:52,spd:26,lv:32,exp:5000,g:[2000,3000],drop:[['herb',5]]});
w3BossSheet('w3kage','boss_kage',260,260,.4);w3BossSheet('w3kageB','boss_kage',260,260,.6);w3BossSheet('w3uwasa','boss_uwasa',380,360,.62);
const n6RE=/^w3(kage|kageB|uwasa)$/,n6K=()=>G.monsters.filter(m=>/^w3kageB?$/.test(m.type)&&m.hp>0),n6U=()=>G.monsters.find(m=>m.type==='w3uwasa'&&m.hp>0);
function n6Purge(){G.monsters=G.monsters.filter(m=>!n6RE.test(m.type));}
const n6GN=()=>N6G.filter((g,i)=>n6Do('g'+i)).length;
function n6Kage(t,x,y,h,dm,g){const m=n3Up(t,x,y,h,dm);if(m){m.at={st:'walk',t:rnd(.8,2.2),n:0};m.n6g=g;}return m;}
function n6ArmyGo(){if(G.n6b)return;G.n6b={k:'army',sup:4,fin:0};N6G.forEach((g,i)=>{if(n6Do('g'+i))return;[[-2.4,0],[2.4,0],[0,-2],[0,2.2]].forEach(([a,b])=>n6Kage('w3kage',g.x+a,g.y+b,3.2,.5,i));});if(n6GN()>=3)return n6Final3();SFX.boss&&SFX.boss();banner('⚔️ かげの わを やぶれ！');}
function n6BigGo(){if(n6U())return;const m=n3Up('w3uwasa',...N6.boss,52,.6);if(!m)return;m.at={st:'walk',t:1.8,n:0};G.n6b={k:'big',ph:0,st:'shut',t:6,c:0};G.shake=.8;SFX.boss&&SFX.boss();banner('⚔️ うわさの まおう');}
function n6SkyGo(){if(n6U())return;const m=n3Up('w3uwasa',...N6.sboss,60,.75);if(!m)return;m.at={st:'walk',t:1.6,n:0};G.n6b={k:'sky',ph:0,st:'fly',t:5.5};G.shake=.6;SFX.boss&&SFX.boss();banner('⚔️ さいごの たたかい');}
const n6Open=()=>G.n6b&&(G.n6b.st==='open'||G.n6b.st==='stun');
function n6Allow(m,d){const N=G.n6b;if(!N||N.end)return 0;if(m.type!=='w3uwasa')return d;if(!n6Open())return 0;const L=N.k==='big'?[.75,.5,.25,.04]:[.68,.36,.03];return Math.min(d,Math.max(0,Math.floor(m.hp-m.maxHp*L[Math.min(N.ph,L.length-1)])));}
{const d0=dealDamage;dealDamage=function(m,dmg,ang,kb,o){if(!n6RE.test(m.type))return d0(m,dmg,ang,kb,o);const N=G.n6b;if(!N||N.end)return;const d=n6Allow(m,dmg);if(d<=0){const now=performance.now();if(!m.bt||now-m.bt>1100){m.bt=now;floatText(m.x,m.y-150,n6Open()?(N.k==='sky'?'いまだ！ ダブル ねこスラッシュ！':'くちが とじていく……！'):N.k==='sky'?'たてで はねかえそう！':'くちが しゃべって いて、きかない！','#e0c8ff',14);}return;}return d0(m,Math.max(1,Math.round(d)),ang,m.type==='w3uwasa'?0:kb,o);};
 const h=applyHit;applyHit=function(m,dmg,ang,kb,...a){if(!n6RE.test(m.type))return h(m,dmg,ang,kb,...a);const N=G.n6b;if(!N||N.end||m.hp<=0)return;
   if(m.type!=='w3uwasa'){if(m.hp-dmg<=0){m.hp=0;G.monsters=G.monsters.filter(o=>o!==m);SFX.crit&&SFX.crit();for(let k=0;k<20;k++)burst(m.x+rnd(-16,16),m.y-rnd(0,50),k%2?'#6a4a9a':'#ffe28a',2);gainExp(Math.round(needExp(S.lv|0)*.012));return;}return h(m,dmg,ang,kb,...a);}
   const d=n6Allow(m,dmg);if(d<=0)return;h(m,d,ang,0,...a);
   if(N.k==='big'&&m.hp<=m.maxHp*[.75,.5,.25,.04][N.ph]+1.5){N.ph++;SFX.crit&&SFX.crit();G.shake=.4;if(N.ph>=4){n6BigEnd(m);return;}N.st='shut';N.t=6.5;m.at={st:'walk',t:1.4,n:0};floatText(m.x,m.y-170,'グ、ググ……！','#e0c8ff',18);}};}
{const q=setStatus;setStatus=function(k){if(G.n6b)return;q(k);};}
/* うごき */
function n6KageAI(m,dt){const p=G.player,d=MOB[m.type],A=m.at,B=m.type==='w3kageB';A.t-=dt;const dx=p.x-m.x,dy=p.y-m.y,L=Math.hypot(dx,dy)||1;
  if(A.st==='walk'){m.w3f=[1,0,2,0][Math.floor(G.t*7+m.home.x)%4];if(m.n6g!=null&&L>200){const g=w3p(N6G[m.n6g].x,N6G[m.n6g].y),a=Math.atan2(m.y-g.y,m.x-g.x)+dt*.5,r=78;const tx=g.x+Math.cos(a)*r,ty=g.y+Math.sin(a)*r*.8;m.dir=g.x>m.x?1:-1;m.x+=(tx-m.x)*Math.min(1,dt*4);m.y+=(ty-m.y)*Math.min(1,dt*4);return;}
    m.dir=dx>0?1:-1;const a=Math.atan2(dy,dx)+(L>90?Math.sin(m.home.x+G.t*.6)*.6:0);if(L>(B?56:40))moveEnt(m,Math.cos(a)*d.spd*dt,Math.sin(a)*d.spd*dt,9);
    if(A.t<=0&&L<(B?110:76)){A.st='prep';A.t=.82;addWarn({x:p.x,y:p.y-4,r:B?42:27,t:A.t,max:A.t,dmg:d.atk,col:'190,110,255'});}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='hit';A.t=.4;}}else{m.w3f=4;if(A.t<=0){A.st='walk';A.t=rnd(1.3,2.6);}}}
function n6UwaAI(m,dt){const N=G.n6b,p=G.player,d=MOB.w3uwasa,A=m.at;m.dir=-1;const W=(x,y,r,t,q)=>addWarn({x,y,r,t,max:t,dmg:d.atk*(q||1),col:'190,90,255'});
  const sky=N.k==='sky',home=w3p(...(sky?N6.sboss:N6.boss)),hx=sky?p.x+Math.sin(G.t*.7)*56:home.x+Math.sin(G.t*.5)*110;if(sky&&N.st!=='fly')m.x+=(p.x-m.x)*Math.min(1,dt*1.6);if(n6Open()){m.w3f=6;return;}A.t-=dt;if(A.st==='walk'&&N.st!=='charge'){m.x+=(hx-m.x)*Math.min(1,dt*1.2);m.y+=(home.y-m.y)*Math.min(1,dt*2);}
  if(N.st==='charge'){m.w3f=5;return;}
  if(A.st==='walk'){m.w3f=[0,1,7,2][Math.floor(G.t*3)%4]===7?0:[0,1,0,2][Math.floor(G.t*3)%4];
    if(A.t<=0){A.n++;const k=A.n%3,cl=(x,y)=>sky?[clamp(x,S6S.x*TS+20,(S6S.x+S6S.w)*TS-20),clamp(y,(S6S.y+8.6)*TS,(S6S.y+S6S.h)*TS-10)]:[x,y];
      if(k===1){A.st='prep';A.t=1;W(p.x,p.y-4,54,1);}
      else if(k===2){A.st='cry';A.t=1.2;for(let i=0;i<5;i++)W(...cl(p.x+(i?rnd(-170,170):0),p.y+(i?rnd(-90,90):0)),32,1.05+i*.14,.6);floatText(m.x,m.y-180,'ひそひそ……ひそひそ……','#d8c0ff',15);}
      else{A.st='cry';A.t=1.3;const a0=rnd(0,6);for(let i=0;i<7;i++){const a=a0+i/7*6.283;W(...cl(p.x+Math.cos(a)*92,p.y+Math.sin(a)*72),30,1.2,.6);}floatText(m.x,m.y-180,'「むりだ！」「むりだ！」','#d8c0ff',15);}}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='slam';A.t=.7;G.shake=.35;noise(.3,.22,300);}}
  else if(A.st==='slam'){m.w3f=4;if(A.t<=0){A.st='walk';A.t=rnd(1.2,1.9);}}
  else{m.w3f=5;if(A.t<=0){A.st='walk';A.t=rnd(1.2,1.9);}}}
{const _u=updateBoss;updateBoss=function(m,dt){if(!n6RE.test(m.type))return _u(m,dt);const N=G.n6b;if(!m.at)m.at={st:'walk',t:1,n:0};if(!N||G.dead||N.end||G.c2pg){m.w3f=m.type==='w3uwasa'?(N&&N.end?7:0):0;return;}m.type==='w3uwasa'?n6UwaAI(m,dt):n6KageAI(m,dt);};
 const k=musSpecial;musSpecial=function(){if(G.n6b&&!G.n6b.end)return 'res';return k();};
 const t=n3KuT;n3KuT=function(){const N=G.n6b;if(!N)return t();if(N.k==='big')return n6Open()?n6U():null;const p=G.player;return n6K().filter(m=>Math.hypot(m.x-p.x,m.y-p.y)<230).sort((a,b)=>Math.hypot(a.x-KU.x,a.y-KU.y)-Math.hypot(b.x-KU.x,b.y-KU.y))[0]||null;};
 const a=w3KuAt;w3KuAt=function(){const st=mqStep(),p=G.player;if(!/^n6_/.test(st||''))return a();if(st==='n6_start')return w3p(17,-55);if(st==='n6_isle')return n6I()?w3p(252,98):null;if(st==='n6_army'||st==='n6_big')return n6I()?'fight':null;
   if(st==='n6_help'){const q=w3p(...N6.hold);return {x:q.x+128-(G.n6h||0)*46,y:q.y+4};}if(st==='n6_shield')return n6I()?{x:p.x-42,y:p.y+8}:null;if(st==='n6_tiny')return w3p(253,94);if(st==='n6_who')return w3p(252,87);return null;};}

/* ---------- 1. むかえに いく ---------- */
const n6Pg=(L,cb)=>c2Pages(L,cb),n6Heal=()=>{S.hp=maxHp();S.mp=maxMp();},n6T=(x,y,d)=>{G.player.boat=false;G.riding=false;n2Tele(x,y,d);setTimeout(w3Go,700);};
function n6Start(){const f=W3F();n6Pg([
  {t:'⛵ しまへ いく あさ',ic:w3Face('riku'),h:'かわの みなとに、よっつの くにの ふねが ならんで いた。<br><br>みんな、<b>べんとう</b>を もって いる。ひとも、まぞくも、きのうまで てきだった へいも。<br><br>おじいさん「ほれ、ふたりぶんじゃ。……<b>ゆうめしまでに、かえって こいよ</b>」<br>フテ猫「……うん」'},
  {t:'🐾 クロネコ',ic:W3KU,h:'クロネコは、ふねの へさきで、じっと うみを みて いた。<br><br>フテ猫「……どうした」<br>クロネコ「……なんでもねえ」<br><br>マントの すそを、ぎゅっと にぎって いる。',b:'▶ よつかど島へ'}],()=>{f.n6start=1;S.wv=S.wv||{};S.wv.w3isle=1;n6Heal();n6T(...N6.dock,'up');});}
function n6Isle(){const f=W3F();n6Pg([
  {t:'🏝️ よつかど島',ic:w3Face('king'),pic:'w3:u_island',h:'むかし、くにどうしの けんかで、<b>ゆうしゃの たて</b>が よっつに われた しま。<br><br>まるい いしの だいと、からっぽの いすが よっつ。<br><br>おうさま「さあ、よっつの かけらを……」<br><br>その とき、そらの うずが、ぐるりと まわった。'},
  {t:'🌑 きいた ことの ある こえ',ic:'🌑',h:'いちばん おおきな くちが、ひらいた。<br><br><b style="font-size:19px;color:#6a3a9a">「まおうの こに、ゆうしゃは むりだ！」</b><br><br>あの はるの ひ、ひろばで きいた ことば。<br><b>クロネコの、こえだった。</b><br><br>みんなが、クロネコを みた。'},
  {t:'🐾 ……',ic:W3KU,h:'クロネコの くちが、うごいた。でも、こえに ならない。<br><br>フテ猫は、クロネコの まえに たった。<br>「……<b>あとで きく</b>。いまは」<br><br>くろい うずから、かげの まものが あふれだした！'},
  {t:'⚔️ むかえに いく',ic:W3FU,pic:'w3:u_army',h:'かげの わに、フブキたちが かこまれて いる！<br><br>きのうまで てきだった、よっつの くにの へいが、<b>せなかを あわせて</b> たたかって いた。<br><br>フテ猫「……<b>むかえに いく</b>」<br><br><small>💡 3つの わの かげを たおして、「むかえに いく」。たすけた なかまは、いっしょに たたかって くれるよ</small>',b:'▶ いくぞ！'}],()=>{f.n6isle=1;n6Heal();w3Go();setTimeout(n6ArmyGo,600);});}
function n6Join(i){const f=W3F(),g=N6G[i];f['n6g'+i]=1;SFX.lvl&&SFX.lvl();const q=w3p(g.x,g.y);for(let k=0;k<24;k++)burst(q.x+rnd(-50,50),q.y-rnd(0,60),'#ffe28a',2);floatText(q.x,q.y-96,['「また、たすけられたな。……いくぞ、みなのもの！」','「この めで みたぜ！ こんどは おれの ばんだ！」','「けいさんがいの、うれしい できごとじゃ！」'][i],'#fff',15);S.hp=Math.min(maxHp(),S.hp+Math.round(maxHp()*.35));toast('🤝 '+g.n+'の ぐんが なかまに なった！（'+n6GN()+'/3）');saveGame(true);w3Go();
  if(n6GN()>=3)n6Final3();}
function n6Final3(){{const N=G.n6b;if(N){N.fin=1;setTimeout(()=>{if(G.n6b!==N||G.dead)return;banner('⚔️ よっつの くにの だいがっせん！');SFX.boss&&SFX.boss();for(let k=0;k<6;k++)n6Kage('w3kage',240+k*4,79+(k%2)*13,3,.5);n6Kage('w3kageB',246,92,9,.7);n6Kage('w3kageB',255,92,9,.7);N.fin=2;N.sup=1.5;},1600);}}}
function n6ArmyWin(){const f=W3F();G.n6b=null;G.w3killT=performance.now();n4Lv(.4);n6Pg([
  {t:'🌫️ のみこまれる',ic:W3KU,h:'「やった！」<br><br>そう おもった とき、くろい もやが どっと おしよせて、<b>フテ猫を つつんだ</b>。<br><br>クロネコ「フテ猫！！」<br><br>もやの なかから、こえが する。ひとつじゃ ない。<br>「ぼくが ほんものだ！」「ぼくが！」「ぼくが！」'},
  {t:'🐾 おれが、みつける！',ic:W3KU,h:'クロネコは、もやの なかへ とびこんだ。<br><br>「<b>おれが、みつける！</b>」<br><br><b style="font-size:18px;color:#b0401a">✨ ここからは、クロネコを うごかそう！</b><br>うごかしかたは、フテ猫と おなじだよ。<br><br><small>💡 そっくりの フテ猫が いっぱい。とおくで、こどもが ないて いる。<b>ほんものなら、どう する？</b> じぶんの めで みて、「おまえだ！」</small>',b:'▶ さがす'}],()=>{f.n6army=1;n6Heal();n6MeGo(0);w3Go();});}

/* ---------- 2. じぶんの めで みる（クロネコを うごかす） ---------- */
function n6MeGo(r){const n=[4,5,6][r],ca=[.2,3.5,1.9][r]+rnd(-.3,.3),c0=w3p(250,87),ri=irnd(0,n-1),a0=rnd(0,6.28);G.n6ku=1;G.n6m={r,cry:{x:c0.x+Math.cos(ca)*300,y:c0.y+Math.sin(ca)*190},L:[...Array(n)].map((_,i)=>{const a=a0+i/n*6.283;let R=1,X,Y;do{X=c0.x+Math.cos(a)*(i%2?150:205)*R;Y=c0.y+Math.sin(a)*(i%2?92:128)*R;R-=.08;}while(R>.4&&isSolid(Math.floor(X/TS),Math.floor((Y-4)/TS)));return {x:X,y:Y,real:i===ri,dir:'down',anim:0,moving:false,ph:rnd(0,6),w:0,inv:0,atkT:0,toolT:0,cos:0};})};const p=G.player,q=w3p(250,87);p.x=q.x;p.y=q.y;if(r===0)banner('🐾 クロネコを うごかそう');}
function n6Pick(o){const M=G.n6m,p=G.player;if(!M||M.done)return;if(!o.real){M.L=M.L.filter(q=>q!==o);for(let k=0;k<20;k++)burst(o.x+rnd(-14,14),o.y-rnd(0,50),'#6a4a9a',2);SFX.bad&&SFX.bad();floatText(p.x,p.y-76,'「……ちがう」','#ffe28a',16);toast('👀 ほんものは、どんな とき、なにを する？ よく みよう');return;}
  M.done=1;SFX.harvest&&SFX.harvest();for(const q of M.L)if(q!==o)for(let k=0;k<10;k++)burst(q.x+rnd(-14,14),q.y-rnd(0,50),'#6a4a9a',2);M.L=[o];floatText(p.x,p.y-76,['「おまえだ！ ……あっ、また もやが！」','「みつけた！ ……くそ、また かくれた！」','「……やっぱり、おまえだ」'][M.r],'#ffe28a',16);
  setTimeout(()=>{if(G.n6m!==M)return;if(M.r<2){n6MeGo(M.r+1);toast('🌫️ もういちど！（'+(M.r+2)+'/3）');return;}const f=W3F();G.n6m=null;n6Pg([
    {t:'👀 やっぱり、おまえだ',ic:W3KU,pic:'w3:u_fakes',h:'みんなが「ぼくが ほんものだ！」と さけんで いた。<br><br>ひとりだけ、だまって、<b>ないて いる こえの ほうへ</b> あるいて いく せなかが あった。<br><br>クロネコ「……<b>やっぱり、おまえだ。おまえは、いつも そうだもんな</b>」<br><br>にせものが、いっせいに きえた。'},
    {t:'🌑 うわさの まおう',ic:'🌑',h:'ちらばった もやが、ひとつに かたまって いく。<br><br>かおは ない。<b>からだじゅうが、くち。</b>どの くちも、だれかが いった うわさを しゃべって いる。<br><br>「<b>まおうの こに、ゆうしゃは むりだ！</b>」<br>「<b>はじめから、グラシアの なかまだった！</b>」'},
    {t:'🐾 おれが、いった',ic:W3KU,pic:'w3:u_admit',h:'クロネコは、けんを おろした。ひとりで、いちばん おおきな くちの まえに たった。<br><br>「……<b>どっちも、おれが いった</b>。みても いないのに、ほんとうみたいに いった」<br><br>こえが ふるえる。<br><br>「フテ猫が、うらやましかったんだ。……<b>おれが、まちがってた。フテ猫……ごめん</b>」'},
    {t:'💥 パチン！',ic:W3FU,h:'<b style="font-size:22px">パチン！！</b><br><br>いちばん おおきな くちに、しろい ひびが はしった。<br><br>フテ猫「……しってた」<br>クロネコ「は！？ いつから！」<br>フテ猫「……<b>はじめから。こえで</b>」<br>クロネコ「い、いえよ！！」<br><br>フテ猫「……<b>いうの、まってた</b>」'},
    {t:'👥 わたしも、いった',ic:w3Face('shima'),h:'しまの あちこちで、こえが あがった。<br><br>「わたしも いった！」「おれもだ！」<br><br><small>💡 だれかが「まちがってた！」と なのりでると、<b>くちが われる</b>。その あいだに、けんと まほうを たたきこもう！</small>',b:'▶ たたかう！'}],()=>{f.n6me=1;G.n6ku=0;n6Heal();const q=w3p(250,90);G.player.x=q.x;G.player.y=q.y;w3Go();n6BigGo();});},1500);}

/* ---------- 3. まちがえたと いう ---------- */
const N6C=[{sh:'shima',x:244,y:91,t:'「いつか まおうに なるって、わたしが いったの。ごめんなさい！」'},{sh:'panko',x:256,y:91,t:'「ゆうしゃは むりだって、ききかじりで いっちゃった。ごめんね！」'},{sh:'funa',x:243,y:86,t:'「うみを せめる ふねだって いったのは、おれだ。まちがってた！」'},{sh:'koba',x:257,y:86,t:'「へいたいを はこぶ きしゃだって、わしが いった。すまん！」'}];
const N6W=['まおうの こに、ゆうしゃは むりだ！','いつか まおうに なるらしい','うみを せめる ふね だって','へいたいを はこぶ きしゃ だって','みた ひとが いるらしいよ'];
function n6BigEnd(m){const f=W3F(),N=G.n6b;if(N.end)return;N.end=1;for(let k=0;k<50;k++)burst(m.x+rnd(-80,80),m.y-rnd(0,170),k%2?'#6a4a9a':'#fff',2);G.shake=.8;setTimeout(()=>{n6Purge();G.n6b=null;G.w3killT=performance.now();n4Lv(.4);n6Pg([
  {t:'🖐️ かげの て',ic:W3FU,h:'「やったか！？」<br><br>ちがった。くずれた もやが、<b>おおきな て</b>に なって、フテ猫を つかんだ！<br><br>ぎりぎりと、しまって いく。<br>けんも、まほうも、とどかない。<br><br>フテ猫「……<b>ひとりで、できる</b>……」'},
  {t:'🐾 てつだって やる！',ic:W3KU,h:'クロネコが、はしって くる。<br><br>「<b>てつだって やる！</b>」<br><br>はじめて あった もりと、おなじ ことば。<br><br><small>💡 「🤝 てを のばす」を <b>おしつづけよう</b>（クロネコの ほうへ すすんでも いいよ）</small>',b:'▶ ……'}],()=>{f.n6big=1;n6Heal();G.n6h=0;const q=w3p(...N6.hold);G.player.x=q.x;G.player.y=q.y;w3Go();});},1100);}

/* ---------- 4. たすけてと いう ---------- */
function n6HelpSay(){const f=W3F();n6Pg([
  {t:'🤝 たすけて くれ',ic:W3FU,pic:'w3:u_hand',h:'ゆきの なかで、ひろわれた ひから。<br>いちども、いえなかった ことば。<br><br>フテ猫「……クロネコ」<br><br><b style="font-size:22px;color:#b0401a">「たすけて くれ」</b>'},
  {t:'🐾 やっと いったな',ic:W3KU,h:'クロネコの めから、ぽろっと なみだが おちた。<br><br>「……<b>やっと いったな。おう！！</b>」<br><br>ぐいっ！<br>ふたりの てが つながって、フテ猫は くらやみから とびだした！'},
  {t:'🛡️ だいへ はしれ！',ic:W3KU,h:'クロネコ「かけらは もってるな！」<br>フテ猫「……ふたつ」<br>クロネコ「おれも、ふたつ！」<br><br><b>むかえに いく。たすけてと いう。じぶんの めで みる。まちがえたと いう。</b><br><br><small>💡 じめんから でて くる かげを よけて、まんなかの いしの だいへ！</small>',b:'▶ はしる！'}],()=>{f.n6help=1;G.n6h=0;const q=w3p(250,97);G.player.x=q.x;G.player.y=q.y;w3Go();});}
function n6Fit(){const f=W3F();SFX.lvl&&SFX.lvl();n6Pg([
  {t:'🛡️ ひとつに なる',ic:w3Face('king'),pic:'w3:u_shield',h:'カチリ。カチリ。カチリ。……カチリ。<br><br>よっつの かけらが、ひかった。でも、まだ くっつかない。<br><br>ユキノが、てを かさねた。「……<b>たすけて ください</b>」<br>トビウオも。「<b>じぶんの めで みるぜ</b>」<br>ボルトも。「<b>まちがえたと、いうぞ</b>」<br>ソラと ルルも、おじいさんも、へいたいも。みんなの てが、かさなった。'},
  {t:'🛡️ ゆうしゃの たて',ic:W3FU,h:'<b style="font-size:20px;color:#b07a10">たてが、ひとつに なった！</b><br><br>うわさの まおうが、そらへ にげて いく。<br><br>ドラゴンが、ひくく うなって、せなかを みせた。<br>クロネコ「<b>いくぞ、あいぼう</b>」<br>フテ猫「……うん」',b:'▶ そらへ！'}],()=>{f.n6shield=1;addItem('yusha_tate',1);n6ToSky();});}

/* ---------- 5. さいごの そら ---------- */
function n6ToSky(){n6Heal();n2Tele(...N6.sky,'up');setTimeout(()=>{w3Go();n6Pg([{t:'🐉 さいごの たたかい',ic:W3KU,pic:'w3:u_sky',h:'あさやけの そら。したでは、よっつの くにの ひとが、みんなで てを ふって いる。<br><br>うわさの まおうが、すべての くちを ひらいた。<br><br><small>💡 まおうが <b>おおきく いきを すったら</b>、「🛡️ たてで うける」！ はねかえしたら、「⚔️ ダブル ねこスラッシュ」！<br>こうげきボタンで、ドラゴンが ほのおを はくよ</small>',b:'▶ いくぞ！'}],()=>{n6Heal();n6SkyGo();});},900);}
function n6Guard(){const N=G.n6b,m=n6U();if(!N||N.end||N.st!=='charge'||!m)return;N.st='stun';N.t=9;N.sl=0;$('toast').innerHTML='';G.n6gd=.9;G.shake=.5;SFX.crit&&SFX.crit();tone(880,.6,'sine',.08,300);floatText(G.player.x,G.player.y-110,'キィィン！ はねかえした！','#ffe28a',18);for(let k=0;k<30;k++)burst(m.x+rnd(-70,70),m.y-rnd(20,160),k%2?'#ffe28a':'#fff',2);}
function n6Slash(){const N=G.n6b,m=n6U();if(!N||!m||N.st!=='stun'||N.sl)return;N.sl=1;G.n4sl={t:0,x:m.x,y:m.y-90};SFX.swing&&SFX.swing();floatText(G.player.x,G.player.y-110,['「いくぞ、クロネコ！」','「もう いっかい！」','「「これで、さいごだ！！」」'][N.ph],'#ffb03f',16);
  setTimeout(()=>{if(G.n6b!==N||N.end||G.dead)return;G.shake=.9;noise(.5,.3,900);SFX.crit&&SFX.crit();for(let k=0;k<44;k++)burst(m.x+rnd(-80,80),m.y-rnd(20,170),k%2?'#ffb03f':'#7ad0ff',2);floatText(m.x,m.y-200,'ダブル ねこスラッシュ！！','#fff36b',22);N.ph++;m.hp=Math.max(1,Math.min(m.hp,Math.round(m.maxHp*[.66,.34,.02][N.ph-1])));if(N.ph>=3){n6SkyEnd(m);return;}N.st='fly';N.t=6;m.at={st:'walk',t:1.6,n:0};},640);}
function n6SkyEnd(m){const f=W3F(),N=G.n6b;if(N.end)return;N.end=1;G.warns=[];for(let i=0;i<6;i++)setTimeout(()=>{G.shake=.5;for(let k=0;k<26;k++)burst(m.x+rnd(-90,90),m.y-rnd(0,180),k%2?'#fff':'#ffe28a',2);tone(300+i*90,.3,'sine',.07);},i*260);
  setTimeout(()=>{n6Purge();G.n6b=null;G.w3killT=performance.now();n4Lv(1);gainGold(3000);n6Pg([
  {t:'☀️ あさ',ic:W3FU,h:'うわさの まおうは、ひかりの つぶに なって、そらに とけて いった。<br><br>くちの なかに あった ことばが、ひとつずつ、もちぬしの ところへ かえって いく。<br><br>ひとびとは、その ことばを うけとって、すこし はずかしそうに、わらった。<br><br><b>あおい そらが、もどって きた。</b>',b:'▶ しまへ おりる'}],()=>{f.n6sky=1;n6Heal();n6T(250,95,'up');});},1900);}

/* ---------- 6. おわり ---------- */
function n6Tiny(){const f=W3F();n6Pg([
  {t:'🌑 まめつぶの ひそひそ',ic:'🌑',pic:'w3:u_tiny',h:'くさの かげに、ちいさな、ちいさな ひそひそが ひとつ、のこって いた。まめつぶほどの。<br><br>クロネコが、けんに てを かけた。<br>フテ猫は、くびを ふった。しゃがんで、めを あわせる。<br><br>「……<b>なにが、こわかった？</b>」'},
  {t:'🌑 ……',ic:'🌑',h:'ひそひそは、しばらく ふるえて いた。<br><br>「<small>……しらない こが、くるのが</small>」<br><br>フテ猫「……そうか」<br>フテ猫は、となりに すわった。なにも いわずに、ずっと。<br><br>ひそひその いろが、すこしずつ、<b>あさの そらの いろ</b>に なって いった。',b:'▶ みんなの ところへ'}],()=>{f.n6tiny=1;w3Go();});}
function n6Who(){n6Pg([
  {t:'👑 よっつの いす',ic:w3Face('king'),h:'なんびゃくねんも からっぽだった いすに、よっつの くにの おうさまが すわって いる。<br><br>しまの うえは、べんとうの においで いっぱいだ。<br><br>おうさまは、ふたりの まえに たって、わざと むずかしい かおを した。<br><br>「さて。<b>たてを ひとつに したのは、だれじゃ？</b>」',b:'▶ ……'}],()=>openPanel('👑 たてを ひとつに したのは？',()=>`<div class="msg" style="line-height:1.7;display:block">あの はるの ひは、ふたりとも、<b>じぶんの て</b>を あげた。<br><br>きょうは——</div><div style="text-align:center;margin-top:12px">${[['2','🙋 ぼく'],['1','👉 クロネコ'],['3','👐 みんな']].map(([k,t])=>`<button class="big" data-n6pt="${k}" style="font-size:18px;margin:4px">${t}</button>`).join('')}</div>`));}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n6pt]');if(!b||!S||n6Do('who'))return;const PT=b.dataset.n6pt;closePanel();const f=W3F();SFX.lvl&&SFX.lvl();n6Pg([
  ...(PT==='2'?[{t:'🙋 ぼく',ic:W3FU,h:'フテ猫「……ぼくも、がんばった」<br><br>おうさまは、うんうんと うなずいた。<br><br>フテ猫は、すこし かんがえて、つづけた。<br>「でも、<b>こいつが いなかったら、できなかった</b>」'}]:PT==='3'?[{t:'👐 みんな',ic:W3FU,h:'フテ猫「……みんなだ」<br><br>ユキノも、トビウオも、ボルトも、おべんとうを もった ひとたちも、かおを みあわせて わらった。<br><br>フテ猫「……<b>とくに、こいつ</b>」'}]:[]),
  {t:'👉 👈',ic:W3FU,pic:'w3:u_point',h:'フテ猫は、クロネコを ゆびさした。<br>クロネコは、フテ猫を ゆびさした。<br><br><b>まったく、おなじ ときに。</b><br><br>クロネコ「おまえだろ！」<br>フテ猫「……おまえだ」'},
  {t:'🎉 ふたりの ゆうしゃ',ic:w3Face('king'),pic:'w3:u_hero',h:'おうさまは、おなかを かかえて わらった。<br><br>「よろしい！ では、<b>ふたりとも じゃ！</b><br>フテ猫、クロネコ。よっつの くには、おまえたちを <b>だいりくの ゆうしゃ</b>と みとめる！」<br><br>クロネコは、わんわん ないた。<br>フテ猫は、いつもの かおの まま、しっぽだけ ゆれて いた。'},
  {t:'🛡️ まおうの こは',ic:w3Face('mina'),h:'ミーナ「<b>まおうの こに、ゆうしゃは むり？</b>」<br><br>パンやの おばさんが、わらって こたえた。<br>「<b>ほら、ここに いるじゃ ないか</b>」<br><br>おひさまが、にしへ かたむいて いく。<br>フテ猫「……<b>かえる。ゆうめしの じかんだ</b>」',b:'▶ おじいさんの いえへ'}],()=>{f.n6who=1;gainGold(5000);if((S.lv|0)>=20){S.eq.s='yusha_tate';updateHud(true);toast('🛡️ ゆうしゃの たてを そうびした！');}S.wv.home=S.wv.home||1;w3Go();});});
/* とうちゃんの てがみ */
function n6Letter(){if(n6Do('end')||G.n6lt)return;G.n6lt=1;n6Pg([
  {t:'🏠 おじいさんの いえ',ic:w3Face('ojii')||'👴',pic:'w3:u_letter',h:'よる。だんろの ひが、ぱちぱち なって いる。<br><br>フテ猫は、おじいさんの となりに すわって、あの てがみを だした。<br><br>フテ猫「……<b>じいちゃん。いっしょに、よんで</b>」<br>おじいさん「おお。よもう、よもう」<br><br><small>📜 3つの がっこうで ならった もじ。もう、ぜんぶ よめるよ。<b>こえに だして、よんで みよう</b></small>',b:'▶ てがみを ひらく'}],()=>{let k=0;G.n6yo=G.n6yn=0;const show=()=>openPanel('📜 とうちゃんの てがみ',()=>`<div class="w3let" style="background:#f6e6bd;border-radius:12px;padding:7px 6px;text-align:center;line-height:1.75;box-shadow:inset 0 0 18px rgba(140,90,30,.35)">${N2LET.map((l,i)=>i<k?`<b style="font-size:19px;color:#7a3010">${l}</b>`:[...l].map(ch=>ch===' '?'&nbsp;':n2Gly(ch,'#8a6a44',18)).join('')).join('<br>')}</div><div style="text-align:right;margin-top:8px"><button class="big" data-n6l="1">${k<N2LET.length?(k?'▶ つぎを よむ':'▶ よむ'):'▶ ……'}</button></div>`.replace(/^[\s\S]*$/,z=>k===2&&!G.n6yo?z.replace(/<div style="text-align:right[\s\S]*$/,'')+`<div style="text-align:center;margin-top:8px;line-height:1.7"><b>さいごの 2もじは、なんて よむ？</b><br>ゆうしゃに ならなくても ${n2Gly('よ','#b0401a',34)}${n2Gly('い','#b0401a',34)}<br>${['いよ','よい','よむ'].map(w=>`<button class="big" data-n6y="${w}" style="margin:4px">${w}</button>`).join('')}<div style="min-height:1.8em">${G.n6yn?'👴「この もじは '+n2Gly('よ',0,24)+'<b>よ</b>、こっちは '+n2Gly('い',0,24)+'<b>い</b> じゃな。いっしょに よもう」':''}</div></div>`:z),()=>{if(G.n6lt===1){G.n6lt=0;toast('📜 もういちど いえに はいると、てがみを よめるよ');}});
  G.n6ln=()=>{if(k===2&&!G.n6yo)return;if(k<N2LET.length){k++;tone(520+k*50,.5,'sine',.05);refreshPanel();}else{G.n6lt=2;closePanel();n6Final();}};show();});}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n6l]');if(b&&G.n6ln)G.n6ln();});
function n6Final(){const f=W3F();n6Pg([
  {t:'👴 ……',ic:W3FU,h:'だんろの ひが、ゆれて いる。<br><br>おじいさんは、なにも いわずに、フテ猫の あたまに ぽんと てを おいた。<br><br>フテ猫「……<b>まおうにも、ゆうしゃにも、ならなくて よかったんだ</b>」<br>おじいさん「なっても、よかったんじゃよ」<br><br>フテ猫は、かみと えんぴつを だした。'},
  {t:'✉️ へんじ',ic:W3FU,h:'<div style="background:#fffdf2;border:2px solid #d8c090;border-radius:10px;padding:12px;line-height:2;font-size:17px">とうちゃんへ<br>ゆうしゃに なった。<br>ゆうめしは、まいにち ふたりぶん ある。<br>……<b>きょうは、もう ひとり くる</b>。</div>'},
  {t:'🚪 トントン',ic:W3KU,pic:'w3:u_door',h:'<b>トン、トン。</b><br><br>とを あけると、クロネコが たって いた。そっぽを むいて、からの べんとうばこを さしだして いる。<br><br>「<b>フン、べつに。……はらが へっただけだ</b>」<br><br>おじいさんは、にこにこして、<b>みっつめの さら</b>を おいた。'},
  {t:'🍲 ゆうめし',ic:W3FU,pic:'w3:u_end',h:'まどの そとには、よっつの くにの あかり。<br><br>「いただきます」<br>「……いただきます」<br>「おかわり！」<br>「はやいな」<br><br>こんやも、ゆうめしは あったかい。',b:'▶ おしまい'}],()=>{f.n6end=1;S.wv.w3isle=1;saveGame(true);w3Go();n6Credits();});}
/* え が まだ よみこめない ときは、わくごと かくす */
document.addEventListener('error',ev=>{const t=ev.target;if(t&&t.tagName==='IMG'&&/\/img\/u_/.test(t.src||''))t.style.display='none';},true);
/* エンドロール */
function n6Credits(){if($('cutsc'))return;const P=['plaza','gate2','table','queen','bow','help','ranch','s_fog','s_tako','s_light','s_bento','s_market','e_train','e_lever','e_shard','e_station','w_fort','w_gate','w_help','w_memory','w_peace','u_army','u_fakes','u_hand','u_shield','u_point','u_hero','u_end'];
  const R=(h,L)=>`<div style="margin:0 0 46px"><div style="color:#ffb86a;font-size:15px;font-weight:bold;margin-bottom:10px">${h}</div>${L.map(t=>`<div style="font-size:20px;line-height:1.9">${t}</div>`).join('')}</div>`,E=s=>String(s).replace(/[<>&"]/g,'');
  const o=document.createElement('div');o.id='cutsc';o.style.cssText='position:fixed;inset:0;z-index:9500;background:linear-gradient(#0c0a26,#3a2050 60%,#c06a3a);color:#fff;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;text-align:center';
  o.innerHTML=`<img id="n6cp" alt="" style="position:absolute;left:50%;top:6%;transform:translateX(-50%);width:min(92vw,63vh);aspect-ratio:3/2;object-fit:cover;border-radius:14px;box-shadow:0 6px 30px rgba(0,0,0,.5);transition:opacity .6s"><div style="position:absolute;left:0;right:0;top:52%;bottom:34px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)"><div id="n6cr" style="position:absolute;left:0;right:0;top:100%">
   <div style="font-size:34px;font-weight:bold;color:#ffd23f">フテ猫ワールド</div><div style="font-size:20px;margin:8px 0 60px">だい3しょう<br>まおうの こと ゆうしゃの ゆめ</div>
   ${R('ふたりの ゆうしゃ',[E(S.name||'フテ猫')+'（Lv'+(S.lv|0)+'）','クロネコ'])}${R('かぞく',['おじいさん','まおう ノクス（とうちゃん）'])}${R('フテ猫の くに',['おうさま','ソラと おとうさん','ルルと おかあさん','ミーナ','グラシア・イグニス・テンペスト・ネクロ'])}${R('こおりの くに',['じょおう ユキノ','しょうぐん フブキ','コユキ'])}${R('うみの れんごう',['リク','マリナ','ゴルド','しずく','たいしょう トビウオ','クラーケン'])}${R('きかいの ていこく',['こうてい ギア','ピコ','しょうぐん ボルト','くろがね ゴーレム 1ごう'])}${R('もんを あけた へい',['（なまえは、まだ わからない）'])}${R('おんがく（Sunoで さっきょく）',['The Hero’s Journey','まぜこぜの村','ゆきの くに','うみの くに','はぐるまの ていこく','ふしぎな ばしょ','おおきな てきが あらわれた','くろい ねこの ひみつ','よっつの くにの たたかい','さいごの たたかい','ひろわれた ひ'])}${R('エンディングの うた',['おかえりの テーブル'])}${R('え',['ChatGPT'])}${R('プログラム',['Claude'])}${R('げんあん・かんとく',['おとうさん'])}${R('そして',['<b style="color:#ffd23f;font-size:24px">あそんで くれた あなた</b>'])}
   <div style="height:60px"></div></div></div><div id="n6ch" style="position:absolute;bottom:10px;left:0;right:0;font-size:12px;opacity:.7">おしつづけると はやおくり</div>`;
  document.body.appendChild(o);G.paused=true;let y=0,last=performance.now(),fast=false,end=0,T=0,pi=-1,closed=0;const im=o.querySelector('#n6cp'),cr=o.querySelector('#n6cr'),box=cr.parentNode;P.forEach(n=>{new Image().src=W3IMG+n+'.webp'+W3V;});
  const done=()=>{if(closed)return;closed=1;G.endMus=0;removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);o.style.transition='opacity .8s';o.style.opacity=0;setTimeout(()=>{o.remove();G.paused=false;shiPop(c2Pic('w3:u_end')+'<div style="font-size:21px;color:#ffd23f">フテ猫ワールド だい3しょう　かんけつ</div><div style="font-size:14px;margin-top:6px;font-weight:normal;line-height:1.7">さいごまで あそんで くれて、ありがとう！<br><br><small>へいわに なった よっつの くにで、はたけも、まきばも、ふねも、じゆうに あそべるよ</small></div>','#ffd23f',14000);},800);};
  const down=()=>{fast=true;},up=()=>{fast=false;if(end)done();},kd=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(end)done();else fast=true;}},ku=e=>{if(e.key===' '||e.key==='Enter')fast=false;};
  o.addEventListener('pointerdown',down);o.addEventListener('pointerup',up);o.addEventListener('pointercancel',()=>{fast=false;});addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const step=()=>{if(closed)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;const H=box.clientHeight,tot=cr.offsetHeight+H*.55,v=tot/(G.n6cd||88)*(fast?8:1);T+=dt;if(y<tot)y+=v*dt;else if(!end){end=1;o.querySelector('#n6ch').textContent='▶ タップで もどる';cr.innerHTML='<div style="font-size:32px;font-weight:bold;color:#ffd23f">だい3しょう　かん</div><div style="font-size:16px;margin-top:14px">また、ゆうめしの じかんに。</div>';y=H*.62;}
    cr.style.transform=`translateY(${-y}px)`;const k=end?P.length-1:Math.min(P.length-1,Math.floor(y/tot*P.length));if(k!==pi){pi=k;im.style.opacity=.2;setTimeout(()=>{im.style.display='';im.src=W3IMG+P[k]+'.webp'+W3V;im.style.opacity=1;},180);}requestAnimationFrame(step);};requestAnimationFrame(step);}
{const h=c2HomeEnter;c2HomeEnter=function(){h();if(c2InHome()&&mqStep()==='n6_home')setTimeout(n6Letter,700);};}

/* ---------- ひと ---------- */
const n6St=(...a)=>()=>/^n6_/.test(mqStep()||'')&&a.includes(mqStep().slice(3));
W3NPC.push(...N6CH.map((q,i)=>({b2:1,k:'k6'+i,sh:q.k,h:q.k==='gia'?72:70,x:q.x,y:q.y+1,n:q.n,on:()=>n6St('start','isle','tiny','who')()||n6Do('who')})),
 {b2:1,k:'o6',sh:'shima',h:66,x:246,y:92,n:'👩 まちの ひと',on:()=>n6St('isle','tiny','who')()||n6Do('who')},{b2:1,k:'s6',sh:'sora',h:56,x:253,y:91,n:'👦 ソラ',on:()=>n6Do('tiny')},{b2:1,k:'l6',sh:'lulu',h:56,x:254.4,y:91,n:'👧 ルル',on:()=>n6Do('tiny')},{b2:1,k:'g6',sh:'glacia',h:70,x:240,y:85,n:'🎣 グラシア',on:()=>n6Do('tiny')},{b2:1,k:'m6',sh:'mina',h:52,x:248,y:92,n:'👧 ミーナ',on:()=>n6Do('tiny')},
 ...N6G.map((g,i)=>({b2:1,k:'v6'+i,sh:g.k,h:74,x:g.x,y:g.y,n:['❄️ フブキ','🐟 トビウオ','🎖️ ボルト'][i],on:()=>n6Do('sky')})));
Object.assign(N2TALK,{k60:()=>'「けんかの あとの べんとうは、うまいのう」',k61:()=>'「たすけてと いえる くにに、していきます」',k62:()=>'「うわさより、じぶんの め。だね」',k63:()=>'「しっぱい、ひとつ ゲット！」',o6:()=>'「みんなで たべると、おいしいねえ」',s6:()=>'「テーブル、もっと ながく しなきゃ！」',l6:()=>'「しまにも おうち、たてたいな」',g6:()=>'「……くにへ、かえって みようと おもう。ゆるされなくても、ゆきかきは できる」',m6:()=>'「ふたりの ゆうしゃ、かっこいい！」',v60:()=>'「さむいと いえば、だれかが くる。よい くにじゃ」',v61:()=>'「みたぞ！ この めで！」',v62:()=>'「わしも、しっぱいノートを つけはじめたぞ」'});

/* ---------- クエスト ---------- */
const n6Far=(q,n)=>n6I()?n2N(q,n):n6S()?null:G.player.y/TS<30&&G.player.x/TS<120?n2N(N6.riku,'⛵ しまへ'):n2N(N6.riku,'⛵ しまへ');
MQ.push({n:'うわさの まおう',steps:[
 {id:'n6_start',t:()=>'かわの みなとの リクに あおう',h:'みんなで よつかど島へ いく ひ。まぜこぜの みやこの ひがしの さんばし',nav:()=>n2N(N6.riku,'🕯️ リク'),ok:()=>n6Do('start')},
 {id:'n6_isle',t:()=>'しまの まんなかの いしの だいへ',h:'よっつの かけらを、ひとつに する ばしょ',nav:()=>n6Far(N6.table,'🛡️ いしの だい'),ok:()=>n6Do('isle')},
 {id:'n6_army',t:()=>{const N=G.n6b;return N&&N.fin?'みんなで かげを おいはらおう（のこり '+n6K().length+'）':'かこまれた なかまを むかえに いこう（'+n6GN()+'/3）';},h:'わの かげを ぜんぶ たおしたら「むかえに いく」',nav:()=>{if(!n6I())return n6Far();const p=G.player,L=N6G.filter((g,i)=>!n6Do('g'+i)).sort((a,b)=>Math.hypot(a.x-p.x/TS,a.y-p.y/TS)-Math.hypot(b.x-p.x/TS,b.y-p.y/TS));return L[0]?n2N([L[0].x,L[0].y],'🤝 '+L[0].n):null;},ok:()=>n6Do('army')},
 {id:'n6_me',t:()=>'🐾 ほんものの フテ猫を みつけよう（'+((G.n6m&&G.n6m.r|0)+1)+'/3）',h:'いま うごかして いるのは クロネコ。だまって、ないて いる こえの ほうへ あるくのは、だれ？',nav:()=>n6I()?null:n6Far(),ok:()=>n6Do('me')},
 {id:'n6_big',t:()=>n6Open()?'くちが われた！ いまだ、こうげき！':'だれかが なのりでるまで、よけよう',h:'「まちがってた！」の こえが したら、いっせいに こうげき',nav:()=>n6I()?null:n6Far(),ok:()=>n6Do('big')},
 {id:'n6_help',t:()=>(G.n6h||0)>=1.5?'……いって みよう':'クロネコの ほうへ、てを のばそう',h:'「🤝 てを のばす」を おしつづけよう',nav:()=>n6I()?null:n6Far(),ok:()=>n6Do('help')},
 {id:'n6_shield',t:()=>'かけらを だいに はめよう！',h:'じめんの しるしを よけて、まんなかへ はしろう',nav:()=>n6Far(N6.table,'🛡️ いしの だい'),ok:()=>n6Do('shield')},
 {id:'n6_sky',t:()=>{const N=G.n6b;return !N?'そらへ とぼう':N.st==='charge'?'🛡️ たてで うけとめろ！':N.st==='stun'?'⚔️ ダブル ねこスラッシュ！':'よけながら、チャンスを まとう（'+(N.ph+1)+'/3）';},h:'まおうが いきを すったら、たてで はねかえそう',nav:()=>n6S()?null:n6Far(N6.table,'🐉 そらへ'),ok:()=>n6Do('sky')},
 {id:'n6_tiny',t:()=>'くさの かげに、なにか いる……',h:'ちいさな、ちいさな……',nav:()=>n6Far(N6.tiny,'🌑 ……'),ok:()=>n6Do('tiny')},
 {id:'n6_who',t:()=>'おうさまたちの まえへ いこう',h:'いしの だいの まえ',nav:()=>n6Far([250,85],'👑 おうさま'),ok:()=>n6Do('who')},
 {id:'n6_home',t:()=>'おじいさんの いえに かえろう',h:'ゆうめしの じかん。ワープストーンが はやいよ',nav:()=>c2OjNav(),ok:()=>n6Do('end')},
 {id:'n6_end',t:()=>'🎉 フテ猫ワールド だい3しょう、かんけつ！',h:'へいわに なった よっつの くにで、じゆうに あそんでね。また、ゆうめしの じかんに',nav:()=>null,ok:()=>false}]});
{const r=w3Resp;w3Resp=function(st){const e=st||'';if(!/^n6_/.test(e))return r(st);n6Purge();G.n6b=null;G.n6m=null;G.n6ku=0;G.riding=false;G.n5b=null;G.n4b=null;G.n3b=null;G.n2=null;G.w3sled=0;return e==='n6_sky'?[N6.sky,'クロネコ「まだだ！ もう いっかい、いくぞ！」']:/^n6_(start|home|end)$/.test(e)?[[-22,-46],'まぜこぜの みやこで めが さめた…']:[[250,95],'みんなの てあてで、めが さめた…'];};}

/* ---------- 毎フレーム ---------- */
function n6Tick(dt){if(!S||!S.mq||!G.playing)return;const f=W3F(),st=mqStep(),p=G.player,N=G.n6b;S.wv=S.wv||{};if(f.n6start&&!S.wv.w3isle)S.wv.w3isle=1;
  if(G.n6gd>0)G.n6gd-=dt;const inS=n6S();if(inS&&st==='n6_sky'){p.x=clamp(p.x,S6S.x*TS+24,(S6S.x+S6S.w)*TS-24);p.y=clamp(p.y,(S6S.y+8.6)*TS,(S6S.y+S6S.h)*TS-8);}G.n6ride=inS&&!n6Do('sky');
  if(st!=='n6_me'||!n6I()){if(G.n6ku){G.n6ku=0;G.n6m=null;}}
  if(G.scene!=='out'||G.dead||G.c2pg)return;
  if(inS&&(n6Do('sky')||!n6Do('shield'))&&!G.n6out){G.n6out=1;n6T(250,95,'up');setTimeout(()=>{G.n6out=0;},2500);}
  if(N&&!N.end){
    if(N.k==='army'){if(!n6I()){n6Purge();G.n6b=null;}else{N.sup-=dt;if(N.sup<=0){N.sup=n6GN()>=3?2.6:4.6;const L=n6K().filter(m=>Math.hypot(m.x-p.x,m.y-p.y)<300);const gs=N6G.filter((g,i)=>n6Do('g'+i));if(L.length&&gs.length){const g=gs[Math.floor(Math.random()*gs.length)],m=L[Math.floor(Math.random()*L.length)];floatText(m.x,m.y-70,g.n+'「そこだ！」','#9fe0ff',14);for(let k=0;k<14;k++)burst(m.x+rnd(-14,14),m.y-rnd(0,40),'#9fe0ff',2);dealDamage(m,Math.round(m.maxHp*.5),0,0,{col:'#9fe0ff'});}}
        if(N.fin===2&&!n6K().length){N.end=1;setTimeout(n6ArmyWin,1100);}}}
    else if(!n6U())G.n6b=null;
    else if(N.k==='big'){N.t-=dt;if(N.t<=0){if(N.st==='shut'){const q=N6C[N.c%4],m=n6U();N.st='open';N.t=9;N.cq={q,t:4};N.c++;G.warns=[];SFX.crit&&SFX.crit();tone(1200,.08,'square',.09);tone(500,.3,'sine',.07);const z=w3p(q.x,q.y);toast('🙋 '+q.t);floatText(z.x,z.y-84,'「まちがってた！」','#fff',15);floatText(m.x,m.y-180,'パチン！！','#ffe28a',24);{const h=Math.round(maxHp()*.22);if(S.hp<maxHp()){S.hp=Math.min(maxHp(),S.hp+h);floatText(p.x,p.y-60,'🍙 おにぎりが とんできた！ +'+h,'#9fe08a',14);}}G.shake=.4;}else{N.st='shut';N.t=5;}}if(N.cq){N.cq.t-=dt;if(N.cq.t<=0)N.cq=null;}}
    else if(N.k==='sky'&&!inS){n6Purge();G.n6b=null;}else if(N.k==='sky'){N.t-=dt;const m=n6U();if(N.t<=0){if(N.st==='fly'){N.st='charge';N.t=3.4;G.warns=[];floatText(m.x,m.y-190,'すうううう……','#e0c8ff',18);toast('🛡️ くるぞ！ たてで うけとめろ！');tone(140,1.6,'sawtooth',.05,260);}else if(N.st==='charge'){N.st='fly';N.t=3.5;G.shake=.6;noise(.6,.25,500);hurtPlayer(Math.round(maxHp()*.2),m.x,m.y);floatText(p.x,p.y-90,'まにあわなかった！ つぎは、たてで！','#ff9a8a',15);}else{N.st='fly';N.t=4;}}}}
  const again=(k,cond,fn)=>{if(!G.n6b&&cond&&!w3JustWon()&&!G.n6rt){G.n6rt=1;setTimeout(()=>{G.n6rt=0;if(mqStep()===k&&!G.n6b&&!G.c2pg&&!G.dead)fn();},900);}};
  if(st==='n6_army')again(st,n6I(),n6ArmyGo);if(st==='n6_big')again(st,n6I(),n6BigGo);if(st==='n6_sky')again(st,inS,n6SkyGo);
  if(st==='n6_me'&&n6I()&&!G.n6m)n6MeGo(0);
  if(st==='n6_me'&&G.n6m){const M=G.n6m;for(const o of M.L){if(o.real){o.w+=dt;const dx=M.cry.x-o.x,dy=M.cry.y-o.y,L=Math.hypot(dx,dy),go=!M.done&&L>70&&o.w%4.2>1.4;o.moving=go;o.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');if(go){o.x+=dx/L*20*dt;o.y+=dy/L*20*dt;o.anim+=dt;}}else{const dx=p.x-o.x,dy=p.y-o.y;o.moving=false;o.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}}
    G.n6ct=(G.n6ct||0)-dt;if(G.n6ct<=0){G.n6ct=3.2;tone(660,.35,'sine',.035,-160);}}
  if(st==='n6_help'&&n6I()){const q=w3p(...N6.hold),dx=p.x-q.x;G.n6h=clamp((G.n6h||0)+(dx>.3||(G.n6hp||0)>performance.now()?dt:-dt*.2),0,1.6);p.x=q.x;p.y=q.y;p.dir='right';}
  if(st==='n6_shield'&&n6I()){G.n6ht=(G.n6ht||1)-dt;if(G.n6ht<=0){G.n6ht=1;addWarn({x:p.x+rnd(-20,20),y:p.y-rnd(20,90),r:32,t:1.05,max:1.05,dmg:maxHp()*.08,col:'190,90,255'});addWarn({x:p.x+rnd(-130,130),y:p.y-rnd(0,120),r:30,t:1.2,max:1.2,dmg:maxHp()*.08,col:'190,90,255'});}}
}
{const u=update;update=function(dt){u(dt);try{n6Tick(dt);}catch(e){if(!G._n6t){G._n6t=1;console.warn('n6Tick',e);}}};
 const ky=n3CamY;n3CamY=function(){const N=G.n6b,k=N&&N.k!=='army'?(N.k==='sky'?1.45:1.1):0;G.n6cy=(G.n6cy||0)+(k-(G.n6cy||0))*.06;return ky()+(G.n6cy<.01?0:G.n6cy*Math.min(110,G.vh*.24));};}

/* ---------- ボタン ---------- */
function n6Action(){if(!S||!S.mq||G.scene!=='out')return null;const f=W3F(),st=mqStep(),p=G.player,at=(q,r)=>w3d(w3p(...q),r),N=G.n6b;if(!/^n6_/.test(st||''))return null;
  if(st==='n6_start'&&at(N6.riku,84))return {l:'💬 リク',f:n6Start};
  if(/^n6_(isle|army|me|big|help|shield|sky|tiny|who)$/.test(st)&&!n6I()&&!n6S()&&at(N6.riku,84))return {l:'⛵ しまへ',f:()=>n6T(250,98,'up')};
  if(st==='n6_end'&&at([14,-55],70))return {l:'⛵ しまへ',f:()=>n6T(250,101,'up')};if(st==='n6_end'&&at([250,103],92))return {l:'⛵ みやこへ',f:()=>n6T(14,-54,'left')};
  if(N){if(N.end)return null;if(N.k==='army'){for(const [i,g] of N6G.entries())if(!n6Do('g'+i)&&at([g.x,g.y],96)&&!n6K().some(m=>m.n6g===i))return {l:'🤝 むかえに いく',f:()=>n6Join(i)};return null;}
    if(N.k==='sky'){if(N.st==='charge')return {l:'🛡️ たてで うける',f:n6Guard};if(N.st==='stun'&&!N.sl)return {l:'⚔️ ダブル ねこスラッシュ',f:n6Slash};}return null;}
  if(st==='n6_isle'&&at(N6.table,120))return {l:'🛡️ だいの まえへ',f:n6Isle};
  if(st==='n6_me'&&G.n6m){let b=null,bd=54;for(const o of G.n6m.L){const d=Math.hypot(p.x-o.x,p.y-o.y);if(d<bd){bd=d;b=o;}}return b?{l:'👀 おまえだ！',f:()=>n6Pick(b)}:{l:'👂 みみを すます',f:()=>{const c=G.n6m.cry,a=Math.atan2(c.y-p.y,c.x-p.x),D=['➡️ みぎ','↘️ みぎした','⬇️ した','↙️ ひだりした','⬅️ ひだり','↖️ ひだりうえ','⬆️ うえ','↗️ みぎうえ'][(Math.round(a/(Math.PI/4))+8)%8];toast('👂 「えーん……」 なきごえは、'+D+'の ほうから');}};}
  if(st==='n6_help'&&n6I())return (G.n6h||0)>=1.5?{l:'🙏 「たすけて くれ」',f:()=>{if((G.w3pr||0)>(G.n6rt||0))n6HelpSay();else G.n6hp=performance.now()+700;}}:{l:'🤝 おしたまま てを のばす',f:()=>{G.n6hp=performance.now()+700;G.n6rt=performance.now()+120;if((G.n6hq||0)>performance.now())return;G.n6hq=performance.now()+900;G.shake=.12;tone(120,.15,'square',.05);floatText(p.x,p.y-76,['「……ぐっ」','ひとりでは、ぬけられない','「……ひとりで……」'][Math.floor(Math.random()*3)],'#d8c0ff',14);}};
  if(st==='n6_shield'&&at(N6.table,112))return {l:'🛡️ かけらを はめる',f:n6Fit};
  if(st==='n6_sky'&&n6I()&&at(N6.table,112))return {l:'🐉 そらへ とぶ',f:n6ToSky};
  if(st==='n6_tiny'&&at(N6.tiny,64))return {l:'👂 しゃがんで きく',f:n6Tiny};
  if(st==='n6_who'&&at([250,85],100))return {l:'👑 おうさまの まえへ',f:n6Who};
  return null;}
{const a=c2Action;c2Action=function(){const q=n6Action();return q||a();};
 const fa=findAction;findAction=function(){const st=mqStep();if(G.scene==='out'&&(st==='n6_help'&&n6I()||st==='n6_me'&&G.n6m))return n6Action()||{l:'……',f:()=>{}};const N=G.n6b;if(!N)return fa();return n6Action()||{l:'こうげき',f:()=>{const m=nearestMob(90);if(m)faceTo(m.x,m.y);swing();}};};}

/* ---------- え を かく ---------- */
{const d=drawPlayer;drawPlayer=function(c,x,y){if(G.n6ride){const o=Object.assign({},G.player,{dir:'up',moving:false});return drawAvatar0(c,S.ch,x+19,y-44+Math.sin((G.t||0)*3)*4,o);}if(!G.n6ku)return d(c,x,y);drawAvatar0(c,'kuro',x,y,G.player);};
 const e=drawPet;drawPet=function(c){if(G.n6ku||G.n6ride||n6I()&&mqStep()==='n6_help')return;return e(c);};}
function n6Sky(c){const x=G.cam.x-40,y=G.cam.y-40,w=G.vw+80,h=G.vh+80,T0=G.t||0;if(w3BgX(c,'b_sora',x,y,w,h,-T0*26,y,h)){for(let k=0;k<7;k++){const s=.7+(k%3)*.35,X=x+((k*271-T0*(90+k%4*50))%(w+400)+w+400)%(w+400)-200,Y=y+(k*137)%h;c.fillStyle='rgba(255,236,228,.13)';for(let j=0;j<4;j++){c.beginPath();c.ellipse(X+j*40*s,Y+Math.sin(j*2+k)*8,44*s,14*s,0,0,7);c.fill();}}return;}const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#3a2a6a');g.addColorStop(.55,'#d0708a');g.addColorStop(1,'#ffc27a');c.fillStyle=g;c.fillRect(x,y,w,h);
  for(let k=0;k<16;k++){const s=.6+(k%4)*.3,X=x+((k*173-T0*(30+k%4*26))%(w+300)+w+300)%(w+300)-150,Y=y+(k*97)%h;c.fillStyle=`rgba(255,240,235,${.16+.06*(k%3)})`;for(let j=0;j<4;j++){c.beginPath();c.ellipse(X+j*34*s,Y+Math.sin(j*2+k)*8,34*s,16*s,0,0,7);c.fill();}}
  c.fillStyle='rgba(60,90,160,.35)';c.fillRect(x,y+h*.9,w,h*.1);}
function n6Layer(c,L){if(!S||!S.mq||G.scene!=='out')return;const p=G.player,f=W3F(),st=mqStep()||'',T0=G.t||0,vis=q=>Math.abs(q.x-p.x)<G.vw*.75+260&&Math.abs(q.y-p.y)<G.vh*.75+440,add=(q,fn,dy)=>{if(vis(q))L.push({y:q.y+(dy||0),f:fn});},N=G.n6b;
  if(n6I()){const dark=/^n6_(isle|army|big|help|shield)$/.test(st);
    {const q=w3p(...N6.table);add(q,()=>w3Prop(c,f.n6shield?'u_table2':'u_table1',q.x,q.y+14,104));}
    N6CH.forEach(o=>{const q=w3p(o.x,o.y);add(q,()=>w3Prop(c,'u_chair',q.x,q.y+4,60));});{const q=w3p(250,99);add(q,()=>w3Prop(c,'u_gate',q.x,q.y,128));}
    if(f.n6start)for(const [x,y] of [[240,103],[260,103]]){const q=w3p(x,y);add(q,()=>{const im=w3Im('ship');if(!im)return;const W=im.naturalWidth/3,h=150*im.naturalHeight/W;c.drawImage(im,0,0,W,im.naturalHeight,q.x-75,q.y-h+24+Math.sin(T0*2+x)*2,150,h);});}
    if(f.n6sky)for(const g of N6G){const q=w3p(g.x-2,g.y-1);add(q,()=>w3Prop(c,g.w,q.x,q.y,50));}
    if(st==='n6_isle'||st==='n6_army'||st==='n6_big'){const J=st==='n6_isle';N6G.forEach((g,i)=>{const q=w3p(g.x,g.y),on=J||n6Do('g'+i)||st==='n6_big';add(q,()=>{w3Man(c,g.k,q.x,q.y,72,on?'down':'up',0);w3Lbl(c,q.x,q.y-76,g.n,on?'#9fe0ff':'#ffd0c0',12);});for(const d of [-32,32])add({x:q.x+d,y:q.y+12},()=>n5Fr(c,g.s,on?7:3,q.x+d,q.y+12,.9,d>0));add({x:q.x,y:q.y-22},()=>w3Prop(c,g.w,q.x,q.y-22,46));});}
    if(N&&N.k==='big'){const m=n6U();if(m){L.push({y:m.y+300,f:()=>{N6W.forEach((t,i)=>{if(i<N.c&&N.c)return;const a=T0*.35+i*1.256;w3Lbl(c,m.x+Math.cos(a)*150,m.y-110+Math.sin(a)*70,t,'#e0c8ff',12);});}});}if(N.cq){const q=N.cq.q,z=w3p(q.x,q.y);add(z,()=>w3Man(c,q.sh,z.x,z.y,66,'up',0));}}
    if(dark)L.push({y:p.y+5000,f:()=>{c.fillStyle='rgba(30,10,60,.3)';c.fillRect(G.cam.x-40,G.cam.y-40,G.vw+80,G.vh+80);if(st==='n6_isle'){const q=w3p(250,74),im=w3Im('p_u_swirl');c.save();c.translate(q.x,q.y-60);const z=1+Math.sin(T0*1.3)*.06;c.scale(z,z);c.globalAlpha=.88;if(im)c.drawImage(im,-190,-90,380,380*im.naturalHeight/im.naturalWidth);c.restore();}}});
    if(st==='n6_me'&&G.n6m){const M=G.n6m;for(const o of M.L)add(o,()=>{const hop=o.real?0:Math.abs(Math.sin(T0*6+o.ph))*6;drawAvatar0(c,S.ch,o.x,o.y-hop,o);if(!o.real&&!M.done&&Math.sin(T0*1.1+o.ph)>-.1)w3Lbl(c,o.x,o.y-72-hop,M.r===2&&(Math.floor(o.ph*2)%2)?'ぼくも たすけに いくぞ！':'ぼくが ほんものだ！','#fff',12);});
      add(M.cry,()=>{const u=Math.sin(T0*2)*.5+.5;w3Lbl(c,M.cry.x,M.cry.y-16,'えーん……','#9fd0ff',14);c.fillStyle=`rgba(255,240,170,${.25+u*.3})`;c.beginPath();c.arc(M.cry.x,M.cry.y,22+u*6,0,7);c.fill();},900);
      L.push({y:p.y-1,f:()=>{c.strokeStyle=`rgba(255,226,110,${.6+Math.sin(T0*5)*.25})`;c.lineWidth=4;c.beginPath();c.ellipse(p.x,p.y-2,26,11,0,0,7);c.stroke();}});
      L.push({y:p.y+5000,f:()=>{const g=c.createRadialGradient(p.x,p.y-20,110,p.x,p.y-20,430);g.addColorStop(0,'rgba(26,10,50,.12)');g.addColorStop(1,'rgba(26,10,50,.72)');c.fillStyle=g;c.fillRect(G.cam.x-40,G.cam.y-40,G.vw+80,G.vh+80);}});}
    if(st==='n6_help'){const h=G.n6h||0;L.push({y:p.y-400,f:()=>{const gr=c.createRadialGradient(p.x+20,p.y-26,8,p.x+20,p.y-26,120+h*50);gr.addColorStop(0,`rgba(255,238,170,${.55+h*.25})`);gr.addColorStop(1,'rgba(255,238,170,0)');c.fillStyle=gr;c.fillRect(p.x-180,p.y-230,400,400);}});L.push({y:p.y+3,f:()=>{c.save();c.globalAlpha=.92;w3Prop(c,'u_hand',p.x-6+Math.sin(T0*9)*1.5,p.y+26,132);c.restore();const x1=KU.x-16,y1=KU.y-26,x0=p.x+20,y0=p.y-24;c.strokeStyle=`rgba(255,236,150,${.25+h*.4})`;c.lineWidth=3;c.setLineDash([6,8]);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.setLineDash([]);w3Lbl(c,(x0+x1)/2,p.y-84,h>=1.5?'あと すこし！':'てを のばせ！','#ffe28a',18);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(p.x-34,p.y+34,68,8);c.fillStyle='#ffd23f';c.fillRect(p.x-33,p.y+35,66*Math.min(1,h/1.5),6);}});}
    if(st==='n6_tiny'){const q=w3p(...N6.tiny);add(q,()=>{w3HisoDraw(c,q.x,q.y,20,'');});}
    if(f.n6tiny){const q=w3p(259,93);add(q,()=>{c.save();c.filter='none';c.globalAlpha=.9;c.fillStyle='#bfe4ff';c.beginPath();c.arc(q.x,q.y-10+Math.sin(T0*2)*2,10,0,7);c.fill();c.fillStyle='#ffb03f';c.fillRect(q.x-5,q.y-13+Math.sin(T0*2)*2,3,3);c.fillRect(q.x+3,q.y-13+Math.sin(T0*2)*2,3,3);c.restore();});}
    if(f.n6sky&&!f.n6end)L.push({y:p.y+5000,f:()=>{for(let k=0;k<22;k++){const w=G.vw+40,h=G.vh+40,X=((k*137+T0*14-G.cam.x)%w+w)%w,Y=((k*71+T0*(20+k%4*6)-G.cam.y)%h+h)%h;c.fillStyle=['#ffd0e0','#fff','#ffe28a'][k%3];c.save();c.translate(G.cam.x-20+X,G.cam.y-20+Y);c.rotate(T0+k);c.fillRect(-3,-2,6,4);c.restore();}}});}
  if(n6S()){L.push({y:-1e9,f:()=>n6Sky(c)});if(G.n6ride){const u=Math.sin(T0*3)*4,P=curPet(),k=(P&&!P.egg&&P.kind)||'fire';L.push({y:p.y-2,f:()=>drawPetCore(c,{kind:k,name:'',lv:30},{x:p.x,y:p.y+16,dir:'right',fd:1,moving:true,atk:0,t:T0,hurt:0},2,true,0)});L.push({y:p.y+1,f:()=>drawAvatar0(c,'kuro',p.x-19,p.y-44+u,Object.assign({},KU,{dir:'up',moving:false,toolT:0,atkT:0}))});}
    if(N&&N.st==='charge'){const m=n6U();if(m)L.push({y:p.y+6000,f:()=>{const u=1-N.t/3.4;c.save();c.globalAlpha=.5+.4*Math.sin(T0*20);c.fillStyle='#d8a0ff';c.beginPath();c.arc(m.x,m.y-90,20+u*50,0,7);c.fill();c.restore();}});}
    if(G.n6gd>0)L.push({y:p.y+6001,f:()=>{const im=w3Im('p_u_shield'),s=90+(.9-G.n6gd)*50;c.save();c.globalAlpha=Math.min(1,G.n6gd*1.6);if(im)c.drawImage(im,p.x-s/2,p.y-70-s/2,s,s*im.naturalHeight/im.naturalWidth);c.strokeStyle='#ffe28a';c.lineWidth=5;c.beginPath();c.arc(p.x,p.y-70,s*.62,0,7);c.stroke();c.restore();}});
    if(G.n4sl){const a=G.n4sl;L.push({y:p.y+7000,f:()=>{const u=clamp((a.t-.35)/.35,0,1),R=210;if(u<=0)return;c.save();c.globalAlpha=1-clamp((a.t-.8)/.3,0,1);c.lineCap='round';for(const [s,col] of [[1,'#ffb03f'],[-1,'#5ac8ff']])for(const [lw,cl] of [[28,col],[11,'#fff']]){c.strokeStyle=cl;c.lineWidth=lw;c.beginPath();c.moveTo(a.x-R*s,a.y-R*.7);c.lineTo(a.x-R*s+2*R*s*u,a.y-R*.7+1.4*R*u);c.stroke();}c.restore();}});}}
}
{const cl=c2CastleL;c2CastleL=function(c,L){cl(c,L);try{n6Layer(c,L);}catch(e){if(!G._n6d){G._n6d=1;console.warn('n6Layer',e);}}};}
{const s=isSolid;isSolid=function(tx,ty){if(S&&S.ch3&&tx>=S6I.x&&tx<S6I.x+S6I.w&&ty>=S6I.y&&ty<S6I.y+S6I.h){if(Math.abs(tx-250)<=1&&(ty===83||ty===82))return true;for(const q of N6CH)if(tx===q.x&&ty===q.y)return true;if(ty===99&&(tx===248||tx===252))return true;}return s(tx,ty);};}
Object.assign(window.__w3,{N6,N6G,N6CH,n6b:()=>G.n6b,n6K,n6U,n6m:()=>G.n6m,n6h:()=>G.n6h,findAction:()=>findAction(),isSolid:(x,y)=>isSolid(x,y),c2OjDoor:()=>c2OjDoor()});

document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n6y]');if(!b||!G.n6ln)return;if(b.dataset.n6y==='よい'){G.n6yo=1;SFX.lvl&&SFX.lvl();G.n6ln();}else{G.n6yn=1;SFX.bad&&SFX.bad();refreshPanel();}});

/* v3.58 おなじ ところで まけたら、つぎは てきの こうげきが よわく なる（1かいで 25%、2かい いじょうで 45%） */
{const r=w3Resp;w3Resp=function(st){if(S&&S.mq&&st){const f=S.mq.f;f.w3ls=f.w3ls===undefined||f.w3lk!==st?1:Math.min(2,f.w3ls+1);f.w3lk=st;setTimeout(()=>toast('💪 こんどは、てきの こうげきが すこし よわく なるよ'),3200);}return r(st);};
 const h=hurtPlayer;hurtPlayer=function(d,...a){const f=S&&S.mq&&S.mq.f;if(f&&f.w3ls&&f.w3lk===mqStep())d=Math.max(1,d*(f.w3ls>1?.55:.75));return h(d,...a);};}
