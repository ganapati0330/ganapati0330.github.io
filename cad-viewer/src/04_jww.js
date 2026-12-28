/* =====================================================================
   JWW パーサ（Jw_cad）
   ===================================================================== */
const JW_COLORS = [null,'#00ffff','#ffffff','#00ff00','#ffff00','#ff00ff','#4080ff','#e0e0e0','#ff3030','#ff9ec4'];
const SXF_COLORS = [null,'#000000','#ff0000','#00ff00','#0000ff','#ffff00','#ff00ff','#00ffff','#ffffff','#c00080','#804000','#ff8000','#80ff80','#00c0ff','#9966ff','#c0c0c0','#505050'];
const JW_DASH = {2:[2,1],3:[1,1],4:[0.4,0.6],5:[6,1,0.3,1],6:[10,1.5,0.5,1.5],7:[6,1,0.3,1,0.3,1],8:[10,1.5,0.5,1.5,0.5,1.5],9:[0.5,1]};
const JWW_VERS = [230,300,351,420,600,700,800];      // 読込を確認する版（Jw_cad 2.30〜8.x）
function fmtScale(s){ return (Math.round(s*1000)/1000).toString(); }

async function parseJWW(buf, info, ctl){
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  let p = 0;
  const need = n => { if(p+n > u8.length) throw new Error('ファイルの終わりに達しました'); };
  const u8r = () => { need(1); return u8[p++]; };
  const u16 = () => { need(2); const v=dv.getUint16(p,true); p+=2; return v; };
  const u32 = () => { need(4); const v=dv.getUint32(p,true); p+=4; return v; };
  const f64 = () => { need(8); const v=dv.getFloat64(p,true); p+=8; return v; };
  const skip = n => { need(n); p+=n; };
  let badStr = 0;
  const str = () => { let n=u8r(); if(n===0xFF){ n=u16(); if(n===0xFFFF) n=u32(); } need(n); const s=SJIS.decode(u8.subarray(p,p+n)); p+=n; if(s.includes('\uFFFD')) badStr++; return s; };

  if(new TextDecoder('latin1').decode(u8.subarray(0,8)) !== 'JwwData.') throw new Error('JWWファイルではありません');
  p = 8;
  const ver = u32();
  if(!(ver===230 || (ver>=300 && ver<1000))) throw new Error('対応していないJWWの版です（版番号 '+ver+'）。対応：Jw_cad 2.30、3.00〜。Jw_cadで開いて、DXFか旧い版のJWWで保存し直してください。');
  info.memo = str(); skip(4); skip(4);
  const groups = [];
  for(let g=0; g<16; g++){
    const G = {st:u32(), wl:u32(), sc:f64(), pr:u32(), lay:[], name:''};
    for(let l=0;l<16;l++) G.lay.push({st:u32(), pr:u32(), name:''});
    groups.push(G);
  }
  skip(14*4); skip(5*4); skip(4); skip(4); skip(16); skip(8); skip(4); skip(4); skip(8); skip(16); skip(16);
  for(let g=0;g<16;g++) for(let l=0;l<16;l++) groups[g].lay[l].name = str();
  for(let g=0;g<16;g++) groups[g].name = str();
  skip(8); skip(8); skip(4); skip(8);
  if(ver>=300) skip(16);
  skip(4); skip(8); skip(16); skip(8); skip(16);
  skip(ver>=300 ? 8*28 : 4*24);
  if(ver>=300) skip(24+4+16+8+4);
  skip(80); skip(8); skip(80); skip(160);
  skip(8*16); skip(5*20); skip(4*16);
  skip(44); skip(8); skip(12); skip(40); skip(32); skip(8);
  if(ver>=420){ skip(257*8); for(let k=0;k<257;k++){ str(); skip(16); } skip(33*16); for(let k=0;k<33;k++){ str(); skip(4+80); } }
  skip(10*28); skip(24); skip(8); skip(20); skip(48);
  info.jwwVer = ver; info.groups = groups;
  const badScale = groups.map((G,g)=>[g,G.sc]).filter(([g,sc])=>!(sc>=1e-6 && sc<=1e9));

  const classMap = new Map(); let mapIdx = 1;
  const readCount = () => { const w=u16(); return w===0xFFFF ? u32() : w; };
  const base = () => { const o = {cv:u32(), ps:u8r(), pc:u16()}; o.pw = ver>=351 ? u16() : 0; o.ly=u16(); o.gl=u16(); o.fl=u16(); return o; };
  const sen = () => { const b=base(); return {k:'sen', b, x1:f64(), y1:f64(), x2:f64(), y2:f64()}; };
  const ten = () => { const b=base(); const o={k:'ten', b, x:f64(), y:f64(), kari:u32()}; if(b.ps===100){ o.code=u32(); o.ang=f64(); o.sc=f64(); } return o; };
  const moji = () => { const b=base(); return {k:'moji', b, x1:f64(), y1:f64(), x2:f64(), y2:f64(), shu:u32(), sx:f64(), sy:f64(), sp:f64(), ang:f64(), font:str(), s:str()}; };
  let lazy = false, nulls = 0, refs = 0;
  function readObj(){
    const tag = u16(); let j;
    if(tag===0){ nulls++; return null; }
    if(tag===0xFFFF){ u16(); const len=u16(); need(len); const nm=new TextDecoder('latin1').decode(u8.subarray(p,p+len)); p+=len; classMap.set(mapIdx, nm); j=mapIdx; mapIdx++; }
    else if(tag===0x7FFF){ j = u32() & 0x7FFFFFFF; }
    else if(tag & 0x8000){ j = tag & 0x7FFF; }
    else { refs++; return null; }
    const cls = classMap.get(j); if(!cls) throw new Error('クラス情報が不正です');
    mapIdx++;
    switch(cls){
      case 'CDataSen': return sen();
      case 'CDataEnko': { const b=base(); return {k:'enko', b, cx:f64(), cy:f64(), r:f64(), sa:f64(), aa:f64(), tilt:f64(), ratio:f64(), full:u32()}; }
      case 'CDataTen': return ten();
      case 'CDataMoji': return moji();
      case 'CDataSolid': { const b=base(); const o={k:'solid', b, q:[f64(),f64(),f64(),f64(),f64(),f64(),f64(),f64()]}; if(b.pc===10) o.rgb=u32(); return o; }
      case 'CDataBlock': { const b=base(); return {k:'block', b, x:f64(), y:f64(), sx:f64(), sy:f64(), ang:f64(), num:u32()}; }
      case 'CDataSunpou': {
        const b=base(); const o={k:'sunpou', b, line:sen(), text:moji(), parts:[]};
        if(ver>=420){ u16(); o.parts.push(sen(), sen()); for(let k=0;k<4;k++) o.parts.push(ten()); }
        return o;
      }
      case 'CDataList': {
        const b=base(); const num=u32(); u32(); u32(); const name=str();
        const n = readCount(), ents=[]; if(lazy){ lazy=false; return {k:'list', b, num, name, ents, pend:n}; }
        for(let k=0;k<n;k++){ const e=readObj(); if(e) ents.push(e); }
        return {k:'list', b, num, name, ents};
      }
      default: throw new Error('未対応のデータ種類「'+cls+'」');
    }
  }
  const ents = [], blocks = new Map(), diag = [];
  let declared = 0;
  if(!JWW_VERS.includes(ver)) diag.push(['warn', `動作を確認していない版のJWWです（版番号 ${ver}）。寸法などと照らし合わせて確認してください`]);
  try {
    declared = readCount();
    for(let k=0;k<declared;k++){ const e=readObj(); if(e) ents.push(e); if((k & 255)===255) await ctl.step(0.1+0.4*k/declared, '図面を解析中…'); }
    try { const nb = readCount(); for(let k=0;k<nb;k++){ lazy = true; const e=readObj(); lazy = false; if(!e || e.k!=='list') continue;
        blocks.set(e.num, e);     // 途中で切れていても、読めた分は表示する
        for(let q=0;q<e.pend;q++){ const c=readObj(); if(c) e.ents.push(c); if((q & 255)===255 && ctl.due()) await ctl.step(0.5, 'ブロック定義を解析中…'); } } }
    catch(e){ if(e instanceof Cancelled) throw e; diag.push(['err','ブロック定義の一部を読めませんでした（'+e.message+'）。ブロック図形が欠けている可能性があります']); }
  } catch(e){
    if(e instanceof Cancelled) throw e;
    diag.push(['err', `図形データの途中で解析を終了しました（${ents.length} / ${declared}件、${e.message}）。図面の一部が表示されていません`]);
  }

  if(badStr) diag.push(['warn', `読み取れない文字を含む文字列が ${badStr}件あります（「�」と表示）。地番などの文字が欠けている可能性があります。元の図面と見比べて確認してください`]);
  if(ver < 700 && u8.length - p > 0 && !diag.some(d=>d[0]==='err')) diag.push(['info', `図形データの後ろに、このソフトでは解釈しないデータが ${u8.length-p}バイトあります`]);
  if(refs) diag.push(['err', `読み取れない形で記録された図形が ${refs}件あります。図面の一部が欠けています`]);
  if(nulls) diag.push(['err', `中身の無い図形データが ${nulls}件あります。図面の一部が欠けているおそれがあります`]);
  async function build(space, B, ctl){
    for(const [lv,m] of diag) B.warn(lv,m);
    const usedG = new Set(ents.map(e=>e.b.gl&15));
    const bs = badScale.filter(([g])=>usedG.has(g));
    if(bs.length) B.warn('err', `縮尺の値が不正なレイヤグループがあります（${bs.map(([g,sc])=>g.toString(16).toUpperCase()+':'+sc).join('、')}）。実寸の計測はできません`);
    const hx = v => v.toString(16).toUpperCase(), Lmap = new Map();
    function getL(g, l){
      g &= 15; l &= 15;
      const key = hx(g)+'-'+hx(l);
      let L = Lmap.get(key);
      if(!L){
        const G = groups[g], ly = G.lay[l];
        L = B.layer(key, '#ffffff', G.st!==0 && ly.st!==0);
        L.label = key + (ly.name ? ' '+ly.name : '');
        L.group = '['+hx(g)+'] '+(G.name||'')+'  1/'+fmtScale(G.sc);
        L.gi = g;
        Lmap.set(key, L);
      }
      return L;
    }
    const colorOf = (pc, rgb) => {
      if(pc===10 && rgb!=null) return '#'+[rgb&255,(rgb>>8)&255,(rgb>>16)&255].map(v=>v.toString(16).padStart(2,'0')).join('');
      if(pc>100) return SXF_COLORS[pc-100] || '#ffffff';
      return JW_COLORS[pc] || '#ffffff';
    };
    const dashOf = ps => { const pat = JW_DASH[ps]; if(!pat && ps!==1 && ps<100) ltUnk.add(ps); return pat ? B.dash('JW'+ps, pat) : ''; };
    const NAMES = {sen:'線',enko:'円弧',ten:'点',moji:'文字',solid:'ソリッド',sunpou:'寸法',block:'ブロック'};
    const ltUnk = new Set(); let circSolid = 0, ptSym = 0, missingBlk = 0, depthHit = 0, errCnt = 0, budget = 2e6;
    const bad = new Map(), fin = (...a) => a.every(v=>Number.isFinite(v) && Math.abs(v) < 1e12);
    /* 値の範囲の検証（DXFと同じ考え方）。満たさない図形は表示せず、読込異常として件数を示す */
    function valid(e){
      if(e.b.gl > 15 || e.b.ly > 15) return false;
      switch(e.k){
        case 'sen': return fin(e.x1,e.y1,e.x2,e.y2);
        case 'enko': return fin(e.cx,e.cy,e.r,e.sa,e.aa,e.tilt,e.ratio) && e.r > 0 && e.ratio > 0 && e.ratio < 1e6 && Math.abs(e.sa) <= 1e6 && Math.abs(e.aa) <= 1e6 && Math.abs(e.tilt) <= 1e6 && (e.full || e.aa !== 0);
        case 'ten': return fin(e.x,e.y);
        case 'moji': return fin(e.x1,e.y1,e.x2,e.y2,e.sx,e.sy,e.ang) && e.sy >= 0;
        case 'solid': return e.b.ps >= 101 || fin(...e.q);
        case 'block': return fin(e.x,e.y,e.sx,e.sy,e.ang) && e.sx !== 0 && e.sy !== 0;
        case 'sunpou': return valid(e.line);
      } return true;
    }
    const weights = new Map(), weight = (blk, d) => { if(!blk || d>16) return 0; const w0=weights.get(blk); if(w0!=null) return w0; weights.set(blk,0); let w=blk.ents.length; for(const m of blk.ents) if(m.k==='block') w += weight(blocks.get(m.num), d+1); w=Math.min(w,1e12); weights.set(blk,w); return w; };
    async function emitA(e, M, depth, prog){
      const blk = e.k==='block' && valid(e) ? blocks.get(e.num) : null;
      if(!blk || depth>16 || weight(blk,0) < 1500){ emit(e, M, null, depth); return; }
      const L = getL(e.b.gl, e.b.ly), own=B.owner, bk=B.blk, Mi = mMul(M, mMul(mT(e.x,e.y), mMul(mR(e.ang), mS(e.sx, e.sy))));
      B.owner = own.concat([L]); B.blk = bk.concat([blk.name||('#'+e.num)]);
      try { for(const m of blk.ents){ if(budget < 0) break; await emitA(m, Mi, depth+1, prog); if(ctl.due()) await ctl.step(prog, '図形を展開中…'); } } finally { B.owner=own; B.blk=bk; }
    }
    function emit(e, M, Lp, depth, E0){
      if(budget-- < 0) return;
      if(!valid(e)){ const n=NAMES[e.k]||e.k; bad.set(n,(bad.get(n)||0)+1); return; }
      if(e.k==='solid' && e.b.ps >= 101){ circSolid++; return; }     // 円・円環のソリッド（未対応）
      const L = Lp || getL(e.b.gl, e.b.ly);
      const c = colorOf(e.b.pc, e.rgb), d = dashOf(e.b.ps), lw = e.b.pw > 16 ? Math.min(2, e.b.pw/100) : e.b.pw > 1 ? e.b.pw*0.1 : 0;      // 線幅：16以下はドット数、それより大きい値は 1/100mm
      const E = E0 || (e.k!=='block' && e.k!=='sunpou' ? B.ent(NAMES[e.k]||e.k, L) : null);
      switch(e.k){
        case 'sen': { const a=[]; pushPt(a,M,e.x1,e.y1); pushPt(a,M,e.x2,e.y2); B.poly(E,c,d,lw,a,false); break; }
        case 'enko': {
          let a0 = e.sa, a1 = e.sa + e.aa;
          const full = !!e.full || Math.abs(Math.abs(e.aa)-2*Math.PI)<1e-9;
          if(full){ a0=0; a1=2*Math.PI; }
          const ratio = e.ratio, a=[], k=simScale(M);
          const circ = Math.abs(ratio-1)<1e-12, ct=Math.cos(e.tilt), st=Math.sin(e.tilt), l2=(x,y)=>[M[0]*x+M[2]*y, M[1]*x+M[3]*y], U=l2(e.r*ct,e.r*st), V=l2(-e.r*ratio*st,e.r*ratio*ct);
          pushArc(a,M,e.cx,e.cy,e.r,e.r*ratio,e.tilt,a0,a1);
          if(full) a.length -= 2;
          if(k && circ){ E.exact=true; E.len = e.r*Math.abs(a1-a0)*k; if(full) E.area = Math.PI*e.r*e.r*k*k; }
          if(!circ || !k) E.t = '楕円弧'; else E.r = e.r*k;
          if(!circ || !k) drawCurve(B,E,c,d,lw,ellCurve(M[0]*e.cx+M[2]*e.cy+M[4],M[1]*e.cx+M[3]*e.cy+M[5],U[0],U[1],V[0],V[1],Math.min(a0,a1),Math.max(a0,a1)),full,{nosnapPts:full});
          else B.poly(E,c,d,lw,a,full,{curve:true, nosnapPts: full, arc: circ ? regArc(B,M,e.cx,e.cy,e.r,e.tilt+a0,a1-a0) : -1});
          B.snap(M[0]*e.cx+M[2]*e.cy+M[4], M[1]*e.cx+M[3]*e.cy+M[5], E.P, 1, E.id); break;
        }
        case 'ten': if(e.b.ps===100) ptSym++; B.point(E,c, M[0]*e.x+M[2]*e.y+M[4], M[1]*e.x+M[3]*e.y+M[5]); break;
        case 'moji': {
          const s = e.s.replace(/\r/g,''); if(!s.trim()) break;
          const h = (e.sy || 2.5) * 0.87;
          const wx = M[0]*e.x1+M[2]*e.y1+M[4], wy = M[1]*e.x1+M[3]*e.y1+M[5];
          const wx2 = M[0]*e.x2+M[2]*e.y2+M[4], wy2 = M[1]*e.x2+M[3]*e.y2+M[5];
          const sc = Math.sqrt(Math.abs(M[0]*M[3]-M[1]*M[2])) || 1, fit = Math.hypot(wx2-wx, wy2-wy);
          const rot = fit > 1e-9 ? Math.atan2(wy2-wy, wx2-wx) : e.ang*Math.PI/180;
          B.text(E, c, {x:wx, y:wy, h:h*sc, rot, lines:[s], ha:0, va:0, fit: fit>1e-9 ? fit : 0});
          break;
        }
        case 'solid': {
          const q=e.q, P=[[q[0],q[1]],[q[4],q[5]],[q[6],q[7]],[q[2],q[3]]];
          const cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4, cy=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4;
          P.sort((u,v)=>Math.atan2(u[1]-cy,u[0]-cx)-Math.atan2(v[1]-cy,v[0]-cx));
          const a=[]; for(const [x,y] of P) pushPt(a,M,x,y);
          B.fill(E, c, 1, [a], false); B.pickRing(E,a,false); E.fillR=[a]; E.closed=true; E.area=Math.abs(ringSignedArea(a)); E.len=flatLen(a,true); break;
        }
        case 'sunpou': {
          const Ed = B.ent('寸法', L);
          emit(e.line, M, L, depth, Ed); emit(e.text, M, L, depth, Ed);
          for(const s of e.parts) if(s.k==='sen') emit(s,M,L,depth,Ed);
          Ed.exact = true; Ed.dim = true; { const z=e.line; Ed.len = Math.hypot(M[0]*(z.x2-z.x1)+M[2]*(z.y2-z.y1), M[1]*(z.x2-z.x1)+M[3]*(z.y2-z.y1)); }     // 長さは寸法線だけ（補助線は含めない）
          break;
        }
        case 'block': {
          const blk = blocks.get(e.num); if(!blk){ missingBlk++; break; }
          if(depth>16){ depthHit++; break; }
          const Mi = mMul(M, mMul(mT(e.x,e.y), mMul(mR(e.ang), mS(e.sx||1, e.sy||1))));
          B.owner.push(L); B.blk.push(blk.name||('#'+e.num));
          try { for(const m of blk.ents){ if(budget < 0) break; emit(m, Mi, null, depth+1); } } finally { B.owner.pop(); B.blk.pop(); }
          break;
        }
      }
    }
    for(let q=0;q<ents.length;q++){
      const e = ents[q];
      try { const L = getL(e.b.gl, e.b.ly); L.count++; B.types[NAMES[e.k]||e.k] = (B.types[NAMES[e.k]||e.k]||0)+1; await emitA(e, I_M, 0, 0.5+0.4*q/ents.length); }
      catch(err){ if(err instanceof Cancelled) throw err; errCnt++; console.warn('jww entity', err); }
      if(ctl.due()) await ctl.step(0.5+0.4*q/ents.length, '図形を展開中…');
    }
    if(bad.size) B.warn('err', `値の範囲が不正な図形 ${[...bad.values()].reduce((a,b)=>a+b,0)}件（${[...bad].map(([t,n])=>t+':'+n).join('、')}）を表示から除外しました`);
    if(budget < 0) B.warn('err', '図形数が上限（200万）を超えたため、途中までしか表示していません');
    if(ltUnk.size) B.warn('simp', `このソフトで対応していない線種（番号 ${[...ltUnk].sort((a,b)=>a-b).join('、')}）は、実線で表示しています`);
    if(ptSym) B.warn('simp', `特殊な記号の点 ${ptSym}個は、通常の点で表示しています（位置は正しい値です）`);
    if(circSolid) B.warn('warn', `円・扇形の塗り（円ソリッド）${circSolid}件は未対応のため、表示していません`);
    if(missingBlk) B.warn('warn', `定義の見つからないブロック ${missingBlk}件は表示していません`);
    if(depthHit) B.warn('warn', `ブロックの入れ子が深すぎる（16段超）ため ${depthHit}件を省略しました`);
    if(errCnt) B.warn('warn', `${errCnt}件の図形で展開エラーが発生し、表示していません`);
    const used = new Set(ents.map(e=>e.b.gl&15)); const scs = new Set([...used].map(g=>groups[g].sc));
    if(scs.size > 1) B.warn('info', `縮尺の異なるレイヤグループが ${scs.size}種類あります（${[...used].sort((a,b)=>a-b).map(g=>'['+hx(g)+'] 1/'+fmtScale(groups[g].sc)).join('、')}）。計測は図形のグループの縮尺で換算します`);
  }
  const gcount = new Array(16).fill(0); for(const e of ents) gcount[e.b.gl&15]++;
  return { hasModel:true, hasPaper:false, spaces:[{key:'model',name:'モデル空間'}], build, groups, gcount };
}

