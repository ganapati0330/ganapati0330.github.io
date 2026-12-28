/* =====================================================================
   DWG → DXF 変換（libredwg-web）
   ===================================================================== */
let _ldwg = null;
/* 既定では外部サイトに接続しない。HTMLの <meta name="cad-viewer-cdn" content="deny"> で、利用者が許可できないように固定できる */
const CDN_LOCK = ((document.querySelector('meta[name=cad-viewer-cdn]')||{}).content||'').trim().toLowerCase() === 'deny';
const SETTINGS = {offline: CDN_LOCK || store.get('cadv:cdn') !== 1};
const libUrls = () => SETTINGS.offline ? [LIBREDWG_URLS[0]] : LIBREDWG_URLS;
async function getLibreDwg(){
  if(_ldwg) return _ldwg;
  let lastErr;
  for(const url of libUrls()){
    try{
      const abs = new URL(url, location.href).href;
      const mod = await import(abs);
      const create = mod.default || mod.createModule;
      const base = abs.slice(0, abs.lastIndexOf('/')+1);
      _ldwg = await create({ locateFile: f => base + f, print:()=>{}, printErr:()=>{} });
      return _ldwg;
    }catch(e){ lastErr = e; }
  }
  throw new Error('DWG変換ライブラリを読み込めませんでした。' + (SETTINGS.offline ? '外部サイトには接続しない設定です。HTMLと同じ場所に lib フォルダ（配布ZIPに同梱）を置くか、「？ 使い方」の下の設定で外部サイトからの読込を許可してください。' : 'インターネット接続を確認するか、lib フォルダにライブラリを置いてください。') + '（'+(lastErr&&lastErr.message)+'）');
}
/* 別スレッド（Web Worker）で変換。画面が固まらず、中止もできる */
function dwgWorker(absUrl, buf, ctl){
  return new Promise((resolve, reject) => {
    const src = `import createModule from ${JSON.stringify(absUrl)};
      self.onmessage = async (ev) => {
        try {
          const base = ${JSON.stringify(absUrl)}.replace(/[^/]*$/, '');
          const m = await createModule({ locateFile: f => base + f, print(){}, printErr(){} });
          m.FS.writeFile('in.dwg', new Uint8Array(ev.data));
          const err = m.dwg_write_dxf('in.dwg', 'out.dxf');
          if(!m.FS.analyzePath('out.dxf', false).exists){ self.postMessage({ok:false, err}); return; }
          const d = m.FS.readFile('out.dxf');
          self.postMessage({ok:true, err, dxf:d}, [d.buffer]);
        } catch(e){ self.postMessage({ok:false, load:true, msg:String(e && e.message || e)}); }
      };`;
    let w; const bu = URL.createObjectURL(new Blob([src], {type:'text/javascript'}));
    try { w = new Worker(bu, {type:'module'}); } catch(e){ URL.revokeObjectURL(bu); reject(e); return; }
    const timer = setInterval(()=>{ if(ctl && ctl.cancel){ done(); reject(new Cancelled()); } }, 150);
    const done = () => { clearInterval(timer); w.terminate(); URL.revokeObjectURL(bu); };
    w.onmessage = ev => { done(); const d = ev.data;
      if(d.ok) resolve({dxf:d.dxf, err:d.err});
      else if(d.load) reject(new Error(d.msg));
      else reject(Object.assign(new Error('DWGの変換に失敗しました（エラーコード '+d.err+'）。ファイルが壊れているか、未対応の版の可能性があります'), {conv:true})); };
    w.onerror = ev => { done(); ev.preventDefault && ev.preventDefault(); reject(new Error(ev.message || 'Workerを起動できません')); };
    w.postMessage(buf.slice(0));
  });
}
async function dwgToDxf(buf, ctl){
  for(const url of libUrls()){
    const abs = new URL(url, location.href).href;
    try { return await dwgWorker(abs, buf, ctl); }
    catch(e){ if(e instanceof Cancelled || e.conv) throw e; }
  }
  // 別スレッドが使えない環境：小さなファイルだけ、画面を止めて変換する（途中で中止できないため）
  if(buf.byteLength > 5e6) throw new Error('この環境では別スレッドでの変換ができないため、5MBを超えるDWGは変換できません（変換中に画面が固まるのを防ぐためです）。公開ページ、または配布ZIPの起動用ファイルから開き直してください');
  $('busyMsg').textContent = 'DWGを変換中…（この環境では途中で中止できません）'; await nextFrame();
  const m = await getLibreDwg();
  const fin = 'in.dwg', fout = 'out.dxf';
  try{
    m.FS.writeFile(fin, new Uint8Array(buf));
    const err = m.dwg_write_dxf(fin, fout);
    if(!m.FS.analyzePath(fout,false).exists) throw new Error('DWGの変換に失敗しました（エラーコード '+err+'）');
    return {dxf: m.FS.readFile(fout), err};
  } finally {
    try{ if(m.FS.analyzePath(fin,false).exists) m.FS.unlink(fin); }catch(e){}
    try{ if(m.FS.analyzePath(fout,false).exists) m.FS.unlink(fout); }catch(e){}
  }
}

