/* =====================================================================
   計測
   ===================================================================== */
const MEAS = {mode:null, pts:[], results:[], hover:null, snap:null, pick:null, calib:null, perpA:null, refOK:false, cyc:null};
const MODE_NAMES = {dist:'距離計測', area:'面積計測', perp:'離隔', pick:'図形情報', calib:'単位の校正'};
/* 計測できない理由（なければ null） */
function measureBlocked(){
  if(!DOC) return 'ファイルを開いてください';
  if(LOAD.failed) return '「'+LOAD.failed+'」は開けませんでした。表示中は前の図面「'+DOC.name+'」です。確認画面で「前の図面を使う」を選ぶまで計測できません';
  if(DOC.space !== 'model') return 'レイアウト（ペーパー空間）は印刷用の配置のため、実寸の計測はできません。モデル空間に切り替えてください';
  if(DOC.status==='err' && !MEAS.refOK) return '読込異常のある図面のため、計測は止めています（「読込診断」で「参考値として計測する」を選ぶと、警告つきで計測できます）';
  return null;
}
function setMode(m, force){
  if(m && m!=='pick'){ const why = measureBlocked(); if(why){ if(LOAD.failed) showError('このファイルは開けませんでした。', LOAD.failed); flashTip(why, 6000); openSec('secDiag'); return; } }
  if(m && !force && DOC && !DOC.jw && DOC.unit.state==='guess' && m!=='pick' && m!=='calib'){ openUnitDialog('measure', m); return; }
  MEAS.mode = (MEAS.mode===m && !force) ? null : m; MEAS.pts = []; MEAS.perpA = null;
  if(MEAS.mode!=='pick'){ MEAS.pick = null; $('einfo').style.display='none'; }
  for(const [id,k] of [['bDist','dist'],['bArea','area'],['bPerp','perp'],['bPick','pick']]) $(id).classList.toggle('on', MEAS.mode===k);
  updateMbar(); redraw();
}
function updateMbar(){
  const bar = $('mbar'), m = MEAS.mode;
  if(!m || !DOC){ bar.classList.remove('show'); return; }
  bar.classList.add('show');
  const live = MEAS.pts.concat(MEAS.hover?[MEAS.hover]:[]), fb = factorFor(MEAS.pts.length?MEAS.pts:live), f = fb.f;
  let t = '<b>'+MODE_NAMES[m]+'</b>　';
  const showBtns = (ok, back) => { $('mbOk').style.display = ok?'':'none'; $('mbBack').style.display = back?'':'none'; };
  if(m==='dist'){ t += MEAS.pts.length ? `${MEAS.pts.length}点　計 ${fmtLen(polyLen(MEAS.pts)*f)}${liveTag(MEAS.pts,fb)}` : 'クリックで始点を指定'; showBtns(MEAS.pts.length>=2 && !fb.block, MEAS.pts.length>0); }
  else if(m==='area'){ t += MEAS.pts.length>=3 ? `${MEAS.pts.length}点　${fmtArea(polyArea(MEAS.pts)*f*f)}${liveTag(MEAS.pts,fb)}`+(bow=>bow?`<br><span style="color:var(--warn)">⚠ 曲線の上の2点を直線で結んだ辺が ${bow.k}本あります。曲線に沿うと約 ${fmtArea(bow.area*f*f)}</span>`:'')(areaBow(MEAS.pts)) : MEAS.pts.length ? `${MEAS.pts.length}点（3点以上で確定できます）` : 'クリックで頂点を指定<br><span class="small">点を直線で結んだ範囲の面積です。曲線のふくらみと中抜き（穴）は計算に入りません。閉じた図形なら「ℹ 図形情報」で曲線・穴も含めて計算できます</span>'; showBtns(MEAS.pts.length>=3 && !fb.block, MEAS.pts.length>0); }
  else if(m==='perp'){ t += MEAS.perpA ? '次に、距離を測りたい線・円弧をクリック' : 'クリックで起点を指定'; showBtns(false, !!MEAS.perpA); }
  else if(m==='pick'){ t += '線・図形をクリックすると情報を表示（重なっている場合は同じ場所を再クリックで切替）'; showBtns(false,false); }
  else if(m==='calib'){ t += MEAS.pts.length ? '2点目をクリック' : '長さのわかっている2点の1点目をクリック'; showBtns(false, MEAS.pts.length>0); }
  if(SNAP_FAR && ['dist','area','perp','calib'].includes(m)) t += '<br><span style="color:var(--warn)">⚠ 線が多すぎるため、吸着できない線があります。拡大してから点を取ってください</span>';
  if(fb.block && MEAS.pts.length) t += '<br><span style="color:var(--err)">⛔ '+escapeHtml(fb.block)+'</span>';
  $('mbarText').innerHTML = t; $('mbExtW').style.display = m==='perp' ? '' : 'none';
}
/* 点を取った図形（交点なら両方）のどれかが、いま非表示か */
function ptHiddenNow(p){ return [p.e, p.e2].some(e => e>=0 && DOC.ents[e] && !DOC.ents[e].P.vis); }
/* 点 p が載っている円弧・曲線（見えているもの）。点ごとに1回だけ調べる */
function curvesAt(p){
  if(p._on) return p._on; const eps = DOC.snap.idx.cs*1e-3, t0 = posTol(p.x, p.y), on = [];      // 許容差は、曲線の大きさの100万分の1まで
  for(const [d,a] of nearbyArcs(p.x, p.y, eps, true, 50)||[]){ const A = DOC.arcs[a]; if(d <= Math.max(t0, A[2]*Math.min(1,Math.abs(A[4]))*1e-6)) on.push({a}); }
  for(const s of nearbySegs(p.x, p.y, eps, true, 200)||[]){ const k = segCurve(s); if(!k || on.some(o=>o.C===k.C)) continue; const n = curveNear(k.C, k.q, p.x, p.y);
    if(k.C.size == null){ let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity; const P=k.C.p; for(let i=0;i<P.length;i+=2){ a=Math.min(a,P[i]);c=Math.max(c,P[i]);b=Math.min(b,P[i+1]);d=Math.max(d,P[i+1]); } k.C.size = Math.max(c-a,d-b); }
    if(n.d <= Math.max(t0, k.C.size*1e-6)) on.push({C:k.C, t:n.t}); }
  Object.defineProperty(p, '_on', {value:on, enumerable:false, configurable:true}); return on;
}
/* 辺 p→q の両端が同じ円弧・曲線の上にあるとき、直線と曲線の間の面積（符号つき）。無ければ 0 */
function edgeBow(p, q){
  const L = Math.hypot(q.x-p.x, q.y-p.y); if(!(L>0) || !curvesAt(p).length || !curvesAt(q).length) return 0;
  // 2点を結ぶ直線が図面にもあれば、その直線をなぞったものとみなす（曲線の案内は出さない）
  { const G = DOC.seg, mx=(p.x+q.x)/2, my=(p.y+q.y)/2, ux=(q.x-p.x)/L, uy=(q.y-p.y)/L;
    for(const s of nearbySegs(mx, my, Math.max(posTol(mx,my), L*1e-6), true, 50)||[]){ if(G.f[s]&5) continue; const dx=G.g[4*s+2]-G.g[4*s], dy=G.g[4*s+3]-G.g[4*s+1], l=Math.hypot(dx,dy); if(l>0 && Math.abs(dx*uy-dy*ux)/l < 1e-5) return 0; } }
  let best = 0; const T = 2*Math.PI;
  for(const o of curvesAt(p)) for(const z of curvesAt(q)){ let v = 0;
    if(o.a != null && o.a === z.a){ const A = DOC.arcs[o.a], sg = Math.sign(A[4])||1, u = r => { const d=(Math.atan2(r.y-A[1],r.x-A[0])-A[3])*sg, m=((d%T)+T)%T; return m > Math.abs(A[4])+1e-9 ? (T-m < 1e-6 ? 0 : m) : m; };
      let d = (u(q)-u(p))*sg; if(Math.abs(A[4]) >= T-1e-9){ if(d > Math.PI) d -= T; else if(d < -Math.PI) d += T; }     // 円は短いほうの弧
      v = A[2]*A[2]*(d-Math.sin(d))/2; }
    else if(o.C && o.C === z.C){ const C=o.C, f=(a,b)=>{ const ts=[a,...Array.from(C.ts).filter(t=>t>Math.min(a,b)&&t<Math.max(a,b)),b]; if(a>b) ts.splice(1,ts.length-2,...ts.slice(1,-1).reverse());
        let s=0, x=0; const P=C.at(a); for(let i=0;i+1<ts.length;i++) s+=gauss(t=>{ const w=C.at(t); return ((w[0]-P[0])*w[3]-(w[1]-P[1])*w[2])/2; }, ts[i], ts[i+1]); return s; };
      v = f(o.t, z.t); if(C.cl){ const a=C.ts[0], b=C.ts[C.ts.length-1], w = o.t<z.t ? f(o.t,a)+f(b,z.t) : f(o.t,b)+f(a,z.t); if(Math.abs(w)<Math.abs(v)) v=w; } }
    if(Math.abs(v) > Math.abs(best)) best = v; }
  return best;
}
/* 面積計測で、曲線の上の2点を直線で結んでいる辺の数と、曲線に沿ったときの面積（図面単位の2乗） */
function areaBow(pts){
  const n = pts.length; if(!DOC || n < 3) return null; const flat=[]; for(const p of pts) flat.push(p.x,p.y);
  const A = ringSignedArea(flat); let k = 0, s = 0; for(let i=0;i<n;i++){ const v = edgeBow(pts[i], pts[(i+1)%n]); if(Math.abs(v) > 1e-6*Math.abs(A)){ k++; s += v; } }
  return k ? {k, area:Math.abs(A+s)} : null;
}
function polyLen(pts){ let L=0; for(let i=1;i<pts.length;i++) L+=Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y); return L; }
function polyArea(pts){ const a=[]; for(const p of pts) a.push(p.x,p.y); return Math.abs(ringSignedArea(a)); }
const fmtLen = m => fmtNum(m, Math.abs(m)<10?3:2)+' m';
const fmtArea = a => fmtNum(a,2)+' m²' + (a>=1000 ? '（'+fmtNum(a/10000,4)+' ha）' : '');
const STATUS_JA = {ok:'正常', simple:'簡略表示あり', partial:'注意あり', err:'読込異常'};
const UNITSTATE_JA = {header:'ファイル指定', guess:'未確認', manual:'確認済み', calib:'校正済み'};
/* 計測した時点のレイヤー表示の状態（CSVに記録） */
function hiddenText(){ return (SOLO ? '「'+SOLO.label+'」のみ表示' : DOC.layers.filter(L=>layerListed(L) && !L.vis).map(L=>L.label).join(' / ')) || 'なし'; }
const finiteResult = r => Number.isFinite(r.value) && (r.per == null || Number.isFinite(r.per)) && r.f > 0 && Number.isFinite(r.f);
const NOT_FINITE = '計算結果が数値の範囲を超えたため、記録していません。図面の単位・縮尺を確認してください';
/* 計測途中の数値に付ける印 */
function liveTag(pts, fb){ const t=[]; if(fb.ref) t.push('参考値'); if(!DOC.jw && DOC.unit.state==='guess') t.push('単位未確認'); if(pts.some(p=>p.k!=null && p.k<0)) t.push('吸着していない点を含む'); if(pts.some(p=>p.approx)) t.push('近似'); if(DOC.status==='partial') t.push('要確認'); return t.length ? ' ⚠'+t.join('・') : ''; }
/* 「要確認」か（rough：校正の点が吸着していない。校正し直すと変わる） */
const isCau = r => !!(r.cau || r.rough);
function baseRecord(type, fb){
  const r = {type, f:fb.f, basis:fb.basis, warn:fb.warn.slice(), time:new Date(), space:DOC.space, status:DOC.status,
    unitState: unitStateText(), file:DOC.name, hash:DOC.info.hash, ref: !!fb.ref, refB:false, cau:false, rough:!DOC.jw && !!DOC.unit.rough, nf:fb.warn.length, hidden: hiddenText()};
  if(DOC.status==='err'){ r.warn.push('読込異常のある図面での参考値です'); r.ref = r.refB = true; }
  else if(DOC.status==='partial'){ r.warn.push('注意あり：表示できない、または確認が必要な要素がある図面での計測です（読込診断を参照）'); r.cau = true; }
  return r;
}
/* 手動計測の結果を記録。記録できなければ理由を返す */
function addResult(type, pts, extra){
  const why = measureBlocked(); if(why){ flashTip(why, 7000); return why; }
  const fb = factorFor(pts);
  if(fb.block){ flashTip(fb.block, 7000); return fb.block; }
  if(!pts.every(p=>Number.isFinite(p.x) && Number.isFinite(p.y))){ flashTip(NOT_FINITE, 7000); return NOT_FINITE; }
  const r = Object.assign(baseRecord(type, fb), {src:pts, pts:pts.map(p=>({x:p.x,y:p.y,g:p.g,k:p.k})), rings:null}, extra||{});
  r.snaps = pts.map(p=>p.k!=null && p.k>=0 ? SNAP_NAMES[p.k] : 'クリック位置');
  r.accuracy = pts.some(p=>p.approx) ? '近似（曲線スナップ）' : pts.every(p=>p.k!=null && p.k>=0) ? 'スナップ点' : 'クリック位置を含む';
  if(pts.some(ptHiddenNow)){ r.cau = true; r.warn.push('点を取った図形が、確定した時点では非表示になっています'); }
  if(pts.some(p=>p.dim)){ r.cau = true; r.warn.push('寸法線・補助線の上の点を使っています（実際の境界や道路の線とは限りません）'); }
  if(pts.some(p=>!(p.k>=0))){ r.cau = true; r.warn.push('図形に吸着していないクリック位置を使っているため、概算値です'); }
  if(pts.some(p=>p.approx)) r.warn.push('近似した曲線（折れ線化、または通過点を結んで補った曲線）の上の点を使っているため、近似値です');
  if(type==='area'){
    const flat=[]; for(const p of pts) flat.push(p.x,p.y);
    r.value = polyArea(pts)*fb.f*fb.f; r.per = polyLen(pts.concat([pts[0]]))*fb.f;
    for(const w of validatePolygon(flat)){ r.warn.push(w + (isHardIssue(w) ? '。面積は正しくない可能性があります' : '')); if(isHardIssue(w)) r.ref = r.refB = true; }
    r.accuracy += '（点を直線で結んだ範囲）';
    const bow = areaBow(pts); if(bow){ r.cau = true; r.bow = bow.area; r.warn.push('曲線の上の2点を直線で結んだ辺が '+bow.k+'本あります。曲線に沿った面積は、この値の約 '+fmtNum(bow.area/polyArea(pts)*100,2)+'% です'); }
  }
  else if(type==='dist' || type==='perp') r.value = polyLen(pts)*fb.f;
  if(!finiteResult(r)){ flashTip(NOT_FINITE, 7000); return NOT_FINITE; }
  MEAS.results.push(r); renderMeasPanel(); openSec('secMeas'); redraw();
  if(!DOC.hinted){ DOC.hinted = true; if(!DOC.unit || DOC.unit.state!=='calib') setTimeout(()=>flashTip('この図面での最初の計測です。図面に書かれた寸法を1か所測り、数値が合うか確かめてください', 8000), 60); }
  return null;
}
function finishMeasure(){
  const pts = MEAS.pts;
  let err = null;
  if(MEAS.mode==='dist' && pts.length>=2) err = addResult('dist', pts);
  else if(MEAS.mode==='area' && pts.length>=3) err = addResult('area', pts);
  else return;
  if(err) return;
  MEAS.pts = []; updateMbar(); redraw();
}
function measDesc(r){
  if(r.type==='dist') return {k:'距離（'+(r.pts.length-1)+'区間）', v: fmtLen(r.value)};
  if(r.type==='perp') return {k:'離隔（'+(r.end?'端までの最短距離':r.ext?'延長線への垂直距離':r.toArc?'円弧への最短距離':'垂直距離')+'）', v: fmtLen(r.value)};
  if(r.type==='area') return {k:'面積（'+r.pts.length+'点）', v: fmtArea(r.value), sub:'周長 '+fmtLen(r.per)+'　点を直線で結んだ範囲（穴は引いていません）'+(r.bow!=null?'　曲線に沿うと約 '+fmtArea(r.bow*r.f*r.f):'')};
  if(r.type==='elen') return {k:r.ent+' の'+(r.closed?'周長':'長さ'), v: fmtLen(r.value), sub: r.layer};
  if(r.type==='earea') return {k:r.ent+' の面積', v: fmtArea(r.value), sub: r.layer};
  return {k:r.type, v:''};
}
function renderMeasPanel(){
  const box = $('measPanel');
  if(!MEAS.results.length){ box.innerHTML = '<div class="small">まだありません。「📏 距離」「⬠ 面積」「⊥ 離隔」「ℹ 図形情報」で計測できます。</div>'; return; }
  box.innerHTML = MEAS.results.map((r,i)=>{ const t=measDesc(r);
    return `<div class="mr"><span class="k">${i+1}. ${r.ref?'<span style="background:#5a1d1d;color:#ffb3b3;border-radius:3px;padding:0 4px;margin-right:3px">参考値</span>':isCau(r)?'<span style="background:#5a4416;color:#ffe0a3;border-radius:3px;padding:0 4px;margin-right:3px">要確認</span>':''}${escapeHtml(t.k)}</span><span class="v"${r.ref?' style="color:#ffb3b3"':''}>${t.v}</span><span class="x" data-i="${i}" title="削除">✕</span>`+
      (t.sub?`<span class="b">${escapeHtml(t.sub)}</span>`:'')+`<span class="b">換算：${escapeHtml(r.basis)}${r.recalc?'（単位変更で再計算）':''}　精度：${escapeHtml(r.accuracy||'')}</span>`+
      r.warn.map(w=>`<span class="w">⚠ ${escapeHtml(w)}</span>`).join('')+'</div>'; }).join('');
  box.querySelectorAll('.x').forEach(x=>x.onclick=()=>{ MEAS.results.splice(+x.dataset.i,1); renderMeasPanel(); redraw(); });
}
function drawMeasure(){
  const dpr = VIEW.dpr;
  ctx.font = (12*dpr)+'px "Segoe UI","Meiryo",sans-serif';
  const label = (X,Y,s,col) => {
    const w = ctx.measureText(s).width + 10*dpr, h = 18*dpr;
    ctx.fillStyle='rgba(0,0,0,.75)'; ctx.fillRect(X+8*dpr, Y-h-4*dpr, w, h);
    ctx.fillStyle=col||'#ffd27a'; ctx.textBaseline='middle'; ctx.fillText(s, X+13*dpr, Y-h/2-4*dpr);
  };
  const shape = (pts, close, live, col) => {
    if(!pts.length) return;
    const sp = pts.map(p=>w2s(p.x,p.y));
    ctx.beginPath(); ctx.moveTo(sp[0][0],sp[0][1]); for(let i=1;i<sp.length;i++) ctx.lineTo(sp[i][0],sp[i][1]);
    if(close && sp.length>=3){ ctx.closePath(); ctx.fillStyle='rgba(255,180,60,.18)'; ctx.fill(); }
    ctx.strokeStyle=col; ctx.lineWidth=2*dpr; ctx.setLineDash(live?[6*dpr,4*dpr]:[]); ctx.stroke(); ctx.setLineDash([]);
    if(sp.length <= 200){ ctx.fillStyle=col; for(const p of sp) ctx.fillRect(p[0]-3*dpr,p[1]-3*dpr,6*dpr,6*dpr); }
  };
  MEAS.results.forEach((r,i)=>{
    if(r.file !== DOC.name || r.space !== DOC.space) return;   // 別の図面・空間の計測は描かない
    const col = r.warn.length ? '#ff9b6b' : '#ffb547';
    if(r.rings){ for(const rg of r.rings){ const pts=[]; for(let k=0;k<rg.length;k+=2) pts.push({x:rg[k],y:rg[k+1]}); shape(pts, r.closed, false, col); } }
    else if(r.pts.length) shape(r.pts, r.type==='area', false, col);
    const all = r.rings ? r.rings[0] : null;
    let X,Y;
    if(all){ let cx=0,cy=0,n=all.length/2; for(let k=0;k<all.length;k+=2){cx+=all[k];cy+=all[k+1];} [X,Y]=w2s(cx/n,cy/n); }
    else if(r.type==='area'){ let cx=0,cy=0; r.pts.forEach(p=>{cx+=p.x;cy+=p.y;}); [X,Y]=w2s(cx/r.pts.length, cy/r.pts.length); }
    else if(r.pts.length){ const p=r.pts[r.pts.length-1]; [X,Y] = w2s(p.x,p.y); }
    if(X!=null) label(X,Y,(i+1)+'. '+(r.ref?'[参考値] ':isCau(r)?'[要確認] ':'')+measDesc(r).v+(r.warn.length?' ⚠':''));
  });
  const m = MEAS.mode;
  if((m==='dist'||m==='area'||m==='calib') && MEAS.pts.length){
    const live = MEAS.pts.concat(MEAS.hover ? [MEAS.hover] : []);
    const fb = factorFor(live);
    shape(live, m==='area', true, fb.block ? '#ff6b6b' : '#4ea1ff');
    if(MEAS.hover && m!=='calib'){
      const f = fb.f, [X,Y] = w2s(MEAS.hover.x, MEAS.hover.y);
      if(fb.block) label(X,Y,'縮尺が混在しています','#ffb3b3');
      else if(m==='dist'){ const last = MEAS.pts[MEAS.pts.length-1]; label(X,Y,'区間 '+fmtLen(Math.hypot(MEAS.hover.x-last.x, MEAS.hover.y-last.y)*f)+' / 計 '+fmtLen(polyLen(live)*f)+liveTag(live,fb),'#9fd0ff'); }
      else if(m==='area' && live.length>=3) label(X,Y,fmtArea(polyArea(live)*f*f)+liveTag(live,fb),'#9fd0ff');
    }
  }
  if(m==='perp' && MEAS.perpA){
    const A = MEAS.perpA, [X,Y] = w2s(A.x,A.y); ctx.fillStyle='#4ea1ff'; ctx.fillRect(X-4*dpr,Y-4*dpr,8*dpr,8*dpr);
    if(MEAS.perpHover){ const F = MEAS.perpHover; shape([A,F], false, true, '#4ea1ff'); const [X2,Y2]=w2s(F.x,F.y); const fb2=factorFor([A,F]); label(X2,Y2,fb2.block?'縮尺の違う図形が重なっています':fmtLen(Math.hypot(F.x-A.x,F.y-A.y)*fb2.f)+liveTag([A,F],fb2),fb2.block?'#ffb3b3':'#9fd0ff');
      ctx.strokeStyle='#36e07a'; ctx.lineWidth=3*dpr; ctx.beginPath();
      if(F.arc){ const C=F.arc, [cx,cy]=w2s(C[0],C[1]); const rr=C[2]*VIEW.s; const a0=-C[3], a1=-(C[3]+C[4]); ctx.arc(cx,cy,rr,a0,a1,C[4]>0); }
      else if(F.seg){ const [a,b]=[w2s(F.seg[0],F.seg[1]), w2s(F.seg[2],F.seg[3])]; ctx.moveTo(...a); ctx.lineTo(...b); }
      ctx.stroke(); }
  }
  if(MEAS.snap){
    const sn = MEAS.snap, [X,Y] = w2s(sn.x, sn.y), r=6*dpr;
    ctx.strokeStyle='#36e07a'; ctx.lineWidth=2*dpr;
    if(sn.k===5){ ctx.beginPath(); ctx.moveTo(X-r,Y-r); ctx.lineTo(X+r,Y+r); ctx.moveTo(X+r,Y-r); ctx.lineTo(X-r,Y+r); ctx.stroke(); }
    else if(sn.k===6||sn.k===4){ ctx.beginPath(); ctx.moveTo(X,Y-r); ctx.lineTo(X+r,Y+r); ctx.lineTo(X-r,Y+r); ctx.closePath(); ctx.stroke(); }
    else if(sn.k===1){ ctx.beginPath(); ctx.arc(X,Y,r,0,7); ctx.stroke(); }
    else if(sn.k===7){ ctx.beginPath(); ctx.moveTo(X-r,Y-r); ctx.lineTo(X+r,Y-r); ctx.lineTo(X-r,Y+r); ctx.lineTo(X+r,Y+r); ctx.stroke(); }
    else ctx.strokeRect(X-r,Y-r,2*r,2*r);
    ctx.font = (11*dpr)+'px "Segoe UI","Meiryo",sans-serif'; ctx.textBaseline='top';
    const mix = mixScales((sn.es||[]).map(gOfEnt)); const s = SNAP_NAMES[sn.k] + (sn.approx ? '（近似）' : '') + (isDim(sn.e) || isDim(sn.e2) ? '（寸法の線）' : '') + (sn.e>=0 && DOC.layers.length>1 ? '｜'+(z=>[...z].length>16 ? [...z].slice(0,15).join('')+'…' : z)(DOC.ents[sn.e].P.leaf.label) : '') + (mix.length ? '　⚠ '+mix.map(x=>'1/'+fmtScale(x)).join('と')+'の図形が重なっています' : ''); const w = ctx.measureText(s).width+8*dpr;
    ctx.fillStyle='rgba(0,0,0,.75)'; ctx.fillRect(X+9*dpr, Y+8*dpr, w, 16*dpr); ctx.fillStyle=mix.length?'#ffb3b3':'#36e07a'; ctx.fillText(s, X+13*dpr, Y+10*dpr);
  }
}
/* 図形に含まれる厳密な円弧（中心・半径・開始角・中心角） */
function entArcs(E){
  const ids = new Set();
  for(const g of E.geo){ if(g.sa) for(const a of g.sa){ if(a>=0) ids.add(a); } else if(g.arc!=null && g.arc>=0) ids.add(g.arc); }
  return [...ids].map(a=>DOC.arcs[a]);
}
/* 図形情報カード */
function showEntityInfo(id, cand){
  const E = DOC.ents[id], box = $('einfo');
  MEAS.pick = id; redraw();
  const fb = factorFor([{g:gOfEnt(id)}]), f = fb.f;
  const P = E.P, lay = P.leaf.label, rows = [];
  const rings = []; for(const g of E.geo){ if(g.p && !g.sg) rings.push({p:g.p, cl:!!g.cl}); else if(g.rs) g.rs.forEach(r=>rings.push({p:r, cl:true})); }
  const issues = E.closed && E.area!=null ? [...new Set((E.rings ? E.rings : rings.filter(r=>r.cl).map(r=>r.p)).flatMap(p=>validatePolygon(p)))] : [];
  if(E.gap) issues.push('境界が途中で切れているため、直線でつないでいます');
  if(E.rings && E.rings.length>1){ if(E.cross === undefined) E.cross = ringsCross(E.rings); if(E.cross) issues.push(E.cross); }
  const okA = E.exact || E.exactA, cut = partHidden(E);
  rows.push(['種類', tName(E.t) + (E.pattern ? '（'+E.pattern+'）' : '')]);
  rows.push(['レイヤー', lay]);
  if(E.blk) rows.push(['ブロック', E.blk+'（挿入レイヤー: '+P.ls[0].label+'）']);
  if(E.text) rows.push(['文字', E.text]);
  if(DOC.jw){ const g=gOfEnt(id); if(g>=0) rows.push(['縮尺', '1/'+fmtScale(jwGroupScale(g))+'（グループ'+g.toString(16).toUpperCase()+'）']); }
  if(E.r) rows.push(['半径', fmtLen(E.r*f)]);
  if(E.widthVar) rows.push(['線の幅', fmtLen(E.widthVar[0]*f)+' 〜 '+fmtLen(E.widthVar[1]*f)]);
  if(isDim(id)) rows.push(['備考', E.dim ? '寸法図形。長さは寸法線だけの値です' : '寸法の線です（実際の境界や道路の線ではありません）']);
  if(E.note) rows.push(['備考', E.note]);
  if(E.width) rows.push(['線の幅', fmtLen(E.width*f)]);
  if(E.len > 0) rows.push([E.closed?'周長':'長さ', fmtLen(E.len*f) + (E.curve && !E.exact ? '（近似）' : '')]);
  if(E.closed && E.area != null) rows.push(['面積', fmtArea(E.area*f*f) + (E.curve && !okA ? '（近似）' : '')]);
  if(E.n) rows.push(['頂点数', E.n]);
  if(E.pt){ const cf = coordFactorAt(gOfEnt(id)); rows.push(['座標', coordText(E.pt[0]*cf, E.pt[1]*cf)]); }
  if(cand && cand.length>1) rows.push(['重なり', (cand.indexOf(id)+1)+' / '+cand.length+'（同じ場所を再クリックで切替）']);
  let h = '<table>'+rows.map(r=>`<tr><td>${r[0]}</td><td>${escapeHtml(r[1])}</td></tr>`).join('')+'</table>';
  if(issues.length) h += '<div style="color:var(--err);margin-top:4px">⚠ '+escapeHtml(issues.join('／'))+(issues.some(isHardIssue)?'。面積は正しくない可能性があるため、記録すると「参考値」になります':'')+'</div>';
  if(DOC.jw || DOC.unit.rough) for(const w of fb.warn) h += '<div style="color:var(--err);margin-top:4px">⚠ '+escapeHtml(w)+(fb.ref?'。上の長さ・面積は参考値です':'')+'</div>';
  if(!DOC.jw && DOC.unit.state==='guess') h += '<div style="color:var(--warn);margin-top:4px">⚠ 図面単位が未確認です</div>';
  if(DOC.jw && cand && new Set(cand.map(c=>jwGroupScale(Math.max(0,gOfEnt(c))))).size>1) h += '<div style="color:var(--warn);margin-top:4px">⚠ 縮尺の違うグループの図形が重なっています。「縮尺」を確認してから記録してください</div>';
  if(cut) h += '<div style="color:var(--warn);margin-top:4px">⚠ 切り抜き・ワイプアウトで一部が隠れています。長さ・面積は、隠れた部分も含む図形全体の値です</div>';
  const why = measureBlocked();
  if(why) h += '<div style="color:var(--warn);margin-top:4px">'+escapeHtml(why)+'</div>';
  h += '<div class="btns">';
  if(!why){
    if(E.len>0 && !E.closed) h += '<button id="eiLen">長さを記録</button>';
    if(E.closed && E.area!=null) h += '<button id="eiArea">面積を記録</button><button id="eiLen">周長を記録</button>';
  }
  h += '<button id="eiSolo">このレイヤーだけ表示</button><button id="eiHide">このレイヤーを隠す</button><button id="eiZoom">拡大</button><button id="eiClose">閉じる</button></div>';
  box.innerHTML = h; box.style.display='block';
  const rec = (type) => {
    const why2 = measureBlocked(); if(why2){ flashTip(why2, 7000); return; }
    if(!DOC.jw && DOC.unit.state==='guess'){ openUnitDialog('measure'); return; }
    const fb2 = factorFor([{g:gOfEnt(id)}]);
    const r = Object.assign(baseRecord(type, fb2), {ent:tName(E.t), layer:'レイヤー '+lay+(E.blk?'／ブロック '+E.blk:''), eid:id, src:[{g:gOfEnt(id)}], closed:E.closed, pts:[], snaps:['図形を選択']});
    r.value = type==='earea' ? E.area*fb2.f*fb2.f : E.len*fb2.f;
    const okv = type==='earea' ? okA : E.exact; r.accuracy = E.guess ? '近似（通過点を結んだ曲線）' : okv ? '厳密値' : (E.curve ? '近似（曲線を折れ線で計算）' : '厳密値（直線のみ）');
    if(cut){ r.warn.push('切り抜き・ワイプアウトで一部が隠れています。隠れた部分も含む図形全体の値です'); r.cau = true; }
    if(E.guess) r.warn.push('通過点を滑らかに結んだ曲線での値です');
    if(E.curve && !okv) r.warn.push('曲線を折れ線で近似した値です');
    if(type==='earea') for(const w of issues){ r.warn.push(w+(isHardIssue(w)?'。面積は正しくない可能性があります':'')); if(isHardIssue(w)) r.ref = r.refB = true; }
    if(!E.P.vis){ r.cau = true; r.warn.push('記録した時点で、この図形は非表示になっています'); }
    if(isDim(id)){ r.cau = true; r.warn.push('寸法の線です（実際の境界や道路の線とは限りません）'); }
    const src = E.rings ? E.rings.map(x=>({p:x})) : rings;
    r.rings = src.map(x=>Array.from(x.p));
    r.arcs = entArcs(E);
    if(fb2.block){ flashTip(fb2.block, 7000); return; }
    if(!finiteResult(r)){ flashTip(NOT_FINITE, 7000); return; }
    MEAS.results.push(r); renderMeasPanel(); openSec('secMeas'); redraw(); flashTip('計測結果に記録しました');
  };
  const bl = $('eiLen'); if(bl) bl.onclick = () => rec('elen');
  const ba = $('eiArea'); if(ba) ba.onclick = () => rec('earea');
  $('eiSolo').onclick = () => setSolo(P.leaf);
  $('eiHide').onclick = () => { SOLO=null; P.leaf.vis=false; box.style.display='none'; MEAS.pick=null; layersChanged(); buildLayerPanel(); flashTip('レイヤー「'+lay+'」を隠しました（左の一覧で戻せます）'); };
  $('eiZoom').onclick = () => { const bb=[Infinity,Infinity,-Infinity,-Infinity]; const sc=p=>{for(let i=0;i<p.length;i+=2){bb[0]=Math.min(bb[0],p[i]);bb[1]=Math.min(bb[1],p[i+1]);bb[2]=Math.max(bb[2],p[i]);bb[3]=Math.max(bb[3],p[i+1]);}};
    for(const g of E.geo){ if(g.p) sc(g.p); else g.rs.forEach(sc); } if(E.pt) sc(E.pt); if(bb[2]>=bb[0]) zoomTo(bb,0.3); };
  $('eiClose').onclick = () => { box.style.display='none'; MEAS.pick=null; redraw(); };
}
function coordText(x, y){
  return $('cSurvey').checked ? 'X(北) '+fmtNum(y,3)+' m　Y(東) '+fmtNum(x,3)+' m' : 'X '+fmtNum(x,3)+' m　Y '+fmtNum(y,3)+' m';
}

