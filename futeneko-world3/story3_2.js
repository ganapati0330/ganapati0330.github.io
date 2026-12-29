'use strict';
/* =====================================================================
   だい3しょう だい2わ「『たすけて』が いえない くに」
   story3.js の あとに 読みこむ。北の 雪の国・星さがし・そり・決闘・羊牧場。
   ===================================================================== */
const W3_2=1;
Object.assign(W3SH,{koyuki:W3IMG+'koyuki_sheet.webp'+W3V,yukino:W3IMG+'yukino_sheet.webp'+W3V,fubuki:W3IMG+'fubuki_sheet.webp'+W3V,panko:W3IMG+'panko_sheet.webp'+W3V,sheep:W3IMG+'sheep_sheet.webp'+W3V});

/* ---------- 地図：きたの くに ---------- */
const NT={x:-47,y:-241,w:51,h:36},NV={x:-101,y:-336,w:31,h:18},NS={x:-103,y:-304,w:35,h:63},NU={x:50,y:-384,w:31,h:46},NR={x:-5,y:-61,w:19,h:21},NROAD=x=>Math.abs(x+22)<45;
const N2={gate:[-22,-199],plaza:[-22,-229],school:[-8,-212],bake:[-35,-211],west:[-48,-226],l0:[-86,-243],lamps:[[-86,-259],[-86,-275],[-86,-291]],nushi:[-86,-312],sled:[-84,-327],ug:[65,-341],boss:[65,-372],door:[-22,-236]};
const N2B=[ // p=絵, x,y=足もと, w=絵の幅, s=当たり [左右, 奥行き]
 {p:'n_castle',x:-22,y:-238,w:350,s:[5,4]},{p:'n_bakery',x:-35,y:-214,w:176,s:[2,2]},{p:'n_school',x:-8,y:-215,w:182,s:[2,2]},
 {p:'n_houseA',x:-36,y:-222,w:158,s:[2,2]},{p:'n_houseB',x:-8,y:-223,w:158,s:[2,2]},{p:'n_houseB',x:-38,y:-231,w:158,s:[2,2]},{p:'n_houseA',x:-5,y:-231,w:158,s:[2,2]},
 {p:'n_hut',x:-94,y:-329,w:150,s:[2,2]},{p:'n_hut',x:-77,y:-330,w:150,s:[2,2]},{p:'n_hut',x:-93,y:-322,w:140,s:[2,2]}];
const N2SNOW=[[-28,-224],[-16,-223],[-31,-229],[-13,-229],[-25,-216],[-18,-211]];
const N2PIL=[[59,-376],[71,-376],[58,-368],[72,-368],[65,-379]];
const N2SITE=[{x:0,y:-57,n:'きたの すみ',d:'🌲 木の かげが あって すずしい'},{x:4,y:-51,n:'まんなか',d:'🌿 くさが いちばん おおい'},{x:0,y:-45,n:'みちの ちかく',d:'🏡 むらから ちかくて べんり'}];
{const _g=genMap;genMap=function(){_g();
  const R=mulberry32(40404),set=(x,y,t,o,d)=>{if(!inMap(x,y))return;const i=idx(x,y);if(t!=null)tiles[i]=t;objs[i]=o||0;deco[i]=d||0;};
  const way=(a,b,w,t)=>{let [x,y]=a;const [x2,y2]=b;const h=w>>1;for(;;){for(let j=-h;j<w-h;j++)for(let i=-h;i<w-h;i++){const q=inMap(x+i,y+j)&&tiles[idx(x+i,y+j)];set(x+i,y+j,q===T.WATER?T.BRIDGE:t,0,0);}if(x===x2&&y===y2)break;if(Math.abs(x2-x)>Math.abs(y2-y))x+=Math.sign(x2-x);else y+=Math.sign(y2-y);}};
  const fill=(r,f)=>{for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)f(x,y);};
  // むらから きたの もんへ
  for(let y=-63;y<=-60;y++)for(let x=-23;x<=-21;x++)set(x,y,T.PATH);
  way([-22,-48],[-22,-196],3,T.PATH);
  for(let x=-66;x<=22;x++)for(let y=-197;y<=-196;y++)if(x<-24||x>-20)set(x,y,T.SNOW,O.CWALL);
  way([-22,-196],[-22,-206],3,T.STONE);
  // じょうかまち
  fill({x:NT.x-2,y:NT.y-2,w:NT.w+4,h:NT.h+4},(x,y)=>{const e=x<NT.x||y<NT.y||x>=NT.x+NT.w||y>=NT.y+NT.h;set(x,y,T.SNOW,e?(R()<.6?O.TREE:O.BIG):0,!e&&R()<.08?2:0);});
  way([-22,-206],[-22,-236],3,T.STONE);way([-22,-207],[-22,-204],3,T.STONE);
  fill({x:-30,y:-233,w:17,h:7},(x,y)=>set(x,y,T.STONE));way([-35,-212],[-8,-212],2,T.STONE);way([-39,-220],[-5,-220],2,T.STONE);
  way([-30,-226],[-50,-226],3,T.STONE);
  // にしの とうげ（ふぶき）
  way([-50,-226],[-86,-226],3,T.SNOW);fill({x:-90,y:-240,w:9,h:15},(x,y)=>set(x,y,T.SNOW,0,R()<.1?2:0));
  fill({x:NS.x-2,y:NS.y,w:NS.w+4,h:NS.h},(x,y)=>{const e=x<NS.x||x>=NS.x+NS.w;const on=Math.abs(x+86)<5;set(x,y,T.SNOW,e?O.BIG:(on?0:(R()<.05?O.TREE:R()<.03?O.ROCK:0)),!e&&R()<.12?2:0);});
  for(let x=NS.x-2;x<NS.x+NS.w+2;x++)if(Math.abs(x+86)>3)for(const y of [NS.y+NS.h-1,NS.y,NS.y-1])set(x,y,T.SNOW,O.BIG);
  // とうげの ひろば
  fill({x:-99,y:-319,w:27,h:15},(x,y)=>{const d=((x+86)/12)**2+((y+311)/7.4)**2;set(x,y,T.SNOW,d<=1||Math.abs(x+86)<3?0:O.BIG,d<1&&R()<.1?2:0);});
  // ゆきやまの むら
  fill({x:NV.x-1,y:NV.y-2,w:NV.w+2,h:NV.h+1},(x,y)=>{const e=x<NV.x||y<NV.y||x>=NV.x+NV.w;set(x,y,T.SNOW,e?O.BIG:0,!e&&R()<.1?2:0);});
  for(let x=-101;x<=-71;x++)if(Math.abs(x+86)>3)set(x,-319,T.SNOW,O.BIG);
  way([-86,-240],[-86,-330],2,T.SNOW);
  // しろの ちか
  fill({x:NU.x-2,y:NU.y-2,w:NU.w+4,h:NU.h+4},(x,y)=>set(x,y,T.CAVE,O.CWALL));
  const cave=(x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)set(x,y,T.CAVE,0);};
  cave(61,-344,9,5);cave(63,-350,5,7);cave(54,-356,23,7);cave(63,-361,5,6);cave(54,-383,23,23);
  for(const [x,y] of [[57,-354],[73,-354],[60,-351],[70,-351]])set(x,y,T.CAVE,O.CRYSD);
  // ひつじの まきば（むらの ひがし）
  fill({x:NR.x-2,y:NR.y-2,w:NR.w+4,h:NR.h+4},(x,y)=>{const e=x<NR.x||y<NR.y||x>=NR.x+NR.w||y>=NR.y+NR.h;set(x,y,T.GRASS,e?(R()<.6?O.TREE:O.BUSH):0,!e&&R()<.3?1:0);});
  for(let y=-52;y<=-48;y++)for(let x=-9;x<=-3;x++)set(x,y,T.GRASS,0,R()<.2?1:0);
};}
AREAS.unshift({x:NT.x,y:NT.y,w:NT.w,h:NT.h,name:'ゆきの みやこ'},{x:NV.x,y:NV.y,w:NV.w,h:NV.h,name:'ゆきやまの むら'},{x:-99,y:-320,w:27,h:17,name:'ふぶきの とうげ'},{x:NS.x,y:NS.y,w:NS.w,h:NS.h,name:'ふぶきの やまみち'},{x:NU.x,y:NU.y,w:NU.w,h:NU.h,name:'こおりの しろの ちか'},{x:NR.x,y:NR.y,w:NR.w,h:NR.h,name:'ひつじの まきば'});
ZONES.w3ug={x:NU.x,y:-357,w:NU.w,h:17,name:'こおりの しろの ちか',mobs:['koorislime','yukigob','koorislime'],max:6,lv:'20〜22'};
ZONES.w3north={x:-195,y:-392,w:345,h:200,name:'きたの せつげん',mobs:['koorislime','ginwolf','yukigob'],max:9,wide:1,lv:'20〜23'};
const N2SAFE=[NT,NV,NS,NR,{x:-99,y:-320,w:27,h:17},{x:-52,y:-230,w:6,h:8},{x:-92,y:-242,w:46,h:18},{x:-28,y:-206,w:13,h:12},{x:NU.x-2,y:-386,w:NU.w+4,h:28}];
{const z=zoneAt;zoneAt=function(tx,ty){if(ty<-40){if(N2SAFE.some(r=>inRect(tx,ty,r)))return null;if(inRect(tx,ty,ZONES.w3ug))return 'w3ug';}return z(tx,ty);};
 const n=noWild;noWild=function(tx,ty){return N2SAFE.some(r=>inRect(tx,ty,r))||inRect(tx,ty,NU)||n(tx,ty);};
 const a=areaLv;areaLv=function(tx,ty){if(ty<-61&&tx>-130&&tx<60)return 21;return ty<-192?22:a(tx,ty);};}
WARPP.w3vil=[-26,-46,'まぜこぜの むら'];WARPP.w3ice=[-26,-208,'ゆきの みやこ'];

/* ---------- ボス ---------- */
MOB.w3nushi={n:'ふぶきの ぬし',base:'golem',sc:3,pal:{b1:'#dfeaf4',b2:'#fff',b3:'#a8cfe8',eye:'#3a8fe0'},hp:2600,atk:36,def:10,exp:1800,g:[700,1000],spd:46,aggro:420,drop:[['wood',6],['herb',4]],r:40,boss:1,skills:['slam','rock','slam'],lv:24};
MOB.w3yoroi={n:'とうけつの よろい',base:'golem',sc:3,pal:{b1:'#7a90b0',b2:'#a8c0dc',b3:'#dff0ff',eye:'#6ad0ff'},hp:3200,atk:40,def:12,exp:2600,g:[1000,1500],spd:62,aggro:600,drop:[['iron_ore',8],['herb',4]],r:32,boss:1,skills:['dash'],lv:26,w3c:1};
MOB.w3kuro={n:'クロネコ',base:'wolf',sc:1.6,pal:{body:'#222',leg:'#111',eye:'#ffd23f'},hp:2000,atk:34,def:8,exp:900,g:[0,0],spd:120,aggro:900,drop:[['herb',1]],r:20,boss:1,skills:['dash'],lv:24,w3c:1};
function w3BossSheet(t,file,W,H,k){BOSSSHEET[t]=['x'+t,W3IMG+file+'.webp'+W3V,W,H,k/MOB[t].sc];const im=new Image();im.onload=()=>{const sp={};for(let f=0;f<8;f++)sp['x'+t+f]=[(f%4)*W,Math.floor(f/4)*H,W,H,W*k/MOB[t].sc,H*k/MOB[t].sc];BOSSIMG[t]={img:im,s:sp,k:'x'+t,R:1/MOB[t].sc};};im.src=W3IMG+file+'.webp'+W3V;}
w3BossSheet('w3nushi','boss_nushi',320,320,.66);w3BossSheet('w3yoroi','boss_yoroi',360,340,.6);w3BossSheet('w3kuro','boss_kuro',300,280,.42);
const n2Mob=()=>w3Mob('w3nushi')||w3Mob('w3yoroi')||w3Mob('w3kuro');
function n2Up(t,x,y,hits,dm){const d=MOB[t],L=S.lv|0;d.hp=Math.round(Math.max(200,(atk()-d.def*.5)*hits));d.atk=Math.round(maxHp()*.085*(dm||1)+Math.min(defv(),400)*.6);d.exp=Math.round(needExp(L)*(t==='w3kuro'?.3:.6));const q=w3p(x,y),m=spawnMob(t,q.x,q.y,null,{});if(!m)return null;m.hp=m.maxHp=d.hp;m.mul=1;m.dmul=1;m.home={x:q.x,y:q.y};m.state='chase';G.shake=.5;SFX.boss&&SFX.boss();banner('⚔️ '+d.n);G.n2={ph:0,sh:t!=='w3kuro',st:'walk',t:1.6,miss:0,pil:N2PIL.map(()=>1)};return m;}
/* かたい まもりの ある あいだは きかない。1/3ずつ けずる */
{const _d=dealDamage;dealDamage=function(m,dmg,ang,kb,o){
  if(/^w3(nushi|yoroi|kuro)$/.test(m.type)&&G.n2){const N=G.n2,now=performance.now();const no=t=>{if(!N.bt||now-N.bt>600){N.bt=now;floatText(m.x,m.y-MOB[m.type].r*3.4,t,'#bfe8ff',14);burst(m.x,m.y-40,'#dff4ff',5);tone(900,.06,'square',.03);}};
    if(N.end)return;
    if(m.type==='w3nushi'&&N.sh)return no('カチン！ ぶあつい こおりだ');
    if(m.type==='w3yoroi'&&N.sh)return no(N.st==='stun'?'いまだ！ 🔥で かぶとを とかせ':'キーン！ こおりの かぶとが かたい');
    if(m.type==='w3kuro'&&N.st!=='stun')return no('キン！ うけとめられた');
    const lim=m.maxHp*[2/3,1/3,0][N.ph];dmg=Math.max(1,Math.min(dmg,Math.max(1,Math.ceil(m.hp-lim))));
    if(m.type==='w3kuro'&&N.ph===2&&dmg>=m.hp-1){N.end=1;n2DuelEnd(m);return;}
    _d(m,dmg,ang,0,o);
    if(N.ph<2&&m.hp<=lim+1){N.ph++;
      if(m.type==='w3nushi'){N.sh=true;m.act=null;m.skillT=1.6;noise(.5,.2,1800);floatText(m.x,m.y-130,'また こおりついた！','#bfe8ff',16);}
      else if(m.type==='w3yoroi'){N.sh=true;N.st='walk';N.t=1.4;N.pil=N.pil.map(()=>1);floatText(m.x,m.y-120,'かぶとが また こおった！','#bfe8ff',16);noise(.5,.2,1800);}
      else{N.st='walk';N.t=.9;const s=['「……まだだ！」','「なんで、なんで あいつを かばうんだ！」'][N.ph-1];floatText(m.x,m.y-90,s,'#ffe28a',15);}}
    return;}
  _d(m,dmg,ang,kb,o);};}
/* ドラゴンや まほうの こうげきも、まもりの ある あいだは きかない */
{const h=applyHit;applyHit=function(m,dmg,...a){const N=G.n2;
  if(N&&/^w3(nushi|yoroi|kuro)$/.test(m.type)){if(N.end||(m.type==='w3kuro'?N.st!=='stun':N.sh))return;const lim=N.ph<2?m.maxHp*[2/3,1/3][N.ph]:m.type==='w3kuro'?2:0;dmg=Math.min(dmg,m.hp-lim);if(dmg<=0)dmg=m.type==='w3kuro'&&N.ph===2?0:1;}
  const K=G.w3n;if(K&&m.type==='w3neb'){if(K.shield)return;const lim=K.st===0?m.maxHp*.68:K.st===2?m.maxHp*.34:0;dmg=Math.max(1,Math.min(dmg,m.hp-lim));}
  return h(m,dmg,...a);};}
/* とっしんを 柱に ぶつけさせる */
{const _u=updateBoss;updateBoss=function(m,dt){if(!MOB[m.type].w3c||!G.n2)return _u(m,dt);
  const N=G.n2,p=G.player,d=MOB[m.type],K=m.type==='w3kuro';if(G.dead||N.end){m.w3f=0;return;}
  const dx=p.x-m.x,dy=p.y-m.y,L=Math.hypot(dx,dy)||1;N.t-=dt;
  if(N.st==='walk'){m.dir=dx>0?1:-1;m.w3f=[1,0,2,0][Math.floor(G.t*(K?9:5))%4];if(L>70)moveEnt(m,dx/L*d.spd*dt,dy/L*d.spd*dt,12);
    if(L<d.r+30&&(N.sw=(N.sw||0)-dt)<=0){N.sw=1.7;addWarn({x:p.x,y:p.y-4,r:K?34:44,t:.75,max:.75,dmg:d.atk*.8,col:'#9fdcff'});m.w3f=3;}
    if(N.t<=0){N.st='prep';N.t=K?.75:.95;N.a=Math.atan2(p.y-m.y,p.x-m.x);floatText(m.x,m.y-d.r*3.2,K?'「いくぞ！」':'ギギギ……','#fff',15);tone(300,.4,'sawtooth',.05,200);}}
  else if(N.st==='prep'){m.w3f=3;if(N.t>.3)N.a=Math.atan2(p.y-m.y,p.x-m.x);m.dir=Math.cos(N.a)>0?1:-1;if(N.t<=0){N.st='dash';N.t=1.5;N.hit=0;noise(.3,.15,700);}}
  else if(N.st==='dash'){m.w3f=5;const v=K?430:390,ox=m.x,oy=m.y;moveEnt(m,Math.cos(N.a)*v*dt,Math.sin(N.a)*v*dt,10);if(Math.random()<.7)G.parts.push({x:m.x,y:m.y-4,vx:0,vy:-20,life:.4,col:'rgba(220,240,255,.8)',sz:5,g:0});
    if(!N.hit&&L<d.r+16){N.hit=1;hurtPlayer(d.atk,m.x,m.y);}
    const k=N2PIL.findIndex((q,i)=>N.pil[i]&&Math.hypot(w3p(...q).x-m.x,w3p(...q).y-m.y)<54);
    if(k>=0){N.pil[k]=0;N.st='stun';N.t=K?4.2:6.5;N.miss=0;G.shake=.6;noise(.5,.3,1500);const q=w3p(...N2PIL[k]);for(let i=0;i<24;i++)burst(q.x+rnd(-24,24),q.y-rnd(0,70),'#dff4ff',2);floatText(m.x,m.y-d.r*3.4,'いまだ！','#9fff9f',18);if(N.pil.every(v=>!v))setTimeout(()=>{if(G.n2)G.n2.pil=N2PIL.map(()=>1);},7000);}
    else if(N.t<=0||Math.hypot(m.x-ox,m.y-oy)<v*dt*.35){N.miss++;if(N.miss>=3){N.miss=0;N.st='stun';N.t=K?3:5;floatText(m.x,m.y-d.r*3.4,K?'「はあ、はあ……」':'うごきが とまった！','#9fff9f',16);}else{N.st='walk';N.t=K?.9:1.5;}}}
  else if(N.st==='stun'){m.w3f=6;if(Math.random()<.2)G.parts.push({x:m.x+rnd(-12,12),y:m.y-d.r*2.2,vx:0,vy:-20,life:.6,col:'#ffe28a',sz:4,g:0});if(N.t<=0){if(m.type==='w3yoroi'&&!N.sh){N.sh=true;floatText(m.x,m.y-120,'かぶとが また こおった！','#bfe8ff',15);}N.st='walk';N.t=1.4;}}
 };}
function n2Fly(tx,ty,cb){const E=G.petE,p=G.player;G.n2fly={t:0,x0:E?E.x:p.x,y0:(E?E.y:p.y)-30,x1:tx,y1:ty};tone(420,.3,'sawtooth',.05,300);setTimeout(()=>{for(let k=0;k<30;k++)burst(tx+rnd(-34,34),ty+rnd(-34,34),k%2?'#ff9a2a':'#bfe8ff',2);noise(.5,.2,900);G.shake=.4;cb();},900);}

/* ---------- 星さがし ---------- */
const N2DIP=[[158,-2],[130,0],[133,42],[161,36],[126,72],[121,101],[139,130]],N2CAS=[[-96,-46],[-122,-22],[-101,2],[-120,27],[-97,49]];
function n2Sky(mode,done,again){const R=Math.random()*360;const dec=[];const rr=mulberry32((Math.random()*1e9)|0);
  while(dec.length<9){const a=rr()*6.283,r=45+rr()*115,x=Math.cos(a)*r,y=Math.sin(a)*r;if([...N2DIP,...N2CAS,...dec].every(q=>Math.hypot(q[0]-x,q[1]-y)>25))dec.push([x,y]);}
  G.n2sky={mode,R,dec,done,ok:0,miss:0,again};n2SkyShow();}
function n2SkyShow(){openPanel('⭐ きたの ほしを さがそう',()=>{const K=G.n2sky,D=/d/.test(K.mode),C=/c/.test(K.mode);
  const st=(x,y,r,id,hi)=>`<g data-n2star="${id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="12.5" fill="transparent"/><circle cx="${x}" cy="${y}" r="${hi?r+1.4:r}" fill="${hi?'#ffd23f':'#fff8d8'}">${hi?`<animate attributeName="r" values="${r};${r+3};${r}" dur="1.4s" repeatCount="indefinite"/>`:''}</circle></g>`;let g='';
  for(let i=0;i<60;i++){const a=i*2.4,r=12+(i*37%168);g+=`<circle cx="${Math.cos(a)*r}" cy="${Math.sin(a)*r}" r=".9" fill="#9fb4e0"/>`;}
  const ln=(P,o)=>P.map((q,i)=>(i?'L':'M')+q.join(' ')).join('')+(o||'');
  if(D)g+=`<path d="${ln([N2DIP[3],N2DIP[0],N2DIP[1],N2DIP[2],N2DIP[3]])}M${N2DIP[2]}L${N2DIP[4]}L${N2DIP[5]}L${N2DIP[6]}" fill="none" stroke="#6a86c8" stroke-width="1.4" stroke-dasharray="3 3"/>`+N2DIP.map((q,i)=>st(...q,3.6,'d'+i,i<2)).join('');
  if(C)g+=`<path d="${ln(N2CAS)}" fill="none" stroke="#6a86c8" stroke-width="1.4" stroke-dasharray="3 3"/>`+N2CAS.map((q,i)=>st(...q,3.6,'c'+i,i===2)).join('');
  g+=K.dec.map((q,i)=>st(...q,2.8,'x'+i)).join('')+st(0,0,3.8,'N');
  if(K.ok||K.miss>1){if(D)g+=`<path d="M158 -2L130 0L0 0" stroke="#ffd23f" stroke-width="2" fill="none"/>`+[1,2,3,4].map(i=>`<circle cx="${130-26*i}" cy="0" r="2" fill="#ffd23f"/>`).join('');else g+=`<path d="M-101 2L0 0" stroke="#ffd23f" stroke-width="2" fill="none"/>`;}
  if(K.ok)g+='<circle r="11" fill="none" stroke="#ffd23f" stroke-width="2.5"/>';
  const how=D?'① <b>ひしゃくの かたち</b>（ほくとしちせい）を さがす<br>② さきの <b>きいろい 2つの ほし</b>を むすぶ<br>③ そのまま <b>5つぶん</b> のばした さきが「きたの ほし」':'① <b>Wの かたち</b>（カシオペヤざ）を さがす<br>② まんなかの <b>きいろい ほし</b>を みつける<br>③ その ほしの <b>とがった ほう</b>へ すすむと「きたの ほし」';
  const msg=K.ok?'⭕ <b>みつけた！ きたの ほし（ほっきょくせい）</b><br>この ほしは、ひとばんじゅう ほとんど うごかない。<b>この したが、いつも「きた」</b>だよ。':K.miss?'🤔 ちがう ほし みたい。'+(K.miss>1?'きいろい せんの さきを みて！':'ほしの かたちから、さきを のばして みよう'):'👆 きたの ほしだと おもう ほしを、タップしてね';
  return `<div class="msg" style="line-height:1.6;display:block">${how}</div><svg viewBox="-172 -172 344 344" style="display:block;margin:6px auto;width:min(100%,360px,max(200px,54vh));border-radius:14px;background:radial-gradient(circle,#1c2c5e,#0a1028)"><g transform="rotate(${K.R})">${g}</g></svg><div style="text-align:center;line-height:1.6;min-height:3em">${msg}</div>${K.ok?'<div style="text-align:right"><button class="big" data-n2star="ok">▶ きたへ すすむ</button></div>':''}`;});}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n2star]');const K=G.n2sky;if(!b||!K)return;const id=b.dataset.n2star;if(id==='ok'){G.n2sky=null;closePanel();K.done&&K.done();return;}if(K.ok)return;if(id==='N'){K.ok=1;SFX.lvl&&SFX.lvl();}else{K.miss++;SFX.bad&&SFX.bad();}refreshPanel();});

/* ---------- むかしの もじ ---------- */
const N2ABC='ゆうめしをたべていゃにらよおとかれはそでまだみぬわがこへなくもえちん',N2ORD=[21,38,11,50,28,13,44,37,26,7,41,19,52,22,35,14,56,25,42,49,33,10,45,30,6,54,17,39,12,36,57,24,51,3];
function n2Gly(ch,col,sz){const b=N2ORD[N2ABC.indexOf(ch)]|0;let d='M20 38V5';const P=[[30,1],[30,-1],[21,1],[21,-1],[13,1],[13,-1]];P.forEach(([y,s],i)=>{if(b>>i&1)d+=`M20 ${y}Q${20+s*6} ${y-1} ${20+s*12} ${y-7}`;});return `<svg viewBox="0 0 40 42" style="width:${sz||34}px;height:${(sz||34)*1.05}px;vertical-align:middle"><path d="${d}" fill="none" stroke="${col||'#6a4422'}" stroke-width="3.4" stroke-linecap="round"/>${b&1?'<circle cx="33" cy="22" r="2.4" fill="#6a9a3a"/>':'<circle cx="20" cy="5" r="2.4" fill="#6a9a3a"/>'}</svg>`;}
const n2Word=(w,sz)=>[...w].map(ch=>n2Gly(ch,0,sz)).join('');
const N2LET=['まだ みぬ わがこへ','まおうに ならなくて よい','ゆうしゃに ならなくても よい','おまえが だれかと ゆうめしを','たべて いたら','とうちゃんは それで うれしい'];
function n2Letter(known,only){const nw=known===N2A?N2A:known.startsWith(N2A)?(known.length>N2A.length+11?known.slice(N2A.length+11):known.slice(N2A.length)):known;return `<div class="w3let" style="background:#f6e6bd;border-radius:12px;padding:10px 6px;text-align:center;line-height:2;box-shadow:inset 0 0 18px rgba(140,90,30,.35)">${N2LET.map(l=>[...l].map(ch=>ch===' '?'&nbsp;':known.includes(ch)?`<b style="font-size:19px;color:${nw.includes(ch)?'#b0401a;background:#ffe27a;border-radius:5px;padding:0 1px':'#6a4a2a'}">${ch}</b>`:n2Gly(ch,'#8a6a44',19)).join('')).join('<br>')}<div style="font-size:12px;line-height:1.4;color:#6a4a2a">🟨 きょう よめるように なった もじ</div></div>`;}
const N2A='ゆうめしをたべてい',N2QZ=[['うし',['うし','いし','うめ'],'🐄'],['うめ',['ゆめ','うめ','うた'],''],['いた',['いて','たい','いた'],''],['ゆうめしを',['ゆうべしを','ゆうめしを','ゆめうしを'],'']];
function n2Lesson(done){G.n2les={i:0,done,ng:0};openPanel('🏫 むかしの もじ',()=>{const K=G.n2les,q=N2QZ[K.i];
  const tb=`<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;background:#fff8e6;border-radius:10px;padding:6px">${[...N2A].map(ch=>`<span style="display:inline-block;text-align:center;width:44px">${n2Gly(ch)}<br><b>${ch}</b></span>`).join('')}</div>`;
  return `<div class="msg" style="line-height:1.6;display:block">せんせい「この くにに のこる、むかしの もじの おてほんです。きの えだの かたちを、よく みくらべてね」<br><small>※この おはなしの なかだけの もじだよ。ほんとうの せかいにも、むかしの もじを しらべて よむ ひとが いるよ</small></div>${tb}<div style="text-align:center;margin:10px 0 4px"><small>もんだい ${K.i+1}/${N2QZ.length}　なんと よむ？</small><br>${n2Word(q[0],q[0].length>3?40:52)}</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${q[1].map(w=>`<button class="big" data-n2les="${w}">${w}</button>`).join('')}</div><div style="text-align:center;min-height:1.6em;margin-top:6px">${K.ng?'🤔 おしい！ ひとつずつ、おてほんと くらべて みよう':''}</div>`;});}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n2les]');const K=G.n2les;if(!b||!K)return;if(b.dataset.n2les===N2QZ[K.i][0]){SFX.harvest&&SFX.harvest();K.i++;K.ng=0;if(K.i>=N2QZ.length){G.n2les=null;closePanel();K.done();return;}}else{K.ng=1;SFX.bad&&SFX.bad();}refreshPanel();});

/* ---------- 会話・できごと ---------- */
const kFace=()=>W3KU,gFace=()=>npcFace('glacia');
function n2Gate(){const f=W3F();c2Pages([
  {t:'🐑 ゆきの もん',ic:w3Face('koyuki'),pic:'w3:gate2',h:'おおきな いしの もんの まえに、ひつじを つれた おんなのこが いた。<br><br>コユキ「あっ、メリー！ かえって きたのね！<br>……まおうさまの、こ？ ほんとうに きて くれたんだ」'},
  {t:'✉️ てがみの わけ',ic:w3Face('koyuki'),h:'コユキ「あの てがみを ひつじに むすんだのは、わたしなの。<br>かいたのは、<b>じょおうの ユキノさま</b>。『おねがい、たす』まで かいて、くしゃくしゃに して、すてちゃったの」<br><br>フテ猫「……なんで、すてた」<br>コユキ「わからない。ユキノさまは、『だいじょうぶ』しか いわないんだもん」',b:'▶ みやこへ いく'}],()=>{f.n2gate=1;S.wv=S.wv||{};S.wv.w3vil=1;w3Go();});}
function n2Queen(){const f=W3F();c2Pages([
  {t:'👑 じょおう ユキノ',ic:w3Face('yukino'),pic:'w3:queen',h:'しろの なかは、いきが しろく なるほど さむかった。だんろの ひが、きえかけて いる。<br><br>ユキノ「とおい ところを、ようこそ。……てがみ？ いいえ。<b>わたしたちは、こまって いません</b>」<br>コユキ「でも、ユキノさま……！」<br>ユキノ「だいじょうぶ です」'},
  {t:'⚔️ フブキしょうぐん',ic:w3Face('fubuki'),h:'フブキ「おうとを せめた くにが、いまさら たすけなど たのめるか。<br>むかし、わしらが せめたのだ。<b>いつか、しかえしに くるぞ</b>」<br><br>フテ猫「……ぼくは、しかえしに きたんじゃ ない」<br>フブキ「まおうの こが、なにを いう」'},
  {t:'🍞 つめたい かま',ic:w3Face('panko'),h:'そとに でると、パンやの こが、つめたい かまの まえに すわって いた。<br><br>パンやの こ「ゆきで みちが うまって、まきの そりが こないの。まきが ないから、パンも やけないの。<br>でも、きたの むらからは『<b>うちは だいじょうぶです</b>』って てがみが くるの。だから おしろも、わからないんだって」'},
  {t:'🍞 つめたい かま',ic:w3Face('panko'),h:'パンやの こ「ねえ、まおうの こなの？ <b>ゆうしゃは むりだって、だれかが いってたよ</b>」<br><br>うしろで、クロネコの みみが ぴくっと して、とまった。<br>クロネコ「……お、おれは さきに みまわって くる！」<br><br>コユキ「きたの むらへ いくなら、<b>がっこう</b>へ よって。ふぶきの やまみちは、ほしが よめないと、かならず まようの」',b:'▶ がっこうへ'}],()=>{f.n2queen=1;w3Go();});}
function n2School(){const f=W3F(),T0='👩‍🏫 ゆきの がっこう';const s2=()=>n2Lesson(()=>{f.n2abc=1;SFX.lvl&&SFX.lvl();gainExp(Math.round(needExp(S.lv|0)*.15));openPanel('📜 よめない てがみ',()=>`<div class="msg" style="line-height:1.7;display:block">フテ猫は、かぶとの うちがわから、あの ふるい てがみを だして みた。ならった もじだけが、いまの もじに かわって いく……</div>${n2Letter(N2A)}<div class="msg" style="line-height:1.7;margin-top:8px;display:block">「<b style="color:#b0401a">ゆうめしを</b>」……。フテ猫「……なんで、ごはんの はなし？」</div><div style="text-align:right"><button class="big" data-act="cancel">▶ つづける</button></div>`,()=>{f.n2sch=1;w3Go();});});
  c2Pages([{t:T0,ic:'👩‍🏫',h:'せんせい「ふぶきの やまみちでは、みちも やまも みえなく なります。でも、くもが きれた ときに、ほしが みえます。<br><br><b>『きたの ほし』の したが、いつも きた</b>。むらは、まっすぐ きたです。れんしゅうして みましょう」',b:'▶ れんしゅうする'}],()=>n2Sky('d',()=>c2Pages([{t:T0,ic:'👩‍🏫',h:'せんせい「じょうず！ ひしゃくが くもに かくれて いる ときは、はんたいがわの『<b>Wの ほし</b>』を つかいます」',b:'▶ もういちど'}],()=>n2Sky('c',()=>c2Pages([{t:T0,ic:'👩‍🏫',h:'せんせい「もう だいじょうぶ。……おや、その ふるい てがみは？<br>これは、むかしの まぞくの もじ。この くにの としょしつに、<b>9つだけ</b> おてほんが のこって います」',b:'▶ もじを ならう'}],s2)))));}
function n2Night(){const f=W3F();c2Pages([
  {t:'🌙 パンやの うら',ic:gFace(),pic:'w3:teach',h:'よる。だれも いない はずの パンやの うらに、あかりが ひとつ。<br>りょうしの じいさんが、<b>さかなと まき</b>を、そっと おいて いた。<br><br>「まいばん、だれかが おいて いくの」。パンやの こが いって いたのは、この ひとだった。'},
  {t:'🗡️ けんの けいこ',ic:W3KU,h:'クロネコは、りょうしに けんを ならって いた。<br><br>りょうし「わきを しめろ。……おまえ、<b>すじが いいのう</b>」<br>クロネコ「へへん！ あたりまえだ！ ……じいさん、いいやつだな。おれ、いえが もえちゃってさ。じいさんみたいな ひと、いなかったから」<br><br>りょうしの てが、とまった。'},
  {t:'📄 ぼろぼろの かみ',ic:gFace(),h:'りょうしの ふところから、ぼろぼろの かみが のぞいて いる。<br><br>クロネコ「じいさん、それ なんだ？」<br>りょうし「……わしが、<b>わすれちゃ いかん よる</b>じゃ」<br><br>かぜで すこしだけ ひらいた。……<b>もんの え</b>。<br>クロネコの むねに、もえる まちと、ひらいて いく もんが、いっしゅん うかんで、きえた。'},
  {t:'🌨️ やまみちへ',ic:W3FU,h:'りょうし「きたの やまみちへ いくのか。とうげには <b>ふぶきの ぬし</b>が おる。ぶあつい こおりは、<b>ドラゴンの ほのおで とかせ</b>」<br><br>フテ猫「……じいちゃん、だれなんだ」<br>りょうし「ただの りょうしじゃよ」<br><br>クロネコ「おれは もうすこし けいこ してから いく！ すぐ おいつくからな！」',b:'▶ にしの やまみちへ'}],()=>{f.n2night=1;S.hp=maxHp();S.mp=maxMp();w3Go();});}
function n2VilIn(){const f=W3F();c2Pages([
  {t:'🏔️ ゆきやまの むら',ic:w3Face('mura1'),h:'むらびと「おきゃくさん？ こんな ゆきの なかを？<br>……いえいえ、<b>うちは だいじょうぶです</b>。まきも、たべものも、ええ、だいじょうぶ」<br><br>フテ猫は、いえの なかを みた。だんろに、ひが ない。なべは、からっぽだった。'},
  {t:'🏔️ ゆきやまの むら',ic:W3FU,h:'フテ猫「……まきは、ここに ある。たべものは、ない。<br>まちには、パンが ない。まきが ないから」<br><br>むらびと「まちも……？ まちからは、『だいじょうぶ』と てがみが……」<br>フテ猫「……<b>どっちも、だいじょうぶじゃ ない</b>」<br><br>むらびとたちは、かおを みあわせた。それから、いっせいに まきを そりに つみはじめた。'},
  {t:'🛷 まきの そり',ic:W3FU,pic:'w3:sled',h:'むらびと「この そりなら、まちまで ひとすべりです！ でも、<b>ゆきオオカミの むれ</b>が でます。おいつかれないように、にげて ください！」<br><br><small>💡 うごいて いれば オオカミは おいつけない。木や いわを よけて、みなみの まちへ！</small>',b:'▶ そりへ'}],()=>{f.n2load=1;w3Go();});}
function n2SledOn(){const p=G.player,q=w3p(-86,-322);G.riding=false;p.x=q.x;p.y=q.y;p.dir='down';G.w3sled=1;G.w3sledS=0;G.n2wolf=[];G.n2wt=1.2;toast('🛷 しゅっぱつ！ まちまで にげきろう！');SFX.open&&SFX.open();}
function n2SledEnd(){const f=W3F();G.w3sled=0;G.n2wolf=[];c2Pages([
  {t:'🔥 かまに ひが ともる',ic:w3Face('panko'),h:'まきの そりが、まちに とびこんだ！<br><br>パンやの かまに、ひが ついた。けむりが、ゆきの そらへ のぼって いく。<br>パンやの こ「<b>パンだ！ やきたてだ！</b>」<br><br>まちの ひとが、まえの むらへ、パンを つんだ そりを だした。'},
  {t:'❄️ つめたい かぜ',ic:w3Face('koyuki'),h:'コユキ「でも……へんなの。まきを たいても、おしろだけは こおった まま。<br><b>しろの ちか</b>から、つめたい かぜが ふいて くるの」<br><br>ユキノ「……ちかには、いっては いけません。あそこには、<b>まだ まって いる ものが いる</b>のです」<br>フテ猫「……だれを？」<br>ユキノ「かえらなかった、おうさまを」',b:'▶ しろの ちかへ'}],()=>{f.n2sled=1;S.hp=maxHp();S.mp=maxMp();w3Go();});}
function n2Tele(x,y,dir){const f=$('fade');f.textContent='';f.style.opacity=1;G.paused=true;setTimeout(()=>{const q=w3p(x,y),p=G.player;p.x=q.x;p.y=q.y;p.dir=dir||'up';p.kbx=p.kby=0;G.riding=false;G.cam.x=p.x-G.vw/2;G.cam.y=p.y-G.vh/2;G.paused=false;f.style.opacity=0;saveGame(true);},450);}
function n2Salute(m){const f=W3F();c2Pages([
  {t:'🛡️ おうの れい',ic:'🛡️',pic:'w3:yoroi',h:'よろいは、ひざを ついた。こおりが とけて、おちて いく。<br><br>そして さいごの ちからで、<b>むねに てを あて、おうさまへの れい</b>を した。<br>……フテ猫にでは ない。その うしろに。'},
  {t:'👑 りょうしの しょうたい',ic:gFace(),h:'うしろに たって いたのは、あの りょうしだった。<br><br>りょうし「……もう よい。ながい あいだ、またせて すまなかった。やすめ」<br><br>ぼうしを とると、こおりの つのが あらわれた。<br><b>おうとを せめた、この くにの もとの おう。グラシア</b>だった。'},
  {t:'🐾 クロネコの こえ',ic:W3KU,h:'「……うそだ」<br><br>かいだんの うえに、クロネコが たって いた。<br><br>クロネコ「おまえが……グラシア？ <b>おまえが、おれの いえを！</b>」<br>クロネコが けんを ぬく。グラシアは、うごかない。<br>グラシア「……きれ。おまえには、その けんりが ある」'},
  {t:'⚔️ まえに たつ',ic:W3FU,pic:'w3:duel',h:'フテ猫は、グラシアの まえに たった。<br><br>クロネコ「どけ、フテ猫！」<br>フテ猫「……どかない」<br>クロネコ「なんで！ なんで そいつを かばう！」<br><br><small>💡 クロネコの とっしんを よけて、こおりの はしらに ぶつけよう。めを まわした ときに、けんを はじく！</small>',b:'▶ うけとめる'}],()=>{f.n2yoroi=1;S.hp=maxHp();S.mp=maxMp();w3Go();n2Duel();});}
function n2Duel(){if(w3Mob('w3kuro'))return;G.n2=null;n2Up('w3kuro',65,-376,20,.85);}
function n2DuelEnd(m){const f=W3F(),x=m.x,y=m.y;SFX.crit&&SFX.crit();tone(1400,.4,'triangle',.08,-600);burst(x,y-40,'#fff',30);G.shake=.5;floatText(x,y-90,'カキーン！','#fff',22);
  setTimeout(()=>{G.monsters=G.monsters.filter(o=>o!==m);G.n2=null;c2Pages([
  {t:'🗡️ はじかれた けん',ic:W3KU,h:'クロネコの けんが、こおりの うえを すべって いった。<br><br>クロネコ「……なんでだよ。ともだちだと おもってたのに」<br>フテ猫は、なにか いおうと した。でも、ことばが でて こなかった。'},
  {t:'🍱 おいて いった べんとうばこ',ic:W3KU,h:'クロネコは、せなかの つつみを ゆきの うえに おいた。おじいさんの、べんとうばこ。<br><br>クロネコ「……じゃあな」'},
  {t:'🌑 たしかめて いない ひとこと',ic:'🌑',h:'そとで、すれちがった へいに、クロネコは はきすてた。<br><br><b>「あいつ、はじめから グラシアの なかまだったんだ」</b><br><br>ゆきの うえに、<b>こねこほどの くろい かげ</b>が うまれた。かげは、クロネコの あしあとを、とことこ ついて いった。',b:'▶ ちじょうへ'}],()=>{f.n2duel=1;S.hp=maxHp();n2Tele(-22,-232,'down');setTimeout(w3Go,700);});},900);}
function n2Bow(){const f=W3F();c2Pages([
  {t:'🙇 グラシアの ことば',ic:gFace(),pic:'w3:bow',h:'グラシアは、ひろばの ゆきに ひざを ついて、あたまを さげた。<br><br>グラシア「わしが、いくさを はじめた。まけて、はずかしくて、かえって こられなかった。<b>すまなかった</b>」'},
  {t:'🙇 ゆるす ひと、ゆるさない ひと',ic:w3Face('mura1'),h:'「おうさま、よく かえって きて くださった」<br>「……わたしは、ゆるせません。むすこは、かえって こなかった」<br><br>どちらの こえも、グラシアは だまって きいた。<br><br>フテ猫「……<b>ゆるさなくて いい。でも、さむいのは ほんとうだろ</b>」'},
  {t:'❄️ ゆきかき',ic:W3FU,h:'フテ猫は、シャベルを もった。<br><br>コユキ「……なに してるの？」<br>フテ猫「ゆきかき」<br>コユキ「だれも、たのんで ないよ？」<br>フテ猫「……うん。いうまで、まってる」',b:'▶ ゆきを かく'}],()=>{f.n2bow=1;w3Go();});}
function n2Help(){const f=W3F();c2Pages([
  {t:'🌅 みっかめの あさ',ic:w3Face('yukino'),pic:'w3:help',h:'みちが つながって、さいしょの まきの そりが、おしろに ついた。<br><br>ユキノは、てぶくろも せずに そとへ でて きた。ゆきだらけの フテ猫を みて、くちを ひらいて、とじて、また ひらいた。<br><br>「……<b>たすけて ください</b>。わたし ひとりでは、もう、むりなんです」'},
  {t:'🌅 みっかめの あさ',ic:w3Face('fubuki'),h:'「うちの むらも、ほんとうは まきが たりません！」<br>「うちは、くすりが！」<br><br>まちの ひとが、つぎつぎに てを あげた。どこに なにが たりないか、はじめて ぜんぶ わかった。<br><br>フブキ「……ユキノさま。わしは、いえませんでした。むらが こごえて いることを」'},
  {t:'🛡️ ふたつめの かけら',ic:w3Face('yukino'),h:'ユキノ「これを、うけとって ください。くにの みんなが、『この ひとこそ』と」<br><br><b>ゆうしゃの たての かけら</b>。うらに、ことばが ほって ある。<br><b style="font-size:18px;color:#2a6ab0">「たすけてと いう」</b><br><br>ユキノ「あなたが <b>まって いて くれたから</b>、わたしは いえたの。……あなたは、いえる？」'},
  {t:'🛡️ ふたつめの かけら',ic:W3FU,h:'フテ猫「……ぼくは、<b>たすける ほうに なるんだ</b>。たすけて もらう ほうじゃ ない」<br><br>ユキノは、すこし さびしそうに わらった。<br><br>フテ猫「……たべものなら、ぼくの むらに ある。はたけで とれた」<br>コユキ「わたし、そりを だすわ！」',b:'▶ まぜこぜの むらへ'}],()=>{f.n2help=1;gainGold(800);SFX.lvl&&SFX.lvl();S.wv=S.wv||{};S.wv.w3vil=1;w3Go();});}
function n2Send(){const f=W3F();c2Pages([
  {t:'🛷 やさいの そり',ic:w3Face('koyuki'),h:'はたけの やさいを、やまのように つんで、そりが きたへ はしって いった。<br><br>コユキ「ゆうがたには、みんなで スープが たべられるわ！」'},
  {t:'🐑 おくりもの',ic:w3Face('sheep'),h:'かえりの そりには、<b>ふわふわの もうふ</b>と、<b>3びきの ひつじ</b>。それから、おおきな にもつを しょった かぞく。<br><br>「あの……ここに、すんでも いいですか」<br>ソラ「やった！ なかまが ふえた！」<br><br>フテ猫「……ひつじの いえが、いる」',b:'▶ まきばを つくる'}],()=>{f.n2send=1;w3Go();});}
function n2SiteAsk(i){const s=N2SITE[i];w3Say('🐑 ひつじの まきば',W3FU,`ここは「<b>${s.n}</b>」。<br>${s.d}<br><br>ここに ひつじごやを たてる？`,`<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px"><button class="big gray" data-act="cancel">ほかも みる</button><button class="big" data-n2site="${i}">🔨 ここに たてる</button></div>`);}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n2site]');if(!b||!S)return;const f=W3F();if(f.n2site)return;f.n2site=+b.dataset.n2site+1;closePanel();const q=n2Barn();for(let k=0;k<14;k++)setTimeout(()=>{burst(q.x+rnd(-60,60),q.y-rnd(0,90),'#e8d0a0',4);if(k%3===0)tone(300+k*20,.08,'square',.04);},k*90);const p=G.player;if(Math.abs(p.x-q.x)<110&&p.y<q.y+8&&p.y>q.y-90)p.y=q.y+36;setTimeout(()=>{SFX.lvl&&SFX.lvl();banner('🐑 ひつじごやが たった！');toast('🐑 ひつじに こえを かけて、こやまで つれて こよう');w3Go();},1400);});
const n2Barn=()=>{const s=N2SITE[(W3F().n2site||1)-1];return w3p(s.x+5,s.y);};
const N2SH0=[[-14,-52],[-18,-44],[-10,-46]];
function n2End(){const f=W3F();c2Pages([
  {t:'🐑 ひつじの まきば',ic:w3Face('sheep'),pic:'w3:ranch',h:'にんげんの かぞくと、まぞくの かぞくと、きたから きた かぞくが、いっしょに ひつじの せわを はじめた。<br><br>ルルの おかあさん「けを かるのは、あたたかく なってからですよ」<br>ソラの おとうさん「へえ、そうなのか。……となり、いいかい」<br><br>テーブルの せきが、<b>ひとつぶん ちかく</b>なった。'},
  {t:'⚔️ とおくの め',ic:w3Face('fubuki'),h:'きたの もんの うえから、フブキしょうぐんが、やさいの そりを みおくって いた。<br><br>「……たすかった。それは、ほんとうだ。だが、あの むらは、どんどん おおきく なる」<br><br>となりの へいが、ちいさな こえで いった。<br>「もうふを たくさん つくってるって。<b>さむい くにを せめる したくだって</b>、きいたぜ」'},
  {t:'🍱 からの べんとうばこ',ic:w3Face('koyuki'),pic:'w3:foot',h:'コユキ「これ、しろの まえに おちてたの」<br><br>クロネコの べんとうばこ。あけて みると、<b>きれいに からっぽ</b>だった。<br><br>ゆきの うえの あしあとは、みなとへ つづいて いた。その うしろに、<b>こねこほどの ちいさな あしあと</b>が、もう ひとつ。'},
  {t:'⛵ みなとへ',ic:W3FU,h:'みなとの ふなのりが いった。<br>「くろい ネコなら、<b>あかりの きえた とうだい</b>へ いくって、ふねに のったぞ」<br><br>フテ猫は、べんとうばこを かかえた。<br>「……かえして くる」<br><br>おじいさん「ゆうめしは、ふたりぶん つくっとく」',b:'▶ つづく'}],()=>{f.n2end=1;gainExp(Math.round(needExp(S.lv|0)*.5));w3Go();SFX.lvl&&SFX.lvl();shiPop(c2Pic('w3:foot')+'<div style="font-size:20px;color:#ffd23f">だい2わ「『たすけて』が いえない くに」 おしまい</div><div style="font-size:14px;margin-top:6px;font-weight:normal;line-height:1.7">つぎの おはなし：だい3わ<br><b>きえた とうだい</b><br>うみの まちで、だれかが うそを ついて いる？<br><br><small>みなとまちの ふなのりに あいに いこう</small></div>','#6ab8ff',14000);});}

/* ---------- ひと ---------- */
const N2ST=k=>mqStep()===k;const n2Do=k=>!!W3F()['n2'+k];
W3NPC.push(
 {b2:1,k:'koyuki',sh:'koyuki',h:56,x:-20,y:-200,n:'👧 コユキ',on:()=>!n2Do('gate')&&!!W3F().w3din},
 {b2:1,k:'sheepg',sh:'sheep',h:58,x:-24,y:-200,n:'',on:()=>!n2Do('gate')&&!!W3F().w3din},
 {b2:1,k:'koyuki',sh:'koyuki',h:56,x:-18,y:-229,n:'👧 コユキ',on:()=>n2Do('gate')&&!n2Do('help')},
 {b2:1,k:'yukino',sh:'yukino',h:68,x:-22,y:-232,n:'👑 じょおう ユキノ',on:()=>!!W3F().w3din},
 {b2:1,k:'fubuki',sh:'fubuki',h:76,x:-25,y:-231,n:'⚔️ フブキしょうぐん',on:()=>!!W3F().w3din},
 {b2:1,k:'panko',sh:'panko',h:52,x:-32,y:-212,n:'🍞 パンやの こ',on:()=>!!W3F().w3din},
 {b2:1,k:'sensei',sh:'kisensei',h:66,x:-6,y:-213,n:'👩‍🏫 せんせい',on:()=>!!W3F().w3din},
 {b2:1,k:'ryoushi',sh:'glacia',h:68,x:-38,y:-212,n:'🎣 りょうし',on:()=>N2ST('n2_night')},
 {b2:1,k:'glacia',sh:'glacia',h:68,x:-28,y:-229,n:'🎣 グラシア',on:()=>n2Do('duel')},
 {b2:1,k:'glaciau',sh:'glacia',h:68,x:65,y:-380,n:'🎣 グラシア',on:()=>N2ST('n2_duel')},
 {b2:1,k:'vil1',sh:'mura1',h:70,x:-88,y:-327,n:'🏔️ むらびと',on:()=>n2Do('nushi')},
 {b2:1,k:'vil2',sh:'mura2',h:62,x:-80,y:-324,n:'🏔️ むらびと',on:()=>n2Do('nushi')},
 {b2:1,k:'koyuki2',sh:'koyuki',h:56,x:-19,y:-44,n:'👧 コユキ',on:()=>n2Do('help')},
 {b2:1,k:'nfam',sh:'kitakazo',h:66,x:-3,y:-49,n:'🏔️ きたの かぞく',on:()=>n2Do('send')});
{const v=w3VilOn;w3VilOn=function(){return !!W3F().w3vil||v();};
 const k=w3KuAt;w3KuAt=function(){const st=mqStep();if(st==='n2_queen')return w3p(-30,-216);if(st==='n2_night')return w3p(-36,-210);return k();};}
const N2TALK={koyuki:()=>N2ST('n2_school')?'「がっこうは みなみの ひろばの みぎ。かねの とうが めじるしよ」':N2ST('n2_snow')?'「わたしも てつだう！ ……ユキノさま、まどから ずっと みてるわ」':'「ひつじの メリーは、いちばん かしこいの」',
 yukino:()=>n2Do('help')?'「きょうも、たすけてって いえました。まいにち れんしゅう して いるんです」':'「……だいじょうぶ です。わたしたちは、こまって いません」',
 fubuki:()=>n2Do('help')?'「うむ。……れいは いう。だが わしは、まだ そなたを みて おるぞ」':'「まおうの こか。へんな まねを したら、ただでは おかんぞ」',
 panko:()=>n2Do('sled')?'「やきたて、たべて いって！ まきの においの する パンだよ！」':'「かまが つめたいと、おなかも つめたいの」',sensei:()=>'「きたの ほしの したが、いつも きた。わすれないでね」',glacia:()=>'「まいばん、さかなを くばって おる。こんどは、ちゃんと かおを みせてな」',vil1:()=>n2Do('sled')?'「まちから パンが とどきました。……いえば よかったんですねえ」':'「うちは だいじょうぶです。ええ、だいじょうぶ……」',vil2:()=>'「とうげの ふぶきが やんだのは、なんねんぶりかねえ」',koyuki2:()=>'「ひつじは、せなかを なでて あげると よろこぶのよ」',nfam:()=>'「この むらは、だれが となりに すわっても いいんだね」'};

/* ---------- クエスト ---------- */
const n2N=(q,n)=>Object.assign({},w3p(...q),{n});
const n2InU=()=>{const p=G.player;return inRect(Math.floor(p.x/TS),Math.floor(p.y/TS),NU);};
MQ.push({n:'『たすけて』が いえない くに',steps:[
 {id:'n2_gate',t:()=>'きたの くにの もんへ いこう',h:'まぜこぜの むらの きたの みちを、ずっと きたへ。🐉に のると はやいよ。まものには きを つけてね',nav:()=>n2N([-22,-200],'🐑 ゆきの もん'),ok:()=>n2Do('gate')},
 {id:'n2_queen',t:()=>'じょおうさまに あいに いこう',h:'みやこの おくの ひろば、おしろの まえ',nav:()=>n2N([-22,-231],'👑 じょおう ユキノ'),ok:()=>n2Do('queen')},
 {id:'n2_school',t:()=>'がっこうで ほしの よみかたを ならおう',h:'みなみの ひろばの みぎの たてもの',nav:()=>n2N([-8,-213],'🏫 ゆきの がっこう'),ok:()=>n2Do('sch')},
 {id:'n2_night',t:()=>'パンやの うらを のぞいて みよう',h:'まいばん、だれかが さかなと まきを おいて いくらしい',nav:()=>n2N([-38,-211],'🌙 パンやの うら'),ok:()=>n2Do('night')},
 {id:'n2_star',t:()=>'ほしを たよりに、きたの むらへ（とうろう '+n2Lamp()+'/3）',h:'みやこの にしの もんから やまみちへ。ふぶきの なかでは「⭐ ほしを みる」。きたの ほしの ほうへ すすもう',nav:()=>{const p=G.player;const k=n2Lamp();return p.y/TS<-240&&p.x/TS<-60?null:n2N(N2.l0,'🌨️ ふぶきの やまみち');},ok:()=>n2Lamp()>=3},
 {id:'n2_nushi',t:()=>{const N=G.n2;return N&&w3Mob('w3nushi')?(N.sh?'ドラゴンの ほのおで こおりを とかそう':'いまだ！ ふぶきの ぬしを こうげき！'):'とうげを こえよう';},h:'ちかくで「🐉 ほのおを よぶ」。こおりが とけて いる あいだに こうげき',nav:()=>n2N(N2.nushi,'🌨️ ふぶきの とうげ'),ok:()=>n2Do('nushi')},
 {id:'n2_vil',t:()=>'ゆきやまの むらの ひとに はなしを きこう',h:'とうげの すぐ きた',nav:()=>n2N([-87,-326],'🏔️ ゆきやまの むら'),ok:()=>n2Do('load')},
 {id:'n2_sled',t:()=>G.w3sled?'🛷 オオカミから にげきって まちへ！':'まきの そりに のろう',h:'とまらずに みなみへ、それから ひがしへ。つかまっても、すぐ はしりなおせる',nav:()=>G.w3sled?(G.player.y/TS<-232?n2N([-86,-228],'🛷 みなみへ'):n2N([-49,-226],'🏰 まちの にしもん')):n2N(N2.sled,'🛷 まきの そり'),ok:()=>n2Do('sled')},
 {id:'n2_under',t:()=>'しろの ちかへ おりよう',h:'おしろの とびらを しらべよう。ちかの いちばん おくから、つめたい かぜが ふいて いる',nav:()=>n2InU()?n2N(N2.boss,'❄️ つめたい かぜ'):n2N([-22,-236],'🏰 おしろの とびら'),ok:()=>n2Do('under')},
 {id:'n2_yoroi',t:()=>{const N=G.n2;return !N?'ちかの おくへ':N.st==='stun'&&N.sh?'いまだ！ 🔥で かぶとを とかそう':N.sh?w3Hint(['まっすぐ つっこんで くる！ よけよう','うしろの はしら、つかえないか？','はしらの まえで よけて、ぶつけよう']):'かぶとが とけた！ こうげき！';},h:'こおりの ゆかは すべるよ。はしらの まえに たって、とっしんを よけよう',nav:()=>n2InU()?n2N(N2.boss,'🛡️ とうけつの よろい'):n2N([-22,-236],'🏰 おしろの とびら'),ok:()=>n2Do('yoroi')},
 {id:'n2_duel',t:()=>'クロネコの けんを うけとめよう',h:'とっしんを よけて、こおりの はしらに ぶつけよう。めを まわした ときが チャンス',nav:()=>n2InU()?null:n2N([-22,-236],'🏰 おしろの とびら'),ok:()=>n2Do('duel')},
 {id:'n2_bow',t:()=>'ひろばの グラシアの ところへ',h:'グラシアが、くにの ひとの まえに たって いる',nav:()=>n2N([-28,-229],'🎣 グラシア'),ok:()=>n2Do('bow')},
 {id:'n2_snow',t:()=>'まちの ゆきを かこう（'+n2SnowN()+'/'+N2SNOW.length+'）',h:'だれも「たすけて」とは いわない。……でも、まって いよう',nav:()=>{const f=W3F(),i=N2SNOW.findIndex((q,k)=>!f['n2sn'+k]);return i<0?null:n2N(N2SNOW[i],'❄️ ゆきの やま');},ok:()=>n2SnowN()>=N2SNOW.length},
 {id:'n2_help',t:()=>'ユキノさまの ところへ いこう',h:'おしろの まえに、ユキノさまが でて きた',nav:()=>n2N([-22,-231],'👑 じょおう ユキノ'),ok:()=>n2Do('help')},
 {id:'n2_veg',t:()=>'むらの はたけの やさいを しゅうかくしよう（'+n2VegN()+'/'+W3SOIL.length+'）',h:'ゆきの みやこの ワープストーンから、まぜこぜの むらへ とべるよ',nav:()=>{const f=W3F(),i=W3SOIL.findIndex((q,k)=>!f['n2vg'+k]);return i<0?null:n2N(W3SOIL[i],'🥕 はたけ');},ok:()=>n2VegN()>=W3SOIL.length},
 {id:'n2_send',t:()=>'そりに やさいを つもう',h:'むらの いりぐちで、コユキが そりを よういして いる',nav:()=>n2N([-19,-44],'👧 コユキ'),ok:()=>n2Do('send')},
 {id:'n2_site',t:()=>'ひつじごやを たてる ばしょを えらぼう',h:'むらの ひがしの くさはらに、たてふだが 3つ',nav:()=>n2N([-3,-50],'🐑 ひがしの くさはら'),ok:()=>n2Do('site')},
 {id:'n2_herd',t:()=>'ひつじを こやへ つれて いこう（'+n2ShN()+'/3）',h:'ひつじに こえを かけると、うしろを ついて くるよ',nav:()=>{const f=W3F();if(G.n2sh!=null)return Object.assign({},n2Barn(),{n:'🐑 ひつじごや'});const i=[0,1,2].find(k=>!f['n2sh'+k]);return i==null?null:n2N(N2SH0[i],'🐑 ひつじ');},ok:()=>n2ShN()>=3},
 {id:'n2_fin',t:()=>'コユキに しらせよう',h:'むらの いりぐち',nav:()=>n2N([-19,-44],'👧 コユキ'),ok:()=>n2Do('end')},
 {id:'n2_end',t:()=>'🎉 だい2わ おしまい！',h:'つぎは だい3わ「きえた とうだい」',nav:()=>null,ok:()=>typeof W3_3!=='undefined'}]});
function n2Lamp(){return W3F().n2lamp|0;}
const n2SnowN=()=>N2SNOW.filter((q,i)=>W3F()['n2sn'+i]).length,n2VegN=()=>W3SOIL.filter((q,i)=>W3F()['n2vg'+i]).length,n2ShN=()=>[0,1,2].filter(i=>W3F()['n2sh'+i]).length;
{const r=w3Resp;w3Resp=function(st){G.n2=null;G.w3sled=0;return st==='n2_nushi'?[[-86,-298],'ちいさな ドラゴンに ひっぱられて、とうろうの まえで めが さめた…']:/^n2_(under|yoroi)$/.test(st)?[[65,-353],'コユキが、ちかの いりぐちちかくまで はこんで くれた…']:st==='n2_duel'?[[65,-366],'グラシアが、こおりの うえから おこして くれた…']:st==='n2_gate'?[[-22,-64],'むらの きたの はずれで めが さめた…']:st==='n2_vil'||st==='n2_sled'?[[-86,-325],'ゆきやまの むらで めが さめた…']:/^n2_(queen|school|night|star|bow|snow|help)$/.test(st)?[[-22,-209],'ゆきの みやこで めが さめた…']:/^n2_/.test(st)?[[-22,-47],'まぜこぜの むらで めが さめた…']:r(st);};}

/* ---------- 毎フレーム ---------- */
function n2Tick(dt){if(!S||!S.mq||!G.playing)return;const f=W3F(),st=mqStep(),p=G.player;
  if(G.n2fly){G.n2fly.t+=dt;if(G.n2fly.t>1)G.n2fly=null;}
  if(G.scene!=='out'||G.dead||G.c2pg)return;const tx=p.x/TS,ty=p.y/TS;S.wv=S.wv||{};
  if(!S.wv.w3vil&&f.w3vil)S.wv.w3vil=1;if(!S.wv.w3ice&&inRect(tx,ty,NT)){S.wv.w3ice=1;toast('✨ ゆきの みやこの ワープストーンが つかえるように なった！');}
  // ふぶき：ほしを みないと、もとの とうろうに もどって しまう
  if(st==='n2_star'&&n2Lamp()<3&&inRect(tx,ty,{x:NS.x,y:NS.y,w:NS.w,h:NS.h})){const k=n2Lamp(),from=k?N2.lamps[k-1]:N2.l0,to=N2.lamps[k];G.n2st=1;const fq=w3p(...from),tq=w3p(...to);G.riding=false;
    if(w3d(tq,70)&&G.n2ok===k){f.n2lamp=k+1;G.n2ok=null;SFX.lvl&&SFX.lvl();sparkle&&sparkle(tq.x,tq.y-30,1.2);banner('🏮 とうろうに ひが ともった！（'+(k+1)+'/3）');w3Go();}
    else{const off=Math.hypot(p.x-fq.x,(p.y-fq.y));if((G.n2ok!==k&&(off>TS*6.5||w3d(tq,150)))||(G.n2ok===k&&Math.abs(p.x-fq.x)>TS*9)){G.n2ok=null;p.x=fq.x;p.y=fq.y+22;G.cam.x=p.x-G.vw/2;G.cam.y=p.y-G.vh/2;noise(.5,.12,900);toast('🌨️ ぐるっと まわって、もとの ばしょに もどって しまった……。⭐ ほしを みよう');}}
  }else G.n2st=0;
  if(st==='n2_nushi'&&!w3Mob('w3nushi')&&!G.n2nT&&!w3JustWon()&&ty<-300&&ty>-319){G.n2nT=1;c2Pages([{t:'🌨️ ふぶきの ぬし',ic:'🌨️',pic:'w3:nushi',h:'とうげの まんなかに、ゆきの やまが あった。<br>……ちがう。<b>いきを して いる。</b><br><br>「……だれも……こない……。ずっと……だれも……」<br><br>ふぶきの ぬしが、おきあがった！<br><small>💡 ぶあつい こおりは、ちかくで「🐉 ほのおを よぶ」で とかそう</small>',b:'▶ たたかう'}],()=>{n2Up('w3nushi',-86,-313,42);setTimeout(()=>{G.n2nT=0;},1500);});}
  if(st==='n2_under'&&n2InU()&&ty<-361){f.n2under=1;w3Go();return;}
  if(st==='n2_yoroi'&&!w3Mob('w3yoroi')&&!G.n2yT&&!w3JustWon()&&n2InU()&&ty<-363){G.n2yT=1;c2Pages([{t:'🛡️ とうけつの よろい',ic:'🛡️',pic:'w3:yoroi',h:'こおりの ひろまに、おおきな よろいが たって いた。なかは、からっぽ。<br><br>「……おうの……おかえりまで……だれも……とおさぬ……」<br><br>あおい ひかりが、かぶとの おくに ともる。<br>クロネコ「こいつ、かたいぞ！ しかも、<b>まっすぐ つっこんで くる！</b>」',b:'▶ たたかう'}],()=>{n2Up('w3yoroi',65,-376,34,.82);setTimeout(()=>{G.n2yT=0;},1500);});}
  if(st==='n2_duel'&&!w3Mob('w3kuro')&&!G.n2kT&&n2InU()&&ty<-362){G.n2kT=1;setTimeout(()=>{G.n2kT=0;if(mqStep()==='n2_duel'&&!G.dead&&!G.c2pg)n2Duel();},900);}
  // こおりの ゆか
  if(n2InU()&&ty<-361&&ty>-384){const vx=(p.x-(G.n2px??p.x))/Math.max(dt,.001),vy=(p.y-(G.n2py??p.y))/Math.max(dt,.001);G.n2vx=(G.n2vx||0);G.n2vy=(G.n2vy||0);if(p.moving){const k=Math.min(1,dt*4);G.n2vx+=(clamp(vx,-200,200)-G.n2vx)*k;G.n2vy+=(clamp(vy,-200,200)-G.n2vy)*k;}else{const q=Math.pow(.12,dt);G.n2vx*=q;G.n2vy*=q;if(Math.hypot(G.n2vx,G.n2vy)>8)moveEnt(p,G.n2vx*dt,G.n2vy*dt,8);}}else G.n2vx=G.n2vy=0;
  G.n2px=p.x;G.n2py=p.y;
  // そり
  if(G.w3sled){if(st!=='n2_sled'){G.w3sled=0;}else{G.w3sledS=Math.max(0,(G.w3sledS||0)-dt);G.riding=false;if(p.moving&&Math.random()<.6)G.parts.push({x:p.x+rnd(-14,14),y:p.y+rnd(-2,6),vx:0,vy:-14,life:.5,col:'#fff',sz:4,g:0});
    G.n2wt-=dt;const W=G.n2wolf;if(W.length<4&&G.n2wt<=0){G.n2wt=1.5;const south=ty<-232;W.push({x:p.x+(south?rnd(-120,120):-G.vw*.5),y:p.y+(south?-G.vh*.55:rnd(-60,60)),v:rnd(236,276),cd:0});}
    for(const w of W){const dx=p.x-w.x,dy=p.y-w.y,L=Math.hypot(dx,dy)||1;w.cd=Math.max(0,w.cd-dt);const v=w.cd>0?90:w.v;w.x+=dx/L*v*dt;w.y+=dy/L*v*dt;w.dir=dx>0?1:-1;if(L<30&&w.cd<=0){w.cd=2.2;G.w3sledS=.7;p.inv=0;hurtPlayer(maxHp()*.06+defv()*.6,w.x,w.y);p.kbx=p.kby=0;floatText(p.x,p.y-70,'ガブッ！ にげろ！','#ffd0d0',15);}}
    if(tx>-50&&ty>-232&&ty<-220){n2SledEnd();}}}
  // ひつじ
  if(st==='n2_herd'&&G.n2sh!=null){const q=G.n2sp,L=Math.hypot(p.x-q.x,p.y-q.y)||1;if(L>TS*14){q.x=p.x-30;q.y=p.y;}q.mv=L>46;if(q.mv){const v=Math.min(170,L*2.4);q.x+=(p.x-q.x)/L*v*dt;q.y+=(p.y-q.y)/L*v*dt;q.dir=Math.abs(p.x-q.x)>Math.abs(p.y-q.y)?(p.x<q.x?'left':'right'):(p.y<q.y?'up':'down');}
    const b=n2Barn();if(Math.hypot(q.x-b.x,q.y-b.y)<100){f['n2sh'+G.n2sh]=1;G.n2sh=null;SFX.harvest&&SFX.harvest();toast('🐑 めえ〜！ ひつじが こやに はいった（'+n2ShN()+'/3）');w3Go();}}
}
{const u=update;update=function(dt){u(dt);try{n2Tick(dt);}catch(e){if(!G._n2t){G._n2t=1;console.warn('n2Tick',e);}}};}
{const k=onKill;onKill=function(type,x,y,elite,mine,xm){k(type,x,y,elite,mine,xm);const f=S&&S.mq&&S.mq.f;if(!f)return;
  if(type==='w3nushi'&&!f.n2nushi){G.n2=null;setTimeout(()=>c2Pages([{t:'🌨️ ふぶきが やんだ',ic:'🌨️',h:'おおきな からだが、ふわりと ゆきに ほどけて いく。なかから でて きたのは、<b>ちいさな ゆきの せいれい</b>だった。<br><br>「……だれか、きて くれた……」<br><br>むかし、この とうげは、ひとが たくさん とおって いた。だれも こなく なって、さびしくて、ふぶきに なったのだ。'},{t:'🌨️ ふぶきが やんだ',ic:W3FU,h:'フテ猫「……みちが つながったら、まいにち ひとが とおる」<br><br>せいれいは、うれしそうに くるんと まわって、そらへ のぼって いった。<br><b>なんねんぶりかの あおぞら</b>が、とうげに ひろがった。',b:'▶ むらへ'}],()=>{f.n2nushi=1;S.hp=maxHp();S.mp=maxMp();w3Go();}),1400);}
  if(type==='w3yoroi'&&!f.n2yoroi){G.n2=null;setTimeout(()=>n2Salute(),1300);}};}

/* ---------- ボタン ---------- */
function n2Action(){if(!S||!S.mq||G.scene!=='out')return null;const f=W3F(),st=mqStep(),p=G.player;if(!/^n2_/.test(st||'')&&!f.n2gate)return null;const at=(q,r)=>w3d(w3p(...q),r);
  if(G.w3sled)return {l:'🛷 にげろ！',f:()=>{}};
  if(st==='n2_gate'&&at([-22,-200],84))return {l:'💬 コユキ',f:n2Gate};
  if(st==='n2_queen'&&at([-22,-231],84))return {l:'👑 ユキノさま',f:n2Queen};
  if(st==='n2_school'&&at([-7,-213],90))return {l:'🏫 がっこう',f:n2School};
  if(st==='n2_night'&&at([-38,-211],96))return {l:'🌙 のぞいて みる',f:n2Night};
  if(st==='n2_star'&&G.n2st&&G.n2ok!==n2Lamp())return {l:'⭐ ほしを みる',f:()=>{const k=n2Lamp();n2Sky(['d','c','dc'][k],()=>{G.n2ok=k;toast('⬆️ きたは うえの ほうだ！ とうろうを さがそう');});}};
  const m=n2Mob(),N=G.n2;
  if(m&&N&&m.type==='w3nushi'&&N.sh&&w3d(m,170)&&!G.n2fly)return {l:'🐉 ほのおを よぶ',f:()=>{const P=curPet();toast('🐉 '+((P&&P.name)||'ドラゴン')+'、とかして！');n2Fly(m.x,m.y-60,()=>{if(!G.n2)return;G.n2.sh=false;m.act={k:'tired',t:4};floatText(m.x,m.y-140,'こおりが とけた！ いまだ！','#9fff9f',18);});}};
  if(m&&N&&m.type==='w3yoroi'&&N.sh&&N.st==='stun'&&w3d(m,110))return {l:'🔥 かぶとを とかす',f:()=>{N.sh=false;N.t=Math.max(N.t,6);faceTo(m.x,m.y);G.player.atkT=.25;for(let k=0;k<20;k++)setTimeout(()=>burst(m.x+rnd(-16,16),m.y-90+rnd(-14,14),k%2?'#ff9a2a':'#bfe8ff',2),k*22);noise(.5,.14,1200);floatText(m.x,m.y-130,'かぶとが とけた！','#9fff9f',18);}};
  if(m)return null;
  if(st==='n2_vil'&&at([-87,-326],100))return {l:'💬 むらびと',f:n2VilIn};
  if(st==='n2_sled'&&at(N2.sled,110))return {l:'🛷 そりに のる',f:n2SledOn};
  if(/^n2_(under|yoroi|duel)$/.test(st)&&at([-22,-236],70))return {l:'🏰 ちかへ おりる',f:()=>n2Tele(65,-342)};
  if(n2InU()&&at([65,-340],46))return {l:'🪜 ちじょうへ',f:()=>n2Tele(-22,-234,'down')};
  if(st==='n2_bow'&&at([-28,-229],90))return {l:'💬 グラシア',f:n2Bow};
  if(st==='n2_snow')for(let i=0;i<N2SNOW.length;i++){const q=w3p(...N2SNOW[i]);if(!f['n2sn'+i]&&w3d(q,62))return {l:'❄️ ゆきを かく',f:()=>{G.n2hit=G.n2hit||{};const n=G.n2hit[i]=(G.n2hit[i]|0)+1;useTool('dig',N2SNOW[i][0],N2SNOW[i][1]);faceTo(q.x,q.y);burst(q.x,q.y-16,'#fff',12);noise(.14,.1,1800);if(n>=3){f['n2sn'+i]=1;floatText(q.x,q.y-40,['コユキ「わたしも やる！」','パンやの こ「ぼくも！」','グラシアも シャベルを もった','まちの ひとが でて きた','「……てつだいますよ」','みちが つながった！'][n2SnowN()-1],'#c8f0ff',14);w3Go();}}};}
  if(st==='n2_help'&&at([-22,-231],90))return {l:'👑 ユキノさま',f:n2Help};
  if(st==='n2_veg')for(let i=0;i<W3SOIL.length;i++){const q=w3p(...W3SOIL[i]);if(!f['n2vg'+i]&&w3d(q,46))return {l:'🥕 しゅうかく',f:()=>{f['n2vg'+i]=1;useTool('harvest',W3SOIL[i][0],W3SOIL[i][1]);burst(q.x,q.y-10,'#ff9a3a',14);SFX.harvest&&SFX.harvest();floatText(q.x,q.y-40,'たくさん とれた！','#ffe28a',14);w3Go();}};}
  if(st==='n2_send'&&at([-19,-44],80))return {l:'🛷 やさいを つむ',f:n2Send};
  if(st==='n2_site')for(let i=0;i<3;i++)if(at([N2SITE[i].x,N2SITE[i].y+1],70))return {l:'🪧 ここを みる',f:()=>n2SiteAsk(i)};
  if(st==='n2_herd'&&G.n2sh==null)for(let i=0;i<3;i++)if(!f['n2sh'+i]&&at(N2SH0[i],56))return {l:'🐑 おいで',f:()=>{G.n2sh=i;const q=w3p(...N2SH0[i]);G.n2sp={x:q.x,y:q.y,dir:'down'};tone(520,.25,'triangle',.06,-120);floatText(q.x,q.y-44,'めえ〜','#fff',15);}};
  if(st==='n2_fin'&&at([-19,-44],80))return {l:'💬 コユキ',f:n2End};
  for(const n of W3NPC){if(!n.b2||!n.on(st)||!n.n||!N2TALK[n.k])continue;const q=w3NpcPos(n);if(w3d(q,50))return {l:'💬 '+n.n.replace(/^\S+ /,''),f:()=>w3Say(n.n,w3Face(n.sh),N2TALK[n.k]())};}
  return null;}
{const a=c2Action;c2Action=function(){const q=n2Action();return q||a();};}

/* ---------- え を かく ---------- */
function n2Layer(c,L){if(!S||!S.mq||G.scene!=='out')return;const p=G.player,f=W3F(),st=mqStep(),T0=G.t||0;const vis=q=>Math.abs(q.x-p.x)<G.vw*.75+220&&Math.abs(q.y-p.y)<G.vh*.75+380,add=(q,fn,dy)=>{if(vis(q))L.push({y:q.y+(dy||0),f:fn});};
  if(p.y/TS<-190){
    for(const b of N2B){const q=w3p(b.x,b.y);add(q,()=>{w3Prop(c,b.p,q.x,q.y,b.w);if(b.p==='n_bakery'&&f.n2sled)for(let k=0;k<3;k++){const t=(T0*.4+k/3)%1;c.fillStyle='rgba(235,235,240,'+(.7*(1-t))+')';c.beginPath();c.arc(q.x+44+Math.sin(t*5+k)*6,q.y-170-t*60,8+t*12,0,7);c.fill();}});}
    {const q=w3p(-22,-196);add(q,()=>w3Prop(c,'n_gate',q.x,q.y+6,330),-20);}
    N2SNOW.forEach((g,i)=>{if(f['n2sn'+i])return;const q=w3p(...g);add(q,()=>w3Prop(c,'n_snow',q.x,q.y,84));});
    [N2.l0,...N2.lamps].forEach((g,i)=>{const q=w3p(g[0]+2,g[1]);add(q,()=>{const on=i<=n2Lamp()||f.n2nushi;w3Prop(c,on?'n_lampon':'n_lampoff',q.x,q.y,44);if(on){const gr=c.createRadialGradient(q.x,q.y-40,4,q.x,q.y-40,70);gr.addColorStop(0,'rgba(255,210,110,.5)');gr.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=gr;c.fillRect(q.x-70,q.y-110,140,140);}});});
    if(f.n2nushi&&!f.n2sled&&!G.w3sled){const q=w3p(...N2.sled);add(q,()=>{w3Prop(c,f.n2load?'n_sledw':'n_wood',q.x,q.y,110);});}
    if(n2Do('queen')&&!n2Do('sled')){const q=w3p(-39,-210);add(q,()=>{w3Prop(c,'n_fish',q.x,q.y,44);w3Prop(c,'n_wood',q.x-44,q.y,62);});}
    if(n2InU()){L.push({y:-1e9,f:()=>{for(let y=-383;y<-360;y++)for(let x=54;x<77;x++){if(Math.abs(x*TS-p.x)>G.vw*.7||Math.abs(y*TS-p.y)>G.vh*.8)continue;if(w3TxT(c,'g_icehall',x,y))continue;c.fillStyle=(x+y)&1?'rgba(170,220,250,.62)':'rgba(150,208,245,.62)';c.fillRect(x*TS,y*TS,TS,TS);if((x*7+y*13)%9===0){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.beginPath();c.moveTo(x*TS+6,y*TS+24);c.lineTo(x*TS+22,y*TS+8);c.stroke();}}}});
      N2PIL.forEach((g,i)=>{const q=w3p(...g);add(q,()=>w3Prop(c,G.n2&&!G.n2.pil[i]?'n_pilb':'n_pil',q.x,q.y,58));});
      const N=G.n2,m=n2Mob();if(N&&m&&(N.st==='prep')){L.push({y:-1e8,f:()=>{c.save();c.translate(m.x,m.y-8);c.rotate(N.a);c.fillStyle='rgba(255,70,60,'+(.22+.18*Math.sin(T0*20))+')';c.fillRect(0,-18,430,36);c.restore();}});}}
    const mm=w3Mob('w3nushi');if(mm&&G.n2&&G.n2.sh)L.push({y:mm.y+1,f:()=>{c.save();c.globalAlpha=.42+.08*Math.sin(T0*4);c.fillStyle='#bfe8ff';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,r=k%2?92:112;c[k?'lineTo':'moveTo'](mm.x+Math.cos(a)*r*.86,mm.y-84+Math.sin(a)*r*.92);}c.closePath();c.fill();c.stroke();c.restore();}});
  }
  if(G.w3sled){L.push({y:p.y-1,f:()=>{const left=p.dir==='left';c.save();if(!left){c.translate(p.x*2,0);c.scale(-1,1);}w3Prop(c,'n_sledw',p.x,p.y+14,104);c.restore();}});
    for(const w of G.n2wolf||[])L.push({y:w.y,f:()=>{const im=w3Im('wolfrun');c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(w.x,w.y,20,6,0,0,7);c.fill();if(im){const fr=Math.floor(T0*11+w.v)%4,W=im.naturalWidth/4,H=im.naturalHeight,dw=78,dh=dw*H/W;c.save();c.translate(w.x,0);if(w.dir>0)c.scale(-1,1);c.drawImage(im,fr*W,0,W,H,-dw/2,w.y-dh+8,dw,dh);c.restore();}}});}
  // むらの まきば
  if(p.y/TS<-20&&p.y/TS>-90){if(st==='n2_veg')W3SOIL.forEach((g,i)=>{if(f['n2vg'+i])return;const q=w3p(...g);add(q,()=>{for(const [a,b] of [[-13,-14],[11,-14],[-13,4],[11,4]]){c.fillStyle='#4a9a3a';c.beginPath();c.ellipse(q.x+a,q.y+b-7,8,6,0,0,7);c.fill();c.fillStyle='#ff8a2a';c.beginPath();c.ellipse(q.x+a,q.y+b,5,5,0,0,7);c.fill();}},-30);});
    if(/^n2_(veg|send)$/.test(st)){const q=w3p(-16,-43);add(q,()=>w3Prop(c,st==='n2_send'?'n_sledv':'n_sledv',q.x,q.y,100));}
    if(st==='n2_site')N2SITE.forEach(s0=>{const q=w3p(s0.x,s0.y);add(q,()=>{w3Prop(c,'sign',q.x,q.y,58);w3Lbl(c,q.x,q.y+16,s0.n,'#ffe28a',12);});});
    if(f.n2site){const b=n2Barn();add(b,()=>w3Prop(c,'n_barn',b.x,b.y,176));for(const s of [-1,1]){const q={x:b.x+s*128,y:b.y+14};add(q,()=>w3Prop(c,'n_fence',q.x,q.y,86));}
      for(let i=0;i<3;i++)if(f['n2sh'+i]){const a=T0*.25+i*2.1,q={x:b.x-60+i*58+Math.sin(a)*14,y:b.y+34+Math.cos(a*1.3)*9};add(q,()=>w3Man(c,'sheep',q.x,q.y,58,Math.cos(a)>0?'right':'left',Math.abs(Math.cos(a))>.5));}}
    if(st==='n2_herd'){for(let i=0;i<3;i++){if(f['n2sh'+i])continue;if(G.n2sh===i){const q=G.n2sp;add(q,()=>w3Man(c,'sheep',q.x,q.y,58,q.dir,q.mv));}else{const q=w3p(...N2SH0[i]);add(q,()=>{w3Man(c,'sheep',q.x,q.y,58,'down');w3Lbl(c,q.x,q.y-46,'めえ〜','#fff',12);});}}}}
  if(G.n2fly){const w=G.n2fly,k=Math.min(1,w.t/.9);L.push({y:p.y+3000,f:()=>{const x=w.x0+(w.x1-w.x0)*k,y=w.y0+(w.y1-w.y0)*k-Math.sin(k*Math.PI)*46,g=c.createRadialGradient(x,y,2,x,y,30);g.addColorStop(0,'#fff6c0');g.addColorStop(.4,'#ff9a2a');g.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,30,0,7);c.fill();}});}
  // ふぶき
  if(G.n2st){const ok=G.n2ok===n2Lamp();L.push({y:p.y+6000,f:()=>{const x=p.x,y=p.y-24,R0=ok?150:58,R1=ok?430:190,g=c.createRadialGradient(x,y,R0,x,y,R1);g.addColorStop(0,'rgba(228,238,250,0)');g.addColorStop(1,'rgba(228,238,250,'+(ok?.55:.97)+')');c.fillStyle=g;c.fillRect(x-1400,y-1100,2800,2200);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.beginPath();for(let i=0;i<46;i++){const a=(i*137.5+T0*(ok?120:420))%900-450,b=(i*71.3+T0*(ok?90:260))%620-310;c.moveTo(x+a,y+b);c.lineTo(x+a-14,y+b-7);}c.stroke();
      if(ok){const yy=y-78+Math.sin(T0*4)*5;c.fillStyle='#ffd23f';c.strokeStyle='#6a4410';c.lineWidth=3;c.beginPath();c.moveTo(x,yy-26);c.lineTo(x+18,yy-4);c.lineTo(x+7,yy-4);c.lineTo(x+7,yy+14);c.lineTo(x-7,yy+14);c.lineTo(x-7,yy-4);c.lineTo(x-18,yy-4);c.closePath();c.fill();c.stroke();w3Lbl(c,x,yy-32,'⭐ きた','#fff4c8',14);}}});}
}
{const cl=c2CastleL;c2CastleL=function(c,L){try{n2Layer(c,L);}catch(e){if(!G._n2d){G._n2d=1;console.warn('n2Layer',e);}}cl(c,L);};}
{const s=isSolid;isSolid=function(tx,ty){if(S&&S.ch3&&S.mq){const f=S.mq.f||{};
    if(ty<-190){for(const b of N2B)if(tx>=b.x-b.s[0]&&tx<=b.x+b.s[0]&&ty>b.y-b.s[1]&&ty<=b.y)return true;
      for(let i=0;i<N2SNOW.length;i++)if(!f['n2sn'+i]&&tx===N2SNOW[i][0]&&ty===N2SNOW[i][1])return true;
      if(!f.n2nushi&&ty===-319&&Math.abs(tx+86)<5)return true;
      if(!f.n2night&&ty<=-224&&ty>=-229&&tx===-50)return true;}
    if(f.n2site&&ty>-64&&ty<-38){const q=N2SITE[f.n2site-1];if(tx>=q.x+3&&tx<=q.x+7&&ty>=q.y-1&&ty<=q.y)return true;}}
  return s(tx,ty);};}
{const m=musSpecial;musSpecial=function(){if(w3Mob('w3nushi')||w3Mob('w3yoroi')||w3Mob('w3kuro'))return 'res';return m();};}
Object.assign(window.__w3,{isSolid,n2Action,n2Up,N2,N2SNOW,N2SITE,N2SH0,N2PIL,NT,n2Mob,n2Barn,n2ph:()=>G.n2,MQ});

/* v3.58 よろいと クロネコが、とっしんで ひろまの そとへ でて もどれなく なるのを ふせぐ */
{const u=updateBoss;updateBoss=function(m,dt){u(m,dt);if((m.type==='w3yoroi'||m.type==='w3kuro')&&G.n2&&n2InU()){const a=w3p(54,-383),b=w3p(77,-361);m.x=clamp(m.x,a.x+20,b.x-20);m.y=clamp(m.y,a.y+24,b.y-24);}};}
