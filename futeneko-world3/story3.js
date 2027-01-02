'use strict';
/* =====================================================================
   フテ猫ワールド だい3しょう「まおうの こと ゆうしゃの ゆめ」
   第二章のプログラム（index.html）の上に、第三章の物語だけを重ねる。
   起動の直前に読みこまれる。第二章のファイルは変えない。
   ===================================================================== */
const W3IMG='/futeneko-world3/img/',W3V='?v=1';
const W3F=()=>(S.mq.f=S.mq.f||{});
const w3Ims={};
function w3Im(n){let im=w3Ims[n];if(!im){im=new Image();im.src=W3IMG+n+'.webp'+W3V;w3Ims[n]=im;}return im.complete&&im.naturalWidth?im:null;}
const w3d=(q,r)=>{const p=G.player;return !!q&&Math.hypot(q.x-p.x,q.y-p.y)<(r||52);};
const w3p=(x,y)=>({x:x*TS+16,y:y*TS+24});
const w3Go=()=>{saveGame(true);G.goalHtml='';try{mqTick();}catch(e){}};

/* ---------- 地図：ささやきの もり ／ まぜこぜの むら ---------- */
const W3WOOD={x:-38,y:-27,w:30,h:57},W3VIL={x:-37,y:-60,w:31,h:21};
const W3P={gate:[-22,31],g1:[-22,22],g2:[-12,11],g3:[-24,9],mid:[-24,1],arena:[-22,-10],base:[-22,-22],vgate:[-22,-39]};
const W3FORK=[
 {k:'g1',ex:[{x:-32,y:21,ok:0,s:'ホー ホー'},{x:-22,y:17,ok:0,s:'サワ サワ…'},{x:-13,y:19,ok:1}]},
 {k:'g2',ex:[{x:-12,y:5,ok:0,s:'ケケケッ'},{x:-20,y:10,ok:1}]},
 {k:'g3',ex:[{x:-34,y:9,ok:0,s:'ガサ ガサ'},{x:-24,y:4,ok:1}]}];
const _w3genMap=genMap;
genMap=function(){_w3genMap();
  const R=mulberry32(30303),set=(x,y,t,o,d)=>{if(!inMap(x,y))return;const i=idx(x,y);if(t!=null)tiles[i]=t;objs[i]=o||0;deco[i]=d||0;};
  // もり：ふかい 木で うめる
  for(let y=W3WOOD.y;y<W3WOOD.y+W3WOOD.h;y++)for(let x=W3WOOD.x;x<W3WOOD.x+W3WOOD.w;x++){const r=R();set(x,y,T.DARK,r<0.62?O.BIG:O.TREE,0);}
  const disc=(cx,cy,rx,ry,t)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/(rx+.3))**2+((y-cy)/(ry+.3))**2<=1)set(x,y,t,0,R()<0.18?1:0);};
  const way=(a,b,w,t)=>{let [x,y]=a;const [x2,y2]=b;const h=w>>1;for(;;){for(let j=-h;j<w-h;j++)for(let i=-h;i<w-h;i++)set(x+i,y+j,t,0,0);if(x===x2&&y===y2)break;if(Math.abs(x2-x)>Math.abs(y2-y))x+=Math.sign(x2-x);else y+=Math.sign(y2-y);}};
  for(let y=30;y<=31;y++)for(let x=-38;x<=-9;x++)set(x,y,T.GRASS,0,R()<0.16?1:0); // もりの まえの くさはら
  const D=T.DARK,P=T.PATH;
  way([-22,33],[-22,25],3,P);
  disc(-22,22,4,3,D);way([-22,22],[-32,21],3,D);disc(-33,21,3,2,D);way([-22,22],[-22,17],3,D);disc(-22,16,2,1,D);
  way([-22,22],[-12,19],3,D);disc(-12,19,2,2,D);way([-12,19],[-12,11],3,D);
  disc(-12,11,3,3,D);way([-12,11],[-12,5],3,D);disc(-12,4,2,2,D);way([-12,11],[-24,9],3,D);
  disc(-24,9,3,3,D);way([-24,9],[-34,9],3,D);disc(-34,9,2,3,D);way([-24,9],[-24,1],3,D);
  disc(-24,0,5,4,D);way([-24,0],[-22,-10],3,D);
  disc(-22,-10,9,7,D);way([-22,-10],[-22,-22],3,D);
  disc(-22,-22,5,4,T.FGRASS);way([-22,-22],[-22,-40],3,P);
  for(let y=-38;y<=-27;y++)for(const x of [-25,-24,-20,-19])set(x,y,T.GRASS,(Math.abs(y)%4===0&&(x===-25||x===-19))?O.TREE:0,1);
  // むら：ひろい くさはら
  const V=W3VIL;for(let y=V.y-2;y<V.y+V.h+1;y++)for(let x=V.x-2;x<V.x+V.w+2;x++){const e=x<V.x||y<V.y||x>=V.x+V.w||y>=V.y+V.h;if(x>=-23&&x<=-21&&y>=V.y+V.h-1){set(x,y,P,0,0);continue;}set(x,y,T.GRASS,e?(R()<0.55?O.TREE:O.BUSH):0,e?0:(R()<0.16?1:0));}
  way([-22,-40],[-22,-48],3,P);way([-38,-45],[-22,-45],2,P);
  for(let x=-41;x<=-38;x++)for(let y=-46;y<=-44;y++)set(x,y,P,0,0);
};
ZONES.w3wood={x:W3WOOD.x,y:-6,w:W3WOOD.w,h:36,name:'ささやきの もり',mobs:['morislime','kurowolf','morislime','morigob'],max:7};
const _w3zoneAt=zoneAt;
zoneAt=function(tx,ty){if(inRect(tx,ty,W3VIL)||(inRect(tx,ty,W3WOOD)&&ty<-6))return null;if(inRect(tx,ty,W3WOOD))return 'w3wood';return _w3zoneAt(tx,ty);};
AREAS.unshift({x:W3VIL.x,y:W3VIL.y,w:W3VIL.w,h:W3VIL.h,name:'まぜこぜの むら'},{x:W3WOOD.x,y:W3WOOD.y,w:W3WOOD.w,h:W3WOOD.h,name:'ささやきの もり'});
const _w3areaLv=areaLv;areaLv=function(tx,ty){return inRect(tx,ty,W3WOOD)?20:_w3areaLv(tx,ty);};
const _w3noWild=noWild;noWild=function(tx,ty){return inRect(tx,ty,W3VIL)||(inRect(tx,ty,W3WOOD)&&ty<-6)||_w3noWild(tx,ty);};

/* ---------- 第二章の ようすを「おわった あと」に する ---------- */
season=function(){return '';};
c2Xmas=function(){return false;};
c2XmasTick=function(){};
susUpd=function(){const b=$('susBar');if(b)b.style.display='none';if(S)S.sus=0;};
const _w3past=c2Past;c2Past=function(id){return /^c2_/.test(id)?true:_w3past(id);};
const _w3pic=c2Pic;
c2Pic=function(k){if(!/^w3:/.test(k))return _w3pic(k);return `<img src="${W3IMG+k.slice(3)}.webp${W3V}" alt="" style="width:min(100%,560px,calc(46vh * 1.5));height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:12px;display:block;margin:0 auto 8px;box-shadow:0 2px 8px rgba(0,0,0,.3);background:#2a2030">`;};
const W3OLD=['apple','bag','bed','built','call2','callPop','castleOpen','childF','clear','deliv','deliv0','dinner','dish','doorOk','dream','dream2','earn1','earnT','elf','famA','famB','fest','gb1','gb2','gb3','gob','gradom','gradomT','gsold','hat','home2','home4','hut','hutVisit','hutw','inv','invT','jail','kitchen','leave','letter','lost','mtown','night','ojiiOk','okami','op1','peace','pot','puppet','quake','quake2','roster','royal','rumor','sign','slept','soup','summon','sword','talk','tease','town','townIntro','vow','wake','well','yard1','yard2','capt','ban','ry_queen','ry_princess','pr_s_ice','pr_s_fire','pr_s_wind','pr_s_dark','tr_s_ice','tr_s_fire','tr_s_wind','tr_s_dark','trd_s_ice','trd_s_fire','trd_s_wind','trd_s_dark'];
/* 地図を 北へ 広げた ぶん、まえの セーブの 畑などの ばしょ番号を ずらす */
function w3Shift(o){const d=(OY-(o.w3oy||192))*MW;if(d)for(const k of ['plants','soil','weeds','digs','cut','forDay','pileDay','shellDay','xDay']){const q=o[k];if(!q||typeof q!=='object'||Array.isArray(q))continue;const n={};for(const i in q)n[/^\d+$/.test(i)?+i+d:i]=q[i];o[k]=n;}o.w3oy=OY;return o;}
function w3Begin(o){ // 第三章の はじまりの じょうたい
  o.ch2=1;o.ch3=1;o.petRs299=1;o.sus=0;o.c2intro=1;o.nohat=o.ch==='chappy'&&o.nohat?1:0;
  const f=Object.assign({},(o.mq&&o.mq.f)||{});W3OLD.forEach(k=>{f[k]=1;});C2OBS.forEach((q,i)=>f['ob'+i]=1);C2ORE.forEach((q,i)=>f['or'+i]=1);['q0','q1','q2'].forEach(k=>f['qq_'+k]=1);C2GBP.forEach(q=>f['gb_'+q.k]=1);
  delete f.capfall;delete f.oldCastle;delete f.lostF;f.horn=4;f.good=Object.assign({bakery:1,guard:1},f.good||{});if(!f.meal)f.meal='hall';
  o.mq={c:0,s:0,f};for(let i=2;i<=10;i++)o.mq['v'+i]=1;
  o.c2help=Object.assign({s_ice:1,s_fire:1,s_wind:1,s_dark:1},o.c2help||{});
  o.bossDay=Object.assign({daimaou:0,shi_fire:0,shi_ice:0,shi_wind:0,shi_dark:0},o.bossDay||{});
  w3Shift(o);
  if(o.ch==='kuro')o.ch='fute';
  if((o.lv|0)<20){o.lv=20;o.exp=0;}
  o.inv=o.inv||{};o.eq=o.eq||{};
  const pw=k=>k&&ITEMS[k]?(ITEMS[k].atk||0)+(ITEMS[k].mag||0)+(ITEMS[k].def||0):-1; // いまの そうびの ほうが つよければ そのまま
  [['w','sango_sword'],['a','kaigara_armor'],['s','kame_shield']].forEach(([sl,k])=>{if(ITEMS[k]&&pw(o.eq[sl])<pw(k)){o.inv[k]=Math.max(1,o.inv[k]||0);o.eq[sl]=k;}});
  ['turnip_seed','tulip_seed'].forEach(k=>{if(ITEMS[k])o.inv[k]=Math.max(6,o.inv[k]||0);});
  if(ITEMS.potion)o.inv.potion=Math.max(5,o.inv.potion||0);if(ITEMS.herb)o.inv.herb=Math.max(5,o.inv.herb||0);
  o.pets=(o.pets||[]).filter(Boolean);
  if(!o.pets.some(p=>!p.egg)){o.pets.push({kind:'fire',name:'ほのおちゃん',lv:20,xp:0,aff:60});o.petOn=o.pets.length-1;}
  {const L0=o.pets.filter(p=>!p.egg).sort((a,b)=>(b.lv|0)-(a.lv|0))[0];if(L0&&(L0.lv|0)<20){L0.lv=20;L0.xp=0;delete L0.hp;delete L0.mp;}}
  if(o.petOn==null)o.petOn=o.pets.findIndex(p=>!p.egg);
  o.x=C2OJX()*TS;o.y=31*TS;o.dir='down';o.inside=false;
  o.hp=40+(o.lv-1)*10;o.mp=10+(o.lv-1)*3;return o;}
function C2OJX(){try{return plotDoor(C2OJ_PLOT)[0]+0.5;}catch(e){return -3.5;}}
const _w3newState=newState;
newState=function(name,ch){const imp=G.w3imp;if(imp){G.w3imp=null;const o=JSON.parse(JSON.stringify(imp));o.name=name;o.pid=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);delete o.pw;delete o.pwk;return w3Begin(o);}
  const o=_w3newState(name,ch);o.w3oy=OY;o.gold=Math.max(o.gold,500);return w3Begin(o);};
/* 第二章の つづきから：第二章の セーブは 読むだけ */
function w3Saves(){const L=[];for(let n=0;n<6;n++){let q=null;for(const e of ['','_bk']){try{const t=localStorage.getItem('futeworld2_slot'+n+e);if(t){q=JSON.parse(t);break;}}catch(x){}}if(q&&q.name&&q.ch)L.push({n,q});}return L;}
function w3PickOpen(){const L=w3Saves(),free=[0,1,2].find(n=>!loadSlot(n)),T0='🎒 だい2しょうの つづきから あそぶ';
  if(!L.length){openPanel(T0,()=>'<div class="msg">この ブラウザには、だい2しょうの セーブが みつからないよ。<br>べつの スマホや パソコンで あそんで いた ときは、「🔑 なまえと パスワードで ログイン」から ひきつげるよ。<br><small>「あたらしく はじめる」でも あそべるよ（レベル20・ほのおの ドラゴンつき）。</small></div>');return;}
  if(free===undefined){openPanel(T0,()=>'<div class="msg">あいている セーブが ないよ。どれかを「けす」で あけてから えらんでね。</div>');return;}
  openPanel(T0,()=>'<div style="line-height:1.7;margin:4px 2px 8px">レベル・そうび・ドラゴン・もちもの・いえを ひきつぐよ。<br><small>だい2しょうの セーブは そのまま のこる。レベル20より ひくい ときは、20に なる。</small></div>'+L.map(({n,q})=>`<button class="big" style="width:100%;margin:4px 0;text-align:left" data-w3imp="${n}">🐱 ${esc(q.name)}（Lv${q.lv|0}${(q.pets||[]).length?'・🐉'+q.pets.length:''}）</button>`).join(''));}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-w3imp]');if(!b)return;const e=w3Saves().find(x=>x.n===+b.dataset.w3imp),free=[0,1,2].find(k=>!loadSlot(k));if(!e||free===undefined)return;closePanel();openCharSel(free);G.w3imp=e.q;$('nameIn').value=e.q.name;
  const nt=$('c1impNote');if(nt){nt.style.display='';nt.textContent='🎒 だい2しょうの「'+e.q.name+'」（Lv'+(e.q.lv|0)+'）で はじめるよ';}
  selChar=e.q.ch==='kuro'?'fute':e.q.ch;[...$('cards').children].forEach(d=>{const on=d.dataset.ch===selChar;d.classList.toggle('sel',on);d.style.display=on?'':'none';});csNoteSet();});
$('backBtn').addEventListener('click',()=>{G.w3imp=null;});
const _w3open=openCharSel;
openCharSel=function(n){G.w3imp=null;_w3open(n);[...$('cards').children].forEach(d=>{if(d.dataset.ch==='kuro')d.style.display='none';});};

{const _sg=startGame;startGame=function(n,s,isNew){if(s&&s.ch3)w3Shift(s);return _sg(n,s,isNew);};}

/* ---------- ひと ---------- */
const W3SH={lulu:W3IMG+'lulu_sheet.webp'+W3V,sopapa:W3IMG+'sopapa_sheet.webp'+W3V,somama:W3IMG+'somama_sheet.webp'+W3V,rumama:W3IMG+'rumama_sheet.webp'+W3V,rupapa:W3IMG+'rupapa_sheet.webp'+W3V,kisensei:W3IMG+'kisensei_sheet.webp'+W3V,mura1:W3IMG+'mura1_sheet.webp'+W3V,mura2:W3IMG+'mura2_sheet.webp'+W3V,kitakazo:W3IMG+'kitakazo_sheet.webp'+W3V,funa:W3IMG+'funa_sheet.webp'+W3V,ryoshi:W3IMG+'ryoshi_sheet.webp'+W3V,okami:W3IMG+'okami_sheet.webp'+W3V,nawaya:W3IMG+'nawaya_sheet.webp'+W3V,nimotsu:W3IMG+'nimotsu_sheet.webp'+W3V,umisen:W3IMG+'umisen_sheet.webp'+W3V,machi:W3IMG+'machi_sheet.webp'+W3V,niage:W3IMG+'niage_sheet.webp'+W3V,pankoba:W3IMG+'pankoba_sheet.webp'+W3V,nunokoba:W3IMG+'nunokoba_sheet.webp'+W3V,teisen:W3IMG+'teisen_sheet.webp'+W3V,shima:W3IMG+'shima_sheet.webp'+W3V,sora:W3IMG+'sora_sheet.webp'+W3V};
const w3ShI={};
function w3Sheet(k){let im=w3ShI[k];if(!im){im=new Image();im.src=W3SH[k]||('/futeneko-world2/ev/'+k+'_sheet.webp?v=1');w3ShI[k]=im;}return im.complete&&im.naturalWidth?im:null;}
const w3Face=k=>W3SH[k]?`<span style="display:inline-block;width:48px;height:64px;background:url(${W3SH[k]}) -48px 0/144px 256px no-repeat;vertical-align:middle"></span>`:npcFace(k);
const W3KU='<img src="'+W3IMG+'face_kuro.webp'+W3V+'" style="width:58px;height:58px;border-radius:50%;object-fit:cover;vertical-align:middle">',W3FU='<img src="'+W3IMG+'face_fute.webp'+W3V+'" style="width:58px;height:58px;border-radius:50%;object-fit:cover;vertical-align:middle">';
function w3Man(c,k,x,y,h,dir,mv){const im=w3Sheet(k);if(!im)return;const row={down:0,left:1,right:2,up:3}[dir]??0,col=mv?[0,1,2,1][Math.floor((G.t||0)*7)%4]:1,w=h*.75;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y,h*.17,h*.06,0,0,7);c.fill();c.drawImage(im,col*96,row*128,96,128,x-w/2,y-h+2,w,h);}
function w3Lbl(c,x,y,t,col,sz){c.font='bold '+(sz||12)+'px sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=4;c.strokeStyle='rgba(20,10,5,.8)';c.lineJoin='round';c.strokeText(t,x,y);c.fillStyle=col||'#fff';c.fillText(t,x,y);}
function w3Mark(c,x,y){c.font='22px sans-serif';c.textAlign='center';c.fillText('❗',x,y+Math.sin((G.t||0)*5)*4);}
const w3dirTo=(q)=>{const p=G.player,dx=p.x-q.x,dy=p.y-q.y;return Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?'left':'right'):(dy<0?'up':'down');};
/* クロネコ（いっしょに うごく ことも ある） */
const KU={x:0,y:0,dir:'down',moving:false,anim:0,cos:0,inv:0,atkT:0,toolT:0,toolMax:.32,tool:'sword',on:false};
function w3KuAt(){const st=mqStep();
  if(st==='w3_plaza')return w3p(74.5,31);
  if(st==='w3_go')return w3p(-20,31);
  if(st==='w3_kiba'||st==='w3_neb')return 'fight';
  if(st==='w3_base')return w3p(-18.5,-22);
  return null;}
function w3KuTick(dt){const a=w3KuAt();KU.atkT=Math.max(0,KU.atkT-dt);KU.toolT=Math.max(0,KU.toolT-dt);if(!a){KU.on=false;return;}
  const p=G.player;let tx,ty,spd=170;
  if(a==='fight'){const m=(typeof n3KuT==='function'&&n3KuT())||G.monsters.find(m=>(m.type==='w3kiba'||m.type==='w3neb')&&m.hp>0);
    if(m&&!(G.w3n&&G.w3n.shield)){KU.cd=(KU.cd==null?1.2:KU.cd)-dt;const d=MOB[m.type],sx=KU.x<m.x?-1:1;tx=m.x+sx*(d.r+(KU.cd<.5?18:64));ty=m.y+(KU.cd<.5?4:26);
      if(KU.cd<=0){KU.cd=rnd(1.5,2.3);KU.atkT=.25;KU.tool='sword';KU.toolT=KU.toolMax;KU.dir=m.x<KU.x?'left':'right';if(Math.hypot(m.x-KU.x,m.y-KU.y)<d.r+46){SFX.swing&&SFX.swing();burst(m.x,m.y-20,'#ffe28a',8);dealDamage(m,Math.max(1,Math.round(m.maxHp*.012)),0,0,{col:'#ffe28a'});}}}
    else{tx=p.x-46;ty=p.y+10;}}
  else{tx=a.x;ty=a.y;}
  if(!KU.on||Math.hypot(KU.x-tx,KU.y-ty)>TS*14){KU.on=true;KU.x=tx;KU.y=ty;}
  const dx=tx-KU.x,dy=ty-KU.y,L=Math.hypot(dx,dy);KU.moving=L>4;if(KU.moving){const v=Math.min(L,spd*dt);KU.x+=dx/L*v;KU.y+=dy/L*v;KU.anim+=dt;if(KU.atkT<=0)KU.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}
  else if(a!=='fight')KU.dir=w3dirTo(KU);}
/* その ほかの ひと */
const W3NPC=[
 {k:'king',sh:'king',h:72,x:77,y:30,n:'👑 おうさま',on:s=>s==='w3_plaza'},
 {k:'mina',sh:'mina',h:52,x:80,y:31,n:'👧 ミーナ',on:s=>s==='w3_plaza'},
 {k:'pan',sh:'baker',h:66,x:74,y:29,n:'🍞 パンやの おばさん',on:s=>s==='w3_plaza'},
 {k:'dm1',sh:'rumama',h:68,x:81,y:29,n:'',on:s=>s==='w3_plaza'},
 {k:'pp1',sh:'sopapa',h:72,x:83,y:31,n:'',on:s=>s==='w3_plaza'},
 {k:'sora',sh:'sora',h:52,x:-22,y:-24,n:'🧒 ソラ',on:s=>s==='w3_base'},
 {k:'lulu',sh:'lulu',h:54,x:-20,y:-24,n:'👧 ルル',on:s=>s==='w3_base'},
 {k:'sora',sh:'sora',h:52,x:-25,y:-47,n:'🧒 ソラ',on:()=>w3VilOn()},
 {k:'lulu',sh:'lulu',h:54,x:-18,y:-47,n:'👧 ルル',on:()=>w3VilOn()},
 {k:'papa',sh:'sopapa',h:72,x:-29,y:-49,n:'👨 ソラの おとうさん',on:()=>w3VilOn()},
 {k:'dmama',sh:'rumama',h:68,x:-14,y:-49,n:'👩 ルルの おかあさん',on:()=>w3VilOn()},
 {k:'somama',sh:'somama',h:66,x:-31,y:-49,n:'👩 ソラの おかあさん',on:()=>w3VilOn()},{k:'rupapa',sh:'rupapa',h:72,x:-12,y:-49,n:'👨 ルルの おとうさん',on:()=>w3VilOn()}];
function w3VilOn(){const s=mqStep();return !!W3F().w3base&&/^w3_(land|field|site|table|dinner|end)$/.test(s||'w3_end');}
function w3NpcPos(n){return c2P('w3n_'+n.k+n.x+'_'+n.y,n.x,n.y);}

/* ---------- ひそひそ ---------- */
function w3HisoDraw(c,x,y,sz,txt){const T0=G.t||0,im=w3Im('hiso');c.save();c.translate(x,y+Math.sin(T0*2.4)*1.5);
  if(im){const fr=Math.floor(T0*3)%2,w=im.naturalWidth/2,h=im.naturalHeight;const H=sz,Wd=H*w/h;c.globalAlpha=.92;c.drawImage(im,fr*w,0,w,h,-Wd/2,-H,Wd,H);}
  else{c.fillStyle='rgba(20,12,30,.85)';c.beginPath();c.ellipse(0,-sz/2,sz*.45,sz/2,0,0,7);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.arc(-sz*.14,-sz*.6,sz*.07,0,7);c.arc(sz*.14,-sz*.6,sz*.07,0,7);c.fill();}
  c.globalAlpha=1;if(txt&&Math.sin(T0*1.3)>-.2){w3Lbl(c,0,-sz-6,txt,'#cfc0e8',11);}c.restore();}

/* ---------- ボス ---------- */
MOB.w3kiba={n:'もりの あばれんぼう オオキバ',base:'wolf',sc:2.3,pal:{body:'#5a4a3a',leg:'#3a2e24',eye:'#ffb03a'},hp:900,atk:30,def:8,exp:900,g:[300,500],spd:74,aggro:340,drop:[['fur',3],['jniku',1]],r:30,boss:1,skills:['dash','dash','slam','dash'],lv:20};
MOB.w3neb={n:'まよいの こぼく ねぶか',base:'golem',sc:3,pal:{b1:'#3a2a1a',b2:'#5a4028',b3:'#7a8a3a',eye:'#ffd23f'},hp:2400,atk:34,def:10,exp:2200,g:[900,1300],spd:0,aggro:460,drop:[['wood',12],['herb',5]],r:46,boss:1,skills:['slam','rock','slam','summon'],minion:'morislime',lv:24};
Object.assign(BOSSSHEET,{w3kiba:['x3kib',W3IMG+'boss_kiba.webp'+W3V,300,280,.52/2.3],w3neb:['x3neb',W3IMG+'boss_neb.webp'+W3V,320,320,.8/3]});
{const only={w3kiba:1,w3neb:1};for(const t in only){const [k,src,W,H,r,R,I1]=BOSSSHEET[t];const im=new Image();im.onload=()=>{const sp={};for(let f=0;f<8;f++)sp[k+f]=[(f%4)*W,Math.floor(f/4)*H,W,H,W*r,H*r];BOSSIMG[t]={img:im,s:sp,k,R,I1};};im.src=src;}}
function w3Mob(t){return G.monsters.find(m=>m.type===t&&m.hp>0);}
const w3JustWon=()=>!!G.w3killT&&performance.now()-G.w3killT<4000; // たおした すぐ あとに、もういちど でて こないように
function w3BossUp(t,x,y,hits){const d=MOB[t],L=S.lv|0;d.hp=Math.round(Math.max(200,(atk()-d.def*.5)*hits));d.atk=Math.round(maxHp()*.085+Math.min(defv(),400)*.6);d.exp=Math.round(needExp(L)*(t==='w3neb'?.9:.45));
  const q=w3p(x,y),m=spawnMob(t,q.x,q.y,null,{});if(!m)return null;m.hp=m.maxHp=d.hp;m.mul=1;m.dmul=1;m.home={x:q.x,y:q.y};m.state='chase';G.shake=.5;SFX.boss&&SFX.boss();banner('⚔️ '+d.n);return m;}
/* ねぶか：①たたく →②なきごえの かごを やく →③たかい めを ドラゴンで →④たおす */
const W3CAGE=[[-29,-9],[-15,-9],[-22,-5]],W3BUD=[[-28,-15],[-16,-15]];
function w3NebInit(){G.w3n={st:0,shield:false,cry:irnd(0,2),burn:[0,0,0],bud:[0,0],t:0};}
function w3NebShield(on){G.w3n.shield=on;const m=w3Mob('w3neb');if(m){m.act=null;m.skillT=on?2.4:1.4;}}
const _w3deal=dealDamage;
dealDamage=function(m,dmg,ang,kb,o){
  if(m.type==='w3neb'&&G.w3n){const N=G.w3n;
    if(N.shield){const now=performance.now();if(!N.bt||now-N.bt>500){N.bt=now;floatText(m.x,m.y-150,'カキン！ ねっこが まもって いる','#d8c090',14);burst(m.x,m.y-60,'#a08050',5);}return;}
    const lim=N.st===0?m.maxHp*.68:N.st===2?m.maxHp*.34:0;dmg=Math.max(1,Math.min(dmg,Math.max(1,m.hp-lim)));_w3deal(m,dmg,ang,0,o);
    if(N.st===0&&m.hp<=lim+1){N.st=1;w3NebShield(true);w3CageStart();}
    else if(N.st===2&&m.hp<=lim+1){N.st=3;w3NebShield(true);w3BudStart();}
    return;}
  _w3deal(m,dmg,ang,kb,o);};
function w3CageStart(){G.shake=.7;noise(.7,.25,260);banner('🌿 ねっこの かごが あらわれた！');setTimeout(()=>w3Say('🌿 ねっこの かご',W3FU,'ねっこの かごが 3つ。どれかに、こどもたちが とじこめられて いる！<br><br><b>「え〜ん」と なきごえの する かご</b>だけを、🔥で やこう。'),900);}
function w3BudStart(){G.shake=.7;noise(.7,.25,260);banner('🌱 たかい ところに めが でた！');setTimeout(()=>toast('🐉 たかい めには けんが とどかない。めの したで ドラゴンを よぼう！'),900);}
function w3Burn(i){const N=G.w3n,q=w3p(...W3CAGE[i]);if(!N||N.burn[i])return;N.burn[i]=1;faceTo(q.x,q.y);G.player.atkT=.25;for(let k=0;k<26;k++)setTimeout(()=>burst(q.x+rnd(-26,26),q.y-rnd(4,60),k%2?'#ff9a2a':'#ffd23f',2),k*26);tone(260,.4,'sawtooth',.06,300);noise(.5,.12,1200);
  if(i!==N.cry){setTimeout(()=>{floatText(q.x,q.y-60,'ケケケッ！ はずれ！','#ffb0b0',16);toast('💡 よく きいて。「え〜ん」と ないて いる かごを さがそう');for(let k=0;k<2;k++){const m=spawnMob('morislime',q.x+rnd(-20,20),q.y+rnd(0,20),'w3wood',{minion:'w3neb'});if(m)m.state='chase';}},700);return;}
  setTimeout(w3Rescue,900);}
function w3Rescue(){const f=W3F();c2Pages([
  {t:'🔥 かごが ひらいた！',ic:w3Face('sora'),pic:'w3:cage',h:'やけた ねっこの なかに、ふたりの こどもが だきあって いた。<br>にんげんの こ <b>ソラ</b>と、まぞくの こ <b>ルル</b>。<br><br>ソラ「あたらしい まおうさまの こだ！ …たすけに きて くれたの？」'},
  {t:'🐾 クロネコ',ic:W3KU,h:'クロネコ「おい！ でぐちは おれが あける。てつだって やる！」<br>フテ猫「……ひとりで できる」<br><br>その とき、ねぶかが みを よじった。<b>ふとい ねっこが、こどもたちの うえに くずれて くる！</b>'},
  {t:'💥 とびこむ',ic:W3KU,pic:'w3:dive',h:'かんがえるより さきに、クロネコが とびこんで いた。<br>せなかで ねっこを うけとめ、ふたりを だきかかえる。<br><br>クロネコ「……いってえ。おい、なくな。ゆうしゃが きたんだぞ」'},
  {t:'⚔️ あと すこし',ic:W3FU,h:'フテ猫「……そっちは まかせた」<br>クロネコ「フン！ いわれなくても！」<br><br>ねぶかの まもりが ほどけた。<b>いまだ！</b>',b:'▶ たたかう'}],
  ()=>{f.w3res=1;const N=G.w3n;if(N){N.st=2;w3NebShield(false);}SFX.lvl&&SFX.lvl();w3Go();});}
function w3Bud(i){const N=G.w3n,q=w3p(...W3BUD[i]);if(!N||N.bud[i])return;N.bud[i]=1;const P=curPet(),E=G.petE,sx=E?E.x:G.player.x,sy=(E?E.y:G.player.y)-30;toast('🐉 '+((P&&P.name)||'ドラゴン')+'、いまだ！');
  G.w3fly={t:0,x0:sx,y0:sy,x1:q.x,y1:q.y-150,i};tone(420,.3,'sawtooth',.05,300);
  setTimeout(()=>{for(let k=0;k<30;k++)burst(q.x+rnd(-24,24),q.y-150+rnd(-24,24),k%2?'#ff9a2a':'#c8f06a',2);noise(.5,.2,900);G.shake=.4;N.bud[i]=2;
    if(N.bud.every(b=>b===2)){N.st=4;w3NebShield(false);const m=w3Mob('w3neb');if(m){m.act={k:'tired',t:6};floatText(m.x,m.y-170,'いまだ！ はんげき！','#9fff9f',18);}banner('🔥 めが やけた！ ねぶかが よわったぞ！');}
    else toast('🌱 のこりの めは あと 1つ！');},1100);}
const _w3onKill=onKill;
onKill=function(type,x,y,elite,mine,xm){if(/^w3/.test(type))G.w3killT=performance.now();_w3onKill(type,x,y,elite,mine,xm);const f=S&&S.mq&&S.mq.f;if(!f)return;
  if(type==='w3kiba'&&!f.w3kiba)setTimeout(()=>c2Pages([{t:'🐗 オオキバを たおした！',ic:W3KU,h:'クロネコ「どうだ！ さいごの いちげきは おれだぞ！」<br>フテ猫「……ちがう。ぼくだ」<br>クロネコ「おれだ！」<br><br>「<b>え〜ん……</b>」<br><br>もりの おくから、なきごえが はっきり きこえた。ふたりは かおを みあわせた。',b:'▶ おくへ いそぐ'}],()=>{f.w3kiba=1;S.hp=maxHp();S.mp=maxMp();toast('❤️ ひとやすみして げんきに なった！');w3Go();}),1200);
  if(type==='w3neb'&&!f.w3neb){G.w3n=null;setTimeout(()=>c2Pages([
    {t:'🌳 ねぶかが しずまった',ic:'🌳',h:'ねぶかは、ふかい いきを ひとつ ついて、ただの ふるい 木に もどった。<br><br>あしもとに、ちいさな わかばが でて いる。'},
    {t:'🌳 ねぶかが しずまった',ic:w3Face('lulu'),h:'ルル「あのね。ねぶかは、もりで けんかを する こえが、うるさかったんだって」<br>ソラ「おとなたちが もりの はしで、いつも どなって いたから」<br><br>ルル「ね、こっち きて。<b>ひみつの ばしょ</b>、おしえて あげる」',b:'▶ ついて いく'}],()=>{f.w3neb=1;S.hp=maxHp();w3Go();}),1500);}};

/* ---------- 会話・できごと ---------- */
function w3Say(t,ic,h,b,pic){c2Say(t,ic,h,b||'<div style="text-align:right;margin-top:6px"><button class="big" data-act="cancel">▶ わかった</button></div>',pic);}
function w3Intro(){const f=W3F();f.w3op=1;saveGame(true);c2Pages([
  {t:'📖 これまでの おはなし',ic:W3FU,h:'フテ猫は、<b>まおうの こ</b>。ゆきの ひに、<b>おじいさん</b>に ひろわれた。<br><br>まおうの けらいだった <b>してんのう</b>は、いまは なかま。フテ猫は、にんげんも まぞくも まもって、まちの みんなと なかなおり した。<br><br>でも、うみや ゆきやまの むこうの <b>3つの くに</b>は、まだ フテ猫を しらない。'},
  {t:'🌸 だい3しょう',ic:W3FU,pic:'w3:title',h:'<b style="color:#d0601a;font-size:18px">まおうの こと ゆうしゃの ゆめ</b><br><br>にんげんと まぞくが、おなじ まちで くらしはじめて、はじめての はる。<br>けんかは、もう ない。でも、よく しらない ひとは、まだ ちょっと こわい。'},
  {t:'🏠 おじいさんの いえ',ic:C2OJI_IC,h:'おじいさん「おうさまが、まちの ひろばで だいじな しらせが あるそうだ。いって みたら どうだ」<br>フテ猫「……べつに、いい」<br>おじいさん「<b>くろい ねこの こ</b>も、はしって いったぞ」<br>フテ猫「……ちょっと みて くる」<br><br>おじいさん「ゆうめしは ふたりぶん つくっとく」',b:'▶ ひろばへ いく'}],()=>{G.goalHtml='';toast('📜 まちの ひろばへ いこう');});}
function w3Plaza(){const f=W3F();c2Pages([
  {t:'👑 ひろばの しらせ',ic:w3Face('king'),h:'おうさま「みなのもの、よく あつまった！<br>この たいりくには、わしらの ほかに <b>みっつの くに</b>が ある。<br>きたの <b>こおりの くに</b>。ひがしの <b>うみの れんごう</b>。きたひがしの <b>きかいの ていこく</b>じゃ」',pic:'w3:map'},
  {t:'🛡️ ゆうしゃの たて',ic:w3Face('king'),pic:'w3:island',h:'おうさま「むかし、たいりくを まもった『<b>ゆうしゃの たて</b>』は、くにどうしの けんかで <b>よっつに われた</b>。<br>かけらは、よっつの くにに ひとつずつ ある。くにの ひとが『この ひとこそ』と おもった ものに だけ わたされる。<br><br>よっつを しまで ひとつに した ものを、<b>だいりくの ゆうしゃ</b>と みとめる！」'},
  {t:'🙋 ふたつの て',ic:W3KU,pic:'w3:plaza',h:'クロネコ「はいはいはい！ おれ！ おれが なる！ ゆうしゃに なる！」<br><br>とびはねる クロネコの となりで、フテ猫も、すこし おくれて てを あげた。'},
  {t:'🌑 だれかの こえ',ic:'🌑',h:'その とき、ひとごみの なかから こえが した。<br><br><b style="font-size:17px">「まおうの こに、ゆうしゃは むりだ！」</b><br><br>ひろばが しずかに なった。だれの こえかは、わからない。<br>……クロネコだけが、そっぽを むいて いる。その ては、マントの すそを、ぎゅっと にぎって いた。'},
  {t:'🌑 ひそひそ',ic:w3Face('mina'),h:'ミーナ「フテ猫は、まちを まもって くれたよ！」<br>パンやの おばさん「そうだよ！ いい こだよ！」<br><br>でも、うしろの ほうで だれかが つづける。<br>「<b>いつか、まおうに なるらしいよ</b>」「みんな いってるよ」<br><small>「……しらない こが、くる……」</small><br><br>ひそひそ、ひそひそ。<b>まめつぶほどの くろい かげ</b>が、あしもとで すこし ふくらんだ。'},
  {t:'🐾 しょうぶだ',ic:W3KU,h:'クロネコ「きいたか、フテ猫。どっちが さきに かけらを あつめるか、しょうぶだ！」<br>フテ猫「……しょうぶは しない。ぼくは、ぼくで いく」<br>クロネコ「フン！ まけるのが こわいんだろ！」<br><br>クロネコは、いちばんに かけだして いった。',b:'▶ いえに かえる'}],()=>{f.w3plaza=1;w3Go();});}
function w3Night(){const f=W3F();if(f.w3night)return;c2Pages([
  {t:'🌙 その よる',ic:C2OJI_IC,pic:'w3:night',h:'おじいさん「ゆうしゃに、なりたいのか」<br>フテ猫「……わからん」<br>おじいさん「じゃあ、どうして てを あげた？」'},
  {t:'🌙 その よる',ic:W3FU,h:'フテ猫は、スープの さらを みて いた。<br><br>「……ぼくは、ゆきの なかで <b>みつけて もらった</b>。<br>　こんどは、<b>みつける ほうに なる</b>」<br><br>おじいさんは なにも いわずに、スープを もう いっぱい よそった。'},
  {t:'🚪 とを たたく おと',ic:w3Face('mina'),h:'ドンドンドン！<br><br>ミーナ「たいへん！ ソラと ルルが、<b>にしの もり</b>から かえって こないの！<br>まちの ひとは『まぞくが つれて いった』って。まぞくの ひとは『にんげんが いじめたんだ』って。みんな どなって ばっかりで、だれも さがしに いかないの！」'},
  {t:'🚪 おじいさん',ic:C2OJI_IC,h:'おじいさん「フテ猫。<b>よく みるんじゃ。いま、だれが たすけを まっとるか</b>」<br><br>フテ猫は、しんぶんの かぶとを かぶりなおした。<br>「……いって くる」',b:'▶ にしの もりへ'}],()=>{f.w3night=1;S.hp=maxHp();S.mp=maxMp();w3Go();});}
const _w3homeEnter=c2HomeEnter;
c2HomeEnter=function(){if(!c2InHome())return;const st=mqStep();if(st==='w3_home')return void setTimeout(w3Night,600);if(st==='w3_dinner')return void setTimeout(w3Dinner,600);};
c2OjiiTalk=function(){const st=mqStep();const t=st==='w3_plaza'?'「おうさまの しらせは まちの ひろばだ。ゆうめしは ふたりぶん つくっとく」':/^w3_(go|cry|kiba|neb)$/.test(st)?'「なきごえは、よく きけば きこえる。あせらんで いい」':/^w3_(land|field|site|table)$/.test(st)?'「むらを つくって おるのか。テーブルは、ながい ほうが いいぞ」':'「どこへ いっても、ゆうめしは ふたりぶん つくっとく」';w3Say('👴 おじいさん',C2OJI_IC,'おじいさん'+t);};
function w3Gate(){const f=W3F();c2Pages([
  {t:'🌲 ささやきの もり',ic:W3KU,pic:'w3:forest',h:'もりの いりぐちに、クロネコが たって いた。<br><br>クロネコ「おそいぞ。おれは もう、なかに はいって みた」<br>フテ猫「……それで？」<br>クロネコ「……みちが、ぐるぐるで、もどって きた」'},
  {t:'👂 なきごえ',ic:W3FU,h:'フテ猫は、めを とじた。<br><br>……え〜ん……<br><br>「<b>なきごえが する。きこえる ほうへ いけば いい</b>」<br>クロネコ「フン！ いま おれも そう いおうと してた！」<br><br><small>💡 わかれみちでは「👂 みみを すます」。「え〜ん」と きこえる みちを すすもう</small>',b:'▶ もりへ はいる'}],()=>{f.w3gate=1;w3Go();});}
function w3Listen(i){const F0=W3FORK[i];G.w3ear={i,t:7};G.player.dir='down';toast('👂 みみを すまして いる……');const ok=F0.ex.find(e=>e.ok),p=G.player,pan=ok.x*TS<p.x?-1:1;[0,900,1900].forEach(ms=>setTimeout(()=>{w3Cry(pan);},ms));}
function w3Cry(){tone(620,.32,'sine',.05,-170);setTimeout(()=>tone(560,.42,'sine',.045,-200),330);}
function w3Base(){const f=W3F();c2Pages([
  {t:'🌿 ひみつの ばしょ',ic:w3Face('sora'),pic:'w3:base',h:'もりの おくに、ちいさな こやが あった。<br>なかには、ちいさな テーブルが <b>ひとつ</b>。いすが <b>ふたつ</b>。<br><br>ソラ「ふたりで つくったんだ。ここなら、いっしょに おやつが たべられるから」'},
  {t:'🌿 ひとつの テーブル',ic:w3Face('lulu'),h:'フテ猫「……まちでは、たべないのか」<br>ルル「だって、おとなは、にんげんと まぞくで、<b>べつべつの テーブル</b>なんだもん」<br><br>クロネコは、なにか いいかけて、だまった。'},
  {t:'👨‍👩‍👧 むかえに きた',ic:w3Face('sopapa'),h:'「ソラ！」「ルル！」<br>みちの むこうから、ふたつの かぞくが はしって きた。ミーナが つれて きたのだ。<br><br>ソラの おとうさん「あんたが、まもって くれたのか」<br>クロネコ「お、おれは べつに。からだが、かってに うごいただけだ」'},
  {t:'🛡️ ひとつめの かけら',ic:W3KU,pic:'w3:shard',h:'ルルの おかあさん「うちの くにの ひとに、きいて まわりました。みんな『この ひとこそ』って」<br><br>クロネコの てに、<b>ゆうしゃの たての かけら</b>が のった。うらに ことばが ほって ある。<br><b style="font-size:18px;color:#d0601a">「むかえに いく」</b><br><br>クロネコ「や……やった！ みたか、フテ猫！ ひとつめは おれだ！」<br>フテ猫「……みた。はやかった」'},
  {t:'👑 おうさまの たのみ',ic:w3Face('king'),h:'おうさま「フテ猫よ。この もりの むこうに、だれも つかって おらん <b>あれち</b>が ある。<br>そなたに まかせる。すきな ように、そだてて みよ」<br><br>フテ猫は、ふたつの いすを みた。<br>「……<b>ながい テーブル</b>が いる」',b:'▶ きたの あれちへ'}],()=>{f.w3base=1;gainGold(500);SFX.lvl&&SFX.lvl();w3Go();});}
/* むらづくり */
const W3CLR=[[-31,-55,'岩'],[-26,-52,'草'],[-13,-55,'岩'],[-17,-51,'草'],[-30,-44,'草'],[-12,-44,'岩']],W3SOIL=[[-33,-51],[-31,-51],[-33,-49],[-31,-49]];
const W3SITE=[{x:-32,y:-56,n:'もりの ちかく',d:'🌲 すずしくて しずか'},{x:-22,y:-57,n:'まんなか',d:'🏡 みんなが あつまりやすい'},{x:-12,y:-56,n:'ひあたりの おか',d:'☀️ せんたくものが よく かわく'}];
function w3ClrN(){const f=W3F();return W3CLR.filter((q,i)=>f['w3cl'+i]).length;}
function w3SoilN(){const f=W3F();return W3SOIL.filter((q,i)=>(f['w3so'+i]|0)>=2).length;}
const w3TablePos=()=>w3p(-22,-49);
function w3SiteAsk(i){const s=W3SITE[i];w3Say('🏡 さいしょの いえ',W3FU,`ここは「<b>${s.n}</b>」。<br>${s.d}<br><br>ここに さいしょの いえを たてる？`,`<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px"><button class="big gray" data-act="cancel">ほかも みる</button><button class="big" data-w3site="${i}">🔨 ここに たてる</button></div>`);}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-w3site]');if(!b||!S)return;const i=+b.dataset.w3site,f=W3F();if(f.w3site)return;f.w3site=i+1;closePanel();const q=w3p(W3SITE[i].x,W3SITE[i].y);for(let k=0;k<14;k++)setTimeout(()=>{burst(q.x+rnd(-50,50),q.y-rnd(0,90),'#e8d0a0',4);if(k%3===0)tone(300+k*20,.08,'square',.04);},k*90);if(Math.abs(G.player.x-q.x)<90&&G.player.y<q.y+6&&G.player.y>q.y-90)G.player.y=q.y+34;
  setTimeout(()=>{SFX.lvl&&SFX.lvl();banner('🏡 さいしょの いえが たった！');toast('👨 ソラの おとうさん：「となりに、ルルの うちも たてよう」');},1300);setTimeout(w3Go,2600);});
function w3Table(){const f=W3F();f.w3table=1;saveGame(true);const q=w3TablePos();burst(q.x,q.y-10,'#ffe28a',26);SFX.open&&SFX.open();setTimeout(()=>c2Pages([
  {t:'🍲 ながい テーブル',ic:W3FU,pic:'w3:table',h:'まんなかに、ながい ながい テーブルを ひとつ おいた。<br><br>ソラと ルルは、まんなかに ならんで すわった。<br>……でも、おとなたちは、<b>はしと はし</b>に わかれて すわった。'},
  {t:'🍲 まぜこぜの むら',ic:w3Face('rumama'),h:'ルルの おかあさん「あの……しおを、とって いただけますか」<br>ソラの おとうさん「あ、ああ。どうぞ」<br><br>しおの つぼが、ながい テーブルの うえを、てから てへ はこばれて いった。<br><br>フテ猫「……いまは、それで いい」'},
  {t:'🪧 むらの なまえ',ic:w3Face('sora'),h:'ソラ「この むら、なんて なまえ？」<br>ルル「にんげんも まぞくも、まぜこぜだから……」<br><br><b style="font-size:20px;color:#d0601a">「まぜこぜの むら」</b><br><br>フテ猫の くにの、さいしょの むらが できた！',b:'▶ おじいさんの いえに かえる'}],()=>{f.w3vil=1;gainExp(Math.round(needExp(S.lv|0)*.4));w3Go();}),700);}
function w3Dinner(){const f=W3F();if(f.w3din)return;c2Pages([
  {t:'📜 ふるい てがみ',ic:'👴',pic:'w3:letter',h:'いえには、ゴブじいが きて いた。<br><br>ゴブじい「わかさま。おしろの <b>ゆかの した</b>から、こんな ものが でて きました。<br>むかしの まぞくの もじ。わしにも、もう よめませぬ」<br><br>フテ猫は、てがみを ひらいて みた。<b>ひとつも よめない。</b><br>でも、なぜか すてられなくて、かぶとの うちがわに しまった。'},
  {t:'🍱 ふたつの べんとう',ic:C2OJI_IC,pic:'w3:bento',h:'おじいさん「たびに でるなら、べんとうだ」<br>フテ猫「……ふたつ ある」<br>おじいさん「<b>ひとつは、あの くろいのに</b>」<br><br>とを あけると、クロネコが いた。<br>クロネコ「い、いらねー！ とおりかかっただけだ！」<br><br>……そう いって、クロネコは べんとうを <b>しっかり もって</b> いった。'},
  {t:'🐑 きたからの てがみ',ic:'🐑',pic:'w3:sheep',h:'つぎの あさ。<br>げんかんの まえに、いっぴきの <b>ひつじ</b>が いた。くびに、くしゃくしゃの かみが むすんで ある。<br><br>「<b style="font-size:19px">おねがい、たす</b>」<br><br>じは、そこで おわって いた。<br><b>つづきを、かくのを やめたのだ。</b>'},
  {t:'🐑 きたの くにへ',ic:W3FU,h:'フテ猫「……『たす』の つぎは？」<br>おじいさん「さあな。きいて くるしか ないだろうな」<br><br>ひつじは、きたの ほうを むいて、めえ、と ないた。<br><br>フテ猫「……いって くる」<br>おじいさん「ゆうめしは、ふたりぶん つくっとく」',b:'▶ つづく'}],()=>{f.w3din=1;w3Go();w3EndCard();});}
function w3EndCard(){SFX.lvl&&SFX.lvl();shiPop(c2Pic('w3:sheep')+'<div style="font-size:20px;color:#ffd23f">だい1わ「ふたつの べんとう」 おしまい</div><div style="font-size:14px;margin-top:6px;font-weight:normal;line-height:1.7">つぎの おはなし：だい2わ<br><b>「たすけて」が いえない くに</b><br>ゆきの くにで、だれかが まって いる。<br><br><small>きたへ むかおう。まぜこぜの むらの きたの みちが、ゆきの くにへ つづいて いる</small></div>','#ffb050',14000);}

/* ---------- クエスト ---------- */
const W3N=(k,n)=>({x:0,y:0,n});
MQ.length=0;
MQ.push({n:'ふたつの べんとう',steps:[
 {id:'w3_plaza',t:()=>'さいしょの まちの ひろばへ いこう',h:'おうさまの しらせを ききに いこう。まちの まんなか、ふんすいの みぎうえだよ',nav:()=>Object.assign({},w3p(77,31),{n:'👑 ひろばの おうさま'}),ok:()=>!!W3F().w3plaza},
 {id:'w3_home',t:()=>'おじいさんの いえに かえろう',h:'もう ゆうがた。ゆうめしの じかんだ',nav:()=>c2OjNav(),ok:()=>!!W3F().w3night},
 {id:'w3_go',t:()=>'にしの「ささやきの もり」へ いそごう',h:'おじいさんの いえの まえの みちを、にしへ すこし',nav:()=>G.scene==='in'?null:Object.assign({},w3p(-22,31),{n:'🌲 ささやきの もり'}),ok:()=>!!W3F().w3gate},
 {id:'w3_cry',t:()=>'なきごえの する みちを すすもう（わかれみち '+Math.min(3,w3ForkN())+'/3）',h:'わかれみちで「👂 みみを すます」と、みちごとに きこえる おとが わかるよ。「え〜ん」の ほうへ',nav:()=>{if(G.scene==='in')return null;const i=w3ForkN();const q=W3P[['g1','g2','g3'][Math.min(2,i)]];return w3d(w3p(...q),150)?null:Object.assign({},w3p(...q),{n:'👂 わかれみち'});},ok:()=>!!W3F().w3cry},
 {id:'w3_kiba',t:()=>'オオキバを たおそう',h:'とっしんの まえに、あかい せんが でる。よこへ よけて こうげき！ クロネコも いっしょに たたかうよ',nav:()=>{const m=w3Mob('w3kiba');return Object.assign(m?{x:m.x,y:m.y}:w3p(...W3P.mid),{n:'🐗 オオキバ'});},ok:()=>!!W3F().w3kiba},
 {id:'w3_neb',t:()=>{const N=G.w3n;return !N?'もりの おくへ すすもう':N.st===1?'「え〜ん」と きこえる かごを 🔥で やこう':N.st===3?'たかい めを ドラゴンで やこう（'+N.bud.filter(b=>b).length+'/2）':'ねぶかを たおそう';},h:'ふるい 木の まもの「ねぶか」が、こどもたちを とじこめて いる',nav:()=>{const N=G.w3n;if(N&&(N.st===1||N.st===3))return null;return Object.assign({},w3p(...W3P.arena),{n:'🌳 ねぶか'});},ok:()=>!!W3F().w3neb},
 {id:'w3_base',t:()=>'こどもたちの「ひみつの ばしょ」へ',h:'ねぶかの うしろの みちを きたへ',nav:()=>Object.assign({},w3p(...W3P.base),{n:'🌿 ひみつの ばしょ'}),ok:()=>!!W3F().w3base},
 {id:'w3_land',t:()=>'あれちを きりひらこう（'+w3ClrN()+'/'+W3CLR.length+'）',h:'もりの きたの あれち。いわを くだき、くさを かろう',nav:()=>{const f=W3F(),i=W3CLR.findIndex((q,k)=>!f['w3cl'+k]);return i<0?null:Object.assign({},w3p(W3CLR[i][0],W3CLR[i][1]),{n:W3CLR[i][2]==='岩'?'🪨 おおきな いわ':'🌿 のびた くさ'});},ok:()=>w3ClrN()>=W3CLR.length},
 {id:'w3_field',t:()=>'はたけを つくろう（'+w3SoilN()+'/'+W3SOIL.length+'）',h:'たがやして、たねを まこう。しょくぶつには「みず・ひかり・くうき」が いるよ',nav:()=>{const f=W3F(),i=W3SOIL.findIndex((q,k)=>(f['w3so'+k]|0)<2);return i<0?null:Object.assign({},w3p(...W3SOIL[i]),{n:'🌱 はたけ'});},ok:()=>w3SoilN()>=W3SOIL.length},
 {id:'w3_site',t:()=>'さいしょの いえを たてる ばしょを きめよう',h:'たてふだが 3つ。すきな ところを えらんでね',nav:()=>null,ok:()=>!!W3F().w3site},
 {id:'w3_table',t:()=>'ながい テーブルを まんなかに おこう',h:'むらの まんなかの しるしの ところ',nav:()=>Object.assign({},w3TablePos(),{n:'🍲 テーブルを おく ばしょ'}),ok:()=>!!W3F().w3vil},
 {id:'w3_dinner',t:()=>'おじいさんの いえに かえろう',h:'もりの みちを みなみへ。🐴 ばしゃや ワープも つかえるよ',nav:()=>c2OjNav(),ok:()=>!!W3F().w3din},
 {id:'w3_end',t:()=>'🎉 だい1わ「ふたつの べんとう」 おしまい！',h:'つぎは だい2わ「たすけて」が いえない くに',nav:()=>null,ok:()=>typeof W3_2!=='undefined'}]});
function w3ForkN(){const f=W3F();return (f.w3f1?1:0)+(f.w3f2?1:0)+(f.w3f3?1:0);}

/* ---------- 毎フレーム ---------- */
function w3Tick(dt){if(!S||!S.mq||!G.playing)return;const f=W3F(),st=mqStep(),p=G.player;w3KuTick(dt);
  if(G.w3ear){G.w3ear.t-=dt;if(G.w3ear.t<=0)G.w3ear=null;}
  if(G.w3fly){G.w3fly.t+=dt;if(G.w3fly.t>1.2)G.w3fly=null;}
  if(!f.w3op&&!G.c2pg&&G.scene==='out'&&!panelState){G.w3opT=(G.w3opT||0)+dt;if(G.w3opT>.9){w3Intro();}}
  if(G.scene!=='out'||G.dead){if(G.dead&&G.w3n){G.w3n=null;G.monsters=G.monsters.filter(m=>m.type!=='w3neb');}return;}
  const tx=p.x/TS,ty=p.y/TS;
  if(st==='w3_cry'){
    // せいかいの みちを とおったら つぎの わかれみちへ
    if(!f.w3f1&&tx>-15&&ty<21&&ty>12){f.w3f1=1;w3Right();}
    else if(f.w3f1&&!f.w3f2&&tx<-17&&ty<13&&ty>5){f.w3f2=1;w3Right();}
    else if(f.w3f2&&!f.w3f3&&tx>-28&&tx<-19&&ty<6){f.w3f3=1;w3Right();}
    if(f.w3f3&&ty<5.2){f.w3cry=1;w3Go();return;}
    const wrong=[[!f.w3f1&&tx<-29&&ty>17,0],[!f.w3f1&&Math.abs(tx+22)<4&&ty<18.5&&ty>14,1],[f.w3f1&&!f.w3f2&&tx>-16&&ty<7,2],[f.w3f2&&!f.w3f3&&tx<-31&&ty<13&&ty>5,3]].find(w=>w[0]);
    if(wrong){if(G.w3wr!==wrong[1]){G.w3wr=wrong[1];toast('🍃 なきごえが とおく なった……。もどって、もういちど みみを すまそう');for(let k=0;k<2;k++){const m=spawnMob('morislime',p.x+rnd(-60,60),p.y-40,'w3wood',{});if(m){m.state='chase';}}}}else G.w3wr=null;}
  if(st==='w3_kiba'&&!w3Mob('w3kiba')&&!f.w3kiba&&w3d(w3p(...W3P.mid),230)&&!G.c2pg&&!G.w3kT&&!w3JustWon()){G.w3kT=1;c2Pages([{t:'🐗 なにか くる！',ic:W3KU,h:'ドドドドド……！<br><br>クロネコ「うわっ、でかい！ <b>オオキバ</b>だ！」<br>フテ猫「……とおして くれそうに ない」<br>クロネコ「なら、たおすまでだ！ おれが さきだ！」',b:'▶ たたかう'}],()=>{w3BossUp('w3kiba',-24,-2,32);setTimeout(()=>{G.w3kT=0;},1500);});}
  if(st==='w3_neb'&&!w3Mob('w3neb')&&!f.w3neb&&!G.w3n&&ty<-7&&w3d(w3p(-22,-10),260)&&!G.c2pg&&!G.w3nT&&!w3JustWon()){G.w3nT=1;c2Pages([{t:'🌳 ふるい 木',ic:'🌳',pic:'w3:neb',h:'もりの おくの ひろばに、みたことの ない ほど おおきな 木が あった。<br>ねっこが、いきものの ように うごいて いる。<br><br>「……<b>うるさい</b>……。みんな、うるさい……」<br><br>木の めが、ひらいた。',b:'▶ たたかう'}],()=>{w3NebInit();if(f.w3res){G.w3n.st=2;}const m=w3BossUp('w3neb',-22,-13,50);if(m&&f.w3res)m.hp=Math.round(m.maxHp*.68);setTimeout(()=>{G.w3nT=0;},1500);});}
  if(G.w3n&&!w3Mob('w3neb')&&!f.w3neb&&!G.w3nT)G.w3n=null;
  if(G.w3n&&G.w3n.st===1){G.w3n.t+=dt;if(G.w3n.t>3.2){G.w3n.t=0;w3Cry();}}
}
function w3Right(){SFX.harvest&&SFX.harvest();toast('👂 なきごえが ちかく なった！（'+w3ForkN()+'/3）');w3Go();}
const _w3c2Tick=c2Tick;
c2Tick=function(){try{_w3c2Tick();}catch(e){if(!G._w3e){G._w3e=1;console.warn('c2Tick',e);}}};
const _w3update=update;
update=function(dt){_w3update(dt);try{w3Tick(dt);}catch(e){if(!G._w3t){G._w3t=1;console.warn('w3Tick',e);}}};

/* ---------- ボタン ---------- */
function w3Action(){if(!S||!S.mq||G.scene!=='out')return null;const f=W3F(),st=mqStep(),p=G.player;
  if(st==='w3_plaza'&&w3d(w3p(77,30),84))return {l:'👑 はなしを きく',f:w3Plaza};
  if((st==='w3_home'||st==='w3_dinner')&&w3d(c2OjDoor(),70))return {l:'🏠 おじいさんの いえ',f:enterOjii};
  if(st==='w3_go'&&(w3d(KU,100)||w3d(w3p(-22,30),84)))return {l:'💬 クロネコ',f:w3Gate};
  if(st==='w3_cry'){const i=Math.min(2,w3ForkN());const k=['g1','g2','g3'][i];if(w3d(w3p(...W3P[k]),118)&&!G.w3ear)return {l:'👂 みみを すます',f:()=>w3Listen(i)};}
  const N=G.w3n;
  if(N&&N.st===1)for(let i=0;i<3;i++)if(!N.burn[i]&&w3d(w3p(...W3CAGE[i]),66))return {l:'🔥 かごを やく',f:()=>w3Burn(i)};
  if(N&&N.st===3)for(let i=0;i<2;i++)if(!N.bud[i]&&w3d(w3p(...W3BUD[i]),84))return {l:'🐉 ドラゴンを よぶ',f:()=>w3Bud(i)};
  if(st==='w3_base'&&w3d(w3p(...W3P.base),110))return {l:'💬 ソラと ルル',f:w3Base};
  if(st==='w3_land')for(let i=0;i<W3CLR.length;i++){const q=w3p(W3CLR[i][0],W3CLR[i][1]);if(!f['w3cl'+i]&&w3d(q,58))return {l:W3CLR[i][2]==='岩'?'⛏️ いわを くだく':'🌿 くさを かる',f:()=>{const rock=W3CLR[i][2]==='岩';G.w3hit=G.w3hit||{};const n=G.w3hit[i]=(G.w3hit[i]|0)+1;useTool(rock?'dig':'sword',Math.floor(q.x/TS),Math.floor(q.y/TS));faceTo(q.x,q.y);burst(q.x,q.y-12,rock?'#b0a898':'#8fd06a',10);noise(.12,.12,rock?500:1500);if(n>=(rock?3:2)){f['w3cl'+i]=1;addItem(rock?'stone':'wood',rock?4:2);floatText(q.x,q.y-40,'きれいに なった！','#c8ff9a',14);w3Go();}}};}
  if(st==='w3_field')for(let i=0;i<W3SOIL.length;i++){const q=w3p(...W3SOIL[i]);const v=f['w3so'+i]|0;if(v<2&&w3d(q,46))return {l:v?'🌱 たねを まく':'⛏️ たがやす',f:()=>{useTool(v?'seed':'dig',W3SOIL[i][0],W3SOIL[i][1]);faceTo(q.x,q.y);f['w3so'+i]=v+1;burst(q.x,q.y-4,v?'#8fe06a':'#8b5a2b',12);v?SFX.plant&&SFX.plant():SFX.till&&SFX.till();if(v&&w3SoilN()>=W3SOIL.length)setTimeout(()=>toast('🌱 ルル：「めが でたら、みずと ひかりと くうきを あげるんだよ」'),700);w3Go();}};}
  if(st==='w3_site')for(let i=0;i<3;i++)if(!f.w3site&&w3d(w3p(W3SITE[i].x,W3SITE[i].y+1),70))return {l:'🪧 ここを みる',f:()=>w3SiteAsk(i)};
  if(st==='w3_table'&&!f.w3table&&w3d(w3TablePos(),90))return {l:'🍲 テーブルを おく',f:w3Table};
  if(w3VilOn())for(const n of W3NPC){if(!n.on(st)||!n.n)continue;const q=w3NpcPos(n);if(w3d(q,50))return {l:'💬 '+n.n.replace(/^\S+ /,''),f:()=>w3Vtalk(n)};}
  return null;}
function w3Vtalk(n){const end=W3F().w3vil;const T0={sora:end?'「ルルと ならんで たべるの、もう ないしょじゃ ないんだ！」':'「てつだうよ！ ぼく、いしを はこべるよ」',lulu:end?'「おかあさんがね、ソラの おとうさんの パン、おいしいって いってた」':'「ここに、テーブル おくの？ ながいの？」',somama:end?'「ルルちゃんの おかあさんに、スープの つくりかたを おしえて もらったの」':'「ソラを みつけて くれて、ありがとうね」',rupapa:end?'「……ぼくらの つのを、こわがらずに みて くれる。それだけで、うれしいんだ」':'「ルルが、おせわに なりました。なにか、てつだわせて ください」',papa:end?'「……となりに すわるのは、まだ ちょっと てれくさくてな。あしたは、ひとつ ちかくに すわって みるよ」':'「ちからしごとなら まかせて くれ」',dmama:end?'「しおを とって もらった とき、てが ふれたんです。……あたたかい てでした」':'「まぞくの たねは、つきの ひかりでも よく そだつんですよ」'}[n.k];w3Say(n.n,w3Face(n.sh),T0||'……');}
const _w3act=c2Action;
c2Action=function(){const a=w3Action();if(a)return a;return _w3act();};

/* ---------- え を かく ---------- */
function w3Prop(c,k,x,y,w,fl){const im=w3Im('p_'+k);if(!im)return false;const h=w*im.naturalHeight/im.naturalWidth;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y-2,w*.42,Math.max(4,w*.09),0,0,7);c.fill();if(fl)c.filter=fl;c.drawImage(im,x-w/2,y-h+4,w,h);if(fl)c.filter='none';return true;}
function w3Layer(c,L){if(!S||!S.mq||G.scene!=='out')return;const p=G.player,f=W3F(),st=mqStep(),T0=G.t||0;const vis=q=>Math.abs(q.x-p.x)<G.vw*.75+160&&Math.abs(q.y-p.y)<G.vh*.75+260;const add=(q,fn,dy)=>{if(vis(q))L.push({y:q.y+(dy||0),f:fn});};
  if(KU.on)add(KU,()=>{drawAvatar0(c,'kuro',KU.x,KU.y,KU);w3Lbl(c,KU.x,KU.y-66,'クロネコ','#ffe28a',11);if(st==='w3_go')w3Mark(c,KU.x,KU.y-80);});
  for(const n of W3NPC){if(!n.on(st))continue;const q=w3NpcPos(n);add(q,()=>{w3Man(c,n.sh,q.x,q.y,n.h,w3d(q,200)?w3dirTo(q):'down');if(n.n&&w3d(q,170))w3Lbl(c,q.x,q.y-n.h-4,n.n,'#fff4c8',11);if((n.k==='king'&&st==='w3_plaza')||(n.k==='sora'&&st==='w3_base'))w3Mark(c,q.x,q.y-n.h-18);});}
  if(st==='w3_plaza'){const q=w3p(79,29);add(q,()=>w3HisoDraw(c,q.x,q.y,12));}
  // わかれみちの おと
  if(G.w3ear){const F0=W3FORK[G.w3ear.i];for(const e of F0.ex){const q=w3p(e.x,e.y);L.push({y:q.y+4000,f:()=>{const a=.6+.4*Math.sin(T0*4+e.x);c.globalAlpha=Math.min(1,G.w3ear?G.w3ear.t:1)*a+.25;const P0=w3p(...W3P[F0.k]);const dx=q.x-P0.x,dy=q.y-P0.y,hz=Math.abs(dx)>Math.abs(dy);const lx=p.x+(hz?Math.sign(dx)*Math.min(118,G.vw*.3):0),ly=p.y-30+(hz?0:Math.sign(dy)*(dy<0?62:80));w3Lbl(c,lx,ly,(hz?(dx<0?'⬅️ ':'➡️ '):(dy<0?'⬆️ ':'⬇️ '))+(e.ok?'え〜ん…':e.s),e.ok?'#9fe0ff':'#e8e0c8',e.ok?17:15);c.globalAlpha=1;}});}}
  // ねぶか
  if(!f.w3neb&&!w3Mob('w3neb')){const q=w3p(-22,-13);add(q,()=>{const B=BOSSIMG.w3neb;if(B){const m=B.s['x3neb0'];const w=320*.8,h=320*.8;c.drawImage(B.img,m[0],m[1],m[2],m[3],q.x-w/2,q.y-h+3,w,h);}});}
  if(f.w3neb){const q=w3p(-22,-13);add(q,()=>{w3Prop(c,'stump',q.x+90,q.y-8,120)||0;});}
  const N=G.w3n;
  if(N&&N.st===1)W3CAGE.forEach((g,i)=>{const q=w3p(...g);add(q,()=>{if(N.burn[i]){w3Prop(c,'cage_open',q.x,q.y,92);return;}if(!w3Prop(c,'cage',q.x+(i===N.cry?Math.sin(T0*9)*1.2:0),q.y,92)){c.fillStyle='#6a4a2a';c.fillRect(q.x-30,q.y-60,60,60);}const s=i===N.cry?'え〜ん…':i%2?'ケケケ…':'ホー ホー';c.globalAlpha=.55+.45*Math.sin(T0*3+i*2);w3Lbl(c,q.x,q.y-86,s,i===N.cry?'#9fe0ff':'#e8e0c8',14);c.globalAlpha=1;});});
  if(N&&N.st===3)W3BUD.forEach((g,i)=>{if(N.bud[i]===2)return;const q=w3p(...g);add(q,()=>{if(!w3Prop(c,'bud',q.x,q.y,84)){c.strokeStyle='#4a7a2a';c.lineWidth=9;c.beginPath();c.moveTo(q.x,q.y);c.quadraticCurveTo(q.x+20,q.y-80,q.x,q.y-150);c.stroke();c.fillStyle='#c8408a';c.beginPath();c.arc(q.x,q.y-156,18,0,7);c.fill();}if(!N.bud[i])w3Lbl(c,q.x,q.y+16,'🐉 ここで よぶ','#ffe28a',12);});});
  if(G.w3fly){const w=G.w3fly,k=Math.min(1,w.t/1.05);L.push({y:p.y+3000,f:()=>{const x=w.x0+(w.x1-w.x0)*k,y=w.y0+(w.y1-w.y0)*k-Math.sin(k*Math.PI)*46;const g=c.createRadialGradient(x,y,2,x,y,26);g.addColorStop(0,'#fff6c0');g.addColorStop(.4,'#ff9a2a');g.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,26,0,7);c.fill();}});}
  // ひみつの ばしょ
  {const q=w3p(-26,-23);add(q,()=>w3Prop(c,'hut',q.x,q.y,150));const t=w3p(-22,-22);if(st!=='w3_base'||1)add(t,()=>w3Prop(c,'smalltable',t.x+58,t.y,64));}
  // むら
  W3CLR.forEach((g,i)=>{if(f['w3cl'+i])return;const q=w3p(g[0],g[1]);add(q,()=>{w3Prop(c,g[2]==='岩'?'rock':'weed',q.x,q.y,g[2]==='岩'?84:78);if(st==='w3_land')w3Lbl(c,q.x,q.y+14,g[2]==='岩'?'⛏️':'🌿','#fff',13);});});
  W3SOIL.forEach((g,i)=>{const v=f['w3so'+i]|0;if(!v&&st!=='w3_field')return;const q=w3p(...g);add(q,()=>{c.fillStyle=v?'#6e4626':'rgba(110,70,38,.28)';c.strokeStyle=v?'#4e3018':'rgba(80,50,20,.5)';c.lineWidth=2;c.beginPath();c.roundRect(q.x-26,q.y-34,52,42,8);c.fill();c.stroke();if(v){c.strokeStyle='#54341a';for(let k=0;k<3;k++){c.beginPath();c.moveTo(q.x-20,q.y-25+k*12);c.lineTo(q.x+20,q.y-25+k*12);c.stroke();}}if(v>=2){const im=w3Im('p_sprout');if(im)for(const [a,b] of [[-13,-12],[9,-12],[-13,6],[9,6]]){c.drawImage(im,q.x+a-9,q.y+b-18,20,20*im.naturalHeight/im.naturalWidth);}}},-40);});
  if(st==='w3_site'&&!f.w3site)W3SITE.forEach((s0,i)=>{const q=w3p(s0.x,s0.y);add(q,()=>{if(Math.hypot(p.x-q.x,p.y-q.y)<150){c.save();c.globalAlpha=.42+.12*Math.sin(T0*3);w3Prop(c,'house',q.x,q.y,170);c.restore();}w3Prop(c,'sign',q.x,q.y,58);w3Lbl(c,q.x,q.y+16,s0.n,'#ffe28a',12);});});
  if(f.w3site){const s0=W3SITE[f.w3site-1],q=w3p(s0.x,s0.y);add(q,()=>w3Prop(c,'house',q.x,q.y,170));}
  if(f.w3table){const q=w3TablePos();add(q,()=>w3Prop(c,'table',q.x,q.y+10,230),-6);}
  else if(st==='w3_table'){const q=w3TablePos();add(q,()=>{c.strokeStyle='rgba(255,220,120,.9)';c.setLineDash([8,6]);c.lineWidth=3;c.strokeRect(q.x-100,q.y-26,200,40);c.setLineDash([]);w3Lbl(c,q.x,q.y-34,'🍲 ここに テーブル','#ffe28a',13);},-30);}
  if(f.w3vil){const q=w3p(-19,-41);add(q,()=>{w3Prop(c,'sign',q.x,q.y,62);w3Lbl(c,q.x,q.y-60,'まぜこぜの むら','#ffe28a',12);});}
}
const _w3castleL=c2CastleL;
c2CastleL=function(c,L){try{w3Layer(c,L);}catch(e){if(!G._w3d){G._w3d=1;console.warn('w3Layer',e);}}_w3castleL(c,L);};
/* 当たり判定：いえ・テーブル・ねぶか・いわ */
const _w3solid=isSolid;
isSolid=function(tx,ty){if(S&&S.ch3&&S.mq&&tx<=-6&&tx>=-39&&ty<=-2&&ty>=-62){const f=S.mq.f||{};
    if(f.w3site){const s0=W3SITE[f.w3site-1];if(tx>=s0.x-2&&tx<=s0.x+2&&ty>=s0.y-2&&ty<=s0.y)return true;}
    if(f.w3table&&ty===-49&&tx>=-25&&tx<=-20)return true;
    if(ty<=-23&&ty>=-24&&tx>=-28&&tx<=-24)return true;
    if(!f.w3neb&&ty>=-17&&ty<=-14&&tx>=-24&&tx<=-20)return true;
    if(!f.w3kiba&&ty===-5&&tx>=-27&&tx<=-18)return true;
    for(let i=0;i<W3CLR.length;i++)if(!f['w3cl'+i]&&W3CLR[i][2]==='岩'&&tx===W3CLR[i][0]&&ty===W3CLR[i][1])return true;}
  return _w3solid(tx,ty);};

/* ---------- まけたとき：ちかくで やりなおす（おかねは へらない） ---------- */
function w3Resp(st){return st==='w3_neb'?[[-24,2],'クロネコに ひっぱられて、すこし まえの ひろばで めが さめた…']:st==='w3_cry'||st==='w3_kiba'?[[-24,9],'クロネコに ひっぱられて、わかれみちで めが さめた…']:[[-4,30],'おじいさんの いえの まえで めが さめた…'];}
die=function(){G.dead=true;G.player.boat=false;SFX.hurt();G.shots=[];G.warns=[];const st=mqStep(),f=$('fade');f.textContent='たおれてしまった…';f.style.opacity=1;
  setTimeout(()=>{const p=G.player;S.hp=maxHp();S.mp=maxMp();p.kbx=p.kby=0;G.visit=null;G.landOf=null;G.scene='out';S.inside=false;showInHud(false);G.monsters=G.monsters.filter(m=>m.type!=='w3kiba'&&m.type!=='w3neb'&&m.minion!=='w3neb');G.w3n=null;G.w3kT=G.w3nT=0;
    const [t,msg]=w3Resp(st);
    const [fx,fy]=freeNear(t[0],t[1]);p.x=fx*TS+16;p.y=fy*TS+20;p.dir='up';p.inv=2;G.cam.x=p.x-G.vw/2;G.cam.y=p.y-G.vh/2;G.monsters.forEach(m=>{m.state='idle';m.ang=0;});f.textContent=msg;setTimeout(()=>{f.style.opacity=0;G.dead=false;saveGame(true);if(st==='w3_neb'||st==='w3_kiba')toast('💡 あかい しるしが でたら はなれよう。どうぐの くすりも つかえるよ');},1500);},1300);};

/* ---------- 音楽：ボスの ときは たたかいの きょく ---------- */
const _w3mus=musSpecial;
musSpecial=function(){if(w3Mob('w3neb'))return 'res';return _w3mus();};
window.__w3={KU,w3Shift,c2OjNav,leaveHome:exitHouse,W3P,W3FORK,W3CAGE,W3BUD,W3CLR,W3SOIL,W3SITE,w3p,w3Action,w3Mob,get N(){return G.w3n;},G,get S(){return S;},mqStep,c2PgNext,doAction,findAction,dealDamage,closePanel,tiles,objs,idx,isSolid,render,update,startGame,newState,saveGame};
/* きけんの しるしの 色は 'r,g,b' で かく きまり。'#rrggbb' で わたされたら なおす */
{const a=addWarn;addWarn=function(w){const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(w.col||'');if(m){const h=m[1].length===3?[...m[1]].map(c=>c+c).join(''):m[1];w.col=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).join(',');}return a(w);};}
/* v3.52 スマホ：クエストの はこの うえからでも ゆびを すべらせて あるける。ボスせんの ときは はこを ちいさく する */
{const st=document.createElement('style');st.textContent='body.w3bt #goal small:not(.dir),body.w3bt #goal img{display:none}#actBtn.l2{font-size:12px;line-height:1.2}#actBtn.l3{font-size:10.5px;line-height:1.15;padding:0 4px}@media (max-height:430px){#actBtn.l2{font-size:11px}#actBtn.l3{font-size:9.5px;padding:0 3px}}';document.head.appendChild(st);
 let id=null,sx=0,sy=0,dragT=0;
 /* はこの なかの 文字は あるくたびに かきかわる。きえた 文字の うえの ゆびは window に とどかないので、さわった ところに じかに つける */
 document.addEventListener('touchstart',e=>{if(!G.playing||G.paused||G.edit||id!==null||joy.id!==null)return;const t=e.changedTouches[0],n=t.target,el=n&&n.closest&&n.closest('#goal,#stat');if(!el||n.closest('button,[data-gtg]'))return;id=t.identifier;sx=t.clientX;sy=t.clientY;const my=id,key='t'+my;
  const mv=ev=>{for(const q of ev.changedTouches){if(q.identifier!==my)continue;let dx=q.clientX-sx,dy=q.clientY-sy;const d=Math.hypot(dx,dy);if(joy.id===null){if(d<10||id!==my)continue;joy.id=key;joy.ox=sx;joy.oy=sy;joyShow(sx,sy);}if(joy.id!==key)continue;if(ev.cancelable)ev.preventDefault();if(d>50){dx=dx/d*50;dy=dy/d*50;}joy.dx=dx/50;joy.dy=dy/50;$('joyKnob').style.transform=`translate(${dx}px,${dy}px)`;dragT=performance.now();}};
  const en=ev=>{for(const q of ev.changedTouches){if(q.identifier!==my)continue;if(joy.id===key){joy.id=null;joy.dx=joy.dy=0;$('joyBase').classList.add('hidden');dragT=performance.now();}if(id===my)id=null;n.removeEventListener('touchmove',mv);n.removeEventListener('touchend',en);n.removeEventListener('touchcancel',en);}};
  n.addEventListener('touchmove',mv,{passive:false});n.addEventListener('touchend',en);n.addEventListener('touchcancel',en);},{capture:true,passive:true});
 document.addEventListener('click',e=>{if(dragT&&performance.now()-dragT<450&&e.target.closest&&e.target.closest('#goal,#stat')){e.stopPropagation();e.preventDefault();}},true);
 setInterval(()=>{const b=$('bossBar'),g=$('goal');if(!b||!g)return;const on=G.playing&&!b.classList.contains('hidden');document.body.classList.toggle('w3bt',on);if(on&&innerWidth<=640&&!g.classList.contains('hidden')){const y=Math.round(g.getBoundingClientRect().bottom+8)+'px';if(b.style.top!==y)b.style.top=y;}else if(innerWidth<=640&&b.style.top)b.style.top='';},250);
 const a=$('actBtn'),fit=()=>{const n=[...a.childNodes].filter(q=>q.nodeName!=='KBD').map(q=>q.textContent).join('').replace(/\s/g,'').length;a.classList.toggle('l2',n>6&&n<=9);a.classList.toggle('l3',n>9);};new MutationObserver(fit).observe(a,{childList:true,characterData:true,subtree:true});fit();}
/* v3.52 ものがたりの まど：よこむきの スマホでは 絵を ひだり、文を みぎに。「つぎへ」は いつも 見える */
{const st=document.createElement('style');st.textContent='.w3ft{position:sticky;bottom:-10px;z-index:3;text-align:right;margin:4px -12px -10px;padding:6px 12px 10px;background:linear-gradient(rgba(255,248,230,0),#fff8e6 30%)}@media (max-height:430px) and (orientation:landscape){#panel:has(.w3pg){width:min(720px,96vw);max-height:96vh}#panel:has(.w3pg) h2{padding:5px 12px;font-size:16px}#panel:has(.w3pg) h2 .x{height:28px}.w3pg{display:flex;gap:10px;align-items:flex-start}.w3pg>.pc{flex:0 0 44%;position:sticky;top:0}.w3pg>.pc img{width:100%!important;margin:0!important}.w3pg>.tx{flex:1;min-width:0}.w3pg .msg{font-size:14px;padding:6px 8px}.w3pg .msg>div{line-height:1.6!important}.w3ft button.big{padding:7px 16px;font-size:15px}}';document.head.appendChild(st);
 c2PgShow=function(){const P=G.c2pg;if(!P)return;const q=Object.assign({},P.L[P.i]);if(typeof C2FACE!=='undefined'&&C2FACE[q.ic])q.ic=npcFace(C2FACE[q.ic]);const last=P.i>=P.L.length-1;closePanel();openPanel(q.t,()=>`<div class="w3pg">${q.pic?`<div class="pc">${c2Pic(q.pic)}</div>`:''}<div class="tx"><div class="msg"><span class="who" style="font-size:28px">${q.ic}</span><div style="line-height:1.85">${q.h}</div></div></div></div><div class="w3ft"><button class="big" data-act="c2pg">${last?(q.b||'▶ つづける'):'つぎへ ▶'}</button></div>`);const b=$('pbody');if(b){b.scrollTop=0;more();}};
 const rest=()=>{const b=$('pbody');return b?b.scrollHeight-b.clientHeight-b.scrollTop:0;},more=()=>{const k=document.querySelector('.w3ft button.big');if(!k)return;if(!k.dataset.t)k.dataset.t=k.textContent;const t=rest()>22?'▼ つづきを よむ':k.dataset.t;if(k.textContent!==t)k.textContent=t;};
 document.addEventListener('scroll',more,true);document.addEventListener('load',e=>{if(e.target&&e.target.tagName==='IMG')more();},true);addEventListener('resize',more);
 document.addEventListener('click',e=>{const k=e.target&&e.target.closest&&e.target.closest('.w3ft button.big');if(!k||rest()<=22)return;e.stopPropagation();e.preventDefault();const b=$('pbody');b.scrollTop+=Math.max(60,b.clientHeight-90);more();},true);}

/* ---------- v3.54 がめんを かるく・たたかいを みやすく（ChatGPTと Geminiの しんさを うけて） ---------- */
/* おなじ ところで 20びょう、45びょう たつと、ヒントが くわしく なる */
function w3Hint(L){const t=G.w3stT||0;return L[t>45?2:t>20?1:0];}
{const st=document.createElement('style');st.textContent=`#goal.gmin{padding:5px 10px}#goal.gmin b{font-size:15px;line-height:1.3}body.w3cele #goal,body.w3cele #plog,body.w3cele #toast,body.w3cele #btns,body.w3cele #info,body.w3cele #dockOpen{opacity:0!important;pointer-events:none!important;transition:opacity .3s}#goal small.qh{display:none}
#bossName{display:inline-block;background:rgba(30,20,40,.82);border-radius:9px;padding:1px 10px;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box}
body.w3nf #seedBtn,body.w3ok #healBtn,body.w3off #roster,body.w3bt #roster,body.w3bt #seedBtn,body.w3bt #stampBtn,body.w3bt #chatTicker,body.w3bt #plog,body.w3bt #dockLog,body.w3bt #netBtn,body.w3bt #keybar{display:none!important}
body.w3bt #toast{top:var(--w3by,110px)!important;bottom:auto!important}body.w3bt #banner{top:calc(var(--w3by,110px) + 34px)!important}
body.w3hand #goal,body.w3hand #info,body.w3hand #stat,body.w3hand #btns .side,body.w3hand #roster,body.w3hand #dockOpen,body.w3hand #dockLog,body.w3hand #chatTicker,body.w3hand #chatDock,body.w3hand #keybar,body.w3hand #plog,body.w3hand #toast{display:none!important}
@media (max-height:430px) and (orientation:landscape){#panel:has(.w3let),#panel:has(#pbody>:nth-child(5)):has([data-n2les],[data-n3a],[data-n4a]){width:min(740px,96vw);max-height:96vh}#panel:has(.w3let) h2,#panel:has([data-n2les],[data-n3a],[data-n4a]) h2{padding:5px 12px;font-size:16px}#pbody:has(>.w3let),#pbody:not(:has(>svg)):has(>:nth-child(5)):has([data-n2les],[data-n3a],[data-n4a]){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:12px;align-items:center;align-content:safe center}#pbody:has(>.w3let)>*{grid-column:2;margin-top:0!important;margin-bottom:6px!important}#pbody:has(>.w3let)>.w3let{grid-column:1;grid-row:1/span 6;line-height:1.75!important}#pbody:not(:has(>svg)):has(>:nth-child(5)):has([data-n2les],[data-n3a],[data-n4a])>*{grid-column:2;margin-top:0!important;margin-bottom:5px!important}#pbody:not(:has(>svg)):has(>:nth-child(5)):has([data-n2les],[data-n3a],[data-n4a])>:nth-child(2){grid-column:1;grid-row:1/span 6}#pbody:has([data-n2les],[data-n3a],[data-n4a],[data-n6y]) button.big{padding:8px 14px;font-size:16px}#panel:has(#pbody>svg){width:min(740px,96vw);max-height:96vh}#panel:has(#pbody>svg) h2{padding:5px 12px;font-size:16px}#pbody:has(>svg){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:12px;align-items:center;align-content:safe center}#pbody:has(>svg)>*{grid-column:2;margin-top:0!important;margin-bottom:6px!important}#pbody:has(>svg)>svg{grid-column:1;grid-row:1/span 8;width:100%!important;max-height:76vh!important}#pbody:has(>svg) button.big{padding:8px 14px;font-size:16px}}
body.w3hand #btns{left:0!important;right:0!important;justify-content:center!important}body.w3hand #actBtn{width:min(300px,72vw)!important;height:72px!important;border-radius:36px!important;font-size:19px!important;animation:w3pl 1s infinite alternate}@keyframes w3pl{to{box-shadow:0 0 0 10px rgba(255,226,122,.55)}}`;document.head.appendChild(st);
 let s0=null,open=0;
 setInterval(()=>{if(!S||!G.playing)return;const st=mqStep()||'',P=G.paused||G.c2pg;
  document.body.classList.toggle('w3off',!NET.ok);document.body.classList.toggle('w3nf',!G.player.farm);document.body.classList.toggle('w3ok',S.hp>maxHp()*.75&&!document.body.classList.contains('w3bt'));
  document.body.classList.toggle('w3hand',st==='n6_help'&&!P&&typeof n6I==='function'&&n6I());
  if(st!==s0){s0=st;G.w3stT=0;if(!P||S.goalMin==null){S.goalMin=0;open=1;}else open=2;G.goalHtml='';}
  if(P)return;if(open===2){open=1;S.goalMin=0;G.goalHtml='';G.w3stT=0;}
  G.w3stT=(G.w3stT||0)+.25;if(open===1&&(G.w3stT>7||document.body.classList.contains('w3bt'))){open=0;S.goalMin=1;G.goalHtml='';}
  const b=$('bossBar');if(!b||b.classList.contains('hidden')||innerWidth<=640){b&&b.style.removeProperty('width');b&&b.style.removeProperty('left');return;}
  const a=$('stat').getBoundingClientRect(),i=$('info').getBoundingClientRect(),z=parseFloat(getComputedStyle(b).zoom)||1,l=a.right+10,w=i.left-10-l;
  if(w>=200){const W=Math.min(420,w);b.style.setProperty('width',W/z+'px');b.style.setProperty('left',(l+w/2)/z+'px');b.style.setProperty('top',(i.top+2)/z+'px','important');}
  else{b.style.setProperty('width',Math.min(420,innerWidth-l-20)/z+'px');b.style.setProperty('left',(l+Math.min(420,innerWidth-l-20)/2)/z+'px');b.style.setProperty('top',(i.bottom+6)/z+'px','important');}
 },250);
 const pr=()=>{G.w3pr=performance.now();};document.addEventListener('pointerdown',pr,true);document.addEventListener('touchstart',pr,{capture:true,passive:true});document.addEventListener('keydown',e=>{if(!e.repeat)pr();},true);
 /* たたかいの ときは、うごかして いる こに きいろい わ。かさなった ドラゴンは うすく */
 const bt=()=>document.body.classList.contains('w3bt'),l=w3Layer;
 w3Layer=function(c,L){l(c,L);if(!bt()||G.n6ride||G.riding||G.dead)return;const p=G.player,a=.75+.25*Math.sin((G.t||0)*6);
  L.push({y:p.y-.5,f:()=>{c.globalAlpha=a;c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();c.ellipse(p.x,p.y-2,23,10,0,0,7);c.stroke();c.lineWidth=3;c.strokeStyle='#ffc800';c.stroke();}});
  L.push({y:p.y+5000,f:()=>{const y=p.y-90+Math.sin((G.t||0)*6)*3;c.fillStyle='#ffd23f';c.strokeStyle='#5a3a00';c.lineWidth=2;c.beginPath();c.moveTo(p.x,y+9);c.lineTo(p.x-8,y-3);c.lineTo(p.x+8,y-3);c.closePath();c.fill();c.stroke();}});};
 const dp=drawPet;drawPet=function(c){const E=G.petE,p=G.player;if(!bt()||G.riding||!E||Math.hypot(E.x-p.x,E.y-p.y)>70)return dp(c);c.save();c.globalAlpha=.45;c.fillText=c.strokeText=()=>{};try{dp(c);}finally{delete c.fillText;delete c.strokeText;c.restore();}};
 {const u=updateBossBar;updateBossBar=function(){u();const n=$('bossName');if(/（おすすめ/.test(n.textContent))n.textContent=n.textContent.split('（おすすめ')[0].replace('👹 しょうぐん フブキ','❄️ こおりの くにの フブキ').replace(/👹 .*トビウオ.*/,'🌊 うみの れんごうの トビウオ').replace('👹 しょうぐん ボルト','⚙️ ていこくの ボルト');};}
 setInterval(()=>{if(!bt())return;const q=$('bossBar').getBoundingClientRect(),v=Math.round(q.bottom+8)+'px',h=document.documentElement;if(q.height&&h.style.getPropertyValue('--w3by')!==v)h.style.setProperty('--w3by',v);},250);
 {const t0=toast;toast=function(t){if(/^📜 つぎに やること/.test(String(t)))return;return t0.apply(this,arguments);};}
 const ft=floatText;floatText=function(x,y,t,col,sz){if(bt()&&/^[-ー−]?\d+!?$/.test(String(t))){x+=rnd(-34,34);y-=rnd(0,16);}else if(bt()){for(let i=0;i<5;i++)if(G.floats.some(f=>f.life>.35&&!/^[-!]?\d/.test(String(f.t))&&Math.abs(f.x-x)<150&&Math.abs(f.y-y)<19))y-=21;}return ft(x,y,t,col,sz);};}
/* v3.55〜56 こうげきの れんだで、ひらいた ばかりの ものがたりが とばされない ように する */
{const s=c2PgShow;c2PgShow=function(){const P=G.c2pg;G.pgT=performance.now()+(P&&P.i===0?450:120);return s.apply(this,arguments);};
 document.addEventListener('click',ev=>{if(G.c2pg&&performance.now()<(G.pgT||0)&&ev.isTrusted&&ev.target.closest&&ev.target.closest('#panel button,#panelWrap')&&!ev.target.closest('.yb')){ev.stopPropagation();ev.preventDefault();}},true);
 const e=spaceEvent;spaceEvent=function(){if(G.c2pg&&performance.now()<(G.pgT||0))return true;return e.apply(this,arguments);};}
/* v3.56 たたかいの さいちゅうは、ドラゴンや なかまに ふれても まどを ひらかない（あるく ゆびが あたって たたかいが とまって いた） */
{const inB=()=>document.body.classList.contains('w3bt')||!!(G.n6b||G.n5b||G.n4b||G.n3b),a=petAt,b=mateAt;petAt=function(x,y){return inB()?false:a(x,y);};mateAt=function(x,y){return inB()?null:b(x,y);};}
/* v3.60 国づくりが できあがった ときは、4びょうだけ ほかの ひょうじを けす。ほうこうの 文を みじかく */
{const b=banner;let t=0;banner=function(x){b(x);if(/(できた|たった|なった)！/.test(String(x))&&!document.body.classList.contains('w3bt')){document.body.classList.add('w3cele');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('w3cele'),3600);}};
 const d=dirTxt;dirTxt=function(){return String(d.apply(this,arguments)).replace(/[ 　]*まわりを みてね/,'');};}

/* ---------- せりふの よみあげと、もじの おおきさ ---------- */
/* 声は、つかって いる スマホや パソコンに はいって いる にほんごの こえ。まどの うえの 🔊 と「あ」で きりかえる */
{const SS=window.speechSynthesis,OK=!!(SS&&window.SpeechSynthesisUtterance),K='fw_yomi',M='fw_moji';
 const get=k=>{try{return localStorage.getItem(k)==='1';}catch(e){return false;}},put=(k,v)=>{try{localStorage.setItem(k,v?'1':'0');}catch(e){}};
 let on=OK&&get(K),big=get(M),last='',run=0,ducked=0,keep=[];
 const st=document.createElement('style');st.textContent='#panel h2 .yb{background:#fff;color:#7a5230;border:none;border-radius:10px;font-size:16px;font-weight:bold;min-width:40px;height:32px;padding:0 8px;white-space:nowrap}#panel h2 .yb.on{background:#ffd23f}#panel h2 .yb{flex:0 0 auto}#panel h2 .x{flex:0 0 auto;margin-left:0}#panel h2 #ptitle{min-width:0;flex:1}@media (max-width:480px){#yomiB span{display:none}}@media (max-height:430px) and (orientation:landscape){#panel h2 .yb{height:28px}}body.mojiL #pbody .msg,body.mojiL .w3pg .msg{font-size:20px!important}body.mojiL #pbody .msg small{font-size:16px}@media (max-height:430px) and (orientation:landscape){body.mojiL #pbody .msg,body.mojiL .w3pg .msg{font-size:18px!important}body.mojiL #pbody .msg>div{line-height:1.5!important}body.mojiL #pbody .msg small{font-size:14px}body.mojiL #pbody:has([data-n2les]) .msg small{display:none}}body.mojiL #goal b,body.mojiL #goal.gmin b{font-size:18px}body.mojiL #goal .dir{font-size:15px}body.mojiL #toast{font-size:17px}';document.head.appendChild(st);
 const x=$('pclose'),mk=(id,t)=>{const b=document.createElement('button');b.id=id;b.className='yb';b.textContent=t;x.parentNode.insertBefore(b,x);return b;};
 const Y=mk('yomiB','🔊'),A=mk('mojiB','あ＋');
 const show=()=>{Y.innerHTML='🔊<span> よむ</span>';Y.classList.toggle('on',on);Y.setAttribute('aria-label','よみあげ '+(on?'オン':'オフ'));A.classList.toggle('on',big);A.setAttribute('aria-label','もじを おおきく '+(big?'オン':'オフ'));document.body.classList.toggle('mojiL',big);};
 const ja=()=>{const v=SS.getVoices().filter(q=>/^ja/i.test(q.lang));return v.find(q=>/Siri|Enhanced|Premium|Natural|Google|拡張/i.test(q.name))||v.find(q=>q.default)||v[0]||null;};
 const vol=d=>{try{const k=MUS.cur;if(k&&bgmOn&&soundOn&&(d||ducked)){ducked=d;musVol(k,MUS.tracks[k].vol*(d?.3:1),.35);}}catch(e){}};
 const SEL='[data-n2les],[data-n3a],[data-n4a],[data-n2star],[data-n3o],[data-n6y],[data-n6l],[data-n6pt],[data-w3site],[data-w3k]';
 /* にほんごの たすけことば（は・へ）を ただしく よませる。絵文字と きごうは よまない */
 const txt=n=>{let s='';const go=e=>{for(const c of e.childNodes){if(c.nodeType===3)s+=c.textContent;else if(c.nodeType===1){if(c.tagName==='BUTTON'&&c.matches(SEL)){s+='\n'+c.textContent+'。\n';continue;}if(/^(BUTTON|SVG|IMG|STYLE)$/i.test(c.tagName)||c.classList.contains('who')||(!c.querySelector('.msg')&&c.querySelectorAll('svg').length>4))continue;if(c.tagName==='BR'){s+='\n';continue;}const b=/^(DIV|P|LI|TR)$/.test(c.tagName);if(b)s+='\n';go(c);if(b)s+='\n';}}};go(n);return s;};
 const fix=s=>s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu,'').replace(/※/g,'').replace(/[①②③④]/g,c=>({'①':'いち、','②':'に、','③':'さん、','④':'よん、'})[c]).replace(/フテ猫/g,'フテねこ').replace(/(?!は)([ぁ-んァ-ヶー一-龠0-9])は(?=[ 　、。！？「」…\n]|$)/g,'$1わ').replace(/([ぁ-んァ-ヶー一-龠0-9])へ(?=[ 　、。！？「」…\n]|$)/g,'$1え').replace(/へ(?=の[ 　])/g,'え').replace(/……+|――+|—+/g,'、').replace(/[「」『』（）()【】〔〕▶◀▼→←]/g,'、').replace(/[ 　]+/g,' ').replace(/[、 ]*、[、 ]*/g,'、').replace(/^[、 。]+/,'').trim();
 const lines=s=>{const o=[];for(const l of s.split('\n'))for(const q of l.split(/(?<=[。！？])/)){const t=fix(q);if(/[ぁ-んァ-ヶ一-龠0-9A-Za-z]/.test(t))o.push({t,w:/^フテ猫「/.test(l.trim())?1:/^クロネコ「/.test(l.trim())?2:0});}return o;};
 const stop=()=>{run++;keep=[];if(OK){try{SS.cancel();}catch(e){}}vol(0);};
 const speak=s=>{if(!OK)return;stop();const L=lines(s),id=++run;if(!L.length)return;const v=ja();if(!v&&SS.getVoices().length){on=false;put(K,0);show();toast('🔇 この きかいには、にほんごの こえが はいって いないみたい');return;}
  vol(1);let i=0;const nx=()=>{if(id!==run)return;if(i>=L.length){vol(0);return;}const q=L[i++],u=new SpeechSynthesisUtterance(q.t);u.lang='ja-JP';if(v)u.voice=v;u.rate=.95;u.pitch=q.w===1?.85:q.w===2?1.25:1.05;let d=0;const e=()=>{if(d)return;d=1;clearTimeout(T);nx();};u.onend=u.onerror=e;const T=setTimeout(e,3500+q.t.length*420);keep=[u];try{SS.resume();SS.speak(u);}catch(z){e();}};nx();};
 const can=()=>{const b=$('pbody');return !!(panelState&&b&&(G.c2pg||G.ySay||/data-n[2-6]|data-w3site|data-w3k|w3let/.test(b.innerHTML))&&b.querySelector('.msg,.w3let'));};
 const cur=()=>{const b=$('pbody');return b?txt(b):'';};
 const chk=f=>{const c=can();Y.style.display=c&&OK?'':'none';A.style.display=c?'':'none';if(!c)return;const s=cur();if(on&&(f||s!==last)){last=s;speak(s);}else last=s;};
 const tick=()=>{clearTimeout(tick.t);tick.t=setTimeout(()=>chk(0),0);};
 {const o=openPanel;openPanel=function(){last='';const r=o.apply(this,arguments);chk(0);return r;};const f=refreshPanel;refreshPanel=function(){const r=f.apply(this,arguments);tick();return r;};const c=closePanel;closePanel=function(){if(panelState){G.ySay=0;if(OK&&keep.length)stop();}return c.apply(this,arguments);};
  const y=c2Say;c2Say=function(){closePanel();G.ySay=1;return y.apply(this,arguments);};}
 Y.addEventListener('click',e=>{e.stopPropagation();on=!on;put(K,on);show();if(on)chk(1);else stop();});
 A.addEventListener('click',e=>{e.stopPropagation();big=!big;put(M,big);show();const b=$('pbody');if(b)b.dispatchEvent(new Event('scroll'));});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});addEventListener('pagehide',()=>OK&&SS.cancel());if(OK){try{SS.getVoices();SS.onvoiceschanged=()=>{};}catch(e){}}
 show();window.__yomi={fix,lines,cur,get on(){return on;}};}
/* ---------- v3.62 べつの きかいからも、だい2しょうの データを ひきつげる ---------- */
{const nid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
 /* コードや ログインで はいった だい2しょうの セーブは、よみこむ ときに だい3しょうの はじまりに なおす */
 const ls=loadSlot;loadSlot=function(n){const o=ls(n);if(!o||o.ch3||!o.ch2)return o;o.pid=nid();delete o.pw;delete o.pwk;w3Begin(o);o.saved=Date.now();try{localStorage.setItem(SKEY(n),JSON.stringify(o));localStorage.removeItem(SKEY(n)+'_bk');}catch(e){}return o;};
 const ic=importCode;importCode=function(c){const o=ic(c);if(o&&!o.ch2&&!o.ch3){toast('だい1しょうの データは、さきに だい2しょうへ ひきついでね');return null;}return o;};
 /* なまえと パスワード：だい2しょうの サーバーから さがす */
 let w2=0;const pb=probeBase;probeBase=function(c){const b=pb(c);return w2?b.replace('/g0330/w3n/','/g0330/w2/'):b;};
 const ol=openLogin;openLogin=function(){ol();const P=panelState;if(!P)return;const r=P.render;P.render=()=>r()+'<div style="border-top:1px dashed #d9c3a3;margin-top:10px;padding-top:8px;text-align:center"><button class="big gray" id="w2login" style="font-size:14px">🎒 だい2しょうの データを ひきつぐ</button><div style="font-size:12px;color:#8a6a4a;margin-top:5px">だい2しょうで つけた なまえと パスワードを うえに いれてから おしてね</div></div>';const a=$('lgName')&&$('lgName').value;refreshPanel();if(a)$('lgName').value=a;};
 document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('#w2login'))return;w2=1;try{doLogin();}finally{w2=0;}});}
