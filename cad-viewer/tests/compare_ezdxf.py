"""ランダムに作った図面（入れ子・反転・縦横の倍率違いのブロックを含む）を読み込み、各図形の長さと範囲を ezdxf の行列計算と照合する。
使い方: python tests/compare_ezdxf.py [乱数の種]   （pip install ezdxf playwright）"""
import os, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TMP=tempfile.mkdtemp()
import random, math, json, asyncio, threading, http.server, functools, sys
import ezdxf
from ezdxf import path as P
from ezdxf.math import Vec3, area as parea
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 1; random.seed(SEED); R=random.uniform
def ents(sp, d, depth, blocks):
    for _ in range(random.randint(2,6)):
        ex=(0,0,random.choice([1,1,-1])); a={'extrusion':ex}; k=random.choice('LCAEWSHOPTX3')
        p=(R(-100,100),R(-100,100))
        if k=='L': sp.add_line(p,(R(-100,100),R(-100,100)))
        elif k=='C': sp.add_circle(p,R(1,50),dxfattribs=a)
        elif k=='A': sp.add_arc(p,R(1,50),R(0,360),R(0,360),dxfattribs=a)
        elif k=='E': t=R(0,6); sp.add_ellipse(p,major_axis=(R(5,50),R(5,50)),ratio=R(.1,1),start_param=t,end_param=t+R(.5,6),dxfattribs=a)
        elif k=='W': sp.add_lwpolyline([(R(-50,50),R(-50,50),random.choice([0,R(-1,1)])) for _ in range(5)],format='xyb',close=random.random()<.5,dxfattribs=a)
        elif k=='O': sp.add_polyline2d([(R(-50,50),R(-50,50),random.choice([0,R(-1,1)])) for _ in range(5)],format='xyb',close=random.random()<.5,dxfattribs=a)
        elif k=='S': sp.add_open_spline([(R(-50,50),R(-50,50)) for _ in range(6)]) if hasattr(sp,'add_open_spline') else None
        elif k=='P': sp.add_polyline3d([(R(-50,50),R(-50,50),R(-9,9)) for _ in range(4)],close=random.random()<.5)
        elif k=='3': sp.add_3dface([(R(-50,50),R(-50,50)) for _ in range(4)])
        elif k=='X' and blocks:
            sc=R(.2,3); u=random.random()<.5
            sp.add_blockref(random.choice(blocks),p,dxfattribs={**a,'rotation':R(0,360),'xscale':sc*random.choice([1,-1]),'yscale':sc if u else R(.2,3)*random.choice([1,-1]),**({'column_count':3,'row_count':2,'column_spacing':30,'row_spacing':20} if random.random()<.2 else {})})
exp=[]
for n in range(25):
    d=ezdxf.new('R2010'); d.header['$INSUNITS']=6; bl=[]
    for i in range(3):
        b=d.blocks.new(f'B{i}',base_point=(R(-10,10),R(-10,10))); ents(b,d,1,bl); bl.append(f'B{i}')
    m=d.modelspace(); ents(m,d,0,bl); m.add_blockref(bl[-1],(0,0)); m.add_blockref(bl[-1],(0,0),dxfattribs={'xscale':-2,'yscale':.7,'rotation':33})
    d.saveas(f'{TMP}/f{n}.dxf')
    out=[]
    from ezdxf.math import Matrix44
    def walk(sp,M):
        for e in sp:
            if e.dxftype()=='INSERT':
                for q in e.multi_insert(): walk(d.blocks.get(q.dxf.name), q.matrix44()*M)
                continue
            pth=P.make_path(e).transform(M)
            v=list(pth.flattening(1e-4,segments=64)); L=sum(math.hypot(a.x-b.x,a.y-b.y) for a,b in zip(v,v[1:]))
            out.append((e.dxftype(),L,[min(q.x for q in v),min(q.y for q in v),max(q.x for q in v),max(q.y for q in v)]))
    walk(m,Matrix44())
    exp.append(out)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
PORT=8900+SEED%50
class H(Q):
    def translate_path(self,p): return (TMP+'/' if p.startswith('/fz/') else ROOT+'/')+p.split('/fz/')[-1].lstrip('/').split('?')[0]
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),H).serve_forever,daemon=True).start()
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'], **({'executable_path':os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {})); pg=await b.new_page(); await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); bad=0; tot=0
        for n,ex in enumerate(exp):
            r=await pg.evaluate("""async n=>{ const u=await (await fetch('/fz/f'+n+'.dxf')).arrayBuffer(); await __cad.loadBuffer(u,'f.dxf','dxf'); const D=__cad.DOC; return [D.status,D.diag.map(d=>d.msg),D.ents.map(E=>{ const b=[1e99,1e99,-1e99,-1e99]; const sc=p=>{for(let i=0;i<p.length;i+=2){b[0]=Math.min(b[0],p[i]);b[1]=Math.min(b[1],p[i+1]);b[2]=Math.max(b[2],p[i]);b[3]=Math.max(b[3],p[i+1]);}}; for(const g of E.geo){ g.p?sc(g.p):g.rs.forEach(sc); if(g.p) for(const a of g.sa ? new Set(g.sa) : [g.arc]) if(a>=0) __cad.arcExt(D.arcs[a]).forEach(sc); } return [E.t,E.len,b,E.exact]; })]; }""", n)
            if r[0]!='ok': print(n,r[0],r[1])
            A=[x for x in ex if x[1] is not None]; B=list(r[2])
            tot+=len(A)
            rest=[]
            for t,L,bb in A:
                k=next((i for i,x in enumerate(B) if abs(x[1]-L)<=2e-4*(L+1) and all(abs(u-v)<.06 for u,v in zip(x[2],bb))),None)
                if k is not None: B.pop(k); hit=1
                else: rest.append((t,L,bb))
            Lx=sum(x[1] for x in rest); Lo=sum(x[1] for x in B); U=lambda q:[f(z[i] for z in q) for i,f in enumerate((min,min,max,max))]
            un=len(rest)
            if rest or B:
                bx=U([x[2] for x in rest]) if rest else None; bo=U([x[2] for x in B]) if B else None
                ok=bx and bo and abs(Lx-Lo)<3e-4*(Lx+1) and all(abs(u-v)<.06 for u,v in zip(bx,bo))
                if not ok: bad+=1; print(n,'NG 残り',len(rest),len(B),Lx,Lo,bx,bo,[(x[0],round(x[1],2)) for x in B][:6],[(x[0],round(x[1],2)) for x in rest][:12])
        print('照合',tot,'図形　不一致',bad); await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
