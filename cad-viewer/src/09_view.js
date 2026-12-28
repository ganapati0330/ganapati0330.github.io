/* =====================================================================
   表示（ビュー・描画）
   ===================================================================== */
const cv = $('cv'), ctx = cv.getContext('2d');
const VIEW = {cx:0, cy:0, s:1, W:0, H:0, dpr:1, dark:true, mouse:null};
let dirty = false;
function redraw(){ if(!dirty){ dirty = true; requestAnimationFrame(draw); } }
function resize(){
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  VIEW.dpr = dpr; VIEW.W = Math.max(1, Math.round(r.width*dpr)); VIEW.H = Math.max(1, Math.round(r.height*dpr));
  cv.width = VIEW.W; cv.height = VIEW.H; dirty=false; redraw();
}
function zoomTo(bb, margin){
  const w = Math.max(bb[2]-bb[0],1e-9), h = Math.max(bb[3]-bb[1],1e-9);
  VIEW.cx = (bb[0]+bb[2])/2; VIEW.cy = (bb[1]+bb[3])/2; VIEW.s = Math.min(VIEW.W/w, VIEW.H/h) * (1-(margin||0.08)); redraw();
}
function fitView(mode){
  if(!DOC) return;
  let bb = DOC.fitBB;
  if(mode==='all') bb = DOC.bb;
  else if(mode==='vis'){ bb=[Infinity,Infinity,-Infinity,-Infinity]; const ext=(a,b2,c,d)=>{ bb[0]=Math.min(bb[0],a); bb[1]=Math.min(bb[1],b2); bb[2]=Math.max(bb[2],c); bb[3]=Math.max(bb[3],d); };
    for(const ch of DOC.chunks) if(ch.P.vis && ch.c!=='BG@1') ext(...ch.bb); for(const t of DOC.texts) if(t.P.vis) ext(t.x,t.y,t.x,t.y); for(const q of DOC.points) if(q.P.vis) ext(q.x,q.y,q.x,q.y);
    if(!(bb[2]>=bb[0])) bb = DOC.fitBB; }
  zoomTo(bb, 0.08);
}
const w2s = (x,y) => [(x-VIEW.cx)*VIEW.s + VIEW.W/2, VIEW.H/2 - (y-VIEW.cy)*VIEW.s];
const s2w = (X,Y) => [(X-VIEW.W/2)/VIEW.s + VIEW.cx, VIEW.cy - (Y-VIEW.H/2)/VIEW.s];

const colCache = new Map();
function bgColor(){ return VIEW.dark ? '#16181c' : '#ffffff'; }
function dispColor(c){
  const key = c + (VIEW.dark?'D':'L');
  let v = colCache.get(key); if(v) return v;
  let hex = c, alpha = 1;
  const at = c.indexOf('@'); if(at>=0){ hex = c.slice(0,at); alpha = parseFloat(c.slice(at+1)); }
  if(hex==='BG'){ v = bgColor(); colCache.set(key, v); return v; }   // ワイプアウト（背景色で隠す）
  const r=parseInt(hex.substr(1,2),16), g=parseInt(hex.substr(3,2),16), b=parseInt(hex.substr(5,2),16);
  const lum = (0.299*r+0.587*g+0.114*b)/255;
  let rr=r, gg=g, bb=b;
  if(VIEW.dark && Math.max(r,g,b) < 48){ rr=gg=bb=230; }
  if(!VIEW.dark){ if(lum > 0.85){ rr=gg=bb=20; } else if(lum > 0.6){ rr*=0.65; gg*=0.65; bb*=0.65; } }
  v = 'rgba('+Math.round(rr)+','+Math.round(gg)+','+Math.round(bb)+','+alpha+')';
  colCache.set(key, v); return v;
}
function draw(){
  dirty = false;
  const {W,H,s,dpr} = VIEW;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle = bgColor();
  ctx.fillRect(0,0,W,H);
  if(!DOC) return;
  const [vx0,vy1] = s2w(0,0), [vx1,vy0] = s2w(W,H);
  const lwOn = $('cLw').checked;
  ctx.lineJoin='round'; ctx.lineCap='butt';
  let curC = null, curD = null, curKind = null, ti = 0, pi = 0;
  const texts = DOC.texts, pts = DOC.points, minPx = 2.2*dpr, ps = Math.max(2, 2.5*dpr);
  let cc = -1;
  const setClip = c => { if(c === cc) return; if(cc >= 0) ctx.restore(); if(c >= 0){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); const q=DOC.clips[c], [X0,Y1]=w2s(q[0],q[1]), [X1,Y0]=w2s(q[2],q[3]); ctx.beginPath(); ctx.rect(X0,Y0,X1-X0,Y1-Y0); ctx.clip();
    for(const r of q.rs){ ctx.beginPath(); for(let i=0;i<r.length;i+=2){ const [X,Y]=w2s(r[i],r[i+1]); if(i) ctx.lineTo(X,Y); else ctx.moveTo(X,Y); } ctx.closePath(); ctx.clip('evenodd'); } } cc = c; curC = curD = curKind = null; };
  /* 点の形（$PDMODE：＋・×・縦線、円・四角の囲み。$PDSIZE が正なら図面上の大きさ） */
  const drawPoint = (X, Y, c) => { const m = DOC.pd.mode, k = m&31, r = Math.max(2*dpr, Math.min(200*dpr, DOC.pd.size>0 ? DOC.pd.size*s/2 : 5*dpr));
    if(k===0 && !(m&96)){ ctx.fillRect(X-ps/2, Y-ps/2, ps, ps); return; } ctx.strokeStyle = dispColor(c); ctx.lineWidth = dpr; ctx.beginPath();
    if(k===0) ctx.rect(X-dpr/2,Y-dpr/2,dpr,dpr); else if(k===2){ ctx.moveTo(X-r*2,Y); ctx.lineTo(X+r*2,Y); ctx.moveTo(X,Y-r*2); ctx.lineTo(X,Y+r*2); } else if(k===3){ ctx.moveTo(X-r*2,Y-r*2); ctx.lineTo(X+r*2,Y+r*2); ctx.moveTo(X-r*2,Y+r*2); ctx.lineTo(X+r*2,Y-r*2); } else if(k===4){ ctx.moveTo(X,Y); ctx.lineTo(X,Y-r); }
    if(m&32){ ctx.moveTo(X+r,Y); ctx.arc(X,Y,r,0,2*Math.PI); } if(m&64) ctx.rect(X-r,Y-r,2*r,2*r); ctx.stroke(); };
  // 文字（描画順序の帯ごとに、その帯の図形の後で描く）
  const drawTexts = (band) => {
    if((ti >= texts.length || texts[ti].band > band) && (pi >= pts.length || pts[pi].band > band)) return;
    ctx.setTransform(1,0,0,1,0,0); ctx.setLineDash([]); ctx.textBaseline = 'alphabetic';
    for(; pi<pts.length && pts[pi].band <= band; pi++){ const p = pts[pi];
      if(!p.P.vis || p.x<vx0 || p.x>vx1 || p.y<vy0 || p.y>vy1) continue; setClip(p.clip); ctx.setTransform(1,0,0,1,0,0);
      const [X,Y] = w2s(p.x,p.y); ctx.fillStyle = dispColor(p.c); if(DOC.pd && DOC.pd.mode) drawPoint(X, Y, p.c); else ctx.fillRect(X-ps/2, Y-ps/2, ps, ps); }
    let lastFill = null, lastFont = null;
    for(; ti<texts.length && texts[ti].band <= band; ti++){
      const t = texts[ti];
      if(!t.P.vis) continue;
      const hp = t.h*s; if(hp < minPx) continue;
      if(t.x + t.r < vx0 || t.x - t.r > vx1 || t.y + t.r < vy0 || t.y - t.r > vy1) continue;
      if(t.clip !== cc){ setClip(t.clip); ctx.setLineDash([]); ctx.textBaseline = 'alphabetic'; lastFill = lastFont = null; }
      const fnt = t.serif ? 1 : 0; if(fnt !== lastFont){ ctx.font = FONT_PX+'px '+(fnt ? FONT_SERIF : FONT_FAMILY); lastFont = fnt; }
      if(lastFill !== t.c){ ctx.fillStyle = dispColor(t.c); lastFill = t.c; }
      textTransform(t);
      const nl = t.lines.length, v0 = textV0(t);
      if(t.vert){ for(let i=0;i<nl;i++){ let k=0; for(const ch of t.lines[i]){ ctx.fillText(ch, -i*167 - 50, 100 + k*110); k++; } } }
      else for(let i=0;i<nl;i++){ const w = t.lw[i], u = t.ha===0 ? 0 : t.ha===1 ? -w/2 : -w; ctx.fillText(t.lines[i], u, v0 + i*167*(t.ls||1)); }
    }
    curC = null; curD = null; curKind = null;
  };
  let band = -1;
  for(const ch of DOC.chunks){
    if(ch.band !== band){ if(band >= 0) drawTexts(band); band = ch.band; }
    if(!ch.P.vis) continue;
    const b = ch.bb;
    if(b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1) continue;
    setClip(ch.clip);
    ctx.setTransform(s,0,0,-s, (ch.ox-VIEW.cx)*s + W/2, H/2 + (VIEW.cy-ch.oy)*s);
    if(ch.kind === 's'){
      if(curKind!=='s' || curC!==ch.c){ ctx.strokeStyle = dispColor(ch.c); curC = ch.c; }
      let px = (lwOn && ch.lw ? Math.max(1, ch.lw*3) : 1)*dpr;
      if(ch.ww) px = Math.max(px, ch.ww*s);
      ctx.lineWidth = px/s;
      let dash = null;
      if(ch.d){ const pat = DOC.dashes.get(ch.d); if(pat){ let tot=0; for(const v of pat) tot+=v; if(tot*s > 4*dpr) dash = pat; } }
      const dk = dash ? ch.d : '';
      if(curD !== dk){ ctx.setLineDash(dash || []); curD = dk; }
      if(ch.cvs && ch.sag*s > 0.25){ ctx.setTransform(s,0,0,-s,W/2,H/2); ctx.stroke(finePath(ch.cvs, new Path2D(), [vx0,vy0,vx1,vy1])); }   // 拡大時は曲線を式から描き直す
      else ctx.stroke(ch.path);
    } else {
      if(curKind==='s' || curC!==ch.c){ ctx.fillStyle = dispColor(ch.c); curC = ch.c; }
      if(ch.its && ch.sag*s > 0.25){ ctx.setTransform(s,0,0,-s,W/2,H/2); ctx.fill(fineFill(ch.its, new Path2D(), [vx0,vy0,vx1,vy1]), 'nonzero'); }
      else ctx.fill(ch.path, 'nonzero');
    }
    curKind = ch.kind;
  }
  drawTexts(Infinity); setClip(-1);
  ctx.setLineDash([]);
  ctx.setTransform(1,0,0,1,0,0);
  // 検索ハイライト
  if(SEARCH.hl){ const t=SEARCH.hl; textTransform(t); const v0=textV0(t), w=t.W, u0 = t.ha===0?0:t.ha===1?-w/2:-w;
    ctx.strokeStyle='#ffd400'; ctx.lineWidth = 3*dpr/(t.h*s/100); ctx.strokeRect(u0-20, v0-120, w+40, (t.lines.length-1)*167*(t.ls||1)+160); ctx.setTransform(1,0,0,1,0,0); }
  // 図形選択ハイライト
  if(MEAS.pick != null){ setClip(DOC.ents[MEAS.pick].clip); drawEntityHL(DOC.ents[MEAS.pick]); setClip(-1); }
  drawMeasure();
  drawScaleBar();
  const f = coordFactor(), pxPerM = s/dpr / f;
  $('stZoom').textContent = '表示 ' + (pxPerM>=1 ? fmtNum(pxPerM,1)+' px/m' : '1px = '+fmtNum(1/pxPerM,2)+' m');
}
function textTransform(t){
  const [X,Y] = w2s(t.x,t.y), k = t.h*VIEW.s/100, cs = Math.cos(t.rot), sn = Math.sin(t.rot), mx = t.mx ? -1 : 1;
  let a = cs*t.wf*k*mx, b = -sn*t.wf*k*mx, c = sn*k, d = cs*k;
  if(t.obl){ const tg = Math.tan(t.obl); c -= a*tg; d -= b*tg; }   // 斜体
  ctx.setTransform(a, b, c, d, X, Y);
}
function textV0(t){ const nl=t.lines.length, lh=167*(t.ls||1); return t.mt ? (t.va===3 ? 100 : t.va===2 ? 100 - (nl-1)*lh/2 - 50 : -(nl-1)*lh) : (t.va===0 ? 0 : t.va===1 ? -22 : t.va===2 ? 50 : 100); }
function drawEntityHL(E){
  if(!E) return;
  const dpr = VIEW.dpr;
  ctx.strokeStyle = '#36e07a'; ctx.lineWidth = 3*dpr; ctx.fillStyle='rgba(54,224,122,.18)';
  for(const g of E.geo){
    ctx.beginPath();
    const add = (p, cl) => { let [X,Y] = w2s(p[0],p[1]); ctx.moveTo(X,Y); for(let i=2;i<p.length;i+=2){ [X,Y]=w2s(p[i],p[i+1]); ctx.lineTo(X,Y); } if(cl) ctx.closePath(); };
    if(g.sg){ const p=g.p; for(let i=0;i<p.length;i+=4){ let [X,Y]=w2s(p[i],p[i+1]); ctx.moveTo(X,Y); [X,Y]=w2s(p[i+2],p[i+3]); ctx.lineTo(X,Y); } }
    else if(g.p) add(g.p, g.cl); else g.rs.forEach(r=>add(r,true));
    if((g.p && g.cl) || g.rs) ctx.fill('evenodd');
    if(g.cv != null && DOC.curves[g.cv].sag*VIEW.s > 0.25){ const [a,d]=s2w(0,0), [c,b]=s2w(VIEW.W,VIEW.H); ctx.save(); ctx.setTransform(VIEW.s,0,0,-VIEW.s,VIEW.W/2,VIEW.H/2); ctx.lineWidth = 3*dpr/VIEW.s; ctx.stroke(finePath([DOC.curves[g.cv]], new Path2D(), [a,b,c,d])); ctx.restore(); continue; }
    ctx.stroke();
  }
  if(E.hcv && E.hcv.some(C=>C.sag*VIEW.s > 0.25)){ const [a,d]=s2w(0,0), [c,b]=s2w(VIEW.W,VIEW.H); ctx.save(); ctx.setTransform(VIEW.s,0,0,-VIEW.s,VIEW.W/2,VIEW.H/2); ctx.lineWidth = 3*dpr/VIEW.s; ctx.stroke(finePath(E.hcv, new Path2D(), [a,b,c,d])); ctx.restore(); }
  if(E.pt){ const [X,Y]=w2s(...E.pt); ctx.strokeRect(X-6*dpr,Y-6*dpr,12*dpr,12*dpr); }
}
function niceStep(v){ const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v/p; return (m>=5?5:m>=2?2:1)*p; }
function drawScaleBar(){
  const dpr = VIEW.dpr, f = coordFactor(); if(!(f>0)) return;
  const mPerPx = f/VIEW.s, target = 140*dpr*mPerPx, step = niceStep(target), px = step/mPerPx;
  const x0 = 14*dpr, y0 = VIEW.H - 16*dpr;
  ctx.fillStyle = VIEW.dark ? 'rgba(16,19,23,.75)' : 'rgba(255,255,255,.8)'; ctx.fillRect(x0-6*dpr, y0-24*dpr, px+(DOC.jw||DOC.space!=='model'?190:80)*dpr, 32*dpr);
  ctx.strokeStyle = VIEW.dark ? '#e6e8eb' : '#222'; ctx.lineWidth = 2*dpr;
  ctx.beginPath(); ctx.moveTo(x0,y0-6*dpr); ctx.lineTo(x0,y0); ctx.lineTo(x0+px,y0); ctx.lineTo(x0+px,y0-6*dpr); ctx.moveTo(x0+px/2,y0-3*dpr); ctx.lineTo(x0+px/2,y0); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle; ctx.font = (12*dpr)+'px "Segoe UI","Meiryo",sans-serif'; ctx.textBaseline='bottom';
  const lab = step>=1000 ? fmtNum(step/1000, step%1000?1:0)+' km' : step>=1 ? fmtNum(step,0)+' m' : step>=0.01 ? fmtNum(step*100,0)+' cm' : fmtNum(step*1000,0)+' mm';
  let note = ''; if(!DOC.jw && DOC.unit.state==='guess') note='（単位未確認）'; if(DOC.jw){ const g = DOC.jw.mode==='auto' ? DOC.jw.def : DOC.jw.mode; note = '（グループ'+g.toString(16).toUpperCase()+' 1/'+fmtScale(jwGroupScale(g))+'）'; }
  if(DOC.space!=='model') note = '（レイアウト上の寸法）';
  ctx.fillText(lab + note, x0+px+8*dpr, y0+2*dpr);
}

