import json
A={}
for k,c in(('fute','F'),('chappy','C'),('chappy_nohat','N'),('mama','T'),('papa','D'),('kuro','K')):
    j=json.load(open(f'/home/claude/m3d/a3_{k}.json'));s=json.load(open(f'/home/claude/m3d/seg_{c}.json'));m=json.load(open(f'/home/claude/m3d/meta_{c}.json'))
    j['g']={d:[round((v[0]-m['fx'])/m['stand'],3),round((v[1]-m['fy'])/m['stand'],3),round((v[2]-m['fx'])/m['stand'],3),round((v[3]-m['fy'])/m['stand'],3)] for d,v in s.items()}
    j['src']=f'/futeneko-world3/img/a3_{k}.webp?v={m["bytes"]}';j['hh']={'mama':59,'papa':62}.get(k,57);A[k]=j
    if k!='kuro':
        t=json.load(open('/home/claude/m3d/a3_%s2.json'%k+''));j['t']={'f':t['f'],'src':f'/futeneko-world3/img/a3_{k}2.webp?v='+str(json.load(open('/home/claude/m3d/meta_%stool.json'%c))['bytes'])}
MINI=json.load(open('/home/claude/m3d/mini.json'))
for k,v in MINI.items(): A[k]['m']=v
JS='''/* フテ猫ワールド 第三章 — 3Dモデルから えがいた フテ猫・チャッピーちゃん・クロネコ・おかあさん・おとうさん（v3.81〜）
   3Dモデルを そのまま うごかすと スマホには おもいので、まえもって 8ほうこうの コマに えがいて ある（作りかたは プロジェクトの 制作メモ） */
const W3A3='''+json.dumps(A,separators=(',',':'))+''';
/* 絵は はやめに よみこむ。とどかなかったら なんども やりなおす。とどくまでは とても 小さい 絵（m）を 出す */
{const load=(o,src)=>{const pre=window.__w3pre&&window.__w3pre[src];if(pre)delete window.__w3pre[src];const im=pre||new Image();im.__own=1;o.im=im;o.rdy=0;
  const good=()=>{const f=()=>{o.rdy=1;o.n=0;};im.decode?im.decode().then(f,f):f();},bad=()=>{o.n=(o.n||0)+1;if(o.n>8){o.ng=1;return;}setTimeout(()=>{if(o.im===im)load(o,src);},Math.min(8000,700*o.n));};
  if(pre&&im.complete)return im.naturalWidth?good():bad();im.onload=good;im.onerror=bad;if(!pre){im.decoding='async';try{im.fetchPriority='high';}catch(e){}im.src=src;}};
 const mini=A=>{const m=A.m;if(!m.im){m.im=new Image();m.im.src=m.src;}return m.im.complete&&m.im.naturalWidth?m:null;};for(const k in W3A3)mini(W3A3[k]);
 const ok=k=>{const A=W3A3[k];if(!A||A.ng)return 0;if(!A.im)load(A,A.src);return A.rdy&&A.im.naturalWidth?2:1;};
 const tl=A=>{const t=A.t;if(!t)return null;if(!t.im&&!t.ng)load(t,t.src);return t.rdy&&t.im.naturalWidth?t:null;};
 const D8=['r','dr','d','dl','l','ul','u','ur'],D4={down:'d',up:'u',left:'l',right:'r'},HAS={d:'down',u:'up',l:'left',r:'right'},mem=new WeakMap();
 /* すすむ むきから 8ほうこうを きめる。とまったら さいごの むきの まま */
 const d8=p=>{let m=mem.get(p);const b=D4[p.dir||'down'];if(!m){mem.set(p,m={x:p.x,y:p.y,d:b,b});return b;}const dx=p.x-m.x,dy=p.y-m.y,l=Math.hypot(dx,dy);
  if(l>.25){m.x=p.x;m.y=p.y;if(p.moving&&l<40){let a=Math.atan2(dy,dx)/(Math.PI/4),n=(Math.round(a)+8)%8;const c=D8.indexOf(m.d);let df=Math.abs(a-(c>4?c-8:c));df=Math.min(df,8-df);if(df>.62)m.d=D8[n];}else m.d=b;m.b=b;}
  else if(b!==m.b){m.b=b;m.d=b;}
  if(!m.d.includes(b))m.d=b;return m.d;};
 const use=(ch,p)=>{if(!W3A3[ch])return 0;const cos=p&&p.cos!==undefined?p.cos:(S&&S.cos);if(ch!=='kuro'&&cos)return 0;return ok(ch);};
 /* ヘルメットを ぬいだ チャッピーちゃんは べつの え */
 const rs=(ch,p)=>ch==='chappy'&&(p&&p!==G.player&&p.nh!==undefined?p.nh:S&&S.nohat)?'chappy_nohat':ch;
 const ai=animImg;animImg=function(k){if(W3A3[k]){const s=ok(k);if(s===2)return W3A3[k].im;if(s===1)return null;}return ai(k);};
 const ha=hasAnim;hasAnim=function(ch){return W3A3[ch]&&ok(ch)===2?true:ha(ch);};
 const o=drawAvatar0;drawAvatar0=function(c,ch,x,y,p){const r3=rs(ch,p),u=use(r3,p);if(!u)return o(c,ch,x,y,p);
  const A=W3A3[r3];if(p.inv>0&&Math.floor(p.inv*20)%2===0)c.globalAlpha=.45;c.fillStyle='rgba(0,0,0,.24)';c.beginPath();c.ellipse(x,y,14,5,0,0,7);c.fill();
  if(u===2){const t=(p.farm||(p.toolT||0)>0)&&tl(A),e=d8(p),b=D4[p.dir||'down'],tool=(p.toolT||0)>0?p.tool:null,T=performance.now();let k;c.save();c.translate(x,y);
   if(tool==='sword'||(!tool&&(p.atkT||0)>0)){const pr=tool?1-p.toolT/(p.toolMax||.32):1-p.atkT/.25;k='atk_'+b+'_'+clamp(Math.floor(pr*5),0,4);}
   else if(t&&tool&&TOOLANIM[tool])k=TOOLANIM[tool]+'_'+b+'_'+clamp(Math.floor((1-p.toolT/(p.toolMax||.48))*4),0,3);
   else if(t&&p.farm&&G.scene!=='in'&&t.f[(p.hold||'hoe')+'_'+b+'_0']){k=(p.hold||'hoe')+'_'+b+'_0';if(p.moving){const ph=(p.anim||0)*11;c.translate(0,-Math.abs(Math.sin(ph))*3.5);c.rotate(Math.sin(ph)*.06);}}
   else if(p.moving)k='walk_'+e+'_'+Math.floor((p.anim||0)*12)%8;
   else k='idle_'+e+'_'+[0,1,0,3][Math.floor(T/420)%4];
   const sh=A.f[k]?A:t&&t.f[k]?t:A,f=sh.f[k]||A.f['idle_'+b+'_0'],q=A.hh/A.h;c.drawImage(sh.im,f[0],f[1],f[2],f[3],-f[4]*q,-f[5]*q,f[2]*q,f[3]*q);c.restore();}
  else{const m=mini(A),e=d8(p);if(m){const f=m.f[e],q=A.hh/A.h/m.s;c.drawImage(m.im,f[0],f[1],f[2],f[3],x-f[4]*q,y-f[5]*q-(p.moving?Math.abs(Math.sin((p.anim||0)*11))*3:0),f[2]*q,f[3]*q);}}
  c.globalAlpha=1;};
 /* キャラえらびの 絵も 3Dから（まえの 大きい 絵を よみこまない） */
 const cd=csDraw;csDraw=function(cv,id,t,mv){const A=W3A3[id];if(!A||A.ng)return cd(cv,id,t,mv);const c=cv.getContext('2d'),u=ok(id),m=u===2?null:mini(A);c.clearRect(0,0,cv.width,cv.height);if(u!==2&&!m)return;
  const gx=cv.width/2,gy=cv.height-8,f=u===2?A.f[mv?'walk_d_'+Math.floor(t*9)%8:'idle_d_0']:m.f.d,q=cv.height*.84/A.h/(u===2?1:m.s);c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(gx,gy,cv.height*.17,cv.height*.035,0,0,7);c.fill();c.drawImage(u===2?A.im:m.im,f[0],f[1],f[2],f[3],gx-f[4]*q,gy-f[5]*q,f[2]*q,f[3]*q);};
 /* あそびはじめて すこし したら、クロネコの 絵も よんで おく */
 let kt=0;const iv=setInterval(()=>{if(G.playing&&++kt>5){ok('kuro');ok('fute');clearInterval(iv);}},3000);
 /* けんの ほのお・ひかりの ばしょも あたらしい けんに あわせる */
 const fb=drawFireBlade;drawFireBlade=function(c,ch,x,y,p,kind){const r3=rs(ch,p);if(use(r3,p)!==2)return fb(c,ch,x,y,p,kind);const n=BLADE_SEG.n;BLADE_SEG.n=Object.assign({},n,{[p.dir||'down']:W3A3[r3].g[d8(p)]});try{return fb(c,ch,x,y,p,kind);}finally{BLADE_SEG.n=n;}};
 
}
'''
open('/home/claude/site/futeneko-world3/story3_g.js','w').write(JS);print(len(JS))
