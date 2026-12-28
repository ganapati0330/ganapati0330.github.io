/* =====================================================================
   DXF パーサ
   ===================================================================== */
const CP_MAP = {ANSI_932:'shift_jis', ANSI_936:'gbk', ANSI_949:'euc-kr', ANSI_950:'big5', ANSI_1252:'windows-1252',
  ANSI_1250:'windows-1250', ANSI_1251:'windows-1251', ANSI_874:'windows-874', DOS932:'shift_jis'};
const SJIS = new TextDecoder('shift_jis');
const INSUNITS = {1:[0.0254,'inch'],2:[0.3048,'ft'],3:[1609.344,'mile'],4:[0.001,'mm'],5:[0.01,'cm'],6:[1,'m'],7:[1000,'km'],
  8:[2.54e-8,'µinch'],9:[2.54e-5,'mil'],10:[0.9144,'yd'],11:[1e-10,'Å'],12:[1e-9,'nm'],13:[1e-6,'µm'],14:[0.1,'dm'],15:[10,'dam'],
  16:[100,'hm'],17:[1e9,'Gm'],18:[1.495978707e11,'AU'],19:[9.4607304725808e15,'光年'],20:[3.0856775814913673e16,'pc'],21:[1200/3937,'US測量ft']};

/* 大きなファイルでも止まらないよう 4MB ずつ変換 */
async function decodeChunks(u8, enc, ctl, fatal){
  const dec = new TextDecoder(enc, {fatal:!!fatal}), S = 4194304, out = [];
  for(let p=0; p<u8.length; p+=S){ out.push(dec.decode(u8.subarray(p, p+S), {stream: p+S < u8.length})); if(ctl.due()) await ctl.step(0.02+0.08*p/u8.length, '文字を変換中…'); }
  return out.join('');
}
async function decodeDXFBytes(u8, force, ctl){
  const sig = new TextDecoder('latin1').decode(u8.subarray(0,22));
  const head = new TextDecoder('latin1').decode(u8.subarray(0, Math.min(u8.length, 300000)));
  const ver = (/\$ACADVER\s*\r?\n\s*1\s*\r?\n\s*(AC\d+)/.exec(head)||[])[1] || '';
  const cp = ((/\$DWGCODEPAGE\s*\r?\n\s*3\s*\r?\n\s*(\S+)/.exec(head)||[])[1] || '').toUpperCase();
  let enc = force || null;
  if(!enc){
    if(u8[0]===0xEF && u8[1]===0xBB && u8[2]===0xBF) enc = 'utf-8';
    else if(ver >= 'AC1021') enc = 'utf-8';
    else if(CP_MAP[cp]) enc = CP_MAP[cp];
  }
  let text;
  if(!enc){ try { text = await decodeChunks(u8, 'utf-8', ctl, true); enc='utf-8'; } catch(e){ if(e instanceof Cancelled) throw e; enc='shift_jis'; } }
  if(text == null) text = await decodeChunks(u8, enc, ctl);
  return {text, ver, cp, enc};
}
/* テキストDXF → グループコード／値の配列 */
async function tokenizeText(text, ctl){
  if(text.indexOf('\n') < 0 && text.indexOf('\r') >= 0) text = text.replace(/\r/g, '\n');
  let end = text.length; while(end > 0 && text.charCodeAt(end-1) <= 32) end--;     // 末尾の空行を除く
  // 行を先に配列へ分けず、1行ずつ読み進める（大きな図面でメモリと停止時間を抑える）
  const C = [], V = []; let pos = 0, ln = 0, badCode = 0, firstBad = -1, odd = false;
  const next = () => { let e = text.indexOf('\n', pos); if(e < 0 || e > end) e = end; let z = e; if(z > pos && text.charCodeAt(z-1) === 13) z--; const r = text.slice(pos, z); pos = e+1; ln++; return r; };
  while(pos < end){
    const cs = next().trim(), c = cs==='' ? NaN : Number(cs);
    if(pos >= end){ odd = true; break; }
    if(!Number.isInteger(c)){ badCode++; if(firstBad<0) firstBad = ln; C.push(-9999); } else C.push(c);
    V.push(next());
    if((V.length & 8191) === 0 && ctl.due()) await ctl.step(0.1 + 0.3*pos/end, '図面を解析中…');
  }
  const N = V.length;
  return {C:Int32Array.from(C), V, N, badCode, firstBad, odd};
}
/* バイナリDXF → グループコード／値の配列 */
function binType(c){
  if(c>=0&&c<=9) return 's'; if(c>=10&&c<=59) return 'd'; if(c>=60&&c<=79) return 'h'; if(c>=90&&c<=99) return 'i';
  if(c===100||c===102||c===105) return 's'; if(c>=110&&c<=149) return 'd'; if(c>=160&&c<=169) return 'l'; if(c>=170&&c<=179) return 'h';
  if(c>=210&&c<=239) return 'd'; if(c>=270&&c<=289) return 'h'; if(c>=290&&c<=299) return 'b'; if(c>=300&&c<=309) return 's'; if(c>=310&&c<=319) return 'x';
  if(c>=320&&c<=369) return 's'; if(c>=370&&c<=389) return 'h'; if(c>=390&&c<=399) return 's'; if(c>=400&&c<=409) return 'h'; if(c>=410&&c<=419) return 's';
  if(c>=420&&c<=429) return 'i'; if(c>=430&&c<=439) return 's'; if(c>=440&&c<=459) return 'i'; if(c>=460&&c<=469) return 'd'; if(c>=470&&c<=481) return 's';
  if(c===999) return 's'; if(c===1004) return 'x'; if(c>=1000&&c<=1009) return 's'; if(c>=1010&&c<=1059) return 'd'; if(c>=1060&&c<=1070) return 'h'; if(c===1071) return 'i';
  return 's';
}
async function tokenizeBinary(u8, force, ctl){
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let p = 22; const two = u8[p]===0 && u8[p+1]===0;
  const C = [], raw = [];
  let trunc = false;
  try {
    while(p < u8.length){
      let code;
      if(two){ code = dv.getInt16(p,true); p+=2; } else { code = u8[p++]; if(code===255){ code = dv.getInt16(p,true); p+=2; } }
      let v; const t = binType(code);
      if(t==='s'){ let e=p; while(e<u8.length && u8[e]!==0) e++; if(e>=u8.length) { trunc = true; break; } v = u8.subarray(p,e); p=e+1; }
      else if(t==='d'){ v = dv.getFloat64(p,true); p+=8; }
      else if(t==='h'){ v = dv.getInt16(p,true); p+=2; }
      else if(t==='i'){ v = dv.getInt32(p,true); p+=4; }
      else if(t==='l'){ v = Number(dv.getBigInt64(p,true)); p+=8; }
      else if(t==='b'){ v = u8[p]; p+=1; }
      else { const n = u8[p]; if(p+1+n > u8.length){ trunc = true; break; } p += 1+n; v = ''; }      // 長さ付きのバイナリデータ（読み飛ばす）
      C.push(code); raw.push(v);
      if(code===0 && v.length===3 && v[0]===69 && v[1]===79 && v[2]===70) break; // EOF
      if((C.length & 65535)===0 && ctl) await ctl.step(0.1+0.3*p/u8.length, '図面を解析中…');
    }
  } catch(e){ if(e instanceof Cancelled) throw e; trunc = true; }
  const L1 = new TextDecoder('latin1');
  let ver='', cp='';
  for(let i=0;i<Math.min(C.length,4000);i++){ if(C[i]===9){ const nm=L1.decode(raw[i]); if(nm==='$ACADVER') ver=L1.decode(raw[i+1]||new Uint8Array()); if(nm==='$DWGCODEPAGE') cp=L1.decode(raw[i+1]||new Uint8Array()).toUpperCase(); } }
  let enc = force || (ver >= 'AC1021' ? 'utf-8' : (CP_MAP[cp] || 'shift_jis'));
  const dec = new TextDecoder(enc);
  const V = raw.map(v => typeof v === 'number' ? String(v) : v === '' ? '' : dec.decode(v));
  return {tok:{C:Int32Array.from(C), V, N:C.length, badCode:0, firstBad:-1, odd:false, trunc}, enc, ver};
}
async function dxfTokens(u8, force, ctl){
  const sig = new TextDecoder('latin1').decode(u8.subarray(0,22));
  if(sig.startsWith('AutoCAD Binary DXF')){ const r = await tokenizeBinary(u8, force, ctl); r.binary = true; r.bad = 0; const V = (r.tok||r).V||[]; for(let i=0;i<V.length;i++){ if(typeof V[i]==='string' && V[i].includes('\uFFFD')) r.bad++; if((i&65535)===65535 && ctl.due()) await ctl.step(0.4, '図面を解析中…'); } return r; }
  const d = await decodeDXFBytes(u8, force, ctl);
  let bad = 0; for(let i=d.text.indexOf('\uFFFD'); i>=0 && bad<100000; i=d.text.indexOf('\uFFFD', i+1)) bad++;     // 読み取れなかった文字
  const tok = await tokenizeText(d.text, ctl);
  return {tok, enc:d.enc, ver:d.ver, bad};
}
function decodeDxfText(s){
  if(s.indexOf('\\')<0 && s.indexOf('%%')<0) return s;
  s = s.replace(/\\U\+([0-9A-Fa-f]{4})/g, (m,h)=>String.fromCodePoint(parseInt(h,16)));
  s = s.replace(/\\M\+([1-5])([0-9A-Fa-f]{4})/g, (m,c,h)=>{
    const v=parseInt(h,16), b=new Uint8Array([v>>8, v&255]);
    try { return new TextDecoder(['','shift_jis','big5','euc-kr','euc-kr','gbk'][+c]).decode(b); } catch(e){ return '?'; }
  });
  s = s.replace(/%%([cCdDpP]|\d{3}|[uUoOkK%])/g, (m,c)=>{
    const l=c.toLowerCase();
    if(l==='c') return 'Ø'; if(l==='d') return '°'; if(l==='p') return '±'; if(l==='%') return '%';
    if(/^\d{3}$/.test(c)) return String.fromCharCode(+c);
    return '';
  });
  return s;
}
function stripMText(s){
  s = decodeDxfText(s);
  let out = '';
  for(let i=0;i<s.length;i++){
    const ch = s[i];
    if(ch === '\\' && i+1 < s.length){
      const n = s[i+1];
      if(n==='P'||n==='n'){ out+='\n'; i++; continue; }
      if(n==='~'){ out+=' '; i++; continue; }
      if(n==='\\'||n==='{'||n==='}'){ out+=n; i++; continue; }
      if('LlOoKkNX'.includes(n)){ i++; continue; }
      if(n==='S'){ const e = s.indexOf(';', i); if(e<0){ i++; continue; } out += s.slice(i+2,e).replace(/[\^#]/,'/').replace(/\^/g,''); i = e; continue; }
      if('fFHhCcTtQqWwAap'.includes(n)){ const e = s.indexOf(';', i); i = e<0 ? i+1 : e; continue; }
      i++; continue;
    }
    if(ch==='{'||ch==='}') continue;
    out += ch;
  }
  return out;
}

/* DXFを解析し、空間ごとに図形を展開できるコンテキストを返す */
async function parseDXF(tok, info, ctl){
  const {C, V, N} = tok;
  let badNum = 0;
  const NUMRE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
  const num = i => { const s2 = (V[i]||'').trim(); if(NUMRE.test(s2)){ const v = Number(s2); if(Number.isFinite(v)) return v; } if(s2!=='') badNum++; return NaN; };
  const str = i => (V[i]||'').trim();
  const hdr = {}, layers = new CIMap(), ltypes = new Map(), blocks = new CIMap(), styles = new Map(), brec = new Map();
  const model = [], paper = [], pdiag = [], layoutObjs = [], sortTabs = [], dicts = new Map(), filters = new Map(), layH = new Map();
  // 構造の検証
  let nSection = 0; for(let i=0;i<N;i++) if(C[i]===0 && str(i)==='SECTION'){ nSection++; break; }
  if(!nSection) throw new Error('DXFファイルとして読めません（SECTION が見つかりません）。ファイルの形式を確認してください。');
  if(tok.badCode) pdiag.push(['err', `グループコードとして読めない行が ${tok.badCode}行あります（最初は ${tok.firstBad} 行目付近）。ファイルが壊れている可能性があります`]);
  let hasEOF = false; for(let i=N-1;i>=Math.max(0,N-5);i--) if(C[i]===0 && str(i)==='EOF'){ hasEOF = true; break; }
  if(!hasEOF || tok.odd || tok.trunc) pdiag.push(['err', 'ファイルの終わり（EOF）が見つかりません。途中で切れている可能性があり、図形の一部が欠けているおそれがあります']);
  function readRec(i){ const t = str(i); let j=i+1; while(j<N && C[j]!==0) j++; return {t, s:i+1, e:j}; }
  async function readList(i, stopAt){
    const out = [];
    while(i<N){
      if((out.length & 1023)===0 && ctl.due()) await ctl.step(0.4+0.05*i/N, '図形を読み取り中…');
      if(C[i]!==0){ i++; continue; }
      const t = str(i);
      if(stopAt.includes(t)) return {list:out, i, ended:true};
      const r = readRec(i); i = r.e;
      if(t==='POLYLINE'){
        r.verts = [];
        while(i<N){ const v = readRec(i); i = v.e; if(v.t==='VERTEX') r.verts.push(v); else if(v.t==='SEQEND'){ r.seq = true; break; } else { i = v.s-1; break; } }
      } else if(t==='INSERT'){
        let has66 = false; for(let k=r.s;k<r.e;k++) if(C[k]===66 && num(k)===1) has66=true;
        if(has66){ r.attribs=[]; while(i<N){ const a=readRec(i); i=a.e; if(a.t==='ATTRIB') r.attribs.push(a); else if(a.t==='SEQEND') break; else { i=a.s-1; break; } } }
      }
      out.push(r);
    }
    return {list:out, i, ended:false};
  }
  const handleOf = r => { for(let k=r.s;k<r.e;k++) if(C[k]===5) return str(k).toUpperCase(); return ''; };
  const xdictOf = r => { for(let k=r.s;k<r.e-1;k++) if(C[k]===102 && str(k)==='{ACAD_XDICTIONARY' && C[k+1]===360) return str(k+1).toUpperCase(); return ''; };
  const alphaOf = v => { const m = (v>>>24)&255; return m===2 ? Math.max(0.1, (v&255)/255) : m===1 ? 'B' : null; };      // null：レイヤーに従う、'B'：ブロックに従う
  function common(r){
    if(r.p) return r.p;
    const p = {al:null, L:'0', col:null, tc:null, lt:null, lts:1, ps:0, ex:null, inv:0, lw:null};
    let ex=null;
    for(let k=r.s;k<r.e;k++){
      switch(C[k]){
        case 8: p.L = str(k); break;
        case 62: p.col = num(k)|0; break;
        case 420: p.tc = num(k)|0; break;
        case 6: p.lt = str(k); break;
        case 440: { const v = num(k)|0; p.al = alphaOf(v); break; }     // 透明度（薄くなりすぎて見落とさないよう、10%までに制限）
        case 48: p.lts = num(k)||1; break;
        case 67: p.ps = num(k)|0; break;
        case 60: p.inv = num(k)|0; break;
        case 370: p.lw = num(k)|0; break;
        case 210: ex = ex||[0,0,1]; ex[0]=num(k); break;
        case 220: ex = ex||[0,0,1]; ex[1]=num(k); break;
        case 230: ex = ex||[0,0,1]; ex[2]=num(k); break;
      }
    }
    if(ex && !(Math.abs(ex[0])<1e-12 && Math.abs(ex[1])<1e-12 && ex[2]>0)) p.ex = ex;
    return r.p = p;
  }
  function fields(r){ if(r.f) return r.f; const f = {}; for(let k=r.e-1;k>=r.s;k--) f[C[k]] = k; return r.f = f; }
  const gv = (r,code,def) => { const f=fields(r); return f[code]!==undefined ? num(f[code]) : def; };
  const gs = (r,code,def) => { const f=fields(r); return f[code]!==undefined ? V[f[code]] : def; };

  let i = 0;
  while(i < N){
    if(C[i]===0 && str(i)==='SECTION' && C[i+1]===2){
      const name = str(i+1); i += 2;
      if(name==='HEADER'){
        let cur=null;
        while(i<N && !(C[i]===0 && str(i)==='ENDSEC')){ if(C[i]===9){ cur = str(i); hdr[cur] = hdr[cur]||[]; } else if(cur) hdr[cur].push(V[i].trim()); i++; }
      } else if(name==='TABLES'){
        while(i<N && !(C[i]===0 && str(i)==='ENDSEC')){
          if(C[i]===0 && (str(i)==='STYLE' || str(i)==='BLOCK_RECORD')){
            const r = readRec(i); i = r.e;
            if(r.t==='STYLE'){
              let nm=null, fl=0, obl=0, font='', big='', fam='';
              for(let k=r.s;k<r.e;k++){ const c=C[k]; if(c===2) nm=str(k); else if(c===70) fl=num(k)|0; else if(c===50) obl=num(k)||0; else if(c===3) font=str(k); else if(c===4) big=str(k); else if(c===1000) fam=str(k); }
              if(nm!==null) styles.set(nm.toUpperCase(), {shx: /\.shx$/i.test(font.trim()) || !!big.trim() || (!!font.trim() && !/\./.test(font) && !fam), vert: !!(fl&4), obl: obl*Math.PI/180, serif: /min|明朝|serif|roman|times|ｍｉｎ|mincho/i.test(font+' '+big+' '+fam)});
            } else {
              let h=null, nm=null; for(let k=r.s;k<r.e;k++){ if(C[k]===5 && h===null) h=str(k).toUpperCase(); else if(C[k]===2 && nm===null) nm=str(k); }
              if(h && nm) brec.set(h, nm);
            }
          } else if(C[i]===0 && (str(i)==='LAYER' || str(i)==='LTYPE')){
            const r = readRec(i), t=r.t; i = r.e;
            if(t==='LAYER'){
              let nm=null, col=7, fl=0, lt='CONTINUOUS', tc=null, lw=-3, al=1, xa=false; const lh = handleOf(r);
              for(let k=r.s;k<r.e;k++){ const c=C[k];
                if(c===2) nm=str(k); else if(c===62) col=num(k)|0; else if(c===70) fl=num(k)|0; else if(c===6) lt=str(k); else if(c===420) tc=num(k)|0; else if(c===370) lw=num(k)|0; else if(c===1001) xa=str(k).toUpperCase()==='ACCMTRANSPARENCY'; else if(c===1071 && xa){ const a=alphaOf(num(k)|0); if(typeof a==='number') al=a; } }
              if(nm!==null){ layers.set(nm, {col, fl, lt, tc, lw, al}); if(lh) layH.set(lh, nm); }
            } else {
              let nm=null; const pat=[];
              for(let k=r.s;k<r.e;k++){ if(C[k]===2) nm=str(k); else if(C[k]===49) pat.push(num(k)); else if(C[k]===74 && (num(k)|0)) pat.cx = true; }
              if(nm!==null) ltypes.set(nm.toUpperCase(), pat);
            }
          } else i++;
        }
      } else if(name==='BLOCKS'){
        while(i<N && !(C[i]===0 && str(i)==='ENDSEC')){
          if(C[i]===0 && str(i)==='BLOCK'){
            const r = readRec(i); i = r.e;
            const nm = gs(r,2,'').trim(), bx=gv(r,10,0), by=gv(r,20,0), fl=gv(r,70,0)|0, xp = gs(r,1,'').trim();
            const res = await readList(i, ['ENDBLK','ENDSEC']); i = res.i;
            if(i<N && str(i)==='ENDBLK') i = readRec(i).e;
            blocks.set(nm, {bx, by, fl, xp, ents: res.list});
          } else i++;
        }
      } else if(name==='ENTITIES'){
        const res = await readList(i, ['ENDSEC']); i = res.i;
        if(!res.ended) pdiag.push(['err', 'ENTITIES セクションが途中で終わっています（ENDSEC がありません）。図形の一部が欠けているおそれがあります']);
        for(const r of res.list){ (common(r).ps ? paper : model).push(r); }
      } else if(name==='OBJECTS'){
        while(i<N && !(C[i]===0 && str(i)==='ENDSEC')){
          if(C[i]===0 && str(i)==='DICTIONARY'){
            const r = readRec(i); i = r.e; const m = {}; let nm = null;
            for(let k=r.s;k<r.e;k++){ if(C[k]===3) nm = str(k); else if((C[k]===350||C[k]===360) && nm!==null){ m[nm] = str(k).toUpperCase(); nm = null; } }
            if(m.ACAD_FILTER || m.SPATIAL || m.ACAD_INVERTEDCLIP_ROUNDTRIP) dicts.set(handleOf(r), m);
          } else if(C[i]===0 && str(i)==='SPATIAL_FILTER'){
            const r = readRec(i); i = r.e; const f = {pts:[], m:[], on:1, z:1, cut:0, xd:xdictOf(r), n:0};
            for(let k=r.s;k<r.e;k++){ const c=C[k]; if(c===10) f.pts.push(num(k),NaN); else if(c===20) f.pts[f.pts.length-1]=num(k); else if(c===40) f.m.push(num(k)); else if(c===71) f.on=num(k)|0; else if(c===230) f.z=num(k); else if(c===70) f.n=num(k)|0; else if((c===72||c===73) && (num(k)|0)) f.cut=1; }
            filters.set(handleOf(r), f);
          } else if(C[i]===0 && (str(i)==='LAYOUT' || str(i)==='SORTENTSTABLE')){
            const r = readRec(i); i = r.e;
            if(r.t==='LAYOUT'){
              let nm='', tab=0, rec=null, inL=false;
              for(let k=r.s;k<r.e;k++){ const c=C[k]; if(c===100) inL = str(k)==='AcDbLayout'; else if(inL && c===1) nm=str(k); else if(inL && c===71) tab=num(k)|0; else if(inL && c===330 && rec===null) rec=str(k).toUpperCase(); }
              layoutObjs.push({name:nm, tab, rec});
            } else {
              let owner=null, inS=false, ent=null; const map=new Map();
              for(let k=r.s;k<r.e;k++){ const c=C[k]; if(c===100) inS = str(k)==='AcDbSortentsTable'; else if(inS && c===330 && owner===null) owner=str(k).toUpperCase(); else if(inS && c===331) ent=str(k).toUpperCase(); else if(inS && c===5 && ent){ map.set(ent, str(k).toUpperCase()); ent=null; } }
              if(owner && map.size) sortTabs.push({owner, map});
            }
          } else i++;
        }
      } else {
        while(i<N && !(C[i]===0 && str(i)==='ENDSEC')) i++;
      }
    } else i++;
  }
  // 描画順序（SORTENTSTABLE）を反映
  const hexCmp = (a,b) => { a=a.replace(/^0+/,''); b=b.replace(/^0+/,''); return a.length-b.length || (a<b?-1:a>b?1:0); };
  function applySort(list, map){
    const keyed = list.map((r,idx)=>{ const h=handleOf(r); return {r, k: map.get(h) || h, idx}; });
    keyed.sort((a,b)=> (a.k && b.k) ? (hexCmp(a.k,b.k) || a.idx-b.idx) : a.idx-b.idx);
    return keyed.map(x=>x.r);
  }
  let sorted = 0;
  for(const st of sortTabs){
    const nm = brec.get(st.owner); if(!nm) continue;
    const up = nm.toUpperCase();
    if(up==='*MODEL_SPACE'){ const s2 = applySort(model, st.map); model.length=0; model.push(...s2); sorted++; }
    else if(up==='*PAPER_SPACE'){ const s2 = applySort(paper, st.map); paper.length=0; paper.push(...s2); sorted++; }
    else { const b = blocks.get(nm); if(b){ b.ents = applySort(b.ents, st.map); sorted++; } }
  }
  if(sorted) info.sortents = sorted;
  // ペーパー空間ブロック（*Paper_Space）にしか図形がない形式にも対応
  if(!paper.length){ const ps = blocks.get('*Paper_Space') || blocks.get('*PAPER_SPACE'); if(ps && ps.ents.length) paper.push(...ps.ents); }
  if(!model.length){ const ms = blocks.get('*Model_Space') || blocks.get('*MODEL_SPACE'); if(ms && ms.ents.length) model.push(...ms.ents); }
  // レイアウト（ペーパー空間）の一覧
  const spaces = [{key:'model', name:'モデル空間', list:model}];
  const used = new Set();
  for(const lo of layoutObjs.sort((a,b)=>a.tab-b.tab)){
    const bn = lo.rec ? brec.get(lo.rec) : null; if(!bn) continue;
    const up = bn.toUpperCase(); if(up==='*MODEL_SPACE') continue;
    const list = up==='*PAPER_SPACE' ? paper : (blocks.get(bn)||{ents:[]}).ents;
    if(list.length && !used.has(up)){ used.add(up); spaces.push({key:'L:'+lo.name, name:'レイアウト「'+lo.name+'」', list}); }
  }
  if(!used.has('*PAPER_SPACE') && paper.length) spaces.push({key:'L:*', name:'ペーパー空間', list:paper});
  for(const [nm,b] of blocks){ const up=nm.toUpperCase(); if(/^\*PAPER_SPACE\d+$/.test(up) && !used.has(up) && b.ents.length){ used.add(up); spaces.push({key:'L:'+nm, name:'ペーパー空間 '+nm.slice(12), list:b.ents}); } }

  const H1 = k => hdr[k] ? hdr[k][0] : undefined;
  info.acadver = H1('$ACADVER') || '';
  if(hdr['$INSUNITS'] && /^\s*\d+\s*$/.test(H1('$INSUNITS')) && +H1('$INSUNITS') > 0 && !INSUNITS[+H1('$INSUNITS')]) pdiag.push(['warn','図面に指定された単位（$INSUNITS = '+H1('$INSUNITS').trim()+'）には対応していません。単位を確認してください']);
  info.insunits = hdr['$INSUNITS'] ? (/^\s*\d+\s*$/.test(H1('$INSUNITS')) ? parseInt(H1('$INSUNITS')) : (pdiag.push(['warn','図面の単位（$INSUNITS）を読み取れません。単位を確認してください']), null)) : null;
  info.blocks = blocks.size;
  const LTSCALE = parseFloat(H1('$LTSCALE')) || 1;

  /* ---- 指定空間の図形を Builder に展開 ---- */
  async function build(space, B, ctl){
    const colOf = (col, tc) => tc!=null ? tcHex(tc) : ACI[Math.abs(col)||7] || '#ffffff';
    const LInfo = new Map();
    function getL(name){
      name = layers.name(name); const key = name.toUpperCase(); let L = LInfo.get(key);
      if(!L){
        const d = layers.get(name), col = d ? d.col : 7;
        L = B.layer(name, colOf(col, d&&d.tc), d ? (col >= 0 && !(d.fl & 1)) : true);
        L.lt = d ? (d.lt||'CONTINUOUS').toUpperCase() : 'CONTINUOUS';
        L.lw = d ? d.lw : -3; L.al = d ? d.al : 1;
        LInfo.set(key, L);
      }
      return L;
    }
    for(const nm of layers.keys()) getL(nm);
    const cxLt = new Set();
    function dashKey(name, lts){
      if(!name) return '';
      const nm = name.toUpperCase();
      if(nm==='CONTINUOUS' || nm==='BYLAYER' || nm==='BYBLOCK') return '';
      const pat = ltypes.get(nm); if(!pat || pat.length < 2) return '';
      if(pat.cx) cxLt.add(nm);
      const sc = LTSCALE * (lts||1), key = nm+'*'+sc;
      if(!B.dashes.has(key)){
        let tot = 0; pat.forEach(v=>tot+=Math.abs(v)); if(!(tot>0)) return '';
        const arr = []; if(pat[0] < 0) arr.push(0);
        for(const v of pat) arr.push(v===0 ? tot*0.01*sc : Math.abs(v)*sc);
        if(arr.length % 2) arr.push(0);
        B.dash(key, arr);
      }
      return key;
    }
    function ocsM(ex, z){
      const l = Math.hypot(ex[0],ex[1],ex[2]) || 1, N=[ex[0]/l,ex[1]/l,ex[2]/l];
      let Ax = (Math.abs(N[0])<1/64 && Math.abs(N[1])<1/64) ? [N[2],0,-N[0]] : [-N[1],N[0],0];
      const la = Math.hypot(...Ax); Ax = Ax.map(v=>v/la);
      const Ay = [N[1]*Ax[2]-N[2]*Ax[1], N[2]*Ax[0]-N[0]*Ax[2], N[0]*Ax[1]-N[1]*Ax[0]];
      return [Ax[0],Ax[1],Ay[0],Ay[1],(z||0)*N[0],(z||0)*N[1]];
    }
    const MAX_DEPTH = 16;
    let budget = 2e6, depthHit = 0, errCount = 0, missing = new Map(), xrefs = new Map(), hatchSimple = 0, mlineCnt = 0, infinite = 0, hatchErr = 0, arrayCut = 0, dimSimple = 0, tiltIns = 0, vpCnt = 0, vpSkip = 0, vpShape = 0, fmtCnt = 0, shxCnt = 0, islandSel = 0, clipCnt = 0, clipBad = 0, fitCnt = 0, hatchMany = 0, vpF = null;
    const short = new Map(), lack = t => short.set(t, (short.get(t)||0)+1);   // 宣言された数と実データが合わない図形
    const DIMTXT = (parseFloat(H1('$DIMTXT'))||2.5) * (parseFloat(H1('$DIMSCALE'))||1);
    const BENIGN = new Set(['SEQEND','ENDBLK','LIGHT','SUN','CAMERA','VERTEX']);
    const uns = {};
    function resolve(r, ctx){
      const p = common(r);
      let lname = p.L || '0';
      if(lname === '0' && ctx.L) lname = ctx.L.name;
      const L = getL(lname);
      let c;
      if(p.tc != null) c = tcHex(p.tc);
      else if(p.col == null || p.col === 256) c = L.color;
      else if(p.col === 0) c = ctx.c || '#ffffff';
      else c = ACI[Math.abs(p.col)] || '#ffffff';
      const al = p.al == null ? L.al : p.al === 'B' ? (ctx.al == null ? 1 : ctx.al) : p.al;
      if(al < 1) c = c.split('@')[0]+'@'+al.toFixed(2);
      let lt = p.lt ? p.lt.toUpperCase() : 'BYLAYER';
      if(lt === 'BYLAYER') lt = L.lt; else if(lt === 'BYBLOCK') lt = ctx.lt || 'CONTINUOUS';
      let lw = p.lw == null ? -1 : p.lw;
      if(lw === -1) lw = L.lw; else if(lw === -2) lw = ctx.lw == null ? -3 : ctx.lw;
      const lwmm = lw > 25 ? lw/100 : 0;
      return {L, c, lt, d: dashKey(lt, p.lts), lw: lwmm, lwRaw: lw, al};
    }
    function styleOf(r){ const nm = (gs(r,7,'STANDARD')||'STANDARD').trim().toUpperCase(); return styles.get(nm) || {}; }
    function emitText(E, c, M, x, y, h, rot, lines, ha, va, wf, mirror, wrapW, mtext, st){
      if(st && st.shx) shxCnt++;
      const wx = M[0]*x+M[2]*y+M[4], wy = M[1]*x+M[3]*y+M[5];
      const ux = Math.cos(rot), uy = Math.sin(rot);
      const dxw = M[0]*ux+M[2]*uy, dyw = M[1]*ux+M[3]*uy, pxw = -M[0]*uy+M[2]*ux, pyw = -M[1]*uy+M[3]*ux;
      const su = Math.hypot(dxw,dyw), sv = Math.hypot(pxw,pyw), det = M[0]*M[3]-M[1]*M[2];
      const o = {x:wx, y:wy, h: h*sv, rot: Math.atan2(dyw,dxw), lines, ha, va, wf:(wf||1)*(sv? su/sv:1), mx: (det<0) !== !!mirror, mt: mtext?1:0};
      if(wrapW>0) o.wrapW = wrapW*su;
      if(st && st.ls) o.ls = st.ls;
      if(st){ if(st.serif) o.serif = 1; if(st.vert && !mtext) o.vert = 1; if(st.obl) o.obl = st.obl; if(st.fitW>0){ if(st.fitK===5) o.fit = st.fitW*su; else o.alignW = st.fitW*su; } }
      B.text(E, c, o);
    }
    const OCS_T = new Set(['LWPOLYLINE','CIRCLE','ARC','TEXT','INSERT','HATCH','SOLID','TRACE','ATTRIB','POLYLINE']);   // POINT・LINE・ELLIPSE・SPLINE・MTEXT は元からWCS
    /* ブロック1個を展開したときの図形数（入れ子を含む。大きいものだけ分割処理する判断に使う） */
    const weights = new Map();
    function weight(blk, d){ if(!blk || d > MAX_DEPTH) return 0; const w0 = weights.get(blk); if(w0 != null) return w0;
      weights.set(blk, 0); let w = blk.ents.length; for(const e of blk.ents) if(e.t==='INSERT'){ w += weight(blocks.get(gs(e,2,'').trim()), d+1) * Math.max(1,gv(e,70,1)|0) * Math.max(1,gv(e,71,1)|0); if(w > 1e9) break; }
      weights.set(blk, w); return w; }
    const isHeavy = r => r.t==='INSERT' && (() => { const b = blocks.get(gs(r,2,'').trim()); return b && weight(b,0) * Math.max(1,gv(r,70,1)|0) * Math.max(1,gv(r,71,1)|0) > 1500; })();
    let maskCtx = null, pendingIns = null;   // 分割展開するとき、INSERT の中身をためる
    async function emitA(r, M, ctx, depth, prog){
      if(!isHeavy(r)){ emit(r, M, ctx, depth); return; }
      const jobs = pendingIns = []; try { emit(r, M, ctx, depth); } finally { pendingIns = null; }
      for(const j of jobs){
        if(j.depth >= MAX_DEPTH){ depthHit++; continue; }
        const own = B.owner, bk = B.blk, cl0 = B.clip; if(j.clip != null) B.clip = j.clip; B.owner = own.concat([j.R.L]); B.blk = bk.concat([j.nm.startsWith('*') ? '('+j.nm+')' : j.nm]);
        const ctx2 = {L:j.R.L, c:j.R.c, lt:j.R.lt, lw:j.R.lwRaw, al:j.R.al};
        if(budget < 0){ B.owner = own; B.blk = bk; B.clip = cl0; break; }
        try { for(const e of j.blk.ents){ if(budget < 0) break; try { await emitA(e, j.Mi, ctx2, j.depth+1, prog); } catch(x){ if(x instanceof Cancelled) throw x; errCount++; console.warn('entity error', e.t, x); }
            if(ctl.due()) await ctl.step(prog, '図形を展開中…'); } }
        finally { B.owner = own; B.blk = bk; B.clip = cl0; }
      }
    }
    /* ブロックの切り抜き（XCLIP）。戻り値：undefined=なし、null=何も見えない、番号=切り抜き枠 */
    function clipOf(r, Mi){
      const xd = xdictOf(r); if(!xd || !dicts.size) return undefined;
      const a = dicts.get(xd), b = a && a.ACAD_FILTER && dicts.get(a.ACAD_FILTER), f = b && b.SPATIAL && filters.get(b.SPATIAL); if(!b || !b.SPATIAL) return undefined;
      if(f && !f.on) return undefined;
      const iv = f && f.xd && dicts.get(f.xd);
      if(!f || f.pts.length < 4 || !f.pts.every(Number.isFinite) || (f.n && f.n !== f.pts.length/2) || f.m.length < 24 || !f.m.every(Number.isFinite) || !(f.z > 0.999999) || (iv && iv.ACAD_INVERTEDCLIP_ROUNDTRIP)){ clipBad++; return undefined; }
      const v = f.m.slice(-24,-12), q = f.pts, p = q.length===4 ? [q[0],q[1],q[2],q[1],q[2],q[3],q[0],q[3]] : q, w = mMul(Mi, [v[0],v[4],v[1],v[5],v[3],v[7]]), ring=[];
      for(let k=0;k<p.length;k+=2) pushPt(ring, w, p[k], p[k+1]);
      if(f.cut) clipBad++; clipCnt++; return B.addClip(ring);
    }
    function insertBlock(blk, nm, M, R, depth, Mi, clip){
      if(clip === null) return;      // 切り抜き枠の中に何もない
      if(pendingIns){ pendingIns.push({blk, nm, R, depth, Mi, clip}); return; }
      if(depth >= MAX_DEPTH){ depthHit++; return; }
      const cl0 = B.clip; if(clip != null) B.clip = clip;
      B.owner.push(R.L); B.blk.push(nm.startsWith('*') ? '('+nm+')' : nm);
      const ctx2 = {L:R.L, c:R.c, lt:R.lt, lw:R.lwRaw, al:R.al};
      try { for(const e of blk.ents){ if(budget < 0) break; emit(e, Mi, ctx2, depth+1); } }
      finally { B.owner.pop(); B.blk.pop(); B.clip = cl0; }
    }
    /* 幅つきポリライン。v:[x,y,bulge,...] w:[始幅,終幅,...]（区間ごと）。一定幅なら幅を返し、変化する場合は輪郭を塗る */
    function polyWidth(E, R, Mo, v, w, cl){
      const n = v.length/3, ns = cl ? n : n-1; if(ns < 1) return 0;
      let same = true, any = false; for(let i=0;i<ns;i++){ if(w[2*i]>0||w[2*i+1]>0) any = true; if(w[2*i]!==w[0]||w[2*i+1]!==w[0]) same = false; }
      if(!any) return 0; const ks = simScale(Mo); if(same && ks) return w[0];      // 縦横の倍率が違うときは、輪郭そのものを変形する
      const rings=[], ends=[];   // ends：区間ごとの始点・終点の向きと半幅（角の継ぎ目用）
      for(let i=0;i<ns;i++){ const j=(i+1)%n, a=w[2*i]||0, b=w[2*i+1]||0; if(!(a>0||b>0)) continue;
        const seg=[]; bulgePoly(seg, I_M, [v[3*i],v[3*i+1],v[3*i+2], v[3*j],v[3*j+1],0], false); const m=seg.length/2; if(m<2) continue;
        { const u=(p,q)=>{ const x=seg[2*q]-seg[2*p], y=seg[2*q+1]-seg[2*p+1], l=Math.hypot(x,y)||1; return [x/l,y/l]; }; ends[i]={s:u(0,1), e:u(m-2,m-1), a:a/2, b:b/2}; }
        const L=[], Rr=[]; for(let q=0;q<m;q++){ const p0=Math.max(0,q-1), p1=Math.min(m-1,q+1); let dx=seg[2*p1]-seg[2*p0], dy=seg[2*p1+1]-seg[2*p0+1]; const l=Math.hypot(dx,dy); if(!(l>0)) continue; dx/=l; dy/=l;
          const h=(a+(b-a)*q/(m-1))/2; pushPt(L,Mo,seg[2*q]-dy*h,seg[2*q+1]+dx*h); Rr.push([seg[2*q]+dy*h,seg[2*q+1]-dx*h]); }
        for(let q=Rr.length-1;q>=0;q--) pushPt(L,Mo,Rr[q][0],Rr[q][1]); if(L.length>=6) rings.push(L); }
      for(let i=0;i<(cl?ns:ns-1);i++){ const A=ends[i], D=ends[(i+1)%ns]; if(!A || !D) continue; const k=(i+1)%n, x=v[3*k], y=v[3*k+1], cr=A.e[0]*D.s[1]-A.e[1]*D.s[0]; if(Math.abs(cr)<1e-6) continue;
        const sg = cr>0 ? -1 : 1, p=[x-A.e[1]*A.b*sg, y+A.e[0]*A.b*sg], q=[x-D.s[1]*D.a*sg, y+D.s[0]*D.a*sg], t=((q[0]-p[0])*D.s[1]-(q[1]-p[1])*D.s[0])/cr, o=[x,y,...p]; // 外側の角を延長線の交点で埋める
        if(t>0 && t<8*Math.max(A.b,D.a)) o.push(p[0]+A.e[0]*t, p[1]+A.e[1]*t); o.push(...q); const z=[]; for(let u=0;u<o.length;u+=2) pushPt(z,Mo,o[u],o[u+1]); rings.push(z); }
      for(const g of rings) B.fill(E, R.c, 1, [g], false, true);
      { let lo=Infinity, hi=0; for(let i=0;i<2*ns;i++){ const q=w[i]||0; if(q<lo) lo=q; if(q>hi) hi=q; } if(ks) E.widthVar = [lo*ks, hi*ks]; else E.note = '縦横の倍率が違うブロックの中の線のため、幅は向きによって変わります（もとの幅 '+lo+'〜'+hi+' 図面単位）'; } return 0;
    }
    /* 2Dポリライン。円弧を含み、変形で楕円になる場合は、元の式から計算する曲線として登録 */
    function drawBulge(E, R, Mo, v, cl, a, sf, sa, st, k, ww){
      const w = ww>0 ? ww*(k||Math.sqrt(Math.abs(Mo[0]*Mo[3]-Mo[1]*Mo[2]))) : 0;
      const C = st.arc && !k ? bulgeCurve(v, cl, Mo) : null;
      if(C){ drawCurve(B, E, R.c, R.d, R.lw, C, !!cl, {ww:w, nosnapPts:true}); for(let i=0;i<v.length;i+=3) B.snap(Mo[0]*v[i]+Mo[2]*v[i+1]+Mo[4], Mo[1]*v[i]+Mo[3]*v[i+1]+Mo[5], E.P, 0, E.id); return; }
      B.poly(E,R.c,R.d,R.lw,a,cl,{snapVerts:true, sf: st.arc ? sf : null, sa, ww:w}); if(st.arc) E.curve = true; if(!k && !st.arc) E.exact = true;
    }
    const bad = new Map();   // 必須項目の欠落・値域外（図形の種類ごとの件数）
    const REQ = {LINE:[10,20,11,21], CIRCLE:[10,20,40], ARC:[10,20,40,50,51], ELLIPSE:[10,20,11,21,40], POINT:[10,20], TEXT:[10,20,40,1], ATTRIB:[10,20,40,1], ATTDEF:[10,20,40],
      MTEXT:[10,20,40], INSERT:[2,10,20], SOLID:[10,20,11,21,12,22], TRACE:[10,20,11,21,12,22], '3DFACE':[10,20,11,21,12,22], LWPOLYLINE:[10,20], SPLINE:[], POLYLINE:[], LEADER:[], MLINE:[], HATCH:[91]};
    function valid(r, t){
      const req = REQ[t]; if(!req) return true;
      const f = fields(r);
      for(const c of req) if(f[c]===undefined) return false;
      if((t==='CIRCLE'||t==='ARC') && !(gv(r,40,NaN) > 0 && gv(r,40,0) < 1e15)) return false;
      if(t==='ARC' && !(Math.abs(gv(r,50,NaN)) <= 1e6 && Math.abs(gv(r,51,NaN)) <= 1e6)) return false;
      if(t==='ELLIPSE' && !(Math.abs(gv(r,41,0)) <= 1e6 && Math.abs(gv(r,42,0)) <= 1e6)) return false;
      if(f[10]!==undefined && !(Math.abs(gv(r,10,0)) < 1e15 && Math.abs(gv(r,20,0)) < 1e15)) return false;
      if(t==='ELLIPSE'){ const ra = gv(r,40,NaN); if(!(ra>0 && ra<=1+1e-9)) return false; }
      if((t==='TEXT'||t==='ATTRIB'||t==='MTEXT') && !(gv(r,40,NaN) > 0)) return false;
      if(t==='ELLIPSE' && !(Math.hypot(gv(r,11,0),gv(r,21,0),gv(r,31,0)) > 0)) return false;
      if(t==='POLYLINE'){ for(const q of r.verts||[]){ if(((gv(q,70,0)|0)&192)===128) continue; const g=fields(q); if(g[10]===undefined || g[20]===undefined || !Number.isFinite(gv(q,10,NaN)) || !Number.isFinite(gv(q,20,NaN))) return false; } }
      if(t==='SPLINE' || t==='LEADER' || t==='MLINE'){ const z={}; for(let k=r.s;k<r.e;k++) z[C[k]]=(z[C[k]]||0)+1; for(const c of [10,11]) if((z[c]||0)!==(z[c+10]||0)) return false; }
      if(t==='LWPOLYLINE'){ let a=0,b=0; for(let k=r.s;k<r.e;k++){ if(C[k]===10){ if(a!==b) return false; a++; } else if(C[k]===20) b++; } if(a!==b || a<1) return false; }
      return true;
    }
    /* 宣言された頂点数などと、実際に入っているデータの数を照合 */
    const seen = new Set();
    function checkCount(r, t){
      if(seen.has(r)) return; let ok = true; const f = fields(r), cnt = c => { let n=0; for(let k=r.s;k<r.e;k++) if(C[k]===c) n++; return n; }, eq = (decl, c) => f[decl]===undefined || (gv(r,decl,0)|0) === cnt(c);
      switch(t){
        case 'LWPOLYLINE': ok = eq(90,10); break;
        case 'SPLINE': ok = eq(72,40) && eq(73,10) && eq(74,11) && (cnt(41)===0 || cnt(41)===cnt(10)); break;
        case 'LEADER': ok = eq(76,10); break;
        case 'MLINE': ok = eq(72,11); break;
        case 'POLYLINE': { const fl = gv(r,70,0)|0, vs = r.verts||[]; ok = !!r.seq && vs.length > 0;
          if(fl&16 && !(fl&4)) ok = ok && vs.length === (gv(r,71,0)|0)*(gv(r,72,0)|0);
          if(fl&64 && f[71]!==undefined && f[72]!==undefined){ const nf = vs.filter(q=>((gv(q,70,0)|0)&192)===128).length; ok = ok && nf === (gv(r,72,0)|0) && vs.length-nf === (gv(r,71,0)|0); } break; }
        default: return;
      }
      if(!ok){ seen.add(r); lack(t); }
    }
    function emit(r, M, ctx, depth){
      if(budget-- < 0) return;
      if(!valid(r, r.t)){ bad.set(r.t, (bad.get(r.t)||0)+1); return; }
      const p = common(r); if(p.inv) return;
      const t = r.t; checkCount(r, t);
      if(depth===0) B.types[t] = (B.types[t]||0)+1;
      const R = resolve(r, ctx); if(vpF && vpF.has(R.L.name)) return;   // このビューポートだけ凍結されたレイヤー
      let Mo = M;
      if(p.ex && OCS_T.has(t)){
        const z = t==='LWPOLYLINE' ? gv(r,38,0) : gv(r,30,0);       // 標高（傾いた座標系では水平位置に影響する）
        Mo = mMul(M, ocsM(p.ex, z));
        if(t==='INSERT' && (Math.abs(p.ex[0])>1e-9 || Math.abs(p.ex[1])>1e-9)) tiltIns++;
      }
      switch(t){
        case 'LINE': {
          const E = B.ent(t, R.L), a=[]; pushPt(a,M,gv(r,10,0),gv(r,20,0)); pushPt(a,M,gv(r,11,0),gv(r,21,0));
          B.poly(E,R.c,R.d,R.lw,a,false); break;
        }
        case 'LWPOLYLINE': {
          const v=[]; const cl = (gv(r,70,0)|0)&1;
          for(let k=r.s;k<r.e;k++){
            if(C[k]===10) v.push(num(k),0,0);
            else if(C[k]===20 && v.length) v[v.length-2]=num(k);
            else if(C[k]===42 && v.length) v[v.length-1]=num(k);
          }
          const E = B.ent(t, R.L), a=[], sf=[], sa=[];
          const st = bulgePoly(a,Mo,v,cl,sf,sa,(cx,cy,rr,a0,sw)=>regArc(B,Mo,cx,cy,rr,a0,sw)), k = simScale(Mo);
          if(k){ E.exact = true; E.len = st.len*k; }
          if(cl){ E.area = Math.abs(st.area*(Mo[0]*Mo[3]-Mo[1]*Mo[2])); E.exactA = true; }
          const n0=v.length/3, w=new Array(2*n0).fill(gv(r,43,0)); { let q=-1; for(let z=r.s;z<r.e;z++){ if(C[z]===10) q++; else if(q>=0 && C[z]===40) w[2*q]=num(z); else if(q>=0 && C[z]===41) w[2*q+1]=num(z); } }
          const ww = polyWidth(E, R, Mo, v, w, cl);
          drawBulge(E,R,Mo,v,cl,a,sf,sa,st,k,ww);
          if(ww>0) E.width = ww*(k||1);
          break;
        }
        case 'POLYLINE': {
          const fl = gv(r,70,0)|0, cl = fl&1, rv = (r.verts||[]).filter(q => !((fl&4) && ((gv(q,70,0)|0)&16)));   // 曲線化した線の制御点は描かない
          const verts = rv.map(vr=>({x:gv(vr,10,0),y:gv(vr,20,0),b:gv(vr,42,0),f:gv(vr,70,0)|0,
            i:[gv(vr,71,0),gv(vr,72,0),gv(vr,73,0),gv(vr,74,0)]}));
          const E = B.ent(t, R.L);
          if(fl & 64){
            const pts = verts.filter(q=>!(q.f&128) || (q.f&64)), faces = verts.filter(q=>(q.f&128) && !(q.f&64));
            for(const f of faces){ const a=[]; for(const k of f.i.filter(k=>k!==0).map(k=>Math.abs(k)-1)){ const q=pts[k]; if(q) pushPt(a,M,q.x,q.y); }
              if(a.length>=4) B.poly(E,R.c,R.d,R.lw,a,true,{snapVerts:true}); }
            E.closed=false; E.t='POLYFACE';
          } else if(fl & 16){
            const m = gv(r,fl&4?73:71,0)|0, n = gv(r,fl&4?74:72,0)|0;
            if(m>0 && n>0 && verts.length>=m*n){
              for(let a1=0;a1<m;a1++){ const a=[]; for(let b1=0;b1<n;b1++){ const q=verts[a1*n+b1]; pushPt(a,M,q.x,q.y);} B.poly(E,R.c,R.d,R.lw,a,fl&32,{snapVerts:true}); }
              for(let b1=0;b1<n;b1++){ const a=[]; for(let a1=0;a1<m;a1++){ const q=verts[a1*n+b1]; pushPt(a,M,q.x,q.y);} B.poly(E,R.c,R.d,R.lw,a,fl&1,{snapVerts:true}); }
            }
            E.closed=false; E.t='MESH';
          } else if(fl & 8){
            const a=[]; for(const q of verts) pushPt(a,M,q.x,q.y); E.t='3DPOLYLINE'; B.poly(E,R.c,R.d,R.lw,a,cl,{snapVerts:true});
          } else {
            const v=[]; for(const q of verts) v.push(q.x,q.y,q.b);
            const a=[], sf=[], sa=[], st = bulgePoly(a,Mo,v,cl,sf,sa,(cx,cy,rr,a0,sw)=>regArc(B,Mo,cx,cy,rr,a0,sw)), k = simScale(Mo);
            if(k){ E.exact = true; E.len = st.len*k; }
            if(cl){ E.area = Math.abs(st.area*(Mo[0]*Mo[3]-Mo[1]*Mo[2])); E.exactA = true; }
            const w=[]; for(const vr of rv) w.push(gv(vr,40,gv(r,40,0)), gv(vr,41,gv(r,41,0)));
            const ww = polyWidth(E, R, Mo, v, w, cl); if(ww>0) E.width = ww*(k||1);
            drawBulge(E,R,Mo,v,cl,a,sf,sa,st,k,ww);
          }
          break;
        }
        case 'CIRCLE': {
          const cx=gv(r,10,0), cy=gv(r,20,0), rr=gv(r,40,0), E = B.ent(t, R.L), a=[], k = simScale(Mo);
          if(k){ E.exact=true; E.len = 2*Math.PI*rr*k; E.area = Math.PI*rr*rr*k*k; }
          if(!k) drawCurve(B,E,R.c,R.d,R.lw,ellCurve(Mo[0]*cx+Mo[2]*cy+Mo[4],Mo[1]*cx+Mo[3]*cy+Mo[5],Mo[0]*rr,Mo[1]*rr,Mo[2]*rr,Mo[3]*rr,0,2*Math.PI),true,{nosnapPts:true});
          else { pushArc(a,Mo,cx,cy,rr,rr,0,0,2*Math.PI); a.length -= 2;
          B.poly(E,R.c,R.d,R.lw,a,true,{curve:true, nosnapPts:true, arc: regArc(B,Mo,cx,cy,rr,0,2*Math.PI)}); }
          for(const [qx,qy] of [[cx+rr,cy],[cx,cy+rr],[cx-rr,cy],[cx,cy-rr]]) B.snap(Mo[0]*qx+Mo[2]*qy+Mo[4], Mo[1]*qx+Mo[3]*qy+Mo[5], E.P, 3, E.id);
          B.snap(Mo[0]*cx+Mo[2]*cy+Mo[4], Mo[1]*cx+Mo[3]*cy+Mo[5], E.P, 1, E.id); if(k) E.r = rr*k; else { E.t='CIRCLE_E'; }
          break;
        }
        case 'ARC': {
          const cx=gv(r,10,0), cy=gv(r,20,0), rr=gv(r,40,0);
          let a0=gv(r,50,0)*Math.PI/180, a1=normEnd(a0, gv(r,51,360)*Math.PI/180);
          const E = B.ent(t, R.L), a=[], k=simScale(Mo);
          if(k){ E.exact=true; E.len = rr*(a1-a0)*k; }
          if(!k) drawCurve(B,E,R.c,R.d,R.lw,ellCurve(Mo[0]*cx+Mo[2]*cy+Mo[4],Mo[1]*cx+Mo[3]*cy+Mo[5],Mo[0]*rr,Mo[1]*rr,Mo[2]*rr,Mo[3]*rr,a0,a1),false);
          else { pushArc(a,Mo,cx,cy,rr,rr,0,a0,a1); B.poly(E,R.c,R.d,R.lw,a,false,{curve:true, arc: regArc(B,Mo,cx,cy,rr,a0,a1-a0)}); }
          B.snap(Mo[0]*cx+Mo[2]*cy+Mo[4], Mo[1]*cx+Mo[3]*cy+Mo[5], E.P, 1, E.id); if(k) E.r = rr*k; else E.t='ARC_E';
          const am=(a0+a1)/2; B.snap(Mo[0]*(cx+rr*Math.cos(am))+Mo[2]*(cy+rr*Math.sin(am))+Mo[4], Mo[1]*(cx+rr*Math.cos(am))+Mo[3]*(cy+rr*Math.sin(am))+Mo[5], E.P, 4, E.id);
          break;
        }
        case 'ELLIPSE': {
          const cx=gv(r,10,0), cy=gv(r,20,0), mx=gv(r,11,1), my=gv(r,21,0), mz=gv(r,31,0), ra=gv(r,40,1);
          let t0=gv(r,41,0), t1=normEnd(t0, gv(r,42,2*Math.PI));
          const ex = p.ex || [0,0,1], l=Math.hypot(...ex), Nn=[ex[0]/l,ex[1]/l,ex[2]/l];
          const mn = [ (Nn[1]*mz-Nn[2]*my)*ra, (Nn[2]*mx-Nn[0]*mz)*ra ];
          const full = Math.abs(t1-t0-2*Math.PI) < 1e-9, L2 = (x,y)=>[M[0]*x+M[2]*y, M[1]*x+M[3]*y], U=L2(mx,my), W=L2(mn[0],mn[1]), O=[M[0]*cx+M[2]*cy+M[4], M[1]*cx+M[3]*cy+M[5]];
          const E = B.ent(t, R.L); drawCurve(B,E,R.c,R.d,R.lw,ellCurve(O[0],O[1],U[0],U[1],W[0],W[1],t0,t1),full,{nosnapPts:full}); B.snap(O[0], O[1], E.P, 1, E.id);
          if(full) for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]) B.snap(O[0]+U[0]*a+W[0]*b, O[1]+U[1]*a+W[1]*b, E.P, 3, E.id);
          break;
        }
        case 'SPLINE': {
          const deg=gv(r,71,3)|0, knots=[], cp=[], w=[], fit=[]; let ta=null, tb=null;
          for(let k=r.s;k<r.e;k++){ const c=C[k];
            if(c===40) knots.push(num(k)); else if(c===10) cp.push(num(k),0); else if(c===20) cp[cp.length-1]=num(k);
            else if(c===41) w.push(num(k)); else if(c===11) fit.push(num(k),0); else if(c===21) fit[fit.length-1]=num(k);
            else if(c===12) ta=[num(k),0]; else if(c===22 && ta) ta[1]=num(k); else if(c===13) tb=[num(k),0]; else if(c===23 && tb) tb[1]=num(k); }
          const E = B.ent(t, R.L);
          let cv = cp.length>=4 ? nurbsCurve(deg, knots, cp, w.length===cp.length/2 && w.some(z=>z!==w[0]) ? w : null) : null;
          if(!cv && cp.length<4 && fit.length>=4){ cv = fitCurve(fit, ta, tb); if(cv){ fitCnt++; E.note = '通過点だけで定義された曲線（通過点を滑らかに結んで表示）'; E.guess = true; } }
          if(!cv){ bad.set(t,(bad.get(t)||0)+1); break; }
          cv = mapCurve(cv, M); const q=cv.p, z=q.length, size=Math.max(...[0,1].map(o=>{ let a=Infinity,b=-Infinity; for(let i=o;i<z;i+=2){ a=Math.min(a,q[i]); b=Math.max(b,q[i]); } return b-a; }));
          const shut = Math.hypot(q[0]-q[z-2],q[1]-q[z-1]) <= size*1e-9 && z>6;
          drawCurve(B,E,R.c,R.d,R.lw,cv,shut); break;
        }
        case 'TEXT': case 'ATTRIB': case 'ATTDEF': {
          const af = t==='TEXT' ? 0 : gv(r,70,0)|0; if(af&1) break;
          if(t==='ATTDEF' && depth>0 && !(af&2)) break;    // 定数でない属性は、挿入ごとの ATTRIB で表示する
          const s = decodeDxfText(t==='ATTDEF' && !(af&2) ? gs(r,2,'') : gs(r,1,'')); if(!s.trim()) break;
          let ha = gv(r,72,0)|0, va = gv(r,(t==='TEXT'?73:74),0)|0;
          let x=gv(r,10,0), y=gv(r,20,0), rot=gv(r,50,0)*Math.PI/180, wf=gv(r,41,1)||1, h=gv(r,40,1), fitW=0, fitK=0;
          const f = fields(r);
          if((ha||va) && f[11]!==undefined){
            const x2=gv(r,11,0), y2=gv(r,21,0);
            if(ha===3 || ha===5){ fitW = Math.hypot(x2-x,y2-y); fitK = ha; rot = Math.atan2(y2-y,x2-x); ha=0; va=0; } else { x=x2; y=y2; }
          }
          if(ha===4){ ha=1; va=2; }
          let mir = (gv(r,71,0)|0)&2; if((gv(r,71,0)|0)&4){ rot += Math.PI; mir = !mir; }   // 上下反転
          const E = B.ent(t, R.L);
          const st = Object.assign({fitW, fitK}, styleOf(r)); if(fields(r)[51]!==undefined) st.obl = gv(r,51,0)*Math.PI/180;
          emitText(E,R.c,Mo,x,y,h,rot,s.split('\n'),Math.min(ha,2),va,wf,mir,0,false,st);
          break;
        }
        case 'MTEXT': {
          let s=''; for(let k=r.s;k<r.e;k++){ if(C[k]===3) s+=V[k]; } s += gs(r,1,'');
          if(/\\[HCcfFWTAQ][^;]*;/.test(s.replace(/^\{?(\\[fF][^;]*;)/, m=>/\|[bi]1/i.test(m) ? m : ''))) fmtCnt++;
          s = stripMText(s); if(!s.trim()) break;
          const x=gv(r,10,0), y=gv(r,20,0), h=gv(r,40,1), att=gv(r,71,1)|0, wid=gv(r,41,0);
          const f = fields(r); let rot = gv(r,50,0)*Math.PI/180;
          if(f[11]!==undefined) rot = Math.atan2(gv(r,21,0), gv(r,11,1));
          const E = B.ent(t, R.L);
          const bg = gv(r,90,0)|0, mls = Math.max(0.25, Math.min(4, gv(r,44,1)||1));      // 行間（0.25〜4倍）
          if(bg&3){     // 背景マスク：文字の後ろを塗りつぶし、下の線を隠す
            const mc = maskCtx || (maskCtx = document.createElement('canvas').getContext('2d')), st = styleOf(r); mc.font = FONT_PX+'px '+(st.serif ? FONT_SERIF : FONT_FAMILY);
            let ls = s.split('\n'); if(wid>0) ls = wrapLines(mc, ls, wid/h*100);
            const tw = Math.max(...ls.map(z=>mc.measureText(z).width))*h/100, W = Math.max(wid, tw), H = (100+(ls.length-1)*167*mls)*h/100, m = Math.max(0, (gv(r,45,1.5)-1))*h, ha=(att-1)%3, va=Math.floor((att-1)/3);
            const x0 = (ha===0?0:ha===1?-W/2:-W)-m, x1 = x0+W+2*m, y1 = (va===0?0:va===1?H/2:H)+m, y0 = y1-H-2*m, c=Math.cos(rot), z=Math.sin(rot), a=[];
            for(const [u,v] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]) pushPt(a, M, x+u*c-v*z, y+u*z+v*c);
            B.band++; B.lastKind = null; const Em = B.ent('MTEXT', R.L); Em.note = '文字の背景マスク';
            B.fill(Em, (bg&2) || f[63]===undefined ? 'BG' : colOf(gv(r,63,7)|0, f[421]!==undefined ? gv(r,421,0)|0 : null), 1, [a], false); B.mask(Em, a); }
          emitText(E,R.c,M,x,y,h,rot,s.split('\n'),(att-1)%3,[3,2,1][Math.floor((att-1)/3)]||3,1,false,wid,true,Object.assign({ls:mls},styleOf(r)));
          break;
        }
        case 'INSERT': case 'ACAD_TABLE': {
          const nm = gs(r,2,'').trim(), blk = blocks.get(nm);
          if(!blk){ missing.set(nm, (missing.get(nm)||0)+1); }
          else if(blk.fl & 4){ xrefs.set(nm, blk.xp || nm); }
          else {
            const sx=gv(r,41,1)||1, sy=gv(r,42,1)||1, rot=gv(r,50,0)*Math.PI/180;
            const nc=Math.max(1,gv(r,70,1)|0), nr=Math.max(1,gv(r,71,1)|0), dc=gv(r,44,0), dr=gv(r,45,0);
            if(nr>500 || nc>500) arrayCut += nr*nc - Math.min(nr,500)*Math.min(nc,500);
            for(let ri=0;ri<Math.min(nr,500);ri++) for(let ci=0;ci<Math.min(nc,500);ci++){ if(budget < 0) break;
              const Mi = mMul(Mo, mMul(mT(gv(r,10,0),gv(r,20,0)), mMul(mR(rot), mMul(mT(ci*dc,ri*dr), mMul(mS(sx,sy), mT(-blk.bx,-blk.by))))));
              insertBlock(blk, nm, M, R, depth, Mi, clipOf(r, Mi));
            }
          }
          if(r.attribs){ const pi0 = pendingIns; pendingIns = null; B.owner.push(R.L); try { 
            // 配列挿入（行×列）では、属性の文字も各位置に表示する
            const nc=Math.max(1,Math.min(500,gv(r,70,1)|0)), nr=Math.max(1,Math.min(500,gv(r,71,1)|0)), dc=gv(r,44,0), dr=gv(r,45,0), q=gv(r,50,0)*Math.PI/180, co=Math.cos(q), si=Math.sin(q);
            for(let ri=0;ri<nr;ri++) for(let ci=0;ci<nc;ci++){ if(budget < 0) break; const x=ci*dc*co-ri*dr*si, y=ci*dc*si+ri*dr*co, Ma = ri||ci ? mMul(mT(Mo[0]*x+Mo[2]*y, Mo[1]*x+Mo[3]*y), M) : M; for(const a of r.attribs) emit(a, Ma, ctx, depth+1); } } finally { B.owner.pop(); pendingIns = pi0; } }
          break;
        }
        case 'DIMENSION': case 'ARC_DIMENSION': case 'LARGE_RADIAL_DIMENSION': {
          const nm = gs(r,2,'').trim(), blk = blocks.get(nm);
          if(blk) insertBlock(blk, '寸法', M, R, depth, M);
          else {
            const meas = gv(r,42,NaN); let txt = gs(r,1,'') || '';
            const val = Number.isFinite(meas) ? (Math.abs(meas)>=100 ? meas.toFixed(0) : meas.toFixed(2)) : '';
            txt = txt ? txt.replace('<>', val) : val; txt = stripMText(txt);
            const E = B.ent('DIMENSION', R.L);
            if(txt && fields(r)[11]!==undefined) emitText(E,R.c,M,gv(r,11,0),gv(r,21,0),DIMTXT,gv(r,53,0)*Math.PI/180,txt.split('\n'),1,2,1,false,0,true);
            const pts=[]; for(const c of [13,14]) if(fields(r)[c]!==undefined) pushPt(pts,M,gv(r,c,0),gv(r,c+10,0));
            if(pts.length===4) B.poly(E,R.c,'',R.lw,pts,false);
            dimSimple++;
          }
          break;
        }
        case 'LEADER': {
          const a=[]; for(let k=r.s;k<r.e;k++){ if(C[k]===10) a.push(num(k),0); else if(C[k]===20) a[a.length-1]=num(k); }
          const b=[]; for(let k=0;k<a.length;k+=2) pushPt(b,M,a[k],a[k+1]);
          const E = B.ent(t, R.L); B.poly(E,R.c,R.d,R.lw,b,false,{snapVerts:true}); break;
        }
        case 'MULTILEADER': case 'MLEADER': {
          const E = B.ent('MULTILEADER', R.L);
          let inLL=false, inLeader=false, conn=null, line=[], txt=null, tpos=null, th=null, dog=null, dogLen=0, dir=null, att=1;
          for(let k=r.s;k<r.e;k++){
            const c=C[k], v=V[k].trim();
            if(c===302 && v==='LEADER{'){ inLeader=true; conn=null; dog=null; dogLen=0; continue; }
            if(c===303 && v==='}'){ if(inLeader && conn && dog && dogLen){ const a=[]; pushPt(a,M,conn[0],conn[1]); pushPt(a,M,conn[0]+dog[0]*dogLen, conn[1]+dog[1]*dogLen); B.poly(E,R.c,'',R.lw,a,false); } inLeader=false; continue; }
            if(c===304 && v==='LEADER_LINE{'){ inLL=true; line=[]; continue; }
            if(c===305 && v==='}'){ if(inLL){ inLL=false; if(conn) line.push(conn); const a=[]; for(const q of line) pushPt(a,M,q[0],q[1]); B.poly(E,R.c,'',R.lw,a,false,{snapVerts:true}); } continue; }
            if(inLL){ if(c===10) line.push([num(k),0]); else if(c===20 && line.length) line[line.length-1][1]=num(k); continue; }
            if(inLeader){ if(c===10) conn=[num(k),0]; else if(c===20 && conn) conn[1]=num(k); else if(c===11) dog=[num(k),0]; else if(c===21 && dog) dog[1]=num(k); else if(c===40) dogLen=num(k); continue; }
            if(c===304 && txt===null) txt=V[k];
            else if(c===12 && !tpos) tpos=[num(k),0]; else if(c===22 && tpos && tpos[1]===0) tpos[1]=num(k);
            else if(c===13 && !dir) dir=[num(k),0]; else if(c===23 && dir && dir[1]===0) dir[1]=num(k);
            else if(c===41 && th===null) th=num(k); else if(c===171 && att===1) att=num(k)|0;
          }
          if(txt && tpos){ const s=stripMText(txt); if(s.trim()) emitText(E,R.c,M,tpos[0],tpos[1],th||2.5,dir?Math.atan2(dir[1],dir[0]):0,s.split('\n'),0,3,1,false,0,true); }
          break;
        }
        case 'MLINE': {
          // 頂点ごとに、要素の数だけ「留め継ぎ方向への距離」が入っている → 実際の複数線を描く
          const vs=[]; let cur=null, cnt=0;
          for(let k=r.s;k<r.e;k++){ const c=C[k];
            if(c===11){ cur={x:num(k),y:0,mx:0,my:0,el:[]}; vs.push(cur); cnt=0; } else if(!cur) continue;
            else if(c===21) cur.y=num(k); else if(c===13) cur.mx=num(k); else if(c===23) cur.my=num(k);
            else if(c===74){ cnt=num(k)|0; cur.el.push(null); } else if(c===41 && cnt>0 && cur.el.length && cur.el[cur.el.length-1]===null) cur.el[cur.el.length-1]=num(k); }
          const cl=(gv(r,71,0)|0)&2, E=B.ent(t, R.L), ne=vs.length ? Math.min(...vs.map(q=>q.el.length)) : 0, off=(q,d)=>{ const a=[]; for(const z of q) pushPt(a,M,z.x+z.mx*d(z),z.y+z.my*d(z)); return a; };
          if(ne < 1){ B.poly(E,R.c,R.d,R.lw,off(vs,()=>0),cl,{snapVerts:true}); mlineCnt++; break; }
          for(let q=0;q<ne;q++) B.poly(E,R.c,R.d,R.lw,off(vs,z=>z.el[q]||0),cl,{snapVerts:true});
          E.len = flatLen(off(vs,()=>0), cl); E.closed=false; E.note='長さは基準線の値'; break;
        }
        case 'SOLID': case 'TRACE': {
          const q=[[10,20],[11,21],[13,23],[12,22]].map(([cx,cy])=>[gv(r,cx,0),gv(r,cy,0)]);
          const a=[]; for(const [x,y] of q) pushPt(a,Mo,x,y);
          const E = B.ent(t, R.L); B.fill(E,R.c,1,[a],false); B.pickRing(E, a, false); E.fillR=[a]; E.closed=true; E.area=Math.abs(ringSignedArea(a)); E.len=flatLen(a,true);
          break;
        }
        case '3DFACE': {
          const a=[]; for(const [cx,cy] of [[10,20],[11,21],[12,22],[13,23]]) pushPt(a,M,gv(r,cx,0),gv(r,cy,0));
          const E = B.ent(t, R.L), hid = gv(r,70,0)|0; if(!(hid&15)){ B.poly(E,R.c,R.d,R.lw,a,true,{snapVerts:true}); break; }
          for(let q=0;q<4;q++) if(!(hid&(1<<q))){ const z=(q+1)%4; if(a[2*q]!==a[2*z] || a[2*q+1]!==a[2*z+1]) B.poly(E,R.c,R.d,R.lw,[a[2*q],a[2*q+1],a[2*z],a[2*z+1]],false); } break;   // 非表示の辺を除く
        }
        case 'POINT': {
          const x=gv(r,10,0), y=gv(r,20,0), E = B.ent(t, R.L); B.point(E,R.c, M[0]*x+M[2]*y+M[4], M[1]*x+M[3]*y+M[5]); break;
        }
        case 'HATCH': {
          const h = parseHatch(r); if(h.short && !seen.has(r)){ seen.add(r); lack(t); } if(!h.rings.length) break;
          const rings = h.rings.map(rg=>{ const a=[]; for(let k=0;k<rg.length;k+=2) pushPt(a,Mo,rg[k],rg[k+1]); return a; });
          const E = B.ent(t, R.L); E.closed = true; const kh=simScale(Mo), det=Math.abs(Mo[0]*Mo[3]-Mo[1]*Mo[2]); E.area = Math.abs(h.rings.reduce((s,g,i)=>s+(h.dep[i]%2?-1:1)*Math.abs(ringSignedArea(g)+(g.dA||0)),0))*det; E.exactA = true;
          if(kh){ E.len = h.rings.reduce((s,g)=>s+g.len,0)*kh; E.exact = true; } else E.len = rings.reduce((s,a)=>s+flatLen(a,true),0); E.pattern = h.name; E.rings = rings; if(h.curvy) E.curve = true;
          if(h.gap){ E.gap = h.gap*Math.sqrt(det); gapN++; }
          const hc = h.rings.map(q=>q.cv ? mapCurve(q.cv, Mo) : null), pick = () => rings.forEach((a,i)=>{ if(hc[i]) B.pickCurve(E,hc[i]); else B.pickRing(E,a,true); });
          if(rings.length>1 && crossT<2000){ const t0=performance.now(); E.cross = ringsCross(rings); crossT += performance.now()-t0; if(E.cross && isHardIssue(E.cross)) crossN++; }
          if(h.solid){ B.fill(E,R.c,h.grad?0.45:1,rings,true,false,h.dep,hc); pick(); }
          else {
            let segs = null;
            if(h.fams.length){ const sl = hatchLines(h.rings, h.fams, 60000); if(sl){ segs=[]; for(let k=0;k<sl.length;k+=2) pushPt(segs,Mo,sl[k],sl[k+1]); } }
            if(segs && segs.length) B.segs(E,R.c,'',0,segs);
            else { B.fill(E,R.c,0.14,rings,true,false,h.dep,hc); hatchSimple++; }
            pick();
          }
          break;
        }
        case 'WIPEOUT': {
          const ins=[gv(r,10,0),gv(r,20,0)], u=[gv(r,11,1),gv(r,21,0)], vv=[gv(r,12,0),gv(r,22,1)], q=[];
          for(let k=r.s;k<r.e;k++){ if(C[k]===14) q.push([num(k),0]); else if(C[k]===24 && q.length) q[q.length-1][1]=num(k); }
          let poly = q;
          if(q.length===2){ const [a,b]=q; poly=[[a[0],a[1]],[b[0],a[1]],[b[0],b[1]],[a[0],b[1]]]; }
          if(q.length<2) poly=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]];
          const a=[]; for(const [px,py] of poly){ const fx=px+0.5, fy=0.5-py; pushPt(a,M, ins[0]+u[0]*fx+vv[0]*fy, ins[1]+u[1]*fx+vv[1]*fy); }
          if(a.length>=4 && a[0]===a[a.length-2] && a[1]===a[a.length-1]) a.length-=2;
          const E = B.ent(t, R.L); B.fill(E,'BG',1,[a],false); B.mask(E,a); B.pickRing(E,a,true); E.closed=true; E.area=Math.abs(ringSignedArea(a));
          break;
        }
        case 'VIEWPORT': break;   // レイアウトの展開時に別途処理
        case 'XLINE': case 'RAY': {
          const x=gv(r,10,NaN), y=gv(r,20,NaN), dx=gv(r,11,NaN), dy=gv(r,21,NaN); if(![x,y,dx,dy].every(Number.isFinite)){ bad.set(t,(bad.get(t)||0)+1); break; }
          const px=M[0]*x+M[2]*y+M[4], py=M[1]*x+M[3]*y+M[5], ux=M[0]*dx+M[2]*dy, uy=M[1]*dx+M[3]*dy; if(!(Math.hypot(ux,uy)>0)) break;
          infinite++; const E=B.ent(t,R.L); E.note='無限に続く線（長さは計測できません）'; B.inf.push({E, c:R.c, d:R.d, lw:R.lw, x:px, y:py, ux, uy, ray:t==='RAY', band:B.band}); break;
        }
        default:
          if(!BENIGN.has(t)) uns[t] = (uns[t]||0)+1;
      }
    }
    /* 曲線を含む輪郭：折れ線は下書き、面積・長さ・拡大表示・選択は曲線の式から */
    function useCurve(ring, C){ for(let i=0;i<C.p.length-2;i++) ring.push(C.p[i]); ring.dA = curveBow(C); ring.len = curveLen(C); ring.cv = C; }
    let crossT = 0, crossN = 0, gapN = 0;
    function parseHatch(r){
      let k=r.s; const end=r.e, rings=[], fams=[]; let solid=0, grad=0, name='', curvy=false, got=0, np=0, ended=false, gap=0;
      let isl=0; for(let q=end-1;q>=r.s;q--) if(C[q]===75){ isl=num(q)|0; break; }
      while(k<end && C[k]!==91){ if(C[k]===70) solid=num(k)|0; else if(C[k]===2) name=str(k); k++; }
      for(let q=k;q<end;q++) if(C[q]===450) grad=1;
      if(k>=end) return {rings,solid,grad,fams,name,dep:[],short:true};
      np = num(k)|0; k++;
      const take = code => { while(k<end && C[k]!==code){ if(!ended && (C[k]===92 || C[k]===98 || C[k]===75)) throw new Error('境界のデータが足りません'); k++; } if(k>=end) throw new Error('データが足りません'); const v = num(k++); if(!Number.isFinite(v)) throw new Error('数値が不正'); return v; };
      try{
        for(let pth=0; pth<np && k<end; pth++){
          while(k<end && C[k]!==92 && C[k]!==75) k++; if(k>=end || C[k]===75) break;
          const flag = num(k)|0; k++;
          const ring=[]; ring.dA = 0; ring.len = 0;
          if(flag & 2){
            let hasB=0;
            while(k<end && C[k]!==93){ if(C[k]===72) hasB=num(k)|0; k++; }
            const nv = num(k)|0; k++; const v=[];
            for(let n=0;n<nv && k<end;n++){ const x=take(10), y=take(20); let b=0; if(hasB && C[k]===42){ b=num(k); k++; } if(b) curvy = true; v.push(x,y,b); }
            const bc = v.some((z,q)=>q%3===2 && z) ? bulgeCurve(v, true, I_M) : null;
            if(bc) useCurve(ring, bc); else { const st = bulgePoly(ring, I_M, v, true); ring.len = st.len; }
          } else {
            while(k<end && C[k]!==93) k++;
            const ne = num(k)|0; k++;
            const parts = []; let curved = false;
            for(let n=0;n<ne && k<end;n++){
              const et = take(72); if(!(et>=1 && et<=4)) throw new Error('境界の種類が不正');
              if(et>=2){ curvy = true; curved = true; }
              if(et===1){ const a=[take(10),take(20)], b=[take(11),take(21)]; if(a[0]!==b[0] || a[1]!==b[1]) parts.push({at:u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,b[0]-a[0],b[1]-a[1]], ts:[0,1]}); }
              else if(et===2 || et===3){
                const cx=take(10),cy=take(20); let ux,uy,ra=1; if(et===2){ ux=take(40); uy=0; } else { ux=take(11); uy=take(21); ra=take(40); }
                const sa=take(50),ea=take(51),ccw=take(73);
                if(Math.abs(sa)>1e6 || Math.abs(ea)>1e6) throw new Error('角度が範囲外'); if(!(Math.hypot(ux,uy)>0 && ra>0) || (et===2 && !(ux>0))) throw new Error('半径が不正');
                let a0=sa*Math.PI/180, a1=ea*Math.PI/180; if(ccw) a1=normEnd(a0,a1); else { a0=-a0; a1=normEnd(a0,-a1,-1); }
                parts.push(ellCurve(cx,cy,ux,uy,-uy*ra,ux*ra,a0,a1));
              } else if(et===4){
                const deg=take(94), rat=take(73); take(74); const nk=take(95)|0, nc=take(96)|0;
                const kn=[]; for(let z=0;z<nk && k<end;z++) kn.push(take(40));
                const cp=[], w=[]; for(let z=0;z<nc && k<end;z++){ cp.push(take(10),take(20)); if(rat && C[k]===42){ w.push(num(k)); k++; } } if(w.length && w.length!==nc) throw new Error('重みの数が不足');
                if(C[k]===97 && (C[k+1]===11 || num(k)===0 && C[k+1]===97)){ const nf=num(k)|0; k++; for(let z=0;z<nf && k<end;z++){ take(11); take(21); } if(C[k]===12){ take(12);take(22);take(13);take(23);} }
                const cv = nurbsCurve(deg|0, kn, cp, w.length===nc && w.some(z=>z!==w[0]) ? w : null); if(!cv) throw new Error('スプラインが不正'); parts.push(cv);
              }
            }
            if(parts.length){ const Cv = joinCurve(parts); useCurve(ring, Cv); if(!curved) ring.cv = null; if(Cv.gap) gap = Math.max(gap, Cv.gap); }
          }
          got++; if(ring.length>=6) rings.push(ring);
        }
        ended = true;
        // 模様の線の定義
        if(!solid){
          while(k<end && C[k]!==78) k++;
          if(k<end){ const nf = num(k)|0; k++;
            for(let z=0; z<nf && k<end; z++){
              const a=take(53), bx=take(43), by=take(44), ox=take(45), oy=take(46), nd=take(79)|0, d=[];
              for(let q=0;q<nd && k<end;q++) d.push(take(49));
              fams.push({a,bx,by,ox,oy,d});
            }
          }
        }
      }catch(e){ hatchErr++; }
      // 島の扱い：0=通常（交互） 1=外側のみ 2=島を無視。表示・模様・面積のすべてに同じ輪郭を使う
      let use = rings, dep = ringDepths(rings); if(!dep){ hatchMany++; return {rings:[], solid, grad, fams, name, short:got!==np}; }
      if(isl && rings.length > 1){ const keep = rings.map((g,i)=> isl===2 ? dep[i]===0 : dep[i]<=1); use = rings.filter((g,i)=>keep[i]); dep = dep.filter((g,i)=>keep[i]); if(use.length !== rings.length) islandSel++; }
      return {gap, short: got!==np, dep, rings:use, solid, grad, fams, name, curvy};
    }

    const sp = spaces.find(x=>x.key===space) || spaces[0], list = sp.list;
    for(const [lv,m] of pdiag) B.warn(lv, m);
    const ctx0 = {L:null, c:null, lt:null, lw:null};
    /* ビューポート：モデル空間の図形を、縮尺・回転をかけて枠の中に表示する（真上から見た矩形のもの） */
    async function emitViewport(r, prog){
      const id=gv(r,69,0)|0, w=gv(r,40,0), h=gv(r,41,0), vh=gv(r,45,0); if(id===1 || !(w>0&&h>0)) return;
      if((gv(r,68,1)|0)===0) return;
      const dx=gv(r,16,0), dy=gv(r,26,0), dz=gv(r,36,1); if(!(vh>0) || Math.abs(dx)>1e-6 || Math.abs(dy)>1e-6 || !(dz>0) || vpCnt>=60){ vpSkip++; return; }
      const cx=gv(r,10,0), cy=gv(r,20,0), sc=h/vh, tw=gv(r,51,0)*Math.PI/180;
      const Mv = mMul(mT(cx,cy), mMul(mS(sc,sc), mMul(mT(-gv(r,12,0),-gv(r,22,0)), mMul(mR(tw), mT(-gv(r,17,0),-gv(r,27,0))))));
      vpCnt++; const o0=B.owner, b0=B.blk; B.owner=[]; B.blk=['ビューポート 1/'+(sc>0 ? fmtNum(1/sc, 1/sc<10?2:0) : '?')];
      let ring=[cx-w/2,cy-h/2,cx+w/2,cy-h/2,cx+w/2,cy+h/2,cx-w/2,cy+h/2], rect=true; const fz=new Set();
      for(let k=r.s;k<r.e;k++){ if((C[k]===331||C[k]===341) && layH.has(str(k).toUpperCase())) fz.add(layH.get(str(k).toUpperCase())); else if(C[k]===1003 && layers.has(str(k))) fz.add(layers.name(str(k))); }
      const ch = (gv(r,90,0)&0x10000) && fields(r)[340]!==undefined ? str(fields(r)[340]).toUpperCase() : '';
      if(ch){ const q = list.find(z=>handleOf(z)===ch), v=[]; let o=[];
        if(q && q.t==='CIRCLE') pushArc(o,I_M,gv(q,10,0),gv(q,20,0),gv(q,40,0),gv(q,40,0),0,0,2*Math.PI);
        else if(q && q.t==='LWPOLYLINE'){ for(let k=q.s;k<q.e;k++){ if(C[k]===10) v.push(num(k),0,0); else if(C[k]===20 && v.length) v[v.length-2]=num(k); else if(C[k]===42 && v.length) v[v.length-1]=num(k); } bulgePoly(o,I_M,v,true); }
        else if(q && q.t==='POLYLINE'){ for(const z of q.verts||[]) v.push(gv(z,10,0),gv(z,20,0),gv(z,42,0)); bulgePoly(o,I_M,v,true); }
        if(o.length>=6){ ring=o; rect=false; } else vpShape++; }
      const ci = B.addClip(ring, rect); if(ci===null){ B.owner=o0; B.blk=b0; return; }
      B.clip = ci; vpF = fz.size ? fz : null; B.band++; B.lastKind=null;
      try { for(const m of model){ if(budget<0) break; try { await emitA(m, Mv, ctx0, 1, prog); } catch(e){ if(e instanceof Cancelled) throw e; errCount++; } if(ctl.due()) await ctl.step(prog, 'ビューポートを展開中…'); } }
      finally { B.clip=-1; vpF=null; B.owner=o0; B.blk=b0; B.band++; B.lastKind=null; }
    }
    for(let q=0; q<list.length; q++){
      const r = list[q];
      if(r.t==='VIEWPORT'){ if(sp.key!=='model') await emitViewport(r, 0.45+0.45*q/list.length); continue; }
      try { const R = resolve(r, ctx0); R.L.count++; await emitA(r, I_M, ctx0, 0, 0.45 + 0.45*q/list.length); }
      catch(e){ if(e instanceof Cancelled) throw e; errCount++; console.warn('entity error', r.t, e); }
      if(ctl.due()) await ctl.step(0.45 + 0.45*q/list.length, '図形を展開中…');
    }
    // 診断
    if(budget < 0) B.warn('err', '図形数が上限（200万）を超えたため、途中までしか表示していません');
    if(errCount) B.warn('warn', `${errCount}件の図形で読込エラーが発生し、表示していません`);
    for(const [nm,path] of xrefs) B.warn('warn', `外部参照「${nm}」は読み込まれていません（参照先: ${path}）`);
    if(missing.size) B.warn('warn', `定義の見つからないブロック ${missing.size}種（${[...missing.keys()].slice(0,5).join('、')}${missing.size>5?' ほか':''}）は表示していません`);
    if(depthHit) B.warn('warn', `ブロックの入れ子が深すぎる（16段超）ため ${depthHit}件を省略しました`);
    const NAMES = {IMAGE:'画像（下敷き）',WIPEOUT:'ワイプアウト',REGION:'リージョン','3DSOLID':'3Dソリッド',BODY:'ボディ',OLE2FRAME:'OLE貼付け',TOLERANCE:'幾何公差',ACAD_PROXY_ENTITY:'プロキシ図形',MESH:'メッシュ',SURFACE:'サーフェス',HELIX:'らせん',UNDERLAY:'下敷き',PDFUNDERLAY:'PDF下敷き',DGNUNDERLAY:'DGN下敷き',DWFUNDERLAY:'DWF下敷き'};
    for(const [t,n] of Object.entries(uns)) B.warn('warn', `未対応の図形 ${NAMES[t]?NAMES[t]+'（'+t+'）':t}：${n}件は表示していません`);
    if(infinite) B.warn('info', `無限線（XLINE/RAY）${infinite}件は、図面の範囲で切って表示しています`);
    if(hatchSimple) B.warn('simp', `模様が細かい／不明なハッチ ${hatchSimple}件は、模様の代わりに半透明の塗りで表示しています（範囲と面積は元のまま）`);
    if(mlineCnt) B.warn('warn', `マルチライン ${mlineCnt}件は線の間隔の情報が無いため、基準線のみ表示しています`);
    if(sp.key!=='model'){ B.warn('info', sp.name+'を表示しています'+(vpCnt?`（ビューポート ${vpCnt}枚にモデル空間の図形を表示）`:'')+'。計測はモデル空間で行ってください');
      if(vpShape) B.warn('warn', `切り抜きの形を読み取れないビューポート ${vpShape}枚は、外接する矩形で表示しています`);
      if(vpSkip) B.warn('warn', `斜めから見た・情報の足りないビューポート ${vpSkip}枚の中身は表示していません`); }
    if(cxLt.size) B.warn('simp', `文字・記号入りの線種（${[...cxLt].slice(0,5).join('、')}）は、記号を省いた破線で表示しています`);
    if(tiltIns) B.warn('warn', `傾いた座標系で挿入されたブロック ${tiltIns}件は、ブロック内の高さを考慮せずに投影しています。位置を確認してください`);
    if(shxCnt) B.warn('info', `CAD専用の文字（SHXフォント）を使った文字 ${shxCnt}件は、別の書体で表示しています。文字の幅や、ほかの図形との重なり方が元の図面と少し違います（内容と基準の位置は同じ）`);
    if(fmtCnt) B.warn('simp', `複数行文字 ${fmtCnt}件は、文字ごとの大きさ・色・書体の違いを簡略にして表示しています`);
    if(islandSel) B.warn('info', `島の扱いが「外側のみ」「無視」のハッチ ${islandSel}件は、その設定どおりの範囲で塗り・面積を計算しています`);
    if(badNum) B.warn('err', `数値として読めない値が ${badNum}箇所ありました。該当する図形は正しく表示されていない可能性があります`);
    if(bad.size) B.warn('err', `必須の値が欠けている、または値の範囲が不正な図形 ${[...bad.values()].reduce((a,b)=>a+b,0)}件（${[...bad].map(([t,n])=>t+':'+n).join('、')}）を表示から除外しました`);
    if(info.badChar) B.warn('warn', `読み取れない文字が ${info.badChar}か所あります（「�」と表示）。地番などの文字が欠けている可能性があります。文字コードを切り替えるか、元の図面と見比べて確認してください`);
    if(B.points.length && H1('$PDMODE')){ B.pd = {mode:parseInt(H1('$PDMODE'))||0, size:parseFloat(H1('$PDSIZE'))||0}; if((B.pd.mode&31)===1 && !(B.pd.mode&96)) B.warn('info', `点 ${B.points.length}個は、図面の設定（点の形：表示なし）により見えません`); }
    if(short.size) B.warn('err', `宣言された頂点・境界などの数と、実際のデータの数が合わない図形 ${[...short.values()].reduce((a,b)=>a+b,0)}件（${[...short].map(([t,n])=>t+':'+n).join('、')}）があります。形や面積が元の図面と違うおそれがあります`);
    if(hatchErr) B.warn('err', `境界を正しく読み取れないハッチが ${hatchErr}件あります（一部の境界を省略）。面積が正しくないおそれがあります`);
    if(gapN) B.warn('warn', `境界が途中で切れているハッチ ${gapN}件があります。切れた部分を直線でつないで表示しています。塗りの範囲と面積が正しくない可能性があります（面積は「参考値」になります）`);
    if(crossN) B.warn('warn', `輪郭どうしが重なっているハッチ ${crossN}件があります。塗りの範囲と面積が正しくない可能性があります（面積は「参考値」になります）`);
    if(hatchMany) B.warn('err', `輪郭が複雑すぎるハッチ ${hatchMany}件は表示していません`);
    if(clipBad) B.warn('warn', `切り抜き（XCLIP）を反映できないブロック ${clipBad}件は、切り抜かずに表示しています。元の図面では隠れている部分が見えている可能性があります`);
    if(clipCnt) B.warn('info', `切り抜き（XCLIP）が設定されたブロック ${clipCnt}件は、枠の中だけを表示しています`);
    if(fitCnt) B.warn('simp', `通過点だけで定義されたスプライン ${fitCnt}件は、通過点を滑らかに結ぶ曲線で補って表示しています。通過点以外の形は元の図面とわずかに違うことがあります`);
    if(arrayCut) B.warn('warn', `配列挿入の上限（500行×500列）を超えた ${arrayCut}個のブロックを省略しました`);
    if(dimSimple) B.warn('simp', `寸法図形 ${dimSimple}件は図形定義（ブロック）が無いため、寸法値と補助点のみ簡易表示しています`);
    if(info.sortents) B.warn('info', '図面の表示順序（前後関係）の設定を反映しました');
  }
  return { hasModel: model.length>0, hasPaper: spaces.length>1, spaces: spaces.map(x=>({key:x.key, name:x.name})), build };
}

