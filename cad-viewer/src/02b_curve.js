/* =====================================================================
   曲線（楕円・変形した円・スプライン）
   折れ線は下書きとして使い、選択・スナップ・拡大表示では元の式から計算し直す
   ===================================================================== */
const GL_X = [0.1834346424956498,0.5255324099163290,0.7966664774136267,0.9602898564975363], GL_W = [0.3626837833783620,0.3137066458778873,0.2223810344533745,0.1012285362903763];
/* 8点ガウス積分 */
function gauss(f, a, b){ const c=(a+b)/2, h=(b-a)/2; let s=0; for(let i=0;i<4;i++) s += GL_W[i]*(f(c-h*GL_X[i])+f(c+h*GL_X[i])); return s*h; }
/* 区間を分けても値が変わらなくなるまで、細かく分けて積分する（重みの差が極端なスプラインなど、速さが急に変わる曲線のため） */
function gaussA(f, a, b, eps){
  const go = (a,b,w,k) => { const c=(a+b)/2, l=gauss(f,a,c), r=gauss(f,c,b); return k<=0 || Math.abs(l+r-w) <= eps + 1e-10*Math.abs(l+r) ? l+r : go(a,c,l,k-1)+go(c,b,r,k-1); };
  return go(a, b, gauss(f,a,b), 40);
}
const curveEps = C => { const p=C.p; let L=0; for(let i=2;i<p.length;i+=2) L += Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]); return L*1e-9; };
/* 曲線 C：at(t) → [x, y, dx/dt, dy/dt]、ts：折れ線の頂点の媒介変数、p：頂点座標 */
function makeCurve(at, ts){
  const n = ts.length, p = new Float64Array(2*n); let sag = 0;
  for(let i=0;i<n;i++){ const q = at(ts[i]); p[2*i]=q[0]; p[2*i+1]=q[1]; }
  for(let i=0;i+1<n;i++) for(const w of [0.25,0.5,0.75]){ const q = at(ts[i]+(ts[i+1]-ts[i])*w), d = distSeg(q[0],q[1],p[2*i],p[2*i+1],p[2*i+2],p[2*i+3]).d; if(d > sag) sag = d; }
  return {at, ts:Float64Array.from(ts), p, sag, s0:-1, ns:0};
}
function ellCurve(cx, cy, ux, uy, vx, vy, t0, t1){
  const n = Math.max(8, Math.ceil(Math.abs(t1-t0)/(2*Math.PI)*360)), ts=[]; for(let i=0;i<=n;i++) ts.push(t0+(t1-t0)*i/n);
  return makeCurve(t => { const c=Math.cos(t), s=Math.sin(t); return [cx+ux*c+vx*s, cy+uy*c+vy*s, -ux*s+vx*c, -uy*s+vy*c]; }, ts);
}
/* 円弧（バルジ）を含むポリラインに、円が楕円になる変換 M をかけた曲線。媒介変数 t は「区間番号＋区間内の位置」 */
function bulgeCurve(v, closed, M){
  const n=v.length/3, ns=closed?n:n-1, S=[], ts=[0], P=(x,y)=>[M[0]*x+M[2]*y+M[4], M[1]*x+M[3]*y+M[5]]; if(ns<1) return null;
  for(let i=0;i<ns;i++){ const j=(i+1)%n, x1=v[3*i], y1=v[3*i+1], b=v[3*i+2], x2=v[3*j], y2=v[3*j+1], d=Math.hypot(x2-x1,y2-y1);
    if(Math.abs(b)<1e-12 || d<1e-15){ const p=P(x1,y1), q=P(x2,y2); S.push([0,p[0],p[1],q[0]-p[0],q[1]-p[1]]); ts.push(i+1); continue; }
    const th=4*Math.atan(b), r=d/(2*Math.sin(th/2)), h=r*Math.cos(th/2), cx=(x1+x2)/2-h*(y2-y1)/d, cy=(y1+y2)/2+h*(x2-x1)/d, c=P(cx,cy), a0=Math.atan2(y1-cy,x1-cx), ra=Math.abs(r);
    S.push([1,c[0],c[1],M[0]*ra,M[1]*ra,M[2]*ra,M[3]*ra,a0,th]); const m=Math.max(4,Math.ceil(Math.abs(th)/(2*Math.PI)*360)); for(let q=1;q<=m;q++) ts.push(i+q/m); }
  return makeCurve(t => { const i=Math.max(0,Math.min(ns-1,Math.floor(t))), u=t-i, s=S[i]; if(!s[0]) return [s[1]+s[3]*u, s[2]+s[4]*u, s[3], s[4]];
    const a=s[7]+s[8]*u, c=Math.cos(a), z=Math.sin(a); return [s[1]+s[3]*c+s[5]*z, s[2]+s[4]*c+s[6]*z, (-s[3]*z+s[5]*c)*s[8], (-s[4]*z+s[6]*c)*s[8]]; }, ts);
}
/* 直線・円弧・スプラインをつないだ閉じた輪郭（ハッチ境界）を1本の曲線にまとめる。parts：{at, ts} */
function joinCurve(parts){
  const P=[], add = q => P.push(q), pt = (q,e) => q.at(e ? q.ts[q.ts.length-1] : q.ts[0]), line = (a,b) => ({at:u=>[a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, b[0]-a[0], b[1]-a[1]], ts:[0,1]});
  const D = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]), flip = q => { const s=q.ts[0]+q.ts[q.ts.length-1]; return {at:u=>{ const v=q.at(s-u); return [v[0],v[1],-v[2],-v[3]]; }, ts:Array.from(q.ts, t=>s-t).reverse()}; };
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity; for(const q of parts) for(const t of q.ts){ const v=q.at(t); x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]); }
  const tol = Math.max(x1-x0,y1-y0)*1e-5; let gap = 0;       // これより大きい隙間は「境界の欠落」として知らせる
  parts = parts.slice();     // 向きが逆に記録された辺は、つながる向きにそろえる
  if(parts.length>1){ const [p,q]=parts, e=pt(p,1), s=pt(p,0), near=z=>Math.min(D(z,pt(q,0)),D(z,pt(q,1))); if(near(e)>tol && near(s)<=tol) parts[0]=flip(p); }
  for(let i=1;i<parts.length;i++){ const e=pt(parts[i-1],1); if(D(e,pt(parts[i],0))>tol && D(e,pt(parts[i],1))<=tol) parts[i]=flip(parts[i]); }
  parts.forEach((q,i)=>{ gap = Math.max(gap, D(pt(q,1), pt(parts[(i+1)%parts.length],0))); if(i){ const a=pt(P[P.length-1],1), b=pt(q,0); if(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-9) add(line(a,b)); } add(q); });
  { const a=pt(P[P.length-1],1), b=pt(P[0],0); if(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-9) add(line(a,b)); }
  const ts=[0]; P.forEach((q,i)=>{ const z=q.ts, T=z[z.length-1]-z[0]; for(let k=1;k<z.length;k++) ts.push(k===z.length-1 ? i+1 : i+(z[k]-z[0])/T); });
  const at = t => { const i=Math.max(0,Math.min(P.length-1,Math.floor(t))), q=P[i], a=q.ts[0], T=q.ts[q.ts.length-1]-a, v=q.at(a+(t-i)*T); return [v[0],v[1],v[2]*T,v[3]*T]; };
  const J = makeCurve(at, ts); J.gap = gap>tol ? gap : 0; return J;
}
/* NURBS（de Boor。最後の段から微分も求める）。値が不正なら null */
function nurbsCurve(deg, knots, cp, w){
  const n = cp.length/2; if(n < 2 || deg < 1 || deg > 25 || n <= deg || knots.length !== n+deg+1) return null;
  for(let i=0;i<knots.length;i++) if(!Number.isFinite(knots[i]) || (i && knots[i] < knots[i-1])) return null;
  for(let i=0;i<2*n;i++) if(!Number.isFinite(cp[i])) return null;
  if(w) for(const v of w) if(!(v > 0) || !Number.isFinite(v)) return null;
  const t0 = knots[deg], t1 = knots[n]; if(!(t1 > t0)) return null;
  const dx=new Float64Array(deg+1), dy=new Float64Array(deg+1), dw=new Float64Array(deg+1);
  const at = t => {
    t = t<t0 ? t0 : t>t1 ? t1 : t;
    let lo=deg, hi=n-1; while(lo<hi){ const m=(lo+hi+1)>>1; if(knots[m] <= t) lo=m; else hi=m-1; } let k=lo; while(k>deg && knots[k+1]===knots[k]) k--;
    for(let j=0;j<=deg;j++){ const i=k-deg+j, q=w?w[i]:1; dx[j]=cp[2*i]*q; dy[j]=cp[2*i+1]*q; dw[j]=q; }
    let ex=0, ey=0, ew=0;
    for(let r=1;r<=deg;r++) for(let j=deg;j>=r;j--){
      const i=j+k-deg, den=knots[i+deg-r+1]-knots[i], a = den ? (t-knots[i])/den : 0;
      if(r===deg && den){ ex=deg*(dx[j]-dx[j-1])/den; ey=deg*(dy[j]-dy[j-1])/den; ew=deg*(dw[j]-dw[j-1])/den; }
      dx[j]=(1-a)*dx[j-1]+a*dx[j]; dy[j]=(1-a)*dy[j-1]+a*dy[j]; dw[j]=(1-a)*dw[j-1]+a*dw[j];
    }
    const W=dw[deg], x=dx[deg]/W, y=dy[deg]/W; return [x, y, (ex-ew*x)/W, (ey-ew*y)/W];
  };
  let spans=0; for(let i=deg;i<n;i++) if(knots[i+1] > knots[i]) spans++;
  const m = deg===1 && !w ? 1 : Math.max(4, Math.min(48, Math.ceil(3000/spans))), ts=[t0];
  for(let i=deg;i<n;i++) if(knots[i+1] > knots[i]) for(let q=1;q<=m;q++) ts.push(q===m ? knots[i+1] : knots[i]+(knots[i+1]-knots[i])*q/m);
  return makeCurve(at, ts);
}
/* 通過点だけのスプライン：弦長を媒介変数とする3次スプライン補間（接線の指定があれば使う） */
function fitCurve(f, tan0, tan1){
  const P=[]; for(let i=0;i+1<f.length;i+=2){ if(!Number.isFinite(f[i]) || !Number.isFinite(f[i+1])) return null; const l=P[P.length-1]; if(!l || Math.hypot(f[i]-l[0],f[i+1]-l[1])>0) P.push([f[i],f[i+1]]); }
  const n=P.length; if(n<2) return null;
  const u=[0]; for(let i=1;i<n;i++) u.push(u[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const unit = v => { const l = v ? Math.hypot(v[0],v[1]) : 0; return l>0 ? [v[0]/l,v[1]/l] : null; }, T0=unit(tan0), T1=unit(tan1);
  const M=[0,1].map(k=>{ const a=new Float64Array(n), b=new Float64Array(n), c=new Float64Array(n), d=new Float64Array(n); b[0]=b[n-1]=1;
    const h=i=>u[i+1]-u[i], s=i=>(P[i+1][k]-P[i][k])/h(i);
    if(T0){ b[0]=2*h(0); c[0]=h(0); d[0]=6*(s(0)-T0[k]); } if(T1){ a[n-1]=h(n-2); b[n-1]=2*h(n-2); d[n-1]=6*(T1[k]-s(n-2)); }
    for(let i=1;i<n-1;i++){ a[i]=h(i-1); b[i]=2*(h(i-1)+h(i)); c[i]=h(i); d[i]=6*(s(i)-s(i-1)); }
    for(let i=1;i<n;i++){ const q=a[i]/b[i-1]; b[i]-=q*c[i-1]; d[i]-=q*d[i-1]; } const m=new Float64Array(n); m[n-1]=d[n-1]/b[n-1]; for(let i=n-2;i>=0;i--) m[i]=(d[i]-c[i]*m[i+1])/b[i]; return m; });
  const at = t => { let lo=0, hi=n-2; while(lo<hi){ const m=(lo+hi+1)>>1; if(u[m]<=t) lo=m; else hi=m-1; } const i=lo, h=u[i+1]-u[i], A=(u[i+1]-t)/h, B=(t-u[i])/h, o=[0,0,0,0];
    for(let k=0;k<2;k++){ const m0=M[k][i], m1=M[k][i+1], a=P[i][k], b=P[i+1][k]; o[k]=A*a+B*b+((A*A*A-A)*m0+(B*B*B-B)*m1)*h*h/6; o[2+k]=(b-a)/h+((1-3*A*A)*m0+(3*B*B-1)*m1)*h/6; } return o; };
  const m = Math.max(4, Math.min(48, Math.ceil(3000/(n-1)))), ts=[0]; for(let i=0;i<n-1;i++) for(let q=1;q<=m;q++) ts.push(q===m?u[i+1]:u[i]+(u[i+1]-u[i])*q/m);
  return makeCurve(at, ts);
}
/* 平面の変換 M をかけた曲線 */
function mapCurve(C, M){ const at=C.at; return makeCurve(t=>{ const q=at(t); return [M[0]*q[0]+M[2]*q[1]+M[4], M[1]*q[0]+M[3]*q[1]+M[5], M[0]*q[2]+M[2]*q[3], M[1]*q[2]+M[3]*q[3]]; }, C.ts); }
function curveLen(C){ const e=curveEps(C)/C.ts.length; let L=0; for(let i=0;i+1<C.ts.length;i++) L += gaussA(t=>{ const q=C.at(t); return Math.hypot(q[2],q[3]); }, C.ts[i], C.ts[i+1], e); return L; }
/* 折れ線と曲線のあいだの符号付き面積（折れ線の面積に足すと、曲線で囲まれた面積になる） */
function curveBow(C){ const l=curveEps(C), e=l*l*1e9/C.ts.length; let A=0; const p=C.p; for(let i=0;i+1<C.ts.length;i++){ const x=p[2*i], y=p[2*i+1]; A += gaussA(t=>{ const q=C.at(t); return ((q[0]-x)*q[3]-(q[1]-y)*q[2])/2; }, C.ts[i], C.ts[i+1], e); } return A; }
/* 曲線を図形に登録。長さ・面積は元の式から計算 */
function drawCurve(B, E, c, d, lw, C, closed, o){
  let pts = Array.from(C.p); if(!pts.every(Number.isFinite)){ B.bad++; return; }
  if(closed) pts.length -= 2;
  E.exact = true; E.len = curveLen(C); if(closed) E.area = Math.abs(ringSignedArea(pts)+curveBow(C));
  C.cl = closed; const id = B.curves.length, s0 = B.se.length;
  B.poly(E, c, d, lw, pts, closed, Object.assign({curve:true, cv:id}, o||{}));
  C.s0 = s0; C.ns = B.se.length-s0; B.curves.push(C);
}
/* 区間 [a,b] の中で (x,y) に最も近い点。最近点の条件（接線と直交）を二分法で解くので、離れた点からでも正確 */
function nearIn(C, a, b, x, y){
  const G = v => (v[0]-x)*v[2]+(v[1]-y)*v[3], out = (v,t) => ({d:Math.hypot(v[0]-x,v[1]-y), x:v[0], y:v[1], t});
  const va=C.at(a), vb=C.at(b); if(G(va) >= 0) return out(va,a); if(G(vb) <= 0) return out(vb,b);
  let v=va, t=a; for(let i=0;i<70;i++){ const m=(a+b)/2; if(m===a||m===b) break; v=C.at(m); t=m; const q=G(v); if(q===0) break; if(q<0) a=m; else b=m; }
  return out(v,t);
}
const curveNear = (C, q, x, y) => nearIn(C, C.ts[q], C.ts[q+1], x, y);
/* 曲線全体で最も近い点（離隔計測用）。距離が極小になる頂点の前後をすべて調べる */
function curveNearAll(C, x, y){
  const n=C.ts.length, d=i=>Math.hypot(C.p[2*i]-x,C.p[2*i+1]-y); let best=null;
  for(let i=0;i<n;i++){ const e=d(i), l = i>0 ? d(i-1) : C.cl ? d(n-2) : Infinity, r = i<n-1 ? d(i+1) : C.cl ? d(1) : Infinity; if(e>l || e>r) continue;
    for(const q of [i-1,i]) if(q>=0 && q<n-1){ const z=nearIn(C,C.ts[q],C.ts[q+1],x,y); if(!best || z.d<best.d) best=z; } }
  return best;
}
/* 区間 q で fn(点)=0 となる位置（符号の変わる区間を二分法で）。dfn があれば、接しているだけの点（tol 以内）も求める */
function curveRoot(C, q, fn, dfn, tol){
  let a=C.ts[q], b=C.ts[q+1], fa=fn(C.at(a)), fb=fn(C.at(b)); if(fa===0) return C.at(a); if(fb===0) return C.at(b);
  const bis = (h, a, b, ha) => { for(let i=0;i<80;i++){ const m=(a+b)/2, v=C.at(m), f=h(v); if(f===0 || m===a || m===b) return v; if((f>0)===(ha>0)) a=m; else b=m; } return C.at((a+b)/2); };
  if((fa>0)!==(fb>0)) return bis(fn,a,b,fa);
  if(dfn){ const da=dfn(C.at(a)), db=dfn(C.at(b)); if((da>0)!==(db>0)){ const v=bis(dfn,a,b,da); if(Math.abs(fn(v))<=tol) return v; } }
  return null;
}
/* 曲線どうしの交点（ニュートン法） */
function curveCross(C, q, D, r){
  let t=(C.ts[q]+C.ts[q+1])/2, u=(D.ts[r]+D.ts[r+1])/2; const dt=(C.ts[q+1]-C.ts[q]), du=(D.ts[r+1]-D.ts[r]);
  for(let i=0;i<20;i++){ const a=C.at(t), b=D.at(u), ex=b[0]-a[0], ey=b[1]-a[1], den=-a[2]*b[3]+a[3]*b[2]; if(Math.abs(den)<1e-300) return null;
    const st=(-ex*b[3]+ey*b[2])/den, su=(a[2]*ey-a[3]*ex)/den; t+=st; u+=su; if(Math.abs(t-C.ts[q]-dt/2)>dt*1.5 || Math.abs(u-D.ts[r]-du/2)>du*1.5) return null;
    if(Math.abs(st)<1e-14*(Math.abs(t)+1) && Math.abs(su)<1e-14*(Math.abs(u)+1)) break; }
  if(t<C.ts[q]-1e-9*dt || t>C.ts[q+1]+1e-9*dt || u<D.ts[r]-1e-9*du || u>D.ts[r+1]+1e-9*du) return null;
  const a=C.at(t), b=D.at(u); return Math.hypot(a[0]-b[0],a[1]-b[1]) < 1e-9*(Math.abs(a[0])+Math.abs(a[1])+1) ? a : null;
}
/* 線分番号 → {C:曲線, q:区間}（曲線でなければ null） */
function segCurve(s){
  if(!(DOC.seg.f[s]&4)) return null; const A=DOC.curves; let lo=0, hi=A.length-1; while(lo<hi){ const m=(lo+hi+1)>>1; if(A[m].s0<=s) lo=m; else hi=m-1; }
  const C=A[lo]; return C && s>=C.s0 && s<C.s0+C.ns ? {C, q:s-C.s0} : null;
}
/* 拡大表示用：見えている範囲だけを細かく分けた線（座標は表示中心からの差） */
function finePath(cs, path, vb){
  for(const C of cs){ const k=Math.max(1, Math.min(4000, Math.ceil(Math.sqrt(C.sag*VIEW.s/0.1)))), p=C.p, m=C.sag; let on=false;
    for(let q=0;q+1<C.ts.length;q++){ const x0=p[2*q],y0=p[2*q+1],x1=p[2*q+2],y1=p[2*q+3];
      if(Math.max(x0,x1)+m<vb[0] || Math.min(x0,x1)-m>vb[2] || Math.max(y0,y1)+m<vb[1] || Math.min(y0,y1)-m>vb[3]){ on=false; continue; }
      if(!on){ path.moveTo(x0-VIEW.cx, y0-VIEW.cy); on=true; }
      for(let i=1;i<=k;i++){ const v = i===k ? [x1,y1] : C.at(C.ts[q]+(C.ts[q+1]-C.ts[q])*i/k); path.lineTo(v[0]-VIEW.cx, v[1]-VIEW.cy); } } }
  return path;
}
/* 拡大時の塗り：見えている部分の輪郭だけを細かくして塗り直す */
function fineFill(its, path, vb){
  for(const it of its) it.rs.forEach((r,z)=>{ const C=it.cvs[z];
    if(!C){ for(let i=0;i<r.length;i+=2) i ? path.lineTo(r[i]-VIEW.cx,r[i+1]-VIEW.cy) : path.moveTo(r[0]-VIEW.cx,r[1]-VIEW.cy); path.closePath(); return; }
    const n=C.ts.length-1, p=C.p, m=C.sag, k=Math.max(1,Math.min(4000,Math.ceil(Math.sqrt(C.sag*VIEW.s/0.1)))), rv=it.rev[z];
    const s0=rv?n:0; path.moveTo(p[2*s0]-VIEW.cx, p[2*s0+1]-VIEW.cy);
    for(let j=0;j<n;j++){ const a=rv?n-j:j, b=rv?a-1:a+1, x0=p[2*a],y0=p[2*a+1],x1=p[2*b],y1=p[2*b+1];
      const seen = !(Math.max(x0,x1)+m<vb[0] || Math.min(x0,x1)-m>vb[2] || Math.max(y0,y1)+m<vb[1] || Math.min(y0,y1)-m>vb[3]);
      if(seen) for(let i=1;i<k;i++){ const v=C.at(C.ts[a]+(C.ts[b]-C.ts[a])*i/k); path.lineTo(v[0]-VIEW.cx, v[1]-VIEW.cy); }
      path.lineTo(x1-VIEW.cx, y1-VIEW.cy); }
    path.closePath(); });
  return path;
}
/* 輪郭ごとの入れ子の深さ。計算量が大きすぎるときは null */
function ringDepths(rings){
  const n=rings.length, b=new Float64Array(4*n); if(n > 20000) return null;
  rings.forEach((r,i)=>{ let a=Infinity,c=Infinity,d=-Infinity,e=-Infinity; for(let k=0;k<r.length;k+=2){ if(r[k]<a)a=r[k]; if(r[k]>d)d=r[k]; if(r[k+1]<c)c=r[k+1]; if(r[k+1]>e)e=r[k+1]; } b[4*i]=a;b[4*i+1]=c;b[4*i+2]=d;b[4*i+3]=e; });
  const out=new Array(n).fill(0), A=rings.map(r=>Math.abs(ringSignedArea(r))); let cost=0;
  for(let i=0;i<n;i++){
    // 代表点は、辺の中点から輪郭の内側へわずかに寄せた点（輪郭どうしが接していても判定できるように）。自分より大きい輪郭だけを数える
    const r=rings[i], s=ringSignedArea(r)<0?-1:1; let bi=0, bl=-1; for(let k=0;k<r.length;k+=2){ const q=(k+2)%r.length, l=Math.hypot(r[q]-r[k],r[q+1]-r[k+1]); if(l>bl){ bl=l; bi=k; } }
    const q=(bi+2)%r.length, dx=r[q]-r[bi], dy=r[q+1]-r[bi+1], x=(r[bi]+r[q])/2-dy*s*1e-6, y=(r[bi+1]+r[q+1])/2+dx*s*1e-6;
    for(let j=0;j<n;j++){ if(j===i || !(A[j]>A[i]) || x<b[4*j] || x>b[4*j+2] || y<b[4*j+1] || y>b[4*j+3]) continue; cost += rings[j].length; if(cost > 3e8) return null; if(pointInRing(x,y,rings[j])) out[i]++; } }
  return out;
}
/* 別々の輪郭どうしが交差・重複していないか（面積の二重計上・差引きの誤りを防ぐ）。
   触れ合う輪郭は、辺を接点で分けた各部分の中点が相手の内側・外側のどちらにあるかで判定する。
   内側と外側の両方があれば重なり。すべて内側（島）か、すべて外側（隣どうし）なら問題なし */
function ringsCross(rings){
  if(rings.length < 2) return null;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,ne=0; for(const r of rings){ ne+=r.length/2; for(let i=0;i<r.length;i+=2){ x0=Math.min(x0,r[i]);x1=Math.max(x1,r[i]);y0=Math.min(y0,r[i+1]);y1=Math.max(y1,r[i+1]); } }
  if(ne > 400000) return '輪郭が多すぎるため重なりを検証できません';
  const G=Math.max(1,Math.min(1024,Math.ceil(Math.sqrt(ne)))), w=(x1-x0)/G||1, h=(y1-y0)/G||1, cell=new Map(), t0=performance.now(), eps=Math.max(x1-x0,y1-y0)*1e-9, LATE='輪郭が複雑なため重なりを検証できません（時間制限）';
  let ops=0; const cl=v=>Math.max(0,Math.min(G-1,v)), touch=new Map(), n=rings.length;
  const mark=(a,b,i,t)=>{ const k=a*n+b; let m=touch.get(k); if(!m){ m=new Map(); touch.set(k,m); } let q=m.get(i); if(!q){ q=[]; m.set(i,q); } if(t>0&&t<1) q.push(t); };
  for(let a=0;a<n;a++){ const r=rings[a], nr=r.length/2;
    for(let i=0;i<nr;i++){ const j=(i+1)%nr, ax=r[2*i],ay=r[2*i+1],bx=r[2*j],by=r[2*j+1];
      for(let u=cl(Math.floor((Math.min(ax,bx)-eps-x0)/w));u<=cl(Math.floor((Math.max(ax,bx)+eps-x0)/w));u++) for(let v=cl(Math.floor((Math.min(ay,by)-eps-y0)/h));v<=cl(Math.floor((Math.max(ay,by)+eps-y0)/h));v++){
        const k=u*G+v; let c=cell.get(k); if(!c){ c=[]; cell.set(k,c); }
        for(const [o,oi,cx,cy,dx,dy] of c){ if(o===a) continue; if((++ops&65535)===0 && performance.now()-t0>1500) return LATE;
          const rx=bx-ax,ry=by-ay,sx=dx-cx,sy=dy-cy,den=rx*sy-ry*sx,L=Math.hypot(rx,ry),S=Math.hypot(sx,sy); if(!(L>0&&S>0)) continue; const et=eps/L, eq=eps/S;
          if(Math.abs(den)>1e-12*L*S){ const t=((cx-ax)*sy-(cy-ay)*sx)/den,q=((cx-ax)*ry-(cy-ay)*rx)/den; if(t<-et||t>1+et||q<-eq||q>1+eq) continue; if(t>et&&t<1-et&&q>eq&&q<1-eq) return CROSS; mark(a,o,i,t); mark(o,a,oi,q); }
          else if(Math.abs((cx-ax)*ry-(cy-ay)*rx)<=eps*L){ const T=(x,y)=>((x-ax)*rx+(y-ay)*ry)/(L*L), Q=(x,y)=>((x-cx)*sx+(y-cy)*sy)/(S*S), p=T(cx,cy), q=T(dx,dy); if(Math.max(p,q)<-et||Math.min(p,q)>1+et) continue; mark(a,o,i,p); mark(a,o,i,q); mark(o,a,oi,Q(ax,ay)); mark(o,a,oi,Q(bx,by)); } }
        c.push([a,i,ax,ay,bx,by]); } } }
  // 触れ合っている組：a の各部分が o の内側か外側か（輪郭の上は数えない）
  const side=(a,o)=>{ const r=rings[a], q=rings[o], nr=r.length/2, m=touch.get(a*n+o)||new Map(); let I=0,O=0;
    for(let i=0;i<nr;i++){ const j=(i+1)%nr, ts=[0,...(m.get(i)||[]).sort((x,y)=>x-y),1]; if(!m.has(i) && I && O) break;
      for(let k=0;k+1<ts.length;k++){ if((ts[k+1]-ts[k])*Math.hypot(r[2*j]-r[2*i],r[2*j+1]-r[2*i+1])<=4*eps) continue; const t=(ts[k]+ts[k+1])/2, x=r[2*i]+(r[2*j]-r[2*i])*t, y=r[2*i+1]+(r[2*j+1]-r[2*i+1])*t;
        if(performance.now()-t0>1500) return null; if(ringDist(x,y,q)<=2*eps) continue; if(pointInRing(x,y,q)) I++; else O++; if(I&&O) return [I,O]; } }
    return [I,O]; };
  for(const k of touch.keys()){ const a=Math.floor(k/n), o=k%n; if(a>o) continue; const s=side(a,o); if(!s) return LATE; if(s[0]&&s[1]) return CROSS; const z=side(o,a); if(!z) return LATE; if(z[0]&&z[1]) return CROSS; if(!s[0]&&!s[1]&&!z[0]&&!z[1]) return DUP; }
  return null;
}
const CROSS = '輪郭どうしが重なっています', DUP = '同じ輪郭が重複しています';
function ringDist(x, y, r){ const n=r.length/2; let d=Infinity; for(let i=0;i<n;i++){ const j=(i+1)%n; d=Math.min(d, distSeg(x,y,r[2*i],r[2*i+1],r[2*j],r[2*j+1]).d); } return d; }
/* 図形の一部が、切り抜き・ワイプアウトで隠れているか（線の途中だけが隠れる場合も調べる） */
function partHidden(E){
  const rs=[], t0=performance.now(); if(E.clip>=0){ const c=DOC.clips[E.clip]; rs.push([c[0],c[1],c[2],c[1],c[2],c[3],c[0],c[3]], ...c.rs); }
  for(const m of DOC.masks) if(m.band>E.band && m.P.vis){ rs.push(m.r); if(m.clip>=0){ const c=DOC.clips[m.clip]; rs.push([c[0],c[1],c[2],c[1],c[2],c[3],c[0],c[3]], ...c.rs); } }
  if(!rs.length) return false;
  for(const o of E.geo) for(const p of o.p ? [o.p] : o.rs){ const n=p.length/2, st=o.sg?2:1, last=o.sg?n-1:(o.rs||o.cl)?n:n-1;
    for(let i=0;i<last;i+=st){ const j=(i+1)%n, ax=p[2*i],ay=p[2*i+1],bx=p[2*j],by=p[2*j+1], dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy, ts=[0,1]; if(performance.now()-t0>800) return true;
      for(const r of rs){ const k=r.length/2; for(let q=0;q<k;q++){ const z=(q+1)%k, h=segInter(ax,ay,bx,by,r[2*q],r[2*q+1],r[2*z],r[2*z+1]); if(h && l2>0) ts.push(((h[0]-ax)*dx+(h[1]-ay)*dy)/l2); } }
      ts.sort((a,b)=>a-b); for(let q=0;q+1<ts.length;q++) if(ts[q+1]-ts[q]>1e-9){ const t=(ts[q]+ts[q+1])/2; if(covered(E, ax+dx*t, ay+dy*t)) return true; } } }
  // 塗りの内側だけが隠れる場合（輪郭には触れないワイプアウト）
  const reg = E.rings || E.geo.filter(o=>o.rs).flatMap(o=>o.rs); if(!reg.length) return false;
  for(const r of rs){ const n=r.length/2, s=ringSignedArea(r)<0?-1:1; for(let i=0;i<n;i++){ const j=(i+1)%n, dx=r[2*j]-r[2*i], dy=r[2*j+1]-r[2*i+1], x=(r[2*i]+r[2*j])/2-dy*s*1e-6, y=(r[2*i+1]+r[2*j+1])/2+dx*s*1e-6;
    if(covered(E,x,y)){ let d=0; for(const q of reg) if(pointInRing(x,y,q)) d++; if(d%2) return true; } if(performance.now()-t0>800) return true; } }
  return false;
}
