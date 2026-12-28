/* =====================================================================
   操作（マウス・キーボード）
   ===================================================================== */
let drag = null;
function evXY(ev){ const r = cv.getBoundingClientRect(); return [(ev.clientX-r.left)*VIEW.dpr, (ev.clientY-r.top)*VIEW.dpr]; }
cv.addEventListener('mousedown', ev => {
  const [X,Y] = evXY(ev);
  if(ev.button===0 || ev.button===1){ drag = {X,Y,cx:VIEW.cx,cy:VIEW.cy,moved:false,btn:ev.button}; ev.preventDefault(); }
});
window.addEventListener('mousemove', ev => {
  const [X,Y] = evXY(ev);
  if(drag){
    const dx = X-drag.X, dy = Y-drag.Y;
    if(Math.abs(dx)+Math.abs(dy) > 4*VIEW.dpr) drag.moved = true;
    if(drag.moved){ VIEW.cx = drag.cx - dx/VIEW.s; VIEW.cy = drag.cy + dy/VIEW.s; cv.style.cursor='grabbing'; redraw(); }
  }
  if(ev.target !== cv && !drag) return;
  VIEW.mouse = [X,Y]; updateCursor(X,Y);
});
cv.addEventListener('mouseleave', ()=>{ if(!drag){ MEAS.snap=null; MEAS.hover=null; redraw(); } });
function snappedPoint(X, Y){
  const sn = findSnap(X,Y);
  if(sn) return {x:sn.x, y:sn.y, g:gOfEnt(sn.e), g2:gOfEnt(sn.e2), gs:(sn.es||[]).map(gOfEnt), k:sn.k, approx:sn.approx, dim:isDim(sn.e)||isDim(sn.e2), e:sn.e, e2:sn.e2};
  return rawPoint(X,Y);
}
/* スナップしないときの点。JWWは、そこにある図形のグループの縮尺を使う */
function rawPoint(X, Y){ const [x,y] = s2w(X,Y); return Object.assign({x, y, k:-1}, DOC.jw ? groupUnder(X,Y) : {g:-1}); }
function updateCursor(X,Y){
  if(!DOC) return;
  const m = MEAS.mode, active = m && m!=='pick' && !(drag&&drag.moved);
  const sn = active ? findSnap(X,Y) : null;
  MEAS.snap = sn;
  const w = sn ? {x:sn.x, y:sn.y, g:gOfEnt(sn.e), g2:gOfEnt(sn.e2), gs:(sn.es||[]).map(gOfEnt), k:sn.k, approx:sn.approx, dim:isDim(sn.e)||isDim(sn.e2), e:sn.e, e2:sn.e2} : rawPoint(X,Y);
  MEAS.hover = active ? w : null;
  if(m==='perp' && MEAS.perpA){ MEAS.perpHover = perpFoot(X,Y); MEAS.snap = null; }
  const cf = coordFactorAt(w.g>=0 ? w.g : -1), mix = mixScales(w.gs);
  if(mix.length) $('stXY').innerHTML = '<span style="color:var(--warn)">座標 — 縮尺の違う図形（'+mix.map(x=>'1/'+fmtScale(x)).join('と')+'）が重なっています</span>';
  else $('stXY').innerHTML = coordText(w.x*cf, w.y*cf).replace(/([\d,.\-]+) m/g,'<b>$1</b> m') + (!DOC.jw && DOC.unit.state==='guess' ? '　<span style="color:var(--warn)">単位未確認</span>' : '') + (DOC.jw ? '　<span class="small">（'+(w.g>=0 || DOC.jw.mode!=='auto' ? '' : '図形の外のため既定の')+'1/'+fmtScale(cf*1000)+'で換算）</span>' : '') + (DOC.space!=='model' ? '　<span style="color:var(--warn)">レイアウト座標</span>' : '');
  if(m) updateMbar();
  if(m || sn) redraw();
}
/* 縮尺の違う図形が重なっている・またいでいるときは、どのグループで測るかを選んでもらう */
function askScale(pts){
  if(!DOC.jw || DOC.jw.mode!=='auto') return false; const fb = factorFor(pts); if(!fb.block) return false;
  mixInfo = [...new Set(pts.flatMap(q=>[q.g,q.g2].concat(q.gs||[])).filter(g=>g!=null && g>=0))]; updateMbar(); redraw(); openUnitDialog('mix'); return true;
}
/* 起点Aから、カーソル付近の線（直線は垂線の足・円弧は最短点）までの点を求める */
function perpFoot(X, Y){
  const A = MEAS.perpA; MEAS.perpWhy = null; const r = 10*VIEW.dpr/VIEW.s, [wx,wy] = s2w(X,Y);
  const pr = nearbyPrims(wx, wy, r, 600); if(!pr) return null;
  let best = null, bd = Infinity;
  for(const L of pr.lines){ const d = segNear(L.s,wx,wy).d; if(d<bd){ bd=d; best={L}; } }
  for(const C of pr.arcs){ const q = arcNearest(C.A, wx, wy); if(!q) continue; const d = Math.hypot(q[0]-wx,q[1]-wy); if(d<bd){ bd=d; best={C}; } }
  if(!best) return null;
  // 測る先の線：カーソルの位置と、求めた点の両方で、重なっている図形を調べる（縮尺の違う図形の見落とし防止）
  const eid = best.C ? best.C.e : best.L.e, guess = !!DOC.ents[eid].guess, on = best.C ? arcNearest(best.C.A, wx, wy) : (q=>[q.x,q.y])(segNear(best.L.s, wx, wy));
  const fin = F => { if(!F) return null;
    if(!F.ext && covered(DOC.ents[eid], F.x, F.y)){ MEAS.perpWhy = '一番近い点が、ワイプアウトや切り抜きで隠れた部分にあるため測れません。見えている端点・線上の点を使い、「距離」で測ってください'; return null; }
    F.k = 8; F.e = eid; F.dim = isDim(eid); if(guess) F.approx = true;
    if(DOC.jw){ const es = overlapEnts(on[0], on[1]); if(!F.ext) for(const e of overlapEnts(F.x, F.y)) es.add(e); F.gs = [...es].map(gOfEnt); }
    return F; };
  if(best.C){
    const C = best.C.A; let dx = A.x-C[0], dy = A.y-C[1], dl = Math.hypot(dx,dy);
    if(dl <= C[2]*1e-9){ dx = on[0]-C[0]; dy = on[1]-C[1]; dl = Math.hypot(dx,dy); }     // 円の中心から：どの向きも同じ距離なので、カーソルの向きの円周まで（半径）
    const a = Math.atan2(dy,dx);
    if(onArcSpan(C, a)) return fin({x:C[0]+C[2]*dx/dl, y:C[1]+C[2]*dy/dl, g:gOfEnt(best.C.e), arc:C, toArc:true});
    // 円弧の範囲外：近い方の端点
    const e0=[C[0]+C[2]*Math.cos(C[3]), C[1]+C[2]*Math.sin(C[3])], e1=[C[0]+C[2]*Math.cos(C[3]+C[4]), C[1]+C[2]*Math.sin(C[3]+C[4])];
    const q = Math.hypot(e0[0]-A.x,e0[1]-A.y) < Math.hypot(e1[0]-A.x,e1[1]-A.y) ? e0 : e1;
    return fin({x:q[0], y:q[1], g:gOfEnt(best.C.e), arc:C, toArc:true, end:true});
  }
  if(best.L.cv){ const C = best.L.cv.C, q = curveNearAll(C, A.x, A.y); if(!q) return null; const k = Math.max(0, Math.min(C.ts.length-2, best.L.cv.q));
    return fin({x:q.x, y:q.y, g:gOfEnt(best.L.e), toArc:true, end: !C.cl && (q.t<=C.ts[0] || q.t>=C.ts[C.ts.length-1]), seg:[C.p[2*k],C.p[2*k+1],C.p[2*k+2],C.p[2*k+3]]}); }
  const L = best.L, dx=L.bx-L.ax, dy=L.by-L.ay, l2=dx*dx+dy*dy; if(!l2) return null;
  const t = ((A.x-L.ax)*dx+(A.y-L.ay)*dy)/l2;   
  const out = t<-1e-9 || t>1+1e-9;
  if(out && !$('mbExt').checked){ const q = t<0 ? [L.ax,L.ay] : [L.bx,L.by]; return fin({x:q[0], y:q[1], g:gOfEnt(L.e), seg:[L.ax,L.ay,L.bx,L.by], end:true, approx:L.curve}); }   // 線分の外：近い方の端まで
  return fin({x:L.ax+dx*t, y:L.ay+dy*t, g:gOfEnt(L.e), seg:[L.ax,L.ay,L.bx,L.by], ext: out, approx: L.curve});
}
window.addEventListener('mouseup', ev => {
  if(!drag) return;
  const d = drag; drag = null; cv.style.cursor='crosshair';
  if(d.moved || d.btn!==0 || ev.target!==cv || !DOC) return;
  const [X,Y] = evXY(ev), m = MEAS.mode;
  if(m==='pick' || !m){
    const cand = pickCandidates(X,Y);
    if(cand.length){
      let id = cand[0];
      // 同じ場所の再クリックで重なった図形を順に切替
      if(MEAS.cyc && Math.hypot(MEAS.cyc.X-X, MEAS.cyc.Y-Y) < 4*VIEW.dpr && MEAS.pick!=null){ const k = cand.indexOf(MEAS.pick); id = cand[(k+1) % cand.length]; }
      MEAS.cyc = {X,Y};
      if(!m) setMode('pick'); showEntityInfo(id, cand);
    }
    else if(m==='pick'){ $('einfo').style.display='none'; MEAS.pick=null; MEAS.cyc=null; redraw(); }
    return;
  }
  const p = snappedPoint(X,Y);
  if(m==='perp'){
    if(!MEAS.perpA){ MEAS.perpA = p; }
    else { const F = perpFoot(X,Y);
      if(F && askScale([MEAS.perpA, F])) return;
      if(F){ const err = addResult('perp', [MEAS.perpA, F], {toArc:!!F.toArc, ext:!!F.ext, end:!!F.end});
        if(!err){ const R = MEAS.results[MEAS.results.length-1];
          if(F.ext) R.warn.push('線の延長上で垂直距離を測っています'); if(F.end) R.warn.push('真横に線が無いため、近い方の端までの距離です'); 
          renderMeasPanel(); MEAS.perpA=null; MEAS.perpHover=null; } }
      else flashTip(MEAS.perpWhy || '線・円弧の近くをクリックしてください', 6000); }
    updateMbar(); redraw(); return;
  }
  const last = MEAS.pts[MEAS.pts.length-1];
  if(!last || Math.hypot(p.x-last.x,p.y-last.y)*VIEW.s > 0.5) MEAS.pts.push(p);
  if(m!=='calib') askScale(MEAS.pts);
  if(m==='calib' && MEAS.pts.length===2){
    const a=MEAS.pts[0], b=MEAS.pts[1], d2 = Math.hypot(b.x-a.x,b.y-a.y);
    MEAS.calib = MEAS.pts.slice(); setMode(null);
    $('mcInfo').innerHTML = '指定した2点の図面上の距離：<b>'+fmtNum(d2,4)+'</b> 単位'; $('mcLen').value=''; $('mCalib').classList.add('show'); setTimeout(()=>$('mcLen').focus(),50);
    return;
  }
  updateMbar(); redraw();
});
cv.addEventListener('dblclick', ev => { if(MEAS.mode==='dist'||MEAS.mode==='area'){ ev.preventDefault(); finishMeasure(); } });
cv.addEventListener('contextmenu', ev => { ev.preventDefault(); if(MEAS.mode==='dist'||MEAS.mode==='area') finishMeasure(); });
cv.addEventListener('wheel', ev => {
  ev.preventDefault(); if(!DOC) return;
  const [X,Y] = evXY(ev), [wx,wy] = s2w(X,Y);
  const k = Math.pow(1.0015, -ev.deltaY * (ev.deltaMode===1 ? 33 : 1));
  VIEW.s = Math.max(1e-12, Math.min(1e12, VIEW.s*k));
  VIEW.cx = wx - (X-VIEW.W/2)/VIEW.s; VIEW.cy = wy + (Y-VIEW.H/2)/VIEW.s;
  updateCursor(X,Y); redraw();
}, {passive:false});
window.addEventListener('keydown', ev => {
  if(document.querySelector('.modal.show')){ if(ev.key==='Escape') document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); if(ev.key==='Enter' && $('mCalib').classList.contains('show')) $('mcOk').click(); return; }
  if(ev.target.tagName==='INPUT' && ev.target.type!=='checkbox') return;
  if(ev.target.tagName==='SELECT') return;
  const k = ev.key.toLowerCase();
  if(k==='f') fitView('main');
  else if(k==='d') setMode('dist'); else if(k==='a') setMode('area'); else if(k==='p') setMode('perp'); else if(k==='i') setMode('pick');
  else if(ev.key==='Escape'){ if(MEAS.pts.length || MEAS.perpA){ MEAS.pts=[]; MEAS.perpA=null; updateMbar(); redraw(); } else if(MEAS.mode) setMode(null); }
  else if(ev.key==='Enter'){ finishMeasure(); }
  else if(ev.key==='Backspace'){ if(MEAS.pts.length){ MEAS.pts.pop(); ev.preventDefault(); } else if(MEAS.perpA){ MEAS.perpA=null; ev.preventDefault(); } updateMbar(); redraw(); }
});

/* ---- ツールバー ---- */
$('bOpen').onclick = () => $('file').click();
$('file').onchange = ev => { const f = ev.target.files[0]; if(f) openFile(f); ev.target.value=''; };
$('bFit').onclick = ev => { ev.stopPropagation(); { const r=$('bFit').getBoundingClientRect(), m=$('fitMenu'); m.style.position='fixed'; m.style.left=r.left+'px'; m.style.top=r.bottom+'px'; } $('fitMenu').classList.toggle('show'); };
$('fitMenu').querySelectorAll('button').forEach(b=>b.onclick=()=>{ $('fitMenu').classList.remove('show'); fitView(b.dataset.fit); });
document.addEventListener('click', ()=> $('fitMenu').classList.remove('show'));
{ const NM = {end:'端点・頂点', mid:'中点', int:'交点', cen:'円の中心', qua:'円の四半点', pt:'点', on:'線の上'}, m = $('snapMenu');
  m.innerHTML = Object.entries(NM).map(([k,n])=>`<label style="padding:3px 0"><input type="checkbox" data-k="${k}" ${SNAP_ON[k]?'checked':''}>${n}</label>`).join('');
  m.addEventListener('click', ev=>ev.stopPropagation()); m.addEventListener('change', ev=>{ SNAP_ON[ev.target.dataset.k] = ev.target.checked?1:0; store.set('cadv:snap', SNAP_ON); });
  $('bSnapSel').onclick = ev => { ev.stopPropagation(); const r = $('bSnapSel').getBoundingClientRect(); m.style.position='fixed'; m.style.left=r.left+'px'; m.style.top=(r.bottom+4)+'px'; m.classList.toggle('show'); };
  document.addEventListener('click', ()=>m.classList.remove('show')); }
$('bDist').onclick = () => setMode('dist');
$('bArea').onclick = () => setMode('area');
$('bPerp').onclick = () => setMode('perp');
$('bPick').onclick = () => setMode('pick');
$('mbOk').onclick = () => finishMeasure();
$('mbBack').onclick = () => { if(MEAS.pts.length) MEAS.pts.pop(); else MEAS.perpA=null; updateMbar(); redraw(); };
$('mbCancel').onclick = () => setMode(null);
$('bClear').onclick = () => { MEAS.results=[]; MEAS.pts=[]; renderMeasPanel(); redraw(); };
$('bBg').onclick = () => { VIEW.dark = !VIEW.dark; redraw(); };
$('bUnit').onclick = () => openUnitDialog('button');
$('cSurvey').onchange = () => { if(VIEW.mouse) updateCursor(...VIEW.mouse); if(MEAS.pick!=null) showEntityInfo(MEAS.pick); redraw(); };
$('cLw').onchange = () => redraw();
$('sSpace').onchange = async () => { const ctl = makeCtl(); LOAD.ctl = ctl; busy(true,'表示を切り替え中…');
  try{ await buildDoc($('sSpace').value, ctl, 0, true); } catch(e){ if(!(e instanceof Cancelled)) showError(e.message); else $('sSpace').value = DOC.space; } finally{ busy(false); } };
$('lyAll').onclick = () => setAllLayers(()=>true);
$('lyNone').onclick = () => setAllLayers(()=>false);
$('lyInv').onclick = () => setAllLayers(L=>!L.vis);
$('lyReset').onclick = () => { if(!DOC) return; SOLO = null; for(const L of DOC.layers) L.vis = L.vis0; buildLayerPanel(); layersChanged(); };
$('soloOff').onclick = () => setSolo(null);
$('layerFilter').oninput = buildLayerPanel;
$('mfPrev').onclick = () => { LOAD.failed = null; $('mFail').classList.remove('show'); $('stFile').innerHTML = '<b>'+escapeHtml(DOC.name)+'</b>　'+DOC.fmt; renderDiag(); };
$('mfOpen').onclick = () => { $('mFail').classList.remove('show'); $('file').click(); };
$('bHelp').onclick = () => { renderKeep(); $('mHelp').classList.add('show'); };
$('mhClose').onclick = () => $('mHelp').classList.remove('show');
if(CDN_LOCK){ $('cOffline').disabled = true; $('cdnLock').textContent = '（管理者の設定で固定されています）'; }
function renderKeep(){ const n = store.keys().length; $('cNoSave').checked = store.nosave; $('keepInfo').textContent = store.nosave ? 'この端末には何も残していません' : n ? '保存中の項目：'+n+'件' : '保存中の項目はありません'; $('bWipe').disabled = !n; renderSets(); }
$('cNoSave').onchange = () => { store.setNoSave($('cNoSave').checked); renderKeep(); flashTip(store.nosave ? 'これまでの保存内容を消しました。今後もこの端末に残しません' : 'レイヤーの表示状態などを、このブラウザに保存します', 5000); };
$('bWipe').onclick = () => { store.wipe(); store.mem.clear(); renderKeep(); flashTip('このブラウザに保存した内容を消しました', 4000); };
$('cOffline').checked = !SETTINGS.offline;
$('cOffline').onchange = () => { SETTINGS.offline = CDN_LOCK || !$('cOffline').checked; store.set('cadv:cdn', SETTINGS.offline ? 0 : 1); _ldwg = null; };
$('stBadge').onclick = () => { openSec('secDiag'); $('secDiag').scrollIntoView({block:'nearest'}); };
$('bCancelLoad').onclick = () => { if(LOAD.ctl) LOAD.ctl.cancel = true; };
$('bSide').onclick = () => { $('side').classList.toggle('hide'); $('resizer').style.display = $('side').classList.contains('hide')?'none':''; setTimeout(resize,0); };
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('mousedown', ev=>{ if(ev.target===m) m.classList.remove('show'); }));
// サイドバー幅変更
(()=>{ let st=null; $('resizer').addEventListener('mousedown',ev=>{ st={x:ev.clientX,w:$('side').offsetWidth}; ev.preventDefault(); });
  window.addEventListener('mousemove',ev=>{ if(!st) return; $('side').style.width = Math.max(200, Math.min(window.innerWidth*0.6, st.w+ev.clientX-st.x))+'px'; resize(); });
  window.addEventListener('mouseup',()=>{ st=null; }); })();

/* ---- 出力 ---- */
/* CSV／表の行。meta=true で先頭に図面情報 */
function measRows(meta){
  const rows = [];
  if(meta && DOC){
    rows.push(['CADビューア v'+APP_VER+' 計測結果']);
    rows.push(['ファイル', DOC.name]); rows.push(['出力日時', new Date().toLocaleString('ja-JP')]);
    rows.push(['ファイルの識別値', DOC.info.hash||'']); rows.push(['読込状態', STATUS_JA[DOC.status]]);
    rows.push(['現在の換算設定', DOC.jw ? unitLabel() : '1単位='+DOC.unit.f+' m（'+UNITSTATE_JA[DOC.unit.state]+'）']);
    rows.push(['出力時の非表示レイヤー', hiddenText()]);
    rows.push(['座標', '図面内の座標をmに換算した値（X=横, Y=縦）。座標系・測地系の変換はしていません']);
    for(const d of DOC.diag.filter(x=>x.lv!=='info')) rows.push(['読込診断', d.msg]);
    rows.push(['注記', '距離・面積はXY平面上の水平値。区分が「要確認」の行は、表示できない要素や切り抜きのある図面での計測です。「参考値」の行は、読込異常・形状の不正・縮尺の不一致などがあるため業務判断に使わないでください']);
    rows.push([]);
  }
  rows.push(['No','区分','種別','値','単位','換算基準','単位の状態','精度','注意','読込状態','空間','計測日時','ファイル','図形','スナップ','頂点数','頂点座標（m、X;Y）','円弧（m：中心X;中心Y;半径;開始角°;中心角°）','計測時の非表示レイヤー']);
  MEAS.results.forEach((r,i)=>{
    const d = measDesc(r), isArea = r.type==='area'||r.type==='earea';
    let pts;
    if(r.rings) pts = r.rings.map(rg=>{ const o=[]; for(let k=0;k<rg.length;k+=2) o.push(String(rg[k]*r.f)+';'+String(rg[k+1]*r.f)); return o.join(' '); }).join(' | ');
    else pts = r.pts.map(p=>String(p.x*r.f)+';'+String(p.y*r.f)).join(' ');
    const nv = r.rings ? r.rings.reduce((a,rg)=>a+rg.length/2,0) : r.pts.length;
    const arcs = (r.arcs||[]).map(A=>[A[0]*r.f, A[1]*r.f, A[2]*r.f, A[3]*180/Math.PI, A[4]*180/Math.PI].map(v=>String(v)).join(';')).join(' ');
    rows.push([i+1, r.ref?'参考値':isCau(r)?'要確認':'計測値', d.k, {n: String(r.value)}, isArea?'m2':'m', r.basis, r.unitState||'', r.accuracy||'', r.warn.join(' / '),
      STATUS_JA[r.status]||'', r.space==='model'?'モデル空間':r.space, r.time.toLocaleString('ja-JP'), r.file||'', r.layer||'', (r.snaps||[]).join(' '), {n:nv}, pts, arcs, r.hidden||'']);
    if(r.type==='area') rows.push(['', '', '　周長', {n:String(r.per)}, 'm', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
  });
  return rows;
}
/* CSVのセル（数式として解釈されないよう、=+-@ などで始まる文字列には ' を付ける） */
function csvCell(v){
  if(v && typeof v === 'object' && 'n' in v) return String(v.n);
  let s = v==null ? '' : String(v);
  if(/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s;
}
function measCsv(){ return measRows(true).map(r=>r.map(csvCell).join(',')).join('\r\n'); }
$('bCsv').onclick = () => {
  if(!MEAS.results.length){ flashTip('計測結果がありません'); return; }
  download(new Blob(['\ufeff'+measCsv()], {type:'text/csv'}), (DOC?DOC.name.replace(/\.[^.]+$/,''):'計測')+'_計測結果.csv');
};
$('bCopy').onclick = () => {
  if(!MEAS.results.length){ flashTip('計測結果がありません'); return; }
  const s = measRows(false).map(r=>r.slice(0,16).map(v=>{ if(v && typeof v==='object') return v.n; let t = v==null ? '' : String(v).replace(/[\t\r\n]/g,' '); if(/^[=+\-@]/.test(t)) t = "'"+t; return t; }).join('\t')).join('\n');
  navigator.clipboard.writeText(s).then(()=>flashTip('計測結果をコピーしました（Excelに貼り付けできます）'), ()=>flashTip('コピーできませんでした'));
};
/* 画面のPNG保存（下部にファイル名・読込状態・換算基準を記載） */
function exportPng(){
  if(!DOC) return;
  draw();
  const dpr = VIEW.dpr, H = 26*dpr;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle = 'rgba(16,19,23,.88)'; ctx.fillRect(0, VIEW.H-H, VIEW.W, H);
  ctx.font = (12*dpr)+'px "Segoe UI","Meiryo",sans-serif'; ctx.textBaseline='middle';
  const st = STATUS_JA[DOC.status];
  const txt = `${DOC.name}　｜　読込状態：${st}　｜　${unitLabel()}${DOC.jw?'':'（1単位='+fmtFactor(DOC.unit.f)+'）'}　｜　${new Date().toLocaleString('ja-JP')}　｜　CADビューア v${APP_VER}`;
  ctx.fillStyle = DOC.status==='ok' ? '#e6e8eb' : '#ffd9a0'; ctx.fillText(txt, 10*dpr, VIEW.H-H/2);
  cv.toBlob(b=>{ download(b, DOC.name.replace(/\.[^.]+$/,'')+'_画面.png'); redraw(); }, 'image/png');
}
$('bPng').onclick = exportPng;
function download(blob, name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
let tipT = null;
function flashTip(msg, ms){ const t=$('tip'); t.innerHTML = escapeHtml(msg); t.style.display='block'; clearTimeout(tipT); tipT=setTimeout(()=>{ t.style.display='none'; }, ms||3500); }
function showTipOnce(){
  if(store.get('cadv:tip1')) return;
  const t=$('tip'); t.innerHTML = '💡 <b>ヒント</b>：線をクリックすると長さ・面積がわかります（ℹ 図形情報）。レイヤー名のダブルクリックでそのレイヤーだけ表示。<span class="x" id="tipX">✕ 今後表示しない</span>';
  t.style.display='block'; clearTimeout(tipT);
  $('tipX').onclick = () => { store.set('cadv:tip1', 1); t.style.display='none'; };
}

/* ---- ドラッグ＆ドロップ ---- */
const view = $('view');
['dragenter','dragover'].forEach(t=>view.addEventListener(t, ev=>{ ev.preventDefault(); $('drop').style.display='flex'; $('drop').classList.add('hl'); }));
view.addEventListener('dragleave', ev=>{ if(ev.target===view||ev.target===cv){ $('drop').classList.remove('hl'); if(DOC) $('drop').style.display='none'; } });
view.addEventListener('drop', ev=>{ ev.preventDefault(); $('drop').classList.remove('hl'); if(DOC) $('drop').style.display='none';
  const f = ev.dataTransfer.files[0]; if(f) openFile(f); });

window.addEventListener('resize', resize);
resize(); renderMeasPanel();
/* テスト用フック */
renderSets();
window.__cad = {isCau, measRows, arcExt, openFile, CIMap, posTol, isDim, store, updateMbar, edgeBow, areaBow, CDN_LOCK, partHidden, groupUnder, snappedPoint, showEntityInfo, ringDepths, overlapEnts, mixScales, curveNear, curveNearAll, ringsCross, outClip, textState, hiddenText, askScale, coordFactorAt, SNAP_ON, covered, normEnd, showError, get SETTINGS(){return SETTINGS;}, fnvHash, nearbySegs, nearbyArcs, CellIndex, measCsv, pickCandidates, setSolo, exportPng, perpFoot, nearbyPrims, validatePolygon, get SOLO(){return SOLO;}, loadBuffer, get DOC(){return DOC;}, VIEW, MEAS, fitView, draw, findSnap, pickEntity, setMode, addResult, factorFor, coordFactor,
  setUnit(f, name){ DOC.unit = {state:'manual', f, name:name||'test'}; afterUnitChange(); }, w2s, s2w, buildDoc, finishMeasure, updateCursor, LOAD, measRows, layersChanged, zoomTo};
