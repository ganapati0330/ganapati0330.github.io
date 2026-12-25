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
