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
#w3auto{display:none;position:fixed;z-index:2050;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));height:44px;padding:0 18px;border-radius:22px;border:3px solid #fff;background:#2f8f4e;color:#fff;font-weight:bold;font-size:15px;white-space:nowrap;box-shadow:0 3px 0 #1c5c30,0 5px 10px rgba(0,0,0,.3);touch-action:manipulation;-webkit-user-select:none;user-select:none}
#w3auto.on{display:block}#w3auto.go{background:#d8542a;box-shadow:0 3px 0 #8a2f12,0 5px 10px rgba(0,0,0,.3)}body.panelOpen #w3auto,body.editing #w3auto,body.w3cele #w3auto,body.w3hand #w3auto,body.kjmode #w3auto{display:none}
@media (max-width:640px){#w3auto{left:calc(10px + env(safe-area-inset-left));transform:none;bottom:calc(74px + env(safe-area-inset-bottom));padding:0 13px;font-size:14px}}
.w3pg{cursor:pointer}`;document.head.appendChild(st);

/* 1. じどうで あるく：みちあんないの あしあとの とおりに あるく。がめんに さわる・まものが くる・ダメージで とまる */
const AU={on:0,t:0,hp:0,x:0,y:0,st:0},b=document.createElement('button');b.id='w3auto';b.textContent='🐾 じどうで あるく';document.body.appendChild(b);
const fight=()=>{const B=document.body.classList;return B.contains('w3fgt')||B.contains('w3bt');};
const way=()=>{if(!S||!S.ch3||!G.playing||G.paused||G.dead||G.edit||G.scene!=='out')return null;const n=curNav();return n?w3Way(n):null;};
const stop=m=>{if(!AU.on)return;AU.on=0;if(joy.id==='auto'){joy.id=null;joy.dx=joy.dy=0;}show();if(m)toast(m);};
const go=()=>{if(AU.on)return stop('🐾 とまったよ');const w=way();if(!w||w.len<5)return;if(fight())return toast('⚔️ ちかくに まものが いるよ。さきに たたかおう');if(joy.id!==null)return;AU.on=1;AU.hp=S.hp;AU.x=G.player.x;AU.y=G.player.y;AU.st=AU.t=0;toast('🐾 じどうで あるくよ。がめんに さわると とまる');show();};
function show(){const w=AU.on?1:way();const v=!!(AU.on||(w&&w.len>=8&&!fight()));b.classList.toggle('on',v);b.classList.toggle('go',!!AU.on);const t=AU.on?'✋ とまる':'🐾 じどうで あるく';if(b.textContent!==t)b.textContent=t;}
setInterval(show,300);fastTap(b,go);
const u=update;update=function(dt){
 if(AU.on){const p=G.player;if(G.scene!=='out'||G.paused||G.dead||p.boat||G.riding)stop();else if(joy.id!==null&&joy.id!=='auto')stop();else if(S.hp<AU.hp)stop('💥 あぶない！ とまったよ');else if(fight())stop('⚔️ まものだ！ とまったよ');
  else{AU.hp=S.hp;const w=way();if(!w){AU.t+=dt;if(AU.t>1.2)stop(AU.near?'🐾 ついたよ！':'🐾 ここからは じぶんで あるいてね');joy.id=null;}
   else{AU.t=0;AU.near=w.len<8;if(w.len<4)stop('🐾 ついたよ！');else{const q=w.P[0],r=w.P[1]||q;let dx=q[0]*TS+16-p.x,dy=q[1]*TS+20-p.y;if(Math.hypot(dx,dy)<9){dx=r[0]*TS+16-p.x;dy=r[1]*TS+20-p.y;}const m=Math.hypot(dx,dy)||1;joy.id='auto';joy.dx=dx/m;joy.dy=dy/m;
    AU.st+=dt;if(AU.st>2){if(Math.hypot(p.x-AU.x,p.y-AU.y)<20)stop('🐾 とおれないよ。じぶんで あるいてね');AU.st=0;AU.x=p.x;AU.y=p.y;}}}}}
 u(dt);if(joy.id==='auto'){joy.id=null;joy.dx=joy.dy=0;}};
const cut=e=>{if(AU.on&&!(e.target.closest&&e.target.closest('#w3auto')))stop();};document.addEventListener('touchstart',cut,{capture:true,passive:true});document.addEventListener('mousedown',cut,true);document.addEventListener('keydown',e=>{if(!/^(Shift|Control|Alt|Meta)/.test(e.key))stop();},true);

/* 2. スティック：ドラゴンや ひとの うえから すべらせても あるける（ポンと さわった ときだけ ひらく）。ゆびが とおくへ いったら スティックが ついて くる */
let tp=null;const nav=(x,y)=>G.w3nv&&performance.now()-G.w3nv.t<300&&Math.hypot(x-G.w3nv.x,y-G.w3nv.y)<36;
document.addEventListener('touchstart',e=>{if(e.target!==cv||!G.playing||G.paused||G.edit||G.toyAim||!S||!S.ch3)return;const t=e.changedTouches[0],x=t.clientX,y=t.clientY;
 if(nav(x,y)&&way()){e.preventDefault();e.stopPropagation();initAudio();go();return;}
 if(x>innerWidth*.55||joy.id!==null)return;const m=mateAt(x,y),pet=petAt(x,y);if(!m&&!pet)return;
 e.preventDefault();e.stopPropagation();initAudio();blurInputs();tp={id:t.identifier,x,y,t:performance.now(),m,pet,mv:0};joy.id='t'+t.identifier;joy.ox=x;joy.oy=y;joy.dx=joy.dy=0;},{capture:true,passive:false});
window.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(joy.id!=='t'+t.identifier)continue;if(tp&&tp.id===t.identifier&&!tp.mv&&Math.hypot(t.clientX-tp.x,t.clientY-tp.y)>9){tp.mv=1;joyShow(tp.x,tp.y);}
 const dx=t.clientX-joy.ox,dy=t.clientY-joy.oy,d=Math.hypot(dx,dy);if(d>58){joy.ox+=dx/d*(d-58);joy.oy+=dy/d*(d-58);const j=$('joyBase');j.style.left=joy.ox+'px';j.style.top=joy.oy+'px';}}},{capture:true,passive:true});
window.addEventListener('touchend',e=>{if(!tp)return;for(const t of e.changedTouches){if(t.identifier!==tp.id)continue;const q=tp;tp=null;if(q.mv||performance.now()-q.t>450||G.paused)continue;joy.id=null;joy.dx=joy.dy=0;$('joyBase').classList.add('hidden');if(q.pet)petCmdOpen();else openMate(q.m);}},true);window.addEventListener('touchcancel',()=>{tp=null;},true);
/* 💬の うえから すべらせても あるける */
{const o=$('dockOpen');let id=null,sx=0,sy=0,dr=0;o.addEventListener('touchstart',e=>{if(joy.id!==null||!G.playing||G.paused)return;const t=e.changedTouches[0];id=t.identifier;sx=t.clientX;sy=t.clientY;},{passive:true});
 o.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier!==id)continue;if(joy.id===null&&Math.hypot(t.clientX-sx,t.clientY-sy)>10){joy.id='t'+id;joy.ox=sx;joy.oy=sy;joy.dx=joy.dy=0;joyShow(sx,sy);}if(joy.id==='t'+id){dr=performance.now();if(e.cancelable)e.preventDefault();}}},{passive:false});
 o.addEventListener('click',e=>{if(performance.now()-dr<500){e.stopImmediatePropagation();e.preventDefault();}},true);}

/* 3. おはなし：絵や 文の どこを さわっても つぎへ すすむ。メニュー・ちず・どうぐは まわりを さわると とじる */
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
 if(t.closest('.w3pg')&&!t.closest('button,a,input,canvas,[data-act]')){if(performance.now()<(G.pgT||0)||performance.now()-(G.w3tp||0)<350)return;const k=document.querySelectorAll('#pbody .w3ft button.big');if(k.length===1&&k[0].dataset.act==='c2pg'){G.w3tp=performance.now();k[0].click();}return;}
 if(t===$('panelWrap')&&panelState&&!G.c2pg&&document.querySelector('#pbody .tab,#pbody .bagt'))closePanel();});}
