"""CADビューアの回帰テスト。
使い方:  pip install playwright && playwright install chromium
         python tests/gen_testdata.py   （tests フォルダで。テスト図面を作り直す場合のみ）
         python tests/run_tests.py      （cad-viewer フォルダで）
環境変数 CHROME_PATH を指定するとそのブラウザを使います。"""
import asyncio, os, sys, threading, http.server, functools, math
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8791
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=ROOT)
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h).serve_forever()
threading.Thread(target=serve, daemon=True).start()

JS = r"""
window.T = {
  async load(f){ const b = await (await fetch('tests/data/'+f)).arrayBuffer(); await __cad.loadBuffer(b, f, f.split('.').pop()); document.querySelectorAll('.modal').forEach(m=>m.classList.remove('show')); },
  scr(x,y){ return __cad.w2s(x,y); },
  snap(x,y,dx,dy){ const [X,Y]=__cad.w2s(x,y); return __cad.findSnap(X+dx*__cad.VIEW.dpr, Y+dy*__cad.VIEW.dpr); },
  ent(x,y){ const [X,Y]=__cad.w2s(x,y); const id=__cad.pickEntity(X+2,Y+2); return id==null?null:__cad.DOC.ents[id]; },
};
"""
results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('OK  ' if cond else 'NG  ')+name+('' if cond else '  '+str(info)))
def near(a, b, tol): return a is not None and abs(a-b) <= tol

async def main():
    async with async_playwright() as p:
        kw = {'args':['--no-sandbox']}
        if os.environ.get('CHROME_PATH'): kw['executable_path'] = os.environ['CHROME_PATH']
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(viewport={'width':1400,'height':850})
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        await pg.evaluate(JS)
        ev = pg.evaluate
        # ---- 基本DXF ----
        await ev("T.load('t_basic.dxf')")
        st = await ev("__cad.DOC.status"); check('t_basic 読込状態=正常', st=='ok', st)
        u = await ev("__cad.DOC.unit"); check('t_basic 単位=m（ファイル指定）', u['state']=='header' and u['f']==1, u)
        await ev("__cad.zoomTo([0,0,30,12]); __cad.draw()")
        s = await ev("T.snap(5,5,4,3)"); check('交点スナップ (5,5)', s and s['k']==5 and near(s['x'],5,1e-9) and near(s['y'],5,1e-9), s)
        s = await ev("T.snap(25,0,3,-2)"); check('中点スナップ (25,0)', s and s['k']==6 and near(s['x'],25,1e-9), s)
        s = await ev("T.snap(28.7,0,0,-3)"); check('線上スナップ y=0', s and s['k']==7 and near(s['y'],0,1e-9), s)
        s = await ev("T.snap(30,0,3,3)"); check('端点スナップ (30,0)', s and s['k']==0 and near(s['x'],30,1e-12), s)
        await ev("__cad.fitView('all'); __cad.draw()")
        await ev("__cad.zoomTo([30,30,70,70]); __cad.draw()")
        e = await ev("(()=>{const E=T.ent(60,50); return E&&{t:E.t,a:E.area,l:E.len,ex:E.exact}})()")
        check('円の面積（厳密）= 100π', e and near(e['a'], 100*math.pi, 1e-9), e); check('円周 = 20π', e and near(e['l'], 20*math.pi, 1e-9), e)
        await ev("__cad.zoomTo([90,-10,210,70]); __cad.draw()")
        e = await ev("(()=>{const E=T.ent(150,0); return E&&{t:E.t,a:E.area,l:E.len}})()")
        check('長方形の面積 = 6000', e and near(e['a'],6000,1e-9), e); check('長方形の周長 = 320', e and near(e['l'],320,1e-9), e)
        await ev("__cad.zoomTo([-5,85,25,165]); __cad.draw()")
        e = await ev("(()=>{const E=T.ent(10,90); return E&&{t:E.t,l:E.len,ex:E.exact}})()")
        check('バルジ半円弧の長さ = 10π（厳密）', e and near(e['l'],10*math.pi,1e-9) and e['ex'], e)
        e = await ev("(()=>{const E=T.ent(10,140); return E&&{t:E.t,a:E.area}})()")
        check('バルジ閉図形（円）の面積 = 100π', e and near(e['a'],100*math.pi,1e-9), e)
        r = await ev("""(()=>{ const D=__cad.DOC; const E=D.ents.find(e=>e.blk==='BLK'); const before=E.P.vis;
              const L=D.layers.find(l=>l.name==='INS'); L.vis=false; __cad.layersChanged(); const after=E.P.vis; L.vis=true; __cad.layersChanged(); return [before,after,E.P.leaf.name]; })()""")
        check('ブロック挿入レイヤーを非表示→ブロック内図形も非表示', r==[True,False,'B'], r)
        r = await ev("(()=>{const E=__cad.DOC.ents.find(e=>e.t==='HATCH'); return E&&{a:E.area, segs:E.geo.filter(g=>g.sg).length}})()")
        check('ハッチ面積 = 400、模様線あり', r and near(r['a'],400,1e-9) and r['segs']>0, r)
        r = await ev("__cad.DOC.texts.some(t=>t.norm.includes('地番123-4'))"); check('文字検索（全角→半角正規化）', r)
        r = await ev("(()=>{ __cad.addResult('area',[{x:500,y:0},{x:510,y:10},{x:510,y:0},{x:500,y:10}]); const R=__cad.MEAS.results.at(-1); return R.warn; })()")
        check('自己交差の警告', any('交差' in w for w in r), r)
        r = await ev("(()=>{ const o=12345678.1, q=7654321.2; __cad.addResult('area',[{x:o,y:q},{x:o+0.1,y:q},{x:o+0.1,y:q+0.1},{x:o,y:q+0.1}]); return __cad.MEAS.results.at(-1).value; })()")
        check('大きな座標での面積（0.01 m²）', near(r, 0.01, 1e-9), r)
        r = await ev("__cad.measRows().length"); check('CSV行の生成', r>=3, r)
        # ---- 単位なし ----
        await ev("T.load('t_unitless.dxf')")
        u = await ev("__cad.DOC.unit.state"); check('単位なし→未確認', u=='guess', u)
        r = await ev("(()=>{ __cad.setMode('dist'); return [document.getElementById('mUnit').classList.contains('show'), __cad.MEAS.mode]; })()")
        check('未確認のまま計測開始→単位確認を表示し計測は開始しない', r==[True,None], r)
        await ev("document.querySelector('input[name=um][value=\"0.001\"]').checked=true; document.getElementById('muOk').click()")
        r = await ev("[__cad.DOC.unit.state, __cad.DOC.unit.f, __cad.MEAS.mode]"); check('単位確定後に計測モードへ', r==['manual',0.001,'dist'], r)
        # ---- マイクロインチ ----
        await ev("T.load('t_microinch.dxf')")
        u = await ev("__cad.DOC.unit.f"); check('INSUNITS=8（マイクロインチ）', near(u, 2.54e-8, 1e-20), u)
        # ---- 外れ値 ----
        await ev("T.load('t_outlier.dxf')")
        r = await ev("[__cad.DOC.outlier, __cad.DOC.fitBB[2]-__cad.DOC.fitBB[0]]"); check('外れ値を除いた主要部表示（41図形中1）', r[0] and r[1] < 200, r)
        # ---- 外部参照 ----
        await ev("T.load('t_xref.dxf')")
        r = await ev("[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')]"); check('外部参照の警告（一部未表示）', r[0]=='partial' and '外部参照' in r[1], r)
        check('無限線の通知', '無限線' in r[1], r)
        # ---- JWW ----
        await ev("T.load('t_jww.jww')")
        r = await ev("[__cad.DOC.status, __cad.DOC.jw.def, __cad.DOC.jw.mode]"); check('JWW 読込・既定グループ0・自動縮尺', r==['ok',0,'auto'], r)
        await ev("__cad.zoomTo([-50,-120,1100,700]); __cad.draw()")
        r = await ev("(()=>{ const E=T.ent(500,0); return E&&{l:E.len, f:__cad.factorFor([{g:E.P.leaf.gi}]).f}; })()")
        check('JWW 線をクリック→グループ縮尺1/100で 100 m', r and near(r['l']*r['f'],100,1e-9), r)
        r = await ev("(()=>{ __cad.addResult('area',[{x:0,y:0,g:0},{x:1000,y:0,g:0},{x:1000,y:600,g:0},{x:0,y:600,g:0}]); return __cad.MEAS.results.at(-1).value; })()")
        check('JWW 面積 6000 m²', near(r,6000,1e-6), r)
        r = await ev("__cad.factorFor([{g:0},{g:1}]).warn.length"); check('JWW 縮尺の異なるグループをまたぐ計測の警告', r==1, r)
        check('ページのエラーなし', not errors, errors)
        await b.close()
    ng = [r for r in results if not r[1]]
    print(f'\n{len(results)-len(ng)} / {len(results)} 合格')
    sys.exit(1 if ng else 0)
asyncio.run(main())
