'use strict';
/* =====================================================================
   基本ユーティリティ
   ===================================================================== */
const APP_VER = '1.72';
const $ = id => document.getElementById(id);
const FONT_FAMILY = '"MS Gothic","Meiryo","Yu Gothic",monospace';
const FONT_SERIF = '"MS Mincho","Yu Mincho","Hiragino Mincho ProN",serif';
const FONT_PX = 130;               // 文字の基準描画サイズ（100単位＝文字高さ）
const LIBREDWG_URLS = [            // DWG変換ライブラリの探索順（同じ場所の lib → CDN）
  './lib/libredwg-web.js',
  'https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.9.10/wasm/libredwg-web.js'
];
const store = {
  mem: new Map(), nosave: false,      // nosave：この端末に残さない（画面を閉じるまでの間だけ、mem に覚えておく）
  init(){ try{ this.nosave = localStorage.getItem('cadv:nosave') === '1'; }catch(e){ this.nosave = true; } if(this.nosave) this.wipe(); },
  get(k){ if(this.nosave) return this.mem.has(k) ? JSON.parse(this.mem.get(k)) : null; try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } },
  set(k,v){ if(this.nosave){ this.mem.set(k, JSON.stringify(v)); return; } try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  keys(){ const a=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k.startsWith('cadv:') && k!=='cadv:nosave') a.push(k); } }catch(e){} return a; },
  wipe(){ for(const k of this.keys()) try{ localStorage.removeItem(k); }catch(e){} },
  /* 残さない設定にすると、これまでに保存した内容も消す。開いている間の状態は mem に引き継ぐ */
  setNoSave(on){ if(on === this.nosave) return; if(on){ for(const k of this.keys()) this.mem.set(k, localStorage.getItem(k)); this.wipe(); this.nosave = true; try{ localStorage.setItem('cadv:nosave','1'); }catch(e){} }
    else { this.nosave = false; try{ localStorage.removeItem('cadv:nosave'); for(const [k,v] of this.mem) localStorage.setItem(k, v); }catch(e){} this.mem.clear(); } }
};
store.init();
/* ほかのタブで「履歴を残さない」を切り替えたら、このタブもそろえる */
window.addEventListener('storage', ev => { if(ev.key==='cadv:nosave'){ store.nosave = ev.newValue === '1'; if(typeof renderKeep==='function') renderKeep(); } });
/* 大文字・小文字を区別しない名前の表（DXFのレイヤー名・ブロック名） */
class CIMap {
  constructor(){ this.m = new Map(); }
  get(k){ const e = this.m.get(String(k).toUpperCase()); return e && e[1]; } has(k){ return this.m.has(String(k).toUpperCase()); }
  name(k){ const e = this.m.get(String(k).toUpperCase()); return e ? e[0] : k; }      // 登録されている表記
  set(k,v){ this.m.set(String(k).toUpperCase(), [k,v]); return this; }
  *keys(){ for(const e of this.m.values()) yield e[0]; } [Symbol.iterator](){ return this.m.values(); } get size(){ return this.m.size; }
}
const tick = () => new Promise(r => setTimeout(r, 0));
const nextFrame = () => new Promise(r => requestAnimationFrame(()=>setTimeout(r,0)));
function fmtNum(v, d){ return Number(v).toLocaleString('ja-JP',{minimumFractionDigits:d,maximumFractionDigits:d}); }
function natCmp(a,b){ return a.localeCompare(b,'ja',{numeric:true,sensitivity:'base'}); }
function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
class Cancelled extends Error { constructor(){ super('中止しました'); } }

/* ---------- 2Dアフィン行列 [a,b,c,d,e,f]  x'=a x + c y + e, y'=b x + d y + f ---------- */
const I_M = [1,0,0,1,0,0];
function mMul(A,B){ return [A[0]*B[0]+A[2]*B[1], A[1]*B[0]+A[3]*B[1], A[0]*B[2]+A[2]*B[3], A[1]*B[2]+A[3]*B[3],
  A[0]*B[4]+A[2]*B[5]+A[4], A[1]*B[4]+A[3]*B[5]+A[5]]; }
function mT(x,y){ return [1,0,0,1,x,y]; }
function mR(a){ const c=Math.cos(a), s=Math.sin(a); return [c,s,-s,c,0,0]; }
function mS(x,y){ return [x,0,0,y,0,0]; }
/* 相似変換なら拡大率、そうでなければ null（厳密な長さ・面積を使えるかの判定） */
function simScale(M){
  const sx = Math.hypot(M[0],M[1]), sy = Math.hypot(M[2],M[3]), dot = M[0]*M[2]+M[1]*M[3];
  if(sx < 1e-300) return null;
  return (Math.abs(sx-sy) <= 1e-9*sx && Math.abs(dot) <= 1e-9*sx*sx) ? sx : null;
}

/* ---------- AutoCAD Color Index ---------- */
const ACI = (() => {
  const t = new Array(256).fill('#ffffff');
  const hex = (r,g,b) => '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const base = {1:[255,0,0],2:[255,255,0],3:[0,255,0],4:[0,255,255],5:[0,0,255],6:[255,0,255],7:[255,255,255],8:[128,128,128],9:[192,192,192]};
  for(const k in base) t[k] = hex(...base[k]);
  const vals = [1,1,.8,.8,.6,.6,.5,.5,.3,.3];
  for(let i=10;i<250;i++){
    const h = Math.floor((i-10)/10)*15, sub=(i-10)%10, v=vals[sub], s = sub%2 ? .5 : 1;
    const c=v*s, x=c*(1-Math.abs((h/60)%2-1)), m=v-c; let r,g,b;
    if(h<60)[r,g,b]=[c,x,0]; else if(h<120)[r,g,b]=[x,c,0]; else if(h<180)[r,g,b]=[0,c,x];
    else if(h<240)[r,g,b]=[0,x,c]; else if(h<300)[r,g,b]=[x,0,c]; else [r,g,b]=[c,0,x];
    t[i] = hex((r+m)*255,(g+m)*255,(b+m)*255);
  }
  [51,80,105,130,190,255].forEach((g,k)=>t[250+k]=hex(g,g,g));
  return t;
})();
const tcHex = v => '#'+(v & 0xffffff).toString(16).padStart(6,'0');

/* ---------- 面積・長さ ---------- */
function ringSignedArea(p){ // フラット配列。先頭点基準の相対座標で計算（桁落ち対策）
  const n = p.length/2; if(n < 3) return 0;
  const ox = p[0], oy = p[1]; let a = 0;
  for(let i=0;i<n;i++){ const j=(i+1)%n; a += (p[2*i]-ox)*(p[2*j+1]-oy) - (p[2*j]-ox)*(p[2*i+1]-oy); }
  return a/2;
}
function reverseRing(p){ const n=p.length/2; for(let i=0,j=n-1;i<j;i++,j--){ let t=p[2*i]; p[2*i]=p[2*j]; p[2*j]=t; t=p[2*i+1]; p[2*i+1]=p[2*j+1]; p[2*j+1]=t; } }
function flatLen(p, closed){
  let L=0; for(let i=2;i<p.length;i+=2) L+=Math.hypot(p[i]-p[i-2], p[i+1]-p[i-1]);
  if(closed && p.length>=4) L+=Math.hypot(p[0]-p[p.length-2], p[1]-p[p.length-1]);
  return L;
}
function pointInRing(x, y, p){
  let inside=false; const n=p.length/2;
  for(let i=0,j=n-1;i<n;j=i++){ const xi=p[2*i],yi=p[2*i+1],xj=p[2*j],yj=p[2*j+1];
    if(((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi)+xi)) inside=!inside; }
  return inside;
}
function evenOddArea(rings){ // 島（穴）を考慮した面積
  let A=0;
  rings.forEach((r,i)=>{ let depth=0; for(let j=0;j<rings.length;j++) if(j!==i && pointInRing(r[0],r[1],rings[j])) depth++;
    A += (depth%2 ? -1 : 1)*Math.abs(ringSignedArea(r)); });
  return Math.abs(A);
}
function segInter(ax,ay,bx,by,cx,cy,dx,dy){ // 線分交点（端点同士の接触は除外しない）
  const rx=bx-ax, ry=by-ay, sx=dx-cx, sy=dy-cy, den = rx*sy-ry*sx;
  if(Math.abs(den) < 1e-14*(Math.abs(rx*sy)+Math.abs(ry*sx)+1e-300)) return null;
  const t = ((cx-ax)*sy-(cy-ay)*sx)/den, u = ((cx-ax)*ry-(cy-ay)*rx)/den;
  if(t<-1e-9||t>1+1e-9||u<-1e-9||u>1+1e-9) return null;
  return [ax+rx*t, ay+ry*t];
}
