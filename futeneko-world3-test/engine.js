/* フテ猫ワールド第3章 国力くらべ 計算部（企画案v7 §4・§5.3） world3_sim7.py と同じ規則 */
(function(g){'use strict';
const LV={easy:[11,14],normal:[15,19],hard:[18,22],master:[19,23]};
const EV=['none','snow','feast','noship','baby','fishday','fieldday','peace','extra'];
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rivals(s){const m=Math.max(s[1],s[2],s[3]);return [1,2,3].filter(j=>s[j]===m);}
function recv(j,hit,st){return ((hit?5:3)+(st.riv.includes(j)?3:0))*(st.ev==='snow'&&j===1?2:1);}
function gain(it,a,st,n){
  if(a==='k')return[-2,0];if(a==='h')return[0,0];
  if(it==='b'){const b=st.ev==='feast'?3:0,hit=a===st.ord;return[(hit?10:4)+b,a?recv(a,hit,st):0];}
  const hit=st.want[a]===it;
  if(a===0)return[(hit?7:3)+(st.ev==='baby'&&it===1?2:0),0];
  return[Math.max(1,(hit?6:4)-n+((st.ev==='fishday'&&it===2)||(st.ev==='fieldday'&&it===0)?2:0)),recv(a,hit,st)];}
function canPlace(items,acts,st,q,a){ /* 箱qをaへ置けるか。だめなら理由 */
  if(a==='k'||a==='h'){
    if(st.day===7)return'きょうは さいごの日。あしたへは まわせないよ';
    if(q>=3)return'この はこは、きょう つかう はこだよ';
    if(a==='k'&&!st.kobo)return'こうぼうは まだ ないよ';
    if(acts.some((x,i)=>i!==q&&(x==='k'||x==='h')))return'あしたへ まわせるのは 1はこだけ';}
  if(a===2&&st.ev==='noship')return'きょうは ふねが こないよ';
  return'';}
function legal(items,acts,st){return acts.every((a,q)=>a==null||!canPlace(items,acts,st,q,a));}
function result(items,acts,st){ /* actsのnullは「まだ置いていない」 */
  let me=0,nx=null;const to=[0,0,0,0],h=st.h.slice(),gave=st.gave.slice(),sold=[0,0,0,0],box=[0,0,0,0],used={},rows=[],thanks=[];
  items.forEach((it,i)=>{const a=acts[i];if(a==null){rows.push(null);return;}
    let n=0;if(it!=='b'&&a>=1){n=sold[a]++;}
    const[m,t]=gain(it,a,st,n);me+=m;let help=0;
    if(a==='k')nx='b';else if(a==='h')nx=it;
    else{box[a]++;if(st.inv[a]&&!used[a]){used[a]=1;help=st.inv[a];me+=help;}
      if(a){to[a]+=t;h[a]+=(st.ev==='peace'||(st.ev==='snow'&&a===1))?2:1;}}
    rows.push({m,t,help});});
  for(const j of[1,2,3])if(h[j]>=3&&!gave[j]){gave[j]=1;me+=6;thanks.push(j);}
  return{me,to,h,gave,nx,box,rows,thanks};}
function options(items,st){let L=[[]];const A=[0,1,2,3,'h'].concat(st.kobo?['k']:[]);
  items.forEach(()=>{L=L.flatMap(p=>A.map(a=>p.concat([a])));});return L.filter(a=>legal(items,a,st));}
function endScores(st,r){return[st.s[0]+r.me].concat([1,2,3].map(j=>st.s[j]+st.plan[j]+r.to[j]));}
function draw(seed,lv,kobo){const r=rng(seed),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),[lo,hi]=LV[lv],evs=EV.filter(e=>kobo||e!=='feast'),D=[];
  for(let d=0;d<9;d++)D.push({want:[0,1,2,3].map(()=>ri(0,2)),ord:ri(0,3),plan:[0,ri(lo,hi),ri(lo,hi),ri(lo,hi)],ev:evs[ri(0,evs.length-1)],x:ri(0,2),news:ri(0,3),size:[0,1,2,3].map(()=>ri(1,3)),talk:ri(0,999)});
  return{s:[0,ri(0,6),ri(0,6),ri(0,6)],D};}
g.W3={LV,EV,rng,rivals,gain,canPlace,legal,result,options,endScores,draw};
})(typeof window!=='undefined'?window:globalThis);
