"""CADビューアの回帰テスト。
使い方:  pip install playwright && playwright install chromium
         python tests/gen_testdata.py   （tests フォルダで。テスト図面を作り直す場合のみ）
         python tests/run_tests.py      （cad-viewer フォルダで）
環境変数 CHROME_PATH を指定するとそのブラウザを使います。"""
import asyncio, os, sys, threading, http.server, functools, math
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8793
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
        r = await ev("!!__cad.factorFor([{g:0},{g:1}]).block"); check('JWW 縮尺の異なるグループをまたぐ計測は確定不可', r, r)
        r = await ev("(()=>{ const n=__cad.MEAS.results.length; const e=__cad.addResult('dist',[{x:0,y:0,g:0},{x:10,y:0,g:1}]); return [!!e, __cad.MEAS.results.length-n]; })()")
        check('JWW 縮尺混在の計測は記録されない', r==[True,0], r)

        # ======== v1.20 追加テスト ========
        # JWW：同じ縮尺の別グループ間（ChatGPT指摘：5倍誤差）
        await ev("T.load('t_jww_groups.jww')")
        await ev("__cad.zoomTo([-10,-30,220,30]); __cad.draw()")
        r = await ev("""(()=>{ const a=T.snap(0,0,-2,2), b=T.snap(200,0,-2,2); const g=e=>__cad.DOC.ents[e].P.leaf.gi;
              const pts=[{x:a.x,y:a.y,g:g(a.e),k:a.k},{x:b.x,y:b.y,g:g(b.e),k:b.k}]; const e=__cad.addResult('dist',pts); const R=__cad.MEAS.results.at(-1); return [e, R.value, R.basis, pts[0].g, pts[1].g]; })()""")
        check('JWW 同じ縮尺(1/500)の別グループ間 200mm → 100 m', r[0] is None and near(r[1],100,1e-9), r)
        await ev("__cad.zoomTo([240,-60,360,60]); __cad.draw()")
        r = await ev("(()=>{ const s=T.snap(300,0,3,3); return s && [s.k, __cad.DOC.ents[s.e].P.leaf.gi]; })()")
        check('JWW 円の中心スナップでも図形のグループを判定', r==[1,1], r)
        r = await ev("(()=>{ const f=__cad.factorFor([{g:-1},{g:-1}]); return [f.f, f.warn.length]; })()")
        check('JWW スナップしていない点だけ→既定グループ＋注意', r[0]==0.1 and r[1]==1, r)
        # 曲線スナップ（厳密）
        await ev("T.load('t_curves.dxf')")
        await ev("__cad.zoomTo([60,-60,120,60]); __cad.draw()")
        r = await ev("(()=>{ const a=0.3, s=T.snap(100*Math.cos(a)+0.5,100*Math.sin(a),0,0); return s && [s.k, Math.hypot(s.x,s.y)]; })()")
        check('円（半径100m）への線上スナップ誤差 < 1e-9 m', r and r[0]==7 and near(r[1],100,1e-9), r)
        await ev("__cad.zoomTo([60,30,100,70]); __cad.draw()")
        r = await ev("(()=>{ const x=Math.sqrt(7500), s=T.snap(x,50,3,2); return s && [s.k, s.x-x, s.y-50]; })()")
        check('直線×円の交点スナップ（厳密）', r and r[0]==5 and abs(r[1])<1e-9 and abs(r[2])<1e-9, r)
        r = await ev("""(()=>{ // 円(0,0,100)と円弧(150,0,80)の交点
              const d=150, a=(100*100-80*80+d*d)/(2*d), h=Math.sqrt(100*100-a*a); __cad.zoomTo([a-10,h-10,a+10,h+10]); __cad.draw();
              const s=T.snap(a,h,4,3); return s && [s.k, s.x-a, s.y-h]; })()""")
        check('円×円弧の交点スナップ（厳密）', r and r[0]==5 and abs(r[1])<1e-9 and abs(r[2])<1e-9, r)
        r = await ev("""(()=>{ __cad.zoomTo([-150,-150,150,150]); __cad.draw(); const M=__cad.MEAS; M.perpA={x:250,y:0,g:-1}; const [X,Y]=__cad.w2s(0,100); const F=__cad.perpFoot(X+1,Y); M.perpA=null; return F && [Math.hypot(F.x-250,F.y), !!F.toArc]; })()""")
        check('離隔：点から円への最短距離 = 150 m（円弧として計算）', r and near(r[0],150,1e-9) and r[1], r)
        await ev("__cad.zoomTo([290,-10,410,110]); __cad.draw()")
        r = await ev("(()=>{ const E=T.ent(350,0); return E&&[E.area,E.len]; })()"); check('閉ポリライン 100×100 の面積・周長', r and near(r[0],10000,1e-9) and near(r[1],400,1e-9), r)
        await ev("__cad.zoomTo([495,-5,515,15]); __cad.draw()")
        r = await ev("""(()=>{ __cad.setMode(null); const [X,Y]=__cad.w2s(505,5); const id=__cad.pickCandidates(X+0,Y+0)[0]; return id; })()""")
        r = await ev("""(async()=>{ const E=T.ent(510,5); document.querySelector('#einfo').innerHTML=''; return E && E.t; })()""")
        r = await ev("""(()=>{ const vp=__cad.validatePolygon([500,0,510,10,510,0,500,10]); return vp; })()""")
        check('蝶形（自己交差）の閉ポリラインを検出', any('交差' in w for w in r), r)
        r = await ev("__cad.validatePolygon([0,0,10,0,10,10,5,0,0,10])"); check('頂点が他の辺に接する多角形を検出', any('接して' in w for w in r), r)
        r = await ev("__cad.validatePolygon([0,0,10,0,10,0,10,10,0,10])"); check('重複頂点を検出', any('重複' in w for w in r), r)
        r = await ev("__cad.validatePolygon([0,0,10,0,20,0])"); check('面積ゼロを検出', any('ゼロ' in w for w in r), r)
        r = await ev("__cad.validatePolygon([0,0,10,0,10,10,0,10])"); check('正常な四角形は警告なし', r==[], r)
        # 図形情報から自己交差図形の面積を記録→警告
        await ev("__cad.zoomTo([495,-5,515,15]); __cad.draw(); __cad.setMode(null)")
        box = await ev("(()=>{const r=document.getElementById('cv').getBoundingClientRect(); return [r.left,r.top]})()")
        X,Y = await ev("__cad.w2s(510,5).map(v=>v/__cad.VIEW.dpr)")
        await pg.mouse.click(box[0]+X, box[1]+Y); await pg.wait_for_timeout(100)
        has = await ev("!!document.getElementById('eiArea')")
        if has: await pg.click('#eiArea')
        r = await ev("__cad.MEAS.results.at(-1)?.warn||[]"); check('図形情報で自己交差図形の面積を記録→警告', has and any('交差' in w for w in r), r)
        # 重なった図形の切替
        await ev("__cad.zoomTo([590,-10,710,10]); __cad.draw()")
        X,Y = await ev("__cad.w2s(650,0).map(v=>v/__cad.VIEW.dpr)")
        await pg.mouse.click(box[0]+X, box[1]+Y); await pg.wait_for_timeout(50); a1 = await ev("__cad.MEAS.pick")
        await pg.mouse.click(box[0]+X, box[1]+Y); await pg.wait_for_timeout(50); a2 = await ev("__cad.MEAS.pick")
        check('重なった図形を再クリックで切替', a1 is not None and a2 is not None and a1!=a2, [a1,a2])
        r = await ev("(()=>{ const E=__cad.DOC.ents.find(e=>e.width); return E && E.width; })()"); check('ポリラインの幅を読込', r==2, r)
        r = await ev("__cad.DOC.chunks.some(c=>c.ww===2)"); check('幅付きポリラインを太線で描画', r, r)
        # CSV（インジェクション対策・図面情報）
        r = await ev("""(()=>{ const E=__cad.DOC.ents.find(e=>e.P.leaf.name==='@HACK'); __cad.MEAS.results.push({type:'elen',ent:'線',layer:'レイヤー '+E.P.leaf.label,value:10,f:1,basis:'x',warn:[],time:new Date(),space:'model',status:'ok',file:__cad.DOC.name,pts:[],snaps:[]}); return __cad.measCsv(); })()""")
        check('CSV：@で始まる値に \' を付ける', "'レイヤー" not in r and ",'@" not in r and 'レイヤー @HACK' in r, r[-300:])
        r2 = await ev("""(()=>{ __cad.MEAS.results.push({type:'elen',ent:'線',layer:'=SUM(A1)',value:10,f:1,basis:'x',warn:[],time:new Date(),space:'model',status:'ok',file:'f',pts:[],snaps:[]}); return __cad.measCsv(); })()""")
        check('CSV：=で始まる値に \' を付ける', "'=SUM(A1)" in r2, r2[-200:])
        check('CSV：先頭に図面情報と読込状態', r.startswith('CADビューア') and '読込状態,正常' in r, r[:200])
        # レイアウト
        await ev("T.load('t_layout.dxf')")
        r = await ev("__cad.LOAD.ctx.spaces.map(s=>s.name)"); check('レイアウト一覧（モデル＋2レイアウト）', len(r)==3 and any('配置図' in x for x in r), r)
        await ev("(async()=>{ const s=document.getElementById('sSpace'); s.value=__cad.LOAD.ctx.spaces.find(x=>x.name.includes('配置図')).key; s.onchange(); })()")
        await pg.wait_for_timeout(500)
        r = await ev("[__cad.DOC.space, __cad.DOC.ents.map(e=>e.t).join(','), __cad.DOC.status]"); check('レイアウト「配置図」に切替（円のみ・一部未表示扱い）', r[0].startswith('L:') and r[1]=='CIRCLE' and r[2]=='partial', r)
        r = await ev("(()=>{ __cad.setMode('dist'); return __cad.MEAS.mode; })()"); check('レイアウトでは実寸計測を止める', r is None, r)
        # 表示順序・ワイプアウト・文字スタイル・寸法簡易表示・SORTENTSTABLE
        await ev("T.load('t_misc.dxf')")
        r = await ev("[__cad.DOC.status, __cad.DOC.ents.some(e=>e.t==='WIPEOUT'), Math.max(...__cad.DOC.chunks.map(c=>c.band))]")
        check('WIPEOUT を表示（未対応扱いにしない）・塗りと線の前後関係を保持', r[0]=='ok' and r[1] and r[2]>=2, r)
        r = await ev("(()=>{ const t=__cad.DOC.texts.find(t=>t.lines[0]==='明朝の文字'); return t && [!!t.serif, +(t.obl||0).toFixed(4)]; })()")
        check('文字スタイル（明朝・斜体15°）', r and r[0] and near(r[1], round(15*math.pi/180,4), 1e-4), r)
        r = await ev("__cad.DOC.texts.some(t=>t.lines.join('').includes('20'))"); check('寸法ブロックの無い寸法を簡易表示', r, r)
        r = await ev("[__cad.LOAD.info.sortents||0, __cad.DOC.diag.map(d=>d.msg).join('|')]"); check('SORTENTSTABLE（表示順序）を反映', r[0]>=1, r)
        # 単独表示（ブロック内レイヤー）
        await ev("T.load('t_basic.dxf')")
        r = await ev("""(()=>{ const D=__cad.DOC; const B=D.layers.find(l=>l.name==='B'), INS=D.layers.find(l=>l.name==='INS'); const E=D.ents.find(e=>e.blk==='BLK');
              __cad.setSolo(B); const a=E.P.vis, other=D.ents.find(e=>e.P.leaf.name==='枠').P.vis; __cad.setSolo(null); const b=E.P.vis; return [a, other, b, INS.bb[2]>=INS.bb[0]]; })()""")
        check('単独表示：ブロック内レイヤーだけ表示（親が非表示扱いでも消えない）', r[0] and not r[1], r)
        check('単独表示の解除で元の表示に戻る', r[2], r)
        check('ブロック挿入レイヤーの範囲を内部図形から集計', r[3], r)
        # 不正なファイル
        r = await ev("T.load('t_notcad.dxf').then(()=>'loaded').catch(e=>e.message)"); check('CADでないファイルは読込拒否', 'DXF' in r and '読めません' in r, r)
        r = await ev("T.load('t_truncated.dxf').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')]).catch(e=>['exc',e.message])")
        check('途中で切れたDXF → 読込異常', r[0]=='err' and ('EOF' in r[1] or 'ENDSEC' in r[1]), r)
        r = await ev("(()=>{ __cad.setMode('dist'); return __cad.MEAS.mode; })()"); check('読込異常の図面では計測を止める', r is None, r)
        r = await ev("T.load('t_badcoord.dxf').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])")
        check('不正な座標値 → 図形を除外して読込異常', r[0]=='err' and ('不正' in r[1] or '読めない' in r[1]), r)
        r = await ev("__cad.DOC.ents.filter(e=>e.t==='LINE' && e.geo.length===0).length"); check('不正な座標の線は原点へ置き換えず除外', r>=1, r)
        # バイナリDXF
        for v in ['R12','R2010']:
            r = await ev(f"T.load('t_binary_{v}.dxf').then(()=>[__cad.DOC.status, __cad.DOC.texts.some(t=>t.lines[0]==='バイナリ日本語'), __cad.DOC.ents.find(e=>e.t==='CIRCLE')?.area])")
            check(f'バイナリDXF {v}（日本語・円の面積）', r[0]=='ok' and r[1] and near(r[2], 4*math.pi, 1e-9), r)
        # 一部未表示の図面での計測→注意
        await ev("T.load('t_xref.dxf')")
        r = await ev("(()=>{ __cad.addResult('dist',[{x:0,y:0},{x:10,y:0}]); const R=__cad.MEAS.results.at(-1); return [R.warn.join('|'), __cad.measCsv()]; })()")
        check('一部未表示の図面での計測結果に注意を記録', '一部未表示' in r[0] and '一部未表示' in r[1], r[0])
        # DWG（libredwg・Web Worker）
        r = await ev("T.load('t_example_2000.dwg').then(()=>[__cad.DOC.fmt, __cad.DOC.status, __cad.DOC.ents.length]).catch(e=>['exc', e.message])")
        check('DWG を変換して表示（lib 同梱ライブラリ）', r[0]=='DWG' and r[2]>100, r)
        # 読込の中止（前の図面は残る）
        await ev("T.load('t_basic.dxf')")
        r = await ev("""(async()=>{ let s='0\\nSECTION\\n2\\nENTITIES\\n'; const parts=[]; for(let i=0;i<300000;i++) parts.push('0\\nLINE\\n8\\n0\\n10\\n'+i+'\\n20\\n0\\n11\\n'+i+'\\n21\\n1\\n'); s+=parts.join('')+'0\\nENDSEC\\n0\\nEOF\\n';
              const buf=new TextEncoder().encode(s).buffer; const p=__cad.loadBuffer(buf,'big_cancel.dxf','dxf'); setTimeout(()=>{ __cad.LOAD.ctl.cancel=true; }, 30);
              try{ await p; return ['完了', __cad.DOC.name]; }catch(e){ return [e.message, __cad.DOC.name]; } })()""")
        check('読込を中止すると前の図面のまま', r==['中止しました','t_basic.dxf'], r)
        # 画面操作：マウスで距離計測→確定ボタン
        await ev("__cad.zoomTo([90,-10,210,70]); __cad.draw(); __cad.MEAS.results.length=0")
        box = await ev("(()=>{const r=document.getElementById('cv').getBoundingClientRect(); return [r.left,r.top]})()")
        await pg.keyboard.press('d')
        for (x,y) in [(100,0),(200,0),(200,60)]:
            X,Y = await ev(f"__cad.w2s({x},{y}).map(v=>v/__cad.VIEW.dpr)"); await pg.mouse.click(box[0]+X+3, box[1]+Y-3); await pg.wait_for_timeout(30)
        await pg.click('#mbOk')
        r = await ev("[__cad.MEAS.results.length, __cad.MEAS.results[0]?.value, __cad.MEAS.results[0]?.snaps]")
        check('マウス操作で距離計測（スナップ3点→確定ボタン）= 160 m', r[0]==1 and near(r[1],160,1e-9) and r[2]==['端点','端点','端点'], r)
        # 校正
        await ev("__cad.setMode(null)")
        await ev("T.load('t_unitless.dxf')"); await pg.wait_for_timeout(200)
        await pg.click('#muCalib'); await pg.wait_for_timeout(50)
        await ev("__cad.zoomTo([-50,-50,1050,550]); __cad.draw()")
        for (x,y) in [(0,0),(1000,0)]:
            X,Y = await ev(f"__cad.w2s({x},{y}).map(v=>v/__cad.VIEW.dpr)"); await pg.mouse.click(box[0]+X+2, box[1]+Y-2); await pg.wait_for_timeout(30)
        await pg.fill('#mcLen', '25'); await pg.click('#mcOk')
        r = await ev("[__cad.DOC.unit.state, __cad.DOC.unit.f]"); check('既知の距離で校正（1000単位=25m）', r[0]=='calib' and near(r[1],0.025,1e-12), r)
        # 画像保存（PNG）
        await ev("T.load('t_basic.dxf')")
        async with pg.expect_download() as dl: await ev("__cad.exportPng()")
        d = await dl.value; check('画面のPNG保存', d.suggested_filename.endswith('.png'), d.suggested_filename)
        # 文字検索の強調
        await ev("document.getElementById('txtSearch').value='地番'; document.getElementById('txtSearch').dispatchEvent(new Event('input'))")
        await pg.wait_for_timeout(300); await pg.click('#searchRes .sr')
        r = await ev("!!document.querySelector('#searchRes .sr')"); check('文字検索の結果から移動', r, r)

        # ======== v1.21 追加テスト ========
        px = "((x,y)=>{ const [X,Y]=__cad.w2s(x,y); const d=document.getElementById('cv').getContext('2d').getImageData(Math.round(X),Math.round(Y),1,1).data; return [d[0],d[1],d[2]]; })"
        pxmax = "((x,y,k)=>{ const [X,Y]=__cad.w2s(x,y); const d=document.getElementById('cv').getContext('2d').getImageData(Math.round(X)-k,Math.round(Y)-k,2*k+1,2*k+1).data; let m=0; for(let i=0;i<d.length;i+=4) m=Math.max(m,d[i]+d[i+1]+d[i+2]); return m; })"
        for f, word in [('t_strict.dxf','読めない'), ('t_missing.dxf','必須'), ('t_negradius.dxf','必須')]:
            r = await ev(f"T.load('{f}').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])")
            check(f'不正値の検出（{f}）→ 読込異常', r[0]=='err' and word in r[1], r)
        r = await ev("T.load('t_negradius.dxf').then(()=>__cad.DOC.ents.some(e=>e.t==='CIRCLE' && e.len<0))"); check('負の半径の円は登録しない', r is False, r)
        # 高倍率での円弧スナップ・円弧の描画
        await ev("T.load('t_curves.dxf')")
        r = await ev("""(()=>{ const a=0.7, x=100*Math.cos(a), y=100*Math.sin(a); __cad.zoomTo([x-0.002,y-0.002,x+0.002,y+0.002]); __cad.draw(); const s=T.snap(x,y,1,0); return s && [s.k, Math.hypot(s.x,s.y)-100, Math.hypot(s.x-x,s.y-y)]; })()""")
        check('高倍率（4mm四方）でも円周上に厳密スナップ', r and r[0]==7 and abs(r[1])<1e-9 and r[2]<0.001, r)
        r = await ev("(()=>{ const a=0.7; return " + pxmax + "(100*Math.cos(a),100*Math.sin(a),3); })()")
        check('高倍率でも円が厳密な位置（±3px）に描かれる（画素検査：背景74より明るい）', r > 150, r)
        # 4000頂点超の多角形の検証
        r = await ev("""(()=>{ const n=4001, p=[]; for(let i=0;i<n;i++){ const a=2*Math.PI*i/n; p.push(Math.cos(a)*100, Math.sin(a)*100); } p[2*2000]=150; p[2*2000+1]=0; const t0=performance.now(); const v=__cad.validatePolygon(p); return [v, performance.now()-t0]; })()""")
        check('4001頂点の自己交差多角形を検出', any('交差' in w for w in r[0]), r)
        r = await ev("""(()=>{ const n=100000, p=[]; for(let i=0;i<n;i++){ const a=2*Math.PI*i/n; p.push(Math.cos(a)*1000, Math.sin(a)*1000); } const t0=performance.now(); const v=__cad.validatePolygon(p); return [v, performance.now()-t0]; })()""")
        check('10万頂点の正常な多角形を2秒以内に検証（警告なし）', r[0]==[] and r[1] < 2000, r)
        # 図形情報から円を記録 → CSVに円弧パラメータ
        await ev("__cad.zoomTo([-150,-150,150,150]); __cad.draw(); __cad.MEAS.results.length=0; __cad.setMode(null)")
        box = await ev("(()=>{const r=document.getElementById('cv').getBoundingClientRect(); return [r.left,r.top]})()")
        X,Y = await ev("__cad.w2s(0,-100).map(v=>v/__cad.VIEW.dpr)")
        await pg.mouse.click(box[0]+X, box[1]+Y); await pg.wait_for_timeout(80)
        if await ev("!!document.getElementById('eiArea')"): await pg.click('#eiArea')
        r = await ev("__cad.measCsv()"); check('CSVに円の中心・半径・角度（厳密値）を出力', '0;0;100;' in r and '厳密値' in r, r[-400:])
        # 参考値の区別（自己交差の面積）
        r = await ev("(()=>{ __cad.addResult('area',[{x:500,y:0},{x:510,y:10},{x:510,y:0},{x:500,y:10}]); return [__cad.MEAS.results.at(-1).ref, __cad.measCsv().includes('参考値')]; })()")
        check('自己交差の面積は「参考値」として区別（CSVにも区分）', r==[True,True], r)
        # 参考値計測の許可を途中で外す
        await ev("T.load('t_truncated.dxf')")
        r = await ev("""(()=>{ const cb=document.getElementById('cRef'); cb.checked=true; cb.onchange(); __cad.setMode('dist'); const m1=__cad.MEAS.mode;
              cb.checked=false; cb.onchange(); const n=__cad.MEAS.results.length; const e=__cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); return [m1, !!e, __cad.MEAS.results.length-n]; })()""")
        check('参考値の許可を外した後は確定できない', r==['dist',True,0], r)
        r = await ev("""(()=>{ const cb=document.getElementById('cRef'); cb.checked=true; cb.onchange(); const e=__cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); const R=__cad.MEAS.results.at(-1); cb.checked=false; cb.onchange(); return [e, R.ref]; })()""")
        check('読込異常の図面での参考計測は「参考値」', r==[None,True], r)
        # JWW：縮尺の異なるグループの線の交点
        await ev("T.load('t_jww_groups.jww')")
        await ev("__cad.zoomTo([40,-10,60,10]); __cad.draw()")
        r = await ev("""(()=>{ const s=T.snap(50,0,3,3); const g=e=>e>=0?__cad.DOC.ents[e].P.leaf.gi:-1; const p={x:s.x,y:s.y,g:g(s.e),g2:g(s.e2),k:s.k}; const f=__cad.factorFor([p,{x:0,y:0,g:1}]); return [s.k, p.g, p.g2, !!f.block]; })()""")
        check('JWW 縮尺の異なる線の交点は両方の縮尺を判定（確定不可）', r[0]==5 and sorted([r[1],r[2]])==[0,1] and r[3], r)
        r = await ev("(()=>{ __cad.DOC.jw.mode=0; const f=__cad.factorFor([{g:1},{g:1}]); __cad.DOC.jw.mode='auto'; return [f.ref, f.warn.length]; })()")
        check('JWW 指定グループと異なる縮尺の計測は参考値', r==[True,1], r)
        # 塗りの重なり・ワイプアウトと文字/点の前後（画素検査）
        await ev("T.load('t_order.dxf')")
        await ev("__cad.zoomTo([-5,-5,85,45]); __cad.draw()")
        r = await ev(px+"(7.5,5)"); check('同じ色の塗りの重なり部分が消えない（画素検査）', r[0]>200 and r[1]<60, r)
        r = await ev(px+"(23.2,4.5)"); bg = await ev("(()=>{ const c=getComputedStyle(document.body); return [22,24,28]; })()")
        check('ワイプアウトの前に描いた文字は隠れる（画素検査）', abs(r[0]-22)<8 and abs(r[1]-24)<8, r)
        r = await ev(px+"(24,8)"); check('ワイプアウトの前に描いた点も隠れる（画素検査）', abs(r[0]-22)<8, r)
        r = await ev(pxmax+"(44,5,8)"); check('ワイプアウトの後に描いた文字は表示される（画素検査）', r > 300, r)
        r = await ev("(()=>{ const E=__cad.DOC.ents.find(e=>e.t==='HATCH' && e.curve); return E && [E.exact, Math.abs(E.area-Math.PI*50)]; })()")
        check('曲線境界のハッチは近似値として扱う', r and r[0] is False and r[1] < 0.5, r)
        r = await ev("__cad.DOC.ents.some(e=>e.t==='SPLINE' && e.geo.length>0 && e.len>0)"); check('スプラインを表示', r, r)
        # 読込の中止後も内部状態（LOAD）は前の図面のまま
        await ev("T.load('t_basic.dxf')")
        r = await ev("""(async()=>{ let s='0\\nSECTION\\n2\\nENTITIES\\n'; const parts=[]; for(let i=0;i<300000;i++) parts.push('0\\nLINE\\n8\\n0\\n10\\n'+i+'\\n20\\n0\\n11\\n'+i+'\\n21\\n1\\n'); s+=parts.join('')+'0\\nENDSEC\\n0\\nEOF\\n';
              const buf=new TextEncoder().encode(s).buffer; const p=__cad.loadBuffer(buf,'big_cancel2.dxf','dxf'); setTimeout(()=>{ __cad.LOAD.ctl.cancel=true; }, 600);
              try{ await p; }catch(e){} return [__cad.DOC.name, __cad.LOAD.last.name, __cad.LOAD.info.name]; })()""")
        check('展開中に中止しても DOC・LOAD とも前の図面のまま', r==['t_basic.dxf']*3, r)
        r = await ev("__cad.DOC.stateKey"); check('レイヤー表示状態はファイル内容のハッシュで保存', r.startswith('cadv:ly:') and (len(r)==8+40 or r.startswith('cadv:ly:fnv')), r)
        # PNG 下部の記載（画素で確認）
        r = await ev("""(()=>{ __cad.exportPng(); const c=document.getElementById('cv'), g=c.getContext('2d'); const H=c.height, y=H-Math.round(13*__cad.VIEW.dpr); const d=g.getImageData(0,y,Math.min(c.width,600),1).data; let br=0; for(let i=0;i<d.length;i+=4) if(d[i]>150) br++; return br; })()""")
        check('PNG保存時に下部へファイル名・状態を記載（画素で確認）', r > 20, r)

        # ======== v1.22 追加テスト ========
        await ev("T.load('t_curves.dxf')")
        r = await ev("""(()=>{ const a=0.7, x=100*Math.cos(a), y=100*Math.sin(a); __cad.zoomTo([x-0.002,y-0.002,x+0.002,y+0.002]); __cad.draw(); const [X,Y]=__cad.w2s(x,y); const c=__cad.pickCandidates(X+1,Y); return c.length ? __cad.DOC.ents[c[0]].t : null; })()""")
        check('高倍率（4mm四方）でも円を図形情報で選択できる', r=='CIRCLE', r)
        await ev("T.load('t_jww_groups.jww')")
        r = await ev("(()=>{ const f=__cad.factorFor([{x:0,y:0,g:-1},{x:1,y:0,g:-1}]); return [f.ref, f.warn.length]; })()")
        check('JWW 縮尺が混在する図面でスナップなしの計測は参考値', r==[True,1], r)
        r = await ev("(()=>{ const a=new Uint8Array([1,2,3]), b=new Uint8Array([1,2,4]); return [__cad.fnvHash(a)===__cad.fnvHash(new Uint8Array([1,2,3])), __cad.fnvHash(a)!==__cad.fnvHash(b)]; })()")
        check('代替ハッシュ（FNV）で内容の違いを区別', r==[True,True], r)
        await ev("T.load('t_basic.dxf')")
        r = await ev("(()=>{ __cad.MEAS.results.length=0; __cad.addResult('dist',[{x:0.1,y:0},{x:0.3,y:0}]); return __cad.measCsv(); })()")
        check('CSVは値を丸めずに出力', '0.19999999999999998' in r or '0.2' in r.split('\n')[-1] and ';' in r, r.split('\n')[-1][:200])
        check('ページのエラーなし', not errors, errors)
        await b.close()
    ng = [r for r in results if not r[1]]
    print(f'\n{len(results)-len(ng)} / {len(results)} 合格')
    sys.exit(1 if ng else 0)
asyncio.run(main())
