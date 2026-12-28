/* =====================================================================
   Builder：各形式のパーサが出力する描画プリミティブ・図形情報を集約
   ===================================================================== */
const SEG_MAX = 4000000;
/* 格子索引（セル番号→要素番号を連続した型付き配列に格納。線分は通過するセルを漏れなくたどる） */
const CELL_N = 32768+1024;
class CellIndex {
  constructor(x0, y0, cs){ this.x0=x0; this.y0=y0; this.cs=cs; this.n=0; this.ka=new Int32Array(1024); this.va=new Int32Array(1024); this.wide=[]; this.map=null; }
  cell(v, o){ const c = Math.floor((v-o)/this.cs); return c < 0 ? 0 : c >= CELL_N ? CELL_N-1 : c; }
  _put(cx, cy, v){ if(this.n === this.ka.length){ const k=new Int32Array(this.n*2), w=new Int32Array(this.n*2); k.set(this.ka); w.set(this.va); this.ka=k; this.va=w; } this.ka[this.n]=cx*CELL_N+cy; this.va[this.n++]=v; }
  addPoint(x, y, v){ this._put(this.cell(x,this.x0), this.cell(y,this.y0), v); }
  addSeg(ax, ay, bx, by, v){
    let cx=this.cell(ax,this.x0), cy=this.cell(ay,this.y0); const ex=this.cell(bx,this.x0), ey=this.cell(by,this.y0);
    const span = Math.abs(ex-cx)+Math.abs(ey-cy);
    if(span > 6000){ this.wide.push(v); return; }           // 非常に長い線は常に候補にする
    if(span === 0){ this._put(cx,cy,v); return; }
    const lim = CELL_N-1, edge = c => c<=0 || c>=lim;
    if((edge(cx)||edge(cy)||edge(ex)||edge(ey))){ this.wide.push(v); return; }
    const dx=bx-ax, dy=by-ay, sx=dx>0?1:-1, sy=dy>0?1:-1, tdx=dx?Math.abs(this.cs/dx):Infinity, tdy=dy?Math.abs(this.cs/dy):Infinity;
    let tx = dx ? ((this.x0+(cx+(sx>0?1:0))*this.cs)-ax)/dx : Infinity, ty = dy ? ((this.y0+(cy+(sy>0?1:0))*this.cs)-ay)/dy : Infinity;
    this._put(cx,cy,v);
    for(let k=0;k<span;k++){ if(cx===ex) { cy+=sy; } else if(cy===ey) { cx+=sx; } else if(tx < ty){ cx+=sx; tx+=tdx; } else { cy+=sy; ty+=tdy; } this._put(cx,cy,v); }
  }
  addArc(A, v){   // 円弧からのずれがセルの2%以下になるように分けて登録
    const st = Math.sqrt(0.16*this.cs/A[2]), m = Math.max(2, Math.ceil(Math.abs(A[4])/Math.min(st, 0.8)));
    if(m > 20000){ this.wide.push(v); return; }
    let x=A[0]+A[2]*Math.cos(A[3]), y=A[1]+A[2]*Math.sin(A[3]);
    for(let i=1;i<=m;i++){ const t=A[3]+A[4]*i/m, u=A[0]+A[2]*Math.cos(t), w=A[1]+A[2]*Math.sin(t); this.addSeg(x,y,u,w,v); x=u; y=w; }
  }
  async build(ctl){
    const n=this.n, m=new Map(); let g=0; const slot=new Int32Array(n);
    for(let i=0;i<n;i++){ let j=m.get(this.ka[i]); if(j===undefined){ j=g++; m.set(this.ka[i], j); } slot[i]=j; if((i&16383)===0 && ctl.due()) await ctl.step(0.98,'索引を作成中…'); }
    const st=new Int32Array(g+1); for(let i=0;i<n;i++) st[slot[i]+1]++; for(let j=0;j<g;j++) st[j+1]+=st[j];
    const at=st.slice(0,g), it=new Int32Array(n); for(let i=0;i<n;i++) it[at[slot[i]]++]=this.va[i];
    this.map=m; this.st=st; this.it=it; this.wide=[...new Set(this.wide)]; this.ka=this.va=null;
  }
  /* 範囲 (x±r, y±r) にかかる要素番号を重複なく fn へ渡す。範囲が広すぎるときは false */
  query(x, y, r, fn){
    const q=r+this.cs*0.03, a=this.cell(x-q,this.x0), b=this.cell(x+q,this.x0), c=this.cell(y-q,this.y0), d=this.cell(y+q,this.y0);
    if((b-a+1)*(d-c+1) > 40000) return false;     // 主要部が画面上で100px程度より小さく縮小されているとき
    const seen = (a===b && c===d) ? null : new Set(); let last=-1;
    for(let i=a;i<=b;i++) for(let j=c;j<=d;j++){ const k=this.map.get(i*CELL_N+j); if(k===undefined) continue;
      for(let z=this.st[k];z<this.st[k+1];z++){ const v=this.it[z]; if(v===last) continue; last=v; if(seen){ if(seen.has(v)) continue; seen.add(v); } fn(v); } }
    for(const v of this.wide) fn(v);
    return true;
  }
}
class Builder {
  constructor(){
    this.layers = new Map(); this.paths = new Map(); this.pathList = [];
    this.bk = new Map(); this.texts = []; this.points = []; this.ents = [];
    this.owner = []; this.blk = [];
    this.px = []; this.py = []; this.pp = []; this.pk = []; this.pe = [];  // スナップ点 x,y,path,種類,図形ID
    this.sg = []; this.se = []; this.sf = []; this.sa = []; this.segFull = false; // 線分 / 図形ID / フラグ(1曲線 2スナップ対象外) / 円弧ID
    this.arcs = [];                                                       // 厳密な円弧 [cx,cy,r,a0,sweep]
    this.bb = [Infinity,Infinity,-Infinity,-Infinity];
    this.types = {}; this.uns = {}; this.prims = 0; this.dashes = new Map();
    this.diag = []; this.status = 'ok'; this.bad = 0; this.inf = []; this.masks = []; this.clip = -1; this.clips = []; this.curves = [];
    this.band = 0; this.lastKind = null; this.lastFill = null;            // 描画順序（塗りと線・塗り同士の前後関係）
  }
  warn(lv, msg){ this.diag.push({lv, msg}); if(lv==='err') this.status='err'; else if(lv==='warn' && this.status!=='err') this.status='partial'; else if(lv==='simp' && this.status==='ok') this.status='simple'; }
  /* 切り抜き枠を登録。親の枠があれば重ね合わせる。範囲が空なら null */
  addClip(ring, rect){
    let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity; for(let i=0;i<ring.length;i+=2){ if(!Number.isFinite(ring[i])||!Number.isFinite(ring[i+1])) return null; a=Math.min(a,ring[i]);c=Math.max(c,ring[i]);b=Math.min(b,ring[i+1]);d=Math.max(d,ring[i+1]); }
    const o = this.clip>=0 ? this.clips[this.clip] : null, q = o ? [Math.max(a,o[0]),Math.max(b,o[1]),Math.min(c,o[2]),Math.min(d,o[3])] : [a,b,c,d]; if(!(q[2]>q[0] && q[3]>q[1])) return null;
    q.rs = (o ? o.rs : []).concat(rect ? [] : [Float64Array.from(ring)]); return this.clips.push(q)-1;
  }
  layer(name, color, vis){
    let L = this.layers.get(name);
    if(!L){ L = {name, label:name, color:color||'#ffffff', vis: vis!==false, vis0: vis!==false, count:0, idx:this.layers.size, group:null,
      bb:[Infinity,Infinity,-Infinity,-Infinity]}; this.layers.set(name, L); }
    return L;
  }
  path(L){
    let ls = this.owner.length ? this.owner.concat([L]) : [L];
    ls = ls.filter((l,i)=>ls.indexOf(l)===i);
    const key = ls.map(l=>l.idx).join(',');
    let P = this.paths.get(key);
    if(!P){ P = {ls, leaf:L, idx:this.pathList.length, vis:true}; this.paths.set(key,P); this.pathList.push(P); }
    return P;
  }
  ent(t, L){
    const E = {clip:this.clip, band:0, id:this.ents.length, t, P:this.path(L), len:0, area:null, closed:false, exact:false, curve:false, geo:[], n:0,
      blk: this.blk.length ? this.blk.join(' › ') : ''};
    this.ents.push(E); return E;
  }
  addArc(cx, cy, r, a0, sw){ if(![cx,cy,r,a0,sw].every(Number.isFinite) || !(r>0)) return -1; this.arcs.push([cx,cy,r,a0,sw]); return this.arcs.length-1; }
  _ext(x,y,P){ if(this.clip>=0){ const c=this.clips[this.clip]; x=Math.max(c[0],Math.min(c[2],x)); y=Math.max(c[1],Math.min(c[3],y)); } const b=this.bb; if(x<b[0])b[0]=x; if(y<b[1])b[1]=y; if(x>b[2])b[2]=x; if(y>b[3])b[3]=y;
    for(const L of P.ls){ const c=L.bb; if(x<c[0])c[0]=x; if(y<c[1])c[1]=y; if(x>c[2])c[2]=x; if(y>c[3])c[3]=y; } }
  _kind(k, c){ if(this.lastKind && (this.lastKind!==k || (k==='f' && c!==this.lastFill))) this.band++; this.lastKind = k; if(k==='f') this.lastFill = c; }
  _bucket(kind, P, c, d, lw, ww, cv){
    const k = this.clip+'\u0001'+this.band+'\u0001'+kind+'\u0001'+P.idx+'\u0001'+c+'\u0001'+(d||'')+'\u0001'+(lw||0)+'\u0001'+(ww||0)+(cv?'c':'');
    let b = this.bk.get(k);
    if(!b){ b = {clip:this.clip, band:this.band, kind, P, c, d:d||'', lw:lw||0, ww:ww||0, items:[]}; this.bk.set(k,b); }
    return b;
  }
  snap(x,y,P,kind,eid){ this.px.push(x); this.py.push(y); this.pp.push(P.idx); this.pk.push(kind||0); this.pe.push(eid==null?-1:eid); }
  _seg(x1,y1,x2,y2,E,f,a){
    if(this.segFull) return;
    if(this.se.length >= SEG_MAX){ this.segFull = true; return; }
    this.sg.push(x1,y1,x2,y2); this.se.push(E.id); this.sf.push(f); this.sa.push(a==null?-1:a);
  }
  _finite(a){ for(let i=0;i<a.length;i++) if(!Number.isFinite(a[i])) { this.bad++; return false; } return true; }
  /* 折れ線。pts：ワールド座標のフラット配列。
     o: {snapVerts, curve, sf(区間ごとの曲線フラグ), sa(区間ごとの円弧ID), arc(全区間の円弧ID), nosnap, ww(ワールド幅)} */
  poly(E, c, d, lw, pts, closed, o){
    o = o || {};
    const n = pts.length; if(n < 4) return;
    if(!this._finite(pts)) return;
    for(let i=0;i<n;i+=2) this._ext(pts[i],pts[i+1],E.P);
    for(const a of o.sa ? new Set(o.sa) : [o.arc]) if(a>=0) for(const q of arcExt(this.arcs[a])) this._ext(q[0],q[1],E.P);      // 円弧のふくらみの頂点（折れ線の頂点だけでは、範囲がわずかに小さくなる）
    this._kind('s');
    const it = {p: Float64Array.from(pts), cl: closed?1:0};
    if(o.sa && o.sa.some(a=>a>=0)) it.sa = Int32Array.from(o.sa); else if(o.arc!=null && o.arc>=0) it.arc = o.arc;
    if(o.cv != null) it.cv = o.cv;
    this._bucket('s', E.P, c, d, lw, o.ww, o.cv != null).items.push(it); E.geo.push(it); E.n += n/2; E.band = this.band;
    this.prims++;
    if(o.curve) E.curve = true;
    if(!E.exact) E.len += flatLen(pts, closed);
    if(closed) E.closed = true;
    const base = (o.curve?1:0) | (o.nosnap?2:0) | (o.cv!=null?4:0);
    const ns = n/2 - 1 + (closed?1:0);
    for(let s=0;s<ns;s++){
      const i=s*2, j=((s+1)%(n/2))*2;
      const a = o.sa ? o.sa[s] : (o.arc!=null ? o.arc : -1);
      this._seg(pts[i],pts[i+1],pts[j],pts[j+1],E, base | (o.sf ? (o.sf[s]?1:0) : 0), a);
    }
    if(o.nosnap || o.nosnapPts) return;
    if(o.snapVerts){ for(let i=0;i<n;i+=2) if(!o.sf || i===0 || i===n-2 || !(o.sf[i/2-1] && o.sf[i/2])) this.snap(pts[i],pts[i+1],E.P,0,E.id); }
    else { this.snap(pts[0],pts[1],E.P,0,E.id); if(!closed) this.snap(pts[n-2],pts[n-1],E.P,0,E.id); }
  }
  /* ハッチ模様などの線分群（描画のみ・選択用） */
  segs(E, c, d, lw, sp){
    if(sp.length < 4 || !this._finite(sp)) return;
    for(let i=0;i<sp.length;i+=2) this._ext(sp[i],sp[i+1],E.P);
    this._kind('s');
    const it = {p: Float64Array.from(sp), sg:1};
    this._bucket('s', E.P, c, d, lw).items.push(it); E.geo.push(it); E.band = this.band;
    for(let i=0;i<sp.length;i+=4) this._seg(sp[i],sp[i+1],sp[i+2],sp[i+3],E,3);
    this.prims++;
  }
  /* 選択・スナップ用の輪郭（描画しない） */
  pickRing(E, r, nosnap, sa){
    const n=r.length/2;
    for(let s=0;s<n;s++){ const i=s*2, j=((s+1)%n)*2; this._seg(r[i],r[i+1],r[j],r[j+1],E, (nosnap?2:0)|(sa&&sa[s]>=0?1:0), sa?sa[s]:-1); }
    if(!nosnap) for(let i=0;i<r.length;i+=2) this.snap(r[i],r[i+1],E.P,0,E.id);
  }
  /* 曲線の輪郭を選択対象として登録（描画しない） */
  pickCurve(E, C){ const p=C.p, s0=this.se.length; for(let i=0;i+1<C.ts.length;i++) this._seg(p[2*i],p[2*i+1],p[2*i+2],p[2*i+3],E,7); C.s0=s0; C.ns=this.se.length-s0; C.cl=true; this.curves.push(C); (E.hcv=E.hcv||[]).push(C); }
  fill(E, c, alpha, rings, evenodd, deco, dep, cvs){
    const rs = [], rev = [];
    for(const r of rings){ if(r.length<6) continue; if(!this._finite(r)) continue;
      for(let i=0;i<r.length;i+=2) this._ext(r[i],r[i+1],E.P); rs.push(Float64Array.from(r)); }
    if(!rs.length) return;
    // 向きをそろえる：外周＝反時計回り、穴（島の内側）＝時計回り → nonzero 規則で塗る
    if(evenodd && (!dep || dep.length !== rs.length)) dep = ringDepths(rs);
    rs.forEach((r,i)=>{ const depth = evenodd && dep ? dep[i] : 0;
      const want = depth%2 ? -1 : 1; if(Math.sign(ringSignedArea(r)) === -want){ reverseRing(r); rev[i] = true; } });
    const key = c+'@'+alpha;
    this._kind('f', key);
    const it = {rs}; if(cvs && cvs.length === rs.length && cvs.some(C=>C)){ it.cvs = cvs; it.rev = rev; }     // 曲線の輪郭
    this._bucket('f', E.P, key, '', 0, 0, !!it.cvs).items.push(it); E.band = this.band; if(!deco) E.geo.push(it);   // deco：太さの表現など、計測に使わない塗り
    this.prims++;
  }
  text(E, c, o){
    if(!o.lines || !o.lines.length) return;
    if(!(o.h>0) || !Number.isFinite(o.x) || !Number.isFinite(o.y) || !Number.isFinite(o.rot)){ this.bad++; return; }
    this._ext(o.x,o.y,E.P); if(o.h>0) this._ext(o.x-Math.sin(o.rot||0)*o.h, o.y+Math.cos(o.rot||0)*o.h, E.P); o.P=E.P; o.c=c; o.e=E.id; o.band=this.band; o.clip=this.clip; E.band=this.band; this.texts.push(o); E.text = o.lines.join(' ');
  }
  point(E, c, x, y){
    if(!Number.isFinite(x)||!Number.isFinite(y)){ this.bad++; return; }
    this._ext(x,y,E.P); this.points.push({clip:this.clip,x,y,P:E.P,c,e:E.id,band:this.band}); this.snap(x,y,E.P,2,E.id); E.pt=[x,y]; E.band = this.band;
  }
  mask(E, ring){ let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity; for(let i=0;i<ring.length;i+=2){ a=Math.min(a,ring[i]);c=Math.max(c,ring[i]);b=Math.min(b,ring[i+1]);d=Math.max(d,ring[i+1]); }
    this.masks.push({r:Float64Array.from(ring), bb:[a,b,c,d], band:this.band, P:E.P, clip:this.clip}); }
  dash(key, arr){ if(!this.dashes.has(key)) this.dashes.set(key, arr); return key; }

  /* 描画用データに確定（タイル分割＋Path2D生成、索引作成） */
  async finalize(ctl){
    if(this.inf.length){   // 無限線：図面の範囲（少し外まで）で切る
      const has = this.bb[2]>=this.bb[0], b0 = has ? this.bb.slice() : [-100,-100,100,100], sz = Math.max(b0[2]-b0[0], b0[3]-b0[1], 1);
      let lost = 0; const b1 = b0.slice(); for(const f of this.inf) if(f.x>b0[0]-sz && f.x<b0[2]+sz && f.y>b0[1]-sz && f.y<b0[3]+sz){ b1[0]=Math.min(b1[0],f.x); b1[1]=Math.min(b1[1],f.y); b1[2]=Math.max(b1[2],f.x); b1[3]=Math.max(b1[3],f.y); }   // 通過点が近くにあれば、それも範囲に含める
      for(let i=0;i<4;i++) b0[i]=b1[i];
      const m = Math.max(b0[2]-b0[0], b0[3]-b0[1], 1)*0.1, q=[b0[0]-m,b0[1]-m,b0[2]+m,b0[3]+m];
      const lbb = [...this.layers.values()].map(L=>L.bb.slice()), Ls=[...this.layers.values()];
      for(const f of this.inf){ let t0=f.ray?0:-Infinity, t1=Infinity, ok=true;
        for(const [p,d,a,b] of [[f.x,f.ux,q[0],q[2]],[f.y,f.uy,q[1],q[3]]]){ if(Math.abs(d)<1e-300){ if(p<a||p>b) ok=false; } else { let u=(a-p)/d,v=(b-p)/d; if(u>v)[u,v]=[v,u]; t0=Math.max(t0,u); t1=Math.min(t1,v); } }
        if(!ok || !(t1>t0)){ lost++; continue; } this.poly(f.E, f.c, f.d, f.lw, [f.x+f.ux*t0,f.y+f.uy*t0,f.x+f.ux*t1,f.y+f.uy*t1], false, {nosnapPts:true}); f.E.len=0; f.E.band=f.band; }
      if(lost) this.warn('info', `無限線 ${lost}件は、図面の範囲を通らないため表示していません`);
      if(has){ this.bb = b1; Ls.forEach((L,i)=>{ if(lbb[i][2]>=lbb[i][0]) L.bb = lbb[i]; }); }
    }
    if(!(this.bb[2]>=this.bb[0])) this.bb=[0,0,1,1];
    const [x0,y0,x1,y1] = this.bb;
    const W = Math.max(x1-x0, 1e-9), H = Math.max(y1-y0, 1e-9), G = 16;
    const tileOf = (x,y) => Math.min(G-1,Math.max(0,Math.floor((x-x0)/W*G)))*G + Math.min(G-1,Math.max(0,Math.floor((y-y0)/H*G)));
    const chunks = []; ctl = ctl || makeCtl();
    for(const b of this.bk.values()){
      const tiles = new Map();
      for(const it of b.items){ const p = it.p || it.rs[0]; const t = tileOf(p[0],p[1]); let a = tiles.get(t); if(!a || a.length >= 4000){ if(a) tiles.set('f'+tiles.size, a); a=[]; tiles.set(t,a); } a.push(it); }
      for(const arr of tiles.values()){
        let bx0=Infinity,by0=Infinity,bx1=-Infinity,by1=-Infinity;
        const scan = p => { for(let i=0;i<p.length;i+=2){ const x=p[i],y=p[i+1]; if(x<bx0)bx0=x; if(x>bx1)bx1=x; if(y<by0)by0=y; if(y>by1)by1=y; } };
        for(const it of arr){ if(it.p) scan(it.p); else it.rs.forEach(scan); }
        const ox = bx0, oy = by0, path = new Path2D();
        const add = (p, cl) => { path.moveTo(p[0]-ox, p[1]-oy); for(let i=2;i<p.length;i+=2) path.lineTo(p[i]-ox, p[i+1]-oy); if(cl) path.closePath(); };
        const arcs = this.arcs;
        const addArcs = (it) => {   // 区間ごとの円弧IDに従い、円弧部分は arc() で描く
          const p = it.p, n = p.length/2, ns = n-1+(it.cl?1:0), sa = it.sa;
          path.moveTo(p[0]-ox, p[1]-oy);
          for(let s=0; s<ns; ){
            const a = sa ? sa[s] : it.arc;
            if(a >= 0){ let e = s; while(e+1<ns && (sa ? sa[e+1] : it.arc)===a) e++;
              const A = arcs[a]; path.arc(A[0]-ox, A[1]-oy, A[2], A[3], A[3]+A[4], A[4] < 0); s = e+1; }
            else { const j = ((s+1)%n)*2; path.lineTo(p[j]-ox, p[j+1]-oy); s++; }
          }
          if(it.cl) path.closePath();
        };
        for(const it of arr){
          if(it.sg){ const p=it.p; for(let i=0;i<p.length;i+=4){ path.moveTo(p[i]-ox,p[i+1]-oy); path.lineTo(p[i+2]-ox,p[i+3]-oy); } }
          else if(it.p){ if(it.sa || it.arc!=null) addArcs(it); else add(it.p, it.cl); } else it.rs.forEach(r=>add(r,true));
        }
        const m = b.ww/2, cvs = arr[0].cv != null ? arr.map(it=>this.curves[it.cv]) : null, its = arr[0].cvs ? arr : null;
        chunks.push({cvs, its, sag: cvs ? Math.max(...cvs.map(C=>C.sag)) : its ? Math.max(...its.flatMap(it=>it.cvs.map(C=>C?C.sag:0))) : 0, clip:b.clip, band:b.band, kind:b.kind, P:b.P, c:b.c, d:b.d, lw:b.lw, ww:b.ww, path, ox, oy, bb:[bx0-m,by0-m,bx1+m,by1+m], n:arr.length});
        if(ctl && ctl.due()) await ctl.step(0.9, '描画データを作成中…');
      }
    }
    const order = {f:0,h:1,s:2};
    chunks.sort((a,b)=> a.band-b.band || order[a.kind]-order[b.kind] || a.lw-b.lw || (a.c<b.c?-1:a.c>b.c?1:0) || (a.d<b.d?-1:a.d>b.d?1:0));
    // 文字の幅を事前計測
    const mc = document.createElement('canvas').getContext('2d');
    for(const t of this.texts){
      mc.font = FONT_PX+'px '+(t.serif ? FONT_SERIF : FONT_FAMILY);
      if(t.wrapW > 0) t.lines = wrapLines(mc, t.lines, t.wrapW / t.h * 100);
      t.lw = t.vert ? t.lines.map(s => [...s].length*110) : t.lines.map(s => mc.measureText(s).width);
      t.W = Math.max(1, ...t.lw);
      if(t.fit > 0){ t.wf = Math.max(0.15, Math.min(6, t.fit / (t.W/100*t.h))); }
      if(!t.wf) t.wf = 1;
      if(t.alignW > 0) t.h = t.alignW*100/(t.W*t.wf);   // 両端揃え：幅に合わせて高さを決める
      t.r = Math.hypot(t.W/100*t.h*t.wf, (t.lines.length*1.67*(t.ls||1)+1)*t.h);
      t.norm = t.lines.join(' ').normalize('NFKC').toLowerCase();
      if(ctl.due()) await ctl.step(0.92, '文字を配置中…');
    }
    this.texts.sort((a,b)=>a.band-b.band); this.points.sort((a,b)=>a.band-b.band);
    // 図形の面積（閉図形で未設定のもの）
    for(const E of this.ents){
      if(E.closed && E.area == null){
        const rings = []; for(const g of E.geo){ if(g.p && g.cl) rings.push(g.p); else if(g.rs) rings.push(...g.rs); }
        if(rings.length === 1) E.area = Math.abs(ringSignedArea(rings[0])); else if(rings.length) E.area = evenOddArea(rings);
      }
      if((E.id & 1023)===0 && ctl.due()) await ctl.step(0.93, '面積を計算中…');
    }
    // 外れ値に強い表示範囲（四分位法）
    let fitBB = this.bb.slice(), outlier = false;
    {
      const F = [];   // 図形ごとの外接矩形 x0,y0,x1,y1
      const addB = p => { let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity; for(let i=0;i<p.length;i+=2){ const x=p[i],y=p[i+1]; if(x<a)a=x; if(x>c)c=x; if(y<b)b=y; if(y>d)d=y; } F.push(a,b,c,d); };
      let z = 0;
      for(const c of this.clips) F.push(...c);
      for(const bk of this.bk.values()) if(bk.clip<0) for(const it of bk.items){ if(it.p) addB(it.p); else it.rs.forEach(addB); if((++z & 4095)===0 && ctl.due()) await ctl.step(0.94, '表示範囲を計算中…'); }
      for(const t of this.texts) if(t.clip<0) F.push(t.x,t.y,t.x,t.y);
      for(const q of this.points) if(q.clip<0) F.push(q.x,q.y,q.x,q.y);
      const ni = F.length/4;
      if(ni >= 8){
        // 分布は最大5万件の等間隔標本で求める（判定そのものは全件で行う）
        const stp = Math.max(1, Math.floor(ni/50000)), sx=[], sy=[]; for(let i=0;i<ni;i+=stp){ sx.push((F[4*i]+F[4*i+2])/2); sy.push((F[4*i+1]+F[4*i+3])/2); }
        const cx = Float64Array.from(sx).sort(), cy = Float64Array.from(sy).sort();
        const q = (a,f)=> a[Math.floor((a.length-1)*f)], ext = Math.max(W,H);
        const ix = Math.max(q(cx,.75)-q(cx,.25), ext*0.002), iy = Math.max(q(cy,.75)-q(cy,.25), ext*0.002);
        const lx=q(cx,.25)-6*ix, ly=q(cy,.25)-6*iy, hx=q(cx,.75)+6*ix, hy=q(cy,.75)+6*iy, k = [Infinity,Infinity,-Infinity,-Infinity];
        let ex = 0;
        for(let i=0;i<ni;i++){ const a=F[4*i],b=F[4*i+1],c=F[4*i+2],d=F[4*i+3], x=(a+c)/2, y=(b+d)/2;
          if(x>=lx&&x<=hx&&y>=ly&&y<=hy){ if(a<k[0])k[0]=a; if(b<k[1])k[1]=b; if(c>k[2])k[2]=c; if(d>k[3])k[3]=d; } else ex++; }
        if(ex > 0 && ex <= Math.max(1, ni*0.05) && ex < ni && ext > 1.5*Math.max(k[2]-k[0], k[3]-k[1], 1e-12)){ fitBB = k; outlier = true; this.outCnt = ex; }
      }
    }
    // ---- スナップ・選択用の索引（主要部の大きさで格子を決める） ----
    await ctl.step(0.95, '索引を作成中…');
    const cs = Math.max(fitBB[2]-fitBB[0], fitBB[3]-fitBB[1], 1e-9)/1024;
    const gx = fitBB[0] - 16384*cs, gy = fitBB[1] - 16384*cs;     // 主要部の周囲 ±16倍までを格子に、外側は端のセルに集める
    const px = Float64Array.from(this.px), py = Float64Array.from(this.py), pp = Int32Array.from(this.pp), pk = Uint8Array.from(this.pk), pe = Int32Array.from(this.pe);
    this.px = this.py = this.pp = this.pk = this.pe = null;
    const pg = new CellIndex(gx, gy, cs), agi = new CellIndex(gx, gy, cs);
    for(let i=0;i<px.length;i++){ pg.addPoint(px[i], py[i], i); if((i & 4095)===0 && ctl.due()) await ctl.step(0.95, '索引を作成中…'); }
    const sg = Float64Array.from(this.sg), se = Int32Array.from(this.se), sf = Uint8Array.from(this.sf), sa = Int32Array.from(this.sa);
    this.sg = this.se = this.sf = this.sa = null;
    let cs2 = cs;      // 線分用：登録数の合計が大きくなりすぎる図面では、格子を粗くしてメモリの使用量を抑える
    for(let t=0; t<6; t++){ let tot=0; for(let i=0;i<se.length;i++) if(sa[i]<0) tot += Math.min((Math.abs(sg[4*i+2]-sg[4*i])+Math.abs(sg[4*i+3]-sg[4*i+1]))/cs2, 6000)+1; if(tot < 1.6e7 + 2*se.length) break; cs2 *= 2; await ctl.step(0.95, '索引を作成中…'); }
    const sgi = new CellIndex(fitBB[0]-16384*cs2, fitBB[1]-16384*cs2, cs2);
    const arcE = new Int32Array(this.arcs.length).fill(-1), arcF = new Uint8Array(this.arcs.length);
    for(let i=0;i<se.length;i++){
      if(sa[i] >= 0){ const a = sa[i]; if(arcE[a] < 0){ arcE[a] = se[i]; arcF[a] = sf[i]; agi.addArc(this.arcs[a], a); } }   // 円弧は折れ線ではなく円弧そのものを登録
      else sgi.addSeg(sg[4*i], sg[4*i+1], sg[4*i+2], sg[4*i+3], i);
      if((i & 1023)===0 && ctl.due()) await ctl.step(0.95+0.03*i/se.length, '索引を作成中…');
    }
    for(const g of [pg, sgi, agi]) await g.build(ctl);
    if(this.segFull) this.warn('warn', 'スナップ・選択の対象が多すぎるため、一部の線分は交点・線上スナップと図形情報の対象外です');
    if(this.bad) this.warn('err', `座標などの値が不正な図形 ${this.bad}件を表示から除外しました`);
    if(!chunks.length && !this.texts.length && !this.points.length) this.warn('err', '表示できる図形がありません');
    return { layers:[...this.layers.values()], paths:this.pathList, chunks, fitBB, outlier, outCnt:this.outCnt||0, pd:this.pd||null, texts:this.texts, points:this.points, ents:this.ents,
      bb:this.bb, dashes:this.dashes, types:this.types, uns:this.uns, prims:this.prims, arcs:this.arcs, curves:this.curves, curveSag:this.curves.reduce((a,C)=>Math.max(a,C.sag),0), masks:this.masks, clips:this.clips,
      snap:{x:px,y:py,p:pp,k:pk,e:pe,idx:pg}, seg:{g:sg,e:se,f:sf,a:sa,idx:sgi}, arcx:{e:arcE,f:arcF,idx:agi},
      diag:this.diag, status:this.status };
  }
}
function wrapLines(mc, lines, maxW){
  const out = [];
  for(const line of lines){
    if(mc.measureText(line).width <= maxW){ out.push(line); continue; }
    let cur = '', lastSp = -1;
    for(const ch of line){
      const t = cur + ch;
      if(mc.measureText(t).width > maxW && cur.length){
        if(lastSp > 0 && /[ -~]/.test(ch)){ out.push(cur.slice(0,lastSp)); cur = cur.slice(lastSp+1)+ch; }
        else { out.push(cur); cur = ch; }
        lastSp = cur.lastIndexOf(' ');
      } else { cur = t; if(ch===' ') lastSp = cur.length-1; }
    }
    if(cur.length) out.push(cur);
  }
  return out;
}

/* 終了角を開始角より後ろ（1周以内）にそろえる。dir=-1 は時計回り。巨大な角度でも必ず終わる */
function normEnd(a0, a1, dir){
  const T = 2*Math.PI, s = dir < 0 ? -1 : 1; let d = (a1-a0)*s;
  if(Math.abs(d - T) < 1e-9) return a0 + s*T;
  d = d % T; if(d <= 1e-12) d += T; return a0 + s*d;
}
/* ---------- 曲線の分割 ---------- */
function arcSegs(sweep){ return Math.max(4, Math.min(1440, Math.ceil(Math.abs(sweep)/(2*Math.PI)*144))); }
function pushPt(out, M, x, y){ out.push(M[0]*x+M[2]*y+M[4], M[1]*x+M[3]*y+M[5]); }
function pushArc(out, M, cx, cy, rx, ry, rot, a0, a1, skipFirst, sf){
  const n = arcSegs(a1-a0), cr=Math.cos(rot), sr=Math.sin(rot);
  for(let i = skipFirst?1:0; i<=n; i++){
    const t = a0 + (a1-a0)*i/n, ex = rx*Math.cos(t), ey = ry*Math.sin(t);
    pushPt(out, M, cx + ex*cr - ey*sr, cy + ex*sr + ey*cr);
    if(sf && (skipFirst || i>0)) sf.push(1);
  }
}
/* バルジ付き頂点列 v:[x,y,bulge,...] → 点列。厳密な長さ・符号付き面積（ローカル座標）を返す。
   sf：区間ごとの曲線フラグ、sa：区間ごとの円弧ID、onArc(cx,cy,r,a0,sweep)→円弧ID（ローカル座標で呼ばれる） */
function bulgePoly(out, M, v, closed, sf, sa, onArc){
  const n = v.length/3; const res = {len:0, area:0, arc:false};
  if(!n) return res;
  pushPt(out, M, v[0], v[1]);
  const last = closed ? n : n-1;
  for(let i=0;i<last;i++){
    const j=(i+1)%n, x1=v[i*3], y1=v[i*3+1], b=v[i*3+2], x2=v[j*3], y2=v[j*3+1];
    res.area += (x1-v[0])*(y2-v[1]) - (x2-v[0])*(y1-v[1]);
    const dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy);
    const isClose = closed && j===0 && i===last-1;
    if(Math.abs(b) < 1e-12 || d < 1e-15){
      res.len += d; if(sf) sf.push(0); if(sa) sa.push(-1);
      if(!isClose) pushPt(out, M, x2, y2);   // 閉じる区間は closePath で描く
      continue;
    }
    const th = 4*Math.atan(b), r = d/(2*Math.sin(th/2)), h = r*Math.cos(th/2);
    const mx=(x1+x2)/2, my=(y1+y2)/2, cx = mx - h*dy/d, cy = my + h*dx/d;
    const a0 = Math.atan2(y1-cy, x1-cx), ra = Math.abs(r);
    res.len += ra*Math.abs(th); res.arc = true;
    res.area += ra*ra*(th - Math.sin(th));   // 弓形の符号付き面積×2
    const id = onArc ? onArc(cx, cy, ra, a0, th) : -1;
    const n0 = out.length;
    pushArc(out, M, cx, cy, ra, ra, 0, a0, a0+th, true);
    const k = (out.length - n0)/2;
    for(let q=0;q<k;q++){ if(sf) sf.push(1); if(sa) sa.push(id); }
    if(isClose){ out.length -= 2; if(sf) sf.pop(); if(sa) sa.pop(); if(sf) sf.push(1); if(sa) sa.push(id); }
  }
  res.area /= 2;
  return res;
}
/* ローカル座標の円弧をワールドの厳密円弧として登録（相似変換のときのみ） */
/* 円弧の上下左右の端のうち、円弧の範囲にある点 */
function arcExt(A){ const o=[], T=2*Math.PI; for(let k=0;k<4;k++){ const a=k*Math.PI/2, d=((((a-A[3])*(A[4]<0?-1:1))%T)+T)%T; if(d <= Math.abs(A[4])) o.push([A[0]+A[2]*[1,0,-1,0][k], A[1]+A[2]*[0,1,0,-1][k]]); } return o; }
function regArc(B, M, cx, cy, r, a0, sweep){
  const k = simScale(M); if(!k) return -1;
  const wx = M[0]*cx+M[2]*cy+M[4], wy = M[1]*cx+M[3]*cy+M[5];
  const sx = cx + r*Math.cos(a0), sy = cy + r*Math.sin(a0);
  const px = M[0]*sx+M[2]*sy+M[4], py = M[1]*sx+M[3]*sy+M[5];
  const det = M[0]*M[3]-M[1]*M[2];
  return B.addArc(wx, wy, r*k, Math.atan2(py-wy, px-wx), det < 0 ? -sweep : sweep);
}
/* 円弧 [cx,cy,r,a0,sw] 上に角度 a があるか */
function onArcSpan(A, a){
  const sw = A[4]; if(Math.abs(sw) >= 2*Math.PI-1e-12) return true;
  let d = (a - A[3]) * Math.sign(sw); d = ((d % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
  return d <= Math.abs(sw) + 1e-12;
}
function arcNearest(A, x, y){
  const a = Math.atan2(y-A[1], x-A[0]); if(!onArcSpan(A, a)) return null;
  return [A[0]+A[2]*Math.cos(a), A[1]+A[2]*Math.sin(a)];
}
function arcMid(A){ const a = A[3]+A[4]/2; return [A[0]+A[2]*Math.cos(a), A[1]+A[2]*Math.sin(a)]; }
function lineArcInter(ax,ay,bx,by,A){
  const dx=bx-ax, dy=by-ay, fx=ax-A[0], fy=ay-A[1];
  const a=dx*dx+dy*dy, b=2*(fx*dx+fy*dy), c=fx*fx+fy*fy-A[2]*A[2];
  if(!(a>0)) return [];
  const disc = b*b-4*a*c; if(disc < -1e-12*a*A[2]*A[2]) return [];
  const sq = Math.sqrt(Math.max(0,disc)), out=[];
  for(const t of [(-b-sq)/(2*a), (-b+sq)/(2*a)]){
    if(t<-1e-9||t>1+1e-9) continue;
    const x=ax+dx*t, y=ay+dy*t; if(onArcSpan(A, Math.atan2(y-A[1],x-A[0]))) out.push([x,y]);
  }
  return out;
}
function arcArcInter(A, Bc){
  const dx=Bc[0]-A[0], dy=Bc[1]-A[1], d=Math.hypot(dx,dy);
  if(d < 1e-12 || d > A[2]+Bc[2]+1e-9 || d < Math.abs(A[2]-Bc[2])-1e-9) return [];
  const a=(A[2]*A[2]-Bc[2]*Bc[2]+d*d)/(2*d), h=Math.sqrt(Math.max(0,A[2]*A[2]-a*a));
  const mx=A[0]+a*dx/d, my=A[1]+a*dy/d, out=[];
  for(const sg of h>1e-12?[1,-1]:[1]){
    const x=mx+sg*h*(-dy)/d, y=my+sg*h*dx/d;
    if(onArcSpan(A, Math.atan2(y-A[1],x-A[0])) && onArcSpan(Bc, Math.atan2(y-Bc[1],x-Bc[0]))) out.push([x,y]);
  }
  return out;
}
/* 多角形の検証：自己交差・非隣接頂点の接触・辺の重なり・重複頂点・面積ゼロ（格子で候補を絞って高速化） */
const POLY_HARD = ['辺が交差しています','頂点が他の辺に接しています','辺が重なっています','面積がゼロです','頂点が3点未満です','輪郭どうしが重なっています','同じ輪郭が重複しています','境界が途中で切れているため、直線でつないでいます'];
function validatePolygon(p){
  const n = p.length/2, issues = new Set(), tStart = performance.now(); let ops = 0, over = false;
  const late = () => { if((++ops & 65535)===0 && performance.now()-tStart > 1500) over = true; return over; };
  if(n < 3){ issues.add('頂点が3点未満です'); return [...issues]; }
  if(n > 2000000){ issues.add('頂点数が多すぎるため形状を検証できません'); return [...issues]; }
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(let i=0;i<n;i++){ const x=p[2*i],y=p[2*i+1]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  const ext = Math.max(x1-x0, y1-y0, 1e-300), eps = ext*1e-9;
  for(let i=0;i<n;i++){ const j=(i+1)%n; if(Math.hypot(p[2*i]-p[2*j], p[2*i+1]-p[2*j+1]) <= eps) issues.add('重複した頂点があります'); }
  // 辺を格子に登録（辺の外接矩形が重なるセルへ）
  let tl = 0; for(let i=0;i<n;i++){ const j=(i+1)%n; tl += Math.hypot(p[2*j]-p[2*i], p[2*j+1]-p[2*i+1]); }
  const G = Math.max(1, Math.min(4096, Math.ceil(ext / Math.max(tl/n*1.5, ext/4096)))), cw = (x1-x0)/G || 1, ch = (y1-y0)/G || 1;   // 格子の大きさは辺の平均長から
  const cells = new Map(), key=(i,j)=>i*4096+j;
  const cx = x => Math.min(G-1, Math.max(0, Math.floor((x-x0)/cw))), cy = y => Math.min(G-1, Math.max(0, Math.floor((y-y0)/ch)));
  for(let e=0;e<n;e++){ const f=(e+1)%n, ax=p[2*e],ay=p[2*e+1],bx=p[2*f],by=p[2*f+1];
    const i0=cx(Math.min(ax,bx)-eps), i1=cx(Math.max(ax,bx)+eps), j0=cy(Math.min(ay,by)-eps), j1=cy(Math.max(ay,by)+eps);
    if((i1-i0+1)*(j1-j0+1) > 4096){ (cells.get(-1)||cells.set(-1,[]).get(-1)).push(e); continue; }   // 長い辺は別枠
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ if(late()) break; const k=key(i,j); let a=cells.get(k); if(!a){a=[];cells.set(k,a);} a.push(e); } }
  const testPair = (i, j) => {
    if(i===j || (j+1)%n===i || j===(i+1)%n) return;
    const ax=p[2*i], ay=p[2*i+1], bx=p[2*((i+1)%n)], by=p[2*((i+1)%n)+1];
    const cx2=p[2*j], cy2=p[2*j+1], dx=p[2*((j+1)%n)], dy=p[2*((j+1)%n)+1];
    const rx=bx-ax, ry=by-ay, sx=dx-cx2, sy=dy-cy2, den=rx*sy-ry*sx;
    if(Math.abs(den) > 1e-15*(Math.hypot(rx,ry)*Math.hypot(sx,sy)+1e-300)){
      const t=((cx2-ax)*sy-(cy2-ay)*sx)/den, u=((cx2-ax)*ry-(cy2-ay)*rx)/den;
      if(t>1e-12&&t<1-1e-12&&u>1e-12&&u<1-1e-12) issues.add('辺が交差しています');
      else if(t>=-1e-12&&t<=1+1e-12&&u>=-1e-12&&u<=1+1e-12) issues.add('頂点が他の辺に接しています');
    } else {
      const cr = (cx2-ax)*ry-(cy2-ay)*rx, L2 = rx*rx+ry*ry;
      if(L2>0 && Math.abs(cr) <= eps*Math.sqrt(L2)){
        const t0=((cx2-ax)*rx+(cy2-ay)*ry)/L2, t1=((dx-ax)*rx+(dy-ay)*ry)/L2;
        if(Math.max(t0,t1) > 1e-12 && Math.min(t0,t1) < 1-1e-12) issues.add('辺が重なっています');
      }
    }
  };
  const seen = new Set(), long = cells.get(-1) || [];
  for(const [k,a] of cells){ if(k===-1) continue;
    if(over) break;
    for(let x=0;x<a.length && !over;x++) for(let y=x+1;y<a.length;y++){ if(late()) break; const i=Math.min(a[x],a[y]), j=Math.max(a[x],a[y]), pk=i*n+j; if(seen.has(pk)) continue; seen.add(pk); testPair(i,j); }
    if(issues.size>=4) break; }
  for(const i of long) for(let j=0;j<n && !over;j++) if(!late() && j!==i){ const a2=Math.min(i,j), b2=Math.max(i,j), pk=a2*n+b2; if(!seen.has(pk)){ seen.add(pk); testPair(a2,b2); } }
  if(over) issues.add('形状が複雑なため、時間内に検証できませんでした（検証できません）');
  if(Math.abs(ringSignedArea(p)) <= eps*ext) issues.add('面積がゼロです');
  return [...issues];
}
const isHardIssue = w => POLY_HARD.includes(w) || w.includes('検証できません');
/* ハッチ模様の線を境界でクリップして生成（密すぎる場合は null） */
function hatchLines(rings, fams, maxSeg){
  const edges = [];
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const r of rings){ const n=r.length/2; for(let i=0;i<n;i++){ const j=(i+1)%n; edges.push(r[2*i],r[2*i+1],r[2*j],r[2*j+1]);
    if(r[2*i]<x0)x0=r[2*i]; if(r[2*i]>x1)x1=r[2*i]; if(r[2*i+1]<y0)y0=r[2*i+1]; if(r[2*i+1]>y1)y1=r[2*i+1]; } }
  const ne = edges.length/4, out = []; let dashOps = 0;
  for(const f of fams){
    const ang=f.a*Math.PI/180, ux=Math.cos(ang), uy=Math.sin(ang), nx=-uy, ny=ux;
    const dn = f.ox*nx + f.oy*ny; if(Math.abs(dn) < 1e-12) continue;
    let tmin=Infinity, tmax=-Infinity;
    for(const [cx,cy] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){ const t=((cx-f.bx)*nx+(cy-f.by)*ny)/dn; if(t<tmin)tmin=t; if(t>tmax)tmax=t; }
    const k0=Math.floor(tmin), k1=Math.ceil(tmax);
    if(!(k1-k0 <= 6000) || (k1-k0)*ne > 6e6 || !(Math.max(Math.abs(k0),Math.abs(k1)) < 1e12)) return null;   // 桁落ちで進まなくなる値も除外
    let PL=0; for(const d of f.d) PL+=Math.abs(d);
    for(let k=k0;k<=k1;k++){
      const bx=f.bx+k*f.ox, by=f.by+k*f.oy, ts=[];
      for(let e=0;e<ne;e++){
        const ax=edges[4*e],ay=edges[4*e+1],cx=edges[4*e+2],cy=edges[4*e+3];
        const sa=(ax-bx)*nx+(ay-by)*ny, sb=(cx-bx)*nx+(cy-by)*ny;
        if((sa>0)!==(sb>0)){ const w=sa/(sa-sb); ts.push((ax+(cx-ax)*w-bx)*ux + (ay+(cy-ay)*w-by)*uy); }
      }
      if(ts.length<2) continue;
      ts.sort((a,b)=>a-b);
      const em = (a,b) => { out.push(bx+ux*a, by+uy*a, bx+ux*b, by+uy*b); };
      for(let i=0;i+1<ts.length;i+=2){
        const s0=ts[i], s1=ts[i+1];
        if(!f.d.length || !(PL>0)){ em(s0,s1); }
        else {
          let pos = Math.floor(s0/PL)*PL; if((s1-s0)/PL > 100000 || !(pos + PL > pos)) return null;
          outer: while(pos < s1){
            if((dashOps += f.d.length) > 3e6) return null;
            for(const d of f.d){
              const len = d===0 ? PL*0.003 : Math.abs(d);
              if(d>=0){ const c0=Math.max(pos,s0), c1=Math.min(pos+len,s1); if(c1>c0) em(c0,c1); }
              if(d!==0) pos += len;
              if(pos>=s1) break outer;
            }
          }
        }
        if(out.length > maxSeg*4) return null;
      }
    }
  }
  return out;
}

