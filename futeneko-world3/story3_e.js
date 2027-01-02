/* ---------- 第三章 場所ごとの 地面・かべ・かざり（ChatGPTの かきおろし） ---------- */
const W3TXN=8; // 1まいの 絵で 8×8マス
const W3TXI={},W3TXE=new Map();
function w3Tx(k){let im=W3TXI[k];if(!im){im=W3TXI[k]=new Image();im.src=W3IMG+k+'.webp'+W3V;}return im.complete&&im.naturalWidth?im:null;}
/* 1マス ぶん はる */
function w3TxT(c,k,x,y){const im=w3Tx(k);if(!im)return false;const q=im.naturalWidth/W3TXN,a=((x%W3TXN)+W3TXN)%W3TXN,b=((y%W3TXN)+W3TXN)%W3TXN;c.drawImage(im,a*q,b*q,q,q,x*TS,y*TS,TS+.6,TS+.6);return true;}
/* しかくい はんいに はる（px） */
function w3TxR(c,k,x,y,w,h){const im=w3Tx(k);if(!im)return false;const Z=W3TXN*TS;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const x0=Math.max(x,G.cam.x-60),y0=Math.max(y,G.cam.y-60),x1=Math.min(x+w,G.cam.x+G.vw+60),y1=Math.min(y+h,G.cam.y+G.vh+60);for(let Y=y+Math.floor((y0-y)/Z)*Z;Y<y1;Y+=Z)for(let X=x+Math.floor((x0-x)/Z)*Z;X<x1;X+=Z)c.drawImage(im,X,Y,Z+.6,Z+.6);c.restore();return true;}
const w3in=(x,y,r)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
/* 石だたみの 絵を きめる */
function w3PvK(x,y){if(w3in(x,y,S3RF))return null;if(w3in(x,y,S6I))return 'g_island';if(w3in(x,y,S3ALL))return 'g_port';if(w3in(x,y,S4P)||w3in(x,y,S4C))return 'g_empire';if(w3in(x,y,S5F))return 'g_fort';if(w3in(x,y,S5I))return 'g_snowcity';if(y<-190&&x<60)return 'g_snowcity';if(x<200&&y>-60&&y<140)return 'g_town';return null;}
const W3DGN=[[()=>NU,'g_cellar','g_wallN'],[()=>S3IN,'g_gold','g_wallG'],[()=>S4F,'g_factory','g_wallF']];
function w3GT(x,y,t){if(t!==T.STONE||!S||!S.ch3)return t;const k=w3PvK(x,y);return !k?t:k==='g_snowcity'||(k==='g_empire'&&x<262)?T.SNOW:T.GRASS;}
function w3Edge(k,x,y,m){const a=((x%8)+8)%8,b=((y%8)+8)%8,v=Math.abs(x*7+y*13)%4,key=k+a+b+'_'+m+v;let cv=W3TXE.get(key);if(cv)return cv;const im=w3Tx(k);if(!im)return null;const s=im.naturalWidth/8,q=64;cv=document.createElement('canvas');cv.width=cv.height=q;const c=cv.getContext('2d'),R=mulberry32(m*97+v*31+a*5+b*11+3);c.drawImage(im,a*s,b*s,s,s,0,0,q,q);c.globalCompositeOperation='destination-out';
 for(let s=0;s<4;s++)if(m>>s&1)for(let i=0;i<=7;i++){const p=i/7*q,r=q*(.05+R()*.13);c.beginPath();if(s===0)c.arc(p,0,r,0,7);if(s===1)c.arc(q,p,r,0,7);if(s===2)c.arc(p,q,r,0,7);if(s===3)c.arc(0,p,r,0,7);c.fill();}
 for(const [s,t,X,Y] of [[0,1,q,0],[1,2,q,q],[2,3,0,q],[3,0,0,0]])if(m>>s&1&&m>>t&1){c.beginPath();c.arc(X,Y,q*.36,0,7);c.fill();}
 if(W3TXE.size>600)W3TXE.clear();W3TXE.set(key,cv);return cv;}
/* きしべ：りくの がわを なみなみに けずる */
function w3Shore(k,x,y,m,dg,dp){const a=((x%8)+8)%8,b=((y%8)+8)%8,v=(x*7+y*13)&3,key='s'+k+a+b+'_'+m+'_'+dg+'_'+dp+v;let cv=W3TXE.get(key);if(cv)return cv;const im=k[0]==='#'?null:w3Tx(k);if(k[0]!=='#'&&!im)return null;const q=64;cv=document.createElement('canvas');cv.width=cv.height=q;const c=cv.getContext('2d');if(im){const s=im.naturalWidth/8;c.drawImage(im,a*s,b*s,s,s,0,0,q,q);}else{c.fillStyle=k;c.fillRect(0,0,q,q);}c.globalCompositeOperation='destination-out';
 const D=q*dp,wv=(t,o)=>Math.sin((t/q+o)*Math.PI*2)*3.2+Math.sin((t/q+o)*Math.PI*4+1)*1.6;
 const side=s=>{c.beginPath();const A=s&1?b:a;for(let t=0;t<=q;t+=4){const d=D+wv(t,A*.5);const [X,Y]=s===0?[t,d]:s===1?[q-d,t]:s===2?[t,q-d]:[d,t];t?c.lineTo(X,Y):c.moveTo(X,Y);}if(s===0){c.lineTo(q,-2);c.lineTo(0,-2);}if(s===1){c.lineTo(q+2,q);c.lineTo(q+2,0);}if(s===2){c.lineTo(q,q+2);c.lineTo(0,q+2);}if(s===3){c.lineTo(-2,q);c.lineTo(-2,0);}c.fill();};
 for(let s=0;s<4;s++)if(m>>s&1)side(s);
 const CR=[[q,0,0,1],[q,q,1,2],[0,q,2,3],[0,0,3,0]];CR.forEach(([X,Y,s,t],i)=>{const S0=m>>s&1,S1=m>>t&1;if(S0&&S1){const R=D+20,ox=X?q-D-20:D+20,oy=Y?q-D-20:D+20;c.save();c.beginPath();c.rect(X?q-R:0,Y?q-R:0,R,R);c.clip();c.beginPath();c.rect(-9,-9,q+18,q+18);c.moveTo(ox+20,oy);c.arc(ox,oy,20,0,Math.PI*2,true);c.closePath();c.fill();c.restore();}else if(!S0&&!S1&&dg>>i&1){c.beginPath();c.arc(X,Y,D+1,0,7);c.fill();}});
 if(W3TXE.size>900)W3TXE.clear();W3TXE.set(key,cv);return cv;}
function w3Pad(c,i,px,py){const p=LAKE.pads&&LAKE.pads[i];if(!p||!AIM3)return;const d=ASSET3.d[p[1]];c.drawImage(AIM3,d[0],d[1],d[2],d[3],px+(16+p[2]-d[4]/2)*2,py+(16+p[3]-d[5]/2)*2,d[4]*2,d[5]*2);}
/* その マスの 絵の 名前。土や 石は 草・雪の 上に のる（数が 大きいほど 上） */
const W3RK={g_pier:-1,g_sea:9,g_grass:0,g_shore:9,g_iwa:1.5,g_snow:1,g_sand:2,g_mori:3,g_path:4};
const w3Sea=()=>{try{return winOn()||G.season==='autumn';}catch(e){return false;}};
function w3Kd(x,y){if(!inMap(x,y))return null;const i=idx(x,y),t=tiles[i];if(t===T.SNOW)return 'g_snow';if(t===T.STONE)return w3PvK(x,y);if(t===T.BRIDGE)return 'g_pier';if(LAKE.w&&(LAKE.w[i]===2||!w3Sea())&&LAKE.w[i]&&LAKE.key[i]&&LAKE.key[i][0]==='3')return 'g_sea';if(x>=69&&x<73&&y>=32&&y<35)return 'g_town';if(LAKE.w&&LAKE.w[i])return w3Sea()&&LAKE.w[i]===1?null:'g_shore';if(LAKE.s&&LAKE.s[i])return w3Sea()?null:'g_grass';if(t===T.ROCKY)return w3Sea()?null:'g_iwa';
  if(t===T.SAND)return 'g_sand';if(w3Sea())return null;if(t===T.GRASS)return 'g_grass';if(t===T.FGRASS||t===T.DARK)return 'g_mori';if(t===T.PATH)return 'g_path';return null;}
const w3Rk=k=>k==null?9:W3RK[k]==null?5:W3RK[k];
/* 16×16マスを 1まいに ためる（1マス64px。いま 見える ところだけ） */
const W3CK=new Map(),W3CN=16;{const cl=gchunks.clear.bind(gchunks);gchunks.clear=()=>{cl();W3CK.clear();};}
/* v3.90 いちどに えがくと あるいて いて とまるので、1れつずつ すこしずつ えがける ように した（function*）。すすむ さきは w3Ahead が まえもって えがく */
const w3Old=v=>!v||(v.ms&&performance.now()-v.ms>400);let W3GJ=null;
{const cl=gchunks.clear.bind(gchunks);gchunks.clear=()=>{cl();W3GJ=null;};}
function w3Chunk(cx,cy){const key=cx+','+cy;let cv=W3CK.get(key);if(!w3Old(cv)){W3CK.delete(key);W3CK.set(key,cv);return cv;}
  let g=W3GJ&&W3GJ.k==='a'+key?W3GJ.g:w3ChunkG(cx,cy),q;do q=g.next();while(!q.done);if(W3GJ&&W3GJ.k==='a'+key)W3GJ=null;return q.value;}
function w3Ahead(){if(!S||!S.ch3||!G.playing||G.kj||G.scene!=='out')return;const t0=performance.now();
  while(performance.now()-t0<3){if(!W3GJ){const Z=W3CN*TS,M=TS*10,vx=G.cam.x,vy=G.cam.y,mx=vx+G.vw/2,my=vy+G.vh/2;let b=null,bd=1e9;
     for(let cy=Math.floor((vy-M)/Z);cy<=Math.floor((vy+G.vh+M)/Z);cy++)for(let cx=Math.floor((vx-M)/Z);cx<=Math.floor((vx+G.vw+M)/Z);cx++){if(cx*W3CN>=X1||cy*W3CN>=Y1||(cx+1)*W3CN<=X0||(cy+1)*W3CN<=Y0)continue;
       const d=Math.hypot((cx+.5)*Z-mx,(cy+.5)*Z-my),v=W3CK.get(cx+','+cy);if(d>=bd)continue;
       if(w3Old(v)){if(v&&v.ms&&d>Z*1.5)continue;b=['a'+cx+','+cy,()=>w3ChunkG(cx,cy)];bd=d;}
       else if(!v.full&&!v.ms){const gx=Math.floor(cx*W3CN/GCT),gy=Math.floor(cy*W3CN/GCT),k=gx+','+gy;if(!gchunks.has(k)){b=['b'+k,function*(){const q=yield* w3GcG(gx,gy);if(!gchunks.has(k)){gchunks.set(k,q);while(gchunks.size>12)gchunks.delete(gchunks.keys().next().value);}}];bd=d;}}}
     if(!b)return;W3GJ={k:b[0],g:b[1]()};}
   const J=W3GJ;if(J.g.next().done&&W3GJ===J)W3GJ=null;}}
function* w3ChunkG(cx,cy){const key=cx+','+cy;let cv,full=true;
  let miss=false;const TQ=(c,k,X,Y)=>{const im=w3Tx(k);if(!im){miss=true;return false;}const q=im.naturalWidth/8;c.drawImage(im,(((X%8)+8)%8)*q,(((Y%8)+8)%8)*q,q,q,(X-cx*W3CN)*64,(Y-cy*W3CN)*64,64,64);return true;};
  cv=document.createElement('canvas');cv.width=cv.height=W3CN*64;const c=cv.getContext('2d');let any=false;
  for(let y=cy*W3CN;y<cy*W3CN+W3CN;y++)for(let x=cx*W3CN;x<cx*W3CN+W3CN;x++){if(x===cx*W3CN)yield;if(!inMap(x,y))continue;const i=idx(x,y),t=tiles[i],px=(x-cx*W3CN)*64,py=(y-cy*W3CN)*64;
   let D=null,bd=1e9;for(const q of W3DGN){const r=q[0]();if(!w3in(x,y,{x:r.x-22,y:r.y-16,w:r.w+44,h:r.h+32}))continue;const d=Math.max(r.x-x,x-r.x-r.w+1,r.y-y,y-r.y-r.h+1,0);if(d<bd){bd=d;D=q;}}
   if(D){any=true;if(t===T.CAVE&&!objs[i])TQ(c,D[1],x,y);else{TQ(c,D[2],x,y);const f=d=>inMap(x,y+d)&&tiles[idx(x,y+d)]===T.CAVE&&!objs[idx(x,y+d)];const n=f(1)?.08:f(2)?.22:f(3)?.5:.8;c.fillStyle=`rgba(10,8,24,${n})`;c.fillRect(px,py,64,64);if(f(1)){c.fillStyle='rgba(10,8,24,.4)';c.fillRect(px,py+58,64,6);}}continue;}
   const k=w3Kd(x,y);if(!k){full=false;continue;}any=true;if(k==='g_sea'){TQ(c,k,x,y);w3Pad(c,i,px,py);continue;}
   if(k==='g_shore'){const ld=(a,b)=>inMap(x+a,y+b)&&tiles[idx(x+a,y+b)]!==T.WATER&&tiles[idx(x+a,y+b)]!==T.BRIDGE,m=(ld(0,-1)?1:0)|(ld(1,0)?2:0)|(ld(0,1)?4:0)|(ld(-1,0)?8:0),dg=(ld(1,-1)?1:0)|(ld(1,1)?2:0)|(ld(-1,1)?4:0)|(ld(-1,-1)?8:0);let un=null;for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]])if(ld(a,b)){const kk=w3Kd(x+a,y+b);if(kk&&W3RK[kk]!==9){un=kk;break;}}
    TQ(c,un||(LAKE.w[i]===2?'g_sand':'g_grass'),x,y);for(const [kk,dp] of [['g_sand',.1],['#c4ecf4',.24],['g_sea',.31]]){const e=w3Shore(kk,x,y,m,dg,dp);if(e)c.drawImage(e,px,py);else miss=true;}w3Pad(c,i,px,py);continue;}
   if(k==='g_pier'){const wt=(a,b)=>inMap(x+a,y+b)&&tiles[idx(x+a,y+b)]===T.WATER,N=wt(0,-1),B=wt(0,1),V=wt(-1,0)&&wt(1,0)||(!N&&!B&&(wt(-1,0)||wt(1,0)));
    if(V){const im=w3Tx(k);if(im){const q=im.naturalWidth/8;c.save();c.translate(px+32,py+32);c.rotate(Math.PI/2);c.drawImage(im,(((y%8)+8)%8)*q,(((x%8)+8)%8)*q,q,q,-32,-32,64,64);c.restore();}else miss=true;}else TQ(c,k,x,y);
    const bar=(X,Y,W,H)=>{c.fillStyle='#5a3a1e';c.fillRect(X,Y,W,H);c.fillStyle='rgba(255,220,160,.25)';c.fillRect(X,Y,W>H?W:3,W>H?3:H);};if(N)bar(px,py,64,8);if(B){bar(px,py+48,64,9);c.fillStyle='rgba(20,60,100,.45)';c.fillRect(px,py+57,64,7);}if(wt(-1,0))bar(px,py,8,64);if(wt(1,0))bar(px+56,py,8,64);
    if((x+y)%2===0){for(const [on,X,Y] of [[N,px+22,py-2],[B,px+22,py+42],[wt(-1,0),px-2,py+20],[wt(1,0),px+46,py+20]])if(on){c.fillStyle='#4a2c14';c.fillRect(X,Y,20,20);c.fillStyle='#a87848';c.fillRect(X+3,Y+2,14,10);}}continue;}
   const r=w3Rk(k);let m=0,un=null;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([a,b],s)=>{const kk=w3Kd(x+a,y+b);if(kk&&w3Rk(kk)<r&&(!inMap(x+a,y+b)||bldGrid[idx(x+a,y+b)]<0)){m|=1<<s;if(!un||w3Rk(kk)<w3Rk(un))un=kk;}});
   if(!m){TQ(c,k,x,y);continue;}TQ(c,un,x,y);const e=w3Edge(k,x,y,m);if(e)c.drawImage(e,px,py);else miss=true;}
  cv.any=any;cv.full=full&&any;cv.ms=miss?performance.now():0;{W3CK.set(key,cv);while(W3CK.size>Math.max(14,(Math.ceil(G.vw/512)+1)*(Math.ceil(G.vh/512)+1)+4))W3CK.delete(W3CK.keys().next().value);}return cv;}
{const dg=drawGround;drawGround=function(c,vx,vy,vw,vh){if(!S||!S.ch3||G.kj)return dg(c,vx,vy,vw,vh);const Z=W3CN*TS;let all=true;for(let cy=Math.floor(vy/Z);cy<=Math.floor((vy+vh)/Z);cy++)for(let cx=Math.floor(vx/Z);cx<=Math.floor((vx+vw)/Z);cx++){const v=w3Chunk(cx,cy);if(!v.full||v.ms)all=false;}if(!all)dg(c,vx,vy,vw,vh);
  for(let cy=Math.floor(vy/Z);cy<=Math.floor((vy+vh)/Z);cy++)for(let cx=Math.floor(vx/Z);cx<=Math.floor((vx+vw)/Z);cx++){const cv=w3Chunk(cx,cy);if(!cv.any)continue;const ox=cx*Z,oy=cy*Z,sx=Math.max(vx,ox),sy=Math.max(vy,oy),ex=Math.min(vx+vw,ox+Z),ey=Math.min(vy+vh,oy+Z);if(ex>sx&&ey>sy)c.drawImage(cv,(sx-ox)*2,(sy-oy)*2,(ex-sx)*2,(ey-sy)*2,sx,sy,ex-sx,ey-sy);}};}
/* はいけい（よこに くり返す） */
function w3BgX(c,k,x,y,w,h,off,Y,H){const im=w3Tx(k);if(!im)return false;const W=H*im.naturalWidth/im.naturalHeight,o=((off%W)+W)%W;for(let X=x-((x-o)%W+W)%W;X<x+w;X+=W)c.drawImage(im,X,Y,W+1,H);return true;}
/* ---------- かざり ---------- */
const W3DC=[["ym1",-42,-216,150,2],["ym3",-1,-212,70,0],["ym2",-9,-237,54,0],["ym5",-32,-219,84,1],["ym4",-12,-209,52,0],["ym7",-43,-231,96,1],["ym8",-19,-215,84,1],["ym3",-41,-222,70,0],["ym5",-4,-236,84,1],["ym6",-14,-234,120,1],["ym2",-28,-210,54,0],["ym1",-33,-236,150,2],["ym3",-40,-236,70,0],["ym2",-3,-218,54,0],["ym5",-7,-208,84,1],["ym4",-3,-226,52,0],["ym7",-45,-209,96,1],["ym3",-13,-214,70,0],["ym5",-15,-219,84,1],["ym2",-19,-224,54,0],["ym3",-25,-226,70,0],["ym2",-44,-239,54,0],["ym4",-27,-218,52,0],["ym8",-10,-227,84,1],["ym2",-34,-230,54,0],["ym4",-34,-208,52,0],["ym2",-45,-224,54,0],["ym4",-19,-234,52,0],["yv2",-75,-325,96,1],["ym3",-73,-332,66,0],["yv7",-82,-329,100,0],["ym8",-99,-328,80,1],["yv8",-97,-333,72,0],["yv5",-89,-333,88,1],["ym3",-83,-323,66,0],["ym3",-98,-323,66,0],["yv3",-91,-247,62,0],["yv6",-86,-247,96,1],["yv4",-86,-267,130,1],["yv8",-101,-272,72,0],["yv7",-79,-291,104,0],["yv7",-72,-278,104,0],["yv6",-84,-282,96,1],["yv3",-100,-300,62,0],["yv6",-97,-282,96,1],["yv4",-86,-253,130,1],["yv8",-82,-256,72,0],["yv7",-86,-262,104,0],["yv7",-85,-302,104,0],["yv6",-74,-252,96,1],["yv3",-89,-286,62,0],["yv6",-82,-296,96,1],["yv8",-89,-293,72,0],["yv7",-81,-246,104,0],["yv7",-97,-254,104,0],["yv6",-76,-270,96,1],["yv6",-90,-259,96,1],["yv8",-89,-272,72,0],["yv3",-71,-245,62,0],["yv4",-96,-297,130,1],["yv3",-78,-265,62,0],["yv3",-94,-263,62,0],["yv7",-88,-277,104,0],["yv8",-71,-266,72,0],["um4",289,21,92,1],["um8",290,50,48,0],["um3",365,21,74,1],["um2",357,48,106,1],["um6",307,49,90,1],["um1",317,44,92,1],["um6",334,45,90,1],["um7",320,63,50,0],["um7",322,51,50,0],["um5",308,22,130,1],["um4",337,50,92,1],["um8",319,55,48,0],["um3",364,40,74,1],["um2",331,57,106,1],["um6",303,37,90,1],["um1",343,33,92,1],["um7",294,52,50,0],["um7",346,52,50,0],["um5",299,52,130,1],["um4",344,22,92,1],["um8",285,26,48,0],["um3",340,44,74,1],["um6",284,42,90,1],["um1",330,65,92,1],["um6",349,37,90,1],["um7",295,37,50,0],["um4",315,58,92,1],["um8",347,45,48,0],["um3",290,45,74,1],["um2",312,52,106,1],["um1",284,32,92,1],["um6",302,23,90,1],["um7",307,33,50,0],["um7",296,22,50,0],["um4",360,36,92,1],["um8",335,61,48,0],["um6",366,47,90,1],["um7",341,18,50,0],["um8",165,43,46,0],["um8",165,22,46,0],["te7",232,-234,86,1],["te4",221,-257,80,0],["te3",245,-236,54,0],["te3",211,-225,54,0],["te8",247,-257,70,0],["te1",226,-227,88,1],["te4",240,-260,80,0],["te5",225,-253,84,1],["te6",231,-258,100,1],["te8",253,-225,70,0],["te2",239,-248,150,2],["te4",219,-227,80,0],["te7",211,-233,86,1],["te4",260,-237,80,0],["te3",253,-256,54,0],["te3",219,-261,54,0],["te8",219,-248,70,0],["te1",207,-228,88,1],["te4",258,-250,80,0],["te5",260,-259,84,1],["te6",217,-233,100,1],["te8",208,-259,70,0],["te2",253,-242,150,2],["te4",232,-223,80,0],["te4",247,-232,80,0],["te3",219,-239,54,0],["te3",206,-246,54,0],["te8",260,-242,70,0],["te1",259,-229,88,1],["te5",213,-260,84,1],["te6",254,-232,100,1],["te8",235,-238,70,0],["te4",206,-240,80,0],["te7",252,-261,86,1],["te4",229,-239,80,0],["te3",239,-255,54,0],["te3",234,-243,54,0],["te1",240,-225,88,1],["te4",245,-249,80,0],["te8",206,-235,70,0],["te8",235,-261,70,0],["te4",207,-223,80,0],["um8",277,-210,46,0],["te3",264,-194,54,0],["te7",263,-199,86,1],["te6",265,-205,100,1],["te4",276,-202,80,0],["te8",277,-191,70,0],["te7",289,-208,86,1],["um8",289,-192,46,0],["te3",282,-204,54,0],["te4",287,-196,80,0],["um8",272,-193,46,0],["te3",265,-210,54,0],["te3",293,-194,54,0],["to2",350,-260,110,1],["to3",330,-260,60,0],["to2",337,-259,110,1],["to4",356,-254,100,1],["to6",348,-238,120,1],["to1",358,-260,92,1],["to7",339,-238,116,1],["to3",335,-242,60,0],["to5",339,-264,66,0],["to8",330,-254,96,1],["to5",350,-254,66,0],["to3",353,-239,60,0],["to3",347,-265,60,0],["to5",333,-238,66,0],["to5",356,-243,66,0],["si3",262,76,88,1],["si1",243,95,84,1],["si8",246,76,84,1],["si4",266,83,150,1],["si5",253,76,70,0],["si6",233,87,64,0],["si5",238,92,70,0],["si2",238,81,130,2],["si5",262,92,70,0],["si6",257,97,64,0],["si6",257,78,64,0],["si6",266,89,64,0],["mo4",-26,-34,140,1],["mo5",-26,-39,74,0],["mo6",-33,-40,64,0],["mo1",-16,-35,70,0],["mo5",-38,-36,74,0],["mo3",-9,-30,110,1],["mo1",-35,-33,70,0],["mo7",-6,21,56,0],["mo7",-30,-37,56,0],["mu5",-9,-52,84,0],["mu7",-26,-55,72,0],["mu1",-35,-54,96,1],["mu4",-16,-56,74,0],["mu5",-35,-43,96,1],["ti2",70,-356,74,1],["ti6",62,-356,62,0],["ti7",68,-344,56,0],["ti4",75,-356,62,0],["ki8",112,-358,72,1],["ki3",113,-373,74,1],["ki6",119,-358,64,0],["ki6",108,-358,64,0],["ki6",118,-373,64,0],["ki6",116,-346,64,0],["ko7",167,-385,96,1],["ko8",151,-385,46,0],["ko6",162,-364,88,1],["ko1",161,-385,92,1],["ko3",162,-347,92,1],["ko7",157,-347,96,1],["ko1",146,-385,92,1],["ko5",155,-364,62,0]];
const W3DCX=[['ti1',65,-381.6,110],['ti6',55,-379,58],['ti6',75,-379,58],['ti7',58.5,-382,54],['ti7',71.5,-382,54],['ti5',54.8,-372,70],['ti5',75.2,-372,70],['ti4',54.8,-366,56],['ti4',75.2,-366,56],['ti8',55.2,-362,54],['ti3',74.4,-362,74],['fu8',303.8,-15.6,78],['fu7',292.5,-20.6,96],['fu4',294.9,-20.8,48],['fu2',284.9,-17,34],['fu3',290,-11.9,46],['fu5',296,-11.8,50],['fu1',341,-110.6,74],['fu2',339,-110.8,36],['fu2',343,-110.8,36],['fu5',333.4,-102.7,52],['fu5',348.2,-102.7,52],['fu3',343.5,-102.4,48],['fu8',328.4,-105.6,86],['fu6',338.5,-102.2,96]];
const W3DS=new Set();window.__w3ds=W3DS;for(const [k,x,y,w,r] of W3DC)if(r&&!(Math.abs(x-250)<14&&Math.abs(y-87)<12))for(let i=-r+(r>1?0:0);i<=r;i++){if(Math.abs(i)*TS-10<w/2)W3DS.add((x+i)+','+y);}
{const s=isSolid;isSolid=function(tx,ty){if(S&&S.ch3&&S.mq&&W3DS.has(tx+','+ty)){const p=G.player;if(!(p&&W3DS.has(Math.floor(p.x/TS)+','+Math.floor((p.y-4)/TS))))return true;}return s(tx,ty);};window.__w3.isSolid=(x,y)=>isSolid(x,y);}
{const cl=c2CastleL;c2CastleL=function(c,L){cl(c,L);if(!S||!S.ch3||!S.mq||G.scene!=='out')return;const p=G.player,vx=G.vw*.75+140,vy=G.vh*.75+200;for(const A of [W3DC,W3DCX])for(const [k,x,y,w] of A){const X=x*TS+16,Y=y*TS+24;if(Math.abs(X-p.x)<vx&&Math.abs(Y-p.y)<vy)L.push({y:Y,f:()=>w3Prop(c,k,X,Y,w)});}};}
for(const k of ['g_sea','g_snow','g_town','g_grass','g_path','g_mori','g_sand'])w3Tx(k);
/* たたかいの あいだは「はなす」より「こうげき」を 先に */
{const fa=findAction;findAction=function(){const a=fa();if(a&&S&&S.ch3&&/^💬/.test(a.l||'')&&document.body.classList.contains('w3bt')&&nearestMob(150))return {l:'こうげき',f:()=>{const m=nearestMob(90);if(m)faceTo(m.x,m.y);swing();}};return a;};window.__w3.findAction=()=>findAction();}
/* ---------- 第三章の おんがく（作：フテ猫実行委員会・Suno） ----------
   c2＝タイトル・はじまりの まち・いえの なか・ほかの まち */
MUS.tracks.c2={src:'/futeneko-world3/bgm_w3main.mp3?v=1',vol:.37};
/* ばしょごとの きょく。k は もとの しくみが えらんだ きょく。ボスなど とくべつな きょくの ときは かえない */
MUS.tracks.mura={src:'/futeneko-world3/bgm_w3mura.mp3?v=1',vol:.35};
MUS.tracks.yuki={src:'/futeneko-world3/bgm_w3yuki.mp3?v=1',vol:.35};
MUS.tracks.umi={src:'/futeneko-world3/bgm_w3umi.mp3?v=1',vol:.35};
MUS.tracks.teikoku={src:'/futeneko-world3/bgm_w3teikoku.mp3?v=1',vol:.35};
MUS.tracks.boss={src:'/futeneko-world3/bgm_w3boss.mp3?v=1',vol:.36};
MUS.tracks.fushigi={src:'/futeneko-world3/bgm_w3fushigi.mp3?v=1',vol:.35};
const W3MUS=[['saigo',S6S],['fushigi',W3WOOD],['fushigi',NU],['fushigi',S3IN],['fushigi',S6I], /* ささやきの もり／しろの ちか／しずんだ きんの しろ／よつかど島 */
 ['teikoku',{x:200,y:-268,w:98,h:80}],['teikoku',S4TA],['teikoku',S4F], /* ていこくの みなと・みやこ／きしゃ／だいこうじょう */
 ['mura',{x:-37,y:-61,w:54,h:23}], /* まぜこぜの むら・まきば・いちば・えき */
 ['yuki',{x:-195,y:-392,w:277,h:199}], /* ゆきの みやこ・むら・やまみち */
 ['umi',{x:276,y:-40,w:128,h:112}],['umi',{x:174,y:-60,w:230,h:124}]]; /* うみの くに・かいぞくせん・きんの やね／むらの みなとからの ふなたび */
let W3MUSk=null;
MUS.tracks.kuro={src:'/futeneko-world3/bgm_w3kuro.mp3?v=1',vol:.36};
let W3MUSb=0,W3MUSn='boss';
MUS.tracks.ikusa={src:'/futeneko-world3/bgm_w3ikusa.mp3?v=1',vol:.36};
/* 四カ国の たたかい：第5話の たたかい ぜんぶと、第6話の だいがっせん */
const w3MusWar=()=>/^n5_/.test(mqStep()||'')||!!(G.n6b&&G.n6b.k==='army')||mqStep()==='n6_army';
MUS.tracks.saigo={src:'/futeneko-world3/bgm_w3saigo.mp3?v=1',vol:.37};
/* うわさの まおう：第6話の 島と 空の たたかい */
const w3MusLast=()=>!!(G.n6b&&/^(big|sky)$/.test(G.n6b.k))||/^n6_(big|sky)$/.test(mqStep()||'');
const w3MusFight=()=>w3MusLast()?'saigo':w3MusWar()?'ikusa':'boss';
MUS.tracks.kokoro={src:'/futeneko-world3/bgm_w3kokoro.mp3?v=1',vol:.38};
/* こころの ばめん：この えが 出たら、その はなしが おわるまで */
const W3HEART=new Set(['night','letter','teach','bow','foot','s_night','s_bento','e_letter','e_sorry','e_promise','w_help','w_admit','w_memory','u_admit','u_hand','u_tiny','u_letter','u_door'].map(k=>'w3:'+k));
/* エンディングの うた：ゆうめしの ばめんから はじまり、エンドロールの さいごまで。エンドロールは うたの ながさに あわせる */
MUS.tracks.ending={src:'/futeneko-world3/bgm_w3end.mp3?v=1',vol:.42};
function w3EndSong(){G.endMus=1;const a=MUS.el.ending;try{if(a)a.currentTime=0;}catch(e){}}
{const c=n6Credits;n6Credits=function(){const a=MUS.el.ending;if(!G.endMus||!a||a.currentTime>45)w3EndSong();G.n6es=0;G.n6cd=0;c();
  let n=0;const iv=setInterval(()=>{const a=MUS.el.ending;if(!$('cutsc')||++n>20)return clearInterval(iv);if(a&&!a.paused&&a.currentTime>0&&isFinite(a.duration)&&MUS.cur==='ending'){G.n6cd=Math.max(80,a.duration-a.currentTime-6);clearInterval(iv);}},300);};}
let W3HTg=null,W3HTt=-9e9;
function w3MusHeart(){const g=G.c2pg,now=performance.now(),o=g&&g.L&&g.L[g.i];
  if(o){if(o.pic==='w3:u_end'&&!G.endMus&&!G.n6es){G.n6es=1;w3EndSong();}if(o.pic==='w3:u_end'||o.pic==='w3:e_shadow'){W3HTg=null;W3HTt=-9e9;return false;}if(W3HEART.has(o.pic))W3HTg=g.L;if(W3HTg===g.L){W3HTt=now;return true;}return false;}
  if(G.n6ln&&!$('cutsc')&&mqStep()==='n6_home'){W3HTt=now;return true;} /* とうちゃんの てがみ */
  return now-W3HTt<1200;}
/* クロネコの テーマ：第2話の けっとうと、第6話で クロネコを うごかす あいだ */
const w3MusKuro=()=>!!G.n6ku||mqStep()==='n2_duel'&&!!(w3Mob('w3kuro')||G.n2kT);
function w3MusPick(k){if(!S||!S.ch3||!G.playing||!['c2','field','res','maou'].includes(k))return W3MUSk=null,k;
  if(w3MusHeart()){W3MUSb=0;return W3MUSk=null,'kokoro';}
  if(w3MusKuro()){W3MUSb=0;G.w3kuT=performance.now();return W3MUSk=null,'kuro';}if(performance.now()-(G.w3kuT||-9e9)<3500)return 'kuro';
  if(document.body.classList.contains('w3bt')){W3MUSb=performance.now();return W3MUSk=null,W3MUSn=w3MusFight();}if(W3MUSb&&performance.now()-W3MUSb<2500)return W3MUSn;W3MUSb=0;if(k==='res')return W3MUSk=null,W3MUSn=w3MusFight();if(k==='maou')return W3MUSk=null,k; /* ボスの たいりょくが 出て いる あいだ */
  if(G.scene!=='out')return k;
  const x=Math.floor(G.player.x/TS),y=Math.floor(G.player.y/TS);if(/^n5_(def|ice|ship|train)$/.test(mqStep()||'')&&[S5F,S5I,S5D,S4TA].some(r=>inRect(x,y,r)))return W3MUSk=null,'ikusa'; /* たたかいの あいまも つづける */
  for(const [n,r] of W3MUS){const m=W3MUSk===n?5:0;if(inRect(x,y,{x:r.x-m,y:r.y-m,w:r.w+m*2,h:r.h+m*2}))return W3MUSk=n;}return W3MUSk=null,k;}
{const f=musSet;musSet=function(k){k=w3MusPick(k);const a=k==='ending'&&S&&S.ch3&&$('cutsc')&&MUS.el.ending,t=a&&a.paused?a.currentTime:0;f(k);if(t>1&&a.currentTime<1)a.currentTime=t;};} /* がめんを はなれても、うたは つづきから */
