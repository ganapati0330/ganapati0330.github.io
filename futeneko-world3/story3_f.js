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
  /* v3.87 いちど きめた みちを つかいつづける（あしあとが プレイヤーに ついて こない）。みちから 3マス いじょう はなれたら ひきなおす */
  const ext=(A,N)=>{let [x,y]=A[A.length-1],v=K.d[idx(x,y)];while(A.length<N&&v>0){let b=null,bd=1e9;for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){if(!inMap(x+a,y+c)||K.d[idx(x+a,y+c)]!==v-1)continue;const e=Math.hypot(x+a-tx,y+c-ty);if(e<bd){bd=e;b=[x+a,y+c];}}if(!b)break;[x,y]=b;v--;A.push(b);}};
  const gx=p.x/TS-.5,gy=(p.y-4)/TS-.5;let R=W3WF.tr,at=-1;
  if(R&&Math.abs(R.tx-tx)<=2&&Math.abs(R.ty-ty)<=2){let bd=3.01;for(let k=Math.max(0,R.at-6);k<Math.min(R.A.length,R.at+14);k++){const e=Math.hypot(R.A[k][0]-gx,R.A[k][1]-gy);if(e<bd-.01){bd=e;at=k;}}
   if(at>=0)for(let k=at;k<Math.min(R.A.length,at+16);k++)if(k>at+1&&(isSolid(R.A[k][0],R.A[k][1])||K.d[idx(R.A[k][0],R.A[k][1])]<0)){at=-1;break;}}
  if(at<0){R=W3WF.tr={tx,ty,A:[[px,py]],at:0,o:0};at=0;}
  R.at=at;if(R.A.length<at+18)ext(R.A,at+40);if(at>60){R.A.splice(0,at-10);R.o+=at-10;R.at=at=10;}
  const P=R.A.slice(at+1,at+15);P.o=R.o+at+1;
  if(P.length<3)return null;const g=P[Math.min(6,P.length-1)],dx=g[0]*TS+16-p.x,dy=g[1]*TS+20-p.y,m=Math.hypot(dx,dy)||1;
  return W3WF.fv={len:L,P,ux:dx/m,uy:dy/m};}
{const d=drawNavAt;drawNavAt=function(c,n,red){if(red)return d(c,n,red);const w=w3Way(n);if(!w)return d(c,n,red);
  if(!document.body.classList.contains('w3bt')&&w.len>4){const T0=G.t||0,p=G.player;c.save();for(let i=2;i<w.P.length;i++){const a=w.P[i],b=w.P[i-1],X=a[0]*TS+16,Y=a[1]*TS+20,an=Math.atan2(a[1]-b[1],a[0]-b[0]),sd=(a[0]+a[1])&1?5:-5;if(Math.hypot(X-p.x,Y-p.y)<44)continue;
      c.save();c.globalAlpha=(.45+.4*Math.max(0,Math.sin(T0*4-(w.P.o+i)*.7)))*Math.min(1,(w.P.length-i+2)/5);c.translate(X-Math.sin(an)*sd,Y+Math.cos(an)*sd);c.rotate(an+Math.PI/2);for(const [col,g] of [['rgba(70,40,10,.75)',1.6],['#fff6c8',0]]){c.fillStyle=col;c.beginPath();c.ellipse(0,2,4.6+g,3.8+g,0,0,7);c.fill();for(const [u,v] of [[-5,-3],[-1.8,-5.6],[1.8,-5.6],[5,-3]]){c.beginPath();c.arc(u,v,1.7+g*.7,0,7);c.fill();}}c.restore();}c.restore();}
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

/* ---------- v3.77 しおの みちひき：じこくを うごかすと、うみが あがったり さがったり する ---------- */
const N3TI={};for(const k of ['port','castle','boat']){N3TI[k]=new Image();N3TI[k].src=W3IMG+'t_'+k+'.webp'+W3V;}
const N3T={h:0,to:3,run:0,t:0,Q:''};
const N3TW=680,N3TS=290,N3TH=396,n3Tx=h=>28+h*26;
function n3TideCv(arrow){const K=G.n3q,q=K.kind+K.i;if(N3T.Q!==q){N3T.Q=q;if(q==='tide0'){N3T.h=0;N3T.to=3;}else if(q==='tide2')N3T.to=9;else if(q==='when0'){N3T.h=0;N3T.to=3;}}N3T.ar=arrow;N3T.k=K.kind;
  if(!N3T.run){N3T.run=1;N3T.t=performance.now();requestAnimationFrame(n3TideTick);}
  return `<div class="n3tw"><canvas id="n3tcv" width="${N3TW}" height="${N3TH}" role="img" aria-label="じこくで うみの たかさが かわる え"></canvas><div class="n3tb"><button data-n3h="-1" aria-label="1じかん もどす">◀</button><b id="n3tnow"></b><button data-n3h="1" aria-label="1じかん すすめる">▶</button></div></div>`;}
{const st=document.createElement('style');st.textContent=`.n3tw{margin:6px auto;width:min(100%,460px)}.n3tw canvas{display:block;width:100%;border-radius:12px;touch-action:none;cursor:ew-resize;background:#bfe4fb}.n3tb{display:flex;justify-content:center;align-items:center;gap:12px;margin-top:4px}.n3tb button{width:52px;height:40px;border-radius:12px;border:2px solid #2a7ab8;background:#eaf7ff;color:#1a5a90;font-size:18px;font-weight:bold}.n3tb b{min-width:7.5em;text-align:center;font-size:16px;color:#1a4a78}@media (max-height:430px) and (orientation:landscape){#panel:has(#pbody>.n3tw){width:min(780px,97vw);max-height:97vh}#panel:has(#pbody>.n3tw) h2{padding:5px 12px;font-size:16px}#pbody:has(>.n3tw){display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);column-gap:12px;align-items:center;align-content:safe center}#pbody:has(>.n3tw)>*{grid-column:2;margin-top:0!important;margin-bottom:6px!important}#pbody:has(>.n3tw)>.n3tw{grid-column:1;grid-row:1/span 8;width:100%}#pbody:has(>.n3tw) button.big{padding:8px 14px;font-size:16px}.n3tb button{height:36px}}`;document.head.appendChild(st);}
const n3Tnm=h=>{h=Math.round(h)%24;return (h<4||h>=19?'🌙 よる':h<11?'🌅 あさ':h<16?'☀️ ひる':'🌇 ゆうがた')+' '+h+'じ';};
function n3TideTick(now){const cv=document.getElementById('n3tcv');if(!cv||!G.n3q){N3T.run=0;return;}requestAnimationFrame(n3TideTick);const dt=Math.min(.05,(now-N3T.t)/1000);N3T.t=now;const d=N3T.to-N3T.h;N3T.h=Math.abs(d)<.02?N3T.to:N3T.h+Math.sign(d)*Math.min(Math.abs(d),dt*Math.max(3,Math.abs(d)*4));
  const el=document.getElementById('n3tnow'),tx=n3Tnm(N3T.h);if(el&&el.textContent!==tx)el.textContent=tx;n3TideDraw(cv.getContext('2d'),N3T.h,now/1000);}
function n3TideDraw(c,h,t){const W=N3TW,H=N3TS,cas=N3T.k==='when',im=N3TI[cas?'castle':'port'],lv=(n3TideY(h)+1)/2;c.clearRect(0,0,W,N3TH);
  // そら：ひるま 1、よる 0
  const day=clamp((Math.cos((h-12)/12*Math.PI)+.28)/.5,0,1),dusk=Math.max(0,1-Math.abs(h-18)/1.8,1-Math.abs(h-6)/1.8);
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.fillStyle='#bfe4fb';c.fillRect(0,0,W,H);
  if(imgOk(im)){const ih=W*im.naturalHeight/im.naturalWidth;c.drawImage(im,0,H-ih,W,ih);}
  const lo=cas?N3T.C[0]:N3T.P[0],hi=cas?N3T.C[1]:N3T.P[1],Y=H-(lo+(hi-lo)*lv),x0=cas?0:0;
  const wv=(x,k)=>Math.sin(x*.022+t*1.3+k)*3+Math.sin(x*.05-t*1.7+k*2)*1.6;
  // ふね（みずより おくに）
  const bt=N3TI.boat;if(imgOk(bt)){const bw=cas?100:122,bh=bw*bt.naturalHeight/bt.naturalWidth,bx=cas?598:N3T.bx,by=Y+wv(bx,0);c.save();c.translate(bx,by);c.rotate(Math.sin(t*1.1)*.03);c.drawImage(bt,-bw/2,-bh+bh*.13,bw,bh);c.restore();}
  const wave=(k,a,b,al,off)=>{const g=c.createLinearGradient(0,Y,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.globalAlpha=al;c.fillStyle=g;c.beginPath();c.moveTo(x0,H);for(let x=x0;x<=W;x+=8)c.lineTo(x,Y+off+wv(x,k));c.lineTo(W,H);c.fill();c.globalAlpha=1;};
  wave(2,'#7fd0e8','#2a7ab8',.42,-4);wave(0,'#4fb4dc','#14508c',.62,2);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.5;c.beginPath();for(let x=x0;x<=W;x+=8)c[x?'lineTo':'moveTo'](x,Y+2+wv(x,0));c.stroke();
  c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2;for(let i=0;i<9;i++){const y=Y+16+i*17;if(y>H)break;const x=((i*137+t*14*(i%2?1:-1))%W+W)%W;c.beginPath();c.moveTo(x-22,y);c.quadraticCurveTo(x,y-5,x+22,y);c.stroke();}
  // よるの いろ
  if(day<1){c.globalCompositeOperation='multiply';c.globalAlpha=1-day;c.fillStyle='#7583c8';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';c.globalAlpha=1;}
  if(dusk>0){c.globalAlpha=dusk*.26;c.fillStyle='#ff8a3a';c.fillRect(0,0,W,H);c.globalAlpha=1;}
  if(day<.4){c.fillStyle='#fff';for(let i=0;i<16;i++){c.globalAlpha=(1-day*2.5)*(.45+.4*Math.sin(t*2+i));c.fillRect(cas?(i%2?20+i*11:480+i*12):270+i*26,8+(i*37)%70,2.4,2.4);}c.globalAlpha=1;}
  // たいようと つき（ひがしから でて、にしへ しずむ）
  const orb=(q,e)=>{const a=(q-6)/12;if(a<-.04||a>1.04)return;const X=cas?(e?490:26)+a*160:300+a*340,Yo=86-Math.sin(clamp(a,0,1)*Math.PI)*56;if(Yo>Y-14)return;c.save();c.beginPath();c.arc(X,Yo,e?17:15,0,7);c.shadowBlur=20;c.shadowColor=e?'#ffd23f':'#fff6c8';c.fillStyle=e?'#ffc83a':'#fff3c0';c.fill();c.shadowBlur=0;if(!e){c.fillStyle='rgba(190,170,110,.5)';for(const [u,v,r] of [[-5,-3,3.4],[4,4,2.6],[5,-6,2]]){c.beginPath();c.arc(X+u,Yo+v,r,0,7);c.fill();}}c.restore();};
  orb(h,1);orb(h<12?h+12:h-12,0);
  if(cas&&lv<.14)w3Lbl(c,W/2,H-N3T.C[2],'🚪 とびらが でて いる！','#ffe28a',28);
  c.restore();
  // したの めもり
  const y0=N3TS+6,ym=y0+38,am=24;c.fillStyle='#fffdf4';c.fillRect(0,N3TS,W,N3TH-N3TS);for(let i=0;i<24;i++){c.fillStyle=i<5||i>=19?'#cfd6ee':i<7||i>=17?'#ffe0bf':'#e6f5ff';c.fillRect(n3Tx(i),y0,26.5,78);}
  const P=q=>ym-n3TideY(q)*am;c.beginPath();c.moveTo(n3Tx(0),y0+78);for(let q=0;q<=24;q+=.25)c.lineTo(n3Tx(q),P(q));c.lineTo(n3Tx(24),y0+78);c.fillStyle='rgba(80,175,220,.55)';c.fill();c.beginPath();for(let q=0;q<=24;q+=.25)c[q?'lineTo':'moveTo'](n3Tx(q),P(q));c.strokeStyle='#2a7ab8';c.lineWidth=3;c.stroke();
  c.textAlign='center';c.font='bold 18px sans-serif';for(let q=0;q<=24;q+=3){c.fillStyle='#345';c.fillRect(n3Tx(q)-1,y0+78,2,5);c.fillText(q+'じ',clamp(n3Tx(q),20,W-22),y0+98);}
  if(N3T.ar){c.strokeStyle='#e0601a';c.lineWidth=3;c.setLineDash([7,5]);c.beginPath();c.moveTo(n3Tx(9),y0+72);c.lineTo(n3Tx(21)-8,y0+72);c.stroke();c.setLineDash([]);c.fillStyle='#e0601a';c.beginPath();c.moveTo(n3Tx(21),y0+72);c.lineTo(n3Tx(21)-11,y0+66);c.lineTo(n3Tx(21)-11,y0+78);c.fill();w3Lbl(c,n3Tx(15),y0+68,'やく 12じかん','#fff',19);}
  const X=n3Tx(h);c.strokeStyle='#ff7a2a';c.lineWidth=2.5;c.beginPath();c.moveTo(X,y0);c.lineTo(X,y0+78);c.stroke();c.beginPath();c.arc(X,P(h),11,0,7);c.fillStyle='#ff7a2a';c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();}
N3T.P=[52,182];N3T.C=[17,166,150];N3T.bx=470;
{let on=null;const clr=()=>{const K=G.n3q;if(K&&K.ng){K.ng=0;refreshPanel();}};const mv=ev=>{const cv=document.getElementById('n3tcv');if(!cv)return;const r=cv.getBoundingClientRect();N3T.to=clamp(Math.round(((ev.clientX-r.left)/r.width*N3TW-28)/26),0,24);};
 document.addEventListener('pointerdown',ev=>{if(ev.target&&ev.target.id==='n3tcv'){on=ev.pointerId;try{ev.target.setPointerCapture(on);}catch(e){}mv(ev);ev.preventDefault();}});
 document.addEventListener('pointermove',ev=>{if(on===ev.pointerId)mv(ev);});for(const k of ['pointerup','pointercancel'])document.addEventListener(k,ev=>{if(on===ev.pointerId){on=null;clr();}});
 document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-n3h],[data-n3a]');if(!b||!G.n3q)return;if(b.dataset.n3h){N3T.to=clamp(N3T.to+ +b.dataset.n3h,0,24);clr();return;}
  const K=G.n3q;if(K.kind!=='tide'&&K.kind!=='when')return;const ok=K.kind==='when'?'9じ':N3TQ[K.i][2],n=parseInt(b.dataset.n3a);if(b.dataset.n3a!==ok)N3T.to=isNaN(n)?9:n;},true);}

/* ---------- v3.78 たたかいの かさなり（ChatGPTの いけんを もとに） ----------
   てきは てまえで とまり、「！」の あとに 1ぴきずつ とびかかる。ちかよるだけでは いたくない */
const W3BT={near:2,warn:.75,gap:.6,go:.3,nx:0};
const w3Nm=m=>{const d=MOB[m.type];return m.hp>0&&!d.boss&&!d.raid&&!d.npc&&m.minion!=='kjm'&&!(m.jumpH>9);};
const w3Stop=m=>MOB[m.type].r+31;
function w3Push(m,dx,dy){if(!(MOB[m.type].spd>0))return;const r=MOB[m.type].r*.6;seaMove(m,dx,dy,r);}
function w3Fight(dt){const p=G.player;if(G.scene!=='out'||G.dead)return;const L=G.monsters.filter(m=>m.hp>0&&Math.hypot(m.x-p.x,m.y-p.y)<620),N=L.filter(w3Nm);W3BT.nx-=dt;
  // てきどうしを はなす
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],da=MOB[a.type],db=MOB[b.type];if(da.npc||db.npc)continue;const A=w3Nm(a),B=w3Nm(b);if(!A&&!B)continue;let dx=b.x-a.x,dy=(b.y-a.y)*1.25,d=Math.hypot(dx,dy);const R=A&&B?Math.max(40,(da.r+db.r)*1.45):da.r+db.r+10;if(d>=R)continue;if(d<.5){const q=(i*2.4+j)%6.28;dx=Math.cos(q);dy=Math.sin(q);d=1;}
    const k=Math.min(R-d,170*dt)/(A&&B?2:1),ux=dx/d*k,uy=dy/d*k*.8;if(A&&!(a.w3a&&a.w3a.k==='go'))w3Push(a,-ux,-uy);if(B&&!(b.w3a&&b.w3a.k==='go'))w3Push(b,ux,uy);}
  // フテ猫の てまえで とまる・じゅんばんに こうげき
  const C=N.filter(m=>m.state==='chase'&&!c2Friend(m,p)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));let act=C.some(m=>m.w3a&&m.w3a.k!=='back');
  C.forEach((m,i)=>{const d=MOB[m.type];let dx=m.x-p.x,dy=m.y-p.y,D=Math.hypot(dx,dy)||1;dx/=D;dy/=D;const st=w3Stop(m),a=m.w3a;
    if(m.stun>0||m.castT>0){if(a&&m.stun>0)m.w3a=null;}
    if(a){a.t-=dt;
      if(a.k==='wind'){if(D<st)w3Push(m,dx*Math.min(st-D,160*dt),dy*Math.min(st-D,160*dt));if(D>st+60){m.w3a=null;}else if(a.t<=0){m.w3a={k:'go',t:W3BT.go,vx:-dx*230,vy:-dy*230};m.cc=0;}return;}
      if(a.k==='go'){w3Push(m,a.vx*dt,a.vy*dt);if(a.t<=0||m.cc>0){m.w3a={k:'back',t:.35};W3BT.nx=W3BT.gap;}return;}
      if(D<st)w3Push(m,dx*200*dt,dy*200*dt);if(a.t<=0)m.w3a=null;return;}
    const far=i>=W3BT.near?95:0,R=st+far;if(D<R){const k=Math.min(R-D,(far?120:210)*dt);w3Push(m,dx*k,dy*k);if(far)w3Push(m,-dy*30*dt*(i%2?1:-1),dx*30*dt*(i%2?1:-1));}
    if(!act&&!d.caster&&!d.shy&&d.atk>0&&W3BT.nx<=0&&i<W3BT.near&&D<st+16&&p.inv<=0&&!G.riding&&!p.boat){act=true;m.w3a={k:'wind',t:W3BT.warn};m.dir=dx<0?1:-1;}});
  // ドラゴンは ななめ うしろ。てきと フテ猫に かさならない
  for(const E of [G.petE,G.petE2]){if(!E||G.riding||G.toy||E.stay)continue;let dx=E.x-p.x,dy=E.y-p.y,D=Math.hypot(dx,dy);if(D<42){if(D<1){dx=-1;dy=-.3;D=1;}const k=Math.min(42-D,190*dt);E.x+=dx/D*k;E.y+=dy/D*k;}
    for(const m of L){if(MOB[m.type].npc)continue;const R=(MOB[m.type].r||14)+24;let x=E.x-m.x,y=E.y-m.y,q=Math.hypot(x,y);if(q<R){if(q<1){x=1;q=1;}const k=Math.min(R-q,190*dt);E.x+=x/q*k;E.y+=y/q*k;}}}}
{const w=worldSim;worldSim=function(dt){w(dt);if(S&&S.ch3&&!coopActive())w3Fight(dt);};
 const c=contactDamage;contactDamage=function(){if(S&&S.ch3&&!coopActive()&&!G.player.boat)for(const m of G.monsters)if(w3Nm(m)&&!(m.w3a&&m.w3a.k==='go'))m.cc=Math.max(m.cc||0,.001);c();};
 // すうじ・おとの ことばを へらす
 const f=floatText;floatText=function(x,y,t,...a){if(S&&S.ch3&&typeof t==='string'){if(/^(ガブッ|ガリッ|ドスッ)！$/.test(t))return;if(/^-\d/.test(t)&&G.player&&Math.abs(x-G.player.x)<4)x-=24;}return f(x,y,t,...a);};
 // フテ猫に かぶる てきと ドラゴンは うすく。こうげきの まえぶれは「！」
 const ov=(x,y,h)=>{const p=G.player;return y>p.y&&y-h<p.y-6&&Math.abs(x-p.x)<26;};
 const dm=drawMob;drawMob=function(c,m){if(!S||!S.ch3)return dm(c,m);const d=MOB[m.type],a=m.w3a,wd=a&&a.k==='wind',al=!wd&&!(a&&a.k==='go')&&ov(m.x,m.y,d.r*(d.sc||1)*2.4);c.save();if(al)c.globalAlpha*=d.boss?.6:.45;if(wd&&a.t<.5)c.translate(Math.sin(G.t*55)*1.6,0);dm(c,m);c.restore();
  if(wd){const y=m.y-d.r*2.6-14-Math.abs(Math.sin(G.t*9))*4;c.save();c.font='900 26px sans-serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#fff';c.strokeText('！',m.x,y);c.fillStyle='#e8301a';c.fillText('！',m.x,y);c.strokeStyle='rgba(255,70,40,.75)';c.lineWidth=3;c.beginPath();c.ellipse(m.x,m.y,d.r+7,(d.r+7)*.42,0,-1.57,-1.57+6.28*(1-a.t/W3BT.warn));c.stroke();c.restore();}};
 const dp=drawPet;drawPet=function(c){const E=G.petE;if(!S||!S.ch3||!E||G.riding||!ov(E.x,E.y,60))return dp(c);c.save();c.globalAlpha*=.45;dp(c);c.restore();};}
const w3InF=()=>!!(S&&S.ch3&&G.playing&&G.scene==='out'&&(G.bossNear||G.monsters.some(m=>m.state==='chase'&&m.hp>0&&Math.hypot(m.x-G.player.x,m.y-G.player.y)<220)));

/* ---------- v3.79 はなしごとに みせばを かえる（ChatGPTの あんを もとに） ---------- */
{const st=document.createElement('style');st.textContent=`.w3pk{width:min(100%,520px);margin:6px auto;position:relative}.w3pk img{display:block;width:100%;border-radius:12px}.w3pk svg{display:block;width:100%}.w3map svg{position:absolute;inset:0;height:100%}.w3kb{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}@keyframes w3spin{to{transform:rotate(360deg)}}@keyframes w3spinr{to{transform:rotate(-360deg)}}
@media (max-height:430px) and (orientation:landscape){#panel:has(#pbody>.w3pk){width:min(780px,97vw);max-height:97vh}#panel:has(#pbody>.w3pk) h2{padding:5px 12px;font-size:16px}#pbody:has(>.w3pk){display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);column-gap:12px;align-items:center;align-content:safe center}#pbody:has(>.w3pk)>*{grid-column:2;margin-top:0!important;margin-bottom:6px!important}#pbody:has(>.w3pk)>.w3pk{grid-column:1;grid-row:1/span 6}#pbody:has(>.w3pk) button.big{padding:8px 14px;font-size:16px}}`;document.head.appendChild(st);}
const w3Msg=h=>`<div class="msg" style="line-height:1.65;display:block">${h}</div>`,w3Btn=(k,t)=>`<button class="big" data-w3k="${k}">${t}</button>`;
/* 第3話：まるい あとは、だれの あと？ */
function w3AtoAsk(done){G.w3k={k:'ato',ng:0,done};openPanel('🔍 どこかで みた あと',()=>{const K=G.w3k;if(!K||K.k!=='ato')return '';return w3Msg('フテ猫は、タコの あしを じっと みた。あしの うらに、<b>まるい きゅうばん</b>が ずらりと ならんで いる。<br>「……これ、みなとで みた」<br><br><b>みなとに ついて いた あとは、どれ？</b>')+`<div class="w3pk"><img src="${W3IMG}s_ato2.webp${W3V}" alt="3まいの いたに ついた あと"></div><div class="w3kb">${w3Btn('l','ひだり')}${w3Btn('c','まんなか')}${w3Btn('r','みぎ')}</div><div style="text-align:center;min-height:1.6em;margin-top:6px">${K.ng?'🤔 おしい！ タコの あしの うらは、どんな かたち？':''}</div>`;});}
/* 第4話：もういちど、こんどは みんなで */
const W3RT=[['✋ おじさんに おさえて もらう','おじさん「よし！ <b>おれが ここを おさえる</b>。ゆっくりで いいぞ」'],['👀 ピコに みて もらう','ピコ「あか、よし！ きいろ、よし！ あお、よし！ <b>いま、ぜんぶ なおってる！</b>」'],['🤝 フテ猫と いっしょに ひく','フテ猫「……せーの」<br>クロネコ「<b>せーのっ！</b>」']];
function w3Retry(done){const f=W3F();if(f.n4re)return done();n4Pg([{t:'🕹️ もういちど',ic:w3Face('koba'),h:'クロネコは、さっきの レバーの まえで、うごけずに いた。<br><br>クロネコ「……また、まちがえたら」<br><br>こうばの おじさん「まちがえたら、また なおせば いい。<b>こんどは、ひとりじゃ ない</b>。もういちど、やって みな」',b:'▶ レバーの まえに たつ'}],()=>{G.w3k={k:'re',i:0,done:()=>n4Pg([{t:'⚙️ うごいた！',ic:W3KU,pic:'w3:e_retry',h:'<b>ゴトン。</b>……ゴウン、ゴウン。<br>はぐるまが まわりだし、えんとつから しろい けむりが のぼって いく。<br><br>クロネコ「……<b>うごいた。うごいたぞ！</b>」<br>ピコ「だいせいこう！」'}],()=>{f.n4re=1;saveGame(true);done();})};
  openPanel('🕹️ もういちど、みんなで',()=>{const K=G.w3k;if(!K||K.k!=='re')return '';const n=K.i,gr=(x,y,r,col,on,rv)=>{let d='';for(let i=0;i<10;i++)d+=`<rect x="${-r*.16}" y="${-r*1.24}" width="${r*.32}" height="${r*.4}" rx="3" transform="rotate(${i*36})"/>`;return `<g transform="translate(${x} ${y})"><g fill="${on?col:'#8a8480'}" stroke="#3a2a20" stroke-width="2.5" style="${on?`animation:w3spin${rv?'r':''} ${n>2?2.4:5}s linear infinite`:''}">${d}<circle r="${r}"/><circle r="${r*.36}" fill="#f6e6bd"/></g></g>`;};
   const an=-38+n*21;return w3Msg(n?W3RT[n-1][1]:'レバーは、おもくて かたい。<br>クロネコ「……<b>てつだって くれ</b>」')+`<div class="w3pk"><svg viewBox="0 0 330 190" style="background:linear-gradient(#5a4a5e,#8a5a3a);border-radius:12px"><circle cx="165" cy="80" r="${60+n*26}" fill="#ffc86a" opacity="${n*.16}"/>${gr(72,62,30,'#d8483a',n>0)}${gr(138,86,30,'#f0b030',n>1,1)}${gr(204,62,30,'#3a78d0',n>2)}<rect x="0" y="162" width="330" height="28" fill="#3a2a2a"/><g transform="translate(262 162) rotate(${an})" style="transition:transform .5s"><rect x="-6" y="-92" width="12" height="92" rx="5" fill="#b8803a" stroke="#3a2a20" stroke-width="2.5"/><circle cy="-94" r="13" fill="#f0c050" stroke="#3a2a20" stroke-width="2.5"/></g><path d="M234 164a28 24 0 0 1 56 0z" fill="#7a6a62" stroke="#3a2a20" stroke-width="2.5"/>${[0,1,2].map(i=>`<text x="${30+i*36}" y="182" font-size="19" opacity="${i<n?1:.25}">${['✋','👀','🤝'][i]}</text>`).join('')}</svg></div><div class="w3kb">${n<3?w3Btn('go',W3RT[n][0]):w3Btn('ok','▶ つづける')}</div>`;});});}
/* 第5話：ただしい しらせを、じぶんで おくる */
const W3NW=[{n:'こおりの とりで',x:20.7,y:17,t:'きたの へい「『きの かげだった』……。<b>けんを おろせ！</b> かえって、むらに しらせるんだ」'},{n:'もんの とりで',x:82,y:17,t:'へいたい「てきは、いなかったんだ……。<b>おい、けがにんを はこぶぞ！</b>」'},{n:'うみの おおふね',x:86.6,y:71,t:'ふなのり「『きの かげ』だって！ <b>たいほうを しまえ！</b> ほを あげろ、むかえに いくぞ！」'}],W3NS=[56,63];
function w3News(done){G.w3k={k:'news',on:[0,0,0],last:-1,at:0,done};openPanel('📨 ただしい しらせ',()=>{const K=G.w3k;if(!K||K.k!=='news')return '';const all=K.on.every(v=>v);
  const it=W3NW.map((q,i)=>{const on=K.on[i],mv=i===K.last&&Date.now()-K.at<1100;return `<path d="M${W3NS[0]*3} ${W3NS[1]*2}L${q.x*3} ${q.y*2}" stroke="${on?'#ffd23f':'rgba(255,255,255,.55)'}" stroke-width="${on?4:2.5}" stroke-dasharray="${on?'':'6 5'}" fill="none"/><g ${on?'':`data-w3k="${i}" style="cursor:pointer"`}><circle cx="${q.x*3}" cy="${q.y*2}" r="19" fill="${on?'#fff8d8':'#e8402a'}" stroke="#fff" stroke-width="3">${on?'':'<animate attributeName="r" values="17;21;17" dur="1.2s" repeatCount="indefinite"/>'}</circle><text x="${q.x*3}" y="${q.y*2+7}" text-anchor="middle" font-size="20">${on&&!mv?'🕊️':'⚔️'}</text></g>${mv?`<text font-size="22" text-anchor="middle">📨<animateMotion dur="1s" fill="freeze" path="M${W3NS[0]*3} ${W3NS[1]*2}L${q.x*3} ${q.y*2}"/></text>`:''}`;}).join('');
  return w3Msg(K.last>=0?W3NW[K.last].t:'ボルト「<b>まおうぐんは、いない。きの かげだった。わしの まちがいだ</b>」<br><br>👆 ちずの <b>あかい まる</b>に、しらせを とどけよう')+`<div class="w3pk w3map"><img src="${W3IMG}w_map.webp${W3V}" alt="ちず"><svg viewBox="0 0 300 200">${it}<circle cx="${W3NS[0]*3}" cy="${W3NS[1]*2}" r="6" fill="#ffd23f" stroke="#fff" stroke-width="2"/></svg></div><div class="w3kb">${all?w3Btn('ok','▶ つづける'):W3NW.map((q,i)=>K.on[i]?'':w3Btn(i,'📨 '+q.n)).join('')}</div>`;});}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-w3k]'),K=G.w3k;if(!b||!K)return;const v=b.dataset.w3k,fin=()=>{G.w3k=null;closePanel();K.done();};
 if(K.k==='ato'){if(v==='c'){SFX.lvl&&SFX.lvl();fin();}else{K.ng++;SFX.bad&&SFX.bad();refreshPanel();}return;}
 if(v==='ok')return fin();
 if(K.k==='re'){K.i=Math.min(3,K.i+1);SFX.harvest&&SFX.harvest();noise(.25,.12,200+K.i*120);refreshPanel();return;}
 if(K.k==='news'){const i=+v;if(K.on[i])return;K.on[i]=1;K.last=i;K.at=Date.now();for(let k=0;k<4;k++)tone(880,.05,'square',.04,0);SFX.harvest&&SFX.harvest();refreshPanel();setTimeout(()=>{if(G.w3k===K)refreshPanel();},1120);}});

/* ---------- v3.80 がめんを すっきり（ChatGPTと Geminiの さいてんで、いちばんの じゃくてんだった ところ） ---------- */
/* 13. うえの ならび：あそんで いる ときは おかね・❓・ちず・メニューだけ。たたかいの ときは ちずと メニューだけ */
{const st=document.createElement('style');st.textContent=`body.w3s #hTime,body.w3s #fsBtn,body.w3s #netBtn{display:none!important}body.w3s.w3on #netBtn{display:block!important}body.w3s.w3fgt #hGold,body.w3s.w3fgt #helpBtn,body.w3s.w3fgt #netBtn{display:none!important}
body.w3s.w3fgt #goal small,body.w3s.w3fgt #goal .gnav{display:none}.w3sys{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}.w3sys button{font-size:14px!important;padding:8px 12px!important}.w3sys b{flex:1 1 100%;color:#6a4a2a}`;document.head.appendChild(st);
 let on=0;setInterval(()=>{const B=document.body.classList,c=!!(S&&S.ch3&&G.playing);B.toggle('w3s',c);if(!c)return;B.toggle('w3on',!!(S.online&&NET.ok));const f=w3InF()||B.contains('w3bt');on=f?6:Math.max(0,on-1);B.toggle('w3fgt',on>0);},200);
 const o=openMenu;openMenu=function(){o.apply(this,arguments);const P=panelState;if(!P||!S||!S.ch3)return;const r=P.render;P.render=()=>{const h=r();if(menuTab!=='sys')return h;const k=h.indexOf('</div>')+6;return h.slice(0,k)+(`<div class="w3sys"><b>🕐 ${$('hTime').textContent}</b><button class="big gray" data-w3s="helpBtn">❓ あそびかた</button><button class="big gray" data-w3s="fsBtn">⛶ ぜんがめん</button><button class="big gray" data-w3s="netBtn">🌐 みんなで あそぶ</button></div>`)+h.slice(k);};refreshPanel();};
 document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-w3s]');if(!b)return;const k=b.dataset.w3s;closePanel();setTimeout(()=>$(k).click(),60);});}
/* 14. なまえ：ちかい じゅんに、かさならない ものだけ だす */
const W3NM=[];
{const l=w3Lbl;w3Lbl=function(c,x,y,t,col,sz){if(S&&S.ch3&&col==='#fff4c8'&&sz===11&&W3NM.on){W3NM.push([x,y,t]);return;}return l(c,x,y,t,col,sz);};
 const w=w3Layer;w3Layer=function(c,L){W3NM.length=0;W3NM.on=1;w(c,L);if(S&&S.ch3)L.push({y:8.9e8,f:()=>{W3NM.on=0;const p=G.player,R=[[p.x-26,p.y-70,p.x+26,p.y]];c.font='bold 11px sans-serif';W3NM.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)-Math.hypot(b[0]-p.x,b[1]-p.y));for(const [x,y,t] of W3NM){const h=c.measureText(t).width/2+3,r=[x-h,y-12,x+h,y+3];if(R.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))continue;R.push(r);l(c,x,y,t,'#fff4c8',11);}}});};}
/* 15. うきでる ことば：たいりょくの ぼうと、ほかの ことばに かさねない */
{const f=floatText;floatText=function(x,y,t,...a){if(S&&S.ch3&&G.cam&&typeof t==='string'&&!/^[-+!]?\d/.test(t)){const z=G.zoom||1,top=G.cam.y+(document.body.classList.contains('w3bt')?132:74)/z+14;y=Math.max(y,top);for(let k=0;k<6;k++){const q=G.floats.find(o=>o.life>.35&&!/^[-+!]?\d/.test(String(o.t))&&Math.abs(o.y-y)<19&&Math.abs(o.x-x)<(String(o.t).length+t.length)*7.5);if(!q)break;y=q.y+20;}
  const h=t.length*(a[1]||14)*.5;const lf=innerWidth>innerHeight&&(y-G.cam.y)*z<235?274/z:6;x=clamp(x,G.cam.x+h+lf,Math.max(G.cam.x+h+lf,G.cam.x+G.vw-h-6));}return f(x,y,t,...a);};}
