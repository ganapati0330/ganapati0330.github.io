/* =====================================================================
   ドキュメント読込
   ===================================================================== */
let DOC = null;
const LOAD = {last:null, ctx:null, info:null, ctl:null};
function makeCtl(){
  const ctl = {cancel:false, t:performance.now(),
    due(){ return performance.now()-ctl.t > 30; },   // 30ms ごとに画面へ処理を返す（中止ボタンが効く）
    async step(p, msg){ if(ctl.cancel) throw new Cancelled(); if(ctl.due()){ $('busyBar').style.width = Math.round(p*100)+'%'; if(msg) $('busyMsg').textContent = msg; await tick(); ctl.t = performance.now(); if(ctl.cancel) throw new Cancelled(); } }};
  return ctl;
}
function busy(on, msg){ $('busy').classList.toggle('show', !!on); if(msg) $('busyMsg').textContent = msg; if(on) $('busyBar').style.width='0%'; }
let OPEN_SEQ = 0;
async function openFile(file){
  const seq = ++OPEN_SEQ; if(LOAD.ctl) LOAD.ctl.cancel = true;
  try{ const buf = await file.arrayBuffer(); if(seq !== OPEN_SEQ) return;      // 読み終わる前に別のファイルが選ばれた：あとから選んだ方だけを開く
    await loadBuffer(buf, file.name, (file.name.split('.').pop()||'').toLowerCase()); }
  catch(e){ if(!(e instanceof Cancelled)){ console.error(e); showError(e.message||String(e), file.name); } }
}
function showError(msg, name){
  if(DOC){   // 前の図面が表示されたまま：取り違えを防ぐため、確認するまで計測できない
    $('mfMsg').textContent = msg; $('mfNew').textContent = name || LOAD.failed || '選んだファイル'; $('mfOld').textContent = DOC.name;
    LOAD.failed = name || LOAD.failed || '選んだファイル'; setMode(null); $('mFail').classList.add('show'); $('stFile').innerHTML = '<span style="color:var(--warn)">⚠ 前の図面を表示中：</span><b>'+escapeHtml(DOC.name)+'</b>'; return;
  }
  $('diagPanel').innerHTML = '<div class="dg err"><span class="ic">⛔</span><span>'+escapeHtml(msg)+'</span></div>';
  openSec('secDiag'); setBadge('err', '読込失敗');
  alertBox(msg);
}
function alertBox(msg){
  const t = $('tip'); t.innerHTML = '⛔ '+escapeHtml(msg)+'<span class="x" onclick="this.parentNode.style.display=\'none\'">✕</span>'; t.style.display='block';
}
/* crypto.subtle が使えない環境（file:// など）用のハッシュ（FNV-1a を2系統、64bit） */
function fnvHash(u8){
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for(let i=0;i<u8.length;i++){ a ^= u8[i]; a = Math.imul(a, 16777619); b ^= u8[i]; b = Math.imul(b, 0x5bd1e995) ^ (b >>> 15); }
  return 'fnv' + (a>>>0).toString(16).padStart(8,'0') + (b>>>0).toString(16).padStart(8,'0') + '-' + u8.length;
}
async function loadBuffer(buf, name, ext, opts){
  opts = opts || {};
  const u8 = new Uint8Array(buf);
  const sig = new TextDecoder('latin1').decode(u8.subarray(0,8));
  if(LOAD.ctl) LOAD.ctl.cancel = true;      // 前の読込が続いていれば中止し、あとから開いた方だけを表示する
  const info = {name, size: buf.byteLength}, ctl = makeCtl(); LOAD.ctl = ctl;
  busy(true, '読み込み中… '+name); await nextFrame();
  const t0 = performance.now();
  try {
    let ctx;
    if(sig.startsWith('JwwData.')){
      info.fmt = 'JWW'; ctx = await parseJWW(buf, info, ctl);
    } else if(/^AC\d{4}/.test(sig)){
      info.fmt = 'DWG'; info.dwgVer = sig.slice(0,6);
      busy(true, 'DWGを変換中…（初回はライブラリの読込に時間がかかります）'); await nextFrame();
      const r = await dwgToDxf(buf, ctl); info.dwgErr = r.err;
      const d = await dxfTokens(r.dxf, opts.enc, ctl); info.enc = d.enc; info.badChar = d.bad; ctx = await parseDXF(d.tok, info, ctl);
    } else if(ext==='jwc' || sig.startsWith('JwcData')){
      throw new Error('JWC（DOS版Jw_cad形式）には未対応です。Jw_cadで開いてJWWまたはDXFで保存し直してください。');
    } else {
      info.fmt = 'DXF';
      const d = await dxfTokens(u8, opts.enc, ctl); info.enc = d.enc; info.badChar = d.bad; info.encForced = !!opts.enc; if(d.binary) info.binary = true; ctx = await parseDXF(d.tok, info, ctl);
    }
    try { const h = await crypto.subtle.digest('SHA-1', buf); info.hash = [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join(''); } catch(e){ info.hash = fnvHash(new Uint8Array(buf)); }
    const space = (!ctx.hasModel && ctx.spaces.length>1) ? ctx.spaces[1].key : 'model';
    if(ctl.cancel) throw new Cancelled();
    // 図面データの作成が最後まで成功したときだけ、表示中の図面（DOC・LOAD）を切り替える
    await buildDoc(space, ctl, performance.now()-t0, opts.keepUnit, {ctx, info, last:{buf, name, ext}});
  } catch(e){ if(!(e instanceof Cancelled) && DOC) LOAD.failed = name; throw e;
  } finally { if(LOAD.ctl === ctl) busy(false); }
}
async function buildDoc(space, ctl, parseMs, keepUnit, pend){
  const ctx = pend ? pend.ctx : LOAD.ctx, info = pend ? pend.info : LOAD.info;
  const t0 = performance.now();
  const B = new Builder();
  await ctx.build(space, B, ctl || makeCtl());
  if(info.fmt==='DWG' && info.dwgErr){
    if(info.dwgErr >= 128) B.warn('err', `DWGの変換で重大なエラーが発生しました（コード ${info.dwgErr}）。図形が欠けている可能性があります`);
    else { const c = info.dwgErr, bits = [[1,'データの検査値が一致しない'],[2,'未対応の機能'],[4,'未対応の種類のデータ'],[8,'種類が不正なデータ'],[16,'参照先が不正'],[32,'拡張データの不備'],[64,'値が範囲外']].filter(([b])=>c&b).map(x=>x[1]);
      B.warn(c & ~32 ? 'warn' : 'info', `DWGの変換で警告がありました（${bits.join('、')}。コード ${c}）。${c & ~32 ? '図形の一部が欠けている可能性があります。元の図面と見比べて確認してください' : '図形の形には影響しない付属データです'}`); }
  }
  const D = await B.finalize(ctl);
  D.info = info; D.space = space; D.ms = Math.round((parseMs||0) + performance.now()-t0);
  D.name = info.name; D.fmt = info.fmt;
  // 単位
  const prevUnit = keepUnit && DOC ? DOC.unit : null, prevJw = keepUnit && DOC ? DOC.jw : null;
  if(info.fmt==='JWW'){
    const groups = info.groups.map((G,g)=>({g, name:G.name, sc: G.sc>=1e-6&&G.sc<=1e9?G.sc:1, bad: !(G.sc>=1e-6&&G.sc<=1e9), n: ctx.gcount[g]})).filter(x=>x.n>0);
    let def = 0; for(const x of groups) if(x.n > (groups.find(y=>y.g===def)||{n:-1}).n) def = x.g;
    D.jw = prevJw || {groups, def, mode:'auto'};
    D.unit = {state:'header', f:0.001, name:'mm（図寸）'};
  } else {
    const iu = info.insunits;
    if(prevUnit) D.unit = prevUnit;
    else if(iu && INSUNITS[iu]) D.unit = {state:'header', f:INSUNITS[iu][0], name:INSUNITS[iu][1]};
    else { const ext2 = Math.max(D.bb[2]-D.bb[0], D.bb[3]-D.bb[1]); const g = ext2 > 20000 ? [0.001,'mm'] : [1,'m'];
      D.unit = {state:'guess', f:g[0], name:g[1], guess:g[1], ext:ext2}; }
  }
  // 診断のまとめ
  if(D.outlier) D.diag.push({lv:'info', msg:'主要部から大きく離れた図形があります（「全体 ▾ → 全図形を表示」で確認できます）'});
  if(info.encForced) D.diag.push({lv:'info', msg:'文字コードを手動指定しています：'+info.enc});
  // レイヤー表示状態の復元（ファイル内容のハッシュで識別）
  D.stateKey = 'cadv:ly:'+(info.hash || (info.name+':'+info.size));
  const saved = store.get(D.stateKey);
  if(saved && Array.isArray(saved.hidden)){
    const hid = new Set(saved.hidden); let changed = 0;
    for(const L of D.layers){ const v = !hid.has(L.name); if(v !== L.vis){ L.vis = v; changed++; } }
    if(changed) D.diag.push({lv:'info', msg:'前回のレイヤー表示状態を復元しました（「初期状態」で元に戻せます）'});
  }
  if(ctl && ctl.cancel) throw new Cancelled();
  // ここから先は失敗しない処理だけ：表示中の図面をまとめて切り替える
  if(ctl && ctl.cancel) throw new Cancelled();
  LOAD.failed = null;
  if(pend){ LOAD.last = pend.last; LOAD.info = pend.info; LOAD.ctx = ctx; }
  if(!ctx.hasPaper) LOAD.ctx = {hasModel:ctx.hasModel, hasPaper:false, spaces:ctx.spaces, gcount:ctx.gcount, build:null}; // 解析データを解放
  DOC = D; SOLO = null; if(!keepUnit) MEAS.refOK = false;
  updatePathVis();
  MEAS.results = MEAS.results.filter(()=>keepUnit); MEAS.pts = []; MEAS.pick = null; setMode(null);
  SEARCH.hl = null; $('txtSearch').value=''; renderSearch();
  const ss = $('sSpace'); ss.innerHTML = (LOAD.ctx.spaces||[]).map(x=>`<option value="${escapeHtml(x.key)}">${escapeHtml(x.name)}</option>`).join('');
  ss.style.display = (LOAD.ctx.spaces||[]).length > 1 ? '' : 'none'; ss.value = space;
  updateUnitUI(); buildLayerPanel(); renderSets(); renderDiag(); renderInfo(); renderMeasPanel(); fitView('main');
  $('drop').style.display = 'none'; $('tip').style.display='none';
  $('stFile').innerHTML = '<b>'+escapeHtml(info.name)+'</b>　'+info.fmt;
  document.title = info.name + ' - CADビューア v'+APP_VER;
  showTipOnce();
  if(D.unit.state==='guess') setTimeout(()=>openUnitDialog('load'), 50);
}

