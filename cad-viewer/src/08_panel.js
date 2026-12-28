/* =====================================================================
   パネル：レイヤー・検索・診断・情報
   ===================================================================== */
function updateHidden(){ const a=[], n=DOC.layers.filter(L=>layerListed(L) && !L.vis && L.bb[2]>=L.bb[0]).length; if(SOLO) a.push('レイヤー「'+SOLO.label+'」だけを表示中（隠れている図形 '+fmtNum(DOC.hidN,0)+'件）'); else if(n || DOC.hidN) a.push('非表示レイヤー '+n+'（隠れている図形 '+fmtNum(DOC.hidN,0)+'件）'); if(DOC.outlier) a.push('離れた位置の図形 '+DOC.outCnt+'件（⤢全体▾→全図形）'); $('stHid').textContent = a.length ? '⚠ '+a.join('　') : ''; }
let SOLO = null;   // 単独表示中のレイヤー（通常の表示状態とは別に管理）
function updatePathVis(){ if(!DOC) return;
  for(const P of DOC.paths){ if(SOLO){ P.vis = P.ls.includes(SOLO); continue; } let v=true; for(const l of P.ls) if(!l.vis){ v=false; break; } P.vis = v; }
  // 図形の数を、実際の表示・非表示で集計（ブロックの挿入元が非表示の場合を含む）
  if(!DOC.pathN){ DOC.pathN = new Int32Array(DOC.paths.length); for(const E of DOC.ents) DOC.pathN[E.P.idx]++; }
  DOC.hidN = 0; for(const L of DOC.layers){ L.nAll = L.nVis = 0; } for(const P of DOC.paths){ const n = DOC.pathN[P.idx]; P.leaf.nAll += n; if(P.vis) P.leaf.nVis += n; else DOC.hidN += n; }
  updateHidden(); }
const layerListed = L => !DOC.jw || L.count > 0 || L.bb[2] >= L.bb[0];
/* 見えなくなった図形の情報は閉じ、計測中の点があれば知らせる */
function checkHidden(){
  if(!DOC) return; if(MEAS.pick!=null && DOC.ents[MEAS.pick] && !DOC.ents[MEAS.pick].P.vis){ MEAS.pick = null; $('einfo').style.display = 'none'; }
  if(MEAS.pts.concat(MEAS.perpA||[]).some(ptHiddenNow)) flashTip('計測中の点を取った図形が非表示になりました。確定すると「要確認」になります', 6000);
}
function setSolo(L){ SOLO = L; updatePathVis(); checkHidden(); buildLayerPanel(); redraw(); renderSearch();
  if(L) flashTip('「'+L.label+'」だけを表示しています（ブロック内の図形を含む）。「単独表示を解除」で元の表示に戻ります'); }
function layersChanged(){ updatePathVis(); checkHidden(); if(DOC) store.set(DOC.stateKey, {hidden: DOC.layers.filter(L=>!L.vis).map(L=>L.name)}); redraw(); renderSearch(); }
function buildLayerPanel(){
  const box = $('layers'), flt = $('layerFilter').value.trim().normalize('NFKC').toLowerCase();
  $('fltNote').style.display = flt ? 'block' : 'none';
  box.innerHTML = '';
  if(!DOC){ $('lyCount').textContent=''; return; }
  let list = DOC.layers.filter(layerListed);
  list.sort((a,b)=> DOC.jw ? (a.name<b.name?-1:1) : natCmp(a.name,b.name));
  const nVis = list.filter(L=>L.vis).length;
  updateLyCount();
  const sb = $('soloBar'); sb.style.display = SOLO ? 'flex' : 'none'; if(SOLO) $('soloName').textContent = SOLO.label;
  if(flt) list = list.filter(L => L.label.normalize('NFKC').toLowerCase().includes(flt));
  const frag = document.createDocumentFragment();
  let lastG = null;
  for(const L of list){
    if(L.group && L.group !== lastG){ lastG = L.group; const g=document.createElement('div'); g.className='grp'; g.textContent='グループ '+L.group; frag.appendChild(g); }
    const d = document.createElement('div'); d.className = 'ly'+((SOLO ? SOLO===L : L.vis)?'':' off');
    const hasGeo = L.bb[2]>=L.bb[0], byIns = !SOLO && L.vis && L.nAll>0 && L.nVis===0;
    d.innerHTML = '<input type="checkbox"'+(L.vis?' checked':'')+'><span class="sw" style="background:'+L.color+'"></span><span class="nm" title="'+escapeHtml(L.label)+'（ダブルクリックでこれだけ表示）">'+escapeHtml(L.label)+(byIns?' <span style="color:var(--warn)" title="このレイヤーの図形は、ブロックを挿入したレイヤーが非表示のため見えていません">（挿入元が非表示）</span>':'')+'</span><span class="ct" title="図形の数（ブロックの中の図形を含む）">'+L.nAll+'</span><button class="zm" title="このレイヤーの範囲へ拡大"'+(hasGeo?'':' disabled')+'>⤢</button><button class="zm so" title="このレイヤーだけ表示（もう一度押すと解除）">◎</button>'; d._L = L;
    if(DOC.jw) d.querySelector('.sw').style.display='none';
    frag.appendChild(d);
  }
  box.appendChild(frag);
}
let lyPrev = null;
$('layers').addEventListener('click', ev => {
  const d = ev.target.closest('.ly'); if(!d || !DOC) return; const L = d._L;
  if(ev.target.classList.contains('so')){ setSolo(SOLO===L ? null : L); return; }
  if(ev.target.classList.contains('zm')){ if(L.bb[2]>=L.bb[0]) zoomTo(L.bb, 0.08); return; }
  if(ev.detail === 2 && lyPrev && lyPrev.L === L){ L.vis = lyPrev.vis; const was = lyPrev.solo; lyPrev = null; layersChanged(); setSolo(was===L ? null : L); return; }   // 1回目のクリックの切替は取り消す
  if(ev.detail > 1) return;
  lyPrev = {L, vis:L.vis, solo:SOLO};
  if(SOLO) SOLO = null; else L.vis = !L.vis;
  layersChanged(); buildLayerPanel();
});
/* 表示の組合せ（名前を付けて保存） */
const setKey = () => 'cadv:sets:'+(DOC.info.hash||DOC.name);
function renderSets(){ $('lyKeep').textContent = store.nosave ? 'この端末には残さない設定です。画面を閉じると消えます。' : 'このブラウザに保存されます。共用PCでは「？ 使い方」の下の「履歴を残さない」を使ってください。'; const o = DOC ? store.get(setKey())||{} : {}; $('lySet').innerHTML = '<option value="">表示の組合せ…</option>'+Object.keys(o).map(n=>`<option>${escapeHtml(n)}</option>`).join(''); $('lyDel').disabled = true; if(Object.keys(o).length) $('lyMore').open = true; }
$('lySave').onclick = () => { if(!DOC) return; const n = $('lyName').value.trim(); if(!n){ $('lyName').focus(); flashTip('組合せの名前を入力してください（例：道路と境界だけ）'); return; }
  const o = store.get(setKey())||{}; o[n] = {hidden: DOC.layers.filter(L=>!L.vis).map(L=>L.name), solo: SOLO ? SOLO.name : null}; store.set(setKey(), o); renderSets(); $('lySet').value = n; $('lyDel').disabled = false; $('lyName').value=''; flashTip('いまの表示を「'+n+'」として保存しました'); };
$('lySet').onchange = () => { const n = $('lySet').value; $('lyDel').disabled = !n; if(!n) return; const v = (store.get(setKey())||{})[n]||[], h = new Set(Array.isArray(v) ? v : v.hidden||[]); for(const L of DOC.layers) L.vis = !h.has(L.name);
  SOLO = (!Array.isArray(v) && v.solo!=null && DOC.layers.find(L=>L.name===v.solo)) || null;   // 単独表示の状態も戻す
  layersChanged(); buildLayerPanel(); };
$('lyDel').onclick = () => { const n = $('lySet').value; if(!n) return; const o = store.get(setKey())||{}; delete o[n]; store.set(setKey(), o); renderSets(); };
function updateLyCount(){ if(!DOC) return; const list = DOC.layers.filter(layerListed); $('lyCount').textContent = SOLO ? '単独表示中 1 / '+list.length : list.filter(L=>L.vis).length+' / '+list.length+' 表示'; }
function setAllLayers(fn){
  if(!DOC) return; SOLO = null;
  const flt = $('layerFilter').value.trim().normalize('NFKC').toLowerCase();
  for(const L of DOC.layers){ if(!flt || L.label.normalize('NFKC').toLowerCase().includes(flt)) L.vis = fn(L); }
  layersChanged(); buildLayerPanel();
  if(flt) flashTip('名前で絞り込んでいるレイヤーだけに適用しました（ほかのレイヤーはそのままです）', 4000);
}
function renderDiag(){
  if(!DOC) return;
  const items = DOC.diag, st = DOC.status;
  const icon = {err:'⛔', warn:'⚠', simp:'◐', info:'ℹ'};
  let h = '';
  if(!items.length) h = '<div class="dg info"><span class="ic">✔</span><span>読み込んだデータに異常や未対応の要素は見つかりませんでした。元のCADとの完全な一致を保証するものではありません</span></div>';
  const ord = {err:0,warn:1,simp:2,info:3};
  for(const it of items.slice().sort((a,b)=>ord[a.lv]-ord[b.lv])) h += `<div class="dg ${it.lv}"><span class="ic">${icon[it.lv]}</span><span>${escapeHtml(it.msg)}</span></div>`;
  if(st==='err') h += `<label style="display:flex;gap:6px;align-items:center;margin-top:6px;color:var(--warn)"><input type="checkbox" id="cRef" ${MEAS.refOK?'checked':''}> 読込異常を承知のうえで、参考値として計測する</label>`;
  if(DOC.fmt!=='JWW'){
    h += `<div style="margin-top:6px" class="small">文字化けする場合の文字コード：<select id="selEnc"><option value="">自動（${escapeHtml(DOC.info.enc||'')}）</option><option value="shift_jis">Shift_JIS</option><option value="utf-8">UTF-8</option></select></div>`;
  }
  $('diagPanel').innerHTML = h;
  const cr = $('cRef'); if(cr) cr.onchange = () => { MEAS.refOK = cr.checked; if(MEAS.pick!=null) showEntityInfo(MEAS.pick); };
  const se = $('selEnc'); if(se){ if(DOC.info.encForced) se.value = DOC.info.enc; se.onchange = () => reloadWithEnc(se.value); }
  const nE = items.filter(x=>x.lv==='err').length, nW = items.filter(x=>x.lv==='warn').length;
  const nS = items.filter(x=>x.lv==='simp').length;
  $('diagSum').textContent = nE ? '異常 '+nE : nW ? '注意 '+nW : nS ? '簡略 '+nS : '';
  if(st==='err') setBadge('err','読込異常'); else if(st==='partial') setBadge('warn','注意あり'); else if(st==='simple') setBadge('simp','簡略表示あり'); else setBadge('ok','正常');
  if(st!=='ok') openSec('secDiag');
}
async function reloadWithEnc(enc){
  if(!LOAD.last) return;
  try { await loadBuffer(LOAD.last.buf, LOAD.last.name, LOAD.last.ext, {enc: enc||null}); } catch(e){ if(!(e instanceof Cancelled)) showError(e.message); }
}
function setBadge(cls, text){ const b=$('stBadge'); b.className='badge '+cls; b.textContent=text; b.title = cls==='ok' ? '読み込んだデータに異常や未対応の要素が見つからなかった、という意味です。元のCADと完全に同じ表示・数値であることは保証しません' : '左の「読込診断」で内容を確認してください'; }
function renderInfo(){
  if(!DOC) return;
  const D = DOC, i = D.info, rows = [];
  const w = D.bb[2]-D.bb[0], h = D.bb[3]-D.bb[1], f = coordFactor();
  rows.push(['ファイル', i.name+'（'+fmtNum(i.size/1024,0)+' KB）']);
  rows.push(['形式', i.fmt + (i.acadver?' ('+i.acadver+')':'') + (i.jwwVer?' (ver '+i.jwwVer+')':'') + (i.dwgVer?' ['+i.dwgVer+']':'')]);
  if(i.enc) rows.push(['文字コード', i.enc]);
  rows.push(['空間', ((LOAD.ctx&&LOAD.ctx.spaces)||[]).find(x=>x.key===D.space)?.name || 'モデル空間']);
  if(i.binary) rows.push(['DXF形式', 'バイナリDXF']);
  rows.push(['図形数', fmtNum(D.ents.length,0)+'（文字 '+fmtNum(D.texts.length,0)+'、点 '+fmtNum(D.points.length,0)+'）']);
  const scs = D.jw && D.jw.mode==='auto' ? [...new Set(D.layers.filter(L=>L.bb[2]>=L.bb[0]).map(L=>jwGroupScale(L.gi)))].sort((a,b)=>a-b) : [];
  if(scs.length>1) rows.push(['範囲', '図面上で '+fmtNum(w,1)+' mm × '+fmtNum(h,1)+' mm（縮尺が '+scs.map(x=>'1/'+fmtScale(x)).join('・')+' と混在しているため、実寸は示しません）']);
  else rows.push(['範囲', fmtNum(w*f,2)+' m × '+fmtNum(h*f,2)+' m'+(D.unit.state==='guess'?'（単位未確認）':'')]);
  if(i.blocks) rows.push(['ブロック定義', i.blocks]);
  const ty = Object.entries(D.types).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).map(e=>e[0]+':'+e[1]).join(', ');
  if(ty) rows.push(['内訳', ty]);
  if(i.memo) rows.push(['メモ', i.memo]);
  rows.push(['読込時間', D.ms+' ms']);
  $('infoPanel').innerHTML = rows.map(r=>'<div><span style="color:#cfd6de">'+r[0]+'</span>：'+escapeHtml(r[1])+'</div>').join('');
}
function openSec(id){ const s=$(id); if(s.classList.contains('closed')){ s.classList.remove('closed'); s.querySelector('.tw').textContent='▾'; } }
document.querySelectorAll('#side .sec > h3').forEach(h=>h.addEventListener('click', ev=>{
  if(ev.target.tagName==='BUTTON'||ev.target.tagName==='SELECT') return;
  const s=h.parentNode; s.classList.toggle('closed'); h.querySelector('.tw').textContent = s.classList.contains('closed')?'▸':'▾'; }));

/* ---- 文字検索 ---- */
const SEARCH = {hl:null, res:[]};
/* 文字が実際に見えているか（レイヤー・切り抜き・ワイプアウト） */
function textState(t){ if(!t.P.vis) return '非表示'; const E = DOC.ents[t.e], x = t.x-Math.sin(t.rot)*t.h*0.4+Math.cos(t.rot)*t.h*0.2, y = t.y+Math.cos(t.rot)*t.h*0.4+Math.sin(t.rot)*t.h*0.2; if(!covered(E, x, y)) return ''; return E.clip>=0 && outClip(E.clip, x, y) ? '枠の外' : '隠れています'; }
function renderSearch(){
  const q = $('txtSearch').value.trim().normalize('NFKC').toLowerCase(), box = $('searchRes');
  if(!DOC || !q){ box.innerHTML=''; $('srCount').textContent=''; SEARCH.res=[]; return; }
  const res = []; for(const t of DOC.texts){ if(t.norm.includes(q)) { res.push(t); if(res.length>=5000) break; } }
  SEARCH.res = res;
  $('srCount').textContent = (res.length>=5000 ? '5,000件以上' : fmtNum(res.length,0)+'件')+(res.length>1000 ? '（先頭の1,000件を表示。文字を足すと絞り込めます）' : '');
  box.innerHTML = res.slice(0,1000).map((t,i)=>{ const st = textState(t); return `<div class="sr${st?' off':''}" data-i="${i}"><span>${escapeHtml(t.lines.join(' ').slice(0,60))}</span><span class="l">${escapeHtml(t.P.leaf.label.slice(0,18))}${st?'（'+st+'）':''}</span></div>`; }).join('')
    || '<div class="small" style="padding:4px 6px">見つかりません</div>';
  box.querySelectorAll('.sr').forEach(d=>d.onclick=()=>{ const t=SEARCH.res[+d.dataset.i]; SEARCH.hl=t;
    const st = textState(t); if(st) flashTip(st==='非表示' ? 'この文字のレイヤーは非表示です（枠だけ表示しています）' : st==='枠の外' ? 'この文字は切り抜き枠の外にあるため、図面には表示されません（枠だけ表示しています）' : 'この文字はワイプアウトで隠れています（枠だけ表示しています）');
    const r = Math.max(t.r, t.h*6); zoomTo([t.x-r,t.y-r,t.x+r,t.y+r], 0.3); });
}
let srT=null; $('txtSearch').addEventListener('input', ()=>{ clearTimeout(srT); srT=setTimeout(renderSearch, 150); });

