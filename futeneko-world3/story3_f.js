/* ---------- v3.65 プレイテスト（Muse）を うけた なおし ---------- */
/* 1. みちあんない：かべや 木を さけて あるける みちを しらべ、やじるしと あしあとで しめす */
const W3WF={b:[null,null],bi:0,job:null,cur:null};
function w3WayStart(tx,ty){const N=MW*MH,k=W3WF.bi^=1;let d=W3WF.b[k];if(!d)d=W3WF.b[k]=new Int32Array(N);d.fill(-1);const q=[];
  for(let r=0;r<=4&&!q.length;r++)for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++){if(Math.max(Math.abs(x-tx),Math.abs(y-ty))!==r||!inMap(x,y)||isSolid(x,y))continue;d[idx(x,y)]=r;q.push(x,y);}
  W3WF.job={tx,ty,d,q,h:0,at:performance.now(),stop:1e9};}
function w3WayWork(){const J=W3WF.job;if(!J)return;const t0=performance.now(),p=G.player,pi=idx(Math.floor(p.x/TS),Math.floor((p.y-4)/TS)),d=J.d,q=J.q;
  while(J.h<q.length){for(let k=0;k<150&&J.h<q.length;k++){const x=q[J.h++],y=q[J.h++],v=d[idx(x,y)];if(v>J.stop){J.h=q.length;break;}
      for(let s=0;s<4;s++){const a=x+(s===0)-(s===1),b=y+(s===2)-(s===3);if(!inMap(a,b))continue;const i=idx(a,b);if(d[i]>=0||isSolid(a,b))continue;d[i]=v+1;q.push(a,b);if(i===pi)J.stop=v+40;}}
    if(q.length>700000){J.h=q.length;}
    if(performance.now()-t0>2.5)return;}
  J.q=null;J.done=performance.now();W3WF.cur=J;W3WF.job=null;}
function w3Way(n){if(!S||!S.ch3||!n||G.scene!=='out'||G.kj||G.riding||G.n6ride||G.w3sled||G.player.boat)return null;
  if(W3WF.fr===G.t&&W3WF.fn===n.x+n.y)return W3WF.fv;W3WF.fr=G.t;W3WF.fn=n.x+n.y;W3WF.fv=null;
  const tx=Math.floor(n.x/TS),ty=Math.floor((n.y-4)/TS),near=J=>J&&Math.abs(J.tx-tx)<=2&&Math.abs(J.ty-ty)<=2;const p=G.player,px=Math.floor(p.x/TS),py=Math.floor((p.y-4)/TS),now=performance.now();
  const C=W3WF.cur,ok=near(C),D0=ok&&inMap(px,py)?C.d[idx(px,py)]:-1;
  if(!near(W3WF.job)&&(!ok||now-C.done>(D0<0?3000:6000)))w3WayStart(tx,ty);w3WayWork();
  const K=near(W3WF.cur)?W3WF.cur:null;if(!K||!inMap(px,py))return null;const L=K.d[idx(px,py)];if(L<0)return null;
  const P=[];let x=px,y=py,v=L;for(let s=0;s<14&&v>0;s++){let b=null,bd=1e9;for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){if(!inMap(x+a,y+c)||K.d[idx(x+a,y+c)]!==v-1)continue;const e=Math.hypot(x+a-tx,y+c-ty);if(e<bd){bd=e;b=[x+a,y+c];}}if(!b)break;[x,y]=b;v--;P.push(b);}
  if(P.length<3)return null;const g=P[Math.min(6,P.length-1)],dx=g[0]*TS+16-p.x,dy=g[1]*TS+20-p.y,m=Math.hypot(dx,dy)||1;
  return W3WF.fv={len:L,P,ux:dx/m,uy:dy/m};}
{const d=drawNavAt;drawNavAt=function(c,n,red){if(red)return d(c,n,red);const w=w3Way(n);if(!w)return d(c,n,red);
  if(!document.body.classList.contains('w3bt')&&w.len>4){const T0=G.t||0,p=G.player;c.save();for(let i=2;i<w.P.length;i++){const a=w.P[i],b=w.P[i-1],X=a[0]*TS+16,Y=a[1]*TS+20,an=Math.atan2(a[1]-b[1],a[0]-b[0]),sd=(a[0]+a[1])&1?5:-5;if(Math.hypot(X-p.x,Y-p.y)<44)continue;
      c.save();c.globalAlpha=(.45+.4*Math.max(0,Math.sin(T0*4-i*.7)))*Math.min(1,(w.P.length-i+2)/5);c.translate(X-Math.sin(an)*sd,Y+Math.cos(an)*sd);c.rotate(an+Math.PI/2);for(const [col,g] of [['rgba(70,40,10,.75)',1.6],['#fff6c8',0]]){c.fillStyle=col;c.beginPath();c.ellipse(0,2,4.6+g,3.8+g,0,0,7);c.fill();for(const [u,v] of [[-5,-3],[-1.8,-5.6],[1.8,-5.6],[5,-3]]){c.beginPath();c.arc(u,v,1.7+g*.7,0,7);c.fill();}}c.restore();}c.restore();}
  const on=n.x>G.cam.x+10&&n.x<G.cam.x+G.vw-10&&n.y>G.cam.y+40&&n.y<G.cam.y+G.vh-10;if(on)return d(c,n,red);
  return d(c,{x:G.player.x+w.ux*9000,y:G.player.y-30+w.uy*9000,n:n.n,dd:w.len,manual:n.manual},red);};}
{const d=dirTxt;dirTxt=function(n){const w=w3Way(n);if(!w||w.len<4)return d(n);const p=G.player;return d({x:p.x+w.ux*9000,y:p.y+w.uy*9000}).replace(/\d+マス/,w.len+'マス');};}

/* 2. ものがたりの とちゅうは、だいかいじゅうが まちを おそわない（めあてが わからなく なる ため） */
{const r=raidTick;raidTick=function(dt){if(S&&S.ch3&&S.mq&&mqStep()!=='n6_end'&&mqStep()){RAID.warnAt=0;RAID.nextAt=0;if(S.dmg&&Object.keys(S.dmg).length&&!raidMob()){S.dmg={};S.dmgAt={};}try{evWaveTick(dt);}catch(e){}return;}return r(dt);};}

/* 3. 木に かくれない：フテ猫・ドラゴン・まものの てまえの 木を すかす */
let W3TA=[],W3TAt=-1;
function w3TreeA(tx,ty){if(!S||!S.ch3||G.scene!=='out')return 1;if(W3TAt!==G.t){W3TAt=G.t;const p=G.player;W3TA=[[p.x/TS,p.y/TS,1]];try{for(const e of [G.petE,G.petE2])if(e)W3TA.push([e.x/TS,e.y/TS,0]);}catch(e){}for(const m of G.monsters)if(m.hp>0&&Math.abs(m.x-p.x)<TS*11&&Math.abs(m.y-p.y)<TS*8)W3TA.push([m.x/TS,m.y/TS,0]);}
  let a=1;for(const [x,y,me] of W3TA){const dx=Math.abs(tx+.5-x),dy=ty+1-y;if(dy>.1&&dy<(me?3.4:2.8)&&dx<(me?1.9:1.3))a=Math.min(a,me?.32:.45);}return a;}

/* 4. ボタン：まものが ちかい ときは「すわる」「ワープ」より こうげき */
{const fa=findAction;findAction=function(){const a=fa();if(a&&S&&S.ch3&&G.scene==='out'&&/^(すわる|ワープ)/.test(a.l||'')&&nearestMob(TS*4))return {l:'こうげき',f:()=>{const m=nearestMob(90);if(m)faceTo(m.x,m.y);swing();}};return a;};window.__w3.findAction=()=>findAction();}

/* 5. かえりの はね：第三章では おじいさんの いえの まえへ */
{const w=warpHome;warpHome=function(k){const go=S&&S.ch3&&!G.dead&&!(G.scene==='in'&&!G.visit&&!G.inOwn);w(k);if(go)setTimeout(()=>{const q=w3p(-4,31),p=G.player;p.x=q.x;p.y=q.y;p.dir='down';G.cam.x=p.x-G.vw/2;G.cam.y=p.y-G.vh/2;},705);};}

/* 6. ものがたりの まど：はみだす ぶん、えを すこし 小さくして いちどに よめるように */
function w3PgFit(){const b=$('pbody'),im=b&&b.querySelector('.w3pg .pc img');if(!im||!im.naturalWidth)return;const P=b.querySelector('.w3pg');if(getComputedStyle(P).display==='flex')return;im.style.maxHeight='';im.style.width='';const o=b.scrollHeight-b.clientHeight;if(o<=0)return;const h=im.clientHeight,t=h-o-4;if(t<120)return;im.style.setProperty('width','auto','important');im.style.maxHeight=t+'px';im.style.display='block';im.style.marginLeft=im.style.marginRight='auto';}
{const s=c2PgShow;c2PgShow=function(){s();w3PgFit();};document.addEventListener('load',e=>{if(e.target&&e.target.closest&&e.target.closest('.w3pg'))w3PgFit();},true);addEventListener('resize',w3PgFit);}

/* 7. もじが かさならない：おなじ ところに でる ときは すこし うえへ ずらす */
{const f=floatText,R=[];floatText=function(x,y,...a){if(S&&S.ch3){const now=performance.now();while(R.length&&now-R[0][2]>650)R.shift();for(let k=0;k<5&&R.some(q=>Math.abs(q[0]-x)<62&&Math.abs(q[1]-y)<15);k++)y-=16;R.push([x,y,now]);}return f(x,y,...a);};}

/* 8. ふんすい・おじいさんの いえ */
makeFount=function(b){const W=b.w*TS,H=b.h*TS+TS+44,cv=mk(W*2+40,H*2,c=>{c.scale(2,2);const im=PLZ.fount;if(!imgOk(im))return;const w=W+18,h=w*im.naturalHeight/im.naturalWidth;c.drawImage(im,1,H-h-4,w,h);});cv.dw=W+20;cv.dh=H;cv.ox=-10;cv.oy=-44;cv.img=1;return cv;};
PLZ.fount.src=W3IMG+'p_fount.webp'+W3V;W3DCX.push(['fount',70.5,34.1,142]);
/* とけいと ほんだなで まどが かくれないように。さらあらいの おけは 第二章だけ */
for(const q of C2HOME_DEF.room.items){if(q.id==='clock')q.x=4;if(q.id==='wood_shelf')q.x=5;}
{const f=c2InPos;c2InPos=function(){const r=f();if(S&&S.ch3)r.tub={x:-9999,y:-9999};return r;};}
/* ささやきの もり：いちどに でる まものを へらす */
ZONES.w3wood.max=4;

/* ---------- v3.76 プレイテストの のこり ---------- */
/* 9. もちもの：しゅるいごとに まとめて みだし。くすりは ききめを かく */
CATN.iro='いどう';ITEMS.kaeri_hane.cat='heal';
const W3CATO=['heal','iro','food','seed','egg','w','a','s','x','crop','fruit','flower','mat','drop','treasure','goods','toy','furn','garden'];
const w3Cat=k=>{const it=ITEMS[baseOf(k)];return it.warp?'iro':it.cat;},w3CatI=k=>{const i=W3CATO.indexOf(w3Cat(k));return i<0?99:i;};
const w3ItSort=(a,b)=>w3CatI(a)-w3CatI(b)||(ITEMS[baseOf(a)].heal||0)-(ITEMS[baseOf(b)].heal||0)||(a<b?-1:1);
const W3CIC={heal:'🧪',iro:'🪶',food:'🍱',seed:'🌱',egg:'🥚',w:'⚔️',a:'👕',s:'🛡️',x:'💍',crop:'🥕',fruit:'🍎',flower:'🌷',mat:'🪵',drop:'🐾',treasure:'💎',goods:'📦',toy:'🧸',furn:'🛋️',garden:'🏡'};
function w3ItHd(k){const c=w3Cat(k);if(w3ItHd.c===c)return '';w3ItHd.c=c;return `<div class="shd">${W3CIC[c]||''} ${CATN[c]||'そのた'}</div>`;}
/* かぐの しるしは、ほんとうの えに */
for(const k in FURNPIC)if(ITEMS[k])ITEMS[k].img='/futeneko-world2/ev/furn/'+FURNPIC[k].f+'.webp?v=1';
/* 10. ちず：もじが かさならないように おく。めあてを いちばんに */
const w3Lab={L:[],add(t,X,Y,col){if(!this.L.some(q=>q.t===t))this.L.push({t,X,Y,col});},
  flush(c,W,H,fs,me){const R=[me],hit=r=>R.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);const pr=q=>q.t.startsWith('🧭')?0:/[ぁ-んァ-ヶ一-龠]/.test(q.t)?1:2;
    c.save();c.setTransform(1,0,0,1,0,0);c.textAlign='center';c.lineWidth=fs/3.6;c.strokeStyle='#000';c.lineJoin='round';
    this.L.sort((a,b)=>pr(a)-pr(b)).forEach(q=>{const w=c.measureText(q.t).width/2+3,p=pr(q);if(q.X<-w||q.X>W+w||q.Y<-fs||q.Y>H+fs)if(p)return;
      const X=clamp(q.X,w+2,W-w-2);for(const k of p===2?[0]:[0,-1,1,-2,2,-3,3]){const Y=clamp(q.Y+k*fs*1.15,fs+2,H-4),r=[X-w,Y-fs,X+w,Y+fs*.25];if(hit(r))continue;R.push(r);c.fillStyle=q.col||'#fff';c.strokeText(q.t,X,Y);c.fillText(q.t,X,Y);break;}});
    c.restore();this.L=[];}};
/* 11. かんばん：ちかづくと、かいて ある ことが うえに でる */
function w3SignTx(c){if(!S||!S.ch3||G.scene!=='out'||document.body.classList.contains('w3bt'))return;const p=G.player,px=Math.floor(p.x/TS),py=Math.floor((p.y-4)/TS);let b=null,bd=9;
  for(let y=py-3;y<=py+3;y++)for(let x=px-3;x<=px+3;x++){if(!inMap(x,y)||objs[idx(x,y)]!==O.SIGN||!SIGNS[idx(x,y)])continue;const d=Math.hypot(x-px,y-py);if(d<bd&&d<3.3){bd=d;b=[x,y];}}
  if(!b)return;const T=String(SIGNS[idx(...b)]).replace(/　/g,' ').replace(/([←→↑↓]) /g,'$1\u00a0').split(' '),L=[''];c.save();c.font='bold 12px sans-serif';for(const w of T){const q=L[L.length-1],n=q?q+' '+w:w;if(q&&c.measureText(n).width>190)L.push(w);else L[L.length-1]=n;}
  const W=Math.max(...L.map(l=>c.measureText(l).width))+18,H=L.length*16+10,X=clamp(b[0]*TS+16,G.cam.x+W/2+4,G.cam.x+G.vw-W/2-4),Y=b[1]*TS-14-H;
  c.globalAlpha=.95;c.fillStyle='#fff6dc';c.strokeStyle='#7a4a22';c.lineWidth=2.5;c.beginPath();c.roundRect(X-W/2,Y,W,H,8);c.fill();c.stroke();c.fillStyle='#4a2c10';c.textAlign='center';L.forEach((l,i)=>c.fillText(l,X,Y+17+i*16));c.restore();}
{const w=w3Layer;w3Layer=function(c,L){w(c,L);if(S&&S.ch3)L.push({y:9e8,f:()=>w3SignTx(c)});};}
/* 12. テントの なか：ぬのの かべと さぎょうだいを えに */
const W3TENT={wall:new Image(),bench:new Image()};W3TENT.wall.src=W3IMG+'r_tent.webp'+W3V;W3TENT.bench.src=W3IMG+'r_bench.webp'+W3V;
ITEMS.workbench&&(ITEMS.workbench.img=W3IMG+'r_bench.webp'+W3V);
{const d=drawTentWall;drawTentWall=function(c,w,rw,W){const im=W3TENT.wall;if(!S||!S.ch3||!imgOk(im)||(w&&w!=='plain'))return d(c,w,rw,W);const h=2*TS+6,iw=im.naturalWidth,ih=im.naturalHeight,sw=Math.min(iw,ih*rw/h),sh=sw*h/rw;c.drawImage(im,(iw-sw)/2,0,sw,sh,0,-2*TS,rw,h);
  c.fillStyle='#7a4a22';for(const x of [-4,rw-3])c.fillRect(x,-2*TS,7,h);const g=c.createLinearGradient(0,-4,0,14);g.addColorStop(0,'rgba(60,35,15,.35)');g.addColorStop(1,'rgba(60,35,15,0)');c.fillStyle=g;c.fillRect(0,0,rw,14);};}
{const d=drawFurnRm;drawFurnRm=function(c,id,r,X,Y,W,D){const im=W3TENT.bench;if(id!=='workbench'||!S||!S.ch3||!imgOk(im)||r%2)return d(c,id,r,X,Y,W,D);const w=W*1.08,h=w*im.naturalHeight/im.naturalWidth;c.fillStyle='rgba(40,20,8,.22)';c.beginPath();c.ellipse(X+W/2,Y+D-1,W*.52,6,0,0,7);c.fill();c.drawImage(im,X+W/2-w/2,Y+D-h+2,w,h);return true;};}
