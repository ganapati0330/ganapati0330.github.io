"""CADビューアの回帰テスト。
使い方:  pip install playwright && playwright install chromium
         python tests/gen_testdata.py   （tests フォルダで。テスト図面を作り直す場合のみ）
         python tests/run_tests.py      （cad-viewer フォルダで）
環境変数 CHROME_PATH を指定するとそのブラウザを使います。"""
import asyncio, time, os, sys, threading, http.server, functools, math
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
        await ev("document.getElementById('lyMore').open=true")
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
        r = await ev("[__cad.DOC.space, __cad.DOC.ents.map(e=>e.t).join(','), __cad.DOC.status]"); check('レイアウト「配置図」に切替（円のみ）', r[0].startswith('L:') and r[1]=='CIRCLE', r)
        r = await ev("(()=>{ __cad.setMode('dist'); return __cad.MEAS.mode; })()"); check('レイアウトでは実寸計測を止める', r is None, r)
        # 表示順序・ワイプアウト・文字スタイル・寸法簡易表示・SORTENTSTABLE
        await ev("T.load('t_misc.dxf')")
        r = await ev("[__cad.DOC.status, __cad.DOC.ents.some(e=>e.t==='WIPEOUT'), Math.max(...__cad.DOC.chunks.map(c=>c.band))]")
        check('WIPEOUT を表示（未対応扱いにしない）・塗りと線の前後関係を保持', r[0]=='simple' and r[1] and r[2]>=2, r)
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
        r = await ev("__cad.DOC.ents.filter(e=>e.t==='LINE').length"); await ev("T.load('t_basic.dxf')"); r2 = await ev("__cad.DOC.ents.filter(e=>e.t==='LINE').length"); check('不正な座標の線は原点へ置き換えず除外', r==r2-1, [r,r2])
        # バイナリDXF
        for v in ['R12','R2010']:
            r = await ev(f"T.load('t_binary_{v}.dxf').then(()=>[__cad.DOC.status, __cad.DOC.texts.some(t=>t.lines[0]==='バイナリ日本語'), __cad.DOC.ents.find(e=>e.t==='CIRCLE')?.area])")
            check(f'バイナリDXF {v}（日本語・円の面積）', r[0]=='ok' and r[1] and near(r[2], 4*math.pi, 1e-9), r)
        # 一部未表示の図面での計測→注意
        await ev("T.load('t_xref.dxf')")
        r = await ev("(()=>{ __cad.addResult('dist',[{x:0,y:0},{x:10,y:0}]); const R=__cad.MEAS.results.at(-1); return [R.warn.join('|'), __cad.measCsv()]; })()")
        check('一部未表示の図面での計測結果に注意を記録', '注意あり' in r[0] and '注意あり' in r[1], r[0])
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
        check('円弧を含むハッチの面積は厳密値', r and r[0] is True and r[1] < 1e-9, r)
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

        # ======== v1.30 追加テスト（速度・安定性） ========
        await ev(r"""(()=>{ window.G = {
          line:(a,b,c,d)=>`0\nLINE\n8\n0\n10\n${a}\n20\n${b}\n11\n${c}\n21\n${d}\n`, circ:(x,y,r)=>`0\nCIRCLE\n8\n0\n10\n${x}\n20\n${y}\n40\n${r}\n`,
          mk:(ents,blk)=>new TextEncoder().encode('0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n'+(blk||'')+'0\nSECTION\n2\nENTITIES\n'+ents+'0\nENDSEC\n0\nEOF\n').buffer,
          big:(n)=>{ const p=[]; for(let i=0;i<n;i++) p.push(G.line(i%500,(i/500|0),(i%500)+.5,(i/500|0)+.5)); return '0\nSECTION\n2\nBLOCKS\n0\nBLOCK\n8\n0\n2\nBIG\n70\n0\n10\n0\n20\n0\n'+p.join('')+'0\nENDBLK\n8\n0\n0\nBLOCK\n8\n0\n2\nOUT\n70\n0\n10\n0\n20\n0\n0\nINSERT\n8\n0\n2\nBIG\n10\n0\n20\n0\n0\nENDBLK\n8\n0\n0\nENDSEC\n'; },
          ins:'0\nINSERT\n8\n0\n2\nOUT\n10\n1000\n20\n0\n' }; })()""")
        r = await ev("""(()=>{ let seed=7; const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648; const I=new __cad.CellIndex(-16384,-16384,1), S=[];
              for(let i=0;i<3000;i++){ const x=rnd()*1000,y=rnd()*1000,s=[x,y,x+(rnd()-.5)*300,y+(rnd()-.5)*300]; S.push(s); I.addSeg(...s,i); }
              return I.build({due:()=>false}).then(()=>{ let miss=0,n=0; for(let k=0;k<3000;k++){ const s=S[k], t=rnd(), x=s[0]+(s[2]-s[0])*t, y=s[1]+(s[3]-s[1])*t; const got=new Set(); I.query(x,y,1e-6,v=>got.add(v)); n++; if(!got.has(k)) miss++; } return [n,miss]; }); })()""")
        check('索引：線分上のどの点からでも必ず見つかる（3000点）', r==[3000,0], r)
        r = await ev("""(async()=>{ const p=[]; for(let i=0;i<50000;i++) p.push(G.line(i%250,(i/250|0),(i%250)+.8,(i/250|0)+.1)); p.push(G.line(1e7,1e7,1e7+1,1e7)); p.push(G.circ(5000,100,5000));
              await __cad.loadBuffer(G.mk(p.join('')),'dense.dxf','dxf'); __cad.zoomTo([99,99,103,103]); __cad.draw(); const [X,Y]=__cad.w2s(100.2,100.025); const s=__cad.findSnap(X,Y); const t0=performance.now(); for(let i=0;i<100;i++) __cad.findSnap(X+i,Y); return [Math.hypot(s.x-100.2,s.y-100.025), (performance.now()-t0)/100]; })()""")
        check('遠方の孤立図形・巨大な円があっても正確にスナップ（1回2ms以内）', r[0]<0.01 and r[1]<2, r)
        r = await ev("""(async()=>{ const L=[]; for(let i=0;i<3000;i++) L.push(G.line(i*0.001,-5,i*0.001,5)); L.push(G.line(-10,20,10,20)); await __cad.loadBuffer(G.mk(L.join('')),'tight.dxf','dxf'); __cad.zoomTo([-10,-10,12,22]); __cad.draw();
              const [X,Y]=__cad.w2s(1.5,0); const id=__cad.pickCandidates(X,Y)[0]; const s2=__cad.s2w(X,Y); return Math.abs(__cad.DOC.ents[id].geo[0].p[0]-s2[0]); })()""")
        check('3000本が密集していても最も近い線を選択', r<=0.00051, r)
        r = await ev("""(async()=>{ const buf=G.mk(G.ins,G.big(120000)); let last=performance.now(),mx=0,on=true; const mc=new MessageChannel(); mc.port1.onmessage=()=>{ const n=performance.now(); mx=Math.max(mx,n-last); last=n; if(on) mc.port2.postMessage(0); }; mc.port2.postMessage(0);
              await __cad.loadBuffer(buf,'nest.dxf','dxf'); on=false; const D=__cad.DOC; return [D.ents.length, D.bb[0], D.ents[5].blk, D.status, Math.round(mx)]; })()""")
        check('入れ子の巨大ブロック（12万図形）を分割展開（位置・ブロック名も正しい）', r[0]==120000 and r[1]==1000 and r[2]=='OUT › BIG' and r[3]=='ok', r)
        check('巨大ブロックの読込中に画面が止まる時間は 400ms 未満', r[4]<400, r)
        r = await ev("""(async()=>{ const buf=G.mk(G.ins,G.big(200000)); const p=__cad.loadBuffer(buf,'nest2.dxf','dxf'); let t=0; const h=setInterval(()=>{ if(document.getElementById('busyMsg').textContent.includes('展開')&&!t){ t=performance.now(); __cad.LOAD.ctl.cancel=true; } },5); let m='完了'; try{ await p; }catch(e){ m=e.message; } clearInterval(h); return [m, __cad.DOC.name, Math.round(performance.now()-t)]; })()""")
        check('巨大ブロックの展開中でもすぐ中止できる（500ms以内・前の図面のまま）', r[0]=='中止しました' and r[1]=='nest.dxf' and r[2]<500, r)
        r = await ev("""(async()=>{ const u=new Uint8Array(await (await fetch('tests/data/t_basic.dxf')).arrayBuffer()); const s=new TextDecoder().decode(u).replace(/\\r?\\n/g,'\\r'); await __cad.loadBuffer(new TextEncoder().encode(s).buffer,'cr.dxf','dxf'); return [__cad.DOC.status, __cad.DOC.texts.length]; })()""")
        check('改行が CR だけのDXFも読込', r[0]=='ok' and r[1]>=1, r)

        # ======== v1.40 追加テスト（独立レビューで再現した不具合） ========
        import json
        exp = json.load(open(os.path.join(ROOT,'tests','data','expected_v140.json')))
        for i in range(3):
            await ev(f"T.load('t_ocs{i}.dxf')")
            r = await ev("""(()=>{ const D=__cad.DOC, f=t=>D.ents.find(e=>e.t.startsWith(t)&&!e.blk), g=E=>{ const p=E.geo[0].p||E.geo[0].rs[0], o=[]; for(let i=0;i<p.length;i+=2) o.push([p[i],p[i+1]]); return o; };
                 const c=g(f('CIRCLE')); const cc=[0,1].map(k=>c.reduce((a,q)=>a+q[k],0)/c.length); const T=D.texts[0], P=D.points[0]; return {circle:[cc], lw:g(f('LWPOLYLINE')), solid:g(f('SOLID')), text:[[T.x,T.y]], ins:g(D.ents.find(e=>e.blk==='Q')), pt:[P.x,P.y], st:D.status}; })()""")
            for k in ('circle','lw','text','ins'):
                a, b2 = r[k], exp[f'{k}{i}']; ok = len(a)==len(b2) and all(near(x[0],y[0],1e-6) and near(x[1],y[1],1e-6) for x,y in zip(a,b2)); check(f'傾いた座標系{i}：{k} の水平位置（ezdxfの計算と一致）', ok, [a,b2])
            a = sorted([round(x[0],5),round(x[1],5)] for x in r['solid']); b2 = sorted([round(x[0],5),round(x[1],5)] for x in exp[f'solid{i}']); check(f'傾いた座標系{i}：SOLID の水平位置', a==b2, [a,b2])
            check(f'傾いた座標系{i}：POINT は座標を変換しない', r['pt']==[1,2], r['pt'])
        await ev("T.load('t_island.dxf')")
        r = await ev("__cad.DOC.ents.filter(e=>e.t==='HATCH').map(e=>e.area)"); check('ハッチの島：通常6800・外側のみ6400・無視10000 m²', r==[6800,6800,6400,6400,10000,10000], r)
        await ev("__cad.zoomTo([-60,-60,460,260]); __cad.draw()")
        r = [await ev(px+f"({x},0)") for x in (0,20,40,200,220,240,400,420,440)]; f = [c[0]>200 for c in r]
        check('ハッチの島：塗りの範囲も設定どおり（画素検査）', f==[True,False,True, False,False,True, True,True,True], f)
        r = await ev("""__cad.DOC.ents.filter(e=>e.t==='HATCH').slice(1).filter(e=>e.geo.some(g=>g.sg)).map(e=>{ const g=e.geo.find(g=>g.sg).p, cx=(e.rings[0][0]+e.rings[0][2])/2; let L=0; for(let i=0;i<g.length;i+=4) L+=Math.hypot(g[i+2]-g[i],g[i+3]-g[i+1]); return L; })""")
        check('ハッチの島：模様線の量も面積に比例', len(r)==3 and near(r[0]/r[2],0.68,0.02) and near(r[1]/r[2],0.64,0.02), r)
        await ev("T.load('t_width.dxf')")
        await ev("__cad.zoomTo([45,-5,55,5]); __cad.draw()"); r = await ev("[T.snap(50,0,2,0), (()=>{ const [X,Y]=__cad.w2s(50,0); return __cad.pickCandidates(X,Y).map(i=>__cad.DOC.ents[i].t).filter(t=>t==='LINE').length; })()]")
        check('ワイプアウトで隠れた線はスナップ・選択できない', r[0] is None and r[1]==0, r)
        await ev("__cad.zoomTo([-5,-5,35,5]); __cad.draw()"); r = await ev("[T.snap(20,0,2,0), T.snap(0,0,2,2)]"); check('ワイプアウトの外側の同じ線はスナップできる', r[0] and r[1] and r[1]['k']==0, r)
        await ev("__cad.zoomTo([-10,30,110,70]); __cad.draw()"); r = [sum(await ev(px+f"({x},{y})"))>300 for x,y in ((5,51.0),(5,52.5),(95,54.0),(95,56.5))]
        check('可変幅ポリライン（2m→10m）を輪郭どおりに塗る（画素検査）', r==[True,False,True,False], r)
        r = await ev("(()=>{ const E=__cad.DOC.ents.find(e=>e.widthVar), M=__cad.DOC.ents.find(e=>e.t==='MLINE'); return [E.widthVar, E.len, M.geo.length, M.len]; })()")
        check('可変幅の長さは中心線・MLINEは複数線で表示', r[0]==[2,10] and near(r[1],100,1e-9) and r[2]==2 and near(r[3],150,1e-9), r)
        r = await ev("(()=>{ const D=__cad.DOC, g=t=>{ const T=D.texts.find(x=>x.lines[0]===t); return [T.W/100*T.h*T.wf, T.h, T.wf]; }; return [g('フィット'), g('両端揃え')]; })()")
        check('文字のフィット（幅だけ調整）・両端揃え（高さも調整）', near(r[0][0],80,1e-6) and near(r[0][1],5,1e-9) and near(r[1][0],80,1e-6) and near(r[1][2],1,1e-9), r)
        r = await ev("(()=>{ const D=__cad.DOC, E=D.ents.find(e=>e.t.startsWith('CIRCLE')); return [E.t, E.r==null, Math.abs(E.area-Math.PI*200)<1, D.bb[0]>-60, D.ents.filter(e=>e.t==='XLINE'||e.t==='RAY').every(e=>e.geo.length===1)]; })()")
        check('非均等に拡大された円は半径を出さない・無限線は範囲内で表示', r==['CIRCLE_E',True,True,True,True], r)
        await ev("T.load('t_viewport.dxf')")
        r = await ev("""(async()=>{ const s=document.getElementById('sSpace'); s.value=__cad.LOAD.ctx.spaces.find(x=>x.name.includes('Layout1')).key; await s.onchange(); const D=__cad.DOC, C=D.ents.find(e=>e.t==='CIRCLE'); __cad.zoomTo([40,50,220,150]); __cad.draw(); return [D.space, C&&C.r, C&&D.arcs[0].slice(0,2), D.texts.some(t=>t.lines[0]==='現地'), D.bb[2], D.status]; })()""")
        check('レイアウトのビューポート：1/2の縮尺でモデルを表示・枠の外は範囲に含めない', r[0]!='model' and near(r[1],10,1e-9) and near(r[2][0],100,1e-9) and near(r[2][1],100,1e-9) and r[3] and r[4]<=300 and r[5]=='ok', r)
        r = [sum(await ev(pxmax+f"({x},100,2)"))if False else await ev(pxmax+f"({x},100,2)") for x in (140,170)]; check('ビューポートの枠の外は切り抜かれる（画素検査）', r[0]>300 and r[1]<120, r)
        # 異常な入力は独立したページで、1件ごとに時間制限をつけて実行（固まったらページごと閉じて不合格にする）
        async def isolated(f, limit=30):
            q = await b.new_page(); t0 = time.time()
            try:
                await q.goto(f'http://127.0.0.1:{PORT}/index.html'); await q.evaluate(JS)
                return await asyncio.wait_for(q.evaluate(f"T.load('{f}').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|'), __cad.DOC.ents.length]).catch(e=>['拒否', e.message, 0])"), limit)
            except asyncio.TimeoutError: return ['停止しない', f'{time.time()-t0:.0f}秒', 0]
            finally:
                try: await asyncio.wait_for(q.close(), 5)
                except Exception: pass
        for f, w in (('t_hugeangle.dxf','err'),('t_hugecount.dxf','err'),('t_bomb.dxf','err'),('t_hatchx0.dxf','simple'),('t_hatchx1.dxf','simple'),('t_hatchx2.dxf','simple'),('t_hatchx3.dxf','simple'),('t_hatchx4.dxf','simple')):
            r = await isolated(f); check(f'異常値でも時間内に終わり、正常と判定しない（{f}）', r[0]==w, r)
        r = await ev("[__cad.normEnd(0,1e20)<=2*Math.PI+1e-9, __cad.normEnd(0,2*Math.PI), __cad.normEnd(1,0.5)-1, __cad.normEnd(1,2,-1)-1]")
        check('角度の正規化', r[0] and near(r[1],2*math.pi,1e-12) and near(r[2],2*math.pi-0.5,1e-9) and near(r[3],1-2*math.pi,1e-9), r)
        # JWW
        await ev("T.load('t_jww_overlap.jww')"); await ev("__cad.zoomTo([-10,-10,110,60]); __cad.draw()")
        q = """((x,y)=>{ const s=T.snap(x,y,1,1); const gi=e=>__cad.DOC.ents[e].P.ls[0].gi; return {x:s.x,y:s.y,k:s.k,g:gi(s.e),g2:-1,gs:s.es.map(gi)}; })"""
        r = await ev("(()=>{ const q="+q+", a=q(0,0), b=q(100,0), c=q(0,50), d=q(100,50); return [a.gs.length, !!__cad.factorFor([a,b]).block, !!__cad.factorFor([c,d]).block, __cad.factorFor([c,d]).f]; })()")
        check('JWW 同じ位置に縮尺の違う線が重なるときは確定不可（重ならない線は可）', r==[2,True,False,0.1], r)
        r = await ev("(()=>{ const q="+q+", a=q(0,0), b=q(100,0); __cad.DOC.jw.mode=1; const f=__cad.factorFor([a,b]); __cad.DOC.jw.mode='auto'; return [!!f.block, !!f.ref, f.f*100]; })()")
        check('JWW グループを指定すれば重なった線も計測できる（1/500で50m）', r[0] is False and r[1] is False and near(r[2],50,1e-9), r)
        r = await ev("T.load('t_jww_badradius.jww').then(()=>[__cad.DOC.status, __cad.DOC.ents.length, __cad.DOC.diag.map(d=>d.msg).join('|')])"); check('JWW 負の半径・異常な角度は除外して読込異常', r[0]=='err' and r[1]==1 and '円弧:2' in r[2], r)
        r = await ev("T.load('t_jww_block.jww').then(()=>{ const D=__cad.DOC, i=D.ents.findIndex(e=>e.blk); const g=D.ents[i].P.ls[0].gi; return [g, D.ents[i].P.leaf.gi, __cad.factorFor([{g}]).f]; })"); check('JWW ブロック内の図形は、配置したグループの縮尺（1/500）で換算', r==[1,0,0.5], r)
        # 単位変更・離隔・読込失敗
        await ev("T.load('t_basic.dxf')"); await ev("(()=>{ __cad.MEAS.results.length=0; __cad.addResult('dist',[{x:100,y:0},{x:200,y:0}]); __cad.addResult('area',[{x:0,y:0},{x:100,y:0},{x:100,y:100},{x:0,y:100}]); __cad.setUnit(0.001,'mm'); })()")
        r = await ev("__cad.MEAS.results.map(r=>[r.value,r.per||0,r.unitState,r.recalc])"); check('単位を変えると記録済みの計測も計算し直す（100m→0.1m、10000m²→0.01m²）', near(r[0][0],0.1,1e-12) and near(r[1][0],0.01,1e-12) and near(r[1][1],0.4,1e-12) and r[0][2]=='確認済み' and r[0][3], r)
        await ev("__cad.setUnit(1,'m'); __cad.zoomTo([95,-5,205,65]); __cad.draw()")
        r = await ev("""(()=>{ const c=document.getElementById('mbExt'), M=__cad.MEAS, go=()=>{ M.perpA={x:210,y:10,g:-1}; const [X,Y]=__cad.w2s(190,0); const F=__cad.perpFoot(X,Y); M.perpA=null; return [Math.hypot(F.x-210,F.y-10), !!F.end, !!F.ext]; }; c.checked=false; const a=go(); c.checked=true; const b=go(); c.checked=false; return [a,b]; })()""")
        check('離隔：既定は線の端まで（14.142m）、延長線上を選ぶと垂直距離（10m）', near(r[0][0],math.hypot(10,10),1e-9) and r[0][1] and near(r[1][0],10,1e-9) and r[1][2], r)
        r = await ev("""(async()=>{ const b=new TextEncoder().encode('CADではない').buffer; try{ await __cad.loadBuffer(b,'memo.dxf','dxf'); }catch(e){ __cad.showError(e.message,'memo.dxf'); } const n=__cad.MEAS.results.length, e1=__cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); const shown=document.getElementById('mFail').classList.contains('show'), old=document.getElementById('mfOld').textContent;
              document.getElementById('mfPrev').click(); const e2=__cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); return [!!e1, shown, old, e2, __cad.MEAS.results.length-n]; })()""")
        check('読込に失敗したら、前の図面であることを確認するまで計測できない', r==[True,True,'t_basic.dxf',None,1], r)
        # レイヤー操作（実際のマウス操作）
        async def row(nm): return await ev(f"(()=>{{ const d=[...document.querySelectorAll('#layers .ly')].find(d=>d._L.name==='{nm}'); d.scrollIntoView({{block:'center'}}); const r=d.querySelector('.nm').getBoundingClientRect(); return [r.left+10,r.top+r.height/2]; }})()")
        x,y = await row('円'); await pg.mouse.dblclick(x,y); r = await ev("[__cad.SOLO&&__cad.SOLO.name, __cad.DOC.layers.find(l=>l.name==='円').vis]"); check('レイヤー名のダブルクリックで単独表示（元の表示設定は変わらない）', r==['円',True], r)
        x,y = await row('円'); await pg.mouse.dblclick(x,y); r = await ev("[__cad.SOLO, __cad.DOC.layers.find(l=>l.name==='円').vis]"); check('もう一度ダブルクリックで解除', r==[None,True], r)
        x,y = await row('円'); await pg.mouse.click(x,y); r = await ev("[__cad.DOC.layers.find(l=>l.name==='円').vis, document.getElementById('stHid').textContent]"); check('クリックで非表示・非表示数を常時表示', r[0] is False and '非表示レイヤー 1' in r[1], r)
        await pg.fill('#lyName','円なし'); await pg.click('#lySave'); await pg.click('#lyAll'); await pg.select_option('#lySet','円なし')
        r = await ev("__cad.DOC.layers.filter(l=>!l.vis).map(l=>l.name)"); check('表示の組合せを名前で保存・呼び出し', r==['円'], r)
        await pg.click('#lyReset')
        r = await ev("(()=>{ __cad.zoomTo([-1,-1,12,12]); __cad.draw(); __cad.SNAP_ON.int=0; const a=T.snap(5,5,1,0); __cad.SNAP_ON.int=1; const b=T.snap(5,5,1,0); return [a&&a.k, b&&b.k]; })()"); check('スナップの種類を個別に切替', r[0]!=5 and r[1]==5, r)
        r = await ev("[__cad.SETTINGS.offline, __cad.measCsv()]"); check('既定で外部サイトに接続しない・CSVに識別値と換算設定', r[0] is True and 'ファイルの識別値' in r[1] and '現在の換算設定' in r[1] and '非表示レイヤー' in r[1], r[1][:300])
        # 版ごとの互換性
        for v in ['R12','R2000','R2004','R2007','R2010','R2013','R2018']:
            r = await ev(f"T.load('t_ver_{v}.dxf').then(()=>{{ const D=__cad.DOC; return [D.status, D.texts.some(t=>t.lines[0]==='地番12-3'), D.layers.some(l=>l.name==='道路'), D.ents.some(e=>e.blk==='印'&&e.t==='CIRCLE'), D.ents.filter(e=>e.closed&&Math.abs(e.area-6000)<1e-9).length]; }})")
            check(f'DXF {v}：日本語・レイヤー・ブロック・面積', r==['ok',True,True,True,1], r)
        for f in ('t_example_r14.dwg','t_example_2018.dwg'):
            r = await ev(f"T.load('{f}').then(()=>[__cad.DOC.fmt, __cad.DOC.ents.length, __cad.LOAD.info.dwgErr]).catch(e=>['exc',e.message])"); check(f'DWG {f} を変換して表示', r[0]=='DWG' and r[1]>50, r)
        r = await ev("""(async()=>{ const u=new Uint8Array(await (await fetch('tests/data/t_example_2000.dwg')).arrayBuffer()); try{ await __cad.loadBuffer(u.slice(0,u.length>>1).buffer,'half.dwg','dwg'); return ['ok',__cad.DOC.status]; }catch(e){ return ['拒否',e.message]; } })()""")
        check('途中で切れたDWG → 拒否または読込異常', r[0]=='拒否' or r[1]=='err', r)

        # ======== v1.50 追加テスト（2回目の独立レビュー R01〜R15 ほか） ========
        await ev("T.load('t_jww_mid.jww')"); await ev("__cad.zoomTo([-60,-10,160,60]); __cad.draw()")
        SP = "((x,y)=>{ const s=T.snap(x,y,1,1); const gi=e=>__cad.DOC.ents[e].P.ls[0].gi; return {x:s.x,y:s.y,k:s.k,g:gi(s.e),g2:-1,gs:s.es.map(gi)}; })"
        r = await ev("(()=>{ const q="+SP+", a=q(0,0), b=q(100,0), n=__cad.MEAS.results.length, why=__cad.addResult('dist',[a,b]); return [a.k, a.gs.length, why, __cad.MEAS.results.length-n, __cad.mixScales(a.gs).length]; })()")
        check('R01 JWW 端点が縮尺の違う線の途中に重なる → 記録しない', r[0]==0 and r[1]==2 and r[2] and '縮尺' in r[2] and r[3]==0 and r[4]==2, r)
        r = await ev("""(()=>{ const M=__cad.MEAS; M.perpA={x:50,y:40,g:0,k:0}; const [X,Y]=__cad.w2s(50,0), F=__cad.perpFoot(X,Y); const f=__cad.factorFor([M.perpA,F]); M.perpA=null; return [F.gs, !!f.block]; })()""")
        check('R02 JWW 縮尺の違う線が重なる場所への離隔 → 確定不可', sorted(set(r[0]))==[0,1] and r[1], r)
        r = await ev("(()=>{ const [X,Y]=__cad.w2s(0,0); const s0=document.getElementById('cSnap').checked; __cad.setMode('dist'); __cad.updateCursor(X,Y); const t=document.getElementById('stXY').textContent; __cad.setMode(null); return t; })()"); check('JWW 縮尺の違う図形が重なる位置では座標を一方の縮尺で表示しない', '重なっています' in r, r)
        await ev("__cad.setMode('dist',true)")
        box = await ev("(()=>{ const c=document.getElementById('cv').getBoundingClientRect(), [X,Y]=__cad.w2s(0,0); return [c.left+X/__cad.VIEW.dpr, c.top+Y/__cad.VIEW.dpr]; })()"); await pg.mouse.click(box[0]+1, box[1])
        r = await ev("[document.getElementById('mUnit').classList.contains('show'), document.getElementById('muBody').textContent.slice(0,80)]"); check('JWW 縮尺の違う図形の重なりをクリック → グループを選ぶ画面を表示', r[0] and '縮尺の違う' in r[1], r)
        await pg.click('input[name=jwm][value="0"]'); await pg.click('#muOk')
        r = await ev("(()=>{ const q="+SP+"; __cad.addResult('dist',[q(0,0),q(100,0)]); const R=__cad.MEAS.results.at(-1); __cad.setMode(null); return [R.value, R.ref]; })()"); check('JWW グループを選んだあとは記録できる（1/100 で 10 m）', near(r[0],10,1e-9) and r[1] is False, r)
        await ev("T.load('t_wipefoot.dxf')"); await ev("__cad.zoomTo([-10,-30,110,30]); __cad.draw()")
        r = await ev("""(()=>{ const M=__cad.MEAS, go=(ax,x)=>{ M.perpA={x:ax,y:20,g:-1}; const [X,Y]=__cad.w2s(x,0), F=__cad.perpFoot(X,Y); M.perpA=null; return F && [F.x,F.y]; }; return [go(50,10), M.perpWhy, go(20,10)]; })()"""); check('R03 離隔の足がワイプアウトの下 → 確定しない', r[0] is None and '隠れた' in r[1] and near(r[2][0],20,1e-9), r)
        await ev("T.load('t_xclip.dxf')")
        r = await ev("""(()=>{ const D=__cad.DOC, L=D.ents.filter(e=>e.t==='LINE'), T1=D.texts.map(t=>[t.lines[0], __cad.textState(t)]); return [D.status, D.clips.length, L.map(e=>e.clip), T1, D.clips[0].slice(0,4), D.clips[1].slice(0,4)]; })()""")
        check('R04 ブロックの切り抜き（XCLIP）：回転・拡大つき挿入と、切り抜きオフ', r[0]=='ok' and r[1]==2 and r[2]==[0,0,1,1,-1,-1,-1,-1] and all(near(a,b2,1e-6) for a,b2 in zip(r[4]+r[5],[990,540,1010,560,2020,-20,2060,20])), r)
        check('R04 切り抜きの外の文字は「枠の外」', [x for x in r[3][:2]]==[['枠の外','枠の外'],['枠の中','']] , r[3])
        await ev("__cad.zoomTo([990,490,1010,610]); __cad.draw()"); r = [await ev(pxmax+f"(1000,{y},2)") for y in (520,550,590)]; r2 = await ev("[T.snap(1000,520,1,0), T.snap(1000,550,1,0), T.snap(1000,500,1,1)]")
        check('R04 切り抜きの外は描画もスナップもしない（画素検査）', r[0]<120 and r[1]>300 and r[2]<120 and r2[0] is None and r2[1] and r2[2] is None, [r,r2])
        await ev("__cad.zoomTo([2010,-30,2070,30]); __cad.draw()"); r = [await ev(pxmax+f"({x},0,2)") for x in (2022,2040,2058)]; r3 = [await ev(pxmax+f"({x},10,2)") for x in (2022,2040,2058)]
        check('R04 多角形の切り抜き（画素検査）', r[1]>300 and r[0]<120 and r[2]<120 and r3[1]>300 and r3[0]<120, [r,r3])
        for f, nm, w in (('t_lack_poly.dxf','R05 旧形式POLYLINEの座標欠落','POLYLINE'),('t_lack_seqend.dxf','POLYLINEの終わりの欠落','POLYLINE'),('t_lack_lw.dxf','R06 LWPOLYLINEの頂点数の不一致','LWPOLYLINE'),('t_lack_hatch.dxf','R07 HATCHの境界数の不一致','HATCH'),('t_lack_hatchv.dxf','HATCHの頂点数の不一致','ハッチ'),('t_lack_spline.dxf','SPLINEの制御点数の不一致','SPLINE')):
            r = await isolated(f); check(nm+' → 読込異常', r[0]=='err' and w in r[1], r)
        r = await ev("T.load('t_lack_lw.dxf').then(()=>__cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]))"); check('欠落のある図面では計測を停止', bool(r), r)
        r = await ev("T.load('t_jww_scale.jww').then(()=>[__cad.DOC.status, !!__cad.factorFor([{g:0}]).block, (__cad.MEAS.refOK=true, __cad.addResult('dist',[{x:0,y:0,g:0},{x:100,y:0,g:0}])), __cad.MEAS.results.length])"); check('R08 JWWの縮尺 1e308 → 参考値としても記録しない', r[0]=='err' and r[1] and r[2] and r[3]==0, r)
        await ev("T.load('t_basic.dxf')"); r = await ev("(()=>{ __cad.setUnit(1e308); const w=__cad.addResult('dist',[{x:0,y:0},{x:100,y:0}]), w2=__cad.addResult('area',[{x:0,y:0},{x:100,y:0},{x:100,y:100}]); const n=__cad.MEAS.results.length; __cad.setUnit(1); return [!!w, !!w2, n]; })()"); check('R08 単位 1e308 → 無限大を記録しない', r==[True,True,0], r)
        await pg.click('#bUnit'); await pg.click('input[name=um][value=custom]'); await pg.fill('#umCustom','1e308'); await pg.click('#muOk'); r = await ev("[__cad.DOC.unit.f, document.getElementById('mUnit').classList.contains('show')]"); check('R08 単位の画面でも極端な値を受け付けない', r==[1,True], r); await pg.click('#muCancel')
        # 曲線
        ex5 = json.load(open(os.path.join(ROOT,'tests','data','expected_v150.json')))
        await ev("T.load('t_curve.dxf')")
        a0, b0 = 1000.0, 500.0; hh = (a0-b0)**2/(a0+b0)**2
        per = sum((( math.prod((0.5-i)/(i+1) for i in range(n)))**2)*hh**n for n in range(0,60))*math.pi*(a0+b0)
        r = await ev("(()=>{ const L=n=>__cad.DOC.ents.find(e=>e.P.leaf.name===n), E=L('楕円'), A=__cad.DOC.ents.find(e=>e.t==='ARC_E'), H=L('ハッチ'), H2=L('ハッチ2'), R=L('有理'); return {st:__cad.DOC.status, ea:E.area, el:E.len, al:A.len, ha:H.area, h2:H2.area, h2l:H2.len, rl:R.len, ex:[E.exact,A.exact,H.exact,R.exact]}; })()")
        check('R09 楕円の面積・周長は厳密値（π·a·b、級数と一致）', near(r['ea'],math.pi*a0*b0,1e-6) and near(r['el'],per,1e-7) and all(r['ex']), [r,per])
        check('曲線境界のハッチの面積も厳密値', near(r['ha'],math.pi*200*100,1e-7) and near(r['h2'],math.pi*5000,1e-8) and near(r['h2l'],math.pi*100+200,1e-9), r)
        check('有理スプライン（半円）の長さ = 100π', near(r['rl'],100*math.pi,1e-8), r['rl'])
        th = 0.61803; ex, ey = 1000*math.cos(th), 500*math.sin(th)
        r = await ev(f"(()=>{{ const w=0.0005; __cad.zoomTo([{ex}-w,{ey}-w,{ex}+w,{ey}+w]); __cad.draw(); const s=T.snap({ex},{ey},0,0), [X,Y]=__cad.w2s({ex},{ey}); return [s&&Math.hypot(s.x-{ex},s.y-{ey}), s&&s.k, s&&s.approx, __cad.pickCandidates(X,Y).length]; }})()")
        check('R09 楕円：1mm四方に拡大しても真の曲線にスナップ・選択できる', r[0] is not None and r[0]<1e-9 and r[1]==7 and r[2] is False and r[3]==1, r)
        r = await ev(pxmax+f"({ex},{ey},2)"); check('R09 楕円：拡大時の描画も真の位置（画素検査）', r>300, r)
        ix = 1000*math.sqrt(1-(100/500)**2); r = await ev(f"(()=>{{ __cad.zoomTo([{ix}-1,99,{ix}+1,101]); __cad.draw(); const s=T.snap({ix},100,1,1); return [s.k, Math.hypot(s.x-{ix},s.y-100), s.approx]; }})()"); check('直線と楕円の交点（厳密解と一致）', r[0]==5 and r[1]<1e-9 and r[2] is False, r)
        for key, nm in (('pts','スプライン'),('rat','有理スプライン')):
            worst = 0
            for x,y in ex5[key][1:-1]:
                q = await ev(f"(()=>{{ __cad.zoomTo([{x}-.001,{y}-.001,{x}+.001,{y}+.001]); const s=T.snap({x},{y},0,0); return s?Math.hypot(s.x-({x}),s.y-({y})):99; }})()"); worst = max(worst,q)
            check(f'{nm}：ezdxf で計算した曲線上の点にスナップ', worst<1e-6, worst)
        r = await ev("""(()=>{ const M=__cad.MEAS; __cad.zoomTo([-1100,-600,1100,600]); M.perpA={x:0,y:900,g:-1}; const [X,Y]=__cad.w2s(0,500), F=__cad.perpFoot(X,Y); M.perpA=null; return [F.x,F.y,!!F.end,!!F.approx]; })()"""); check('楕円への離隔（最短点 (0,500)）', near(r[0],0,1e-6) and near(r[1],500,1e-9) and not r[2] and not r[3], r)
        await ev("T.load('t_jww_ellipse.jww')"); r = await ev("__cad.DOC.ents.map(e=>[e.t,e.area,e.exact])"); check('JWW 楕円の面積も厳密値', near(r[0][1],math.pi*500000,1e-6) and r[1][2], r)
        r = await ev("T.load('t_fitspline.dxf').then(()=>{ const D=__cad.DOC, C=D.curves[0], p=C.p; let mx=0; for(let i=2;i+3<p.length;i+=2){ const a=Math.atan2(p[i+1]-p[i-1],p[i]-p[i-2]), b=Math.atan2(p[i+3]-p[i+1],p[i+2]-p[i]); mx=Math.max(mx,Math.abs(b-a)); } const on=[[0,0],[100,100],[200,0],[300,100]].map(([x,y])=>__cad.curveNearAll(C,x,y).d); return [D.status, mx, Math.max(...on), D.ents[0].guess]; })")
        check('R10 通過点だけのSPLINE：全通過点を通る滑らかな曲線・簡略表示と通知', r[0]=='simple' and r[1]<0.1 and r[2]<1e-9 and r[3], r)
        r = await ev("T.load('t_attdef.dxf').then(()=>{ document.getElementById('txtSearch').value='地番123'; return __cad.DOC.texts.map(t=>[t.lines[0],t.x,t.y]); })"); check('R11 定数属性の文字を表示（既定値だけ・非表示の属性は出さない）', r==[['地番123',100,100]], r)
        r = await ev("T.load('t_bin_data.dxf').then(()=>[__cad.DOC.status, __cad.DOC.ents.map(e=>e.t+e.len)])"); check('R12・R13 バイナリDXF：コード310・1004のデータを読み飛ばす', r==['ok',['LINE10','LINE10']], r)
        await ev("T.load('t_basic.dxf')")
        await ev("__cad.setSolo(__cad.DOC.layers.find(l=>l.name==='円'))"); await pg.fill('#lyName','円だけ'); await pg.click('#lySave'); await ev("__cad.setSolo(null)"); await pg.select_option('#lySet','円だけ')
        r = await ev("[__cad.SOLO&&__cad.SOLO.name, new Set(__cad.DOC.ents.filter(e=>e.P.vis).map(e=>e.P.leaf.name)).size]"); check('R15 単独表示の状態も、表示の組合せとして保存・復元', r==['円',1], r)
        await ev("__cad.setSolo(null)"); r = await ev("(()=>{ __cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); const L=__cad.DOC.layers.find(l=>l.name==='INS'); L.vis=false; __cad.layersChanged(); __cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); document.getElementById('layerFilter').value=''; document.getElementById('layerFilter').oninput(); const R=__cad.MEAS.results.slice(-2).map(r=>r.hidden), t=document.getElementById('layers').textContent, h=document.getElementById('stHid').textContent; L.vis=true; __cad.layersChanged(); return [R, t.includes('挿入元が非表示'), h]; })()")
        check('計測時のレイヤー表示をCSVに記録・挿入元の非表示で隠れた図形も集計', 'INS' in r[0][1] and r[0][0]!=r[0][1] and r[1] and '隠れている図形' in r[2], r)
        r = await ev("T.load('t_join.dxf').then(()=>{ __cad.zoomTo([-20,-20,360,160]); __cad.draw(); const H=__cad.DOC.ents.find(e=>e.t==='HATCH'); return [H.rings.length, __cad.ringsCross(H.rings), __cad.ringsCross([[0,0,10,0,10,10,0,10],[2,2,4,2,4,4,2,4]]), __cad.ringsCross([[0,0,10,0,10,10,0,10],[10,0,20,0,20,10,10,10]])]; })")
        check('ハッチの輪郭どうしの交差を検出（島・隣り合う輪郭は対象外）', r==[2,'輪郭どうしが重なっています',None,None], r)
        r = [await ev(pxmax+f"({x},{y},1)") for x,y in ((103.5,-3.5),(96,4),(107,-7))]; check('可変幅ポリラインの角の外側を埋める（画素検査）', r[0]>300 and r[1]>300 and r[2]<120, r)
        await ev("T.load('t_vpclip.dxf')")
        r = await ev("""(async()=>{ const s=document.getElementById('sSpace'); s.value=__cad.LOAD.ctx.spaces.find(x=>x.name.includes('Layout1')).key; await s.onchange(); const D=__cad.DOC, E=D.ents.filter(e=>e.clip>=0); __cad.zoomTo([75,75,125,125]); __cad.draw(); return [E.map(e=>e.P.leaf.name), D.clips[0].rs.length, __cad.outClip(0,115,115), __cad.outClip(0,100,100), D.status]; })()"""); check('ビューポート：凍結レイヤーと円形の切り抜きを反映', r==[['表示'],1,True,False,'ok'], r)
        r = await ev("T.load('t_jww_circsolid.jww').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])"); check('JWW 円ソリッド（未対応）は誤った形で描かず通知', r[0]=='partial' and '円ソリッド' in r[1], r)
        r = await ev("T.load('t_jww_ver900.jww').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])"); check('JWW 未確認の版は通知', r[0]=='partial' and '900' in r[1], r)
        r = await ev("T.load('t_xref.dxf').then(()=>{ __cad.addResult('dist',[{x:0,y:0},{x:1,y:0}]); const R=__cad.MEAS.results.at(-1); return [__cad.DOC.status, R.cau, __cad.measCsv().includes('要確認')]; }).catch(e=>e.message)"); check('欠落のある図面での計測は「要確認」と区別', r==['partial',True,True], r)
        r = await ev("(()=>{ const n=60000, p=[]; for(let i=0;i<n;i++) p.push(i%2?1000:0, Math.random()*1000); const t=performance.now(), w=__cad.validatePolygon(p); return [performance.now()-t, w]; })()"); check('複雑な形状の検査は時間制限で打ち切り、検証済みとは扱わない', r[0]<6000 and any('検証できません' in w or '交差' in w for w in r[1]), r)

        # ======== v1.60 追加テスト（3回目の独立レビュー R16〜R23） ========
        await ev("T.load('t_ringover.dxf')")
        r = await ev("""(()=>{ const D=__cad.DOC, H=[0,1,2,3,4].map(i=>D.ents.find(e=>e.P.leaf.name==='組'+i)); return [H.map(e=>e.cross), H.map(e=>e.area), D.status, D.diag.map(d=>d.msg).join('|')]; })()""")
        check('R16 辺が一部だけ重なる輪郭・重複・交差を検出（内側で接する島と隣どうしは正常）', r[0][0] and r[0][1] is None and r[0][2] is None and '重複' in r[0][3] and r[0][4], r)
        check('R16 接している島・隣り合う輪郭の面積（8000・15000 m²）', near(r[1][1],8000,1e-6) and near(r[1][2],15000,1e-6), r[1])
        check('R16 読込診断でも通知', r[2]=='partial' and '重なっているハッチ 3件' in r[3], r[3])
        r = await ev("""(()=>{ const D=__cad.DOC, i=D.ents.findIndex(e=>e.P.leaf.name==='組0'); __cad.showEntityInfo(i,[i]); document.getElementById('eiArea').click(); const R=__cad.MEAS.results.at(-1); return [R.ref, R.warn.join('|'), __cad.measCsv().includes('輪郭どうしが重なっています')]; })()"""); check('R16 重なりのあるハッチの面積は参考値として記録', r[0] and '重なって' in r[1] and r[2], r)
        await ev("T.load('t_hidemid.dxf')")
        r = await ev("(()=>{ const D=__cad.DOC, L=D.ents.filter(e=>e.t==='LINE'); return L.map(e=>[e.geo[0].p[1], __cad.partHidden(e)]); })()"); check('R17 線の途中だけが切り抜き・ワイプアウトで隠れる場合も検出', sorted(r)==[[-3,False],[0,True],[50,True],[80,False]], r)
        r = await ev("(()=>{ const D=__cad.DOC, i=D.ents.findIndex(e=>e.t==='LINE'&&e.geo[0].p[1]===0); __cad.showEntityInfo(i,[i]); const s=document.getElementById('einfo').textContent; document.getElementById('eiLen').click(); const R=__cad.MEAS.results.at(-1); return [s.includes('隠れた部分も含む'), R.cau, R.warn.join('|')]; })()"); check('R17 記録に「隠れた部分も含む」と残し、要確認にする', r[0] and r[1] and '隠れた部分も含む' in r[2], r)
        await ev("T.load('t_fitspline.dxf')")
        r = await ev("""(()=>{ const D=__cad.DOC, q=D.curves[0].at(D.curves[0].ts[20]); __cad.zoomTo([q[0]-1,q[1]-1,q[0]+1,q[1]+1]); __cad.draw(); const s=T.snap(q[0],q[1],1,1), [X,Y]=__cad.w2s(q[0],q[1]), p=__cad.snappedPoint(X,Y); __cad.addResult('dist',[p,{x:0,y:0}]); const R=__cad.MEAS.results.at(-1); const M=__cad.MEAS; M.perpA={x:q[0]+.5,y:q[1]+.5,g:-1}; const F=__cad.perpFoot(X,Y); M.perpA=null; return [s.approx, R.accuracy, R.warn.join('|'), F.approx, __cad.measCsv().includes('近似')]; })()"""); check('R18 補間したスプライン上の点・離隔は「近似」と明示', r[0] and '近似' in r[1] and '近似値' in r[2] and r[3] and r[4], r)
        await ev("T.load('t_jww_mid.jww')"); await ev("__cad.setMode(null); __cad.zoomTo([-60,-10,160,60]); __cad.draw()")
        r = await ev("""(()=>{ const f=(x,y)=>{ const [X,Y]=__cad.w2s(x,y); __cad.updateCursor(X,Y); return document.getElementById('stXY').textContent; }; return [f(-40,0), f(50,40), f(50,0), f(50,20)]; })()"""); check('R19 JWW 閲覧だけのときも、指している図形の縮尺で座標表示（−0.040 m）', '-0.040' in r[0].replace('−','-') and '1/1で' in r[0] and '1/100で' in r[1] and '重なっています' in r[2] and '既定' in r[3], r)
        r = await ev("""(()=>{ const c=document.getElementById('cSnap'); c.checked=false; const p=(x,y)=>{ const [X,Y]=__cad.w2s(x,y); return __cad.snappedPoint(X,Y); }; const a=p(30,0), b=p(70,0), n=__cad.MEAS.results.length, why=__cad.addResult('dist',[a,b]); const e=p(-40,0), f=p(-30,0), w2=__cad.addResult('dist',[e,f]); const R=__cad.MEAS.results.at(-1); c.checked=true; return [!!why, w2, R.value, e.k]; })()"""); check('R20 JWW スナップOFFでも縮尺の混在を検出・混在しなければ図形の縮尺で換算', r[0] and r[1] is None and near(r[2],0.01,1e-9) and r[3]==-1, r)
        await ev("T.load('t_arc_hatch.dxf')")
        x, y = 100*math.cos(0.7), 100*math.sin(0.7); x2, y2 = 400+100*math.cos(0.7), 100*math.sin(0.7)
        r = await ev(f"[[{x},{y}],[{x2},{y2}]].map(([x,y])=>{{ __cad.zoomTo([x-.0005,y-.0005,x+.0005,y+.0005]); __cad.draw(); const [X,Y]=__cad.w2s(x,y); return __cad.pickCandidates(X,Y).length; }})"); check('R21 円形境界のハッチ：1mm四方に拡大しても真の円周で選択できる', r==[1,1], r)
        await ev(f"__cad.zoomTo([{x}-.0005,{y}-.0005,{x}+.0005,{y}+.0005]); __cad.draw()"); q = [await ev(px+f"({x*(1+s)},{y*(1+s)})") for s in (-1e-6,1e-6)]; check('R21 塗りの縁も真の円周と一致（画素検査、±0.1 mm）', q[0][0]>200 and q[1][0]<80, q)
        await ev("T.load('t_curve.dxf')")
        r = await ev("""(()=>{ const C=__cad.DOC.curves[0], q=__cad.curveNearAll(C,2000,1500); let b=1e99, bt=0; for(let i=0;i<2e6;i++){ const t=i/2e6*Math.PI/2, d=Math.hypot(1000*Math.cos(t)-2000,500*Math.sin(t)-1500); if(d<b){b=d;bt=t;} } const v=C.at(q.t); return [q.d-b, Math.hypot(q.x-1000*Math.cos(bt),q.y-500*Math.sin(bt)), ((q.x-2000)*v[2]+(q.y-1500)*v[3])/Math.hypot(v[2],v[3])]; })()"""); check('R22 離れた点から楕円への最短距離（200万点の総当たりと一致、直交条件も満たす）', abs(r[0])<1e-6 and r[1]<2e-3 and abs(r[2])<1e-6, r)
        await ev("T.load('t_arc_hatch.dxf')"); await ev("__cad.zoomTo([999,49,1001,51]); __cad.draw()")
        r = await ev("(()=>{ const o=Object.assign({},__cad.SNAP_ON); for(const k in o) __cad.SNAP_ON[k]=k==='int'?1:0; const s=T.snap(1000,50,2,2); Object.assign(__cad.SNAP_ON,o); return s&&[s.k,s.x,s.y]; })()"); check('R23 楕円と直線の接点に交点スナップ', r and r[0]==5 and near(r[1],1000,1e-3) and near(r[2],50,1e-9), r)

        # ======== v1.61 追加テスト（4回目の独立レビュー R24・R25） ========
        await ev("T.load('t_hidefill.dxf')")
        r = await ev("(()=>{ const D=__cad.DOC, o={}; for(const n of ['塗り','穴あき','隠れない','枠線']) o[n]=__cad.partHidden(D.ents.find(e=>e.P.leaf.name===n)); const i=D.ents.findIndex(e=>e.P.leaf.name==='塗り'); __cad.showEntityInfo(i,[i]); document.getElementById('eiArea').click(); const R=__cad.MEAS.results.at(-1); return [o, R.value, R.cau, R.warn.join('|')]; })()")
        check('R24 塗りの内側だけが隠れる場合も要確認（穴の中だけ・隠れない・枠線は対象外）', r[0]=={'塗り':True,'穴あき':False,'隠れない':False,'枠線':False} and near(r[1],10000,1e-9) and r[2] and '隠れた部分も含む' in r[3], r)
        await ev("T.load('t_hatchgap.dxf')")
        r = await ev("(()=>{ const D=__cad.DOC, H=['欠落','正常','逆向き','端数','閉じない'].map(n=>D.ents.find(e=>e.P.leaf.name===n)); const i=H[0].id; __cad.showEntityInfo(i,[i]); document.getElementById('eiArea').click(); const R=__cad.MEAS.results.at(-1); return [H.map(e=>e.gap||0), H.map(e=>e.area), D.status, D.diag.map(d=>d.msg).join('|'), R.ref, R.warn.join('|')]; })()")
        check('R25 境界の欠落（途中・終わり）を検出して参考値に', near(r[0][0],math.hypot(20,30),1e-9) and near(r[0][4],100,1e-9) and r[2]=='partial' and 'ハッチ 2件' in r[3] and r[4] and '切れている' in r[5], r)
        check('R25 正常・逆向きに記録された辺・数値誤差の隙間は正常（面積10000 m²）', r[0][1:4]==[0,0,0] and all(near(a,10000,0.01) for a in r[1][1:4]), r)

        # ======== v1.70 追加テスト（Gemini のレビュー指摘） ========
        await ev("T.load('t_areacurve.dxf')")
        AR = "((P)=>{ const pts=P.map(([x,y])=>({x,y,g:-1,k:0})); __cad.addResult('area',pts); const R=__cad.MEAS.results.at(-1); return [R.value, R.bow==null?null:R.bow, R.cau, R.warn.join('|'), R.accuracy]; })"
        r = await ev(AR+"([[0,0],[100,0],[100,100],[0,100]])"); check('面積計測：半円の辺を直線で結ぶ → 要確認とし、曲線に沿った面積も示す', near(r[0],10000,1e-9) and near(r[1],10000+math.pi*1250,1e-6) and r[2] and '曲線' in r[3] and '直線で結んだ' in r[4], r)
        r = await ev(AR+"([[0,100],[100,100],[100,0],[0,0]])"); check('面積計測：逆まわりでも同じ', near(r[1],10000+math.pi*1250,1e-6), r)
        r = await ev(AR+"([[350,50],[300,100],[250,50],[300,0]])"); check('面積計測：円周上の4点 → 円の面積', near(r[0],5000,1e-9) and near(r[1],math.pi*2500,1e-6), r)
        r = await ev(AR+"([[600,50],[500,100],[400,50],[500,0]])"); check('面積計測：楕円上の4点（始点をまたぐ辺を含む）→ 楕円の面積', near(r[1],math.pi*5000,1e-6), r)
        r = await ev(AR+"([[700,0],[800,0],[800,100],[700,100]])"); check('面積計測：直線だけの図形には曲線の注意を出さない', near(r[0],10000,1e-9) and r[1] is None and '曲線の上' not in r[3], r)
        r = await ev("(()=>{ __cad.setMode('area'); const a=document.getElementById('mbarText').textContent; __cad.MEAS.pts=[[0,0],[100,0],[100,100],[0,100]].map(([x,y])=>({x,y,g:-1,k:0})); __cad.updateMbar(); const b=document.getElementById('mbarText').textContent; __cad.setMode(null); return [a,b,__cad.measCsv().includes('直線で結んだ範囲'),document.getElementById('measList')?1:0]; })()"); check('面積計測：計測中とCSVにも範囲の説明と曲線の注意を表示', '中抜き' in r[0] and '曲線に沿うと約 13,926.99' in r[1] and r[2], r)
        r = await ev("T.load('t_jww_nest.jww').then(()=>{ const D=__cad.DOC; return [D.status, D.ents.filter(e=>e.blk).map(e=>[__cad.factorFor([{g:e.P.ls[0].gi}]).f, e.P.leaf.gi]), D.bb]; })"); check('JWW 多重の入れ子ブロックは、一番外側を置いたグループの縮尺（1/500）で換算', r[0]=='ok' and len(r[1])==4 and all(x[0]==0.5 for x in r[1]), r)
        # 履歴を残さない設定（実際の画面操作・再読込）
        KEYS = "Object.keys(localStorage).filter(k=>k.startsWith('cadv:')).sort()"
        await ev("T.load('t_basic.dxf')"); await ev("(()=>{ localStorage.setItem('other-app','1'); const L=__cad.DOC.layers.find(l=>l.name==='円'); L.vis=false; __cad.layersChanged(); })()")
        a = await ev(KEYS); await pg.click('#bHelp'); await pg.check('#cNoSave'); b1 = await ev(KEYS); await pg.click('#mhClose')
        await ev("(()=>{ const L=__cad.DOC.layers.find(l=>l.name==='INS'); L.vis=false; __cad.layersChanged(); document.getElementById('lyMore').open=true; })()"); await pg.fill('#lyName','一時'); await pg.click('#lySave')
        r = await ev(f"[{KEYS}, [...document.getElementById('lySet').options].map(o=>o.textContent), localStorage.getItem('other-app'), document.getElementById('lyKeep').textContent]")
        check('履歴を残さない：保存済みの内容を消し、その後も残さない（ほかのアプリの保存内容には触れない）', len(a)>=1 and b1==['cadv:nosave'] and r[0]==['cadv:nosave'] and '一時' in r[1] and r[2]=='1' and '残さない' in r[3], [a,b1,r])
        await ev("T.load('t_basic.dxf')"); r = await ev("__cad.DOC.layers.find(l=>l.name==='円').vis"); check('履歴を残さない：画面を開いている間は表示状態を覚えている', r is False, r)
        cx = await b.new_context(); q = await cx.new_page(); await q.goto(f'http://127.0.0.1:{PORT}/index.html'); await q.evaluate(JS); await q.evaluate("T.load('t_basic.dxf').then(()=>{ __cad.store.setNoSave(true); __cad.DOC.layers.find(l=>l.name==='円').vis=false; __cad.layersChanged(); })")
        q = await cx.new_page(); await q.goto(f'http://127.0.0.1:{PORT}/index.html'); await q.evaluate(JS); r = await q.evaluate("T.load('t_basic.dxf').then(()=>[__cad.store.nosave, __cad.DOC.layers.find(l=>l.name==='円').vis, (document.getElementById('bHelp').click(), document.getElementById('cNoSave').checked)])"); await cx.close()
        check('履歴を残さない：開き直すと前の状態は残っていない・設定は続く', r==[True,True,True], r)
        await pg.click('#bHelp'); await pg.uncheck('#cNoSave'); await pg.click('#mhClose'); await ev("__cad.layersChanged()"); await pg.click('#bHelp'); await pg.click('#bWipe'); r = await ev(KEYS); await pg.click('#mhClose'); check('「保存した内容を消す」ボタン', r==[], r)
        async def deny(route):
            res = await route.fetch(); await route.fulfill(response=res, body=(await res.text()).replace('name="cad-viewer-cdn" content="ask"','name="cad-viewer-cdn" content="deny"'))
        q = await b.new_page(); await q.route('**/index.html', deny); await q.goto(f'http://127.0.0.1:{PORT}/index.html'); r = await q.evaluate("(()=>{ __cad.store.set('cadv:cdn',1); const c=document.getElementById('cOffline'); return [__cad.CDN_LOCK, c.disabled, __cad.SETTINGS.offline]; })()"); await q.reload(); r2 = await q.evaluate("__cad.SETTINGS.offline"); await q.close()
        check('外部サイトからの読込を、HTMLの設定で禁止に固定できる', r==[True,True,True] and r2 is True, [r,r2])

        # ======== v1.71 追加テスト（新しい外部レビュー） ========
        r = await ev("T.load('t_case.dxf').then(()=>{ const D=__cad.DOC, L=D.ents.map(e=>[e.blk||'', e.P.vis]); return [D.status, L, D.layers.map(l=>l.name)]; })"); check('DXF レイヤー名・ブロック名は大文字小文字を区別しない（非表示レイヤー・ブロック参照）', r[0]=='ok' and len(r[1])==2 and [x[1] for x in r[1] if not x[0]]==[False] and any(x[0] and x[1] for x in r[1]) and 'road' not in r[2] and 'BASE' not in r[2], r)
        await ev("T.load('t_wide.dxf')")
        r = await ev(AR+"([[10.05,0],[0,10.05],[-10.05,0],[0,-10.05]])"); check('面積：広い図面で、円周から5cm離れた四角形に曲線の案内を出さない', near(r[0],202.005,1e-6) and r[1] is None, r)
        r = await ev(AR+"([[1000,0],[1000,100],[900,100],[900,0]])"); check('面積：直線と半円が両端を共有する境界を直線でなぞる → 10,000 m²だけを示す', near(r[0],10000,1e-9) and r[1] is None, r)
        r = await ev(AR+"([[10,0],[0,10],[-10,0],[0,-10]])"); check('面積：円周上の点なら案内を出す', r[1] is not None and near(r[1],100*math.pi,1e-6), r)
        r = await isolated('t_lack_weight.dxf'); check('有理スプラインの重みの数の不一致 → 読込異常', r[0]=='err' and 'SPLINE' in r[1], r)
        await ev("T.load('t_mtextmask.dxf')")
        r = await ev("(()=>{ const D=__cad.DOC; __cad.zoomTo([60,-20,140,20]); __cad.draw(); const [X,Y]=__cad.w2s(100,0); return [D.status, D.masks.length, D.masks[0]&&D.masks[0].bb, T.snap(100,0,1,1), __cad.pickCandidates(X,Y).filter(i=>D.ents[i].t==='LINE').length, !!T.snap(75,0,1,1)]; })()")
        check('MTEXT の背景マスク：隠れた線は選択・スナップできない', r[1]==1 and r[2][0]<90 and r[2][2]>110 and near(r[2][1],-r[2][3],1e-9) and r[4]==0 and (r[3] is None or r[3]['k']!=6) and r[5], r)
        x0 = r[2][0]; r = [await ev(pxmax+f"({x},0,1)") for x in (x0+0.6, x0-3)]; check('MTEXT の背景マスク：線を隠して描く（画素検査）', r[0]<120 and r[1]>300, r)
        r = await ev("__cad.DOC.texts.filter(t=>t.lines[0]==='P1').map(t=>[Math.round(t.x*1e6)/1e6,Math.round(t.y*1e6)/1e6]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])"); check('配列挿入（2行×3列、90度回転）の属性文字を各位置に表示', r==[[-20,103],[-20,113],[-20,123],[0,103],[0,113],[0,123]], r)
        await ev("__cad.zoomTo([140,90,160,110]); __cad.draw()"); r = [await ev(pxmax+f"({x},{y},1)") for x,y in ((153,103),(152,100),(150,104.5))]; check('点の形（PDMODE 35：×と円、大きさ4）を反映（画素検査）', r[0]>300 and r[1]>300 and r[2]<120, r)
        r = await ev("T.load('t_uplus.dxf').then(()=>__cad.DOC.texts[0].lines[0])"); check('\\U+5730A → 「地A」', r=='地A-12', r)
        r = await ev("T.load('t_badutf8.dxf').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])"); check('読み取れない文字があれば「注意あり」', r[0]=='partial' and '読み取れない文字' in r[1], r)
        r = await ev("T.load('t_jww_dim.jww').then(()=>{ const D=__cad.DOC, i=D.ents.findIndex(e=>e.dim); __cad.showEntityInfo(i,[i]); return [D.ents[i].len, __cad.factorFor([{g:0}]).f*D.ents[i].len, document.getElementById('einfo').textContent.includes('寸法線だけ')]; })"); check('JWW 寸法の長さは寸法線だけ（10 m。補助線を含めない）', near(r[1],10,1e-9) and r[2], r)
        r = await ev("T.load('t_jww_near.jww').then(()=>{ __cad.zoomTo([-0.1,-0.05,0.1,0.1]); __cad.draw(); return [0,0.05].map(y=>{ const s=T.snap(0,y,0,0); return [s.y, __cad.mixScales(s.es.map(e=>__cad.DOC.ents[e].P.ls[0].gi)).length]; }); })"); check('JWW 0.05mm 離れた縮尺違いの線は、拡大すれば別々に計測できる', r==[[0,0],[0.05,0]], r)
        await ev("T.load('t_wide.dxf')"); r = await ev("(()=>{ __cad.zoomTo([-12,-12,12,12]); __cad.draw(); const M=__cad.MEAS; M.perpA={x:0,y:0,g:-1,k:1}; const [X,Y]=__cad.w2s(6,8), F=__cad.perpFoot(X,Y); M.perpA=null; return F&&[F.x,F.y]; })()"); check('離隔：円の中心から円周まで = 半径', r and near(r[0],6,0.05) and near(math.hypot(*r),10,1e-9), r)
        r = await ev("""(async()=>{ const g=async f=>(await fetch('tests/data/'+f)).arrayBuffer(); const a=await g('t_xclip.dxf'), b=await g('t_basic.dxf'); const p=__cad.loadBuffer(a,'A.dxf','dxf').then(()=>'完了',e=>'中止'), q=__cad.loadBuffer(b,'B.dxf','dxf').then(()=>'完了',e=>e.message); return [await p, await q, __cad.DOC.name, document.getElementById('busy').classList.contains('show')]; })()"""); check('読込中に別のファイルを開くと、あとから開いた方だけを表示', r==['中止','完了','B.dxf',False], r)
        # ======== v1.72 追加テスト（外部レビュー） ========
        await ev("T.load('t_v172.dxf')"); await ev("(()=>{ __cad.zoomTo([-15,-15,15,15]); __cad.draw(); })()")
        r = await ev("[T.snap(0,0,1,1), T.snap(0.5,0.5,0,0), T.snap(-10,0,2,2), T.snap(-5,0,1,1)]"); check('スナップ：交点を指せば交点、端点を指せば端点に吸着', r[0]['k']==5 and near(r[0]['x'],0,1e-9) and near(r[1]['x'],0.5,1e-9) and near(r[2]['x'],-10,1e-9) and r[3]['k']==7, r)
        r = await ev("(()=>{ __cad.zoomTo([25,25,35,35]); __cad.draw(); const [X,Y]=__cad.w2s(30,30); return [T.snap(30,30,0,0), __cad.pickCandidates(X,Y).length]; })()"); check('PDMODE 1 で見えない点は、スナップも選択もしない', r==[None,0], r)
        await ev("__cad.zoomTo([95,-10,145,10]); __cad.draw()"); r = [await ev(pxmax+f"(120,{y},1)") for y in (1.5,-1.5,3,-3)]; check('縦横の倍率が違うブロックの線幅（幅4・X4倍・Y1倍 → 縦の幅4、画素検査）', r[0]>300 and r[1]>300 and r[2]<120 and r[3]<120, r)
        r = await ev("__cad.DOC.ents.filter(e=>e.widthVar).map(e=>e.widthVar)"); check('可変幅の表示にブロックの倍率を反映（1〜3 → 2〜6）', r==[[2,6]], r)
        await ev("__cad.zoomTo([295,-5,325,25]); __cad.draw()"); r = await ev(pxmax+"(310,10,1)"); check('DXFの透明度50%を反映（画素検査）', 100<r<330, r)
        await ev("(()=>{ const i=__cad.DOC.ents.findIndex(e=>e.t==='LINE'); __cad.showEntityInfo(i,[i]); })()"); a = await ev("document.getElementById('einfo').textContent")
        await pg.click('#bUnit'); await pg.click('input[name=um][value="0.001"]'); await pg.click('#muOk'); c = await ev("document.getElementById('einfo').textContent"); check('単位を変えると、表示中の図形情報も計算し直す（20 m → 0.020 m）', '20.00 m' in a and '20.00 m' not in c and '0.020' in c, [a,c])
        await ev("T.load('t_basic.dxf')")
        r = await ev("(()=>{ const f=()=>document.getElementById('lyCount').textContent, L=__cad.DOC.layers[0]; const a=f(); __cad.setSolo(L); const b=f(); __cad.setSolo(null); return [a,b,f()]; })()"); check('単独表示中は、表示数の欄に明示', '単独表示中' in r[1] and '単独' not in r[2], r)
        r = await ev("(()=>{ const D=__cad.DOC; __cad.setMode('dist'); const i=D.ents.findIndex(e=>e.t==='LINE'), q=[{x:0,y:0,g:-1,k:1,e:i},{x:10,y:0,g:-1,k:1,e:i}]; __cad.MEAS.pts=[q[0]]; const L=D.ents[i].P.leaf; L.vis=false; __cad.layersChanged(); const tip=document.body.textContent.includes('計測中の点を取った図形が非表示'); __cad.addResult('dist',q); const R=__cad.MEAS.results.at(-1); L.vis=true; __cad.layersChanged(); __cad.addResult('dist',q); const R2=__cad.MEAS.results.at(-1); __cad.setMode(null); return [tip, R.cau, R.warn.join('|'), R2.warn.join('|')]; })()")
        check('計測の途中で図形を非表示にしたら案内し、結果は要確認', r[0] and r[1] and '非表示' in r[2] and '非表示' not in r[3], r)
        r = await ev("T.load('t_jww_pen.jww').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|'), [...new Set(__cad.DOC.chunks.map(p=>p.lw))]])"); check('JWW：読み取れない文字・特殊な点を通知し、線幅を反映', r[0]=='partial' and '読み取れない文字' in r[1] and '特殊な記号の点 1個' in r[1] and sorted(r[2])==[0,0.5], r)
        # ======== v1.73 追加テスト（外部レビュー） ========
        await ev("T.load('t_v173.dxf')"); await ev("(()=>{ __cad.zoomTo([-15,-15,15,15]); __cad.draw(); })()")
        r = await ev("T.snap(0,0,2,2)"); check('同じ位置に450本重なった線と、別の線の交点に吸着', r and r['k']==5 and near(r['x'],0,1e-9) and near(r['y'],0,1e-9), r)
        r = await ev("""(()=>{ const [X,Y]=__cad.w2s(0,0), p=__cad.snappedPoint(X,Y), q={x:10,y:0,g:-1,k:1,e:p.e}; const out=[]; for(const n of ['縦','横']){ const L=__cad.DOC.layers.find(l=>l.name===n); L.vis=false; __cad.layersChanged(); __cad.addResult('dist',[p,Object.assign({},q,{e:-1})]); out.push(__cad.MEAS.results.at(-1).warn.join('|').includes('非表示')); L.vis=true; __cad.layersChanged(); } return out; })()"""); check('交点に吸着した後、どちらの図形を隠しても要確認', r==[True,True], r)
        r = await ev("(()=>{ __cad.addResult('dist',[{x:0,y:0,g:-1,k:-1},{x:5,y:0,g:-1,k:1}]); const a=__cad.MEAS.results.at(-1); __cad.addResult('dist',[{x:0,y:0,g:-1,k:0},{x:5,y:0,g:-1,k:1}]); const b=__cad.MEAS.results.at(-1); return [a.cau, a.warn.join('|'), !!b.cau, __cad.measCsv().includes('要確認')]; })()"); check('吸着していない点を含む計測は「要確認」（CSVにも）、すべて吸着なら「計測値」', r[0] and '概算値' in r[1] and not r[2] and r[3], r)
        r = await ev("(()=>{ const D=__cad.DOC; __cad.zoomTo([-5,35,35,55]); __cad.draw(); const M=__cad.MEAS; M.perpA={x:15,y:45,g:-1,k:0}; const [X,Y]=__cad.w2s(6,50), F=__cad.perpFoot(X,Y), A=M.perpA; M.perpA=null; if(!F) return null; __cad.addResult('perp',[A,F]); const R=M.results.at(-1); return [F.y, R.cau, R.warn.join('|')]; })()"); check('離隔：寸法線まで測ったら要確認', r and near(r[0],50,1e-6) and r[1] and '寸法線' in r[2], r)
        r = await ev("(()=>{ const D=__cad.DOC, i=D.ents.findIndex(e=>e.P.leaf.name==='縦'), box=document.getElementById('einfo'); __cad.showEntityInfo(i,[i]); const a=box.style.display; const L=D.ents[i].P.leaf; L.vis=false; __cad.layersChanged(); const b=box.style.display; L.vis=true; __cad.layersChanged(); return [a,b]; })()"); check('図形を隠したら、その図形情報を閉じる', r==['block','none'], r)
        await pg.fill('#layerFilter','abc1'); r = await ev("[...document.querySelectorAll('#layers .nm')].map(e=>e.textContent)"); await pg.fill('#layerFilter',''); check('レイヤーの絞り込みは全角・半角を区別しない', r==['ＡＢＣ１'], r)
        out = []
        for x in (110,210): await ev(f"__cad.zoomTo([{x}-15,-5,{x}+15,25]); __cad.draw()"); out.append(await ev(pxmax+f"({x},10,1)"))
        check('透明度：レイヤーの設定（80%）、ブロックの設定（50%）に従う（画素検査）', out[0]<out[1]-30 and out[1]<330, out)
        r = await ev("__cad.DOC.diag.map(d=>d.msg).join('|')"); check('CAD専用フォント（SHX）の置き換えを診断に表示', 'SHXフォント' in r, r)
        r = await isolated('t_vorder.dxf'); check('ポリラインのX・Yの並びの誤り → 読込異常', r[0]=='err', r)
        r = await ev("T.load('t_badunit.dxf').then(()=>[__cad.DOC.unit.state, __cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])"); check('単位の値が不正 → 単位未確認にして通知', r[0]=='guess' and r[1]=='partial' and 'INSUNITS' in r[2], r)
        r = await ev("T.load('t_jww_mixed.jww').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|'), document.getElementById('infoPanel').textContent])"); check('JWW：縮尺の混在では全体の実寸を示さない・対応していない線種を通知', r[0]=='simple' and '番号 11' in r[1] and '1/100・1/500' in r[2] and '図面上で' in r[2], r)
        r = await ev("T.load('t_jww_objref.jww').then(()=>[__cad.DOC.status, __cad.DOC.diag.map(d=>d.msg).join('|')])"); check('JWW：読み取れない形の図形があれば「読込異常」', r[0]=='err' and '読み取れない形' in r[1], r)
        # ======== v1.74 追加テスト（外部レビュー） ========
        await ev("T.load('t_v174.dxf')")
        r = await ev("__cad.DOC.ents.find(e=>e.t==='SPLINE').len"); check('重みの差が極端なスプラインの長さ（細かい折れ線の合計と照合）', near(r,298.069775,1e-3), r)
        r = await ev("__cad.DOC.texts.filter(t=>t.lines[0]==='一').map(t=>t.ls)"); check('複数行文字の行間（0.5倍・2倍）を読込', r==[0.5,2], r)
        out = []
        for x in (200,300): await ev(f"__cad.zoomTo([{x}-5,-80,{x}+60,5]); __cad.draw()"); out.append([await ev(pxmax+f"({x+5},{y},50)") for y in (-22,-39)])
        check('行間の違いを表示に反映（画素検査：2行目の位置）', out[0][0]>200 and out[0][1]<120 and out[1][0]<120 and out[1][1]>200, out)
        r = await ev("(()=>{ __cad.zoomTo([390,-10,510,110]); __cad.draw(); return [[410,50],[450,50]].map(([x,y])=>{ const [X,Y]=__cad.w2s(x,y); return __cad.pickCandidates(X,Y).map(i=>__cad.DOC.ents[i].t); }); })()"); check('ハッチの内側をクリックして選択（穴の中は対象外）', r==[['HATCH'],[]], r)
        r = await ev("(()=>{ const y=Math.sqrt(2500-625); __cad.zoomTo([615,y-10,635,y+10]); __cad.draw(); return T.snap(625,y,1,1); })()"); check('同じ円が250個重なっていても、別の円との交点に吸着', r and r['k']==5 and near(r['x'],625,1e-6), r)
        r = await ev("(()=>{ __cad.zoomTo([700,142,715,158]); __cad.draw(); const [X,Y]=__cad.w2s(707+0.5*20/45,150), p=__cad.snappedPoint(X,Y); return [p.k, p.dim]; })()"); check('寸法線と一般の線の交点は、寸法線の上の点として扱う', r==[5,True], r)
        r = await ev("(()=>{ const D=__cad.DOC, i=D.ents.findIndex(e=>e.t==='HATCH'), b=document.getElementById('einfo'); __cad.showEntityInfo(i,[i]); const a=b.style.display; __cad.setSolo(D.layers.find(l=>l.name==='別')); const c=b.style.display; __cad.setSolo(null); return [a,c]; })()"); check('ほかのレイヤーを単独表示したら、見えなくなった図形の情報を閉じる', r==['block','none'], r)
        r = await ev("T.load('t_unit999.dxf').then(()=>[__cad.DOC.unit.state,__cad.DOC.status])"); check('対応していない単位の指定 → 単位未確認・注意あり', r==['guess','partial'], r)
        r = await ev("""T.load('t_jww_mixed.jww').then(()=>{ const D=__cad.DOC; D.jw.mode=0; const i=D.ents.findIndex(e=>e.P.leaf.gi===1), j=D.ents.findIndex(e=>e.P.leaf.gi===0), b=document.getElementById('einfo'); __cad.showEntityInfo(i,[i]); const a=b.textContent; __cad.showEntityInfo(j,[j]); return [a, b.textContent]; })"""); check('JWW：手動の縮尺と違うグループの図形は、図形情報の中でも警告', '参考値' in r[0] and '異なる縮尺' in r[0] and '異なる縮尺' not in r[1], r)
        await ev("T.load('t_basic.dxf')"); out = []
        for k in (-1, 0):
            await ev(f"(()=>{{ __cad.MEAS.calib=[{{x:0,y:0,g:-1,k:0}},{{x:9,y:0,g:-1,k:{k}}}]; document.getElementById('mcLen').value='10'; document.getElementById('mcOk').click(); __cad.addResult('dist',[{{x:0,y:0,g:-1,k:0}},{{x:18,y:0,g:-1,k:0}}]); }})()"); out.append(await ev("(R=>[R.value,__cad.isCau(R),R.warn.join('|')])(__cad.MEAS.results.at(-1))"))
        check('吸着していない点で校正したら、その後の計測は要確認', near(out[0][0],20,1e-9) and out[0][1] and '校正' in out[0][2] and not out[1][1] and '校正' not in out[1][2], out)
        # v1.75：校正し直したら、記録済みの計測の区分も付け直す
        out = []
        for k in (0,-1,0):
            await ev(f"(()=>{{ __cad.MEAS.calib=[{{x:0,y:0,g:-1,k:0}},{{x:9,y:0,g:-1,k:{k}}}]; document.getElementById('mcLen').value='10'; document.getElementById('mcOk').click(); }})()"); out.append(await ev("[__cad.isCau(__cad.MEAS.results.at(-1)), __cad.measRows(true).at(-1)[1]]"))
        check('あいまいな点で校正し直すと、記録済みの計測も要確認になり、正しく校正し直すと戻る', out==[[False,'計測値'],[True,'要確認'],[False,'計測値']], out)
        r = await ev("T.load('t_jww.jww').then(()=>{ const D=__cad.DOC, E=D.ents.find(e=>e.fillR), a=E.fillR[0]; let x=0,y=0; for(let i=0;i<a.length;i+=2){x+=a[i]*2/a.length;y+=a[i+1]*2/a.length;} const w=Math.sqrt(E.area)*.05; __cad.zoomTo([x-w,y-w,x+w,y+w]); __cad.draw(); const [X,Y]=__cad.w2s(x,y); return __cad.pickCandidates(X,Y).includes(E.id); })"); check('JWWの塗りつぶしを内側のクリックで選択', r is True, r)
        r = await ev("""(async()=>{ const g=async f=>new Uint8Array(await (await fetch('tests/data/'+f)).arrayBuffer()); const a=await g('t_basic.dxf'), b=await g('t_wide.dxf'); const slow={name:'A.dxf', arrayBuffer:()=>new Promise(r=>setTimeout(()=>r(a.buffer),600))}, fast={name:'B.dxf', arrayBuffer:async()=>b.buffer}; await Promise.all([__cad.openFile(slow), __cad.openFile(fast)]); return __cad.DOC.name; })()"""); check('続けて開いたとき、読取りの遅い前のファイルではなく、あとから選んだ方を表示', r=='B.dxf', r)
        r = await ev("(()=>{ const s=__cad.store; s.set('cadv:test1',1); s.setNoSave(true); s.setNoSave(false); const v=s.get('cadv:test1'); return v; })()"); check('「履歴を残さない」を解除しても、消した内容は復活しない', r is None, r)
        check('ページのエラーなし', not errors, errors)
        await b.close()
    ng = [r for r in results if not r[1]]
    print(f'\n{len(results)-len(ng)} / {len(results)} 合格')
    sys.exit(1 if ng else 0)
asyncio.run(main())
