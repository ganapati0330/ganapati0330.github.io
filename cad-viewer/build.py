#!/usr/bin/env python3
"""src/ のソースを結合して、配布用の単一HTML（index.html）を作る。
   python build.py          … index.html を作成
   python build.py --check  … index.html が src/ と一致しているかだけ確認（CIで使用）"""
import os, sys, glob
R = os.path.dirname(os.path.abspath(__file__)); rd = lambda p: open(os.path.join(R,p), encoding='utf-8', newline='').read()
js = ''.join(rd(os.path.relpath(p,R)) for p in sorted(glob.glob(os.path.join(R,'src','*.js'))))
out = rd('src/index.template.html').replace('/*@@CSS@@*/\n', rd('src/style.css')).replace('/*@@JS@@*/\n', js)
if '--check' in sys.argv:
    ok = rd('index.html') == out; print('index.html は src/ と一致しています' if ok else 'index.html が src/ と一致しません。python build.py を実行してください'); sys.exit(0 if ok else 1)
open(os.path.join(R,'index.html'),'w',encoding='utf-8',newline='').write(out); print('index.html を作成しました', len(out.encode()), 'bytes')
