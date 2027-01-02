/* フテ猫ワールド 第三章 — スマホの そうさ（v3.88〜） */
{const st=document.createElement('style');st.textContent=`
/* ゆびで おしやすい 大きさに */
@media (max-height:480px),(max-width:640px){
body.w3s .ib{width:42px;height:42px;font-size:20px}
body.w3s #goal .gtg{width:34px;height:34px;right:-13px;top:-13px;font-size:14px}body.w3s #goal .gtg::after{content:'';position:absolute;inset:-9px}
body.w3s .sb{min-width:66px;height:44px;font-size:12.5px}
body.w3s #actBtn{width:88px;height:88px;font-size:15px}body.w3s #actBtn.l2{font-size:12.5px}body.w3s #actBtn.l3{font-size:10.5px}
body.w3s #magBtn{width:60px;height:60px;font-size:20px}body.w3s .side.mag{gap:14px}body.w3s #spellBtn{font-size:12.5px!important;height:42px!important;min-width:82px!important}
body.w3s #panel h2 .x,body.w3s #panel h2 .yb{min-width:46px;height:40px;font-size:18px}body.w3s #panel h2{padding-top:5px;padding-bottom:5px}
body.w3s #panel .tab{min-height:42px}body.w3s #panel .sbtn{min-height:42px;min-width:64px}
body.w3s .w3ft button.big{min-height:46px;min-width:128px}}
.w3pg{cursor:pointer}`;document.head.appendChild(st);

/* 1. スティック：ドラゴンや ひとの うえから すべらせても あるける（ポンと さわった ときだけ ひらく）。ゆびが とおくへ いったら スティックが ついて くる */
let tp=null;
document.addEventListener('touchstart',e=>{if(e.target!==cv||!G.playing||G.paused||G.edit||G.toyAim||!S||!S.ch3)return;const t=e.changedTouches[0],x=t.clientX,y=t.clientY;
 if(x>innerWidth*.55||joy.id!==null)return;const m=mateAt(x,y),pet=petAt(x,y);if(!m&&!pet)return;
 e.preventDefault();e.stopPropagation();initAudio();blurInputs();tp={id:t.identifier,x,y,t:performance.now(),m,pet,mv:0};joy.id='t'+t.identifier;joy.ox=x;joy.oy=y;joy.dx=joy.dy=0;},{capture:true,passive:false});
window.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(joy.id!=='t'+t.identifier)continue;if(tp&&tp.id===t.identifier&&!tp.mv&&Math.hypot(t.clientX-tp.x,t.clientY-tp.y)>9){tp.mv=1;joyShow(tp.x,tp.y);}
 const dx=t.clientX-joy.ox,dy=t.clientY-joy.oy,d=Math.hypot(dx,dy);if(d>58){joy.ox+=dx/d*(d-58);joy.oy+=dy/d*(d-58);const j=$('joyBase');j.style.left=joy.ox+'px';j.style.top=joy.oy+'px';}}},{capture:true,passive:true});
window.addEventListener('touchend',e=>{if(!tp)return;for(const t of e.changedTouches){if(t.identifier!==tp.id)continue;const q=tp;tp=null;if(q.mv||performance.now()-q.t>450||G.paused)continue;joy.id=null;joy.dx=joy.dy=0;$('joyBase').classList.add('hidden');if(q.pet)petCmdOpen();else openMate(q.m);}},true);window.addEventListener('touchcancel',()=>{tp=null;},true);
/* 💬の うえから すべらせても あるける */
{const o=$('dockOpen');let id=null,sx=0,sy=0,dr=0;o.addEventListener('touchstart',e=>{if(joy.id!==null||!G.playing||G.paused)return;const t=e.changedTouches[0];id=t.identifier;sx=t.clientX;sy=t.clientY;},{passive:true});
 o.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier!==id)continue;if(joy.id===null&&Math.hypot(t.clientX-sx,t.clientY-sy)>10){joy.id='t'+id;joy.ox=sx;joy.oy=sy;joy.dx=joy.dy=0;joyShow(sx,sy);}if(joy.id==='t'+id){dr=performance.now();if(e.cancelable)e.preventDefault();}}},{passive:false});
 o.addEventListener('click',e=>{if(performance.now()-dr<500){e.stopImmediatePropagation();e.preventDefault();}},true);}

/* 2. おはなし：絵や 文の どこを さわっても つぎへ すすむ。メニュー・ちず・どうぐは まわりを さわると とじる */
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
 if(t.closest('.w3pg')&&!t.closest('button,a,input,canvas,[data-act]')){if(performance.now()<(G.pgT||0)||performance.now()-(G.w3tp||0)<350)return;const k=document.querySelectorAll('#pbody .w3ft button.big');if(k.length===1&&k[0].dataset.act==='c2pg'){G.w3tp=performance.now();k[0].click();}return;}
 if(t===$('panelWrap')&&panelState&&!G.c2pg&&document.querySelector('#pbody .tab,#pbody .bagt'))closePanel();});}

/* ---------- v3.90 サクサク うごく ように ---------- */
/* 1. なまえの かくにんは、キャラを えらんで いる あいだに すませる。まに あわなければ 0.6びょうで はじめて、あとから しらせる */
let w3Name;{let P=null,at=0;const pre=()=>{if(P&&Date.now()-at<60000)return P;at=Date.now();P={reg:null,done:0,f:[]};const q=P;netProbe(NET.base,null,g=>{q.reg=g;q.done=1;if(!g)at=0;q.f.forEach(f=>f(g));q.f=[];});return q;};
 const o=openCharSel;openCharSel=function(){const v=o.apply(this,arguments);try{pre();}catch(e){}return v;};
 w3Name=(nm,cb)=>{let q;try{q=pre();}catch(e){return cb(null);}if(q.done)return cb(q.reg);let end=0;const go=g=>{if(end)return;end=1;cb(g);};const t=setTimeout(()=>{go(null);q.f.push(g=>{if(g&&S&&S.name===nm&&Object.values(g).some(v=>sameName(v.n,nm)&&v.pid!==S.pid))setTimeout(()=>toast('「'+nm+'」は ほかの ひとも つかって いるよ。メニューの「せってい」で かえられるよ'),1500);});},600);q.f.push(g=>{clearTimeout(t);go(g);});};}
/* 2. すすむ さきの じめんを まえもって えがく */
{const l=loopBody;loopBody=function(n){l(n);if(!G.paused)w3Ahead();};}
/* 3. おそい スマホでは 絵の こまかさを すこし さげる。かわらなければ もとに もどす */
{let a=[],last=0,lv=0,base=0,lock=0,wait=8;const Q=[2,1.5,1.2],l=loopBody;loopBody=function(n){l(n);const t=performance.now(),d=t-last;last=t;if(lock||!G.playing||G.paused||document.hidden||d>400)return;if(wait>0){wait-=d/1000;return;}a.push(d);if(a.length<100)return;const m=a.sort((x,y)=>x-y)[50];a=[];
  if(lv&&base&&m>base*.87){lv--;G.w3q=Q[lv];resize();lock=1;return;}
  if(m>26&&lv<Q.length-1&&Q[lv+1]<(window.devicePixelRatio||1)){base=m;lv++;G.w3q=Q[lv];resize();wait=2;}else if(m<=26){base=0;wait=10;}else lock=1;};}
