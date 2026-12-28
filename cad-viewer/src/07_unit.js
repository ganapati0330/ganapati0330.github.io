/* =====================================================================
   単位・縮尺
   ===================================================================== */
function unitLabel(){
  if(!DOC) return '—';
  if(DOC.jw){ const m = DOC.jw.mode; if(m==='auto') return '縮尺: 自動'; const g = DOC.jw.groups.find(x=>x.g===m); return '縮尺: 1/'+fmtScale(g?g.sc:1); }
  const u = DOC.unit;
  if(u.state==='guess') return '⚠ 単位未確認';
  const tag = {header:'ファイル指定', manual:'確認済み', calib:'校正済み'}[u.state];
  return '単位: '+u.name+'（'+tag+'）';
}
function updateUnitUI(){ const b=$('bUnit'); b.textContent = unitLabel(); b.classList.toggle('warn', !!DOC && !DOC.jw && DOC.unit.state==='guess'); }
function jwGroupScale(g){ const x = DOC.jw.groups.find(y=>y.g===g); return x ? x.sc : 1; }
/* 計測点（{g:グループ}）から換算係数を決める。block が文字列なら確定不可（理由） */
function factorFor(pts){
  const warn = [];
  if(!DOC.jw){
    if(DOC.unit.state==='guess') warn.push('図面単位が未確認です');
    if(DOC.unit.rough) warn.push('単位の校正に、図形に吸着していない点（または近似の点）を使っています。長さの誤差がそのまま全体に影響します');
    return {f: DOC.unit.f, basis: '1単位='+fmtFactor(DOC.unit.f)+'（'+DOC.unit.name+'）', warn};
  }
  const jw = DOC.jw, hx = g => g.toString(16).toUpperCase();
  const gs = [...new Set(pts.flatMap(q=>[q.g, q.g2].concat(q.gs||[])).filter(x=>x!=null && x>=0))];
  const scales = [...new Set(gs.map(jwGroupScale))];
  const unknown = pts.some(q=>q.g==null || q.g<0);
  let g, block = null, ref = false;
  if(jw.mode==='auto'){
    if(scales.length===1) g = gs[0];
    else if(scales.length===0){ g = jw.def; if(pts.length){ warn.push('図形にスナップしていない点だけで計測したため、既定のグループ'+hx(g)+'（1/'+fmtScale(jwGroupScale(g))+'）の縮尺で換算しました');
        if(new Set(jw.groups.map(x=>x.sc)).size > 1) ref = true; } }
    else { g = gs[0]; block = '縮尺の異なるグループ（'+gs.map(x=>hx(x)+':1/'+fmtScale(jwGroupScale(x))).join('、')+'）の図形をまたいでいるか、同じ位置に重なっているため、実寸に換算できません。「単位」ボタンで計測に使うグループを指定してください'; }
    if(!block && scales.length===1 && unknown) warn.push('スナップしていない点はグループ'+hx(g)+'の縮尺で換算しています');
  } else {
    g = jw.mode;
    const okp = q => { const a=[q.g,q.g2].concat(q.gs||[]).filter(x=>x!=null&&x>=0); return !a.length || a.some(x=>jwGroupScale(x)===jwGroupScale(g)); };
    if(!pts.every(okp)){ warn.push('指定したグループ'+hx(g)+'の縮尺（1/'+fmtScale(jwGroupScale(g))+'）と異なる縮尺のグループの図形を計測しています'); ref = true; }
  }
  const sc = jwGroupScale(g); { const x = jw.groups.find(y=>y.g===g); if(x && x.bad) block = 'グループ'+hx(g)+'の縮尺の値が不正なため、実寸に換算できません'; }
  return {f: sc*0.001, basis: '図寸mm × 縮尺1/'+fmtScale(sc)+'（グループ'+hx(g)+'）', warn, block, ref};
}
/* 座標表示の係数。JWWは、指している図形のグループの縮尺を使う */
function coordFactorAt(g){ return DOC && DOC.jw && DOC.jw.mode==='auto' && g!=null && g>=0 ? jwGroupScale(g)*0.001 : coordFactor(); }
function coordFactor(){ if(!DOC) return 1; if(DOC.jw){ const g = DOC.jw.mode==='auto' ? DOC.jw.def : DOC.jw.mode; return jwGroupScale(g)*0.001; } return DOC.unit.f; }
function fmtFactor(f){ return f>=1 ? fmtNum(f, f%1?4:0)+' m' : (f>=0.001 ? fmtNum(f*1000, 3).replace(/\.?0+$/,'')+' mm' : f.toExponential(4)+' m'); }

let unitPendingMode = null, mixInfo = null;
const UNIT_MIN = 1e-12, UNIT_MAX = 1e9, unitOk = f => Number.isFinite(f) && f >= UNIT_MIN && f <= UNIT_MAX;   // 1単位の長さ(m)として受け付ける範囲
function openUnitDialog(reason, pendingMode){
  if(!DOC) return;
  unitPendingMode = pendingMode || null;
  const b = $('muBody');
  if(DOC.jw){
    $('muTitle').textContent = '計測に使う縮尺（JWW）'; $('muCalib').style.display='none';
    const jw = DOC.jw;
    let h = '<div class="note">JWWの座標は図面上の寸法（図寸mm）です。レイヤグループの縮尺を掛けて実寸に換算します。</div>';
    if(reason==='mix') h = '<div class="warnbox">⚠ クリックした場所に、縮尺の違うグループ（'+escapeHtml((mixInfo||[]).map(g=>'['+g.toString(16).toUpperCase()+'] 1/'+fmtScale(jwGroupScale(g))).join('、'))+'）の図形が重なっているか、縮尺の違う図形をまたいでいます。<br><b>測りたい図形のグループを選んでください。</b></div>' + h;
    h += `<label class="opt"><input type="radio" name="jwm" value="auto" ${jw.mode==='auto'?'checked':''}> <span><b>自動（推奨）</b>：スナップした図形のグループの縮尺を使う</span></label>`;
    for(const x of jw.groups) h += `<label class="opt"><input type="radio" name="jwm" value="${x.g}" ${jw.mode===x.g?'checked':''}> <span>グループ [${x.g.toString(16).toUpperCase()}] ${escapeHtml(x.name||'')}　1/${fmtScale(x.sc)}　<span class="small">（図形 ${x.n}件${x.g===jw.def?'・最多':''}）</span></span></label>`;
    b.innerHTML = h;
  } else {
    $('muTitle').textContent = '図面単位の確認'; $('muCalib').style.display='';
    const u = DOC.unit, cur = u.f;
    let h = '';
    if(u.state==='guess') h += `<div class="warnbox">この図面には単位の情報がありません。正しく計測するため、図面の1単位が何にあたるか選んでください。<br>図面の大きさ（${fmtNum(u.ext,0)} 単位）から <b>${u.guess}</b> と推定しています。${reason==='measure'?'<br><b>計測の前に単位を確定してください。</b>':''}</div>`;
    else if(u.state==='header') h += `<div class="note">ファイルに単位「${u.name}」が指定されています。図面の作り方によっては実際と異なることがあるため、寸法などで確認してください。</div>`;
    else h += `<div class="note">現在：1単位 = ${fmtFactor(u.f)}（${u.state==='calib'?'校正済み':'確認済み'}）</div>`;
    const opts = [[0.001,'mm（ミリメートル）'],[0.01,'cm'],[1,'m（メートル）'],[1000,'km'],[0.0254,'inch'],[0.3048,'ft'],[1200/3937,'US測量フィート']];
    let matched = false;
    for(const [f,lab] of opts){ const on = Math.abs(f-cur) < 1e-12; if(on) matched = true;
      h += `<label class="opt"><input type="radio" name="um" value="${f}" ${on?'checked':''}> ${lab}</label>`; }
    h += `<label class="opt"><input type="radio" name="um" value="custom" ${matched?'':'checked'}> その他：1単位 = <input type="number" id="umCustom" step="any" min="0" value="${matched?'':cur}" style="width:120px"> m</label>`;
    h += '<div class="small">「既知の距離で校正する」：図面上の寸法などの2点をクリックし、実際の長さを入力して単位を決めます。</div>';
    b.innerHTML = h;
  }
  $('mUnit').classList.add('show');
}
function closeUnitDialog(){ $('mUnit').classList.remove('show'); }
$('muOk').onclick = () => {
  if(DOC.jw){ const v = (document.querySelector('input[name=jwm]:checked')||{}).value; DOC.jw.mode = v==='auto' ? 'auto' : parseInt(v); }
  else {
    const v = (document.querySelector('input[name=um]:checked')||{}).value;
    let f = v==='custom' ? parseFloat($('umCustom').value) : parseFloat(v);
    if(!unitOk(f)){ $('umCustom').focus(); flashTip('1単位の長さは、0より大きく 1,000,000 km 以下の数値で入力してください'); return; }
    const names = {0.001:'mm',0.01:'cm',1:'m',1000:'km',0.0254:'inch',0.3048:'ft'}; names[1200/3937]='US測量ft';
    const name = names[f] || ('1単位='+fmtFactor(f));
    if(DOC.unit.state==='header' && Math.abs(f-DOC.unit.f)<1e-12){ /* 変更なし */ }
    else DOC.unit = {state:'manual', f, name};
  }
  closeUnitDialog(); afterUnitChange();
  if(unitPendingMode){ const m = unitPendingMode; unitPendingMode = null; setMode(m); }
};
$('muCancel').onclick = () => { closeUnitDialog(); unitPendingMode = null; };
$('muCalib').onclick = () => { closeUnitDialog(); unitPendingMode = null; setMode('calib', true); };
/* 単位・縮尺を変えたら、この図面の記録済みの計測も新しい基準で計算し直す（古い基準の値を残さない） */
function recalcResults(){
  let n = 0;
  for(const r of MEAS.results){ if(r.file !== DOC.name || r.hash !== DOC.info.hash || !r.src) continue;
    r.rough = !DOC.jw && !!DOC.unit.rough;
    const fb = factorFor(r.src), k = fb.f/r.f; if(!(k>0) || !Number.isFinite(k)){ r.warn.push('新しい単位では計算できないため、前の換算のままです'); r.ref = r.refB = true; continue; }
    if(Math.abs(k-1) < 1e-12 && fb.basis === r.basis) { r.unitState = unitStateText(); r.warn = fb.warn.concat(r.warn.slice(r.nf)); r.nf = fb.warn.length; r.ref = !!r.refB || !!fb.ref || !!fb.block; continue; }
    const area = r.type==='area' || r.type==='earea'; r.value *= area ? k*k : k; if(r.per != null) r.per *= k;
    r.f = fb.f; r.basis = fb.basis; r.unitState = unitStateText();
    const fw = fb.warn.slice(); if(fb.block) fw.push(fb.block); r.warn = fw.concat(r.warn.slice(r.nf)); r.nf = fw.length; r.ref = !!r.refB || !!fb.ref || !!fb.block; r.recalc = true; n++; }
  return n;
}
const unitStateText = () => DOC.jw ? 'JWW縮尺' : UNITSTATE_JA[DOC.unit.state];
function afterUnitChange(){ const n = recalcResults(); if(n) setTimeout(()=>flashTip('記録済みの計測 '+n+'件を、新しい単位・縮尺で計算し直しました', 5000), 30); updateUnitUI(); renderInfo(); renderMeasPanel(); if(MEAS.pick!=null && $('einfo').style.display!=='none') showEntityInfo(MEAS.pick, MEAS.cand); redraw(); }     // 図形情報の表示も新しい単位に
$('mcOk').onclick = () => {
  const why = measureBlocked(); if(why){ $('mCalib').classList.remove('show'); flashTip(why, 7000); return; }
  const L = parseFloat($('mcLen').value); const c = MEAS.calib;
  if(!(L>0) || !c){ $('mcLen').focus(); return; }
  const d = Math.hypot(c[1].x-c[0].x, c[1].y-c[0].y); if(!unitOk(L/d)){ $('mcLen').focus(); flashTip('実際の長さの値が大きすぎる（小さすぎる）ため、校正できません'); return; }
  const rough = c.some(p=>!(p.k>=0) || p.approx);
  DOC.unit = {state:'calib', f: L/d, name:'1単位='+fmtFactor(L/d), rough};
  $('mCalib').classList.remove('show'); MEAS.calib = null; afterUnitChange();
  flashTip('単位を校正しました：1単位 = '+fmtFactor(L/d)+(rough ? '。ただし、図形に吸着していない点を使ったため、正確ではありません。拡大して端点に合わせて校正し直すか、別の寸法でも確かめてください' : '。別の寸法も1か所測って、数値が合うか確かめてください'), rough ? 10000 : 7000);
};
$('mcCancel').onclick = () => { $('mCalib').classList.remove('show'); MEAS.calib = null; };

