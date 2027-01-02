
/* 絵の よみこみの じゅんばん：いえ・木・じめんが さき、とおくの ボスは あと。6まいずつ。しっぱいしたら よみなおす */
var O=window.Image,D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),W=[],run=0;
function rank(u){var p=0;try{p=G.playing?1:0;}catch(e){}if(/(^|\/)assets\d?\.webp|title|g_grass|g_ishi/.test(u))return 0;if(p)return 1;if(/\/[gbp]_|spring|autumn|winter/.test(u))return 2;if(/boss_|mob_|pet_fly|t_port|t_castle|t_boat|r_tent|r_bench/.test(u))return 6;return 4;}
function pump(){while(run<6&&W.length){var b=0;for(var i=1;i<W.length;i++)if(W[i].r<W[b].r)b=i;go(W.splice(b,1)[0]);}}
function go(j){var im=j.im,done=0;if(im.__u!==j.u)return;run++;
 var end=function(){if(done)return;done=1;clearTimeout(t);run--;pump();},off=function(){im.removeEventListener('load',ok);im.removeEventListener('error',ng);},
 ok=function(){off();end();},
 ng=function(){off();end();if(im.__u===j.u&&j.n<12){j.n++;setTimeout(function(){W.push(j);pump();},Math.min(15000,500*j.n*j.n));}},
 t=setTimeout(end,20000);
 im.addEventListener('load',ok);im.addEventListener('error',ng);D.set.call(im,j.n?j.u+(j.u.indexOf('?')<0?'?':'&')+'r='+j.n:j.u);}
window.Image=function(w,h){var im=new O(w,h);Object.defineProperty(im,'src',{configurable:true,enumerable:true,get:function(){return D.get.call(im)||im.__u||'';},set:function(u){u=String(u);im.__u=u;if(!u||/^(data|blob):/.test(u)||im.__own)return D.set.call(im,u);W.push({im:im,u:u,r:rank(u),n:0});setTimeout(pump,0);}});return im;};
window.Image.prototype=O.prototype;window.__w3imq=function(){return W.length+run;};
/* おもい しごとを すこしずつ すすめる（だいめいが めん で とまらない ように） */
var BG=[];window.w3Bg=function(g){BG.push(g);if(BG.length===1)setTimeout(bg,30);};function bg(){var t=performance.now();while(BG.length&&performance.now()-t<6){try{if(BG[0].next().done)BG.shift();}catch(e){BG.shift();}}if(BG.length)setTimeout(bg,12);}