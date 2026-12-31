'use strict';
/* =====================================================================
   だい3しょう だい3わ「きえた とうだい」
   story3_2.js の あとに 読みこむ。東の海の国・うわさ さがし・数くらべ・
   しおの みちひき・よるの 海・しずんだ 金の城・クラーケン・市場。
   ===================================================================== */
const W3_3=1;
Object.assign(W3SH,{riku:W3IMG+'riku_sheet.webp'+W3V,marina:W3IMG+'marina_sheet.webp'+W3V,gold:W3IMG+'gold_sheet.webp'+W3V,tobiuo:W3IMG+'tobiuo_sheet.webp'+W3V,shizuku:W3IMG+'shizuku_sheet.webp'+W3V});
const n3Do=k=>!!W3F()['n3'+k],n3St=()=>/^n3_/.test(mqStep()||'');

/* ---------- 地図 ---------- */
const S3W={x:284,y:18,w:29,h:35},S3E={x:338,y:18,w:29,h:35},S3PIER={x:313,y:35,w:25,h:7},S3PD={x:284,y:-22,w:18,h:11},S3RF={x:355,y:-27,w:15,h:13},S3ALL={x:276,y:-40,w:128,h:112},S3IN={x:100,y:-386,w:32,h:48};
const N3={ferry:[167,32],cape:[325,58],west:[299,31],east:[352,31],school:[292,30],dock:[299,12],dockE:[352,12],pd:[292,-18],castle:[362,-21],inn:[115,-343],lev:[[113,-345],[106,-355],[123,-355]],chest:[121,-356],forge:[115,-369],up:[124,-370],arena:[325,39],kbody:[325,35],eve:[332,38],river:[20,-55]};
const N3B=[
 {p:'s_light',x:325,y:61,w:128,s:[1,1]},
 {p:'s_school',x:292,y:28,w:190,s:[2,2]},{p:'s_fish',x:306,y:28,w:164,s:[2,2]},{p:'s_houseA',x:289,y:41,w:158,s:[2,2]},{p:'s_houseB',x:306,y:42,w:158,s:[2,2]},
 {p:'s_rope',x:345,y:28,w:164,s:[2,2]},{p:'s_houseB',x:360,y:28,w:158,s:[2,2]},{p:'s_houseA',x:345,y:42,w:158,s:[2,2]},{p:'s_stallR',x:358,y:40,w:120,s:[1,1]},{p:'s_stallB',x:362,y:44,w:120,s:[1,1]},
 {p:'s_crate',x:294,y:20,w:60,s:[0,0]},{p:'s_net',x:304,y:20,w:64,s:[0,0]},{p:'s_crate',x:357,y:20,w:60,s:[0,0]},{p:'s_net',x:347,y:20,w:64,s:[0,0]}];
/* 金の城：水を ぬくと あく 道（w=0/1 で いれかわる） */
const N3FL=[{x:112,y:-352,w:2,h:6,o:0},{x:117,y:-352,w:2,h:6,o:1},{x:108,y:-364,w:2,h:6,o:1}];
const N3MS=[{x:-31,y:-44,n:'みちの そば',d:'🚶 とおる ひとが おおい'},{x:-13,y:-46,n:'まきばの となり',d:'🐑 けいとが すぐ とどく'},{x:-17,y:-53,n:'いえの ならび',d:'🏡 みんなの うちから ちかい'}];
{const _g=genMap;genMap=function(){_g();
  const R=mulberry32(50505),set=(x,y,t,o,d)=>{if(!inMap(x,y))return;const i=idx(x,y);if(t!=null)tiles[i]=t;objs[i]=o||0;deco[i]=d||0;},fill=(x0,y0,w,h,f)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)f(x,y);};
  const land=(x,y)=>{const c=(r)=>{if(!inRect(x,y,r))return false;const dx=Math.min(x-r.x,r.x+r.w-1-x),dy=Math.min(y-r.y,r.y+r.h-1-y);return dx+dy>=3;};return c(S3W)||c(S3E)||(x>=310&&x<=340&&y>=42&&y<=52)||(((x-325)/10.5)**2+((y-57)/10)**2<1);};
  for(let y=8;y<74;y++)for(let x=276;x<376;x++){if(land(x,y)){set(x,y,T.GRASS,0,R()<.14?1:0);continue;}let s=false;for(let b=-2;b<=2&&!s;b++)for(let a=-2;a<=2;a++)if(land(x+a,y+b)){s=true;break;}if(s&&!(x>=313&&x<=337&&y<42))set(x,y,T.SAND);}
  const P=(x0,y0,w,h,t)=>fill(x0,y0,w,h,(x,y)=>set(x,y,t));
  P(287,29,24,4,T.STONE);P(340,29,24,4,T.STONE);P(298,19,3,30,T.STONE);P(351,19,3,30,T.STONE);P(298,46,56,3,T.STONE);P(324,46,3,14,T.STONE);P(354,40,9,5,T.STONE);
  P(298,8,3,11,T.BRIDGE);P(351,8,3,11,T.BRIDGE);P(S3PIER.x-1,S3PIER.y,S3PIER.w+2,S3PIER.h,T.BRIDGE);
  for(const [x,y] of [[287,36],[310,37],[296,43],[341,36],[364,35],[349,50],[302,50],[318,50],[333,50],[318,60],[332,61],[287,47],[363,49]])set(x,y,T.GRASS,O.TREE);
  P(S3PD.x,S3PD.y,S3PD.w,S3PD.h,T.BRIDGE);
  fill(S3RF.x,S3RF.y,S3RF.w,S3RF.h,(x,y)=>{const d=((x-362)/7)**2+((y+21)/6)**2;if(d<=1)set(x,y,T.STONE);});
  // しずんだ 金の城の なか
  fill(S3IN.x,S3IN.y,S3IN.w,S3IN.h,(x,y)=>set(x,y,T.CAVE,O.CWALL));
  const cave=(x0,y0,w,h)=>P(x0,y0,w,h,T.CAVE);
  cave(110,-346,11,5);cave(103,-358,12,6);cave(116,-358,11,6);cave(103,-373,24,9);for(const q of N3FL)cave(q.x,q.y,q.w,q.h);
  // むらの かわの みなと
  P(9,-56,7,2,T.PATH);P(16,-56,10,2,T.BRIDGE);
};}
AREAS.unshift({x:317,y:53,w:17,h:16,name:'とうだいの みさき'},{x:S3W.x,y:S3W.y,w:S3W.w,h:S3W.h,name:'にしの みなと'},{x:S3E.x,y:S3E.y,w:S3E.w,h:S3E.h,name:'ひがしの みなと'},{x:S3PD.x,y:S3PD.y,w:S3PD.w,h:S3PD.h,name:'かいぞくせん'},{x:S3RF.x,y:S3RF.y,w:S3RF.w,h:S3RF.h,name:'きんの やね'},{x:S3IN.x,y:S3IN.y,w:S3IN.w,h:S3IN.h,name:'しずんだ きんの しろ'});
ZONES.w3sunk={x:S3IN.x,y:-359,w:S3IN.w,h:18,name:'しずんだ きんの しろ',mobs:['umislime','hasamikani','uzutako'],max:6,lv:'21〜23'};
{const z=zoneAt;zoneAt=function(tx,ty){if(inRect(tx,ty,ZONES.w3sunk))return 'w3sunk';if(inRect(tx,ty,S3ALL)||inRect(tx,ty,S3IN))return null;return z(tx,ty);};
 const n=noWild;noWild=function(tx,ty){return inRect(tx,ty,S3ALL)||inRect(tx,ty,S3IN)||n(tx,ty);};
 const a=areaLv;areaLv=function(tx,ty){return inRect(tx,ty,S3ALL)||inRect(tx,ty,S3IN)?23:a(tx,ty);};
 const s=seaSpawn;seaSpawn=function(dt){const p=G.player;if(p&&S&&S.ch3&&inRect(Math.floor(p.x/TS),Math.floor(p.y/TS),S3ALL))return;return s(dt);};}
WARPP.w3sea=[328,48,'うみの れんごう'];
ITEMS.nami_sword={n:'なみの つるぎ',ic:'🌊',cat:'w',atk:42,req:18};
const n3InC=()=>{const p=G.player;return inRect(Math.floor(p.x/TS),Math.floor(p.y/TS),S3IN);},n3Sea=()=>{const p=G.player;return inRect(Math.floor(p.x/TS),Math.floor(p.y/TS),S3ALL);};

/* ---------- ボス ---------- */
MOB.w3marina={n:'おんなせんちょう マリナ',base:'goblin',sc:1.6,pal:{skin:'#e8b890'},hp:2400,atk:36,def:10,exp:1500,g:[600,900],spd:86,aggro:700,drop:[['herb',4]],r:22,boss:1,skills:['dash','rock','dash'],lv:25};
MOB.w3kraken={n:'よくばり クラーケン',base:'golem',sc:3,pal:{b1:'#c8502a',b2:'#e87a3a',b3:'#ffd23f',eye:'#ffe23f'},hp:3600,atk:42,def:12,exp:3000,g:[1200,1800],spd:0,aggro:900,drop:[['herb',5]],r:66,boss:1,skills:['slam'],lv:27,w3c:0};
MOB.w3ashi={n:'クラーケンの あし',base:'golem',sc:2,pal:{b1:'#c8502a',b2:'#e87a3a',b3:'#ffb03f',eye:'#ffe23f'},hp:700,atk:36,def:8,exp:120,g:[0,0],spd:0,aggro:900,drop:[['herb',1]],r:26,boss:1,skills:['slam'],lv:25,w3c:0};
w3BossSheet('w3marina','boss_marina',300,280,.44);w3BossSheet('w3kraken','boss_kraken',360,320,.95);w3BossSheet('w3ashi','boss_ashi',220,260,.72);
const n3Mob=t=>w3Mob(t);
const n3Legs=()=>G.monsters.filter(m=>m.type==='w3ashi'&&m.hp>0);
function n3Up(t,x,y,hits,dm){const d=MOB[t],L=S.lv|0;d.hp=Math.round(Math.max(120,(atk()-d.def*.5)*hits));d.atk=Math.round(maxHp()*.085*(dm||1)+Math.min(defv(),400)*.6);const q=w3p(x,y),m=spawnMob(t,q.x,q.y,null,{});if(!m)return null;m.hp=m.maxHp=d.hp;m.mul=1;m.dmul=1;m.home={x:q.x,y:q.y};m.state='chase';return m;}
function n3Marina(){if(n3Mob('w3marina'))return;const m=n3Up('w3marina',292,-19,42,.85);if(!m)return;G.n3b={k:'marina',ph:0,sh:false};G.shake=.4;SFX.boss&&SFX.boss();banner('⚔️ '+MOB.w3marina.n);}
function n3Kraken(){if(n3Mob('w3kraken'))return;const m=n3Up('w3kraken',...N3.kbody,30,1);if(!m)return;G.n3b={k:'kraken',ph:0,st:'legs',t:0,ink:3,rope:0,talked:!!W3F().n3talk};if(W3F().n3talk){m.hp=Math.round(m.maxHp/3);G.n3b.ph=2;G.n3b.st='rope';}else n3LegUp();G.shake=.7;SFX.boss&&SFX.boss();banner('⚔️ '+MOB.w3kraken.n);}
function n3LegUp(){const N=G.n3b;N.st='legs';[[317,39],[325,40],[333,39]].forEach(([x,y],i)=>{const m=n3Up('w3ashi',x,y,6.5,.72);if(m){m.n3i=i;m.at={st:'idle',t:1.2+i*.9};const q=w3p(x,y);for(let k=0;k<12;k++)burst(q.x+rnd(-20,20),q.y-rnd(0,30),'#bfe8ff',2);}});noise(.6,.25,500);}
/* うける ダメージの きまり：0 なら きかない */
function n3Allow(m,dmg){const N=G.n3b;if(!N||!/^w3(marina|kraken|ashi)$/.test(m.type))return dmg;if(N.end)return 0;
  if(m.type==='w3marina'){if(N.sh)return 0;return N.ph===0?Math.min(dmg,Math.max(1,Math.ceil(m.hp-m.maxHp*.5))):dmg;}
  if(m.type==='w3kraken'){if(N.st!=='stun')return 0;return N.ph<2?Math.min(dmg,Math.max(1,Math.ceil(m.hp-m.maxHp*[2/3,1/3][N.ph]))):dmg;}
  return dmg;}
{const d0=dealDamage;dealDamage=function(m,dmg,ang,kb,o){if(G.n3b&&/^w3(marina|kraken)$/.test(m.type)&&n3Allow(m,dmg)<=0){const N=G.n3b,now=performance.now();if(!N.end&&(!N.bt||now-N.bt>700)){N.bt=now;floatText(m.x,m.y-MOB[m.type].r*2.6,m.type==='w3marina'?'「まずは てしたと あそびな！」':N.st==='rope'?'🪢 なわを ひこう！':'ぬるぬるで きかない！ あしを きろう','#bfe8ff',14);}return;}d0(m,dmg,ang,/^w3(ashi|kraken)$/.test(m.type)?0:kb,o);};
 const h=applyHit;applyHit=function(m,dmg,ang,kb,...a){if(!G.n3b||!/^w3(marina|kraken|ashi)$/.test(m.type))return h(m,dmg,ang,kb,...a);const N=G.n3b,d=n3Allow(m,dmg);if(d<=0||m.hp<=0)return;
  if(m.hp-d<=0){m.hp=1;if(m.type==='w3ashi')n3LegCut(m);else if(m.type==='w3marina')n3MarinaEnd(m);else n3KrakenEnd(m);return;}
  h(m,d,ang,m.type==='w3marina'?kb:0,...a);
  if(m.type==='w3marina'&&N.ph===0&&m.hp<=m.maxHp*.5+1){N.ph=1;N.sh=true;m.act=null;floatText(m.x,m.y-90,'「やるね！ やろうども、でておいで！」','#ffe28a',15);[[287,-14],[297,-14],[292,-13]].forEach(([x,y])=>{const q=w3p(x,y),k=spawnMob('kaizoku',q.x,q.y,null,{minion:'w3marina'});if(k){k.state='chase';k.n3c=1;k.hp=k.maxHp=Math.round(Math.max(60,atk()*3.2));k.dmul=clamp((maxHp()*.05+Math.min(defv(),400)*.6)/Math.max(1,MOB.kaizoku.atk),.2,3);}});}
  if(m.type==='w3kraken'&&N.ph<2&&m.hp<=m.maxHp*[2/3,1/3][N.ph]+1){N.ph++;if(N.ph===1){S.hp=Math.min(maxHp(),S.hp+Math.round(maxHp()*.3));toast('🐾 クロネコ「ほら、のめ」 HPが すこし かいふくした');floatText(m.x,m.y-190,'「わしの！ ぜんぶ、わしの！」','#ffd0b0',17);n3LegUp();}else{N.st='talk';setTimeout(n3Barrel,700);}}};}
function n3LegCut(m){const N=G.n3b,x=m.x,y=m.y;m.hp=0;G.monsters=G.monsters.filter(o=>o!==m);for(let k=0;k<26;k++)burst(x+rnd(-20,20),y-rnd(0,110),k%2?'#e87a3a':'#bfe8ff',2);SFX.crit&&SFX.crit();G.shake=.3;floatText(x,y-120,'ザバーン！','#fff',18);G.n3dr=(G.n3dr||[]);G.n3dr.push({x,y:y+8,t:0});
  if(!n3Legs().length){N.st='stun';N.t=9;const b=n3Mob('w3kraken');if(b)floatText(b.x,b.y-200,'あたまが さがった！ いまだ！','#9fff9f',18);}}
function n3Purge(){G.monsters=G.monsters.filter(m=>!/^w3(marina|kraken|ashi)$/.test(m.type)&&m.minion!=='w3marina');}
/* うごき */
{const _u=updateBoss;updateBoss=function(m,dt){if(m.type!=='w3kraken'&&m.type!=='w3ashi'){if(m.type==='w3marina'&&G.n3b&&(G.n3b.sh||G.n3b.end)){m.w3f=7;m.act=null;return;}if(m.type==='w3marina')m.w3f=null;return _u(m,dt);}
  const N=G.n3b,p=G.player;if(!N){return;}m.x=m.home.x;m.y=m.home.y;if(G.dead||N.end||G.c2pg)return;const d=MOB[m.type];
  if(m.type==='w3kraken'){m.dir=-1;if(N.st==='stun'){m.w3f=6;N.t-=dt;if(N.t<=0){if(N.ph<2)n3LegUp();else{N.st='rope';N.rope=0;}}return;}
    if(N.st==='rope'){m.w3f=[1,2][Math.floor(G.t*6)%2];}
    else m.w3f=N.inkT>0?5:[0,1,0,2][Math.floor(G.t*3)%4];N.inkT=Math.max(0,(N.inkT||0)-dt);
    N.ink-=dt;if(N.ink<=0&&N.st!=='talk'){N.ink=N.st==='rope'?3.2:4.2;N.inkT=.8;for(let i=0;i<2+N.ph;i++)addWarn({x:p.x+(i?rnd(-130,130):0),y:clamp(p.y+(i?rnd(-60,60):0),S3PIER.y*TS+20,(S3PIER.y+S3PIER.h)*TS-10),r:40,t:1.1+i*.15,max:1.1+i*.15,dmg:d.atk*.45,col:'#5a3aa0'});}
    return;}
  const A=m.at=m.at||{st:'idle',t:1};A.t-=dt;m.dir=p.x>m.x?1:-1;
  if(A.st==='idle'){m.w3f=N.ph===0?[5,5,1,2][Math.floor(G.t*2+m.n3i)%4]:[0,1,0,2][Math.floor(G.t*4+m.n3i)%4];if(A.t<=0){const L=Math.hypot(p.x-m.x,p.y-m.y);if(L<250){A.st='prep';A.t=.95;A.tx=p.x;A.ty=p.y-4;addWarn({x:p.x,y:p.y-4,r:50,t:.95,max:.95,dmg:d.atk,col:'#ff5a2a'});}else A.t=.5;}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='slam';A.t=.8;G.shake=.25;noise(.25,.2,400);}}
  else{m.w3f=4;if(A.t<=0){A.st='idle';A.t=rnd(1.3,2.4);}}};}
{const k=musSpecial;musSpecial=function(){if(G.n3b&&(n3Mob('w3marina')||n3Mob('w3kraken')))return 'res';return k();};}
/* クロネコは、いちばん ちかい あしを ねらう */
function n3KuT(){if(!G.n3b||G.n3b.k!=='kraken')return null;const L=n3Legs();if(L.length)return L.sort((a,b)=>Math.hypot(a.x-KU.x,a.y-KU.y)-Math.hypot(b.x-KU.x,b.y-KU.y))[0];return G.n3b.st==='stun'?n3Mob('w3kraken'):null;}
{const k=w3KuAt;w3KuAt=function(){const st=mqStep();if(st==='n3_kraken')return 'fight';if(st==='n3_roof')return w3p(362,-22);if(st==='n3_light')return w3p(328,59);if(st==='n3_eve')return w3p(...N3.eve);return k();};}

/* ---------- 学校：しおの みちひき と むかしの もじ ---------- */
const n3TideY=h=>Math.cos((h-3)/12*Math.PI*2); // 3じ・15じが まんちょう
function n3TideSvg(mark){let d='';for(let h=0;h<=24;h+=.5)d+=(h?'L':'M')+(20+h*12)+' '+(62-n3TideY(h)*34);const nm=h=>h===0?'よなか':h===12?'ひる':h<12?'あさ'+h+'じ':'よる'+(h-12)+'じ';
  return `<svg viewBox="0 0 330 132" style="display:block;margin:6px auto;width:min(100%,460px);background:#eaf7ff;border-radius:12px"><path d="${d}L308 108L20 108Z" fill="#8fd0f0"/><path d="${d}" fill="none" stroke="#2a7ab8" stroke-width="3"/><text x="24" y="16" font-size="10" fill="#2a5a88">うみの たかさ</text>${[0,3,6,9,12,15,18,21].map(h=>`<line x1="${20+h*12}" x2="${20+h*12}" y1="106" y2="111" stroke="#456"/><text x="${20+h*12}" y="122" font-size="8.5" text-anchor="middle" fill="#345">${h===0?'0じ':h+'じ'}</text>`).join('')}${mark===9?`<path d="M128 101H272" stroke="#e0601a" stroke-width="2.5" stroke-dasharray="5 3"/><path d="M270 96l8 5-8 5z" fill="#e0601a"/><text x="200" y="94" text-anchor="middle" font-size="11" font-weight="bold" fill="#b0401a">やく 12じかん</text>`:''}${mark!=null?`<circle cx="${20+mark*12}" cy="${62-n3TideY(mark)*34}" r="6" fill="#ff7a2a" stroke="#fff" stroke-width="2"/>`:''}</svg>`;}
const N3TQ=[['9じの うみは、たかい？ ひくい？',['たかい','ひくい'],'ひくい',9],['うみの みずが いちばん <b>たかい</b> のは、なんじ？',['9じ','12じ','15じ'],'15じ',null],['9じに ひくく なった。つぎに ひくく なるのは、<b>やく 12じかん あと</b>。なんじ？',['15じ','18じ','21じ'],'21じ',9]];
const N3A='ゃにらよおとかれはそで',N3QZ=[['かに',['かに','はに','かお']],['そら',['とら','そら','そと']],['おはよう',['おとうと','おはよう','おかあさ']],['ゆうしゃに',['ゆうしゃと','ゆうしょに','ゆうしゃに']]];
function n3Quiz(kind,done){G.n3q={kind,i:0,ng:0,done};n3QuizShow();}
function n3QuizShow(){const T0={tide:'🌊 しおの みちひき',abc:'🏫 むかしの もじ',when:'🌊 いつ いく？',shop:'🏪 じぶんの みせ'}[G.n3q.kind];openPanel(T0,()=>{const K=G.n3q;if(!K)return '';const btn=(L)=>`<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px">${L.map(w=>`<button class="big" data-n3a="${w}">${w}</button>`).join('')}</div>`,ng=t=>`<div style="text-align:center;min-height:1.6em;margin-top:6px">${K.ng?t:''}</div>`,msg=h=>`<div class="msg" style="line-height:1.6;display:block">${h}</div>`;
  if(K.kind==='tide'){const q=N3TQ[K.i];return msg('せんせい「うみの みずは、おもに <b>つき</b>に ひっぱられて、1にちに 2かいずつ、<b>みちたり（たかい）</b>、<b>ひいたり（ひくい）</b> するのよ」<br><small>👆 したの じこくを うごかすと、うみの たかさが かわるよ</small>')+n3TideCv(K.i===2)+`<div style="text-align:center"><small>もんだい ${K.i+1}/3</small><br>${q[0]}</div>`+btn(q[1])+ng('🤔 おしい！ じこくを うごかして、うみの たかさを くらべて みよう');}
  if(K.kind==='when')return msg('リクの しおみひょう。<b>うみが いちばん ひくい とき</b>なら、しろの とびらが そとに でる。なんじに いく？<br><small>👆 したの じこくを うごかして、とびらを よく みて</small>')+n3TideCv(0)+btn(['3じ','9じ','15じ'])+ng('🌊 ざぶーん！ とびらは まだ みずの した。うみが <b>ひくい</b> じかんを さがそう');
  if(K.kind==='abc'){const q=N3QZ[K.i];return msg('せんせい「この みなとの ふるい せきひに、むかしの もじが 11 のこって いるの」')+`<div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;background:#fff8e6;border-radius:10px;padding:6px">${[...N3A].map(ch=>`<span style="display:inline-block;text-align:center;width:42px">${n2Gly(ch)}<br><b>${ch}</b></span>`).join('')}</div><div style="text-align:center;margin:8px 0 2px"><small>もんだい ${K.i+1}/${N3QZ.length}　なんと よむ？${K.i>1?'<br>きたで ならった もじ：'+[...'ゆうし'].map(ch=>n2Gly(ch,0,20)+ch).join(' '):''}</small><br>${n2Word(q[0],q[0].length>3?40:52)}</div>`+btn(q[1])+ng('🤔 おしい！ ひとつずつ、おてほんと くらべて みよう');}
  const q=N3SQ[K.i];return msg(q[0])+`<div style="text-align:center;font-size:26px;line-height:1.5;margin:6px 0">${q[1]}</div>`+btn(q[2])+ng(q[4]);});}
const N3SQ=[['おきゃくさん「りんごを 3つ、くださいな」<br>りんごは 1つ <b>4G</b>。ぜんぶで いくら？','🍎4G　🍎4G　🍎4G',['7G','12G','16G'],'12G','🤔 4 ＋ 4 ＋ 4 を かんがえて みよう'],['おきゃくさん「もうふを 1まい！ はい、<b>10G</b>」<br>もうふは <b>8G</b>。おつりは いくら？','🧣8G　　はらった 🪙🪙🪙🪙🪙🪙🪙🪙🪙🪙',['1G','2G','3G'],'2G','🤔 10 から 8 を ひくと？'],['ルルの おかあさん「スープと パンを ください」<br>スープ <b>6G</b> と パン <b>5G</b>。ぜんぶで いくら？','🍲6G　＋　🥐5G',['10G','11G','12G'],'11G','🤔 6 に 5 を たすと？']];
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n3a]');const K=G.n3q;if(!b||!K)return;const v=b.dataset.n3a,ok=K.kind==='tide'?N3TQ[K.i][2]:K.kind==='when'?'9じ':K.kind==='abc'?N3QZ[K.i][0]:N3SQ[K.i][3],n=K.kind==='tide'?3:K.kind==='when'?1:K.kind==='abc'?N3QZ.length:N3SQ.length;
  if(v===ok){SFX.harvest&&SFX.harvest();K.i++;K.ng=0;if(K.i>=n){G.n3q=null;closePanel();K.done();return;}}else{K.ng++;SFX.bad&&SFX.bad();}refreshPanel();});

/* ---------- ちょうめん：たるの かずくらべ ---------- */
function n3Book(done){const mk=n=>{const L=[],C=6;for(let i=0;i<12;i++)L.push([i%C,Math.floor(i/C)]);L.sort(()=>Math.random()-.5);return L.slice(0,n).map(([a,b])=>[30+a*50+rnd(-9,9),42+b*66+rnd(-9,9)]);};G.n3k={i:0,p:[mk(12),mk(7)],on:[],ng:0,done};n3BookShow();}
function n3BookShow(){openPanel('📖 ふねの ちょうめん',()=>{const K=G.n3k;if(!K)return '';const Q=[['ひがしの みなとで <b>つんだ たる</b>の え。いくつ ある？',['10','12','14']],['とうだいに <b>ついた たる</b>の え。いくつ ある？',['6','7','9']],['つんだのは <b>12</b>。ついたのは <b>7</b>。いくつ たりない？',['4','5','6']]][K.i];
  const brl=(x,y,i,on,gr)=>`<g ${gr?'':`data-n3b="${i}" style="cursor:pointer"`} transform="translate(${x} ${y})" opacity="${gr?.28:1}"><ellipse cx="0" cy="0" rx="17" ry="21" fill="#b8793a" stroke="#5a3414" stroke-width="2.5"/><path d="M-16 -8H16M-16 8H16" stroke="#6a6a72" stroke-width="3.5"/>${on?`<circle r="11" fill="#fff8d8" stroke="#e08a2a" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="bold" fill="#a0401a">${on}</text>`:''}</g>`;
  const P=K.i<2?K.p[K.i].map((q,i)=>brl(q[0],q[1],i,K.on.indexOf(i)+1)).join(''):K.p[0].map((q,i)=>brl(q[0],q[1],i,0,i<7)+(i<7?`<text x="${q[0]}" y="${q[1]+6}" text-anchor="middle" font-size="17">✅</text>`:`<ellipse cx="${q[0]}" cy="${q[1]}" rx="22" ry="26" fill="none" stroke="#e0301a" stroke-width="2.5" stroke-dasharray="5 4"/>`)).join('');
  return `<div style="display:flex;gap:8px;justify-content:center;align-items:center;font-weight:bold;margin-bottom:6px"><span style="background:#ffe2b0;border-radius:10px;padding:4px 10px">⚓ つんだ：${K.i>0?12:'？'}</span>→<span style="background:#d8ecff;border-radius:10px;padding:4px 10px">🗼 ついた：${K.i>1?7:'？'}</span></div><div class="msg" style="line-height:1.6;display:block">${Q[0]}<br><small>${K.i<2?'👆 たるを タップすると、かぞえた しるしが つくよ':'✅ ついた たる　⭕ とどいて いない たる'}</small></div><svg viewBox="0 0 316 146" style="display:block;margin:6px auto;width:min(100%,460px);background:#f6e6bd;border-radius:12px">${P}</svg><div style="display:flex;gap:10px;justify-content:center">${Q[1].map(w=>`<button class="big" data-n3n="${w}">${w}</button>`).join('')}</div><div style="text-align:center;min-height:1.6em;margin-top:6px">${K.ng?'🤔 もういちど、ひとつずつ しるしを つけて かぞえよう':''}</div>`;});}
document.addEventListener('click',ev=>{const K=G.n3k;if(!K||!ev.target.closest)return;const a=ev.target.closest('[data-n3b]'),b=ev.target.closest('[data-n3n]');if(a){const i=+a.dataset.n3b,j=K.on.indexOf(i);if(j<0){K.on.push(i);tone(420+K.on.length*40,.08,'triangle',.05);}else K.on.splice(j,1);refreshPanel();}else if(b){if(b.dataset.n3n===['12','7','5'][K.i]){SFX.harvest&&SFX.harvest();K.i++;K.on=[];K.ng=0;if(K.i>2){G.n3k=null;closePanel();K.done();return;}}else{K.ng=1;SFX.bad&&SFX.bad();}refreshPanel();}});

/* ---------- 会話・できごと ---------- */
const n3Pg=(L,cb)=>c2Pages(L,cb),n3F=()=>W3FU;
function n3Ferry(){const f=W3F();n3Pg([
  {t:'⛵ みなとまちの ふなのり',ic:w3Face('funa'),h:'ふなのり「くろい ネコ？ ああ、<b>うみの れんごう</b>へ いったよ。あかりの きえた とうだいの ある しまさ」<br><br>フテ猫は、からの べんとうばこを だきしめた。<br>「……のせて」<br>ふなのり「あんた、まおうの こだろ？ ……まあ いい。<b>じぶんで みた もの しか、しんじない</b> たちでね」'},
  {t:'🌫️ きりの みさき',ic:W3FU,pic:'w3:s_fog',h:'ゆうぐれの うみ。しろい とうだいには、ひが ない。<br><br>なみうちぎわに、みおぼえの ある せなかが あった。<br>「<b>クロネコ！</b>」<br><br>なみの おとで、こえが とどかない。こぶねは、きりの むこうへ きえて いく。<br>その うしろを、<b>こどもほどの くろい かげ</b>が ついて いった。'},
  {t:'🛢️ ながれて きた たる',ic:W3FU,h:'「<small>あいつ、はじめから なかまだった……なかまだった……</small>」<br>かげの こえだけが、きりの なかに のこった。<br><br>なみまに、あぶらの たるが ひとつ、ぷかぷか ういて いる。<b>とうだいの しるし</b>が ついて いた。',b:'▶ とうだいへ'}],()=>{f.n3port=1;S.wv=S.wv||{};S.wv.w3sea=1;S.wv.w3vil=1;n2Tele(324,63,'up');setTimeout(w3Go,700);});}
function n3Riku(){const f=W3F();n3Pg([
  {t:'🕯️ とうだいもりの リク',ic:w3Face('riku'),pic:'w3:s_lamp',h:'リク「だれ？ ……おきゃくさんか。くらくて ごめんな。<br>おれ、リク。とうだいもりの こ なんだ。<b>あぶらが なくて、ひが つけられない</b>」<br><br>リクは、ちいさな ランプを ひとつ もって いた。<br>「とうちゃんの ふねが、まだ かえって こない。だから、これだけは けさない」'},
  {t:'🛢️ あぶらの やくそく',ic:w3Face('riku'),h:'リク「とうだいの あぶらは、<b>ふたつの みなとが ひとつきごとに こうたいで だす</b> やくそく なんだ。こんげつは、ひがしの ばん。<br><br>ひがしは『だした』って いう。にしは『ひがしは だして いない』って いう。<br>どっちも、『けしたのは むこうだ』って どなって ばっかりだ」'},
  {t:'👀 みた ひと',ic:W3FU,h:'フテ猫「……けしたの、だれが みたの」<br>リク「<b>みた ひとが いる らしい</b>。みんな、そう いってる」<br><br>フテ猫「……<b>らしい</b>」<br>リク「まず、にしの みなとの りょうしに きいて みなよ。いちばん おおきな こえで いってたから」',b:'▶ にしの みなとへ'}],()=>{f.n3riku=1;w3Go();});}
/* うわさを おいかける：4人を ぐるっと ひとまわり */
const N3R=[
 {x:295,y:32,n:'🎣 にしの りょうし',sh:'ryoshi',h:'りょうし「とうだいの ひを けしたのは、<b>ひがしの やつら</b>だ！ みた ひとが いるんだぞ！」<br>フテ猫「……あなたが みたの」<br>りょうし「いや、おれは みて ない。<b>さかなやの おかみさん</b>から きいたんだ」'},
 {x:304,y:30,n:'🐟 さかなやの おかみ',sh:'okami',h:'おかみ「そうよ、たしかな はなしよ！」<br>フテ猫「……みたの」<br>おかみ「わたしは みて ないけどね。<b>ひがしの なわやさん</b>が いってたの」'},
 {x:347,y:31,n:'🪢 ひがしの なわや',sh:'nawaya',h:'なわや「なに？ おれが きいたのは、<b>にしの やつらが けした</b> って はなしだぞ？」<br>フテ猫「……さっきと、はんたいだ。みたの」<br>なわや「みて ない。<b>にもつやの おねえさん</b>が、みた ひとが いるって」'},
 {x:361,y:31,n:'📦 にもつやの おねえさん',sh:'nimotsu',h:'おねえさん「ええ、みた ひとが いるんですって！」<br>フテ猫「……だれ」<br>おねえさん「ええと……<b>にしの りょうしさん</b>よ。おおきな こえで いってたもの」'}];
const n3RN=()=>W3F().n3r|0;
function n3Rumor(i){const f=W3F(),q=N3R[i];if(i<3){w3Say(q.n,w3Face(q.sh),q.h);f.n3r=i+1;w3Go();return;}
  n3Pg([{t:q.n,ic:w3Face(q.sh),h:q.h},{t:'🔄 ひとまわり',ic:W3FU,h:'りょうし → さかなや → なわや → にもつや → <b>りょうし</b>。<br><br>フテ猫「……<b>ぐるっと まわって、もとに もどった</b>」<br><br>みんな「みた ひとが いる」と いう。でも、みた ひとは、<b>どこにも いなかった</b>。'},{t:'🌑 ひそひそ',ic:'🌑',h:'「みたって……」「むこうが けしたって……」<br><small>「しらない ひとが、くる……。こわい……」</small><br><br>みなとの すみで、くろい かげの くちが ひとつ、ぱくりと ふえた。<br><br>フテ猫「……だれも みて ないなら、<b>みた ものを さがす</b>」<br>おねえさん「ふねの <b>ちょうめん</b>なら、とうだいに あるわよ。つんだ たるの えが かいて あるの」',b:'▶ とうだいへ'}],()=>{f.n3r=4;w3Go();});}
function n3Ledger(){const f=W3F();n3Book(()=>n3Pg([
  {t:'📖 5つ たりない',ic:w3Face('riku'),h:'リク「<b>5つ、たりない！</b><br>ひがしは、ちゃんと <b>だしてた</b>。でも、ぜんぶは <b>とどいて ない</b>！」<br><br>フテ猫「……『とどいて ない』と『だして いない』は、ちがう」<br>リク「あっ！ にしの ひとは、とどかなかったのを みて、『だして いない』と おもいこんだのか」'},
  {t:'🔍 おなじ まる',ic:w3Face('riku'),pic:'w3:s_ato',h:'ふたりで、りょうほうの みなとを しらべた。<br><br>リク「みて！ うちの ふねに、<b>まるい あと</b>が ずらっと ついてる！」<br>フテ猫「……ひがしの、からの たるにも ある。<b>おなじ まる</b>だ」<br><br>にしにも、ひがしにも、<b>おなじ なにか</b>が きて いた。<br><small>🔍 この まるい あとを、おぼえて おこう</small>'},
  {t:'🌊 うみの うえで',ic:W3FU,h:'リク「じゃあ、だれが とったんだ？」<br>フテ猫「……<b>それは、まだ わからない</b>。うみの うえで、なくなった」<br><br>リク「みに いくなら、うみの ことを しらなくちゃ。にしの みなとの <b>がっこう</b>へ いこう。しおの よみかたを おしえて くれるよ」',b:'▶ にしの がっこうへ'}],()=>{f.n3book=1;w3Go();}));}
function n3School(){const f=W3F(),T0='👩‍🏫 うみの がっこう';n3Pg([{t:T0,ic:'👩‍🏫',h:'せんせい「よるの うみへ でるのね。それなら、<b>しおの みちひき</b>を おぼえて いきなさい。<br>うみの たかさは、いちにちの なかで かわるのよ。そこに ある ものが、かくれたり、でて きたり するの」',b:'▶ ならう'}],()=>n3Quiz('tide',()=>n3Pg([{t:T0,ic:'👩‍🏫',h:'せんせい「よく できました。<b>みちる・ひく・みちる</b>。だいたい 12じかんで くりかえすのよ。<br><br>あら、その てがみ……。みなとの ふるい せきひと、おなじ もじだわ」',b:'▶ もじを ならう'}],()=>n3Quiz('abc',()=>{f.n3abc=1;SFX.lvl&&SFX.lvl();gainExp(Math.round(needExp(S.lv|0)*.15));openPanel('📜 よめない てがみ',()=>`<div class="msg" style="line-height:1.7;display:block">もじが、また ひとつずつ ひかって、いまの もじに かわって いく……</div>${n2Letter(N2A+N3A)}<div class="msg" style="line-height:1.7;margin-top:8px;display:block">「<b style="color:#b0401a">ゆうしゃに</b>」「<b style="color:#b0401a">それで うれしい</b>」……。<br>フテ猫「……ゆうしゃに、なに？ だれが、うれしいの」</div><div style="text-align:right"><button class="big" data-act="cancel">▶ つづける</button></div>`,()=>{n3Pg([{t:'⛵ リクの ふね',ic:w3Face('riku'),h:'リク「おれの ふね、つかって いいよ。とうちゃんが、おおきく なったら のれって いってた。<br><b>みなとの さんばしで『ふねに のる』</b>だ」<br><br>せんせい「おきには、かいぞくの <b>マリナ</b>が います。あぶらを とったのは、マリナだって うわさよ」<br>フテ猫「……<b>きいて みる</b>」',b:'▶ さんばしへ'}],()=>{f.n3ship=1;f.n3sch=1;S.boat=1;w3Go();});});}))));}
function n3Board(q){const p=G.player,b=w3p(...q);G.riding=false;p.boat=true;p.x=b.x;p.y=b.y;p.kbx=p.kby=0;SFX.open&&SFX.open();banner('⛵ しゅっこう！');}
function n3PdIn(){const p=G.player,q=w3p(292,-13);p.boat=false;p.x=q.x;p.y=q.y;p.dir='up';if(!n3Do('marina'))n3Pg([
  {t:'🏴‍☠️ かいぞくせん',ic:w3Face('marina'),pic:'w3:s_marina',h:'マリナ「へえ、ちっこいのが ひとりで のりこんで きた。あたしに なんの ようだい？」<br>フテ猫「……とうだいの あぶら、とった？」<br>マリナ「みんな、そう いってるね。で、<b>あんたは みたのかい？</b>」<br>フテ猫「……みて ない。だから、ききに きた」'},
  {t:'🏴‍☠️ しょうぶ',ic:w3Face('marina'),h:'マリナは、めを まるくして、それから わらった。<br><br>「ききに きた やつは、はじめてだ！ いいだろう。<b>あたしに かったら、しってる ことを おしえて やる</b>」<br><br><small>💡 あかい しるしから はなれよう。てしたが でて きたら、さきに てしたを たおそう</small>',b:'▶ たたかう'}],n3Marina);}
function n3MarinaEnd(m){const f=W3F(),N=G.n3b;if(N.end)return;N.end=1;SFX.crit&&SFX.crit();burst(m.x,m.y-40,'#fff',30);G.shake=.4;floatText(m.x,m.y-90,'「まいった、まいった！」','#ffe28a',18);setTimeout(()=>{n3Purge();G.n3b=null;gainExp(Math.round(needExp(S.lv|0)*.5));gainGold(700);n3Pg([
  {t:'🏴‍☠️ マリナの はなし',ic:w3Face('marina'),h:'マリナ「つよいねえ！ やくそくだ。<br>あぶらを とったのは、あたしじゃ ない。でもね、よなかに おきへ でると、<b>とうだいの しるしの たる</b>が ながれて いる。どこから くるのかは、しらない。<br>……こわくて、みに いって ないんだ」'},
  {t:'🌙 じぶんの めで',ic:w3Face('marina'),pic:'w3:s_night',h:'マリナ「あんたなら いけるだろ。<b>よるの うみを、じぶんの めで みて きな</b>」<br><br>その とき、やさしい かぜが ほを ふくらませた。<br>みさきの うえで、もと してんのうの <b>テンペスト</b>が てを ふって いる。「おいかぜを、すこし だけ。いって おいで」<br><br><small>💡 よるの うみでは、<b>とうだいの しるし</b>の たるが ながれて いる ほうへ すすもう。ほしや さかなの しるしは、べつの たるだよ</small>',b:'▶ よるの うみへ'}],()=>{f.n3marina=1;S.hp=maxHp();S.mp=maxMp();G.n3fk=0;n3Board([304,-8]);w3Go();});},900);}
/* よるの うみ */
const N3FK=[{c:[312,-4],ok:'r'},{c:[323,-4],ok:'u'},{c:[323,-15],ok:'r'}],N3DV={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]},N3DR=[['u','r','d'],['u','r','d'],['l','u','r']],N3MK=['fish','light','star'];
function n3Mark(k,dir){const F0=N3FK[k];if(dir===F0.ok)return 's_brl';const o=N3DR[k].filter(d=>d!==F0.ok);return o.indexOf(dir)===0?'s_brs':'s_brf';}
function n3Tako(){const f=W3F(),P=[
  {t:'🐙 うみの うえの まもの',ic:'🐙',pic:'w3:s_tako',h:'つきの ひかりの なかで、おおきな かげが うごいた。<br><br><b>みあげるほど おおきな タコ</b>が、あぶらの ふねに からみついて いる！ ながい あしで、ひかる ものを ぜんぶ、かきあつめて いた。<br>「わしの……ぜんぶ、わしの……」<br><br>タコは、たるを かかえて、うみの そこへ しずんで いった。',b:'🔍 あしを よく みる'},
  {t:'🎩 だいしょうにん ゴルド',ic:w3Face('gold'),h:'いたきれに、おとこの ひとが しがみついて いた。フテ猫が てを のばす。<br><br>ゴルド「た、たすかった……。わしは しょうにんの ゴルド。<br>じつは わしも、<b>おたからの ふねを あの タコに とられた</b>。……だまって おったのは、<b>わらわれるのが こわかった</b>からだ」'},
  {t:'👀 じぶんの めで みた',ic:W3FU,h:'フテ猫「……<b>みた</b>。とったのは、にしの ひとでも、ひがしの ひとでも ない」<br><br>ゴルド「タコの すは、おきの『<b>しずんだ きんの しろ</b>』だ。ひがしの おきに、きんの やねだけ でて おる。<br>とびらは みずの した。だが、<b>しおが ひけば</b>……」',b:'▶ きんの やねへ'}];
 n3Pg(P.slice(0,1),()=>w3AtoAsk(()=>n3Pg([{t:'💡 わかった！',ic:W3FU,h:'まるい あとは、タコの <b>きゅうばん</b>の あと！<br><br><b>にしの ふねに ついたのも、ひがしの たるに ついたのも、この タコだった。</b><br><br>フテ猫「……これなら、みんなに みせられる」'},...P.slice(1)],()=>{f.n3night=1;G.n3dark=0;w3Go();})));}
function n3Castle(){n3Quiz('when',()=>n3Pg([{t:'🏰 しずんだ きんの しろ',ic:W3FU,pic:'w3:s_gold',h:'あさ 9じ。うみが すうっと さがって いく。<br><br>きんの やね、きんの とう、そして <b>きんの とびら</b>が、みずの なかから あらわれた。<br><br>リク「ほんとに でて きた！ がっこうで ならった とおりだ！」<br><small>💡 なかでは レバーで みずの みちを いれかえよう</small>',b:'▶ なかへ はいる'}],()=>{const f=W3F();f.n3tide=1;f.n3w=0;G.player.boat=false;n2Tele(115,-343,'up');setTimeout(w3Go,700);}));}
function n3Lever(){const f=W3F();f.n3w=f.n3w?0:1;SFX.open&&SFX.open();G.shake=.4;noise(.9,.16,300);toast(f.n3w?'🌊 ゴゴゴ……。あおい しるしの みちの みずが ひいた！':'🌊 ゴゴゴ……。きいろい しるしの みちの みずが ひいた！');saveGame(true);}
function n3Smith(){const f=W3F();n3Pg([
  {t:'🧜‍♀️ にんぎょの ぶきや',ic:w3Face('shizuku'),pic:'w3:s_smith',h:'しろの いちばん おくで、かなづちの おとが した。カン、カン。<br><br>しずく「あら、おきゃくさん！ なんびゃくねんぶり かしら。わたしは しずく。<br>あの タコ？ <b>むかしは ちいさくて、いつも くらい ところに ひとりで いた</b> の。ひかる ものを あつめだしたら、とまらなく なっちゃって」'},
  {t:'🌊 なみの つるぎ',ic:w3Face('shizuku'),h:'しずく「あの あしは ぬるぬるで、ふつうの けんは すべっちゃう。<b>この けん</b>なら きれるわ。きっても いたくないの。すぐ はえて くるから」<br><br><b style="font-size:18px;color:#1a6ab0">「なみの つるぎ」を もらった！</b><br><br>しずく「おかねは いらない。かわりに、<b>あの こに、ひかりを みせて あげて</b>」',b:'▶ やねへ あがる'}],()=>{f.n3sword=1;addItem('nami_sword',1);if((ITEMS[S.eq.w]&&((ITEMS[S.eq.w].atk||0)+(ITEMS[S.eq.w].mag||0))||0)<42){S.eq.w='nami_sword';toast('🌊 なみの つるぎを そうびした！');}SFX.lvl&&SFX.lvl();updateHud&&updateHud(true);n2Tele(362,-18,'up');setTimeout(w3Go,700);});}
function n3Roof(){const f=W3F();n3Pg([
  {t:'🐾 やねの うえ',ic:W3KU,pic:'w3:s_roof',h:'きんの やねの はしに、クロネコが すわって いた。けんは、ぬかない。<br><br>クロネコ「……ここ、よるに なると ひかるんだ。だから きて みた」<br><br>せなかの うしろで、くろい かげが ささやいて いる。<br>「<small>はじめから なかまだった……</small>」'},
  {t:'🐾 やねの うえ',ic:W3KU,h:'クロネコ「……なんで、あいつを かばった」<br><br>フテ猫「……それは」<br><br>いいかけた とき、<b>うみが もりあがった</b>。'},
  {t:'🐙 みなとが あぶない！',ic:'🐙',pic:'w3:s_battle',h:'<b>よくばり クラーケン</b>が、ふたつの みなとへ むかって いく！<br><br>「あかり……。ふねの あかり……。ぜんぶ、わしの！」<br><br>クロネコ「……はなしは あとだ。<b>せなか、かして やる</b>」<br>フテ猫「……うん」<br><br>クロネコ「あたまが たかくて、けんが とどかねえ！」<br>フテ猫「……<b>とどく ところ</b>から」',b:'▶ おおさんばしへ'}],()=>{f.n3roof=1;S.hp=maxHp();S.mp=maxMp();n2Tele(325,41,'up');setTimeout(()=>{w3Go();n3Kraken();},900);});}
function n3Barrel(){const f=W3F();n3Pg([
  {t:'🛢️ おちて きた たる',ic:w3Face('nawaya'),h:'きれた あしから、<b>とうだいの しるしの たる</b>が、ごろごろと さんばしに おちた。<br><br>なわや「うちが つんだ たるだ！」<br>りょうし「じゃあ、とったのは <b>あいつ</b>か！」'},
  {t:'💬 おれが まちがってた',ic:w3Face('ryoshi'),h:'りょうしは、ぼうしを とった。<br><br>「……<b>むこうの みなとが けしたって いったのは、おれだ。みても いないのに。おれが、まちがってた。ごめん！</b>」<br><br><b>パチン。</b><br>くろい かげの くちが、ひとつ われた。<br><br>クロネコは、その おとの した ほうを、じっと みて いた。'},
  {t:'🪢 なわを ひけ！',ic:w3Face('riku'),pic:'w3:s_rope',h:'なわや「いいから、はやく なわを ひけ！」<br>りょうし「おう！」<br><br>リクの なわを、<b>にしの ふねと ひがしの ふねが、いっしょに ひっぱる！</b><br><br><small>💡「🪢 なわを ひく」を なんども おそう。クラーケンが よろけたら、さいごの こうげき！</small>',b:'▶ なわを ひく'}],()=>{f.n3talk=1;const N=G.n3b;S.hp=Math.min(maxHp(),S.hp+Math.round(maxHp()*.5));if(N){N.st='rope';N.rope=0;N.ink=3;}});}
function n3Pull(){const N=G.n3b,b=n3Mob('w3kraken');if(!N||!b)return;N.rope++;G.shake=.15;tone(200+N.rope*40,.12,'square',.05);floatText(G.player.x,G.player.y-70,['よい、しょ！','そーれ！','もう いっかい！','みんなで！','いくぞ！','いまだ！'][Math.min(5,N.rope-1)],'#ffe28a',16);burst(b.x+rnd(-60,60),b.y-20,'#bfe8ff',6);if(N.rope>=6){N.st='stun';N.t=12;G.shake=.6;floatText(b.x,b.y-200,'よろけた！ いまだ！','#9fff9f',20);}}
function n3KrakenEnd(m){const f=W3F(),N=G.n3b;if(N.end)return;N.end=1;m.w3f=6;SFX.crit&&SFX.crit();G.shake=.6;burst(m.x,m.y-90,'#ffe28a',40);setTimeout(()=>{n3Purge();G.n3b=null;G.w3killT=performance.now();gainExp(Math.round(needExp(S.lv|0)*.8));gainGold(1500);n3Pg([
  {t:'🐙 はなした て',ic:'🐙',h:'クラーケンの あしから、きんかも、くびかざりも、たるも、ぜんぶ こぼれおちた。<br><br>「……ぜんぶ もってるのに。<b>まっくらで、さむい</b>」<br><br>フテ猫「……<b>ひかりが、ほしかったのか</b>」<br><br>おおきな タコは、こどもみたいに、うなずいた。'},
  {t:'🎩 ゴルドの ことば',ic:w3Face('gold'),h:'ゴルド「み、みんな！ わしの たからぶねを とったのは この タコだ。……<b>とられたのに、はずかしくて だまって おった。</b> いって おれば、とうだいも きえずに すんだ。すまん！」<br><br>リク「たるが ぜんぶ もどって きた！ <b>とうだいに、ひを つけよう！</b><br>とうだいは、だれの ものでも ない。みんなの ひかりだ。タコの ぶんも！」',b:'▶ とうだいへ'}],()=>{f.n3kraken=1;S.hp=maxHp();S.mp=maxMp();w3Go();});},1000);}
function n3Light(){const f=W3F();f.n3lit=1;SFX.lvl&&SFX.lvl();n3Pg([
  {t:'🔦 ともった ひかり',ic:w3Face('riku'),pic:'w3:s_light',h:'ぽっ。<br>ちいさな ランプの ひが、おおきな ひかりに なった。<br><br>ひかりは、まっくらな うみを ぐるりと てらした。とおくの うみで、クラーケンが、うれしそうに ゆれて いる。<br><br>「<b>おーい！ リクー！</b>」<br>ひかりの みちを とおって、とうちゃんの ふねが かえって きた。'},
  {t:'🛡️ みっつめの かけら',ic:w3Face('ryoshi'),h:'にしの みなとと ひがしの みなとの ひとが、いっしょに やって きた。<br><br>「<b>あんたが たるを おって くれたから、おれたち、けんかを やめられたよ</b>」<br><br><b>ゆうしゃの たての かけら</b>。うらの ことばは、<br><b style="font-size:18px;color:#2a6ab0">「じぶんの めで みる」</b><br><br>クロネコ「……また おまえか。……まあ、いまのは、みとめて やる」'},
  {t:'🐟 うみの たいしょう トビウオ',ic:w3Face('tobiuo'),h:'トビウオ「タコの しわざ だったとはな！ このめで みたぜ！<br>……でもよ、<b>べつの うわさも きいたぜ</b>。おまえの むらが、せんそうの したくを してるって。<b>みたって いう やつが いるんだろ？</b>」<br><br>フテ猫「……だれが」<br>トビウオ「さあな。みんな いってるぜ」',b:'▶ ゆうがたの さんばしへ'}],()=>{gainGold(800);w3Go();});}
function n3Eve(){const f=W3F();n3Pg([
  {t:'🍱 はんぶんこ',ic:W3FU,pic:'w3:s_bento',h:'よる。さんばしの はしに、クロネコが すわって いた。<br><br>フテ猫は、べんとうばこを さしだした。やきざかなと パンが、はんぶんずつ つめて ある。<br><br>クロネコ「……<b>ひろって きたのかよ</b>」<br>フテ猫「うん」'},
  {t:'🍱 はんぶんこ',ic:W3KU,h:'クロネコ「……なんで、あいつを かばった」<br><br>フテ猫は、ながい こと、うみを みて いた。<br>「……<b>あの ひとも、たすけてって いえなかったんだと おもう</b>」<br><br>クロネコは、だまって たべた。さかなの ほねまで、きれいに たべた。'},
  {t:'🚪 もんの え',ic:W3KU,h:'クロネコ「……りょうしの かみに、もんの えが かいて あった。<br>おれ、おぼえてるんだ。いえが もえた よる。<b>もんを、うちがわから あけた へいが いた</b>。<br>あいつが、てきを いれたんだ」<br><br>フテ猫「……みたの」<br>クロネコ「<b>みた。もんを あける、てを</b>」<br><br>フテ猫は、なにも いわずに、のこりの パンを わたした。'},
  {t:'🌊 またな',ic:W3KU,h:'クロネコ「……べんとうばこは、もってく。じいさんに かえすのは、おれが やる」<br><br>「つぎは <b>きかいの ていこく</b>だろ。さきに いってるぞ」<br><br>くろい かげは、まだ ついて いく。でも、さっきより すこし、しずかだった。',b:'▶ まぜこぜの むらへ'}],()=>{f.n3eve=1;S.wv.w3vil=1;w3Go();});}
function n3MkAsk(i){const s=N3MS[i];w3Say('🏪 いちばの ばしょ',W3FU,`ここは「<b>${s.n}</b>」。<br>${s.d}<br><br>ここに いちばを ひらく？`,`<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px"><button class="big gray" data-act="cancel">ほかも みる</button><button class="big" data-n3site="${i}">🔨 ここに ひらく</button></div>`);}
const n3MkP=()=>{const s=N3MS[(W3F().n3site||1)-1];return w3p(s.x,s.y);};
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n3site]');if(!b||!S)return;const f=W3F();if(f.n3site)return;f.n3site=+b.dataset.n3site+1;closePanel();const q=n3MkP();for(let k=0;k<14;k++)setTimeout(()=>{burst(q.x+rnd(-90,90),q.y-rnd(0,80),'#e8d0a0',4);if(k%3===0)tone(300+k*20,.08,'square',.04);},k*90);const p=G.player;if(Math.abs(p.x-q.x)<130&&p.y<q.y+8&&p.y>q.y-70)p.y=q.y+36;setTimeout(()=>{SFX.lvl&&SFX.lvl();banner('🏪 いちばと かわの みなとが できた！');toast('👨 ソラの おとうさんと 👩 ルルの おかあさんが、となりどうしで みせを ひらいた');w3Go();},1400);});
function n3Shop(){const f=W3F();n3Pg([{t:'🏪 じぶんの みせ',ic:w3Face('sora'),h:'ソラ「フテ猫の みせも あるよ！ りんごと、もうふと、スープと パン！」<br>ルル「あ、おきゃくさんが きた。<b>おかねの けいさん</b>、できる？」<br>フテ猫「……やる」',b:'▶ みせばんを する'}],()=>n3Quiz('shop',()=>{f.n3shop=1;gainGold(300);SFX.lvl&&SFX.lvl();toast('🪙 みせばん、だいせいこう！ 300G もうかった');w3Go();}));}
function n3End(){const f=W3F();n3Pg([
  {t:'🏪 まぜこぜの まち',ic:w3Face('rumama'),pic:'w3:s_market',h:'むらは、「<b>まち</b>」に なった。<br><br>ルルの おかあさん「すみません、おつりの 1G、たりなくて」<br>ソラの おとうさん「ああ、うちのを つかいな。……<b>となり だろ</b>」<br><br>ふたつの みせの ひよけが、かぜで かさなって いた。'},
  {t:'👂 たちばなし',ic:'👂',h:'かわの みなとに、うみの くにの ふねが ついた。にもつを おろしながら、ふなのりたちが はなして いる。<br><br>「おおきな ふねが できたな」<br>「ここの たべもの、たくさん つんで いくんだってよ」<br>「……<b>うみを せめる ふねらしいよ</b>」<br>「<b>せんそうの ごはんだって</b>、だれかが いってたぜ」'},
  {t:'🔭 3ぼんの けむり',ic:w3Face('riku'),pic:'w3:s_empire',h:'その よる。なおった とうだいの ひかりが、とおい <b>きかいの ていこく</b>の そらまで とどいた。<br><br>リク「……へんだぞ。いつも 100ぽん ある こうじょうの けむりが、<b>3ぼんしか ない</b>」<br><br>フテ猫「……<b>みに いく</b>」<br>おじいさん「ゆうめしは、ふたりぶん つくっとく」',b:'▶ つづく'}],()=>{f.n3end=1;gainExp(Math.round(needExp(S.lv|0)*.5));w3Go();SFX.lvl&&SFX.lvl();shiPop(c2Pic('w3:s_empire')+'<div style="font-size:20px;color:#ffd23f">だい3わ「きえた とうだい」 おしまい</div><div style="font-size:14px;margin-top:6px;font-weight:normal;line-height:1.7">つぎの おはなし：だい4わ<br><b>けいさんどおりの うそ</b><br>しっぱい ゼロの くにで、なにかが とまって いる。<br><br><small>かわの みなとの リクに はなしかけよう</small></div>','#6ab8ff',14000);});}

/* ---------- ひと ---------- */
const n3On=()=>n3Do('port');
W3NPC.push(
 {b2:1,k:'funa',sh:'funa',h:70,x:167,y:32,n:'⛵ ふなのり',on:()=>n2Do('end')},
 {b2:1,k:'riku',sh:'riku',h:60,x:328,y:60,n:'🕯️ リク',on:()=>n3On()&&!n3Do('eve')},
 {b2:1,k:'rk0',sh:'ryoshi',h:70,x:295,y:32,n:'🎣 りょうし',on:n3On},{b2:1,k:'rk1',sh:'okami',h:66,x:304,y:30,n:'🐟 さかなやの おかみ',on:n3On},{b2:1,k:'rk2',sh:'nawaya',h:72,x:347,y:31,n:'🪢 なわや',on:n3On},{b2:1,k:'rk3',sh:'nimotsu',h:66,x:361,y:31,n:'📦 にもつや',on:n3On},
 {b2:1,k:'ssen',sh:'umisen',h:66,x:290,y:31,n:'👩‍🏫 せんせい',on:n3On},
 {b2:1,k:'tobiuo',sh:'tobiuo',h:74,x:354,y:21,n:'🐟 トビウオ たいしょう',on:n3On},
 {b2:1,k:'marina',sh:'marina',h:72,x:292,y:-19,n:'🏴‍☠️ マリナ',on:()=>n3On()&&!(G.n3b&&G.n3b.k==='marina')},
 {b2:1,k:'gold',sh:'gold',h:72,x:349,y:33,n:'🎩 ゴルド',on:()=>n3Do('night')},
 {b2:1,k:'shizuku',sh:'shizuku',h:70,x:115,y:-370,n:'🧜‍♀️ しずく',on:()=>n3Do('tide')},
 {b2:1,k:'riku2',sh:'riku',h:60,x:14,y:-55,n:'🕯️ リク',on:()=>n3Do('eve')});
Object.assign(N2TALK,{funa:()=>'「うみの れんごうへ いくなら、ワープストーンも つかえるよ」',riku:()=>n3Do('lit')?'「みて！ とうだいが ひかってる！」':'「この ランプだけは、けさない」',rk0:()=>n3Do('talk')?'「みて ない ことは、みて ないって いう。それだけの ことだったんだなあ」':'「ひがしの やつらめ……」',rk1:()=>n3Do('talk')?'「ひがしの さかなも おいしいのよ」':'「うわさは はやいのよ、この みなとは」',rk2:()=>n3Do('talk')?'「にしと いっしょに なわを ひくなんて、なんねんぶりかな」':'「にしの やつらめ……」',rk3:()=>'「にもつの かずは、ちゃんと かぞえてから だすの」',ssen:()=>'「しおは みちて、ひいて、また みちる。だいたい 12じかんよ」',tobiuo:()=>'「うみの うわさは、おれに きけ！ ……みた ことは、ないけどな」',marina:()=>n3Do('marina')?'「うばった ものは、うらどおりの みんなに くばってるのさ。ないしょだよ」':'「なんだい？」',gold:()=>'「わらわれても、いいんだな。……すこし、らくに なった」',shizuku:()=>'「ひかり、ここからも みえるわ。きれいね」',riku2:()=>'「かわの みなと、いい ところだな！ とうちゃんの ふねも くるって」'});

/* ---------- クエスト ---------- */
const n3N=n2N,n3Stone=n=>{const p=G.player;return p.x/TS<270||p.y/TS<-60?Object.assign({},n3InC()?w3p(...N3.inn):n2N([325,50],n),{n}):null;};
MQ.push({n:'きえた とうだい',steps:[
 {id:'n3_port',t:()=>'みなとまちの ふなのりに あおう',h:'さいしょの まちの ひがし、みなとまちの さんばしの そば。ワープストーンも つかえるよ',nav:()=>n3N(N3.ferry,'⛵ ふなのり'),ok:()=>n3Do('port')},
 {id:'n3_riku',t:()=>'とうだいを たずねよう',h:'きりの みさきの、しろい とうだい',nav:()=>n3N([327,59],'🕯️ とうだい'),ok:()=>n3Do('riku')},
 {id:'n3_rumor',t:()=>'「みた ひと」を さがそう（'+Math.min(3,n3RN())+'/4）',h:'「だれから きいたの？」と たずねて、うわさを おいかけよう',nav:()=>{const q=N3R[Math.min(3,n3RN())];return n3N([q.x,q.y],q.n);},ok:()=>n3RN()>=4},
 {id:'n3_book',t:()=>'とうだいの ちょうめんを しらべよう',h:'リクが、ふねの ちょうめんを もって いる',nav:()=>n3N([327,59],'📖 ちょうめん'),ok:()=>n3Do('book')},
 {id:'n3_school',t:()=>'うみの がっこうで ならおう',h:'にしの みなとの、ふねの かたちの たてもの',nav:()=>n3N([291,30],'🏫 うみの がっこう'),ok:()=>n3Do('sch')},
 {id:'n3_marina',t:()=>{const N=G.n3b;return N&&N.sh?'さきに てしたを たおそう':N?'マリナと しょうぶ！':'かいぞくせんへ いこう';},h:'さんばしで「ふねに のる」。きたの おきに、かいぞくせんが いる',nav:()=>G.n3b?null:G.player.boat?n3N([292,-9],'🏴‍☠️ かいぞくせん'):n3N([299,13],'⛵ にしの さんばし'),ok:()=>n3Do('marina')},
 {id:'n3_night',t:()=>'とうだいの しるしの たるを おいかけよう（'+(G.n3fk|0)+'/3）',h:'おなじ しるしの たるが ながれて いる ほうへ。ほしと さかなの しるしは ちがうよ',nav:()=>G.player.boat?null:n3N([299,13],'⛵ さんばしから ふねへ'),ok:()=>n3Do('night')},
 {id:'n3_tide',t:()=>'きんの やねへ いこう',h:'ひがしの おき。ちかづいたら「しおを まつ」',nav:()=>G.player.boat?n3N([362,-14],'🏰 きんの やね'):n3N([352,13],'⛵ ひがしの さんばし'),ok:()=>n3Do('tide')},
 {id:'n3_in',t:()=>'しずんだ しろの おくへ すすもう',h:'レバーを ひくと、みずの みちが いれかわる。きいろの しるしと、あおの しるし',nav:()=>!n3InC()?(G.player.boat?n3N([362,-14],'🏰 きんの やね'):n3N([352,13],'⛵ ひがしの さんばし')):W3F().n3w?n3N([115,-368],'🧜‍♀️ かなづちの おと'):G.player.y/TS<-352&&G.player.x/TS<115?n3N(N3.lev[1],'⚙️ レバー'):null,ok:()=>n3Do('sword')},
 {id:'n3_roof',t:()=>'やねの うえの クロネコに こえを かけよう',h:'きんの やねの はしに、だれか いる',nav:()=>n3N([362,-21],'🐾 クロネコ'),ok:()=>n3Do('roof')},
 {id:'n3_kraken',t:()=>{const N=G.n3b;return !N?'おおさんばしへ もどろう':N.st==='rope'?'🪢 なわを ひけ！（'+N.rope+'/6）':N.st==='stun'?'いまだ！ クラーケンの あたまを こうげき！':'クラーケンの あしを きろう（のこり '+n3Legs().length+'）';},h:'あかい しるしが でたら はなれよう。あしを 3ぼん きると、あたまが さがる',nav:()=>G.n3b?null:n3N(N3.arena,'🐙 おおさんばし'),ok:()=>n3Do('kraken')},
 {id:'n3_light',t:()=>'とうだいに ひを ともそう',h:'リクが、とうだいで まって いる',nav:()=>n3N([327,60],'🔦 とうだい'),ok:()=>n3Do('lit')},
 {id:'n3_eve',t:()=>'さんばしの クロネコの となりへ',h:'おおさんばしの ひがしの はし',nav:()=>n3N(N3.eve,'🐾 クロネコ'),ok:()=>n3Do('eve')},
 {id:'n3_site',t:()=>'いちばを ひらく ばしょを えらぼう',h:'まぜこぜの むらに、たてふだが 3つ。ワープストーンが はやいよ',nav:()=>n3N([-22,-47],'🏪 まぜこぜの むら'),ok:()=>n3Do('site')},
 {id:'n3_shop',t:()=>'じぶんの みせで みせばんを しよう',h:'いちばの まえで「みせばん」',nav:()=>Object.assign({},n3MkP(),{n:'🏪 じぶんの みせ'}),ok:()=>n3Do('shop')},
 {id:'n3_fin',t:()=>'かわの みなとの リクに あおう',h:'まきばの ひがし、みずうみの さんばし',nav:()=>n3N([14,-55],'🕯️ リク'),ok:()=>n3Do('end')},
 {id:'n3_end',t:()=>'🎉 だい3わ おしまい！',h:'つぎは だい4わ「けいさんどおりの うそ」',nav:()=>null,ok:()=>typeof W3_4!=='undefined'}]});
{const r=w3Resp;w3Resp=function(st){const e=st||'';if(!/^n3_/.test(e))return r(st);n3Purge();G.n3b=null;G.n2=null;G.w3sled=0;return e==='n3_marina'?[[299,20],'リクが、ふねで はこんで くれた…']:e==='n3_in'?[[115,-343],'しろの いりぐちで めが さめた…']:e==='n3_kraken'?[[325,45],'クロネコに ひっぱられて、さんばしの まえで めが さめた…']:/^n3_(site|shop|fin|end|port)$/.test(e)?[[-22,-47],'まぜこぜの むらで めが さめた…']:[[325,50],'リクの とうだいの まえで めが さめた…'];};}

/* ---------- 毎フレーム ---------- */
/* クラーケンとの たたかいでは、カメラを すこし うえへ */
var n3CamY=()=>{const k=G.n3b&&G.n3b.k==='kraken'?1:0;G.n3cy=(G.n3cy||0)+(k-(G.n3cy||0))*.06;return G.n3cy<.01?0:G.n3cy*Math.min(96,G.vh*.24);};
function n3Tick(dt){if(!S||!S.mq||!G.playing)return;const f=W3F(),st=mqStep(),p=G.player;G.w3fast=!!(p.boat&&f.n3ship&&n3Sea());
  if(G.n3dr){for(const q of G.n3dr)q.t+=dt;if(G.n3dr.length>9)G.n3dr.shift();if(st!=='n3_kraken')G.n3dr=null;}
  if(G.scene!=='out'||G.dead||G.c2pg)return;const tx=p.x/TS,ty=p.y/TS;S.wv=S.wv||{};
  if(!S.wv.w3sea&&f.n3port)S.wv.w3sea=1;
  const N=G.n3b;
  if(N){if(N.k==='marina'){if(!n3Mob('w3marina')&&!N.end)G.n3b=null;else if(N.sh&&!G.monsters.some(m=>m.minion==='w3marina'&&m.hp>0)){N.sh=false;const m=n3Mob('w3marina');if(m)floatText(m.x,m.y-90,'「よし、もう いっぽんだ！」','#ffe28a',16);}
      if(!inRect(Math.floor(tx),Math.floor(ty),{x:S3PD.x-1,y:S3PD.y-1,w:S3PD.w+2,h:S3PD.h+2})&&!N.end){n3Purge();G.n3b=null;toast('🏴‍☠️ マリナ「にげるのかい？ また おいで！」');}}
    else if(!n3Mob('w3kraken')&&!N.end){n3Purge();G.n3b=null;}}
  if(st==='n3_marina'&&!G.n3b&&!p.boat&&inRect(Math.floor(tx),Math.floor(ty),S3PD)&&!w3JustWon()&&!G.n3mT){G.n3mT=1;setTimeout(()=>{G.n3mT=0;if(mqStep()==='n3_marina'&&!G.n3b&&!G.c2pg&&!G.dead)n3PdIn();},700);}
  if(st==='n3_kraken'&&!G.n3b&&!w3JustWon()&&inRect(Math.floor(tx),Math.floor(ty),S3PIER)&&!G.n3kT){G.n3kT=1;setTimeout(()=>{G.n3kT=0;if(mqStep()==='n3_kraken'&&!G.n3b&&!G.dead)n3Kraken();},700);}
  // さんばしの うえに いる（たたかいの とちゅうで そとへ でない）
  if(N&&N.k==='kraken'&&!N.end){p.x=clamp(p.x,S3PIER.x*TS+6,(S3PIER.x+S3PIER.w)*TS-6);p.y=clamp(p.y,S3PIER.y*TS+22,(S3PIER.y+S3PIER.h)*TS-4);}
  // よるの うみ
  if(st==='n3_night'&&p.boat&&n3Sea()){G.n3dark=1;const k=Math.min(2,G.n3fk|0),F0=N3FK[k],c0=w3p(...F0.c);
    for(const d of N3DR[k]){const v=N3DV[d],q=w3p(F0.c[0]+v[0]*9,F0.c[1]+v[1]*9);if(Math.hypot(p.x-q.x,p.y-q.y)<92){if(d===F0.ok){G.n3fk=k+1;SFX.harvest&&SFX.harvest();toast('🛢️ とうだいの しるしだ！ もっと さきへ（'+(k+1)+'/3）');G.goalHtml='';if(k===2){n3Tako();}}else{toast('🌫️ この しるしは、とうだいの たるじゃ ない……。もどって よく みよう');p.x=c0.x;p.y=c0.y;G.cam.x=p.x-G.vw/2;G.cam.y=p.y-G.vh/2;noise(.4,.1,700);}return;}}
    if(Math.hypot(p.x-c0.x,p.y-c0.y)>TS*13.5){const a=Math.atan2(c0.y-p.y,c0.x-p.x);if(!G.n3nav||performance.now()-G.n3nav>5000){G.n3nav=performance.now();toast('🌙 たるの ながれて いる ところへ もどろう');}G.n3hint=a;}else G.n3hint=null;
  }else{G.n3dark=0;G.n3hint=null;}
}
{const u=update;update=function(dt){u(dt);try{n3Tick(dt);}catch(e){if(!G._n3t){G._n3t=1;console.warn('n3Tick',e);}}};}

/* ---------- ボタン ---------- */
function n3Action(){if(!S||!S.mq||G.scene!=='out')return null;const f=W3F(),st=mqStep(),p=G.player;if(!/^n3_/.test(st||'')&&!f.n3port)return null;const at=(q,r)=>w3d(w3p(...q),r),N=G.n3b;
  if(N){if(N.k==='kraken'&&N.st==='rope')return {l:'🪢 なわを ひく',f:n3Pull};return null;}
  if(st==='n3_port'&&at(N3.ferry,90))return {l:'💬 ふなのり',f:n3Ferry};
  if(st==='n3_riku'&&at([327,60],96))return {l:'💬 リク',f:n3Riku};
  if(st==='n3_rumor'){const i=n3RN(),q=N3R[i];if(q&&at([q.x,q.y],60))return {l:'💬 だれから きいた？',f:()=>n3Rumor(i)};}
  if(st==='n3_book'&&at([327,60],96))return {l:'📖 ちょうめん',f:n3Ledger};
  if(st==='n3_school'&&at([291,30],84))return {l:'🏫 がっこう',f:n3School};
  if(f.n3ship&&!p.boat){if(at([299,11],86))return {l:'⛵ ふねに のる',f:()=>n3Board([299,5])};if(at([352,11],86))return {l:'⛵ ふねに のる',f:()=>n3Board([352,5])};if(inRect(Math.floor(p.x/TS),Math.floor(p.y/TS),S3PD)&&f.n3marina&&at([292,-13],70))return {l:'⛵ ふねに もどる',f:()=>n3Board([292,-8])};if(inRect(Math.floor(p.x/TS),Math.floor(p.y/TS),S3RF)&&at([362,-17],60)&&st!=='n3_roof')return {l:'⛵ ふねに のる',f:()=>n3Board([362,-11])};}
  if(p.boat){if((st==='n3_marina'||f.n3marina&&st!=='n3_night')&&w3d(w3p(292,-10),190))return {l:st==='n3_marina'?'⚔️ のりこむ':'🏴‍☠️ のりこむ',f:n3PdIn};
    if((st==='n3_tide'||st==='n3_in')&&w3d(w3p(362,-17),260))return st==='n3_in'?{l:'🏰 しろに はいる',f:()=>{p.boat=false;n2Tele(115,-343,'up');}}:{l:'🌊 しおを まつ',f:n3Castle};
    if(st==='n3_night')return {l:'🔦 すすむ',f:()=>toast('🛢️ とうだいの しるしの たるは、どっちに ながれて いる？')};}
  if(n3InC()){for(const q of N3.lev)if(at(q,54))return {l:'⚙️ レバー',f:n3Lever};
    if(!f.n3chest&&at(N3.chest,54))return {l:'🎁 たからばこ',f:()=>{f.n3chest=1;gainGold(1200);addItem('pearl',2);SFX.lvl&&SFX.lvl();banner('🎁 おたから！');toast('✨ 1200G と しんじゅ ×2');w3Go();}};
    if(!f.n3sword&&at([115,-369],80))return {l:'🧜‍♀️ しずく',f:n3Smith};
    if(f.n3sword&&at(N3.up,60))return {l:'🪜 やねへ',f:()=>n2Tele(362,-18,'up')};
    if(at([115,-342],46))return {l:'🚪 そとへ',f:()=>n2Tele(352,14,'down')};}
  if(st==='n3_roof'&&at([362,-21],96))return {l:'💬 クロネコ',f:n3Roof};
  if(st==='n3_light'&&at([327,60],96))return {l:'🔦 ひを ともす',f:n3Light};
  if(st==='n3_eve'&&at(N3.eve,84))return {l:'🍱 となりに すわる',f:n3Eve};
  if(st==='n3_site')for(let i=0;i<3;i++)if(at([N3MS[i].x,N3MS[i].y+1],70))return {l:'🪧 ここを みる',f:()=>n3MkAsk(i)};
  if(f.n3site&&st==='n3_shop'&&w3d(n3MkP(),120))return {l:'🏪 みせばん',f:n3Shop};
  if(st==='n3_fin'&&at([14,-55],84))return {l:'💬 リク',f:n3End};
  return null;}
{const a=c2Action;c2Action=function(){const q=n3Action();return q||a();};
 const fa=findAction;findAction=function(){const N=G.n3b;return N?(N.k==='kraken'&&N.st==='rope'?n3Action():{l:'こうげき',f:()=>{const m=nearestMob(74);if(m)faceTo(m.x,m.y);swing();}}):fa();};}

/* ---------- え を かく ---------- */
{const d=drawBoat;drawBoat=function(c,x,y,p){const im=p===G.player&&S&&S.ch3&&W3F().n3ship?w3Im('ship'):null;if(!im)return d(c,x,y,p);const W=im.naturalWidth/3,H=im.naturalHeight,b=Math.sin(G.t*2.2)*2,hd=p.dir||'left',i=hd==='down'?1:hd==='up'?2:0,w=150,h=w*H/W;c.save();c.fillStyle='rgba(0,40,80,.22)';c.beginPath();c.ellipse(x,y+8,w*.36,w*.12,0,0,7);c.fill();if(p.moving){c.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<5;k++){const a=G.t*6+k*1.3;c.beginPath();c.arc(x-(hd==='left'?-1:hd==='right'?1:0)*w*.36+Math.sin(a)*9,y+10+(hd==='up'?14:0)+Math.cos(a)*4,3+k%3,0,7);c.fill();}}c.translate(x,y+b);if(hd==='right')c.scale(-1,1);c.rotate(Math.sin(G.t*2)*.03);c.drawImage(im,i*W,0,W,H,-w/2,-h+26,w,h);c.restore();};}
function n3Layer(c,L){if(!S||!S.mq||G.scene!=='out')return;const p=G.player,f=W3F(),st=mqStep(),T0=G.t||0;const vis=q=>Math.abs(q.x-p.x)<G.vw*.75+220&&Math.abs(q.y-p.y)<G.vh*.75+420,add=(q,fn,dy)=>{if(vis(q))L.push({y:q.y+(dy||0),f:fn});};
  if(n3Sea()||p.x/TS>270&&p.y/TS>-60&&p.y/TS<90){
    for(const b of N3B){const q=w3p(b.x,b.y);add(q,()=>{w3Prop(c,b.p,q.x,q.y,b.w);});}
    if(f.n3lit){const q=w3p(325,61),im=w3Im('p_s_light'),h=im?128*im.naturalHeight/im.naturalWidth:300;L.push({y:q.y+5000,f:()=>{const a=T0*.7,x=q.x,y=q.y-h*.8;for(const s of [0,Math.PI]){const g=c.createRadialGradient(x,y,10,x,y,620);g.addColorStop(0,'rgba(255,240,170,.5)');g.addColorStop(1,'rgba(255,240,170,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.arc(x,y,620,a+s-.13,a+s+.13);c.closePath();c.fill();}}});}
    // かいぞくせん
    {const q=w3p(S3PD.x,S3PD.y);if(vis(w3p(292,-17)))L.push({y:-1e9,f:()=>{const x=S3PD.x*TS,y=S3PD.y*TS,w=S3PD.w*TS,h=S3PD.h*TS;c.fillStyle='#6a3e1e';c.strokeStyle='#3a2010';c.lineWidth=5;c.beginPath();c.moveTo(x-10,y-14);c.lineTo(x+w+10,y-14);c.quadraticCurveTo(x+w+120,y+h/2,x+w+10,y+h+12);c.lineTo(x-10,y+h+12);c.quadraticCurveTo(x-46,y+h/2,x-10,y-14);c.closePath();c.fill();c.stroke();if(w3TxR(c,'g_deckA',x,y,w,h))return;c.fillStyle='#b8834a';c.fillRect(x,y,w,h);c.strokeStyle='rgba(90,52,20,.55)';c.lineWidth=2;for(let k=1;k<S3PD.h*1.5;k++){c.beginPath();c.moveTo(x,y+k*21);c.lineTo(x+w,y+k*21);c.stroke();}}});}
    for(const [k,x,y,w] of [['s_mast',288,-20,120],['s_mast',297,-20,120],['s_powder',285,-13,40],['s_powder',300,-14,40],['s_crate',300,-20,58]]){const q=w3p(x,y);add(q,()=>w3Prop(c,k,q.x,q.y,w));}
    // きんの やね
    {if(vis(w3p(362,-21)))L.push({y:-1e9,f:()=>{for(let y=S3RF.y;y<S3RF.y+S3RF.h;y++)for(let x=S3RF.x;x<S3RF.x+S3RF.w;x++){if(tiles[idx(x,y)]!==T.STONE)continue;if(w3TxT(c,'g_goldroof',x,y))continue;c.fillStyle=(x+y)&1?'#e8b83a':'#d8a42a';c.fillRect(x*TS,y*TS,TS,TS);c.strokeStyle='rgba(120,80,10,.45)';c.lineWidth=2;c.beginPath();c.arc(x*TS+16,y*TS+6,14,.2,2.94);c.stroke();}}});const q=w3p(362,-24);add(q,()=>w3Prop(c,'s_roof',q.x,q.y,210));}
    // うわさの かげ
    if(/^n3_(riku|rumor)$/.test(st))for(const [x,y,t] of [[301,34,'むこうが けした…'],[355,34,'みたって…']]){const q=w3p(x,y);add(q,()=>w3HisoDraw(c,q.x,q.y,22+n3RN()*2,t));}
    if(st==='n3_roof'){const q=w3p(364,-23);add(q,()=>w3HisoDraw(c,q.x,q.y,40,'はじめから なかまだった…'));}
    if(st==='n3_eve'){const q=w3p(335,37);add(q,()=>w3HisoDraw(c,q.x,q.y,34,''));}
    // たる（おおさんばし・よるの うみ）
    for(const d of G.n3dr||[])add(d,()=>w3Prop(c,'s_brl',d.x,d.y,40));
    if(st==='n3_night'&&p.boat){const k=Math.min(2,G.n3fk|0),F0=N3FK[k];for(const d of N3DR[k]){const v=N3DV[d];for(const r of [4.2,6.6,9]){const q=w3p(F0.c[0]+v[0]*r,F0.c[1]+v[1]*r);q.y+=Math.sin(T0*2+r)*3;add(q,()=>{c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(q.x,q.y,26,8,0,0,7);c.fill();w3Prop(c,n3Mark(k,d),q.x,q.y+2,46);});}}}
    const N=G.n3b,kb=n3Mob('w3kraken');if(N&&kb&&(N.st==='rope'||(N.ph===2&&N.st==='stun')))L.push({y:kb.y+2,f:()=>{c.strokeStyle='#5a3a1a';c.lineWidth=7;for(const sx of [S3PIER.x,S3PIER.x+S3PIER.w]){c.beginPath();c.moveTo(sx*TS,(S3PIER.y+2)*TS);c.quadraticCurveTo((sx*TS+kb.x)/2,kb.y+50-N.rope*6,kb.x+(sx*TS<kb.x?-60:60),kb.y-50);c.stroke();c.strokeStyle='#d8b070';c.lineWidth=4;c.stroke();c.strokeStyle='#5a3a1a';c.lineWidth=7;}}});
    if(f.n3kraken){const q=w3p(325,26);add(q,()=>{const B=BOSSIMG.w3kraken;if(!B)return;const m=B.s['xw3kraken7'];if(!m)return;const w=210,h=w*320/360;c.drawImage(B.img,m[0],m[1],m[2],m[3],q.x-w/2,q.y-h+Math.sin(T0*1.6)*5,w,h);});}
    if(G.n3dark)L.push({y:p.y+6000,f:()=>{const x=p.x,y=p.y-20,g=c.createRadialGradient(x,y,120,x,y,360);g.addColorStop(0,'rgba(8,14,44,.12)');g.addColorStop(1,'rgba(8,14,44,.86)');c.fillStyle=g;c.fillRect(x-1500,y-1200,3000,2400);if(G.n3hint!=null){c.save();c.translate(x+Math.cos(G.n3hint)*96,y+Math.sin(G.n3hint)*96);c.rotate(G.n3hint);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(18,0);c.lineTo(-10,-13);c.lineTo(-10,13);c.closePath();c.fill();c.restore();}}});
  }
  if(n3InC()){const w=f.n3w?1:0;
    L.push({y:-1e9,f:()=>{for(let y=S3IN.y;y<S3IN.y+S3IN.h;y++)for(let x=S3IN.x;x<S3IN.x+S3IN.w;x++){if(objs[idx(x,y)]||tiles[idx(x,y)]!==T.CAVE)continue;if(Math.abs(x*TS-p.x)>G.vw*.7||Math.abs(y*TS-p.y)>G.vh*.8)continue;if(w3Tx('g_gold'))continue;c.fillStyle=(x+y)&1?'rgba(216,170,60,.55)':'rgba(190,142,40,.55)';c.fillRect(x*TS,y*TS,TS,TS);c.strokeStyle='rgba(90,60,10,.35)';c.lineWidth=1.5;c.strokeRect(x*TS+1,y*TS+1,TS-2,TS-2);}
      for(const q of N3FL){const wet=q.o!==w,X=q.x*TS,Y=q.y*TS,Wd=q.w*TS,H=q.h*TS;c.fillStyle=q.o?'rgba(70,130,255,.35)':'rgba(255,210,60,.35)';c.fillRect(X,Y,Wd,H);if(wet){c.fillStyle='rgba(40,140,210,.86)';c.fillRect(X,Y,Wd,H);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=2;for(let k=0;k<q.h*2;k++){const yy=Y+k*16+((T0*22)%16);if(yy>Y+H-3)continue;c.beginPath();c.moveTo(X+6,yy);c.quadraticCurveTo(X+Wd/2,yy-6,X+Wd-6,yy);c.stroke();}}}}});
    for(const [i,q0] of N3.lev.entries()){const q=w3p(...q0);add(q,()=>{w3Prop(c,'s_lever',q.x,q.y,52);w3Lbl(c,q.x,q.y+15,w?'🔵 あお':'🟡 きいろ','#fff4c8',12);});}
    for(const [x,y] of [[104,-372],[126,-372],[109,-372],[121,-372],[111,-345],[119,-345]]){const q=w3p(x,y);add(q,()=>w3Prop(c,'s_pillar',q.x,q.y,50));}
    for(const q0 of N3FL){const q=w3p(q0.x+.5,q0.y+q0.h);add(q,()=>w3Lbl(c,q.x,q.y+4,q0.o?'🔵':'🟡','#fff',16),900);}
    {const q=w3p(118,-370);add(q,()=>w3Prop(c,'s_forge',q.x,q.y,96));}
    if(!f.n3chest){const q=w3p(...N3.chest);add(q,()=>{c.font='34px sans-serif';c.textAlign='center';c.fillText('🎁',q.x,q.y);});}
    if(f.n3sword){const q=w3p(...N3.up);add(q,()=>{c.font='30px sans-serif';c.textAlign='center';c.fillText('🪜',q.x,q.y);});}}
  // むらの いちばと みなと
  if(p.y/TS<-20&&p.y/TS>-90&&p.x/TS<60){
    if(st==='n3_site')N3MS.forEach(s0=>{const q=w3p(s0.x,s0.y);add(q,()=>{w3Prop(c,'sign',q.x,q.y,58);w3Lbl(c,q.x,q.y+16,s0.n,'#ffe28a',12);});});
    if(f.n3site){const b=n3MkP();add(b,()=>{w3Prop(c,'s_stallR',b.x-62,b.y,122);w3Prop(c,'s_stallB',b.x+62,b.y,122);w3Lbl(c,b.x,b.y-128,'🏪 まぜこぜ いちば','#ffe28a',12);});
      const q=w3p(24,-57);add(q,()=>{const im=w3Im('ship');if(im){const W=im.naturalWidth/3,h=150*im.naturalHeight/W;c.drawImage(im,0,0,W,im.naturalHeight,q.x-75,q.y-h+24+Math.sin(T0*2)*2,150,h);}});const r=w3p(17,-56);add(r,()=>w3Prop(c,'s_crate',r.x,r.y,56));}}
}
{const cl=c2CastleL;c2CastleL=function(c,L){try{n3Layer(c,L);}catch(e){if(!G._n3d){G._n3d=1;console.warn('n3Layer',e);}}cl(c,L);};}
{const s=isSolid;isSolid=function(tx,ty){if(S&&S.ch3&&S.mq){const f=S.mq.f||{};
    if(tx>270&&ty>-60&&ty<90){for(const b of N3B)if(tx>=b.x-b.s[0]&&tx<=b.x+b.s[0]&&ty>=b.y-b.s[1]&&ty<=b.y)return true;if(ty<-22&&ty>-26&&tx>358&&tx<366)return true;}
    if(ty<-338&&tx>=100&&tx<132){const w=f.n3w?1:0;for(const q of N3FL)if(q.o!==w&&inRect(tx,ty,q))return true;if(ty===-370&&tx>=117&&tx<=119)return true;}
    if(f.n3site&&ty>-64&&ty<-38){const q=N3MS[f.n3site-1];if(ty===q.y&&Math.abs(tx-q.x)<=3)return true;}}
  return s(tx,ty);};}
Object.assign(window.__w3,{isSolid:(x,y)=>isSolid(x,y),findAction:()=>findAction(),N3,N3R,N3MS,N3FK,N3DV,S3PIER,n3b:()=>G.n3b,n3Legs,n3MkP,n3Quiz});
