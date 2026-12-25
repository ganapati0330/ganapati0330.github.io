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
