"""テスト用図面の生成（ezdxf が必要: pip install ezdxf）。正解値は run_tests.py に記載"""
import ezdxf, math, subprocess, sys, os
os.makedirs('data', exist_ok=True)
# 基本図形（単位 m）
d = ezdxf.new('R2010', setup=True); d.header['$INSUNITS'] = 6; m = d.modelspace()
for n,c in [('交差',1),('枠',2),('円',3),('INS',4),('B',5),('ハッチ',6),('文字',7)]: d.layers.add(n, color=c)
m.add_line((0,0),(10,10), dxfattribs={'layer':'交差'}); m.add_line((0,10),(10,0), dxfattribs={'layer':'交差'})
m.add_line((20,0),(30,0), dxfattribs={'layer':'交差'})
m.add_lwpolyline([(100,0),(200,0),(200,60),(100,60)], close=True, dxfattribs={'layer':'枠'})
m.add_circle((50,50), 10, dxfattribs={'layer':'円'})
m.add_lwpolyline([(0,100,0,0,1),(20,100,0,0,0)], format='xyseb', dxfattribs={'layer':'枠'})      # 半円弧 長さ 10π
m.add_lwpolyline([(0,150,0,0,1),(20,150,0,0,1)], format='xyseb', close=True, dxfattribs={'layer':'枠'})  # 円 面積 100π
blk = d.blocks.new('BLK'); blk.add_line((0,0),(5,0), dxfattribs={'layer':'B'})
m.add_blockref('BLK', (300,0), dxfattribs={'layer':'INS'})
h = m.add_hatch(dxfattribs={'layer':'ハッチ'}); h.set_pattern_fill('ANSI31', scale=1); h.paths.add_polyline_path([(400,0),(420,0),(420,20),(400,20)])
m.add_text('地番１２３－４', height=2, dxfattribs={'layer':'文字','insert':(120,30)})
m.add_lwpolyline([(500,0),(510,10),(510,0),(500,10)], close=True, dxfattribs={'layer':'枠'})   # 自己交差
d.saveas('data/t_basic.dxf')
# 単位なし
d = ezdxf.new('R2000'); d.header['$INSUNITS'] = 0; m = d.modelspace(); m.add_line((0,0),(1000,0)); m.add_line((0,0),(0,500)); d.saveas('data/t_unitless.dxf')
# マイクロインチ
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 8; m = d.modelspace(); m.add_line((0,0),(1000000,0)); d.saveas('data/t_microinch.dxf')
# 外れ値（40本＋遠方1本）
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
for i in range(40): m.add_line((i*2,0),(i*2,50))
m.add_line((1e6,1e6),(1e6+1,1e6)); d.saveas('data/t_outlier.dxf')
# 外部参照・未対応図形
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); m.add_line((0,0),(10,0))
d.add_xref_def('base_map.dwg', 'XREF1'); m.add_blockref('XREF1', (0,0))
m.add_xline((0,0),(1,1)); d.saveas('data/t_xref.dxf')
subprocess.check_call([sys.executable, 'gen_jww.py'])
print('ok')

# ===== v1.20 で追加したテスト図面 =====
import math
# 曲線スナップ・離隔（単位 m）
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_circle((0,0), 100)                       # 半径100m
m.add_line((-200,50),(200,50))                 # 円と交差：x=±√7500
m.add_arc((150,0), 80, 90, 270)                # 円弧（円と交差）
m.add_lwpolyline([(300,0),(400,0),(400,100),(300,100)], close=True)
m.add_lwpolyline([(500,0),(510,10),(510,0),(500,10)], close=True)        # 自己交差（蝶形）
m.add_line((600,0),(700,0)); m.add_line((600,0),(700,0))                  # 完全に重なった2本
m.add_lwpolyline([(800,0),(900,0),(900,50),(800,50)], dxfattribs={'const_width':2})     # 幅付きポリライン
d.layers.add('@HACK'); m.add_line((0,300),(10,300), dxfattribs={'layer':'@HACK'})
d.saveas('data/t_curves.dxf')
# レイアウト（モデル＋2レイアウト）
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 4; m = d.modelspace(); m.add_line((0,0),(1000,0))
l1 = d.layouts.get('Layout1'); l1.add_line((0,0),(100,0)); l1.add_text('図枠1', height=5, dxfattribs={'insert':(10,10)})
l2 = d.layouts.new('配置図'); l2.add_circle((50,50),20)
d.saveas('data/t_layout.dxf')
# 表示順序・ワイプアウト・文字スタイル・寸法ブロックなし・引出線
d = ezdxf.new('R2010', setup=True); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_line((0,5),(20,5))
w = m.add_wipeout([(5,0),(15,0),(15,10),(5,10)])
m.add_line((0,7),(20,7))
st = d.styles.new('明朝体', dxfattribs={'font':'msmincho.ttc'}); st.dxf.oblique = 15
m.add_text('明朝の文字', height=2, dxfattribs={'style':'明朝体','insert':(0,20)})
dim = m.add_linear_dim(base=(0,-10), p1=(0,0), p2=(20,0)); # render しない → 寸法ブロックなし
dim.dimension.dxf.text = '<>'; dim.dimension.dxf.actual_measurement = 20.0
dim.dimension.dxf.text_midpoint = (10,-9)
l = m.add_line((30,0),(40,0)); l2 = m.add_line((30,1),(40,1))
m.set_redraw_order({l.dxf.handle: 'FF0', l2.dxf.handle: 'FE0'})
d.saveas('data/t_misc.dxf')
# 不正なファイル
open('data/t_notcad.dxf','w').write('これはCADファイルではありません\n単なるテキストです\n')
src = open('data/t_basic.dxf', encoding='utf-8').read()
open('data/t_truncated.dxf','w', encoding='utf-8').write(src[:len(src)*2//3])
lines = src.split('\n')
for i in range(len(lines)-1):
    if lines[i].strip()=='LINE' and lines[i-1].strip()=='0':
        for j in range(i, i+40):
            if lines[j].strip()=='10': lines[j+1] = 'abc'; break
        break
open('data/t_badcoord.dxf','w', encoding='utf-8').write('\n'.join(lines))
# バイナリDXF
for v in ['R12','R2010']:
    d = ezdxf.new(v); d.header['$INSUNITS'] = 6; m = d.modelspace(); m.add_line((0,0),(10,0)); m.add_circle((5,5),2)
    m.add_text('バイナリ日本語', height=1, dxfattribs={'insert':(0,-3)})
    if v=='R12': d.encoding = 'cp932'
    d.saveas(f'data/t_binary_{v}.dxf', fmt='bin')
subprocess.check_call([sys.executable, 'gen_jww.py', 'groups'])
print('ok v1.20')

# ===== v1.21 で追加したテスト図面 =====
src = open('data/t_basic.dxf', encoding='utf-8').read().split('\n')
def first_entity(lines, typ):
    for i in range(1,len(lines)):
        if lines[i].strip()==typ and lines[i-1].strip()=='0': return i
L = src[:]; i = first_entity(L, 'LINE')
for j in range(i, i+40):
    if L[j].strip()=='10': L[j+1] = '12abc'; break
open('data/t_strict.dxf','w',encoding='utf-8').write('\n'.join(L))
L = src[:]; i = first_entity(L, 'LINE')
for j in range(i, i+40):
    if L[j].strip()=='10': del L[j:j+2]; break
open('data/t_missing.dxf','w',encoding='utf-8').write('\n'.join(L))
L = src[:]; i = first_entity(L, 'CIRCLE')
for j in range(i, i+40):
    if L[j].strip()=='40': L[j+1] = '-10.0'; break
open('data/t_negradius.dxf','w',encoding='utf-8').write('\n'.join(L))
# 重なる塗り・ワイプアウトと文字/点の前後・曲線境界のハッチ・スプライン
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
for x0 in (0, 5):
    h = m.add_hatch(color=1); h.paths.add_polyline_path([(x0,0),(x0+10,0),(x0+10,10),(x0,10)])
m.add_text('■■', height=4, dxfattribs={'insert':(22,3)}); m.add_point((24,8))
m.add_wipeout([(20,0),(30,0),(30,10),(20,10)])
m.add_text('■■', height=4, dxfattribs={'insert':(42,3)})
h = m.add_hatch(color=3); ep = h.paths.add_edge_path(); ep.add_line((60,0),(80,0)); ep.add_arc((70,0),10,0,180,ccw=True)
m.add_spline([(0,30),(10,40),(20,30),(30,40)])
d.saveas('data/t_order.dxf')
print('ok v1.21')

# ===== v1.40 で追加したテスト図面（正解値は ezdxf の座標変換で計算し expected_v140.json に保存） =====
import json
from ezdxf.math import OCS, Vec3
exp = {}
def tilt(name, ent, pts_ocs, ex):
    ocs = OCS(ex); exp[name] = [[round(ocs.to_wcs(Vec3(p)).x,9), round(ocs.to_wcs(Vec3(p)).y,9)] for p in pts_ocs]
for i, ex in enumerate([(0,0.6,0.8),(0.3,-0.5,0.7),(0,0,-1)]):
    d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); ex = Vec3(ex).normalize()
    m.add_circle((10,20,100), 5, dxfattribs={'extrusion':ex}); tilt(f'circle{i}', None, [(10,20,100)], ex)
    m.add_lwpolyline([(0,0),(10,0),(10,5)], dxfattribs={'extrusion':ex,'elevation':40}); tilt(f'lw{i}', None, [(0,0,40),(10,0,40),(10,5,40)], ex)
    m.add_solid([(0,0,30),(4,0,30),(0,4,30),(4,4,30)], dxfattribs={'extrusion':ex}); tilt(f'solid{i}', None, [(0,0,30),(4,0,30),(4,4,30),(0,4,30)], ex)
    m.add_text('T', height=1, dxfattribs={'extrusion':ex,'insert':(3,4,50)}); tilt(f'text{i}', None, [(3,4,50)], ex)
    b = d.blocks.new('Q'); b.add_line((0,0),(1,0)); m.add_blockref('Q',(7,8,60), dxfattribs={'extrusion':ex}); tilt(f'ins{i}', None, [(7,8,60),(8,8,60)], ex)
    m.add_point((1,2,3), dxfattribs={'extrusion':ex})
    d.saveas(f'data/t_ocs{i}.dxf')
json.dump(exp, open('data/expected_v140.json','w'))
sq = lambda x,y,a: [(x-a,y-a),(x+a,y-a),(x+a,y+a),(x-a,y+a)]
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
for i, st in enumerate([0,1,2]):       # 100m角・60m角・20m角 → 通常 6800 / 外側のみ 6400 / 無視 10000
    for solid in (True, False):
        h = m.add_hatch(color=1, dxfattribs={'hatch_style':st});  cx = i*200; cy = 0 if solid else 200
        if not solid: h.set_pattern_fill('ANSI31', scale=1)
        h.dxf.hatch_style = st
        for a, f in ((50,1),(30,16),(10,0)): h.paths.add_polyline_path(sq(cx,cy,a), is_closed=True, flags=f)
d.saveas('data/t_island.dxf')
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_line((0,0),(100,0)); m.add_wipeout([(40,-10),(60,-10),(60,10),(40,10)])
m.add_lwpolyline([(0,50,2,10,0),(100,50,0,0,0)], format='xyseb')              # 可変幅 2m→10m
st = d.mline_styles.get('Standard')
m.add_mline([(0,100),(100,100),(100,150)])
m.add_xline((0,-50),(1,0)); m.add_ray((0,-60),(1,0))
t = m.add_text('フィット', height=5, dxfattribs={'insert':(0,200)}); t.dxf.halign = 5; t.dxf.align_point = (80,200)
t = m.add_text('両端揃え', height=5, dxfattribs={'insert':(0,230)}); t.dxf.halign = 3; t.dxf.align_point = (80,230)
b = d.blocks.new('C'); b.add_circle((0,0),10); m.add_blockref('C',(200,0), dxfattribs={'xscale':2,'yscale':1})
d.saveas('data/t_width.dxf')
# ビューポート（1/500、90度回転つき1枚）
d = ezdxf.new('R2010', setup=True); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_circle((1000,2000), 20); m.add_text('現地', height=5, dxfattribs={'insert':(1000,2000)}); m.add_line((1000,2000),(5000,2000))
p = d.layout('Layout1'); p.add_viewport(center=(100,100), size=(100,80), view_center_point=(1000,2000), view_height=160)
d.saveas('data/t_viewport.dxf')
# 異常値
def one(name, body): open('data/'+name,'w').write('0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nLINE\n8\n0\n10\n0\n20\n0\n11\n10\n21\n0\n'+body+'0\nENDSEC\n0\nEOF\n')
one('t_hugeangle.dxf', '0\nARC\n8\n0\n10\n0\n20\n0\n40\n5\n50\n1e20\n51\n-1e20\n')
one('t_hugecount.dxf', '0\nHATCH\n8\n0\n10\n0\n20\n0\n30\n0\n2\nX\n70\n1\n71\n0\n91\n999999999\n92\n2\n72\n0\n73\n1\n93\n2000000000\n10\n0\n20\n0\n10\n1\n20\n0\n10\n1\n20\n1\n97\n0\n75\n0\n76\n1\n')
blk = ''.join(f'0\nBLOCK\n8\n0\n2\nN{i}\n70\n0\n10\n0\n20\n0\n' + (f'0\nINSERT\n8\n0\n2\nN{i+1}\n10\n0\n20\n0\n'*30 if i<12 else '0\nLINE\n8\n0\n10\n0\n20\n0\n11\n1\n21\n1\n') + '0\nENDBLK\n8\n0\n' for i in range(13))
open('data/t_bomb.dxf','w').write('0\nSECTION\n2\nBLOCKS\n'+blk+'0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nINSERT\n8\n0\n2\nN0\n10\n0\n20\n0\n0\nENDSEC\n0\nEOF\n')
# 版ごとの互換性（日本語・ブロック・寸法・ハッチ・ポリライン）
for v in ['R12','R2000','R2004','R2007','R2010','R2013','R2018']:
    d = ezdxf.new(v, setup=True); 
    if v < 'R2007' or v=='R12': d.encoding = 'cp932'
    d.header['$INSUNITS'] = 6; m = d.modelspace(); d.layers.add('道路', color=3)
    m.add_line((0,0),(100,0), dxfattribs={'layer':'道路'}); m.add_text('地番12-3', height=2, dxfattribs={'insert':(5,5),'layer':'道路'})
    b = d.blocks.new('印'); b.add_circle((0,0),3); m.add_blockref('印',(50,50))
    if v!='R12':
        m.add_lwpolyline([(0,0),(100,0),(100,60),(0,60)], close=True)
        h = m.add_hatch(); h.paths.add_polyline_path([(10,10),(20,10),(20,20),(10,20)])
        m.add_linear_dim(base=(0,-10), p1=(0,0), p2=(100,0)).render()
    else: m.add_polyline2d([(0,0),(100,0),(100,60),(0,60)], close=True)
    d.saveas(f'data/t_ver_{v}.dxf')
for a in ('overlap','badradius','block'): subprocess.check_call([sys.executable, 'gen_jww.py', a])
print('ok v1.40')

# ===== v1.50 で追加したテスト図面 =====
from ezdxf.xclip import XClip
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
b = d.blocks.new('路線'); b.add_line((0,0),(100,0)); b.add_line((0,5),(100,5)); b.add_text('枠の外', height=2, dxfattribs={'insert':(80,1)}); b.add_text('枠の中', height=2, dxfattribs={'insert':(42,1)})
i1 = m.add_blockref('路線',(1000,500), dxfattribs={'rotation':90}); XClip(i1).set_block_clipping_path([(40,-10),(60,10)])
i2 = m.add_blockref('路線',(2000,0), dxfattribs={'xscale':2,'yscale':2}); XClip(i2).set_wcs_clipping_path([(2020,-20),(2060,-20),(2040,20)])
m.add_blockref('路線',(0,-300))
i4 = m.add_blockref('路線',(0,-600)); XClip(i4).set_block_clipping_path([(40,-10),(60,10)]); XClip(i4).disable_clipping()
d.saveas('data/t_xclip.dxf')
# 欠落・不一致
def raw(name, ents, blocks=''):
    open('data/'+name,'w').write('0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n'+(('0\nSECTION\n2\nBLOCKS\n'+blocks+'0\nENDSEC\n') if blocks else '')+'0\nSECTION\n2\nENTITIES\n'+ents+'0\nENDSEC\n0\nEOF\n')
vt = lambda x,y: f'0\nVERTEX\n8\n0\n10\n{x}\n'+(f'20\n{y}\n' if y is not None else '')
raw('t_lack_poly.dxf', '0\nPOLYLINE\n8\n0\n66\n1\n70\n0\n10\n0\n20\n0\n'+vt(0,100)+vt(100,None)+vt(200,100)+'0\nSEQEND\n')
raw('t_lack_seqend.dxf', '0\nPOLYLINE\n8\n0\n66\n1\n70\n0\n10\n0\n20\n0\n'+vt(0,100)+vt(100,0)+'0\nLINE\n8\n0\n10\n0\n20\n0\n11\n1\n21\n1\n')
raw('t_lack_lw.dxf', '0\nLWPOLYLINE\n8\n0\n90\n4\n70\n1\n10\n0\n20\n0\n10\n100\n20\n0\n10\n100\n20\n100\n')
lp = '92\n2\n72\n0\n73\n1\n93\n4\n10\n0\n20\n0\n10\n100\n20\n0\n10\n100\n20\n100\n10\n0\n20\n100\n97\n0\n'
raw('t_lack_hatch.dxf', '0\nHATCH\n8\n0\n10\n0\n20\n0\n30\n0\n2\nSOLID\n70\n1\n71\n0\n91\n2\n'+lp+'75\n0\n76\n1\n98\n0\n')
raw('t_lack_hatchv.dxf', '0\nHATCH\n8\n0\n10\n0\n20\n0\n30\n0\n2\nSOLID\n70\n1\n71\n0\n91\n1\n'+lp.replace('93\n4','93\n6')+'75\n0\n76\n1\n98\n0\n')
raw('t_lack_spline.dxf', '0\nSPLINE\n8\n0\n70\n8\n71\n3\n72\n8\n73\n5\n74\n0\n'+''.join(f'40\n{k}\n' for k in (0,0,0,0,1,1,1,1))+''.join(f'10\n{x}\n20\n{x*x}\n' for x in range(4)))
# 模様の基準点が極端に遠い・間隔が極端に細かいハッチ
pat = lambda bx,off,dash: '78\n1\n53\n45\n43\n%s\n44\n%s\n45\n-%s\n46\n%s\n79\n%d\n%s' % (bx,bx,off,off,len(dash),''.join(f'49\n{x}\n' for x in dash))
for n,(bx,off,dash) in enumerate([('1e300',1,()),('1e17',1,(0.5,-0.5)),('0','1e-9',()),('0',5,('1e-12','-1e-12')),('0',0.02,('0.001','-0.001')) ]):
    raw(f't_hatchx{n}.dxf', '0\nHATCH\n8\n0\n10\n0\n20\n0\n30\n0\n2\nX\n70\n0\n71\n0\n91\n1\n'+lp+'75\n0\n76\n0\n52\n0\n41\n1\n77\n0\n'+pat(bx,off,dash)+'98\n0\n')
# 曲線：楕円・変形した円弧・スプライン（制御点/有理/通過点だけ）・曲線境界のハッチ
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_ellipse((0,0), major_axis=(1000,0), ratio=0.5, dxfattribs={'layer':'楕円'})
b = d.blocks.new('A'); b.add_arc((0,0),10,0,90); m.add_blockref('A',(3000,0), dxfattribs={'xscale':20,'yscale':10})
from ezdxf.math import BSpline, rational_bspline_from_arc
sp = m.add_spline(dxfattribs={'layer':'制御点'}); cp=[(5000,0),(5100,300),(5300,-300),(5500,200),(5600,0)]; bs=BSpline(cp,order=4); sp.apply_construction_tool(bs)
rs = m.add_spline(dxfattribs={'layer':'有理'}); rs.apply_construction_tool(rational_bspline_from_arc((7000,0),100,0,180))
m.add_line((-2000,100),(2000,100), dxfattribs={'layer':'線'})
h = m.add_hatch(color=2, dxfattribs={'layer':'ハッチ'}); e = h.paths.add_edge_path(); e.add_ellipse((9000,0),(200,0),0.5,0,360)
h2 = m.add_hatch(color=3, dxfattribs={'layer':'ハッチ2'}); e = h2.paths.add_edge_path(); e.add_line((10000,0),(10100,0)); e.add_arc((10000,0),100,0,180); e.add_line((9900,0),(10000,0))
d.saveas('data/t_curve.dxf')
json.dump({'spline_len': None, 'pts':[[p.x,p.y] for p in bs.points([bs.max_t*k/7 for k in range(8)])], 'rat':[[p.x,p.y] for p in rs.construction_tool().points([rs.construction_tool().max_t*k/7 for k in range(8)])]}, open('data/expected_v150.json','w'))
raw('t_fitspline.dxf', '0\nSPLINE\n8\n0\n70\n0\n71\n3\n72\n0\n73\n0\n74\n4\n'+''.join(f'11\n{x}\n21\n{y}\n' for x,y in ((0,0),(100,100),(200,0),(300,100))))
# 定数属性・見える/見えない属性
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); b = d.blocks.new('地番'); b.add_circle((0,0),5)
b.add_attdef('BAN', (0,0), text='地番123', height=2, dxfattribs={'flags':2}); b.add_attdef('VAR', (0,5), text='既定値', height=2); b.add_attdef('HID', (0,9), text='見えない', height=2, dxfattribs={'flags':3})
m.add_blockref('地番',(100,100)); d.saveas('data/t_attdef.dxf')
# バイナリDXF：310番台・XDATA 1004
import struct as _st
def bindxf(name, tags):
    o = bytearray(b'AutoCAD Binary DXF\r\n\x1a\x00')
    for c,v in tags:
        o += _st.pack('<h',c)
        if isinstance(v,bytes): o += bytes([len(v)])+v
        elif isinstance(v,float): o += _st.pack('<d',v)
        elif isinstance(v,int): o += _st.pack('<h',v)
        else: o += v.encode('utf-8')+b'\0'
    open('data/'+name,'wb').write(o)
ln = lambda y: [(0,'LINE'),(8,'0'),(10,0.0),(20,float(y)),(11,10.0),(21,float(y))]
bindxf('t_bin_data.dxf', [(0,'SECTION'),(2,'HEADER'),(9,'$ACADVER'),(1,'AC1021'),(9,'$INSUNITS'),(70,6),(0,'ENDSEC'),(0,'SECTION'),(2,'ENTITIES')]+ln(0)+[(310,bytes(range(200))),(1001,'APP'),(1004,b'\x00\x01\x02LINE\x00'+bytes(60)),(1070,5)]+ln(5)+[(0,'ENDSEC'),(0,'SECTION'),(2,'OBJECTS'),(0,'ENDSEC'),(0,'EOF')])
# 可変幅ポリラインの直角、曲線化ポリラインの制御点、重なる輪郭のハッチ
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_lwpolyline([(0,0,10,10.001,0),(100,0,10,10.001,0),(100,100,0,0,0)], format='xyseb')
h = m.add_hatch(); h.paths.add_polyline_path([(200,0),(300,0),(300,100),(200,100)]); h.paths.add_polyline_path([(250,50),(350,50),(350,150),(250,150)])
d.saveas('data/t_join.dxf')
# ビューポート：凍結レイヤーと円形の切り抜き
d = ezdxf.new('R2010', setup=True); d.header['$INSUNITS'] = 6; m = d.modelspace(); d.layers.add('凍結'); d.layers.add('表示')
m.add_line((0,0),(100,0), dxfattribs={'layer':'凍結'}); m.add_line((0,10),(100,10), dxfattribs={'layer':'表示'})
p = d.layout('Layout1'); c = p.add_circle((100,100),20); vp = p.add_viewport(center=(100,100), size=(40,40), view_center_point=(50,10), view_height=40); vp.frozen_layers = ['凍結']
vp.dxf.clipping_boundary_handle = c.dxf.handle; vp.dxf.flags = vp.dxf.flags | 0x10000
d.saveas('data/t_vpclip.dxf')
# ワイプアウト：垂線の足が隠れる
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); m.add_line((0,0),(100,0)); m.add_wipeout([(40,-10),(60,-10),(60,10),(40,10)]); d.saveas('data/t_wipefoot.dxf')
for a in ('mid','scale','circsolid','ver900','ellipse'): subprocess.check_call([sys.executable, 'gen_jww.py', a])
print('ok v1.50')

# ===== v1.60 で追加したテスト図面 =====
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
rc = lambda x,y,w,h: [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
for i,(a,b) in enumerate([(rc(0,0,100,100),rc(50,0,100,100)), (rc(0,0,100,100),rc(20,0,50,40)), (rc(0,0,100,100),rc(100,0,50,100)), (rc(0,0,100,100),rc(0,0,100,100)), ([(0,0),(100,0),(100,100),(0,100)],[(-50,-50),(150,150),(-50,150)])]):
    h = m.add_hatch(color=1, dxfattribs={'layer':f'組{i}'}); h.paths.add_polyline_path([(x+i*400,y) for x,y in a]); h.paths.add_polyline_path([(x+i*400,y) for x,y in b])
d.saveas('data/t_ringover.dxf')
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); b = d.blocks.new('凹'); b.add_line((0,0),(10,0)); b.add_line((0,-3),(10,-3))
i1 = m.add_blockref('凹',(0,0)); XClip(i1).set_block_clipping_path([(-1,-5),(11,-5),(11,2),(8,2),(8,-1),(2,-1),(2,2),(-1,2)])
m.add_line((0,50),(100,50)); m.add_line((0,80),(100,80)); m.add_wipeout([(40,45),(60,45),(60,55),(40,55)])
d.saveas('data/t_hidemid.dxf')
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); h = m.add_hatch(color=1); e = h.paths.add_edge_path(); e.add_arc((0,0),100,0,360); h = m.add_hatch(color=1); h.set_pattern_fill('ANSI31',scale=5); h.paths.add_polyline_path([(300,0,1),(500,0,1)], is_closed=True)
m.add_line((-200,100),(200,100), dxfattribs={'layer':'接線'}); m.add_ellipse((1000,0), major_axis=(100,0), ratio=0.5); m.add_line((900,50),(1100,50), dxfattribs={'layer':'接線'}); d.saveas('data/t_arc_hatch.dxf')
print('ok v1.60')

# ===== v1.61 で追加したテスト図面 =====
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
def eh(layer, segs, dx):
    h = m.add_hatch(color=1, dxfattribs={'layer':layer}); e = h.paths.add_edge_path()
    for a,b in segs: e.add_line((a[0]+dx,a[1]),(b[0]+dx,b[1]))
eh('欠落', [((0,0),(100,0)),((80,30),(100,100)),((100,100),(0,100)),((0,100),(0,0))], 0)
eh('正常', [((0,0),(100,0)),((100,0),(100,100)),((100,100),(0,100)),((0,100),(0,0))], 200)
eh('逆向き', [((100,0),(0,0)),((100,0),(100,100)),((0,100),(100,100)),((0,100),(0,0))], 400)
eh('端数', [((0,0),(100,0)),((100,0.0001),(100,100)),((100,100),(0,100)),((0,100),(0,0))], 600)
eh('閉じない', [((0,0),(100,0)),((100,0),(100,100)),((100,100),(0,100))], 800)
d.saveas('data/t_hatchgap.dxf')
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); q = lambda x,a: [(x-a,-a),(x+a,-a),(x+a,a),(x-a,a)]
h = m.add_hatch(color=1, dxfattribs={'layer':'塗り'}); h.paths.add_polyline_path(q(0,50)); h = m.add_hatch(color=1, dxfattribs={'layer':'穴あき'}); h.paths.add_polyline_path(q(200,50)); h.paths.add_polyline_path(q(200,30),flags=16)
h = m.add_hatch(color=1, dxfattribs={'layer':'隠れない'}); h.paths.add_polyline_path(q(400,50)); m.add_lwpolyline(q(0,40), close=True, dxfattribs={'layer':'枠線'})
m.add_wipeout(q(0,30)); m.add_wipeout(q(200,20)); d.saveas('data/t_hidefill.dxf')
print('ok v1.61')

# ===== v1.70 で追加したテスト図面 =====
subprocess.check_call([sys.executable, 'gen_jww.py', 'nest'])
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_lwpolyline([(0,0,0),(100,0,1),(100,100,0),(0,100,0)], format='xyb', close=True)                    # 右辺が半円
m.add_circle((300,50),50); m.add_ellipse((500,50), major_axis=(100,0), ratio=0.5)
m.add_lwpolyline([(700,0),(800,0),(800,100),(700,100)], close=True)
d.saveas('data/t_areacurve.dxf')
print('ok v1.70')

# ===== v1.71 で追加したテスト図面 =====
lay = lambda n,c: f'0\nLAYER\n2\n{n}\n70\n0\n62\n{c}\n6\nCONTINUOUS\n'
open('data/t_case.dxf','w').write('0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n1\n'+lay('ROAD',-3)+lay('Base',2)+'0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nBLOCKS\n0\nBLOCK\n8\n0\n2\nBOUNDARY\n70\n0\n10\n0\n20\n0\n0\nLINE\n8\n0\n10\n0\n20\n0\n11\n50\n21\n0\n0\nENDBLK\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nLINE\n8\nroad\n10\n0\n20\n0\n11\n100\n21\n0\n0\nINSERT\n8\nBASE\n2\nboundary\n10\n0\n20\n10\n0\nENDSEC\n0\nEOF\n')
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_circle((0,0),10); r0 = 10.05                                    # 円周から5cm離れた四角形、図面の幅 100km
m.add_lwpolyline([(r0,0),(0,r0),(-r0,0),(0,-r0)], close=True); m.add_line((0,5000),(100000,5000))
m.add_line((1000,0),(1000,100)); m.add_lwpolyline([(1000,0,1),(1000,100,0)], format='xyb'); m.add_lwpolyline([(1000,0),(900,0),(900,100),(1000,100)])   # 直線と半円が両端を共有
d.saveas('data/t_wide.dxf')
raw('t_lack_weight.dxf', '0\nSPLINE\n8\n0\n70\n12\n71\n3\n72\n8\n73\n4\n74\n0\n'+''.join(f'40\n{k}\n' for k in (0,0,0,0,1,1,1,1))+'41\n1\n41\n0.333\n41\n0.333\n'+''.join(f'10\n{x}\n20\n{y}\n' for x,y in ((0,0),(0,10),(10,10),(10,0))))
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; d.header['$PDMODE'] = 35; d.header['$PDSIZE'] = 4; m = d.modelspace()
m.add_line((0,0),(200,0)); t = m.add_mtext('背景マスク', dxfattribs={'insert':(100,0),'char_height':5,'attachment_point':5}); t.set_bg_color('canvas', scale=1.5)
b = d.blocks.new('杭'); b.add_circle((0,0),2); b.add_attdef('N',(0,3),height=1); i = m.add_blockref('杭',(0,100),dxfattribs={'rotation':90,'column_count':3,'row_count':2,'column_spacing':10,'row_spacing':20}); i.add_attrib('N','P1',(0,103),dxfattribs={'height':1})
m.add_point((150,100)); d.saveas('data/t_mtextmask.dxf')
raw('t_uplus.dxf', '0\nTEXT\n8\n0\n10\n0\n20\n0\n40\n2\n1\n\\U+5730A-12\n0\nLINE\n8\n0\n10\n0\n20\n0\n11\n1\n21\n1\n')
b = open('data/t_uplus.dxf','rb').read().replace(b'\\U+5730A-12', '地番'.encode()+b'\xe5\x9c'+b'12').replace(b'0\nSECTION\n2\nHEADER\n', b'0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1027\n',1); open('data/t_badutf8.dxf','wb').write(b)
for a in ('dim','near'): subprocess.check_call([sys.executable, 'gen_jww.py', a])
print('ok v1.71')

# ===== v1.72 で追加したテスト図面 =====
subprocess.check_call([sys.executable, 'gen_jww.py', 'pen'])
from ezdxf import colors as _c
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; d.header['$PDMODE'] = 1; m = d.modelspace()
m.add_line((-10,0),(10,0)); m.add_line((0,-10),(0,10)); m.add_line((0.5,0.5),(5,9))         # 交点(0,0)の近くに端点(0.5,0.5)
m.add_point((30,30))                                                                          # 図面の設定で見えない点
b = d.blocks.new('幅'); b.add_lwpolyline([(0,0,4,4),(10,0,4,4)], format='xyse'); v = d.blocks.new('可変'); v.add_lwpolyline([(0,0,1,3),(10,0,1,3)], format='xyse')
m.add_blockref('幅',(100,0),dxfattribs={'xscale':4,'yscale':1}); m.add_blockref('可変',(200,0),dxfattribs={'xscale':2,'yscale':2,'zscale':2})
h = m.add_hatch(color=1, dxfattribs={'layer':'透明'}); h.paths.add_polyline_path([(300,0),(320,0),(320,20),(300,20)]); h.transparency = 0.5
d.saveas('data/t_v172.dxf')
print('ok v1.72')

# ===== v1.73 で追加したテスト図面 =====
for a in ('mixed','objref'): subprocess.check_call([sys.executable, 'gen_jww.py', a])
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace(); d.layers.add('縦'); d.layers.add('横'); d.layers.add('ＡＢＣ１'); la = d.layers.add('透明80'); la.transparency = 0.8
for _ in range(450): m.add_line((-10,0),(10,0),dxfattribs={'layer':'横'})                       # 同じ位置に450本
m.add_line((0,-10),(0,10),dxfattribs={'layer':'縦'})
h = m.add_hatch(color=1, dxfattribs={'layer':'透明80'}); h.paths.add_polyline_path([(100,0),(120,0),(120,20),(100,20)]); h.dxf.discard('transparency')
b = d.blocks.new('透'); h = b.add_hatch(color=1); h.paths.add_polyline_path([(0,0),(20,0),(20,20),(0,20)]); h.dxf.transparency = 0x01000000; i = m.add_blockref('透',(200,0)); i.transparency = 0.5
dm = m.add_linear_dim(base=(0,50),p1=(0,40),p2=(30,40)); dm.render(); m.add_line((0,60),(1,60),dxfattribs={'layer':'ＡＢＣ１'})
d.styles.add('SHX',font='romans.shx').dxf.bigfont='extfont2.shx'; m.add_text('地番',height=2,dxfattribs={'style':'SHX','insert':(50,-20)})
d.saveas('data/t_v173.dxf')
raw('t_vorder.dxf', '0\nLWPOLYLINE\n8\n0\n90\n4\n70\n1\n10\n0\n10\n10\n20\n0\n20\n0\n10\n10\n20\n10\n10\n0\n20\n10\n')
b = open('data/t_uplus.dxf','rb').read().replace(b'$INSUNITS\n70\n6', b'$INSUNITS\n70\n6oops'); assert b'6oops' in b; open('data/t_badunit.dxf','wb').write(b)
print('ok v1.73')

# ===== v1.74 で追加したテスト図面 =====
d = ezdxf.new('R2010'); d.header['$INSUNITS'] = 6; m = d.modelspace()
m.add_rational_spline([(0,0),(0,100),(100,100),(100,0)],[1,10000,10000,1],degree=3)            # 重みの差が極端
for x,k in ((200,0.5),(300,2.0)): m.add_mtext('一\\P二\\P三', dxfattribs={'insert':(x,0),'char_height':10,'attachment_point':1,'line_spacing_factor':k})
h = m.add_hatch(color=1, dxfattribs={'layer':'穴あき'}); q = lambda x,s: [(x,0),(x+s,0),(x+s,s),(x,s)]; h.paths.add_polyline_path(q(400,100)); h.paths.add_polyline_path([(a+30,b+30) for a,b in q(400,40)])
for _ in range(250): m.add_circle((600,0),50)
m.add_circle((650,0),50); d.layers.add('穴あき'); m.add_line((400,-50),(500,-50),dxfattribs={'layer':'別'}); d.layers.add('別')
dm = m.add_linear_dim(base=(715,150),p1=(700,140),p2=(730,140)); dm.render(); m.add_line((707,130),(707.5,175),dxfattribs={'layer':'別'})
d.saveas('data/t_v174.dxf')
b = open('data/t_uplus.dxf','rb').read().replace(b'$INSUNITS\n70\n6', b'$INSUNITS\n70\n999'); open('data/t_unit999.dxf','wb').write(b)
print('ok v1.74')
