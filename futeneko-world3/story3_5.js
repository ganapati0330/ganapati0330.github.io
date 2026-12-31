'use strict';
/* =====================================================================
   だい3しょう だい5わ「もんを あける よる」
   story3_4.js の あとに 読みこむ。もんの とりで・三人の しょうぐん・
   自分の くにで たすける・もんの へいの ほんとうの こと。
   ===================================================================== */
const W3_5=1;
const n5Do=k=>!!W3F()['n5'+k];

/* ---------- 地図（北東の うみの うえの べつの ばしょ） ---------- */
const S5F={x:312,y:-280,w:62,h:56},S5I={x:308,y:-186,w:50,h:62},S5D={x:330,y:-112,w:22,h:10};
const N5={gate:[343,-250],gx:[340,346],def:[343,-256],inn:[343,-244],temp:[337,-245],iin:[333,-131],iw:[[333,-139],[333,-148],[333,-157]],iboss:[333,-170],deck:[341,-105],dboss:[341,-109],chase:[345,0],vgate:[-22,-43],bell:[18,-55]};
{const _g=genMap;genMap=function(){_g();
  const R=mulberry32(50550),set=(x,y,t,o,d)=>{if(!inMap(x,y))return;const i=idx(x,y);tiles[i]=t;objs[i]=o||0;deco[i]=d||0;},rc=(q,f)=>{for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)f(x,y);};
  rc(S5F,(x,y)=>{const inN=x>=326&&x<=360&&y>=-267&&y<=-252,inS=x>=328&&x<=358&&y>=-249&&y<=-236,wall=y===-251||y===-250;set(x,y,T.GRASS,inN||inS||wall&&x>=322&&x<=364?0:(R()<.62?O.TREE:O.BUSH),(inN||inS)&&R()<.16?1:0);});
  rc({x:342,y:-268,w:3,h:32},(x,y)=>set(x,y,T.PATH));rc({x:334,y:-247,w:19,h:4},(x,y)=>set(x,y,T.STONE));
  rc(S5I,(x,y)=>{const way=Math.abs(x-333)<=4&&y>=-160&&y<=-129,ar=((x-333)/13)**2+((y+169)/8.6)**2<=1;set(x,y,T.SNOW,way||ar?0:(R()<.6?O.TREE:O.BIG),(way||ar)&&R()<.1?2:0);});
  rc(S5D,(x,y)=>set(x,y,T.BRIDGE));
};}
AREAS.unshift({x:S5F.x,y:S5F.y,w:S5F.w,h:S5F.h,name:'もんの とりで'},{x:S5I.x,y:S5I.y,w:S5I.w,h:S5I.h,name:'こおりの とりで'},{x:S5D.x,y:S5D.y,w:S5D.w,h:S5D.h,name:'うみの おおぶね'});
const n5R=(x,y)=>inRect(x,y,S5F)||inRect(x,y,S5I)||inRect(x,y,S5D),n5In=r=>n4Pin(r);
{const z=zoneAt;zoneAt=function(x,y){return n5R(x,y)?null:z(x,y);};const n=noWild;noWild=function(x,y){return n5R(x,y)||x>-62&&x<32&&y>-78&&y<-26&&/^n5_(start|help|bolt|table)$/.test(mqStep()||'')||n(x,y);};const a=areaLv;areaLv=function(x,y){return n5R(x,y)?28:a(x,y);};
 const s=seaSpawn;seaSpawn=function(dt){if(G.player&&S&&S.ch3&&(n5In(S5F)||n5In(S5I)||n5In(S5D)))return;return s(dt);};}
WARPP.w3fort=[343,-241,'もんの とりで'];

/* ---------- へいたいと しょうぐん ---------- */
const n5MB=(n,o)=>Object.assign({n,base:'goblin',sc:1.6,pal:{skin:'#e8b890'},hp:400,atk:36,def:10,exp:60,g:[0,0],spd:74,aggro:900,drop:[['herb',.5]],r:15,boss:1,skills:['dash'],lv:27},o);
const N5T={w3kita:['こおりの へいたい','boss_kita',.4],w3umi:['うみの へいたい','boss_umi',.4],w3tetu:['てつの へいたい','boss_hei',.4]};
for(const [k,[n,f,sz]] of Object.entries(N5T)){MOB[k]=n5MB(n);MOB[k+'C']=n5MB(n.replace('へいたい','たいちょう'),{r:21,spd:84,exp:200,lv:28});w3BossSheet(k,f,260,260,sz);w3BossSheet(k+'C',f,260,260,sz*1.5);}
MOB.w3fubu=n5MB('しょうぐん フブキ',{r:26,spd:78,exp:2400,g:[700,900],lv:28});MOB.w3tobi=n5MB('たいしょう トビウオ',{r:24,spd:112,exp:2400,g:[700,900],lv:28});MOB.w3boru=n5MB('しょうぐん ボルト',{r:26,spd:70,exp:2600,g:[800,1000],lv:29});
w3BossSheet('w3fubu','boss_fubu',320,300,.52);w3BossSheet('w3tobi','boss_tobi',320,300,.5);w3BossSheet('w3boru','boss_boru',320,300,.52);
const n5SRE=/^w3(kita|umi|tetu)C?$/,n5GRE=/^w3(fubu|tobi|boru)$/,n5RE=/^w3(kita|umi|tetu|fubu|tobi|boru)C?$/,n5Sol=()=>G.monsters.filter(m=>n5SRE.test(m.type)&&m.hp>0),n5Gen=()=>G.monsters.find(m=>n5GRE.test(m.type)&&m.hp>0);
function n5Purge(){G.monsters=G.monsters.filter(m=>!n5RE.test(m.type));}
function n5Sp(t,x,y,h,dm){const m=n3Up(t,x,y,h,dm);if(m)m.at={st:'walk',t:rnd(.8,2.2),n:0};return m;}
const N5W=[{t:'w3kita',n:'こおりの くにの ぐん',c:'#9fe0ff'},{t:'w3umi',n:'うみの れんごうの ぐん',c:'#7ab0ff'},{t:'w3tetu',n:'きかいの ていこくの ぐん',c:'#ff9a7a'}];
function n5Wave(){const N=G.n5b,w=N5W[N.w];if(!w)return;for(let i=0;i<5;i++)n5Sp(w.t,333+i*5,-265+(i%2)*2,3,.5);n5Sp(w.t+'C',343,-266,11,.7);N.go=1;SFX.boss&&SFX.boss();banner('⚔️ '+w.n);S.mp=Math.min(maxMp(),S.mp+Math.round(maxMp()*.4));}
function n5DefGo(){if(G.n5b)return;G.n5b={k:'def',w:0,sup:4};n5Wave();}
function n5IceSol(i){const y=[-144,-153][i];if(y==null)return;for(const x of [331,335])n5Sp('w3kita',x,y,3,.5);}
function n5GenGo(k){if(n5Gen())return;const [x,y]=k==='w3fubu'?N5.iboss:k==='w3tobi'?N5.dboss:[336,-298.4];const m=n5Sp(k,x,y,k==='w3boru'?46:58,.7);if(!m)return;m.at.t=1.6;G.n5b={k,ph:0};G.shake=.4;SFX.boss&&SFX.boss();banner('⚔️ '+MOB[k].n);}
function n5Flee(m){(G.n5fl=G.n5fl||[]).push({k:m.type,x:m.x,y:m.y,t:0,d:m.dir||-1,up:n5In(S5F)});}
{const d0=dealDamage;dealDamage=function(m,dmg,ang,kb,o){if(!n5RE.test(m.type))return d0(m,dmg,ang,kb,o);const N=G.n5b;if(!N||N.end||N.kneel&&m.type==='w3boru'){if(N&&N.kneel&&m.type==='w3boru'){const now=performance.now();if(!m.bt||now-m.bt>1100){m.bt=now;floatText(m.x,m.y-96,'「まだだ！ まだ まけて おらん！」','#ffe28a',14);}}return;}
   if(m.at&&m.at.st==='air'){floatText(m.x,m.y-150,'そらの うえだ！','#bfe8ff',13);return;}return d0(m,dmg,ang,n5GRE.test(m.type)?0:kb,o);};
 const h=applyHit;applyHit=function(m,dmg,ang,kb,...a){if(!n5RE.test(m.type))return h(m,dmg,ang,kb,...a);const N=G.n5b;if(!N||N.end||m.hp<=0||N.kneel||m.at&&m.at.st==='air')return;
   if(m.hp-dmg<=0){if(n5GRE.test(m.type)){m.hp=1;n5GenEnd(m);return;}m.hp=0;G.monsters=G.monsters.filter(o=>o!==m);n5Flee(m);SFX.crit&&SFX.crit();gainExp(Math.round(needExp(S.lv|0)*(/C$/.test(m.type)?.06:.012)));floatText(m.x,m.y-60,/tetu/.test(m.type)?'ていし しました':['「まいった！」','「めいれいだったんだ……」','「ほんとは、かえりたかった……」','「あれ？ まおうぐんは、どこ？」'][Math.floor(Math.random()*4)],'#fff',14);return;}
   h(m,dmg,ang,n5GRE.test(m.type)?0:kb,...a);
   if(m.type==='w3boru'&&N.ph<2&&m.hp<=m.maxHp*[.66,.33][N.ph]){N.ph++;m.at={st:'call',t:1.2,n:0};floatText(m.x,m.y-110,'「へいを だせ！ けいさんどおり！」','#ffe28a',15);n5Sp('w3tetu',m.x/TS-4,-298.6,3,.5);n5Sp('w3tetu',m.x/TS+4,-297.6,3,.5);}};}
/* うごき */
function n5SolAI(m,dt){const p=G.player,d=MOB[m.type],A=m.at,C=/C$/.test(m.type);A.t-=dt;const dx=p.x-m.x,dy=p.y-m.y,L=Math.hypot(dx,dy)||1;
  if(A.st==='walk'){m.dir=dx>0?1:-1;m.w3f=[1,0,2,0][Math.floor(G.t*7+m.home.x)%4];const a=Math.atan2(dy,dx)+(L>90?Math.sin(m.home.x+G.t*.6)*.6:0);if(L>(C?56:40))moveEnt(m,Math.cos(a)*d.spd*dt,Math.sin(a)*d.spd*dt,9);if(A.t<=0&&L<(C?110:74)){A.st='prep';A.t=C?.85:.8;A.tx=p.x;A.ty=p.y;addWarn({x:p.x,y:p.y-4,r:C?42:27,t:A.t,max:A.t,dmg:d.atk,col:'255,90,42'});}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='hit';A.t=.4;}}else{m.w3f=4;if(A.t<=0){A.st='walk';A.t=rnd(1.4,2.8);}}}
function n5GenAI(m,dt){const N=G.n5b,p=G.player,d=MOB[m.type],A=m.at,k=m.type;if(N.kneel){m.w3f=6;return;}A.t-=dt;const dx=p.x-m.x,dy=p.y-m.y,L=Math.hypot(dx,dy)||1,W=(x,y,r,t,q)=>addWarn({x,y,r,t,max:t,dmg:d.atk*(q||1),col:'255,80,40'});
  if(A.st==='walk'){m.dir=dx>0?1:-1;m.w3f=[1,0,2,0][Math.floor(G.t*6)%4];if(L>54)moveEnt(m,dx/L*d.spd*dt,dy/L*d.spd*dt,12);
    if(A.t<=0&&L<330){A.n++;const s=A.n%3===0;A.tx=p.x;A.ty=p.y;
      if(!s){A.st='prep';A.t=k==='w3tobi'?.75:.9;W(p.x,p.y-4,k==='w3tobi'?38:48,A.t);}
      else if(k==='w3fubu'){A.st='prep';A.t=.95;const a=Math.atan2(dy,dx);for(let i=1;i<=5;i++)W(m.x+Math.cos(a)*i*56,m.y+Math.sin(a)*i*46,30,.75+i*.12,.7);floatText(m.x,m.y-110,'「ふぶきぎり！」','#bfe8ff',15);}
      else if(k==='w3tobi'){A.st='up';A.t=.35;floatText(m.x,m.y-110,'「そらとぶ さかなだ！」','#bfe8ff',15);}
      else{A.st='call';A.t=1.1;for(let i=0;i<4;i++)W(p.x+(i?rnd(-150,150):0),clamp(p.y+(i?rnd(-46,46):0),S4T.y*TS+14,(S4T.y+S4T.h)*TS-8),34,1.05+i*.16,.65);floatText(m.x,m.y-110,'「たいほう、うてえ！」','#ffd0a0',15);}}}
  else if(A.st==='prep'){m.w3f=3;if(A.t<=0){A.st='hit';A.t=.55;if(k==='w3tobi'){const s=Math.max(0,L-40);moveEnt(m,(A.tx-m.x)/L*Math.min(s,70),(A.ty-m.y)/L*Math.min(s,70),12);}G.shake=.2;noise(.2,.15,500);}}
  else if(A.st==='up'){m.w3f=5;if(A.t<=0){A.st='air';A.t=1.15;A.x0=m.x;A.y0=m.y;A.tx=p.x;A.ty=p.y;W(p.x,p.y-4,60,1.15,1.1);}}
  else if(A.st==='air'){m.w3f=5;const u=clamp(1-A.t/1.15,0,1);m.x=A.x0+(A.tx-A.x0)*u;m.y=A.y0+(A.ty-A.y0)*u;m.n5z=Math.sin(u*Math.PI)*120;if(A.t<=0){m.n5z=0;A.st='hit';A.t=1.1;G.shake=.35;}}
  else if(A.st==='call'){m.w3f=5;if(A.t<=0){A.st='walk';A.t=rnd(1.2,1.9);}}
  else{m.w3f=4;if(A.t<=0){A.st='walk';A.t=rnd(1.1,1.9);}}}
{const _u=updateBoss;updateBoss=function(m,dt){if(!n5RE.test(m.type))return _u(m,dt);const N=G.n5b;if(!m.at)m.at={st:'walk',t:1,n:0};if(!N||G.dead||N.end||G.c2pg){m.w3f=n5GRE.test(m.type)&&N&&N.end?6:0;return;}n5GRE.test(m.type)?n5GenAI(m,dt):n5SolAI(m,dt);};
 const k=musSpecial;musSpecial=function(){if(G.n5b&&!G.n5b.end&&!G.n5b.kneel)return 'res';return k();};
 const t=n3KuT;n3KuT=function(){const N=G.n5b;if(!N)return t();return [...n5Sol(),n5Gen()].filter(m=>m&&!(m.at&&m.at.st==='air')).sort((a,b)=>Math.hypot(a.x-KU.x,a.y-KU.y)-Math.hypot(b.x-KU.x,b.y-KU.y))[0]||null;};
 const a=w3KuAt;w3KuAt=function(){const st=mqStep(),f=W3F();if(!/^n5_/.test(st||''))return a();const s=n4SP();
   if(st==='n5_start')return {x:s.x+100,y:s.y+44};if(st==='n5_def')return n5In(S5F)&&G.n5b?'fight':w3p(346,-246);if(st==='n5_ice')return n5In(S5I)?'fight':w3p(346,-246);if(st==='n5_ship')return n5In(S5D)?'fight':G.player.boat?null:w3p(346,-246);
   if(/^n5_(train|gate)$/.test(st))return null;if(st==='n5_help'){const q=w3TablePos();return {x:q.x+150,y:q.y+50};}if(st==='n5_bolt')return {x:s.x-120,y:s.y+48};if(st==='n5_table'){const q=w3TablePos();return {x:q.x+34,y:q.y+30};}if(st==='n5_dawn')return w3p(345,-247);return a();};}

/* ---------- もんだい ---------- */
const N5S=[[262,96],[36,64],[118,24],[208,36]];
const n5Star=()=>{const D=[[30,150],[58,138],[84,144],[106,136],[112,158],[148,156],[158,136]];const s=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||'#fff'}"/>`;
  return `<svg viewBox="0 0 320 170" style="display:block;margin:6px auto;width:min(100%,460px);background:#142048;border-radius:12px"><path d="M${D.slice(0,4).map(q=>q.join(' ')).join('L')}L${D[4].join(' ')}L${D[5].join(' ')}L${D[6].join(' ')}L${D[3].join(' ')}" fill="none" stroke="#6a8ad0" stroke-width="1.5"/>${D.map(q=>s(q[0],q[1],3.6)).join('')}<circle cx="148" cy="156" r="8" fill="none" stroke="#ffd23f" stroke-width="2"/><circle cx="158" cy="136" r="8" fill="none" stroke="#ffd23f" stroke-width="2"/>${N5S.map((q,i)=>`<g data-n5a="${i}" style="cursor:pointer"><circle cx="${q[0]}" cy="${q[1]}" r="20" fill="rgba(255,255,255,.06)"/>${s(q[0],q[1],5)}<text x="${q[0]}" y="${q[1]-12}" font-size="12" text-anchor="middle" fill="#ffe28a">${'あいうえ'[i]}</text></g>`).join('')}</svg>`;};
/* きいろの 2つの ほし (148,156)→(158,136) を 5ばい のばすと、だいたい (208,36) */
const N5Q={star:{t:'⭐ きたは どっち？',ok:'3',ng:'🤔 おしい！ きいろい まるの 2つの ほしを、したから うえへ まっすぐ のばして みよう',h:()=>'<div class="msg" style="line-height:1.6;display:block">ふぶきで、まわりが みえない。きたの がっこうで ならった とおり、<b>ほっきょくせい</b>を さがそう。<br>ひしゃくの さきの <b>きいろい まるの 2つの ほし</b>を、うえへ まっすぐ のばした ほし。どれ？<br><small>👆 ほしを タップしてね</small></div>'+n5Star()},
 gear:{t:'🚂 クロネコに つたえよう',ok:'みぎまわり ↻',a:['みぎまわり ↻','ひだりまわり ↺'],ng:'🤔 おしい！ となりへ いくたびに、むきが ひっくりかえるよ',h:()=>'<div class="msg" style="line-height:1.6;display:block">うしろの くるまから、クロネコの こえが する。<br>「おい！ ブレーキの はぐるまを <b>みぎまわり</b>に するんだと！ <b>3つ</b> つながってる。ハンドルは、どっちだ！？」</div>'+n4Chain(3,0).replace('🚪 とびら','🛑 ブレーキ')},
 blank:{t:'🧣 もうふの かず',ok:'4',a:['3','4','5'],ng:'🤔 12 から 8 を ひくと？ えの すきまを かぞえて みよう',h:()=>'<div class="msg" style="line-height:1.6;display:block">コユキ「さむがって いる へいたいさんは <b>12にん</b>。ここに ある もうふは <b>8まい</b>。<br>ひつじさんたちに、あと <b>なんまい</b> おねがいする？」</div><svg viewBox="0 0 320 96" style="display:block;margin:6px auto;width:min(100%,460px);background:#eef6e6;border-radius:12px">'+[...Array(12)].map((_,i)=>{const x=30+(i%6)*52,y=30+Math.floor(i/6)*44;return `<text x="${x}" y="${y}" font-size="22" text-anchor="middle">🧍</text>${i<8?`<text x="${x+17}" y="${y+2}" font-size="17" text-anchor="middle">🧣</text>`:`<circle cx="${x+17}" cy="${y-5}" r="8" fill="none" stroke="#b0401a" stroke-width="2" stroke-dasharray="3 3"/>`}`;}).join('')+'</svg>'}};
function n5Ask(k,done){G.n5q={k,ng:0,done};openPanel(N5Q[k].t,()=>{const K=G.n5q;if(!K)return '';const q=N5Q[K.k];return q.h()+(q.a?`<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px">${q.a.map(w=>`<button class="big" data-n5a="${w}">${w}</button>`).join('')}</div>`:'')+`<div style="text-align:center;min-height:1.6em;margin-top:6px">${K.ng?q.ng:''}</div>`;},()=>{G.n5q=null;});}
document.addEventListener('click',ev=>{const K=G.n5q,b=ev.target&&ev.target.closest&&ev.target.closest('[data-n5a]');if(!K||!b)return;if(b.dataset.n5a===N5Q[K.k].ok){G.n5q=null;SFX.harvest&&SFX.harvest();closePanel();K.done();}else{K.ng++;SFX.bad&&SFX.bad();refreshPanel();}});

/* ---------- 会話・できごと ---------- */
const n5Pg=(L,cb)=>c2Pages(L,cb),n5Heal=()=>{S.hp=maxHp();S.mp=maxMp();},n5T=(x,y,d)=>{G.player.boat=false;n2Tele(x,y,d);setTimeout(w3Go,700);};
function n5Start(){const f=W3F();n5Pg([
  {t:'🌊 あれる しま',ic:w3Face('king'),pic:'w3:w_king',h:'よっつの くにの おうさまたちは、<b>よつかど島</b>で はなしあって いた。<br><br>ところが、はるの <b>おおしお</b>で うみが あれて、<b>3にちの あいだ、ふねも しらせも とどかない</b>。<br><br>その あいだに、ひとつの まちがいが、うごきだした。'},
  {t:'① みはりの しらせ',ic:w3Face('bolt'),pic:'w3:w_wire',h:'みはり「<b>まおうぐんが、こっちへ くる！</b>」<br><br>へいし「しょうぐん、ちかくで たしかめませんか？」<br>ボルトは、<b>たしかめずに</b>、きたと うみへ しらせを おくった。<br>「わしの けいさんは、いつも ただしい！」'},
  {t:'② きたと うみ',ic:w3Face('fubuki'),pic:'w3:w_kitaumi',h:'きたの フブキ「とうとう、しかえしか。<b>あの きしゃに、へいを のせる つもりだ。</b>えきを おさえろ！」<br>（だれかに そうだん すれば、とまれたのに）<br><br>うみの トビウオ「きたの ぐんまで うごいた！ <b>みなとを とめろ！</b>」<br>（じぶんでは、みに いかなかった）'},
  {t:'③ いまさら……',ic:w3Face('bolt'),pic:'w3:w_trees',h:'よくあさ、ボルトは きづいた。<b>きの かげだった。</b><br><br>ぶか「しょうぐん！ きたも うみも、われらの れっしゃを まって います！ しゅっぱつを とめますか？」<br>ボルトの ひたいを、あせが ながれた。<br>「……<b>いまさら、まちがえたとは いえん。……だせ</b>」'},
  {t:'👀 だれか、みた？',ic:'🗺️',h:(()=>{const F=(s,t,u)=>`<div style="display:flex;align-items:center;gap:10px;margin:5px 0"><span style="flex:0 0 46px;text-align:center;font-size:30px">${s}</span><div style="line-height:1.5"><b>${t}</b><br>${u}</div></div>`;return F('🌳','みはり','きの かげを、まおうぐんと <b>みまちがえた</b>')+F(w3Face('bolt'),'ボルト（ていこく）','<b>たしかめずに</b> しらせた')+F(w3Face('fubuki'),'フブキ（こおりの くに）','しかえしだと <b>おもいこんだ</b>')+F(w3Face('tobiuo'),'トビウオ（うみの れんごう）','じぶんで <b>みに いかなかった</b>')+'<div style="background:#fff0c8;border-radius:10px;padding:8px;margin-top:8px;text-align:center"><b>ほんものの まおうぐんを みた ひとは、ひとりも いない。</b></div>';})()},
  {t:'🐾 くるぞ！',ic:W3KU,h:'クロネコ「フテ猫！ さんごくの ぐんが、こっちへ くるって！ <b>もんの とりで</b>だ！」<br><br>フテ猫「……なんで」<br>クロネコ「しらねえ！ でも、うしろには <b>みんなの いえ</b>が ある！」<br><br>みんな、<b>じぶんの くにを まもって いる つもり</b>だった。',b:'▶ もんの とりでへ'}],()=>{f.n5start=1;S.wv=S.wv||{};S.wv.w3fort=1;S.wv.w3vil=1;n5Heal();n5T(...N5.def,'up');});}
function n5DefIn(){n5Pg([
  {t:'🏰 もんの とりで',ic:gFace(),pic:'w3:w_fort',h:'グラシア「もんは、わしが まもる」<br>イグニス「おれの ひで、かべを つくるぜ！」<br>テンペスト「かぜは まかせて！」<br>ネクロ「けがは、わたしが なおします」<br><br>むかし まちを せめた してんのうが、<b>いまは、まちの まえに たって いる</b>。'},
  {t:'⚔️ おしかえせ！',ic:W3KU,h:'クロネコ「<b>たおすんじゃ なくて、おしかえす！</b> たいちょうを やっつければ、ひきかえす はずだ！」<br>フテ猫「……うん」<br><br><small>💡 3つの ぐんが、じゅんばんに くる。あかい しるしから はなれて、こうげき！ してんのうも てつだって くれるよ</small>',b:'▶ まもる！'}],n5DefGo);}
function n5DefWin(){const f=W3F();G.n5b=null;G.w3killT=performance.now();gainGold(900);n4Lv(.3);n5Pg([
  {t:'🚩 まだ くる',ic:gFace(),h:'へいたいたちは、もりの むこうへ ひきかえした。でも、とおくに、まだ はたが みえる。<br><br>グラシア「へいを なんど おしかえしても、<b>しょうぐんが「とまれ」と いわねば</b>、また くる」<br><br>クロネコ「じゃあ、<b>しょうぐんの ところへ のりこむ</b>！」'},
  {t:'🌪️ テンペストの かぜ',ic:w3Face('tempest'),h:'テンペスト「ぼくの かぜで、ひとっとびさ！<br>ちかい じゅんに、<b>こおりの とりで</b>の フブキ、<b>おおぶね</b>の トビウオ、<b>そうこうれっしゃ</b>の ボルト！」<br><br>フテ猫「……<b>とめに いく</b>」',b:'▶ こおりの とりでへ'}],()=>{f.n5def=1;n5Heal();n5T(...N5.iin,'up');});}
function n5Melt(i){const f=W3F(),q=w3p(...N5.iw[i]);if(G.n5ml)return;G.n5ml=1;const P=curPet();toast('🐉 '+((P&&P.name)||'ドラゴン')+'の ほのお！');n2Fly(q.x,q.y-40,()=>{G.n5ml=0;f.n5iw=i+1;for(let k=0;k<30;k++)burst(q.x+rnd(-130,130),q.y-rnd(0,90),k%2?'#bfe8ff':'#ff9a2a',2);floatText(q.x,q.y-90,'じゅわーっ！','#fff',18);if(i<2){G.n5b={k:'ice'};n5IceSol(i);}saveGame(true);w3Go();});}
function n5FubuIn(){n5Pg([{t:'❄️ しょうぐん フブキ',ic:w3Face('fubuki'),pic:'w3:w_ice',h:'フブキ「きたな、まおうの こ。<b>しかえしに きたのは、わかって おるぞ！</b>」<br><br>フテ猫「……ちがう。とめに きた」<br>フブキ「ことばは いらん。<b>けんで かたれ！</b>」<br><br><small>💡「ふぶきぎり」は、まっすぐ とんで くる。よこへ よけよう</small>',b:'▶ いっきうち！'}],()=>n5GenGo('w3fubu'));}
function n5GenEnd(m){const f=W3F(),N=G.n5b;if(N.end||N.kneel)return;SFX.crit&&SFX.crit();G.shake=.5;burst(m.x,m.y-40,'#fff',30);
  if(m.type==='w3boru'){N.kneel=1;m.at={st:'walk',t:9,n:0};m.hp=Math.max(1,Math.round(m.maxHp*.02));G.monsters=G.monsters.filter(o=>!n5SRE.test(o.type));G.warns=[];setTimeout(n5Kneel,900);return;}
  N.end=1;const fb=m.type==='w3fubu';setTimeout(()=>{n5Purge();G.n5b=null;G.w3killT=performance.now();n4Lv(.35);gainGold(700);
  n5Pg(fb?[{t:'❄️ フブキの つえ',ic:w3Face('fubuki'),h:'フブキは、つるぎを つえに して、ひざを ついた。<br><br>「……つよいな。だが、しれいは もう だした。<b>わしの へいは、まちの もりまで いって おる</b>」<br><br>その てが、すこし ふるえて いる。<br>フテ猫「……<b>へいたい、さむそうだった</b>」<br>フブキは、こたえなかった。',b:'▶ つぎは おおぶねへ'}]
   :[{t:'🐟 トビウオの ひれ',ic:w3Face('tobiuo'),h:'トビウオ「ま、まいった！ つえーな、おまえ！」<br><br>フテ猫「……まおうぐん、<b>みたの</b>」<br>トビウオ「……みてない。みんなが、いってたから」<br><br>トビウオは、ひれを しょんぼり たらした。<br>「でも、もう おそいぜ。ボルトの <b>そうこうれっしゃ</b>が、へいを いっぱい のせて はしってる」',b:'▶ そうこうれっしゃへ'}],()=>{f[fb?'n5fubu':'n5tobi']=1;n5Heal();if(fb)n5ToShip();else n5ToTrain();});},900);}
function n5ToShip(){n2Tele(312,2,'right');setTimeout(()=>{n3Board([312,2]);G.n5sh=null;w3Go();toast('⛵ おおぶねを おいかけよう！ ちかづいたら なわを なげる');},800);}
function n5TobiIn(){n5Pg([{t:'🐟 おおぶねの うえ',ic:w3Face('tobiuo'),pic:'w3:w_ship',h:'トビウオ「とびうつって きやがった！ おい、みんな、<b>まおうの この わるだくみ、おれが とめてやる！</b>」<br><br>フテ猫「……わるだくみ、してない」<br>トビウオ「でも、みんな いってるぜ！」<br><br><small>💡 トビウオが そらへ とんだら、おおきな しるしから はなれよう。おりて きた ときが チャンス！</small>',b:'▶ しょうぶ！'}],()=>n5GenGo('w3tobi'));}
function n5ToTrain(){n5Pg([{t:'🚂 そうこうれっしゃ',ic:W3KU,h:'ドラゴンの せなかから、ふたりは はしる れっしゃへ とびおりた。<br><br>クロネコ「おれは <b>うしろの くるま</b>で、ブレーキを さがす！ はぐるまなら、おれも ならったからな！」<br>フテ猫「……ひとりで できる？」<br>クロネコ「それ、<b>おれの せりふじゃ ねーだろ</b>」<br><br>ふたりは、うなずいて わかれた。',b:'▶ せんとうの くるまへ'}],()=>{n2Tele(350,-298,'left');setTimeout(w3Go,700);});}
function n5BoruIn(){const f=W3F();const go=()=>n5Pg([{t:'🎖️ しょうぐん ボルト',ic:w3Face('bolt'),h:'キキキキ……。れっしゃが、すこし おそく なった。<br><br>ボルト「だれだ、ブレーキを さわったのは！ ……まおうの こか！<br><b>わしの けいさんは、まちがって おらん！ まちがって おらんのだ！</b>」<br><br>フテ猫「……<b>きの かげ、だったんでしょ</b>」<br>ボルト「だ、だまれえっ！」',b:'▶ たたかう'}],()=>n5GenGo('w3boru'));
  if(f.n5gear)go();else n5Ask('gear',()=>{f.n5gear=1;go();});}
function n5Kneel(){n5Pg([{t:'🔥 もりの けむり',ic:W3FU,pic:'w3:w_bolt',h:'ボルトは、ひざを ついた。それでも、まだ さけぶ。<br>「まだだ！ <b>つぎの れっしゃを だせ！</b>」<br><br>その とき。<br><b>もんの とりでの ほうから、あかい けむりが あがった。</b>まおうぐんを さがして いた へいが、たいまつを おとしたのだ。<br><br>とおくで、こえが する。<br>「<b>もりに、まだ なかまが いる！</b>」',b:'▶ ……'}],()=>{const N=G.n5b;if(N)N.ask=1;w3Go();});}
function n5Fly(){const f=W3F();n5Pg([{t:'🐉 むかえに いく',ic:W3FU,pic:'w3:w_fly',h:'フテ猫は、ボルトに せを むけた。<br><br>ボルト「に、にげるのか！ まだ しょうぶは ついて おらんぞ！」<br><br>フテ猫「……<b>むかえに いく</b>」<br><br>ドラゴンが、よるの そらへ まいあがった。',b:'▶ もんの とりでへ'}],()=>{f.n5fly=1;n5Purge();G.n5b=null;G.n5psh=0;n5Heal();n5T(...N5.inn,'up');});}
function n5Push(){const f=W3F();G.n5psh=(G.n5psh|0)+1;const n=G.n5psh,q=w3p(...N5.gate);G.shake=.18;tone(90+n*12,.25,'sawtooth',.06);noise(.25,.1,200);floatText(G.player.x,G.player.y-74,['ぐっ……','ギギ……','おもい……','グラシア「せーの！」','ギギギ……','すこし うごいた！','もう すこし！','ひらけ！！'][Math.min(7,n-1)],'#ffe28a',16);for(let k=0;k<8;k++)burst(q.x+rnd(-70,70),q.y-rnd(0,20),'#d8b070',2);
  if(n>=8){G.n5psh=0;f.n5open=1;SFX.open&&SFX.open();G.shake=.6;setTimeout(n5Clash,1000);}}
function n5Clash(){const f=W3F();n5Pg([
  {t:'🐾 クロネコの め',ic:W3KU,pic:'w3:w_gate',h:'おくれて ついた クロネコが、みた もの。<br><br>もえる ひ。ふたりの せなか。<br>そして、<b>うちがわから、ひらいて いく もん</b>。<br><br><b>あの よると、おなじだ。</b>'},
  {t:'⚔️ また、いれるのか！',ic:W3KU,pic:'w3:w_clash',h:'クロネコ「<b>また、てきを いれるのか！！</b>」<br><br>ガキン！ けんと けんが ぶつかる。いちど。にど。<br><br>フテ猫「……クロネコ。<b>きいて</b>」<br>クロネコ「うるさい！ その もんは、おれの いえを——」'},
  {t:'🔥 たすけて！',ic:'🔥',pic:'w3:w_help',h:'もんの そとから、こえが した。<br><br><b style="font-size:20px;color:#b0401a">「たすけて！」</b><br><br>フテ猫は、<b>けんを すてて はしりだした</b>。<br><br>クロネコも、みた。すすだらけで、ないて いる、てきの へいたちを。<br>……クロネコは、だまって、<b>となりを はしった</b>。'},
  {t:'❄️ フブキの ことば',ic:w3Face('fubuki'),pic:'w3:w_bow',h:'きたの ゆきぐもが、まちまで ながれて きた。しずかに、ゆきが ふりだす。<br><br>フブキが、ゆきまみれで かけて きた。そして、てきの フテ猫に、<b>あたまを さげた</b>。<br><br>「……たのむ。<b>わしの へいたちを、たすけて くれ</b>」<br><br>フブキは、うまれて はじめて、その ことばを いった。'},
  {t:'🐟 おれが、みる',ic:w3Face('tobiuo'),h:'うみでは、ぶかが、ちかづく ふねに たいほうを むけて いた。<br>「てきの ふねです！ うちますか！」<br><br>トビウオ「まて。……<b>おれが、じぶんで みる</b>」<br>ぼうえんきょうの なかに いたのは、<b>もうふと パンを つんだ、しょうにんの ふね</b>だった。<br>「うつな！ ぜったいに うつな！」'},
  {t:'🏡 じぶんの くにで できること',ic:W3FU,h:'テンペストと イグニスが、かぜと ひで、もえる ひを とじこめた。みんな、もんの なかへ はいった。<br><br>グラシア「さむがって おる。けがを した ものも いる。こどもの とこへ かえして やりたいが……」<br><br>フテ猫は、じぶんの まちを みた。<br>「……<b>もうふと、ふねと、きしゃが ある</b>」',b:'▶ まぜこぜの みやこへ'}],()=>{f.n5gate=1;n5Heal();const q=w3TablePos();n5T(Math.floor(q.x/TS),Math.floor(q.y/TS)+3,'up');});}
/* じぶんの くにで たすける */
const n5BK=()=>{const q=w3TablePos();return [-150,-112,-74].map(d=>({x:q.x+d,y:q.y+54}));},n5HU=()=>{const q=w3TablePos();return {x:q.x+92,y:q.y+58};},n5HN=()=>(n5Do('blank')?1:0)+(n5Do('bell')?1:0)+(n5Do('sta')?1:0);
function n5Got(k,L){const f=W3F();f[k]=1;SFX.lvl&&SFX.lvl();if(n5HN()>=3){w3Go();n5Pg(L.concat([{t:'🍲 ながい テーブル',ic:w3Face('rumama'),h:'だい1わで フテ猫が おいた ながい テーブルに、にげて きた ひとが あつまって いた。<br><br>ソラの おとうさんと、ルルの おかあさんが、<b>ひとつの なべで スープを つくって いる</b>。<br>「やさいは、この むらの はたけの だよ。おかわり あるからね」<br><br>——ポォーッ。えきの ほうで、きてきが なった。',b:'▶ えきへ'}]),()=>{f.n5help=1;w3Go();});}else n5Pg(L,w3Go);}
function n5Blanket(){const f=W3F();if(!f.n5bk){n5Ask('blank',()=>{f.n5bk=1;toast('🧣 もうふを もった！ さむがって いる へいたいさんに かけて あげよう');w3Go();});}}
function n5Cover(i){const f=W3F();f['n5b'+i]=1;const q=n5BK()[i];for(let k=0;k<10;k++)burst(q.x+rnd(-14,14),q.y-rnd(10,50),'#ffe0f0',2);SFX.harvest&&SFX.harvest();floatText(q.x,q.y-66,['「あったかい……」','「てきなのに、いいの？」','「ありがとう……」'][i],'#fff',14);if([0,1,2].every(i=>n5Do('b'+i)))setTimeout(()=>n5Got('n5blank',[{t:'🧣 もうふ',ic:w3Face('koyuki'),h:'きたの へい「……これ、きたの ひつじの けだ。うちの むらと、おなじ においが する」<br><br>コユキ「<b>ゆきの くにから きた ひつじさんだもん</b>。せんそうの ための もうふじゃ ないよ。さむい ひとの ための もうふ！」'}]),700);else saveGame(true);}
function n5Bell(){const f=W3F();G.n5bl=(G.n5bl|0)+1;G.n5blT=1;tone(880,1.1,'sine',.09);tone(1320,.8,'sine',.04);floatText(w3p(...N5.bell).x,w3p(...N5.bell).y-120,'カーン！','#ffe28a',20);if(G.n5bl>=3){G.n5bl=0;setTimeout(()=>n5Got('n5bell',[{t:'🔔 ひびく かね',ic:w3Face('riku'),h:'カーン、カーン、カーン。<br>かわの くらやみに、ふねの あかりが、ひとつ、また ひとつ。<br><br>リク「おーい！ <b>マリナの ふねも、トビウオの ふねも きたぞ！</b> もりの むこうの ひとを、むかえに いって くれるって！」<br><br>「うみを せめる ふね」は、<b>ひとを はこぶ ふね</b>に なった。'}]),900);}}
function n5Hand(){const f=W3F();f.n5fol=1;const p=G.player;G.n5tr=[...Array(3)].map((_,i)=>({x:n5HU().x+i*22,y:n5HU().y}));toast('🤝 「えきまで いっしょに いこう」');floatText(p.x,p.y-70,'「……つかまって」','#ffe28a',15);w3Go();}
function n5Ride(){n5Got('n5sta',[{t:'🚂 くにへ かえる きしゃ',ic:w3Face('piko'),h:'ピコ「みんな、のって！ きたの くにへも、うみへも、ていこくへも いくよ！」<br><br>へいたい「……<b>へいたいを はこぶ きしゃだって、ほんとうだったんだな</b>」<br>ピコ「うん。<b>おうちへ はこぶの！</b>」<br><br>へいたいは、なきながら わらった。'}]);}
function n5Bolt(){const f=W3F();n5Pg([
  {t:'🚂 そうこうれっしゃ、とうちゃく',ic:w3Face('bolt'),pic:'w3:w_blanket',h:'くろい れっしゃが、えきに ついた。ボルトが、ハンマーを かついで おりて くる。<br><br>「まおうぐんめ！ わしの へいを かえ……」<br><br>ボルトが みたのは、<b>じぶんの へいに、もうふを かけて いる、まおうの こ</b>だった。<br><br>ごとん。ハンマーが、じめんに おちた。'},
  {t:'🎖️ わしが、まちがえた',ic:w3Face('bolt'),pic:'w3:w_admit',h:'ボルト「……その へいを、のせて やれ。つぎの きしゃも だせ。<b>むかえに いくんじゃ</b>」<br><br>そして、みんなの まえで、ぼうしを とった。<br>「まおうぐんを みたと しらせたのは、わしじゃ。<b>あれは、きの かげじゃった。……わしが、まちがえた</b>」<br><br><b>パチン。</b><br>そらに のびて いた おおきな くろい うでが 1ぽん、くずれて おちた。'},
  {t:'📨 ただしい しらせ',ic:w3Face('bolt'),h:'ボルト「……いかん！ <b>ほかの へいたちは、まだ しらん！</b><br>まちがいを ひろげたのは、わしじゃ。<b>なおすのも、わしの しごとじゃ</b>」<br><br>ピコ「えきの でんしんき、つかえるよ！」<br>ボルト「まおうの……いや、フテ猫。<b>てつだって くれんか</b>」<br>フテ猫「……うん」',b:'▶ しらせを おくる'}],()=>w3News(()=>n5Pg([
  {t:'🕊️ せんそうの おわり',ic:W3KU,h:'ただしい しらせが、とどいた ところから——<br><br>がちゃん。がちゃん。<br>みっつの くにの へいたいが、つぎつぎに ぶきを おいた。<br><br><b>せんそうは、おわった。</b><br><br>クロネコが、くろい そらを みあげて いた。なにか いいかけて、くちを とじた。',b:'▶ ながい テーブルへ'}],()=>{f.n5bolt=1;gainGold(1500);n4Lv(.6);w3Go();})));}
function n5Table(){const f=W3F();n5Pg([
  {t:'🍲 いっしょに すわる',ic:w3Face('lulu'),pic:'w3:w_peace',h:'ながい テーブルに、ひとも、まぞくも、<b>きのうまで てきだった へいも</b>、ならんで すわった。<br><br>スープの ゆげの むこうで、ソラと ルルが わらう。<br><br>「ほら。<b>いっしょに すわれるじゃん</b>」'},
  {t:'🌙 ひとつの せき',ic:W3FU,h:'よるが ふけて、みんなが ねむりに ついた。<br><br>クロネコだけが、たべおわっても <b>せきを たたなかった</b>。<br>やがて、だまって、もんの ほうへ あるいて いった。<br><br>フテ猫は、すこし はなれて ついて いった。',b:'▶ よあけの もんへ'}],()=>{f.n5table=1;n5T(343,-240,'up');});}
function n5Dawn(){const f=W3F();n5Pg([
  {t:'🌅 よあけの もん',ic:gFace(),pic:'w3:w_paper',h:'だれも いない もんの まえに、クロネコが いた。グラシアが、となりに すわる。<br><br>「……いつか、わたさねばと おもって おった」<br><br>ふところから、<b>あの ぼろぼろの かみ</b>を だした。わすれない ように、じぶんで かいた えだった。グラシアは、<b>はじめて、ぜんぶ ひろげた</b>。'},
  {t:'📜 あの よるの こと',ic:gFace(),h:'「<b>わるいのは、わしじゃ。</b>わしの ぐんは、もう まちに おった。まちは、もう もえて おった。<br><br>だが、わしの へいが ひとり……<b>まちの ひとを にがす ために、もんを あけた</b>」'},
  {t:'📜 えの つづき',ic:W3KU,pic:'w3:w_memory',h:'ひらいた もんから、にげて いく ひとたち。<br>その なかに、<b>ゆうしゃに てを ひかれた、ちいさな くろい ネコ</b>が いた。<br><br>かぜの おとだけが、して いる。<br><br>クロネコ「……<b>これ、おれだ</b>」'},
  {t:'🚪 あけて くれた て',ic:W3KU,h:'ながい、ながい あいだ。<br><br>クロネコ「……<b>あいつが、あけて くれたのか</b>」<br><br>グラシアは、だまって あたまを さげた。クロネコは、ゆるすとも、ゆるさないとも いわなかった。<br>ただ、かみを ていねいに たたんで、<b>グラシアに かえした</b>。<br><br>「……なくすなよ」',b:'▶ つづける'}],()=>{f.n5dawn=1;gainGold(800);w3Go();setTimeout(n5End,900);});}
function n5End(){const f=W3F();if(f.n5end)return;n5Pg([
  {t:'⛵ しまへ',ic:w3Face('king'),h:'うみが しずまって、おうさまたちが かえって きた。<br><br>おうさま「<b>しまで、たてを ひとつに しよう。</b>よっつの くに、みんなで」<br><br>へいたいも、まちの ひとも、<b>べんとうを もって</b>、ふねに のった。きしゃに のった。'},
  {t:'🌑 そらの うえ',ic:'🌑',pic:'w3:w_island',h:'でも、しまの そらに、<b>われずに のこった うわさ</b>が あつまって いた。いった ひとが、まだ なのりでて いない もの。<br><br>いちばん おおきな くちが、ひらいた。きいた ことの ある こえ。<br><br><b>「まおうの こに……」</b><br><br>クロネコの あしが、とまった。',b:'▶ つづく'}],()=>{f.n5end=1;n4Lv(.5);S.wv.w3vil=1;w3Go();SFX.lvl&&SFX.lvl();shiPop(c2Pic('w3:w_island')+'<div style="font-size:20px;color:#ffd23f">だい5わ「もんを あける よる」 おしまい</div><div style="font-size:14px;margin-top:6px;font-weight:normal;line-height:1.7">つぎは さいごの おはなし：だい6わ<br><b>うわさの まおう</b><br>よっつの こころが、ひとつに なる。<br><br><small>かわの みなとの リクに はなしかけよう</small></div>','#c89aff',14000);});}

/* ---------- ひと ---------- */
const n5St=(...a)=>()=>a.includes((mqStep()||'').replace('n5_',''))&&/^n5_/.test(mqStep()||'');
W3NPC.push(
 {b2:1,k:'g5a',sh:'glacia',h:70,x:339,y:-253,n:'🎣 グラシア',on:n5St('def')},{b2:1,k:'g5b',sh:'glacia',h:70,x:340,y:-247,n:'🎣 グラシア',on:n5St('ice','ship','train','gate')},{b2:1,k:'g5c',sh:'glacia',h:70,x:341,y:-247,n:'🎣 グラシア',on:()=>n5Do('table')},
 {b2:1,k:'t5',sh:'tempest',h:66,x:337,y:-245,n:'🌪️ テンペスト',on:()=>n5Do('def')&&n5In(S5F)},{b2:1,k:'i5',sh:'ignis',h:70,x:350,y:-245,n:'🔥 イグニス',on:()=>n5Do('def')},{b2:1,k:'nk5',sh:'necro',h:68,x:353,y:-243,n:'✨ ネクロ',on:()=>n5Do('def')},
 {b2:1,k:'ko5',sh:'koyuki',h:60,x:0,y:0,n:'🐑 コユキ',on:n5St('help')},{b2:1,k:'bo5',sh:'bolt',h:74,x:0,y:0,n:'🎖️ ボルト',on:()=>n5Do('help')&&mqStep()!=='n5_table'},{b2:1,k:'fu5',sh:'fubuki',h:74,x:0,y:0,n:'❄️ フブキ',on:()=>n5Do('gate')},{b2:1,k:'to5',sh:'tobiuo',h:72,x:0,y:0,n:'🐟 トビウオ',on:()=>n5Do('help')});
Object.assign(N2TALK,{g5a:()=>'「もんは、わしが まもる」',g5b:()=>'「しょうぐんを とめて くれ。ここは もちこたえる」',g5c:()=>'「あの よるの へいの なを、わしは しらんのじゃ。……さがして みようと おもう」',t5:()=>'「かぜに のりたい ときは いってね！」',i5:()=>'「むかしは もやした。いまは、もえないように まもるんだ」',nk5:()=>'「きずは なおります。じかんを かければ」',ko5:()=>'「もうふ、たりるかな……」',bo5:()=>n5Do('bolt')?'「まちがえたと いうのは、たいほうより おもかったわい」':'「……」',fu5:()=>'「たすけて、と いったら……らくに なった」',to5:()=>'「これからは、じぶんで みる！」'});

/* ---------- クエスト ---------- */
const n5Far=(r,q,n)=>{if(n5In(r))return n2N(q,n);if(n5In(S5F))return n2N(N5.temp,'🌪️ テンペスト');return n2N(N5.vgate,'🚩 もんの とりでへ');};
const n5TP=n=>Object.assign({},w3TablePos(),{n});
MQ.push({n:'もんを あける よる',steps:[
 {id:'n5_start',t:()=>'えきの クロネコと はなそう',h:'まぜこぜの みやこの えきに いる',nav:()=>{const q=n4SP();return {x:q.x+100,y:q.y+44,n:'🐾 クロネコ'};},ok:()=>n5Do('start')},
 {id:'n5_def',t:()=>{const N=G.n5b;return N&&N.k==='def'?N5W[Math.min(2,N.w)].n+'を おしかえそう（'+(Math.min(2,N.w)+1)+'/3・のこり '+n5Sol().length+'）':'もんの とりでを まもろう';},h:'たいちょうと へいたいを ぜんぶ おしかえす。してんのうも てつだって くれる',nav:()=>G.n5b?null:n5In(S5F)?n2N(N5.def,'⚔️ もんの まえ'):n2N(N5.vgate,'🚩 もんの とりでへ'),ok:()=>n5Do('def')},
 {id:'n5_ice',t:()=>{const i=W3F().n5iw|0;return n5Gen()?'フブキと いっきうち！':!n5Do('star')?'ほしを みて、きたを さがそう':n5Sol().length?'へいたいを おしかえそう':i<3?'ドラゴンで こおりの かべを とかそう（'+i+'/3）':'フブキの ところへ';},h:'こおりの とりでの いちばん おくに、しょうぐん フブキが いる',nav:()=>{if(G.n5b&&G.n5b.k!=='ice')return null;const i=W3F().n5iw|0;return n5Far(S5I,!n5Do('star')?[333,-133]:i<3?[N5.iw[i][0],N5.iw[i][1]+2]:[333,-164],i<3?'🧊 こおりの かべ':'❄️ フブキ');},ok:()=>n5Do('fubu')},
 {id:'n5_ship',t:()=>n5Gen()?'トビウオと しょうぶ！':n5In(S5D)?'トビウオに ちかづこう':'おおぶねを おいかけよう（なわ '+((G.n5sh&&G.n5sh.h)|0)+'/3）',h:'ふねで ちかづいて「なわを なげる」。3かい かけたら とびうつれる',nav:()=>{if(n5Gen())return null;const p=G.player;if(p.boat&&G.n5sh)return {x:G.n5sh.x,y:G.n5sh.y,n:'🚢 おおぶね'};if(p.x/TS>280&&p.y/TS>-60&&!n5In(S5D))return n2N([299,13],'⛵ ふねに のる');return n5Far(S5D,N5.dboss,'🐟 トビウオ');},ok:()=>n5Do('tobi')},
 {id:'n5_train',t:()=>{const N=G.n5b;return N&&N.kneel?'……どう する？':N?'ボルトを とめよう！':'せんとうの くるまへ';},h:'🔥 もりの ほうから、けむりが あがって いる……',nav:()=>G.n5b?null:n5Far(S4TA,[338,-298],'🎖️ ボルト'),ok:()=>n5Do('fly')},
 {id:'n5_gate',t:()=>'もんを おしあけよう',h:'もりに いる ひとを、なかへ いれるために',nav:()=>n5In(S5F)?n2N([343,-248],'🚪 もん'):n2N(N5.vgate,'🚩 もんの とりでへ'),ok:()=>n5Do('gate')},
 {id:'n5_help',t:()=>'じぶんの くにで たすけよう（'+n5HN()+'/3）',h:()=>(n5Do('blank')?'✅':'🧣')+' まきばの もうふ　'+(n5Do('bell')?'✅':'🔔')+' みなとの かね　'+(n5Do('sta')?'✅':'🚂')+' えきの きしゃ。すきな じゅんで いいよ',
  nav:()=>{const f=W3F(),p=G.player,L=[],s=n4SP();if(!f.n5blank)L.push(f.n5bk?Object.assign({},n5BK()[[0,1,2].find(i=>!n5Do('b'+i))||0],{n:'🧣 さむがって いる へい'}):Object.assign({},n2Barn(),{n:'🧣 ひつじごや'}));if(!f.n5bell)L.push(n2N(N5.bell,'🔔 みなとの かね'));if(!f.n5sta)L.push(f.n5fol?{x:s.x,y:s.y+44,n:'🚂 えき'}:Object.assign({},n5HU(),{n:'🤝 けがを した へい'}));if(p.x/TS>60||p.y/TS<-100)return n2N([-22,-47],'🏠 まぜこぜの みやこ');if(f.n5bk&&!f.n5blank)return L[0];if(f.n5fol&&!f.n5sta)return L[L.length-1];return L.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null;},ok:()=>n5Do('help')},
 {id:'n5_bolt',t:()=>'えきに ついた ボルトの ところへ',h:'くろい れっしゃが えきに とまって いる',nav:()=>{const q=n4SP();return {x:q.x,y:q.y+44,n:'🎖️ ボルト'};},ok:()=>n5Do('bolt')},
 {id:'n5_table',t:()=>'ながい テーブルに すわろう',h:'みんなが まって いる',nav:()=>n5TP('🍲 ながい テーブル'),ok:()=>n5Do('table')},
 {id:'n5_dawn',t:()=>'もんの まえの クロネコの ところへ',h:'グラシアも、そこに いる',nav:()=>n5In(S5F)?n2N([344,-245],'🐾 クロネコ'):n2N(N5.vgate,'🚩 もんの とりでへ'),ok:()=>n5Do('dawn')&&n5Do('end')},
 {id:'n5_end',t:()=>'🎉 だい5わ おしまい！',h:'つぎは さいごの おはなし、だい6わ「うわさの まおう」',nav:()=>null,ok:()=>typeof W3_6!=='undefined'}]});
for(const s of MQ[MQ.length-1].steps)if(typeof s.h==='function'){const h=s.h;Object.defineProperty(s,'h',{get:h});}
{const r=w3Resp;w3Resp=function(st){const e=st||'';if(!/^n5_/.test(e))return r(st);n5Purge();n4Purge();G.n5b=null;G.n4b=null;G.n3b=null;G.n2=null;G.w3sled=0;const f=W3F();
  return e==='n5_def'?[[343,-246],'ネクロの てあてで めが さめた…']:e==='n5_ice'?[[333,(f.n5iw|0)>=3?-161:-131+(-9*(f.n5iw|0))],'クロネコが ゆきの なかから ひっぱりだして くれた…']:e==='n5_ship'?G.n5st2?[[341,-104],'かんぱんの うえで めが さめた…']:[[299,14],'なみに ゆられて、さんばしで めが さめた…']:e==='n5_train'?[[354,-298],'れっしゃの やねで めが さめた…']:/^n5_(gate|dawn)$/.test(e)?[[343,-243],'もんの まえで めが さめた…']:[[-22,-46],'まぜこぜの みやこで めが さめた…'];};}

/* ---------- 毎フレーム ---------- */
const n5P={ko5:()=>{const q=n2Barn();return [q.x-50,q.y+46];},bo5:()=>{const q=n4SP();return [q.x,q.y+44];},fu5:()=>{const q=w3TablePos();return [q.x-196,q.y+30];},to5:()=>{const q=w3TablePos();return [q.x+190,q.y+26];}};
function n5Sup(N){const L=n5Sol();if(!L.length)return;const r=N.si=((N.si|0)+1)%3;if(r===0){const m=L.sort((a,b)=>b.y-a.y)[0];G.n5sf={k:'fire',x:m.x,y:m.y,t:0};floatText(w3p(337,-252).x,w3p(337,-253).y-70,'🔥 イグニス「もえろ！」','#ffb03f',14);setTimeout(()=>{if(m.hp>0&&G.n5b===N){for(let k=0;k<20;k++)burst(m.x+rnd(-20,20),m.y-rnd(0,40),'#ff9a2a',2);dealDamage(m,Math.round(m.maxHp*.45),0,0,{col:'#ffb03f'});}},500);}
  else if(r===1){floatText(w3p(343,-253).x,w3p(343,-253).y-90,'🌪️ テンペスト「それっ！」','#9fffcf',14);noise(.6,.15,900);for(const m of L){moveEnt(m,0,-70,9);if(m.at){m.at.st='walk';m.at.t=Math.max(m.at.t,1.4);}for(let k=0;k<4;k++)burst(m.x,m.y-20,'#cfffe8',2);}}
  else{const h=Math.round(maxHp()*.14);S.hp=Math.min(maxHp(),S.hp+h);floatText(G.player.x,G.player.y-74,'✨ ネクロ「いやしの ひかり」 +'+h,'#9fff9f',14);}}
function n5Tick(dt){if(!S||!S.mq||!G.playing)return;const f=W3F(),st=mqStep(),p=G.player,N=G.n5b;S.wv=S.wv||{};
  for(const k in n5P){const n=W3NPC.find(o=>o.k===k);if(f.w3vil){const q=n5P[k]();n.x=(q[0]-16)/TS;n.y=(q[1]-20)/TS;}}
  if(G.n5fl){for(const q of G.n5fl){q.t+=dt;if(q.t>.8){if(q.up)q.y-=130*dt;else q.x+=(q.d<0?1:-1)*120*dt;}}G.n5fl=G.n5fl.filter(q=>q.t<2.6);}
  if(G.n5blT>0)G.n5blT-=dt;if(G.n5sf){G.n5sf.t+=dt;if(G.n5sf.t>.9)G.n5sf=null;}
  if(f.n5fol&&!f.n5sta){if(!G.n5tr)G.n5tr=[0,1,2].map(i=>({x:p.x-20*i,y:p.y}));let a=p;for(const q of G.n5tr){const dx=a.x-q.x,dy=a.y-q.y,L=Math.hypot(dx,dy);if(L>600){q.x=a.x;q.y=a.y;}else if(L>30){const v=Math.min(L-28,190*dt);q.x+=dx/L*v;q.y+=dy/L*v;q.mv=1;q.d=dx>0?1:-1;}else q.mv=0;a=q;}}else G.n5tr=null;
  /* たすける あいだ、むらに まものを よせない */
  if(/^n5_(help|bolt|table)$/.test(st||'')&&!N)G.monsters=G.monsters.filter(m=>!(m.x/TS>-62&&m.x/TS<32&&m.y/TS>-78&&m.y/TS<-26));
  if(G.scene!=='out'||G.dead||G.c2pg)return;if(f.n5start&&!S.wv.w3fort)S.wv.w3fort=1;
  if(N&&!N.end){if(N.k==='def'){if(!n5In(S5F)){n5Purge();G.n5b=null;}else{N.sup-=dt;if(N.sup<=0){N.sup=5.5;n5Sup(N);}if(N.go&&!n5Sol().length){N.go=0;N.w++;if(N.w>=3){N.end=1;setTimeout(n5DefWin,1500);}else{toast('🎉 おしかえした！ つぎが くるぞ！');setTimeout(()=>{if(G.n5b===N&&!G.dead)n5Wave();},2200);}}}}
    else if(N.k==='ice'){if(!n5Sol().length)G.n5b=null;}
    else if(!n5Gen())G.n5b=null;}
  const again=(k,cond,fn)=>{if(!G.n5b&&cond&&!w3JustWon()&&!G.n5rt){G.n5rt=1;setTimeout(()=>{G.n5rt=0;if(mqStep()===k&&!G.n5b&&!G.c2pg&&!G.dead&&!G.n5q)fn();},900);}};
  if(st==='n5_def')again(st,n5In(S5F)&&p.y/TS<-252,()=>{if(G.n5sd)n5DefGo();else{G.n5sd=1;n5DefIn();}});
  if(st==='n5_ice')again(st,n5In(S5I)&&(f.n5iw|0)>=3&&p.y/TS<-162,()=>{if(G.n5sf2)n5GenGo('w3fubu');else{G.n5sf2=1;n5FubuIn();}});
  if(st==='n5_ship')again(st,n5In(S5D),()=>{if(G.n5st2)n5GenGo('w3tobi');else{G.n5st2=1;n5TobiIn();}});
  if(st==='n5_train')again(st,n4Pin(S4TA),()=>{if(G.n5sb2&&n5Do('gear'))n5GenGo('w3boru');else{G.n5sb2=1;n5BoruIn();}});
  // おおぶねを おう
  if(st==='n5_ship'&&p.boat&&n3Sea()){let q=G.n5sh;if(!q)q=G.n5sh={a:Math.PI*.95,h:0,v:0,cd:2.5};const cx=N5.chase[0]*TS,cy=N5.chase[1]*TS,rx=42*TS,ry=6*TS;q.boost=Math.max(0,(q.boost||0)-dt);const near=Math.hypot(p.x-q.x,p.y-q.y)||999,sp=q.boost>0?330:near>520?70:[165,140,115,60][q.h];q.a+=sp*dt/(rx*Math.max(.35,Math.abs(Math.sin(q.a)))+1);const nx=cx+Math.cos(q.a)*rx,ny=cy+Math.sin(q.a)*ry;q.dir=q.x==null||nx<=q.x?-1:1;q.x=nx;q.y=ny;q.cd-=dt;if(q.cd<=0&&near<520&&q.h<3){q.cd=2.2;const fx=p.x+(p.kbx||0);addWarn({x:fx,y:p.y,r:34,t:1.15,max:1.15,dmg:maxHp()*.09,col:'255,150,60'});addWarn({x:fx+rnd(-130,130),y:p.y+rnd(-80,80),r:34,t:1.35,max:1.35,dmg:maxHp()*.09,col:'255,150,60'});tone(90,.3,'square',.06);}}
  else if(st!=='n5_ship')G.n5sh=null;
}
{const u=update;update=function(dt){u(dt);try{n5Tick(dt);}catch(e){if(!G._n5t){G._n5t=1;console.warn('n5Tick',e);}}};}

/* ---------- ボタン ---------- */
function n5Action(){if(!S||!S.mq||G.scene!=='out')return null;const f=W3F(),st=mqStep(),p=G.player,at=(q,r)=>w3d(w3p(...q),r),N=G.n5b;if(!/^n5_/.test(st||''))return null;
  if(N){if(N.kneel&&N.ask)return {l:'🐉 まちへ とぶ',f:n5Fly};return null;}
  if(st==='n5_start'){const q=n4SP();if(w3d({x:q.x+100,y:q.y+44},76))return {l:'💬 クロネコ',f:n5Start};}
  if(/^n5_(def|ice|ship|train|gate|dawn)$/.test(st)&&at(N5.vgate,64))return {l:'🚩 とりでへ',f:()=>n5T(343,-242,'up')};
  if(/^n5_(ice|ship|train)$/.test(st)&&n5In(S5F)&&at(N5.temp,80))return {l:'🌪️ かぜに のる',f:()=>st==='n5_ice'?n5T(...N5.iin,'up'):st==='n5_ship'?n5ToShip():n5T(350,-298,'left')};
  if(st==='n5_def'&&n5In(S5F)&&p.y/TS>-250&&at([343,-248],90))return {l:'⚔️ もんの まえへ',f:()=>n5T(...N5.def,'up')};
  if(st==='n5_ice'&&n5In(S5I)){if(!f.n5star){if(p.y/TS<-126)return {l:'⭐ ほしを みる',f:()=>n5Ask('star',()=>{f.n5star=1;toast('⭐ ほっきょくせいが きた！ まっすぐ うえへ すすもう');w3Go();})};}else{const i=f.n5iw|0;if(i<3&&at([N5.iw[i][0],N5.iw[i][1]+1],150))return {l:'🐉 とかす',f:()=>n5Melt(i)};}}
  if(st==='n5_ship'&&p.boat&&G.n5sh){const q=G.n5sh;if(Math.hypot(p.x-q.x,p.y-q.y)<235)return q.h<3?{l:'🪝 なわを なげる',f:()=>{if(q.boost>0)return;q.h++;q.boost=q.h<3?1.5:0;SFX.swing&&SFX.swing();floatText(q.x,q.y-120,['','ひっかかった！ でも、にげる！','もう 1ぽん！','つかまえた！'][q.h],'#ffe28a',17);G.shake=.2;}}:{l:'🚢 とびうつる',f:()=>{p.boat=false;G.n5sh=null;n5T(...N5.deck,'up');}};}
  if(st==='n5_gate'&&!f.n5open&&at([343,-248],100))return {l:'🚪 もんを おす',f:n5Push};
  if(st==='n5_gate'&&f.n5open&&n5In(S5F))return {l:'🚪 もんの そとへ',f:n5Clash};
  if(st==='n5_help'){const T1=w3TablePos();if(!f.n5bk&&w3d({x:n2Barn().x,y:n2Barn().y+30},100))return {l:'🧣 もうふ',f:n5Blanket};
    if(f.n5bk&&!f.n5blank){let b=-1,bd=44;n5BK().forEach((q,i)=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(!n5Do('b'+i)&&d<bd){bd=d;b=i;}});if(b>=0)return {l:'🧣 かけて あげる',f:()=>n5Cover(b)};}
    if(!f.n5bell&&at(N5.bell,84))return {l:'🔔 かねを ならす',f:n5Bell};
    if(!f.n5fol&&w3d(n5HU(),56))return {l:'🤝 てを かす',f:n5Hand};if(f.n5fol&&!f.n5sta){const q=n4SP();if(w3d({x:q.x,y:q.y+50},120))return {l:'🚂 のせて あげる',f:n5Ride};}}
  if(st==='n5_bolt'){const q=n4SP();if(w3d({x:q.x,y:q.y+44},80))return {l:'💬 ボルト',f:n5Bolt};}
  if(st==='n5_table'&&w3d(w3TablePos(),170))return {l:'🍲 すわる',f:n5Table};
  if(st==='n5_dawn'&&n5In(S5F)&&at([344,-246],110))return {l:'💬 となりに すわる',f:()=>n5Do('dawn')?n5End():n5Dawn()};
  return null;}
{const a=c2Action;c2Action=function(){const q=n5Action();return q||a();};
 const fa=findAction;findAction=function(){const N=G.n5b;if(!N)return fa();return n5Action()||{l:'こうげき',f:()=>{const m=nearestMob(80);if(m)faceTo(m.x,m.y);swing();}};};
 const cy=n3CamY;n3CamY=function(){const N=G.n5b,st=mqStep(),k=N?(N.k==='w3boru'?0:1.1):n5In(S5F)&&/^n5_(gate|dawn)$/.test(st||'')?.8:0;G.n5cy=(G.n5cy||0)+(k-(G.n5cy||0))*.06;return cy()+(G.n5cy<.01?0:G.n5cy*Math.min(96,G.vh*.24));};}

/* ---------- え を かく ---------- */
function n5Fr(c,k,f,x,y,z,fl,al){const B=BOSSIMG[k];if(!B)return;const m=B.s['x'+k+f],w=m[4]*MOB[k].sc*(z||1),h=m[5]*MOB[k].sc*(z||1);c.save();if(al!=null)c.globalAlpha=al;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y-2,w*.22,w*.07,0,0,7);c.fill();c.translate(x,y);if(fl)c.scale(-1,1);c.drawImage(B.img,m[0],m[1],m[2],m[3],-w/2,-h+4,w,h);c.restore();}
function n5Layer(c,L){if(!S||!S.mq||G.scene!=='out')return;const p=G.player,f=W3F(),st=mqStep(),T0=G.t||0,vis=q=>Math.abs(q.x-p.x)<G.vw*.75+260&&Math.abs(q.y-p.y)<G.vh*.75+440,add=(q,fn,dy)=>{if(vis(q))L.push({y:q.y+(dy||0),f:fn});},tint=(col,z)=>L.push({y:p.y+5000,f:()=>{c.fillStyle=col;c.fillRect(G.cam.x-40,G.cam.y-40,G.vw+80,G.vh+80);}});
  for(const q of G.n5fl||[])add(q,()=>n5Fr(c,q.k,q.t<.8?6:5,q.x,q.y,1,q.d>0,clamp((2.6-q.t)/.8,0,1)));
  if(n5In(S5F)){const open=f.n5open||f.n5gate;for(let x=322;x<=361;x+=6)if(x!==340){const q=w3p(x+2.5,-250);add(q,()=>w3Prop(c,'w_wall',q.x,q.y+10,198));}
    {const q=w3p(343,-250);add(q,()=>w3Prop(c,open?'w_gate2':'w_gate1',q.x,q.y+12,236),1);}
    if(st==='n5_def')for(const [k,x] of [['ignis',334],['tempest',338.6],['necro',349]]){const q=w3p(x,-250);add(q,()=>w3Man(c,k,q.x,q.y-78,62,'up',0),3);}
    if(/^n5_(def|ice|ship|train)$/.test(st))for(const [k,x,y] of [['w_flagB',328,-266],['w_flagN',343,-268],['w_flagR',358,-266],['w_tent',332,-267],['w_tent',354,-267]]){const q=w3p(x,y);add(q,()=>w3Prop(c,k,q.x,q.y,/tent/.test(k)?110:52));}
    for(const [k,x,y,w] of [['w_pot',356,-240,74],['w_blank',331,-240,60],['s_crate',330,-246,54]]){const q=w3p(x,y);add(q,()=>w3Prop(c,k,q.x,q.y,w));}
    if(G.n5sf){const q=G.n5sf;add(q,()=>{for(let k=0;k<7;k++){c.fillStyle=k%2?'rgba(255,170,60,.85)':'rgba(255,110,40,.8)';c.beginPath();const u=(q.t*3+k*.3)%1;c.arc(q.x+Math.sin(k*2+T0*9)*20,q.y-u*80,(1-u)*20,0,7);c.fill();}},9);}
    if(st==='n5_gate'){tint('rgba(12,14,54,.5)');L.push({y:p.y+5001,f:()=>{const q=w3p(343,-256),g=c.createRadialGradient(q.x,q.y,30,q.x,q.y,520);g.addColorStop(0,`rgba(255,120,30,${.55+Math.sin(T0*7)*.06})`);g.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g;c.fillRect(q.x-560,q.y-560,1120,1120);for(let k=0;k<16;k++){const u=(T0*.35+k/16)%1;c.fillStyle=`rgba(255,190,90,${1-u})`;c.fillRect(q.x-340+((k*97)%680)+Math.sin(T0*2+k)*12,q.y+90-u*330,3,3);}}});}
    if(st==='n5_dawn'){tint('rgba(255,170,120,.16)');}}
  if(n5In(S5I)){const i=f.n5iw|0;N5.iw.forEach((q0,j)=>{if(j<i)return;const q=w3p(...q0);add(q,()=>{for(const d of [-3.4,-1.15,1.15,3.4])w3Prop(c,'w_ice',q.x+d*TS,q.y+8,92);});});for(const [x,y] of [[323,-170],[343,-170],[327,-175],[339,-175]]){const q=w3p(x,y);add(q,()=>w3Prop(c,'w_flagB',q.x,q.y,52));}
    {const q=w3p(341,-168);add(q,()=>w3Prop(c,'w_tent',q.x,q.y,110));}
    L.push({y:p.y+5000,f:()=>{c.fillStyle=`rgba(255,255,255,${f.n5star?.06:.3})`;c.fillRect(G.cam.x-40,G.cam.y-40,G.vw+80,G.vh+80);c.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<60;k++){const x=G.cam.x+((k*137+T0*(90+k%5*30))%(G.vw+40))-20,y=G.cam.y+((k*71+T0*(120+k%7*20))%(G.vh+40))-20;c.fillRect(x,y,2+k%2,2+k%2);}}});}
  if(n5In(S5D)){L.push({y:-1e9,f:()=>{const x=S5D.x*TS,y=S5D.y*TS,w=S5D.w*TS,h=S5D.h*TS;c.fillStyle='#24386a';c.strokeStyle='#101c3a';c.lineWidth=5;c.beginPath();c.moveTo(x-10,y-16);c.lineTo(x+w+10,y-16);c.quadraticCurveTo(x+w+50,y+h/2,x+w+10,y+h+14);c.lineTo(x-10,y+h+14);c.quadraticCurveTo(x-140,y+h/2,x-10,y-16);c.closePath();c.fill();c.stroke();if(!w3TxR(c,'g_deckB',x,y,w,h)){c.fillStyle='#c0905a';c.fillRect(x,y,w,h);c.strokeStyle='rgba(90,52,20,.5)';c.lineWidth=2;for(let k=1;k<h/21;k++){c.beginPath();c.moveTo(x,y+k*21);c.lineTo(x+w,y+k*21);c.stroke();}}c.strokeStyle='#e0b040';c.lineWidth=4;c.strokeRect(x-5,y-8,w+10,h+14);}});
    for(const [k,x,y,w] of [['w_flagN',332,-111,52],['w_flagN',349,-111,52],['w_can',331,-104,70],['w_can',350,-104,70],['s_mast',336,-111,120],['s_mast',346,-111,120]]){const q=w3p(x,y);add(q,()=>w3Prop(c,k,q.x,q.y,w));}}
  if(st==='n5_train'&&n4Pin(S4TA)){L.push({y:-1e9+1,f:()=>{const im=w3Im('p_w_roof'),cw=14*TS,b=Math.sin(T0*18);for(let k=0;k<3;k++){const X=S4T.x*TS+k*cw,Y=S4T.y*TS-6+b;c.fillStyle='#14141a';c.fillRect(X,Y+S4T.h*TS-2,cw,24);if(im)c.drawImage(im,X+2,Y,cw-4,S4T.h*TS+12);else{c.fillStyle='#33333c';c.fillRect(X+2,Y,cw-4,S4T.h*TS+12);}if(k){c.fillStyle='#2a2a30';c.fillRect(X-9,Y+46,18,36);}}
      c.fillStyle='rgba(10,14,56,.42)';c.fillRect(G.cam.x-40,G.cam.y-40,G.vw+80,G.vh+80);}});
    if(G.n5b&&G.n5b.kneel)L.push({y:-1e9+2,f:()=>{const x=G.cam.x+G.vw*.8,y=S4T.y*TS-30,g=c.createRadialGradient(x,y,10,x,y,190);g.addColorStop(0,'rgba(255,110,40,.75)');g.addColorStop(1,'rgba(255,110,40,0)');c.fillStyle=g;c.fillRect(x-200,y-200,400,400);for(let k=0;k<8;k++){const u=(T0*.16+k/8)%1;c.fillStyle=`rgba(150,60,50,${.55*(1-u)})`;c.beginPath();c.arc(x+Math.sin(k+T0)*14,y-u*190,14+u*36,0,7);c.fill();}}});}
  if(G.n5sh&&G.n5sh.x!=null&&n3Sea()){const q=G.n5sh;add(q,()=>{const im=w3Im('p_w_ship');const w=330,h=im?w*im.naturalHeight/im.naturalWidth:200,b=Math.sin(T0*1.6)*4;c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(q.x,q.y+4,w*.46,18,0,0,7);c.fill();if(im){c.save();c.translate(q.x,q.y+b);if(q.dir>0)c.scale(-1,1);c.drawImage(im,-w/2,-h+22,w,h);c.restore();}
      if(q.h){c.strokeStyle='#d8b070';c.lineWidth=3;for(let k=0;k<q.h;k++){c.beginPath();c.moveTo(p.x,p.y-22);c.quadraticCurveTo((p.x+q.x)/2,(p.y+q.y)/2+30-k*14,q.x+(k-1)*50,q.y-30);if(Math.hypot(p.x-q.x,p.y-q.y)<420)c.stroke();}}});}
  // じぶんの くに
  if(p.y/TS<-15&&p.y/TS>-95&&p.x/TS<45&&p.x/TS>-75){const T1=w3TablePos(),s=n4SP();
    if(f.n5start&&!f.n5dawn&&!/^n5_(help|bolt|table)$/.test(st)){const q=w3p(...N5.vgate);add(q,()=>{w3Prop(c,'sign',q.x,q.y,58);w3Lbl(c,q.x,q.y+16,'🚩 もんの とりで','#ffe28a',12);});}
    {const q=w3p(...N5.bell);if(f.n3site)add(q,()=>{c.save();const a=G.n5blT>0?Math.sin(T0*18)*.06*G.n5blT:0;c.translate(q.x,q.y);c.rotate(a);w3Prop(c,'w_bell',0,0,74);c.restore();});}
    if(st==='n5_help'){tint('rgba(12,16,60,.3)');n5BK().forEach((q,i)=>add(q,()=>{n5Fr(c,'w3kita',6,q.x,q.y,1,i%2);if(n5Do('b'+i)){w3Prop(c,'w_blank',q.x,q.y+4,40);w3Lbl(c,q.x,q.y-64,'💗','#fff',14);}else w3Lbl(c,q.x,q.y-64+Math.sin(T0*9+i)*1.5,'さむい…','#bfe0ff',12);}));
      if(!f.n5fol){const h=n5HU();[0,1,2].forEach(i=>add({x:h.x+i*24,y:h.y+(i%2)*8},()=>n5Fr(c,i%2?'w3umi':'w3kita',6,h.x+i*24,h.y+(i%2)*8,1,i%2)));add(h,()=>w3Lbl(c,h.x+20,h.y-66,'あしが いたい…','#ffd0c0',12));}
      if(!f.n5blank){const q=n2Barn();add({x:q.x-20,y:q.y+30},()=>w3Prop(c,'w_blank',q.x-14,q.y+36,56));}
      if(f.n5bell)for(let i=0;i<3;i++){const q=w3p(27+i*4,-54+i*2);add(q,()=>{const im=w3Im('ship');if(!im)return;const W=im.naturalWidth/3,h=120*im.naturalHeight/W;c.drawImage(im,0,0,W,im.naturalHeight,q.x-60,q.y-h+20+Math.sin(T0*2+i)*2,120,h);});}}
    for(const [i,q] of (G.n5tr||[]).entries())add(q,()=>n5Fr(c,i%2?'w3umi':'w3kita',q.mv?[1,0,2,0][Math.floor(T0*6)%4]:0,q.x,q.y,.95,q.d>0));
    if(/^n5_(bolt|table)$/.test(st)||f.n5table&&!f.n5end){add({x:s.x,y:s.y+93},()=>{const a=w3Im('p_w_loco');if(a){const w=230,h=w*a.naturalHeight/a.naturalWidth;c.drawImage(a,s.x-270,s.y+96-h,w,h);}});}
    if(f.n5help){[[-60,'w3kita'],[-20,'w3umi'],[70,'w3kita'],[100,'w3umi']].forEach(([d,k],i)=>add({x:T1.x+d,y:T1.y+34},()=>n5Fr(c,k,7,T1.x+d,T1.y+34,.92,i%2)));const q={x:T1.x+150,y:T1.y+6};add(q,()=>w3Prop(c,'w_pot',q.x,q.y,72));}
    if(st==='n5_bolt'||st==='n5_table'){tint('rgba(12,16,60,.24)');}
    if(/^n5_(help|bolt|table)$/.test(st))L.push({y:p.y+5001,f:()=>{c.fillStyle='rgba(255,255,255,.8)';for(let k=0;k<46;k++){const w=G.vw+40,h=G.vh+40,wx=(k*137+Math.sin(T0*.7+k)*18-G.cam.x)%w,wy=(k*71+T0*(34+k%5*9)-G.cam.y)%h;c.beginPath();c.arc(G.cam.x-20+(wx+w)%w,G.cam.y-20+(wy+h)%h,1.4+k%3*.7,0,7);c.fill();}}});}
}
{const cl=c2CastleL;c2CastleL=function(c,L){cl(c,L);try{n5Layer(c,L);}catch(e){if(!G._n5d){G._n5d=1;console.warn('n5Layer',e);}}};}
{const s=isSolid;isSolid=function(tx,ty){if(S&&S.ch3&&S.mq){const f=S.mq.f||{};if(tx>305&&ty<-90){
      if(ty===-251||ty===-250)if(tx>=322&&tx<=364)return !(f.n5open||f.n5gate)||tx<342||tx>344;
      if(inRect(tx,ty,S5I)){if(!f.n5star&&ty<-136)return true;const i=f.n5iw|0;for(let j=i;j<3;j++)if(ty===N5.iw[j][1])return true;}}
    if(f.n3site&&tx===N5.bell[0]&&ty===N5.bell[1])return true;}
  return s(tx,ty);};}
/* トビウオの ジャンプ：かげは したに のこして からだを うえへ */
{const d=drawMob;drawMob=function(c,m){if(!(m.n5z>0))return d(c,m);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(m.x,m.y,26,9,0,0,7);c.fill();c.save();c.translate(0,-m.n5z);d(c,m);c.restore();};}
Object.assign(window.__w3,{N5,N5W,N5T,N5Q,S5F,S5I,S5D,n5b:()=>G.n5b,n5Sol,n5Gen,n5sh:()=>G.n5sh,n5BK,n5HU,w3TablePos:()=>w3TablePos(),findAction:()=>findAction(),isSolid:(x,y)=>isSolid(x,y)});
