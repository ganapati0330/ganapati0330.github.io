import struct, math, sys
MODE = sys.argv[1] if len(sys.argv)>1 else ''
GROUPS = MODE != ''
VER=900 if MODE=='ver900' else 600
out=bytearray()
def u8(v): out.extend(struct.pack('<B',v))
def u16(v): out.extend(struct.pack('<H',v))
def u32(v): out.extend(struct.pack('<I',v))
def f64(v): out.extend(struct.pack('<d',v))
def pad(n): out.extend(b'\0'*n)
def s(t):
    b=t.encode('cp932')
    if len(b)<255: u8(len(b))
    else: u8(255); u16(len(b))
    out.extend(b)
out.extend(b'JwwData.'); u32(VER); s('テスト図面メモ'); u32(3); u32(0)
for g in range(16):
    u32(2 if g!=5 else 0); u32(0); f64((1e308 if MODE=='scale' else 100.0 if g==0 else 1.0 if MODE in ('mid','near') else 500.0) if GROUPS else (100.0 if g==0 else (1.0 if g==1 else 50.0))); u32(0)
    for l in range(16): u32(2 if not (g==0 and l==9) else 0); u32(0)
pad(14*4+5*4+4+4+16+8+4+4+8+16+16)
for g in range(16):
    for l in range(16): s({(0,0):'敷地',(0,1):'建物',(0,2):'文字',(1,0):'図枠'}.get((g,l),''))
for g in range(16): s({0:'配置図',1:'図枠'}.get(g,''))
pad(8+8+4+8); pad(16); pad(4+8+16+8+16); pad(8*28); pad(24+4+16+8+4)
pad(80+8+80+160+8*16+5*20+4*16+44+8+12+40+32+8)
pad(257*8)
for k in range(257): s(''); pad(16)
pad(33*16)
for k in range(33): s(''); pad(4+80)
pad(10*28+24+8+20+48)
HDR=len(out)
# ---- entities ----
classes={}; idx=[1]
def tag(cls):
    if cls in classes: u16(0x8000|classes[cls])
    else:
        u16(0xFFFF); u16(VER); u16(len(cls)); out.extend(cls.encode()); classes[cls]=idx[0]; idx[0]+=1
    idx[0]+=1
def base(ps=1,pc=2,ly=0,gl=0,pw=1): u32(0); u8(ps); u16(pc); u16(pw); u16(ly); u16(gl); u16(0)
def sen_body(x1,y1,x2,y2,**k): base(**k); f64(x1);f64(y1);f64(x2);f64(y2)
def sen(*a,**k): tag('CDataSen'); sen_body(*a,**k)
def enko(cx,cy,r,sa,aa,tilt,ratio,full,**k): tag('CDataEnko'); base(**k); [f64(v) for v in (cx,cy,r,sa,aa,tilt,ratio)]; u32(full)
def ten_body(x,y,**k): base(**k); f64(x); f64(y); u32(0)
def tensp(x,y): tag('CDataTen'); base(ps=100); f64(x); f64(y); u32(0); u32(3); f64(0); f64(1)
def ten(x,y,**k): tag('CDataTen'); ten_body(x,y,**k)
def moji_body(x1,y1,x2,y2,sx,sy,ang,txt,**k): base(**k); [f64(v) for v in (x1,y1,x2,y2)]; u32(0); f64(sx);f64(sy);f64(0.5);f64(ang); s('ＭＳ ゴシック'); s(txt)
def moji(*a,**k): tag('CDataMoji'); moji_body(*a,**k)
ents=[]
# 1000x600 paper mm at 1/100 => 100m x 60m
items=[] if GROUPS else [
 lambda: sen(0,0,1000,0,ly=0), lambda: sen(1000,0,1000,600,ly=0), lambda: sen(1000,600,0,600,ly=0), lambda: sen(0,600,0,0,ly=0),
 lambda: sen(0,-100,1000,-100,ps=2,pc=3,ly=0),
 lambda: enko(500,300,100,0,2*math.pi,0,1,1,pc=5,ly=1),
 lambda: enko(500,300,150,0,math.pi/2,0,1,0,pc=8,ly=1),
 lambda: enko(800,800,150,0,1.5*math.pi,math.radians(20),0.4,0,pc=4,ly=1),
 lambda: ten(100,700,pc=2,ly=2), lambda: ten(300,700,pc=2,ly=2),
 lambda: moji(400,450,520,450,6,6,0,'地番１２３－４',pc=2,ly=2),
 lambda: moji(50,50,98,77.7,4,4,30,'左下ABC',pc=7,ly=2),
 lambda: sen(0,0,50,50,ly=9),
 lambda: sen(-50,-50,1200,-50,ly=0,gl=1),
]
if GROUPS:
    items=[lambda: sen(0,0,100,0,ly=0,gl=1), lambda: sen(100,0,200,0,ly=0,gl=2), lambda: sen(0,10,50,10,ly=0,gl=0), lambda: sen(0,20,50,20,ly=0,gl=0), lambda: enko(300,0,50,0,2*math.pi,0,1,1,ly=0,gl=1), lambda: sen(50,-20,50,20,ly=0,gl=0)]
if MODE=='overlap':     # 同じ位置に 1/100（グループ0）と 1/500（グループ1）の線
    items=[lambda: sen(0,0,100,0,ly=0,gl=0), lambda: sen(0,0,100,0,ly=0,gl=1), lambda: sen(0,50,100,50,ly=0,gl=0)]
if MODE=='mid':         # 1/100 の線の両端が、1/1 の長い線の途中に重なる
    items=[lambda: sen(0,0,100,0,ly=0,gl=0), lambda: sen(-50,0,150,0,ly=0,gl=1), lambda: sen(0,40,100,40,ly=0,gl=0)]
if MODE in ('scale','ver900'): items=[lambda: sen(0,0,100,0,ly=0,gl=0)]
if MODE=='ellipse': items=[lambda: enko(0,0,1000,0,2*math.pi,0,0.5,1,ly=0,gl=0), lambda: enko(3000,0,1000,0,math.pi/2,math.pi/6,0.5,0,ly=0,gl=0)]
if MODE=='circsolid': items=[lambda: sen(0,0,100,0,ly=0,gl=0), lambda: csolid()]
def csolid(): tag('CDataSolid'); base(ps=101,ly=0); [f64(v) for v in (0,0,50,1,0,0,2*math.pi,100)]
if MODE=='badradius':
    items=[lambda: sen(0,0,100,0,ly=0,gl=0), lambda: enko(0,0,-100,0,2*math.pi,0,1,1,ly=0,gl=0), lambda: enko(0,0,50,1e20,1e20,0,1,0,ly=0,gl=0)]
if MODE=='block':       # グループ1（1/500）に配置したブロック。中の図形はグループ0
    items=[lambda: sen(0,0,10,0,ly=0,gl=1), lambda: blk1(200,0)]
if MODE=='dim': items=[lambda: dim1()]
if MODE=='near': items=[lambda: sen(0,0,100000,0,ly=0,gl=0), lambda: sen(0,0.05,100000,0.05,ly=0,gl=1)]      # 0.05mm 離れた、縮尺の違う線
if MODE=='mixed': items=[lambda: sen(0,0,100,0,ps=11,gl=0), lambda: sen(0,20,100,20,gl=1)]
if MODE=='objref': items=[lambda: sen(0,0,100,0), lambda: (u16(1))]
if MODE=='pen': items=[lambda: sen(0,0,100,0,pw=1), lambda: sen(0,20,100,20,pw=5), lambda: sen(0,40,100,40,pw=50), lambda: tensp(50,60), lambda: moji(0,80,40,80,6,6,0,'地番１－２')]
def dim1():
    tag('CDataSunpou'); base(ly=0); sen_body(0,20,100,20,ly=0); moji_body(45,22,55,22,3,3,0,'10000',ly=0); u16(0); sen_body(0,0,0,20,ly=0); sen_body(100,0,100,20,ly=0)
    for (x,y) in ((0,20),(100,20),(0,0),(100,0)): ten_body(x,y,ly=0)
if MODE=='nest':        # グループ1（1/500）に置いた外側ブロック → 中のブロック（グループ2）→ 図形（グループ0）
    items=[lambda: sen(0,0,10,0,ly=0,gl=0), lambda: nest1(200,0)]
def nest1(x,y):
    tag('CDataBlock'); base(ly=0,gl=1); f64(x);f64(y);f64(1);f64(1);f64(0); u32(8)
def blk1(x,y):
    tag('CDataBlock'); base(ly=0,gl=1); f64(x);f64(y);f64(1);f64(1);f64(0); u32(7)
for f in items: f()
# solid
def solid():
    tag('CDataSolid'); base(pc=10,ly=1); [f64(v) for v in (1100,200, 1300,400, 1300,200, 1100,400)]; u32(0x0000FF)  # x1,y1,x4,y4,x2,y2,x3,y3 ; red
if not GROUPS: solid()
# dimension
def sunpou():
    tag('CDataSunpou'); base(ly=0)
    sen_body(0,-50,1000,-50,ly=0); moji_body(480,-45,520,-45,3,3,0,'100000',ly=0)
    u16(0); sen_body(0,0,0,-55,ly=0); sen_body(1000,0,1000,-55,ly=0)
    for (x,y) in ((0,-50),(1000,-50),(0,0),(1000,0)): ten_body(x,y,ly=0)
if not GROUPS: sunpou()
# block insert
def blockins(x,y,ang):
    tag('CDataBlock'); base(ly=1); f64(x);f64(y);f64(1);f64(1);f64(ang); u32(7)
if not GROUPS: blockins(1400,600,0); blockins(1500,600,math.pi/4)
NMAIN=len(items)+(0 if GROUPS else 1+1+2)
out[HDR:HDR]=struct.pack('<H',NMAIN)
# block list
u16(2 if MODE=='nest' else 1)
tag('CDataList'); base(); u32(7); u32(1); u32(0); s('マーク')
u16(3)
sen(-20,0,20,0,pc=6); sen(0,-20,0,20,pc=6); enko(0,0,15,0,2*math.pi,0,1,1,pc=6)
if MODE=='nest':
    tag('CDataList'); base(); u32(8); u32(1); u32(0); s('外側'); u16(2)
    tag('CDataBlock'); base(ly=0,gl=2); f64(50);f64(0);f64(1);f64(1);f64(0); u32(7)
    sen(0,30,100,30,ly=0,gl=0)
open(('data/t_jww_%s.jww' % MODE) if GROUPS else 'data/t_jww.jww','wb').write(out.replace('地番１'.encode('cp932'), b'\x92\x6e\x94\x20\x82\x50') if MODE=='pen' else out); print(len(out))
