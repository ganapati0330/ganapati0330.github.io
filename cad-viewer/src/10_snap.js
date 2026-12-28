/* =====================================================================
   スナップ・選択
   ===================================================================== */
const TYPE_JA = {LINE:'線',LWPOLYLINE:'ポリライン',POLYLINE:'ポリライン','3DPOLYLINE':'3Dポリライン',CIRCLE:'円',ARC:'円弧',CIRCLE_E:'円（傾き・変形により楕円状に投影）',ARC_E:'円弧（傾き・変形により楕円状に投影）',ELLIPSE:'楕円',SPLINE:'スプライン',
  TEXT:'文字',MTEXT:'文字（複数行）',ATTRIB:'属性文字',LEADER:'引出線',MULTILEADER:'引出線',MLINE:'マルチライン',SOLID:'ソリッド',TRACE:'太線','3DFACE':'3D面',POINT:'点',HATCH:'ハッチ',POLYFACE:'ポリフェース',MESH:'メッシュ'};
const tName = t => TYPE_JA[t] || t;
const SNAP_NAMES = ['端点','中心','点','四半円点','円弧中点','交点','中点','線上','最短点'];
/* ワイプアウトで隠れている、またはビューポートの枠の外にある点か */
function outClip(i, x, y){ const c = DOC.clips[i]; if(x<c[0]||x>c[2]||y<c[1]||y>c[3]) return true; for(const r of c.rs) if(!pointInRing(x,y,r) && !onRing(x,y,r)) return true; return false; }
function onRing(x, y, r){ const n=r.length/2; for(let i=0;i<n;i++){ const j=(i+1)%n; if(distSeg(x,y,r[2*i],r[2*i+1],r[2*j],r[2*j+1]).d <= 1e-9*(Math.abs(x)+Math.abs(y)+1)) return true; } return false; }
function covered(E, x, y){
  if(E.clip >= 0 && outClip(E.clip, x, y)) return true;
  for(const m of DOC.masks){ if(m.band > E.band && m.P.vis && !(m.clip >= 0 && outClip(m.clip, x, y)) && x>m.bb[0] && x<m.bb[2] && y>m.bb[1] && y<m.bb[3] && pointInRing(x,y,m.r)) return true; }
  return false;
}
/* 線分のうち、カーソルに最も近い点が隠れていないか */
function segVisible(s){ const E = DOC.ents[DOC.seg.e[s]]; return E && E.P.vis; }
/* 近い順に最大 cap 件の線分番号（直線・近似曲線）。密集していても、必ず近いものを残す */
function segNear(s, x, y){ const k = segCurve(s); if(k) return curveNear(k.C, k.q, x, y); const g = DOC.seg.g; return distSeg(x,y,g[4*s],g[4*s+1],g[4*s+2],g[4*s+3]); }
function nearbySegs(wx, wy, r, includeNoSnap, cap, uniq){
  const G = DOC.seg, g = G.g, hit = [];
  if(!G.idx.query(wx, wy, r+DOC.curveSag, s => { if(!includeNoSnap && (G.f[s]&2)) return; if(!segVisible(s)) return;
    if(G.f[s]&4 && distSeg(wx,wy,g[4*s],g[4*s+1],g[4*s+2],g[4*s+3]).d > r+DOC.curveSag) return;
    const q = segNear(s, wx, wy); if(q.d <= r && !covered(DOC.ents[G.e[s]], q.x, q.y)) hit.push([q.d, s]); })) return null;
  if(hit.length > (cap||600)){ hit.sort((a,b)=>a[0]-b[0]);
    if(uniq){      // 多すぎるときは、まったく同じ位置に重なった線を1本にまとめてから打ち切る（重なりの多い図面で、別の線との交点を見落とさない）
      const seen = new Set(), o = []; for(const h of hit){ const s=4*h[1], a=g[s]+','+g[s+1], b=g[s+2]+','+g[s+3], k = a<b ? a+' '+b : b+' '+a; if(!seen.has(k)){ seen.add(k); o.push(h); } }
      hit.length = 0; for(const h of o) hit.push(h); }
    if(hit.length > (cap||600)){ hit.length = cap||600; if(uniq) SNAP_FAR = true; } }
  return hit.map(h=>h[1]);
}
/* 近くの円弧（厳密な距離で判定） */
function nearbyArcs(wx, wy, r, includeNoSnap, cap, uniq){
  const X = DOC.arcx, hit = [];
  if(!X.idx.query(wx, wy, r, a => { if(!includeNoSnap && (X.f[a]&2)) return; const E = DOC.ents[X.e[a]]; if(!E || !E.P.vis) return;
    const q = arcNearest(DOC.arcs[a], wx, wy); if(!q) return; const d = Math.hypot(q[0]-wx, q[1]-wy); if(d <= r && !covered(E, q[0], q[1])) hit.push([d, a]); })) return null;
  hit.sort((a,b)=>a[0]-b[0]);
  if(hit.length > (cap||200) && uniq){ const seen = new Set(), o = hit.filter(h=>{ const k = DOC.arcs[h[1]].join(); if(seen.has(k)) return false; seen.add(k); return true; }); hit.length = 0; for(const h of o) hit.push(h); if(hit.length > (cap||200)) SNAP_FAR = true; }
  if(hit.length > (cap||200)) hit.length = cap||200;
  return hit;
}
function distSeg(px,py,ax,ay,bx,by){
  const dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy; let t = l2 ? ((px-ax)*dx+(py-ay)*dy)/l2 : 0; t=Math.max(0,Math.min(1,t));
  const qx=ax+dx*t, qy=ay+dy*t; return {d:Math.hypot(px-qx,py-qy), x:qx, y:qy, t};
}
/* 近くの線分を「直線」と「厳密な円弧」にまとめる（円弧は折れ線ではなく円として扱う） */
function nearbyPrims(wx, wy, r, cap, uniq){
  const segs = nearbySegs(wx, wy, r, false, cap||400, uniq), arcs = nearbyArcs(wx, wy, r, false, 200, uniq); if(!segs || !arcs) return null;
  const G = DOC.seg, g = G.g;
  return { lines: segs.map(s=>({s, ax:g[4*s], ay:g[4*s+1], bx:g[4*s+2], by:g[4*s+3], e:G.e[s], cv:segCurve(s), curve: (!!(G.f[s]&1) && !(G.f[s]&4)) || !!DOC.ents[G.e[s]].guess})),     // curve：近似（折れ線化・補間した曲線）
    arcs: arcs.map(([d,a])=>({A:DOC.arcs[a], e:DOC.arcx.e[a]})) };
}
function crossCurve(A, B){
  if(A.cv && B.cv) return curveCross(A.cv.C, A.cv.q, B.cv.C, B.cv.q);
  const c = (A.cv||B.cv), L = A.cv ? B : A, dx=L.bx-L.ax, dy=L.by-L.ay, l2=dx*dx+dy*dy; if(!(l2>0)) return null;
  const p = curveRoot(c.C, c.q, v=>(v[0]-L.ax)*dy-(v[1]-L.ay)*dx, v=>v[2]*dy-v[3]*dx, 1e-9*l2); if(!p) return null; const t=((p[0]-L.ax)*dx+(p[1]-L.ay)*dy)/l2; return t>=-1e-9 && t<=1+1e-9 ? p : null;
}
function curveArc(c, A){ const p = curveRoot(c.C, c.q, v=>Math.hypot(v[0]-A[0],v[1]-A[1])-A[2], v=>(v[0]-A[0])*v[2]+(v[1]-A[1])*v[3], 1e-9*A[2]); return p && onArcSpan(A, Math.atan2(p[1]-A[1],p[0]-A[0])) ? [p] : []; }
/* 同じ位置とみなす許容差：座標の丸め誤差の程度（図面の広さに引きずられて、離れた線を重なりとしない） */
const posTol = (x, y) => Math.max(DOC.snap.idx.cs*1e-6, (Math.abs(x)+Math.abs(y))*1e-11);
/* 寸法の線（寸法線・補助線・矢印）か */
const isDim = e => { const E = e>=0 ? DOC.ents[e] : null; return !!E && (!!E.dim || E.t==='DIMENSION' || String(E.blk||'').includes('寸法')); };
/* (x,y) の位置に重なっている、見えている図形すべて（点・線・円弧・曲線。スナップの種類によらない） */
function overlapEnts(x, y){
  const S = DOC.snap, eps = posTol(x, y), es = new Set();
  S.idx.query(x, y, eps, i => { if(DOC.paths[S.p[i]].vis && S.e[i]>=0 && Math.hypot(S.x[i]-x, S.y[i]-y) <= eps && !covered(DOC.ents[S.e[i]],x,y)) es.add(S.e[i]); });
  const q = nearbyPrims(x, y, eps, 4000); if(q){ q.lines.forEach(L=>es.add(L.e)); q.arcs.forEach(A=>es.add(A.e)); }
  return es;
}
/* カーソルの下にある図形のグループ（JWWの縮尺判定。スナップのON/OFFや計測モードによらない）。近くに図形が無ければ g:-1 */
function groupUnder(X, Y){
  const r = 10*VIEW.dpr/VIEW.s, [wx,wy] = s2w(X,Y); let best = null; const put = (d,x,y,e) => { if(!best || d<best.d) best = {d,x,y,e}; };
  for(const s of nearbySegs(wx, wy, r, true, 1)||[]){ const q = segNear(s, wx, wy); put(q.d, q.x, q.y, DOC.seg.e[s]); }
  for(const [d,a] of nearbyArcs(wx, wy, r, true, 1)||[]){ const q = arcNearest(DOC.arcs[a], wx, wy); put(d, q[0], q[1], DOC.arcx.e[a]); }
  const S = DOC.snap; S.idx.query(wx, wy, r, i => { if(S.k[i]===2 && DOC.paths[S.p[i]].vis && S.e[i]>=0){ const d = Math.hypot(S.x[i]-wx,S.y[i]-wy); if(d<=r && !covered(DOC.ents[S.e[i]],S.x[i],S.y[i])) put(d, S.x[i], S.y[i], S.e[i]); } });
  if(!best) return {g:-1, gs:[]}; const es = overlapEnts(best.x, best.y); es.add(best.e); return {g:gOfEnt(best.e), gs:[...es].map(gOfEnt)};
}
/* 重なっている縮尺（JWWで縮尺の指定が「自動」のとき）。2種類以上なら、どちらで換算するか決められない */
function mixScales(gs){ if(!DOC.jw || DOC.jw.mode!=='auto') return []; const m = new Map(); for(const g of gs||[]) if(g>=0 && !m.has(jwGroupScale(g))) m.set(jwGroupScale(g), g); return m.size>1 ? [...m.keys()] : []; }
/* 画面座標 → スナップ結果 {x,y,k(種類),e(図形ID),approx} */
const SNAP_ON = Object.assign({end:1, mid:1, int:1, cen:1, qua:1, pt:1, on:1}, store.get('cadv:snap')||{});
let SNAP_FAR = false;      // 縮小しすぎて、近くの線を調べきれない
const SNAP_KEY = ['end','cen','pt','qua','mid','int','mid','on'];
/* 図面の設定（$PDMODE 1）で見えない点は、選択・スナップしない */
const ptHidden = () => !!(DOC.pd && (DOC.pd.mode&31)===1 && !(DOC.pd.mode&96));
/* 吸着の優先順位：カーソルからの距離に、種類ごとの重みを足して比べる（端点0・交点・中点・線上の順）。交点を正確に指したときは、離れた点より交点を選ぶ */
const SNAP_W = [0, 0.12, 0.3, 2];
function findSnap(X, Y){
  SNAP_FAR = false;
  if(!DOC || !$('cSnap').checked) return null;
  const S = DOC.snap, r = 12*VIEW.dpr/VIEW.s, [wx,wy] = s2w(X,Y);
  let best = null;
  const consider = (x,y,k,e,pri,approx,e2) => { if(!SNAP_ON[SNAP_KEY[k]]) return; const d = Math.hypot(x-wx,y-wy); if(d>r) return; if(e>=0 && covered(DOC.ents[e],x,y)) return; if(e2>=0 && covered(DOC.ents[e2],x,y)) return;   // 交点は両方の図形が見えていること
    const sc = SNAP_W[pri] + d/r; if(!best || sc < best.sc) best = {x,y,k,e,e2:e2==null?-1:e2,sc,approx:!!approx}; };
  S.idx.query(wx, wy, r, i => { if(DOC.paths[S.p[i]].vis && !(S.k[i]===2 && ptHidden())) consider(S.x[i],S.y[i],S.k[i],S.e[i],0); });
  const pr = nearbyPrims(wx, wy, r, 400, true); if(!pr) SNAP_FAR = true;
  if(pr){
    const {lines, arcs} = pr;
    {
      // 交点：直線×直線、直線×円弧、円弧×円弧（いずれも厳密計算）
      for(let a=0;a<lines.length;a++) for(let b=a+1;b<lines.length;b++){
        const L1=lines[a], L2=lines[b]; if(L1.e===L2.e && Math.abs(L1.s-L2.s)<=1) continue;
        if(L1.cv || L2.cv){ const p = crossCurve(L1, L2); if(p) consider(p[0],p[1],5,L1.e,1,L1.curve||L2.curve,L2.e); continue; }
        const p = segInter(L1.ax,L1.ay,L1.bx,L1.by,L2.ax,L2.ay,L2.bx,L2.by); if(p) consider(p[0],p[1],5,L1.e,1, L1.curve||L2.curve, L2.e);
      }
      for(const L of lines) for(const A of arcs) for(const p of L.cv ? curveArc(L.cv, A.A) : lineArcInter(L.ax,L.ay,L.bx,L.by,A.A)) consider(p[0],p[1],5,A.e,1,L.curve,L.e);
      for(let a=0;a<arcs.length;a++) for(let b=a+1;b<arcs.length;b++) for(const p of arcArcInter(arcs[a].A, arcs[b].A)) consider(p[0],p[1],5,arcs[a].e,1,false,arcs[b].e);
    }
    {
      for(const L of lines){
        if(!L.curve && !L.cv) consider((L.ax+L.bx)/2,(L.ay+L.by)/2,6,L.e,2);
        const q = segNear(L.s, wx, wy); consider(q.x,q.y,7,L.e,3,L.curve);
      }
      for(const A of arcs){
        if(Math.abs(A.A[4]) < 2*Math.PI-1e-9){ const m = arcMid(A.A); consider(m[0],m[1],4,A.e,2); }
        const q = arcNearest(A.A, wx, wy); if(q) consider(q[0],q[1],7,A.e,3);
      }
    }
  }
  if(!best) return null;
  if(best.e == null || best.e < 0){ const near = pickEntity(X,Y,true); best.e = near != null ? near : -1; }
  if(DOC.jw){   // 同じ位置に重なっている別の図形（縮尺が違うグループなら、どちらか決められない）
    const es = new Set([best.e, best.e2].filter(e=>e>=0)); for(const e of overlapEnts(best.x, best.y)) es.add(e);
    best.es = [...es];
  }
  return best;
}
/* 画面座標 → 近い順の図形ID一覧（重なった図形の切替に使う） */
function pickCandidates(X, Y){
  if(!DOC) return [];
  const r = 10*VIEW.dpr/VIEW.s, [wx,wy] = s2w(X,Y);
  const segs = nearbySegs(wx, wy, r, true, 3000), arcs = nearbyArcs(wx, wy, r, true); if(!segs || !arcs) return [];
  const g = DOC.seg.g, best = new Map(), put = (e, d) => { if(!best.has(e) || d < best.get(e)) best.set(e, d); };
  for(const s of segs) put(DOC.seg.e[s], segNear(s,wx,wy).d + ((DOC.seg.f[s]&2)?r*0.3:0));
  for(const [d,a] of arcs) put(DOC.arcx.e[a], d + ((DOC.arcx.f[a]&2)?r*0.3:0));
  if(!ptHidden()) for(const p of DOC.points){ if(!p.P.vis || covered(DOC.ents[p.e],p.x,p.y)) continue; const d = Math.hypot(p.x-wx,p.y-wy); if(d < r && (!best.has(p.e) || d < best.get(p.e))) best.set(p.e, d); }
  if(!best.size){      // 線の近くに無ければ、塗りつぶし・ハッチの内側（小さいものを優先）
    const inR = p => { let c=false; const n=p.length/2; for(let i=0,j=n-1;i<n;j=i++){ const yi=p[2*i+1], yj=p[2*j+1]; if((yi>wy)!==(yj>wy) && wx < (p[2*j]-p[2*i])*(wy-yi)/(yj-yi)+p[2*i]) c=!c; } return c; };
    return DOC.ents.filter(E=>(E.rings||E.fillR) && E.P.vis && (E.rings||E.fillR).filter(inR).length%2===1 && !covered(E,wx,wy)).sort((a,b)=>(a.area||0)-(b.area||0)).map(E=>E.id);
  }
  return [...best.entries()].sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
}
function pickEntity(X, Y){ const c = pickCandidates(X,Y); return c.length ? c[0] : null; }
function gOfEnt(e){ if(e==null || e<0 || !DOC.jw) return -1; const L = DOC.ents[e].P.ls[0]; return L.gi!=null ? L.gi : -1; }   // ブロック内の図形は、ブロックを配置したグループの縮尺

