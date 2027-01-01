/* フテ猫ワールド 第三章 — 音楽の ならしかた（v3.86〜）
   まえは はじめに 20きょく いじょうを いっぺんに よみこんで いた。スマホでは 音が きえたり、えが とどかなかったり した。
   いまは プレイヤーを 2だい だけ 使い、ながす きょくだけを よみこむ。 */
{const SIL=(()=>{const n=800,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i);};w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);let s='';for(const x of b)s+=String.fromCharCode(x);return 'data:audio/wav;base64,'+btoa(s);})();
 const KEEP=['c2','field','xm1','xm2'],pos={},http=location.protocol.startsWith('http');MUS.dk=null;
 const play=a=>{try{const p=a.play();if(p&&p.catch)p.catch(()=>{});return p;}catch(e){return null;}};
 const mk=()=>{const a=new Audio();if(http)a.crossOrigin='anonymous';a.setAttribute('playsinline','');a.preload='auto';const d={a,g:null,k:null,ok:0,stop:0};
  try{if(AC&&http){const n=AC.createMediaElementSource(a);d.g=AC.createGain();d.g.gain.value=0;n.connect(d.g);d.g.connect(AC.destination);}}catch(e){d.g=null;}
  if(!d.g)a.volume=0;a.addEventListener('ended',()=>{if(d.k==='ending')G.endMus=0;});return d;};
 /* さわった ときに、2だいとも「ならして よい」に する */
 const unlock=()=>{for(const d of MUS.dk||[]){if(d.ok)continue;if(!d.k)d.a.src=SIL;const k=d.k,p=play(d.a);if(p&&p.then)p.then(()=>{d.ok=1;if(d.k===k&&(!k||MUS.cur!==k))d.a.pause();},()=>{});else d.ok=1;}};
 const resume=()=>{if(AC&&AC.state!=='running'){try{const p=AC.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}}};
 musInit=function(){if(!MUS.dk){MUS.dk=[mk(),mk()];MUS.unlocked=true;}unlock();};
 const holder=k=>MUS.dk.find(d=>d.k===k);
 musSet=function(k){const target=bgmOn&&soundOn&&!document.hidden?k:null;if(target===MUS.cur||!MUS.dk)return;
  const old=MUS.cur;MUS.cur=target;
  if(old){const d=holder(old);if(d){musVol(old,0,1);MUS.fadeT=1;setTimeout(()=>{MUS.fadeT=0;if(MUS.cur!==old&&d.k===old){pos[old]=d.a.currentTime;d.a.pause();d.stop=1;}},1100);}}
  if(!target||!MUS.tracks[target])return;
  let d=holder(target);
  if(!d){d=MUS.dk.find(x=>!x.k)||MUS.dk.find(x=>x.k!==old);if(d.k){if(!d.stop)pos[d.k]=d.a.currentTime;delete MUS.el[d.k];delete MUS.gain[d.k];}
   d.k=target;d.stop=0;d.a.pause();if(d.g){try{d.g.gain.cancelScheduledValues(AC.currentTime);d.g.gain.setValueAtTime(0,AC.currentTime);}catch(e){}}else d.a.volume=0;
   d.a.loop=target!=='ending';d.a.src=MUS.tracks[target].src;MUS.el[target]=d.a;MUS.gain[target]=d.g;
   const t=KEEP.includes(target)?pos[target]||0:0;if(t>1)d.a.addEventListener('loadedmetadata',()=>{if(d.k===target)try{d.a.currentTime=t;}catch(e){}},{once:true});}
  else if(d.stop){d.stop=0;if(!KEEP.includes(target))try{d.a.currentTime=0;}catch(e){}}
  play(d.a);musVol(target,MUS.tracks[target].vol,1);};
 /* とまって しまった きょくを よみなおす */
 let lt=-1,la=0;const tk=musTick;musTick=function(dt){tk(dt);const d=MUS.dk&&MUS.cur&&holder(MUS.cur);if(!d||d.a.paused||(AC&&AC.state!=='running')){lt=-1;return;}
  const n=performance.now();if(d.a.currentTime!==lt){lt=d.a.currentTime;la=n;return;}
  if(n-la>(d.a.error||d.a.networkState!==2?6000:25000)){la=n;const t=d.a.currentTime;try{d.a.load();if(t>1)d.a.addEventListener('loadedmetadata',()=>{try{d.a.currentTime=t;}catch(e){}},{once:true});}catch(e){}play(d.a);}};
 /* iPhoneは ゆびを はなした ときしか 音を はじめられない。セーブの つづきからでも かならず はじめる */
 const ges=()=>{if(!MUS.dk){if(typeof G!=='undefined'&&G.playing)initAudio();return;}resume();unlock();const d=MUS.cur&&holder(MUS.cur);if(d&&d.a.paused&&bgmOn&&soundOn&&!document.hidden&&!d.a.ended)play(d.a);};
 for(const t of ['touchend','pointerup','click','keydown'])document.addEventListener(t,ges,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(!AC)return;try{if(document.hidden){const p=AC.suspend();if(p&&p.catch)p.catch(()=>{});}else resume();}catch(e){}});
}
