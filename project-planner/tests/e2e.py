"""画面の通し検査: python3 tests/e2e.py（要 playwright）"""
import http.server, threading, pathlib, json, tempfile, os, base64
from playwright.sync_api import sync_playwright
R=str(pathlib.Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/';n=ng=0
def ok(c,m):
    global n,ng;n+=1
    if not c: ng+=1;print('NG',m)
MPP='''<?xml version="1.0" encoding="UTF-8"?><Project xmlns="http://schemas.microsoft.com/project"><Title>MSP出力</Title><ScheduleFromStart>1</ScheduleFromStart><StartDate>2026-06-01T08:00:00</StartDate><CalendarUID>1</CalendarUID><MinutesPerDay>480</MinutesPerDay><Calendars><Calendar><UID>1</UID><Name>標準</Name><IsBaseCalendar>1</IsBaseCalendar><WeekDays><WeekDay><DayType>1</DayType><DayWorking>0</DayWorking></WeekDay><WeekDay><DayType>2</DayType><DayWorking>1</DayWorking><WorkingTimes><WorkingTime><FromTime>08:00:00</FromTime><ToTime>12:00:00</ToTime></WorkingTime><WorkingTime><FromTime>13:00:00</FromTime><ToTime>17:00:00</ToTime></WorkingTime></WorkingTimes></WeekDay></WeekDays><Exceptions><Exception><TimePeriod><FromDate>2026-06-03T00:00:00</FromDate><ToDate>2026-06-03T23:59:00</ToDate></TimePeriod><Name>創立記念日</Name><Type>1</Type><DayWorking>0</DayWorking></Exception></Exceptions></Calendar></Calendars><Tasks><Task><UID>0</UID><ID>0</ID><Name>全体</Name><OutlineLevel>0</OutlineLevel><Summary>1</Summary></Task><Task><UID>5</UID><ID>1</ID><Name>設計</Name><OutlineLevel>1</OutlineLevel><Duration>PT24H0M0S</Duration><DurationFormat>7</DurationFormat><Summary>0</Summary><PercentComplete>0</PercentComplete><ConstraintType>0</ConstraintType></Task><Task><UID>9</UID><ID>2</ID><Name>施工 &amp; 検査</Name><OutlineLevel>1</OutlineLevel><Duration>PT16H0M0S</Duration><DurationFormat>7</DurationFormat><Summary>0</Summary><PredecessorLink><PredecessorUID>5</PredecessorUID><Type>1</Type><LinkLag>4800</LinkLag><LagFormat>7</LagFormat></PredecessorLink></Task></Tasks><Resources><Resource><UID>1</UID><Name>田中</Name><Type>1</Type><MaxUnits>1.00</MaxUnits><StandardRate>5000</StandardRate></Resource></Resources><Assignments><Assignment><UID>1</UID><TaskUID>5</TaskUID><ResourceUID>1</ResourceUID><Units>1</Units><Work>PT24H0M0S</Work></Assignment></Assignments></Project>'''
def run(g,sp):
    E=g.evaluate;ov=lambda:E("[document.documentElement.scrollWidth<=innerWidth,document.body.scrollHeight<=innerHeight+1]")
    names=lambda:E("PP.P.tasks.map(t=>'  '.repeat(t.lv)+t.name)")
    ok(ov()==[True,True],'はみ出しなし');ok(E("PP.P.tasks.length")==27,'サンプル')
    # 全画面・全ダイアログが開く
    if sp: ok(g.locator('.lr').count()==27,'スマホは一覧から始まる')
    for v in ['board']+([] if sp else ['net'])+['cal','res','rep','gantt']:
        g.click(f'#nav [data-v={v}]');g.wait_for_timeout(60);ok(ov()==[True,True],v+' はみ出し')
    for m in ['projects','info','cals','export','print','baseline','progress','level','recur','insert','hist','help']+(['net'] if False else []):
        g.click('[data-a=menu]');g.click(f'[data-m={m}]');ok(g.locator('#dlg .db').count()==1,m);ok(E("(()=>{const d=document.querySelector('#dlg .db');return d.scrollWidth<=d.clientWidth+1})()"),m+' 横はみ出し');g.click('[data-close]')
    # 新規作成と入力
    g.wait_for_timeout(100);g.click('#ttl');g.click('#pn');g.fill('#nn','検査');g.fill('#ns','2026-06-01');g.click('#ng');g.wait_for_function("PP.P.name==='検査'");ok(True,'新規作成')
    g.click('[data-a=add]');g.keyboard.type('親');g.keyboard.press('Enter')
    for x in ['甲','乙','丙']: g.keyboard.type(x);g.keyboard.press('Enter')
    g.keyboard.press('Escape');ok(E("PP.P.tasks.filter(t=>t.name).map(t=>t.name)")==['親','甲','乙','丙'],'連続入力 '+str(names()))
    E("PP.commit(()=>{PP.P.tasks=PP.P.tasks.filter(t=>t.name)})")
    row=lambda k:g.locator('#glb .row').nth(k);cell=lambda k,c:row(k).locator(f'[data-c={c}]')
    # スマホでは「その他」の中のボタンを押す
    def tool(a):
        if g.locator(f'#gtb [data-a={a}]').count(): g.click(f'#gtb [data-a={a}]')
        else: g.click('#gtb [data-a=gmore]');g.click(f'#dlg [data-ma={a}]')
        g.wait_for_timeout(30)
    def pick(i,v):
        if not g.locator(i).count(): g.click('#gtb [data-a=gmore]')
        g.select_option(i,v)
        if g.locator('#ov.on').count(): g.click('[data-close]')
    def find(v):
        if not g.locator('#sq').count(): g.click('#gtb [data-a=gmore]')
        g.fill('#sq',v);g.wait_for_timeout(330)
        if g.locator('#ov.on').count(): g.click('[data-close]')
    if sp: E("(()=>{PP.U.multi=true})()")
    cell(1,'name').click()
    for k in (2,3): cell(k,'name').click(modifiers=[] if sp else ['Control'])
    E("PP.U.multi=false");tool('ind');ok(names()==['親','  甲','  乙','  丙'],'字下げ')
    tool('link');ok(E("PP.P.tasks.map(t=>t.preds.length)")==[0,0,1,1],'リンク');ok(E("PP.SC.tot.dur/480")==3,'3日')
    def ed(k,c,v):
        cell(k,c).scroll_into_view_if_needed();cell(k,c).click();g.wait_for_timeout(30)
        if not g.locator('#glb input').count(): cell(k,c).click()
        g.fill('#glb input',v);g.keyboard.press('Enter');g.wait_for_timeout(30)
    ed(1,'dur','５日');ed(2,'pred','2FS+1日');ed(3,'dur','2週');ed(1,'res','山田, 佐藤[50%]')
    ok(E("PP.P.tasks.map(t=>t.dur/480).slice(1)")==[5,1,10],'期間');ok(E("PP.P.res.map(r=>r.name)")==['山田','佐藤'],'担当の自動登録');ok(E("PP.P.tasks[2].preds[0].lag")==480,'ラグ')
    before=E("JSON.stringify(PP.P.tasks)");ed(1,'pred','4');ok(E("JSON.stringify(PP.P.tasks)")==before,'循環を拒む');ed(1,'dur','あ');ok(E("JSON.stringify(PP.P.tasks)")==before,'不正な期間を拒む')
    ed(1,'pct','50');ok(E("Math.round(PP.SC.R[0].pct*16)")==250,'達成率の集計')
    ed(1,'pct','50')
    E("PP.U.set='mine';PP.U.cols=['prio','f','s'];PP.commit(()=>{PP.P.manager='y'})");ed(2,'prio','0');ok(E('PP.P.tasks[2].prio')==0,'優先度0');E("PP.U.set='entry';PP.commit(()=>{PP.P.manager=''})")
    ed(2,'s','2026-06-15');ok(E("[PP.P.tasks[2].con,PE.iso(PP.SC.R[2].s).slice(0,10)]")==['SNET','2026-06-15'],'開始日の入力')
    a=E("JSON.stringify(PP.P.tasks)");g.click('[data-a=undo]');ok(E("PP.P.tasks[2].con")=='ASAP','元に戻す');g.click('[data-a=redo]');ok(E("JSON.stringify(PP.P.tasks)")==a,'やり直す')
    # 棒の操作
    E("PP.act.fit()");g.wait_for_timeout(50)
    if sp: E("(()=>{PP.U.sel.clear();PP.U.sel.add(PP.P.tasks[2].id);PP.U.cur=PP.P.tasks[2].id;PP.commit(()=>{PP.P.manager='x'})})()")
    else: cell(2,'name').click()
    g.evaluate("document.querySelector('#gr').scrollLeft=0");g.wait_for_timeout(60)
    def drag(h,dx,dy=0):
        b=g.locator(f'[data-h={h}]').bounding_box();x=b['x']+b['width']/2-(4 if h=='bar' else 0);y=b['y']+b['height']/2
        g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+dx/2,y+dy/2);g.mouse.move(x+dx,y+dy);g.mouse.up();g.wait_for_timeout(90)
    px=E("PP.U.px")
    if g.locator('[data-h=end]').count():
        d0=E("PP.P.tasks[2].dur");drag('end',px*2);g.screenshot(path='/tmp/drag.png') if E('PP.P.tasks[2].dur')!=d0+960 else 0;ok(E("PP.P.tasks[2].dur")==d0+960,f'端を引いて延長 {E("PP.P.tasks[2].dur")}')
        if not sp: drag('bar',px*1);ok(E("PE.iso(PP.SC.R[2].s).slice(0,10)")=='2026-06-16','棒を引いて移動 '+E("PE.iso(PP.SC.R[2].s)"))
    cell(1,'name').click();g.wait_for_timeout(40)
    E("PP.commit(()=>{PP.P.tasks[3].preds=[]})");rh=E("document.querySelector('#glb .row').offsetHeight");drag('link',5,rh*2);ok(E("PP.P.tasks[3].preds.length")==1,'引いてつなぐ')
    E('PP.act.cols()');g.fill('#fn','差額');g.select_option('#ft','calc');g.fill('#ff','[総費用]*2+[期間]');g.click('#fa');g.wait_for_timeout(60);ok(g.locator('#dlg').inner_text().count('= [総費用]')==1,'計算式の列');g.click('[data-close]');ok(E("PP.table()[2].slice(-1)[0]")==5,'計算式の値');E("PP.U.set='entry';PP.commit(()=>{PP.P.fields=[]})")
    # 編集中に別のボタンや行を押しても取りこぼさない
    ed(1,'name','甲');cell(1,'name').click()
    if not g.locator('#glb input').count(): cell(1,'name').click()
    g.fill('#glb input','甲2');cell(3,'name').click();g.wait_for_timeout(120);ok(E("[PP.P.tasks[1].name,PP.U.cur===PP.P.tasks[3].id]")==['甲2',True],'編集中に別の行を押す')
    cell(3,'name').click();g.fill('#glb input','丙2');g.click('#gtb [data-a=info]');g.wait_for_timeout(120);ok(E("PP.P.tasks[3].name")=='丙2' and g.locator('#ov.on').count()==1,'編集中に詳細を押す')
    g.fill('#t_name','丙');g.click('#t_dur');g.wait_for_timeout(150);ok(E("[PP.P.tasks[3].name,document.activeElement.id]")==['丙','t_dur'],'次の欄に移っても焦点を保つ')
    g.fill('#t_dur','8日');g.click('[data-tab=adv]');g.wait_for_timeout(120);ok(E("PP.P.tasks[3].dur")==3840 and g.locator('#t_con').count()==1,'入力してすぐタブを押す');g.click('[data-close]');ed(1,'name','甲');cell(1,'name').click()
    if sp: g.click('[data-k=tab]')
    g.evaluate("document.querySelector('#gl').scrollLeft=200");g.wait_for_timeout(60);ok(cell(1,'name').bounding_box()['x']>=0,'名前の列が固定')
    g.evaluate("document.querySelector('#gl').scrollLeft=0")
    if sp: g.click('[data-k=both]')
    # 詳細
    g.click('#gtb [data-a=info]')
    for t in ['base','pred','res','act','adv','note']: g.click(f'[data-tab={t}]');ok(g.locator('#dlg .db').inner_text()!='',t)
    g.fill('#t_note','めも <b>x</b>');g.click('[data-tab=adv]');g.wait_for_timeout(120);ok(E("PP.P.tasks[1].note")=='めも <b>x</b>','メモ');g.fill('#sp1','2日');g.fill('#sp2','1日');g.click('#spa');ok(E("PP.P.tasks[1].splits.length")==1,'分割');g.select_option('#t_con','FNLT');g.wait_for_timeout(30);ok(E("PP.P.tasks[1].cd!=null"),'制約');g.click('[data-tab=pred]');g.click('[data-close]')
    print('   ',names()) if names()!=['親','  甲','  乙','  丙'] else 0
    # 上下移動・コピー・削除
    cell(3,'name').click();tool('up');ok(names()==['親','  甲','  丙','  乙'],'上へ');tool('down');ok(names()==['親','  甲','  乙','  丙'],'下へ')
    if not sp:
        g.keyboard.press('Control+c');g.keyboard.press('Control+a');g.keyboard.press('Escape');cell(3,'name').click()
        E("(()=>{const d=new DataTransfer();d.setData('text/plain','外壁\\t3日\\n内装\\t1週');document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))})()");ok(E("PP.P.tasks.slice(-2).map(t=>[t.name,t.dur/480])")==[['外壁',3],['内装',5]],'Excelから貼り付け');g.keyboard.press('Delete');ok(len(names())==4,'削除')
    # 基準計画・進捗・平準化・絞り込み
    g.click('[data-a=menu]');g.click('[data-m=baseline]');g.click('[data-bs="0"]');g.click('[data-close]');ok(E("PP.P.tasks.every(t=>t.bl&&t.bl[0])"),'基準計画')
    for k in ['track','vari','cost','slack','evm','mine','entry']: pick('#sset',k);ok(g.locator('#glh .c').count()>4,k)
    for k in ['open','late','crit','warn','all']: pick('#sfil',k)
    for k in ['res','state','prio','crit','start','finish','none']: pick('#sgrp',k)
    cell(1,'name').click();find('乙');ok(E('PP.U.sel.size')==0,'隠れたタスクは選択から外れる');ok(E("document.querySelectorAll('#glb .row').length")==2,'検索');find('')
    # 保存の復元
    s=E("JSON.stringify(PP.P.tasks)");E('PP.leave()');g.reload();g.wait_for_function('window.PP&&PP.P');g.wait_for_timeout(200);ok(E("JSON.stringify(PP.P.tasks)")==s,'再読み込みで復元')
    # 書き出し→読み込み
    E("PP.act.projects()");g.locator('[data-po]').last.click();g.wait_for_function('PP.P.tasks.length===27');E("PP.commit(()=>{PP.P.tasks[2].note='a&b'})")
    key="(()=>{const s=PP.SC;return PP.P.tasks.map((t,i)=>[t.name,t.lv,PE.iso(s.R[i].s),PE.iso(s.R[i].f),Math.round(s.R[i].pct),Math.round(s.R[i].cost),t.preds.map(l=>[s.idx.get(l.id),l.t,l.lag,!!l.el]),t.asg.length,s.R[i].crit])})()"
    E("PP.commit(()=>{PP.P.tasks[18].splits=[[960,480]];PP.P.tasks[10].ac=777777;PE.level(PP.P)})");k0=E(key);x=E("PE.toXML(PP.P)")
    E("async s=>{await PP.readFile(new File([s],'a.xml'))}",x);k1=E(key)
    for p,q in zip(k0,k1): ok(p==q,f'XML往復 {p} {q}')
    ok(len(k0)==len(k1),'XML件数');ok(E("PP.P.tasks.every(t=>t.bl&&t.bl[0])"),'XMLの基準計画');ok(E("PP.P.tasks[2].note")=='a&b','XMLのメモ')
    g.wait_for_timeout(50);g.evaluate("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()");cost=E('Math.round(PP.SC.tot.cost)')
    x=E("""async()=>{const b=XL.write([{name:'タスク',rows:PP.table()},{name:'資源',rows:PP.resTable()},{name:'割当',rows:PP.asgTable()}]);const u=new Uint8Array(await b.arrayBuffer());let s='';for(const c of u)s+=String.fromCharCode(c);await PP.readFile(new File([b],'t.xlsx'));return btoa(s)}""");open('/tmp/pp.xlsx','wb').write(__import__('base64').b64decode(x));ok(E("PP.P.tasks.map(t=>[t.name,t.lv,t.preds.length])")==[[q[0],q[1],len(q[6])] for q in k0],'Excel往復');ok(abs(E('PP.SC.tot.cost')-cost)<cost*.02,f'Excelで費用も残る {E("PP.SC.tot.cost")} {cost}')
    c=E("PP.toCSV()");E("async s=>{await PP.readFile(new File([s],'b.csv'))}",c);ok('単価' in g.locator('#dlg').inner_text(),'CSVで失うものを知らせる');k2=E("PP.P.tasks.map(t=>[t.name,t.lv,t.preds.length])");ok(k2==[[q[0],q[1],len(q[6])] for q in k0],'CSV往復')
    E("async s=>{await PP.readFile(new File([s],'m.xml'))}",MPP);ok(E("[PP.P.name,PP.P.tasks.map(t=>t.name),PE.iso(PP.SC.R[0].f),PE.iso(PP.SC.R[1].s),PE.iso(PP.SC.R[1].f),PP.SC.R[0].cost]")==['MSP出力',['設計','施工 & 検査'],'2026-06-04T17:00:00','2026-06-08T08:00:00','2026-06-09T17:00:00',120000],'MSPの形のXML')
    E("async()=>{await PP.readFile(new File(['x'],'m.mpp'))}");g.wait_for_selector('#dlg h2:has-text("読み込めませんでした"), #dlg:has-text("読み込めませんでした")');ok('.mpp ファイルではない' in g.locator('#dlg').inner_text(),'壊れたmppを知らせる');g.click('[data-close]')
    md=os.environ.get('MPP_DIR')  # 本物の .mpp（MPXJ の junit/data の場所を渡したときだけ）
    if md:
        b64=base64.b64encode(open(md+'/generated/task-links/task-links-project2019-mpp14.mpp','rb').read()).decode();E("async b=>{await PP.readFile(new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],'links.mpp'))}",b64)
        ok(E("PP.P.tasks.length")>5 and E("PP.P.tasks.some(t=>t.preds.length)"),'本物の.mppを開ける');E("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()")
    E("async()=>{await PP.readFile(new File(['<a/>'],'m.xml'))}");ok('読み込めませんでした' in g.locator('#dlg').inner_text(),'別のXML');g.click('[data-close]')
    # ひな形・繰り返し・差し込み・空
    E("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()")
    for t in ['app','event','blank']:
        g.click('#ttl');g.click('#pn');g.select_option('#nt',t);g.click('#ng');g.wait_for_function({'app':"PP.P.tasks.length===15",'event':"PP.P.tasks.length===13",'blank':"PP.P.tasks.length===0"}[t])
        for v in ['board','cal','res','rep']+(['list'] if sp else ['net'])+['gantt']: g.click(f'#nav [data-v={v}]')
    g.click('[data-a=menu]');g.click('[data-m=recur]');g.click('#q_g');ok(E("PP.P.tasks.length")==11,'繰り返し');g.click('[data-a=menu]');g.click('[data-m=insert]');g.locator('[data-in]').first.click();g.wait_for_timeout(250);ok(E("PP.P.tasks.length")>12,'差し込み')
    # 1000件
    E("(()=>{const p=PE.newProject('大',PE.parseDay('2026-01-05'));const l=[];for(let i=0;i<1000;i++)l.push(i%10?'  T'+i+'|3d|'+(i%10>1?i:''):'G'+i);PE.fromLines(p,l.join('\\n'));PP.openP(p)})()")
    ms=E("(()=>{const a=performance.now();PP.commit(()=>{PP.P.tasks[5].dur+=480});return performance.now()-a})()");print('  1000件の編集',round(ms),'ms');ok(ms<400,'速さ');E("document.querySelector('#gs').scrollTop=20000");g.wait_for_timeout(120);ok(E("document.querySelectorAll('#glb .row').length")<90 and g.locator('#glb .row[data-id=\"600\"]').count()==1 or E("document.querySelectorAll('#glb .row').length")<90,'仮想表示')
def fails(b,o,sp):
    # 保存の失敗・別タブとの衝突・履歴・ごみ箱・オフライン
    c=b.new_context(**o,locale='ja-JP',timezone_id='Asia/Tokyo');g=c.new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(e.stack[:500]));rdy=lambda q:(q.wait_for_function('window.PP&&PP.P&&PP.SV.st==="ok"'),q.wait_for_timeout(150));g.goto(URL);rdy(g);E=g.evaluate
    E("(()=>{window._p=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){throw new DOMException('x','QuotaExceededError')}})()");E("PP.commit(()=>{PP.P.tasks[1].name='失敗中の変更'})");g.wait_for_timeout(150);ok(g.locator('#ban.on').count()==1 and '容量' in g.locator('#ban').inner_text(),'保存失敗の警告');g.keyboard.press('Control+s');g.wait_for_timeout(120);ok('保存しました' not in g.locator('#toast').inner_text(),'失敗を成功と言わない');E("PP.commit(()=>{PP.P.tasks[1].name='失敗中の変更2'})");g.wait_for_timeout(100);ok(g.locator('#ban.on').count()==1,'警告は出続ける')
    E("(()=>{IDBObjectStore.prototype.put=window._p})()");g.click('[data-a=retry]');g.wait_for_timeout(200);ok(g.locator('#ban.on').count()==0 and g.locator('#sv.ok').count()==1,'復旧すると消える')
    h=c.new_page();h.goto(URL);rdy(h);ok(h.evaluate("PP.P.tasks[1].name")=='失敗中の変更2','別タブで続きが開く')
    E("PP.commit(()=>{PP.P.tasks[1].name='タブA'})");g.wait_for_timeout(300);ok(h.evaluate("PP.P.tasks[1].name")=='タブA','変更のない別タブは自動で最新になる')
    h.evaluate("PP.SV.run=true;PP.commit(()=>{PP.P.tasks[2].name='タブB'})");E("PP.commit(()=>{PP.P.tasks[1].name='タブA2'})");g.wait_for_timeout(200);h.evaluate("PP.SV.run=false;PP.flush()");h.wait_for_timeout(200);ok('別の画面でも変更' in h.locator('#dlg').inner_text(),'衝突を見つける');ok(h.locator('#cf0').count()==1,'合わせる選択肢');h.click('#cf1');h.wait_for_timeout(300);ok(h.evaluate("[PP.P.tasks[1].name,PP.P.tasks[2].name]")==['タブA2','現地調査'],'別の画面の内容を開く')
    h.evaluate("PP.SV.run=true;PP.commit(()=>{PP.P.tasks[5].name='タブB3'})");E("PP.commit(()=>{PP.P.tasks[6].name='タブA3'})");g.wait_for_timeout(200);h.evaluate("PP.SV.run=false;PP.flush()");h.wait_for_timeout(200);h.click('#cf0');h.wait_for_timeout(300);ok(h.evaluate("[PP.P.tasks[5].name,PP.P.tasks[6].name,PP.SV.st]")==['タブB3','タブA3','ok'],'両方の変更を合わせる')
    # 確認の画面を開いている間に、相手がもう一度保存しても消えない
    for how in ['#cf0','#cf2']:
        h.evaluate("PP.SV.run=true;PP.commit(()=>{PP.P.tasks[1].note='B1'+Date.now()})");E("PP.commit(()=>{PP.P.tasks[0].note='A1'+Date.now()})");g.wait_for_timeout(200);h.evaluate("PP.SV.run=false;PP.flush()");h.wait_for_selector(how);E("PP.commit(()=>{PP.P.tasks[2].note='A2'+Date.now()})");g.wait_for_timeout(250);want=E("[PP.P.tasks[0].note,PP.P.tasks[2].note]");b1=h.evaluate("PP.P.tasks[1].note");h.click(how);h.wait_for_timeout(300)
        ok(h.locator('#cf0').count()==1 and h.evaluate("PP.SV.st")=='conf',how+' 相手がまた保存していたら、もう一度確かめる');h.click('#cf0');h.wait_for_timeout(350);got=h.evaluate("[PP.P.tasks[0].note,PP.P.tasks[2].note,PP.P.tasks[1].note]");ok(got[1]==want[1] and got[2]==b1 and h.evaluate("PP.SV.st")=='ok',f'{how} あとからの変更も残る {got} {want}')
        if how=='#cf0': ok(got[0]==want[0],'1つ目の変更も残る')
        g.wait_for_timeout(300)
    # ファイルへの控えは、案件を移る前に書き終える
    id0=E('PP.P.id')
    r_=E("""async()=>{const w=[];PP.SV.fh={queryPermission:async()=>'granted',createWritable:async()=>({write:async x=>{await new Promise(r=>setTimeout(r,150));w.push(JSON.parse(x).data)},close:async()=>{}})};const id=PP.P.id;PP.commit(()=>{PP.P.tasks[3].note='控え'});await PP.leave();const q=PE.newProject('別の案件',PP.P.start);PP.openP(q);await new Promise(r=>setTimeout(r,300));return [w.length,w.at(-1)&&w.at(-1).id===id,w.at(-1)&&w.at(-1).tasks[3].note]}""");ok(r_==[1,True,'控え'],f'移る前にファイルへの控えを書き終える {r_}')
    E("PP.flush()");g.wait_for_timeout(200);E("PP.act.projects()");g.click(f'[data-po="{id0}"]');g.wait_for_timeout(300);E("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()")
    n=h.evaluate("(async()=>(await ST.all()).map(x=>[x.name,(JSON.parse(x.data).tasks[2]||{}).name]))()");ok(any('控え' in a and b=='タブB' for a,b in n),'こちらの変更も別に残る');h.close()
    # 一覧を開いたままのごみ箱・複製で、別の画面の最新の変更を消さない
    idA=E("PP.P.id");k9=c.new_page();k9.goto(URL);rdy(k9);k9.evaluate("(()=>{const q=PE.fromLines(PE.newProject('別件',PP.P.start),'x|1d|',[]);PP.openP(q)})()");k9.wait_for_timeout(300);k9.evaluate("PP.act.projects()");k9.wait_for_selector(f'[data-pd="{idA}"]')
    E("PP.commit(()=>{PP.P.tasks[2].note='最新'})");g.wait_for_timeout(300);k9.click(f'[data-pd="{idA}"]');k9.click('#asky');k9.wait_for_selector(f'[data-pr="{idA}"]');k9.click(f'[data-pr="{idA}"]');k9.wait_for_timeout(300);ok(k9.evaluate(f"(async()=>JSON.parse((await ST.get('{idA}')).data).tasks[2].note)()")=='最新','ごみ箱から戻しても最新')
    k9.click(f'[data-po="{idA}"]');k9.wait_for_function(f"PP.P.id==='{idA}'");k9.wait_for_timeout(200);k9.evaluate("PP.act.projects()");k9.wait_for_selector(f'[data-pc="{idA}"]');E("PP.SV.dirty=false");g.reload();rdy(g);ok(E("PP.P.id")==idA,'同じ案件');E("PP.commit(()=>{PP.P.tasks[0].note='タブAの1行目'})");g.wait_for_timeout(300);k9.click(f'[data-pc="{idA}"]');k9.wait_for_timeout(400);k9.click('[data-close]');k9.evaluate("PP.commit(()=>{PP.P.tasks[1].note='タブBの2行目'})");k9.wait_for_timeout(300);ok(k9.locator('#cf0').count()==1,'複製しても衝突を見つける')
    if k9.locator('#cf0').count(): k9.click('#cf0');k9.wait_for_timeout(300);ok(k9.evaluate("[PP.P.tasks[0].note,PP.P.tasks[1].note]")==['タブAの1行目','タブBの2行目'],'両方残る')
    k9.evaluate("(async()=>{for(const x of await ST.all())if(x.name==='別件'||/（複製）/.test(x.name))await ST.del(x.id)})()");k9.close();g.reload();rdy(g)
    # ファイルへの控えが止まっていたら、いつも見える所で知らせる
    E("PP.SV.fh={queryPermission:async()=>'prompt'};PP.commit(()=>{PP.P.tasks[2].note='停止中'});PP.leave()");g.wait_for_timeout(500);ok('控え' in g.locator('#sv').inner_text() and '停止' in g.locator('#sv').inner_text(),'控えの停止を表示 '+g.locator('#sv').inner_text());E("PP.SV.fh=null;PP.SV.fhOff=false")
    # 終わった分の実績が変わる編集は、どの経路でも先に聞く
    if not sp:
        g.click('[data-v=gantt]');b4=E("JSON.stringify(PP.P.tasks[1])");cell=g.locator(f'#glb [data-id="{E("PP.P.tasks[1].id")}"] [data-c=res]').first;cell.dblclick();g.keyboard.press('Control+a');g.keyboard.type('計画担当, 設計担当');g.keyboard.press('Enter');g.wait_for_selector('#ask.on');m_=g.locator('#askd').inner_text();ok('80時間 → 160時間' in m_ and '¥' in m_,'表の直接入力でも聞く '+m_);g.click('#askn');g.wait_for_timeout(100);ok(E("JSON.stringify(PP.P.tasks[1])")==b4,'やめれば元のまま')
    else:
        b4=E("JSON.stringify(PP.P.tasks[1])");E("PP.commit(()=>PE.assign(PP.P,PP.P.tasks[1],PP.P.res.find(r=>r.name==='設計担当').id,1,true))");g.wait_for_selector('#ask.on');g.click('#askn');g.wait_for_timeout(100);ok(E("JSON.stringify(PP.P.tasks[1])")==b4,'やめれば元のまま')
    # Excel：書き出したままなら休み・勤務時間・実績まで同じ。直したら、直した項目だけが変わる
    r_=E("""async()=>{const p=PE.fromLines(PE.newProject('休み',PE.parseDay('2026-06-01')),'作業|2d||甲\\n設計|10d|1|乙\\n確認|3d|2|甲',[{name:'甲',rate:1000},{name:'乙',rate:1000}]);p.res[0].vac=[{f:PE.parseDay('2026-06-02'),t:PE.parseDay('2026-06-02')}];p.res[0].rates=[{f:PE.parseDay('2026-06-03'),rate:2000}];p.cals.push({id:'c7',name:'7時間',week:[0,1,1,1,1,1,0],shifts:[[540,720],[780,1020]],ex:[]});p.res[1].cal='c7';PE.setPct(p.tasks[0],PE.schedule(p).R[0],100);p.tasks[0].hw=1200;p.tasks[1].asg[0].ct=2;PP.openP(p);await PP.leave();const K=()=>JSON.stringify([PP.SC.tot.cost,PP.SC.tot.work,PP.P.tasks.map((t,i)=>[t.name,PE.iso(PP.SC.R[i].f),PP.SC.R[i].aw]),PP.P.res.map(r=>[r.name,r.vac,r.cal])]);const a=K(),sh=[{name:'タスク',rows:PP.table()},{name:'資源',rows:PP.resTable()},{name:'割当',rows:PP.asgTable()},...PP.exTables()];const b=await PP.xlsxBlob(sh);await PP.readFile(new File([b],'e.xlsx'));const x=K();const S=await XL.read(await b.arrayBuffer(),[]);const T=S['タスク'];T[2][2]='設計（改）';T[3][3]='5日';T.push(['4','','追加','1日','','','3']);const b2=XL.write(Object.keys(S).map(n=>({name:n,rows:S[n]})));await PP.readFile(new File([b2],'f.xlsx'));return [a,x,JSON.stringify([PP.P.tasks.map(t=>[t.name,t.dur,t.asg.length]),PP.P.res[0].vac.length,PP.P.res[1].cal,PP.P.tasks[0].hw,PP.P.tasks[1].asg[0].ct,PP.P.tasks[3].preds.length&&PP.P.tasks[3].preds[0].id===PP.P.tasks[2].id])]}""")
    ok(r_[0]==r_[1],f'書き出したままのExcel {r_[:2]}');ok(json.loads(r_[2])==[[['作業',960,1],['設計（改）',4800,1],['確認',2400,1],['追加',480,0]],1,'c7',1200,2,True],f'直した項目だけが変わる {r_[2]}');E("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()")
    # 時間切れで調べていない作業を「影響なし」と言わない
    E("""()=>{const p=PE.fromLines(PE.newProject('時間切れ',PE.parseDay('2026-06-01')),Array.from({length:45},(_,i)=>'工事'+(i+1)+'|'+(45+i%3)+'d|').join('\\n'),[]);p.status=PE.parseDay('2026-06-05');PE.setBaseline(p,PE.schedule(p),0,p.start);PP.openP(p);const o=performance.now.bind(performance);let k=0;performance.now=()=>o()+(k++)*400;}""");g.click('[data-v=rep]');tx=g.locator('.rg').inner_text();ok('まだ計算していません' in tx,'未計算を知らせる');g.click('[data-a=full]');g.wait_for_timeout(300);ok('まだ計算していません' not in g.locator('.rg').inner_text(),'残りを計算');E("delete performance.now")
    ov=E("[...document.querySelectorAll('.kp b')].filter(b=>b.scrollWidth>b.parentNode.clientWidth+1).map(b=>b.textContent)");ok(ov==[],f'レポートの数字が枠を越えない {ov}')
    # スマホ：表と工程図を往復しても横の位置が残る
    E("PP.act.projects()");g.locator('[data-po]:has-text("サンプル")').first.click();g.wait_for_function('PP.P.tasks.length===27');g.wait_for_timeout(100);g.click('[data-v=gantt]')
    if sp:
        g.click('#gtb [data-k=tab]');E("document.getElementById('gl').scrollLeft=200");g.wait_for_timeout(60);w_=E("document.getElementById('gl').scrollLeft");g.click('#gtb [data-k=chart]');g.click('#gtb [data-k=tab]');ok(abs(E("document.getElementById('gl').scrollLeft")-w_)<2 and w_>50,f'表の横の位置 {w_}');g.click('#gtb [data-k=both]')
    # 終わった作業の期間を変えるときも聞く。実績終了日を空にしない。写すのは計画だけ
    E("PP.U.sel=new Set([PP.P.tasks[1].id]);PP.U.cur=PP.P.tasks[1].id;PP.act.info()");b5=E("JSON.stringify(PP.P.tasks[1])");g.click('[data-qd="1"]');g.wait_for_selector('#ask.on');ok('80時間 → 88時間' in g.locator('#askd').inner_text(),'期間の＋1日でも聞く '+g.locator('#askd').inner_text());g.click('#askn');g.wait_for_timeout(80);ok(E("JSON.stringify(PP.P.tasks[1])")==b5,'やめれば元のまま');g.click('[data-qd="1"]');g.wait_for_selector('#ask.on');g.click('#asky');g.wait_for_timeout(120);ok(E("PP.P.tasks[1].af!=null&&PP.SC.R[1].aw")==5280,'変えたら実績終了日も入る');g.click('[data-close]');g.click('[data-a=undo]');ok(E("JSON.stringify(PP.P.tasks[1])")==b5,'元に戻す')
    # 復元して直した案件を、古いごみ箱の一覧から消せない
    k9=c.new_page();k9.goto(URL);rdy(k9);k9.evaluate("(()=>{const q=PE.fromLines(PE.newProject('消さないで',PP.P.start),'x|1d|',[]);window.QQ=q.id;PP.openP(q)})()");k9.wait_for_timeout(300);qid=k9.evaluate("QQ");k9.evaluate("ST.mark(QQ,z=>{z.del=Date.now()})");E("PP.act.projects()");g.wait_for_selector(f'[data-px="{qid}"]');k9.evaluate("ST.mark(QQ,z=>{delete z.del})");g.click(f'[data-px="{qid}"]');g.click('#asky');g.wait_for_timeout(300);ok(E(f"(async()=>!!(await ST.get('{qid}')))()"),'戻した案件は消さない');E("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()")
    # 休日だけに動く遅れの原因・目標日を過ぎるときの一文
    k9.evaluate("""()=>{const p=PE.fromLines(PE.newProject('休日',PE.parseDay('2027-01-18')),'打設|1d|\\n養生|2ed|1',[]);p.cals.push({id:'sat',name:'土曜も',week:[0,1,1,1,1,1,1],shifts:[[480,720],[780,1020]],ex:[]});p.tasks[0].cal='sat';p.tasks[0].con='SNET';p.tasks[0].cd=PE.parseDay('2027-01-22')*1440+480;p.status=PE.parseDay('2027-01-22');PE.setBaseline(p,PE.schedule(p),0,p.start);PP.openP(p)}""");k9.click('[data-v=rep]');tx=k9.locator('.rg').inner_text();ok('打設' in tx.split('2週間以内')[0] and '期限を超過' not in tx,'打設が遅れの原因に出る '+tx[:300])
    k9.evaluate("""()=>{const p=PE.fromLines(PE.newProject('目標',PE.parseDay('2027-01-18')),'据付|4d|',[]);p.from='finish';p.finish=PE.parseDay('2027-01-25');p.tasks[0].con='SNET';p.tasks[0].cd=PE.parseDay('2027-01-26')*1440+480;p.status=PE.parseDay('2027-01-18');PP.openP(p)}""");k9.click('[data-v=rep]');tx=k9.locator('.lead').inner_text();ok('目標日' in tx and '予定どおり' not in tx,'目標日を過ぎるときの一文 '+tx);k9.evaluate("(async()=>{for(const x of await ST.all())if(['休日','目標','消さないで'].includes(x.name))await ST.del(x.id)})()");k9.close()
    org=E("(async()=>{await PP.leave();return JSON.stringify(PP.P)})()")
    # 切り取りは、貼り付けるまで消さず、実績・基準・つながりを持ったまま動かす
    E("""()=>{const p=PE.fromLines(PE.newProject('切り取り',PE.parseDay('2027-01-18')),'設計|2d||甲\\n事務|1d|\\n施工|3d|1|甲',[{name:'甲',rate:1000}]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;PE.setPct(p.tasks[0],PE.schedule(p).R[0],100);PP.openP(p)}""");E("PP.U.view='gantt';PP.act.pane({dataset:{k:'both'}})")
    KEY="k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,ctrlKey:k!=='Escape',bubbles:true}))";PASTE="()=>{const d=new DataTransfer();document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}";SEL="n=>{const t=PP.P.tasks.find(t=>t.name===n);PP.U.sel=new Set([t.id]);PP.U.cur=t.id}";j0=E("JSON.stringify(PP.P.tasks)")
    E(SEL,'設計');E(KEY,'x');ok(E("JSON.stringify(PP.P.tasks)")==j0 and g.locator('.row.cutr').count()==1,'切り取っただけでは消えない');E(KEY,'Escape');ok(g.locator('.row.cutr').count()==0,'Esc でやめる')
    E(SEL,'設計');E(KEY,'x');E(SEL,'事務');E(PASTE);g.wait_for_timeout(150);z=E("PP.P.tasks.map((t,i)=>[t.id,t.name,t.pct,PP.SC.R[i].aw,!!t.bl,t.preds.map(l=>l.id)])");ok(z==[[2,'事務',0,0,True,[]],[1,'設計',100,960,True,[]],[3,'施工',0,0,True,[1]]],f'移しても同じ {z}');E("PP.act.undo()");ok(E("JSON.stringify(PP.P.tasks)")==j0,'1回で元に戻る')
    # 開始＋1日は、その作業の稼働日で動かす。1%未満の端数を隠さない
    E("""()=>{const p=PE.fromLines(PE.newProject('土曜',PE.parseDay('2027-01-18')),'打設|1d|\\n長期|250d|',[]);p.cals.push({id:'sat',name:'土曜も',week:[0,1,1,1,1,1,1],shifts:[[480,720],[780,1020]],ex:[]});p.tasks[0].cal='sat';p.tasks[0].con='SNET';p.tasks[0].cd=PE.parseDay('2027-01-22')*1440+480;PP.openP(p);PP.U.sel=new Set([1]);PP.U.cur=1;PP.act.info()}""");g.click('[data-qs="1"]');g.wait_for_timeout(80);ok(E("PE.iso(PP.SC.R[0].s)")=='2027-01-23T08:00:00','金曜の次は土曜 '+E("PE.iso(PP.SC.R[0].s)"));g.click('[data-close]')
    # 遅れを生んだ作業に、完了日の遅れのうちの日数を出す。暦の前後を取り違えない
    E("""()=>{const p=PE.fromLines(PE.newProject('原因',PE.parseDay('2027-01-18')),'製造|3d|\\n検査|2d|1\\n輸送|1d|2',[]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;p.tasks[0].dur=5*480;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.rg').inner_text();ok('完了日の遅れのうち 2稼働日分' in tx and tx.count('完了日の遅れのうち なし')==2,'原因の内訳 '+tx[:500])
    E("""()=>{const p=PE.fromLines(PE.newProject('前倒し',PE.parseDay('2027-01-18')),'A|5d|\\nB|1ed|1',[]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;p.tasks[1].dur=1;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.pg').inner_text();ok('日あと' not in tx.split('Sカーブ')[0] and '暦で1日前' in tx,'暦の前倒し '+tx[:200])
    # 起動時の自動整理は、別の画面で戻した案件を消さない。読み込みの途中で別の案件へ移っても戻らない
    ok(E("""async()=>{const q=PE.fromLines(PE.newProject('整理',PP.P.start),'x|1d|',[]);const rec={id:q.id,name:q.name,data:JSON.stringify(q),n:1,s:0,f:0,pct:0,saved:1};await ST.put(rec);await ST.mark(q.id,z=>{z.del=Date.now()-31*864e5});const old=(await ST.all()).find(x=>x.id===q.id);await ST.mark(q.id,z=>{delete z.del});await ST.del(old.id,old.rev);const r=!!(await ST.get(q.id));await ST.del(q.id);return r}"""),'戻した案件は自動整理で消えない')
    r_=E("""async()=>{await PP.leave();const a=PP.P,id=a.id,g0=ST.get;let go;ST.get=x=>new Promise(r=>{go=()=>g0(x).then(r)});await ST.mark(id,z=>{});const c=new BroadcastChannel('project-planner');c.postMessage({id,rev:999});await new Promise(r=>setTimeout(r,200));const b=PE.fromLines(PE.newProject('移った先',a.start),'x|1d|',[]);ST.get=g0;PP.openP(b);await PP.leave();if(go)go();await new Promise(r=>setTimeout(r,200));c.close();return [!!go,PP.P.name]}""");ok(r_==[True,'移った先'],f'古い読み込みで戻らない {r_}')
    # ファイルの控え：書いている間に別の画面が保存したら、最新で書き直す
    r_=E("""async()=>{const p=PP.P,out=[];let n=0;const fh={queryPermission:async()=>'granted',createWritable:async()=>({write:async x=>{out.push(JSON.parse(x).data.name);if(!n++){const c=await ST.get(p.id),q=JSON.parse(c.data);q.name='新しい名前';await ST.mark(p.id,z=>{z.data=JSON.stringify(q)})}},close:async()=>{}})};PP.SV.fh=fh;PP.commit(()=>{p.tasks[0].note='x'});await PP.leave();PP.SV.fh=null;return out}""");ok(len(r_)==2 and r_[-1]=='新しい名前',f'控えは最新 {r_}')
    # 別の案件への貼り付けは、範囲の外のつながりを持ち込まない。元に戻したあとは切り取りを使わない
    E("""async()=>{await PP.leave();window._p=PE.fromLines(PE.newProject('案件P',PE.parseDay('2026-06-01')),'設計|2d||甲\\n施工|3d|1|甲',[{name:'甲',rate:1000}]);window._q=PE.fromLines(PE.newProject('案件Q',PE.parseDay('2026-06-01')),'許可|10d|\\n事務|1d|',[]);PP.openP(_p);await PP.leave()}""");E("PP.U.view='gantt';PP.act.pane({dataset:{k:'both'}})")
    for ky in ['c','x']:
        E("async()=>{PP.openP(JSON.parse(JSON.stringify(_p)));await PP.leave()}");E(SEL,'施工');E(KEY,ky);E("async()=>{await PP.leave();PP.openP(JSON.parse(JSON.stringify(_q)));await PP.leave()}");E(SEL,'事務');E(PASTE);g.wait_for_timeout(200);z=E("[PP.P.tasks.map(t=>[t.name,t.preds.length,t.asg.length]),PP.P.res.map(r=>r.name)]");ok(z==[[['許可',0,0],['事務',0,0],['施工',0,1]],['甲']],f'別の案件へ {ky} {z}')
    E("async()=>{PP.openP(JSON.parse(JSON.stringify(_p)));await PP.leave()}");E("PP.commit(()=>{PP.P.tasks.push(PE.newTask(PP.P,{name:'仮'}))})");E(SEL,'仮');E(KEY,'x');E("PP.act.undo()");E("PP.commit(()=>{PP.P.tasks.push(PE.newTask(PP.P,{name:'別の作業'}))})");E(SEL,'設計');E(PASTE);g.wait_for_timeout(200);z=E("PP.P.tasks.map(t=>t.name)");ok(z==['設計','仮','施工','別の作業'],f'元に戻したあとの貼り付けは写すだけ {z}')
    # 期限・制約に間に合わない作業を、一文の最初に出す
    for con,cd,dl,w in [('MFO','2027-01-18',None,'指定した日を守れない作業が1件'),('ASAP',None,'2027-01-19','期限に間に合わない作業が1件')]:
        E("""([con,cd,dl])=>{const p=PE.fromLines(PE.newProject('期限',PE.parseDay('2027-01-18')),'提出|4d|\\n工事|10d|',[]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;const t=p.tasks[0];if(cd){t.con=con;t.cd=PE.parseDay(cd)*1440+1020;t.as=PE.parseDay('2027-01-18')*1440+480}if(dl)t.dl=PE.parseDay(dl)*1440+1020;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""",[con,cd,dl]);g.click('[data-v=rep]');tx=g.locator('.lead').inner_text();ok(tx.startswith(w) and '全体は予定どおり' in tx,'冒頭の一文 '+tx)
    # 0%で手入力の実績がある作業の担当を外すときも、先に聞く
    E("""()=>{const p=PE.fromLines(PE.newProject('実績',PE.parseDay('2027-01-18')),'審査|2d||甲,乙',[{name:'甲',rate:1000},{name:'乙',rate:3000}]);p.tasks[0].hw=480;PP.openP(p);PP.U.sel=new Set([1]);PP.U.cur=1;PP.act.info()}""");g.click('[data-tab=res]');g.locator('[data-ad]').first.click();g.wait_for_selector('#ask.on');ok('費用 ' in g.locator('#askd').inner_text(),'0%でも聞く '+g.locator('#askd').inner_text());g.click('#askn');g.wait_for_timeout(80);ok(E("PP.P.tasks[0].asg.length")==2,'やめれば元のまま');g.click('[data-close]')
    # 控え：競合中は書かない。別の画面で設定した控えにも書く
    FH="const out=window._out=[];const fh={queryPermission:async()=>'granted',createWritable:async()=>({write:async x=>{out.push(JSON.parse(x).data.tasks[0].note||'')},close:async()=>{}})};"
    r_=E("async()=>{await PP.leave();"+FH+"PP.SV.fh=fh;const id=PP.P.id;PP.commit(()=>{PP.P.tasks[0].note='A'});await PP.leave();const n=out.length;await ST.mark(id,z=>{const q=JSON.parse(z.data);q.tasks[0].note='B';z.data=JSON.stringify(q)});PP.commit(()=>{PP.P.tasks[0].note='C'});await new Promise(r=>setTimeout(r,3200));return [out.slice(n),PP.SV.st]}");ok('C' not in r_[0] and r_[1]=='conf',f'競合中は控えに書かない {r_}')
    g.wait_for_selector('#cf1');g.click('#cf1');g.wait_for_timeout(300)
    r_=E("async()=>{"+FH+"const m0=ST.meta;ST.meta=async(k,v)=>k.startsWith('file:')&&v===undefined?fh:m0(k,v);const c=new BroadcastChannel('project-planner');c.postMessage({id:PP.P.id,file:1});await new Promise(r=>setTimeout(r,200));const on=!!PP.SV.fh;await ST.mark(PP.P.id,z=>{const q=JSON.parse(z.data);q.tasks[0].note='D';z.data=JSON.stringify(q)});c.postMessage({id:PP.P.id,rev:999});await new Promise(r=>setTimeout(r,3200));c.close();ST.meta=m0;PP.SV.fh=null;return [on,out[out.length-1]]}");ok(r_==[True,'D'],f'別の画面の設定と更新に合わせる {r_}')
    # 終わった作業の手入力の実績は、総工数の欄からは変わらない
    E("""()=>{const p=PE.fromLines(PE.newProject('手入力',PE.parseDay('2027-01-18')),'計画|10d||甲',[{name:'甲',rate:1000}]);PE.setPct(p.tasks[0],PE.schedule(p).R[0],100);p.tasks[0].hw=3000;PP.openP(p);PP.U.sel=new Set([1]);PP.U.cur=1;PP.act.info()}""");g.click('[data-tab=res]');g.fill('#t_work','4');g.press('#t_work','Tab');g.wait_for_timeout(120);ok(E("[PP.SC.R[0].aw,PP.SC.R[0].ac]")==[3000,50000],'手入力の実績は変わらない');g.click('[data-close]')
    # 途中からの参加と、独自の稼働日を、写しても保つ
    E("""()=>{const p=PE.fromLines(PE.newProject('暦',PE.parseDay('2027-01-18')),'検査|2d||甲',[{name:'甲',rate:1000}]);p.cals.push({id:'x1',name:'土曜出勤',week:[0,1,1,1,1,1,1],shifts:[[480,720],[780,1020]],ex:[]});const t=p.tasks[0];t.cal='x1';p.res[0].cal='x1';t.con='SNET';t.cd=PE.parseDay('2027-01-22')*1440+480;t.asg[0].o=480;PP.openP(p);PP.U.view='gantt';PP.act.pane({dataset:{k:'both'}})}""");E(SEL,'検査');E(KEY,'c');E(PASTE);g.wait_for_timeout(150);ok(E("[PP.SC.R[1].work,PP.SC.R[0].work]")==[480,480],'写しても参加日は同じ')
    E("async()=>{await PP.leave();PP.openP(PE.fromLines(PE.newProject('暦2',PE.parseDay('2027-01-18')),'事務|1d|',[]));await PP.leave()}");E(SEL,'事務');E(PASTE);g.wait_for_timeout(200);ok(E("[PE.iso(PP.SC.R[1].f),PP.P.cals.some(c=>c.name==='土曜出勤'),PP.SC.R[1].work]")==['2027-01-23T17:00:00',True,480],'別の案件でも同じ稼働日 '+str(E("[PE.iso(PP.SC.R[1].f),PP.P.cals.map(c=>c.name),PP.SC.R[1].work]")))
    # まとめの期限と、1日未満の遅れ
    E("""()=>{const p=PE.fromLines(PE.newProject('まとめ',PE.parseDay('2027-01-18')),'納品一式\\n  組立|2d|\\n  納入|2d|2',[]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;p.tasks[0].dl=PE.parseDay('2027-01-19')*1440+1020;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text();ok('「納品一式」。最大2稼働日' in tx and 'まとめの期限' in g.locator('.rg').inner_text(),'まとめの期限 '+tx)
    E("""()=>{const p=PE.fromLines(PE.newProject('時間',PE.parseDay('2027-01-18')),'A|1d|',[]);p.tasks[0].dur=360;PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;p.tasks[0].dur=480;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text();ok('2時間遅れます' in tx and '暦で0日' not in tx and '2時間遅れ' in g.locator('.rg').inner_text(),'2時間の遅れ '+tx)
    # 控えを止めたら、予約していた分も書かない。書かなかったときは日時を残さない
    r_=E("async()=>{await PP.leave();"+FH+"PP.SV.fh=fh;const id=PP.P.id;PP.commit(()=>{PP.P.tasks[0].note='A'});await PP.flush();const m0=ST.meta;let exp=0;ST.meta=async(k,v)=>{if(k.startsWith('file:')&&v===undefined)return null;if(k.startsWith('exp:')&&v!==undefined)exp++;return m0(k,v)};const c=new BroadcastChannel('project-planner');c.postMessage({id,file:1});await new Promise(r=>setTimeout(r,200));PP.commit(()=>{PP.P.tasks[0].note='停止後'});await new Promise(r=>setTimeout(r,3200));c.close();ST.meta=m0;return [out,exp,!!PP.SV.fh]}");ok(r_==[[],0,False],f'止めたあとは書かない {r_}')
    # 数字と読めない入力では、元の値を残す。万の単位は読む
    E("""()=>{const p=PE.fromLines(PE.newProject('数字',PE.parseDay('2027-01-18')),'計画|10d||甲',[{name:'甲',rate:1000}]);PE.setPct(p.tasks[0],PE.schedule(p).R[0],100);p.tasks[0].hw=3000;p.tasks[0].ac=300000;PP.openP(p);PP.U.sel=new Set([1]);PP.U.cur=1;PP.act.info()}""");g.click('[data-tab=act]') if g.locator('[data-tab=act]').count() else g.locator('[data-tab]',has_text='実績').first.click()
    for v,x in [('要確認',300000),('30万円',300000),('25万',250000)]:
        g.fill('#t_ac',v);g.press('#t_ac','Tab');g.wait_for_timeout(100);ok(E("PP.P.tasks[0].ac")==x,f'実績費用「{v}」 '+str(E("PP.P.tasks[0].ac")))
    for v in ['-1','要確認']:
        g.fill('#t_hw',v);g.press('#t_hw','Tab');g.wait_for_timeout(100);ok(E("PP.P.tasks[0].hw")==3000,f'実績作業「{v}」')
    g.click('[data-close]')
    # 同じ名前で設定の違う担当がいる案件へ貼り付けるときは、先に聞く
    E("async()=>{const mk=(n,r)=>{const p=PE.fromLines(PE.newProject(n,PE.parseDay('2027-01-18')),'検査|2d||甲',[{name:'甲',rate:r}]);return p};window._a=mk('同名A',1000);window._b=mk('同名B',3000);PP.openP(_a);await PP.leave();PP.U.view='gantt';PP.act.pane({dataset:{k:'both'}})}");E(SEL,'検査');E(KEY,'c');E("async()=>{await PP.leave();PP.openP(_b);await PP.leave()}");E(SEL,'検査');E(PASTE);g.wait_for_selector('#ask.on');ok('「甲」' in g.locator('#askd').inner_text(),'同じ名前の担当');g.click('#askn');g.wait_for_timeout(100);ok(E("PP.P.tasks.length")==1,'やめれば貼り付けない');E(PASTE);g.wait_for_selector('#ask.on');g.click('#asky');g.wait_for_timeout(150);ok(E("PP.P.tasks.length")==2,'貼り付ける')
    # 土曜だけの2時間の遅れ、まとめの土曜の超過、許可の前の着工
    E("""()=>{const p=PE.fromLines(PE.newProject('土曜の遅れ',PE.parseDay('2027-01-18')),'検査|1d|',[]);p.cals.push({id:'sa',name:'土曜も',week:[0,1,1,1,1,1,1],shifts:[[480,720],[780,1020]],ex:[]});const t=p.tasks[0];t.cal='sa';t.dur=120;t.con='SNET';t.cd=PE.parseDay('2027-01-23')*1440+480;PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;t.dur=240;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text();ok('2時間遅れます' in tx and '2時間遅れ' in g.locator('.rg').inner_text(),'土曜の2時間の遅れ '+tx)
    E("""()=>{const p=PE.fromLines(PE.newProject('土曜のまとめ',PE.parseDay('2027-01-18')),'一式\\n  検査|1d|\\n工事|10d|',[]);p.cals.push({id:'sa',name:'土曜も',week:[0,1,1,1,1,1,1],shifts:[[480,720],[780,1020]],ex:[]});const t=p.tasks[1];t.cal='sa';t.con='SNET';t.cd=PE.parseDay('2027-01-23')*1440+480;p.tasks[0].dl=PE.parseDay('2027-01-22')*1440+1020;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text()+g.locator('.rg').inner_text();ok('最大1稼働日' in tx and '期限を1稼働日超過' in tx and '1分' not in tx,'まとめの土曜の超過 '+tx[:200])
    E("""()=>{const p=PE.fromLines(PE.newProject('着工',PE.parseDay('2027-01-18')),'許可|3d|\\n着工|2d|1',[]);p.tasks[0].as=p.tasks[1].as=PE.parseDay('2027-01-18')*1440+480;p.tasks[0].pct=33;p.tasks[1].pct=50;p.status=PE.parseDay('2027-01-17');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text();ok(tx.startswith('先行の条件を満たす前に始めた作業が1件（「着工」）'),'許可の前の着工 '+tx)
    # 控え先を変えたら、前の予約は前のファイルに書かない。保存の失敗を「保存済み」と出さない
    r_=E("async()=>{await PP.leave();const A=[],B=[];let go;const mk=(o,q)=>({queryPermission:q,createWritable:async()=>({write:async x=>{o.push(JSON.parse(x).data.tasks[0].note||'')},close:async()=>{}})});const fa=mk(A,()=>new Promise(r=>{go=()=>r('granted')})),fb=mk(B,async()=>'granted');PP.SV.fh=fa;PP.commit(()=>{PP.P.tasks[0].note='1'});await PP.flush();await new Promise(r=>setTimeout(r,2800));const m0=ST.meta;ST.meta=async(k,v)=>k.startsWith('file:')&&v===undefined?fb:m0(k,v);const c=new BroadcastChannel('project-planner');c.postMessage({id:PP.P.id,file:1});await new Promise(r=>setTimeout(r,200));PP.commit(()=>{PP.P.tasks[0].note='2'});await PP.flush();go();await new Promise(r=>setTimeout(r,3200));c.close();ST.meta=m0;PP.SV.fh=null;return [A,B[B.length-1]]}");ok(r_==[[],'2'],f'古い控え先に書かない {r_}')
    r_=E("async()=>{await PP.leave();const p0=ST.put;ST.put=async()=>{const e=new Error('q');e.name='QuotaExceededError';throw e};PP.SV.fh={};PP.SV.fhOff=true;PP.commit(()=>{PP.P.tasks[0].note='3'});await new Promise(r=>setTimeout(r,200));const t=document.querySelector('#sv').textContent;ST.put=p0;PP.SV.fh=null;PP.SV.fhOff=false;await PP.act.retry();await new Promise(r=>setTimeout(r,200));return [t,PP.SV.st]}");ok(r_==['未保存','ok'],f'保存の失敗 {r_}')
    # 余裕に添える最遅の開始日が正しい
    E("""()=>{const p=PE.fromLines(PE.newProject('最遅',PE.parseDay('2027-01-18')),'搬入|1d|\\n工事|3d|',[]);PP.openP(p);PP.U.sel=new Set([1]);PP.U.cur=1;PP.act.info()}""");tx=g.locator('#dlg').inner_text();ok('27/1/20(水)までに始めれば' in tx,'最遅の開始日 '+tx[-300:]);g.click('[data-close]')
    # 経過時間の作業の2時間の遅れと、画面の中の数字の一致
    E("""()=>{const p=PE.fromLines(PE.newProject('経過',PE.parseDay('2027-01-22')),'養生|1ed|',[]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;p.tasks[0].dur=26*60;p.status=PE.parseDay('2027-01-21');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text();rg=g.locator('.rg').inner_text();kp=g.locator('.kp').inner_text();ok('2時間遅れます' in tx and '2時間遅れ' in rg and '基準と同じ' not in kp and '+2時間' in kp,'経過時間の遅れ '+tx+kp[:300])
    # 1日の長さが違う案件へ写しても、担当は残る。桁区切りの誤りは受け付けない
    E("async()=>{const a=PE.fromLines(PE.newProject('八時間',PE.parseDay('2027-01-18')),'検査|2d||甲',[{name:'甲',rate:1000}]);window._b=PE.fromLines(PE.newProject('七時間',PE.parseDay('2027-01-18')),'事務|1d|',[]);_b.cals[0].shifts=[[540,720],[780,1020]];PP.openP(a);await PP.leave();PP.U.view='gantt';PP.act.pane({dataset:{k:'both'}})}");E(SEL,'検査');E(KEY,'c');ct=E("PP.P.tasks.map(t=>t.name+'\\t'+PE.fmtDur(t.dur,480)).join('\\n')");E("async()=>{await PP.leave();PP.openP(_b);await PP.leave()}");E(SEL,'事務');E("x=>{const d=new DataTransfer();d.setData('text/plain',x);document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}",ct);g.wait_for_timeout(200);ok(E("[PP.SC.R[1].work,Math.round(PP.SC.R[1].cost)]")==[960,16000],'1日の長さが違う案件へ '+str(E("[PP.SC.R[1].work,PP.SC.R[1].cost]")))
    # 控え：開いただけでは書かない。外で変わったファイルは上書きしない。移ったあとに古い予約で書かない
    r_=E("""async()=>{await PP.leave();const p=PP.P,W=[];let body='';const fh={queryPermission:async()=>'granted',getFile:async()=>({text:async()=>body}),createWritable:async()=>({write:async x=>{W.push(JSON.parse(x).data.tasks[0].note||'');body=x},close:async()=>{}})};const m0=ST.meta;ST.meta=async(k,v)=>k==='file:'+p.id&&v===undefined?fh:m0(k,v);await m0('fsum:'+p.id,null);PP.openP(JSON.parse(JSON.stringify(p)),1);await new Promise(r=>setTimeout(r,3000));const n0=W.length;PP.commit(()=>{PP.P.tasks[0].note='1'});await PP.leave();const n1=W.length;const q=JSON.parse(body);q.data.tasks[0].note='外';body=PE.pack(q.data);PP.commit(()=>{PP.P.tasks[0].note='2'});await PP.leave();const o=[n0,n1,W.length,JSON.parse(body).data.tasks[0].note,PP.SV.fhOff];ST.meta=m0;PP.SV.fh=null;PP.SV.stop=PP.SV.fhOff=false;await ST.meta('fstop:'+p.id,null);return o}""");ok(r_==[0,1,1,'外',True],f'外で変わった控え {r_}')
    r_=E("""async()=>{await PP.leave();const p=PP.P,W=[];let go;PP.SV.fh={queryPermission:()=>new Promise(r=>{go=()=>r('granted')}),createWritable:async()=>({write:async x=>{W.push(1)},close:async()=>{}})};PP.commit(()=>{PP.P.tasks[0].note='3'});const t0=Date.now();const y=await PP.leave();const w=Date.now()-t0;PP.openP(PE.fromLines(PE.newProject('移動先',p.start),'x|1d|',[]));await PP.flush();go();await new Promise(r=>setTimeout(r,500));return [y,w>7000,W.length]}""");ok(r_==[True,True,0],f'移ったあとの古い予約 {r_}')
    # 止めた控えは、次にファイルを読めなくても、空になっても、再開するまで書かない
    r_=E("""async()=>{await PP.leave();const p=PP.P,W=[];let body='',fail=false;PP.SV.fh={queryPermission:async()=>'granted',getFile:async()=>{if(fail)throw new Error('読めない');return {text:async()=>body}},createWritable:async()=>({write:async x=>{W.push(1);body=x},close:async()=>{}})};await ST.meta('fsum:'+p.id,null);const ed=async v=>{PP.commit(()=>{PP.P.tasks[0].note=v});await PP.leave();return W.length};const a=await ed('1');fail=true;const b=await ed('2');fail=false;const c=await ed('3');const q=JSON.parse(body);q.data.tasks[0].note='外';body=PE.pack(q.data);const d=await ed('4');fail=true;const e=await ed('5');fail=false;body='';const f=await ed('6');const st=PP.SV.stop;PP.SV.fh=null;PP.SV.stop=PP.SV.fhOff=false;await ST.meta('fstop:'+p.id,null);return [a,b,c,d,e,f,st]}""");ok(r_==[1,1,2,2,2,2,True],f'止めた控え {r_}')
    # 材料は単位まで同じものだけを同じ資源とみなす。経過時間の8時間の遅れ
    E("async()=>{const mk=(n,u,pr)=>{const p=PE.fromLines(PE.newProject(n,PE.parseDay('2027-01-18')),'検査|2d|',[]);p.res.push(PE.newRes({name:'鋼材',kind:'mat',unit:u,rate:pr}));p.tasks[0].asg.push({r:p.res[0].id,u:500});return p};window._b=mk('トン','t',100000);PP.openP(mk('キロ','kg',100));await PP.leave();PP.U.view='gantt';PP.act.pane({dataset:{k:'both'}})}");E(SEL,'検査');E(KEY,'c');E("async()=>{await PP.leave();PP.openP(_b);await PP.leave()}");E(SEL,'検査');E(PASTE);g.wait_for_timeout(250);ok(E("[Math.round(PP.SC.R[1].cost),PP.P.res.map(r=>r.unit)]")==[50000,['t','kg']],'単位の違う材料 '+str(E("[PP.SC.R[1]&&PP.SC.R[1].cost,PP.P.res.map(r=>r.name)]")))
    E("""()=>{const p=PE.fromLines(PE.newProject('経過8',PE.parseDay('2027-01-22')),'養生|1ed|',[]);PE.setBaseline(p,PE.schedule(p),0,p.start);p.bl=0;p.tasks[0].dur=32*60;p.status=PE.parseDay('2027-01-21');PP.openP(p)}""");g.click('[data-v=rep]');tx=g.locator('.lead').inner_text()+g.locator('.kp').inner_text();ok('予定どおり' not in tx and '基準と同じ' not in tx and '遅れ' in g.locator('.rg').inner_text(),'経過時間の8時間の遅れ '+tx[:200])
    E("async x=>{await PP.leave();const id=JSON.parse(x).id;for(const q of await ST.all())if(['切り取り','土曜','原因','前倒し','移った先','新しい名前','キロ','トン','経過8','最遅','経過','八時間','七時間','移動先','数字','同名A','同名B','土曜の遅れ','土曜のまとめ','着工','手入力','暦','暦2','まとめ','時間','案件P','案件Q','期限','実績','実績（この画面の控え）'].includes(q.name))await ST.del(q.id);PP.openP(JSON.parse(x),1)}",org)
    # 選択を外したら残った1件が対象／検索で隠れたら「詳細」を押せなくする
    if not sp:
        g.click('[data-v=gantt]');E("PP.U.sel.clear();PP.U.cur=null;PP.act.today()");nm=E("PP.P.tasks.map(t=>t.name)");row=lambda n,**k:g.locator(f'#glb [data-id="{E("PP.P.tasks["+str(n)+"].id")}"]').first.click(**k)
        row(1);row(2,modifiers=['Control']);row(2,modifiers=['Control']);g.click('#gtb [data-a=info]');ok(nm[1] in g.locator('#dlg .dh').inner_text(),'選択を外すと、残った1件の詳細が開く '+g.locator('#dlg .dh').inner_text());g.click('[data-close]')
        row(1);g.fill('#sq','電気工事');g.wait_for_timeout(420);ok(g.locator('#gtb [data-a=info]').is_disabled(),'隠れたら詳細は押せない');g.fill('#sq','');g.wait_for_timeout(420)
    # 終わった作業に担当を戻しても増えない・別の人は確かめてから足す
    E("PP.U.sel=new Set([PP.P.tasks[1].id]);PP.U.cur=PP.P.tasks[1].id;PP.act.info()");w1=E("[PP.SC.R[1].aw,PP.SC.R[1].ac]");g.click('[data-tab=res]');rid=E("PP.P.tasks[1].asg[0].r");g.locator('[data-ad]').first.click();g.select_option('#t_ra',rid);g.wait_for_timeout(120);ok(E("[PP.SC.R[1].aw,PP.SC.R[1].ac]")==w1,'外して戻しても実績は同じ');oth=E("PP.P.res.find(r=>r.kind==='work'&&!PP.P.tasks[1].asg.some(a=>a.r===r.id)).id");g.select_option('#t_ra',oth);g.wait_for_selector('#ask.on');ok('実績が変わります' in g.locator('#askd').inner_text(),'足す前に確かめる');g.click('#askn');g.wait_for_timeout(100);ok(E("[PP.SC.R[1].aw,PP.SC.R[1].ac]")==w1,'やめれば増えない');g.click('[data-close]');g.click('[data-a=undo]');g.click('[data-a=undo]')
    # Excel で中断・単価の改定・基準計画が残る
    r_=E("""async()=>{const id=PP.P.id;PP.commit(()=>{const t=PP.P.tasks[14];t.splits=[[960,1440]];PP.P.res.find(r=>r.name==='設計担当').rates=[{f:PP.P.start+60,rate:9000}];PE.setBaseline(PP.P,PE.schedule(PP.P),0,PP.P.start)},'','単価の改定の前');const K=()=>[Math.round(PP.SC.tot.cost),Math.round(PP.SC.tot.work),PP.P.tasks.map((t,i)=>PE.iso(PP.SC.R[i].f)),PP.P.tasks[14].splits,[10,40,70,100,140,200].map(d=>Math.round(PE.evm(PP.SC,(PE.dayOf(PP.SC.tot.s)+d)*1440+1440).tot.pv/100))];const a=JSON.stringify(K());const b=XL.write([{name:'タスク',rows:PP.table()},{name:'資源',rows:PP.resTable()},{name:'割当',rows:PP.asgTable()},...PP.exTables()]);await PP.readFile(new File([b],'c.xlsx'));return [a,JSON.stringify(K())]}""");x_,y_=map(json.loads,r_);ok(x_==y_,f'Excelの往復 {[(a,b) for a,b in zip(x_,y_) if a!=b]}')
    E("document.querySelector('#ov').classList.contains('on')&&document.querySelector('[data-close]').click()")
    # 遅れの原因は全件から探す・99.6%を終わったと言わない・平準化で動かせない理由
    E("""()=>{const p=PE.fromLines(PE.newProject('41件',PE.parseDay('2026-06-01')),Array.from({length:40},(_,i)=>'短期'+(i+1)+'|8d|').join('\\n')+'\\n長期|10d|',[]);p.tasks.forEach((t,i)=>{if(i<40)t.dl=PE.parseDay('2026-06-10')*1440+1020});p.status=PE.parseDay('2026-06-05');PE.setBaseline(p,PE.schedule(p),0,p.start);PP.openP(p)}""");(g.locator('#ask.on').count() and print(g.locator('#askd').inner_text()));g.click('[data-v=rep]');ok('「長期」' in g.locator('.lead').inner_text(),'影響が最大の作業 '+g.locator('.lead').inner_text());ok('稼働日遅れ' in g.locator('.kp').inner_text() and '暦で' in g.locator('.kp').inner_text(),'稼働日と暦の日数')
    E("""()=>{const p=PE.fromLines(PE.newProject('99',PE.parseDay('2026-06-01')),'作業|10d|',[]);PE.setPct(p.tasks[0],PE.schedule(p).R[0],99.6);PP.openP(p)}""");g.click('[data-v=rep]');ok('終わって' not in g.locator('.lead').inner_text(),'99.6%は終わっていない '+g.locator('.lead').inner_text())
    E("""()=>{const p=PE.fromLines(PE.newProject('重なり',PE.parseDay('2026-06-01')),'重要|1d||甲\\n固定|1d||甲',[{name:'甲'}]);for(const t of p.tasks)t.prio=1000;PP.openP(p)}""");g.click('[data-a=menu]');g.click('#dlg [data-m=level]');g.click('#lvg');ok('優先度1000' in g.locator('#dlg').inner_text() and '残ります' in g.locator('#dlg').inner_text(),'動かせない理由 '+g.locator('#dlg').inner_text());g.locator('#dlg [data-close]').first.click()
    E("PP.act.projects()");g.locator('[data-po]').last.click();g.wait_for_function('PP.P.tasks.length===27');g.wait_for_timeout(100);E("(async()=>{for(const x of await ST.all())if(['41件','99','重なり','別の案件','休み','時間切れ'].includes(x.name))await ST.del(x.id)})()");g.click('[data-v=list]' if sp else '[data-v=gantt]')
    # 完了後に担当を外しても実績が残る・締切の制約が残る・つながりが外れる前に確かめる・未達のマイルストーン
    g.click('[data-v=gantt]');E("PP.U.sel=new Set([PP.P.tasks[1].id]);PP.U.cur=PP.P.tasks[1].id;PP.act.info()");w0=E("[PP.SC.R[1].aw,PP.SC.R[1].ac]");g.click('[data-tab=res]');g.locator('[data-ad]').first.click();g.wait_for_timeout(80);ok(E("[PP.SC.R[1].aw,PP.SC.R[1].ac]")==w0 and w0[1]==480000,'完了後に担当を外しても実績が残る');g.click('[data-close]');g.click('[data-a=undo]')
    E("PP.commit(()=>{const t=PP.P.tasks[18];t.con='FNLT';t.cd=PE.parseDay('2027-04-30')*1440+1020});PP.U.sel=new Set([PP.P.tasks[18].id]);PP.U.cur=PP.P.tasks[18].id;PP.act.info()");s0=E("PP.SC.R[18].s");g.click('[data-qs="1"]');g.wait_for_timeout(60);ok(E("PP.P.tasks[18].con")=='FNLT' and E("PP.SC.R[18].s")>s0,'＋1日でも締切の制約が残る');g.click('[data-close]');g.click('[data-a=undo]');g.click('[data-a=undo]')
    E("PP.commit(()=>{for(const t of PP.P.tasks.slice(3,5)){}});PP.U.sel=new Set([PP.P.tasks[7].id]);PP.U.cur=PP.P.tasks[7].id;void PP.act.ind()");g.wait_for_selector('#ask.on');ok('のつながり' in g.locator('#askd').inner_text(),'つながりが外れることを知らせる');g.click('#askn')
    E("PP.commit(()=>{PP.P.tasks.slice(0,-1).forEach((t,i)=>{if(!PP.SC.R[i].sum)PE.setPct(t,PP.SC.R[i],100)})})");g.click('[data-v=rep]');ok('未達のマイルストーンが1件' in g.locator('.lead').inner_text(),'未達なら完了と言わない '+g.locator('.lead').inner_text());g.click('[data-a=undo]');ok('最新の見込み完了日' in g.locator('.kp').inner_text(),'見込みを大きく');g.click('[data-v=gantt]')
    # 保存が遅いときに別の案件へ移っても、直前の編集が残る
    E("(()=>{window._q=ST.put;const f=ST.put;ST.put=async(...a)=>{await new Promise(r=>setTimeout(r,1800));return f(...a)}})()");pid=E('PP.P.id');E("PP.commit(()=>{PP.P.tasks[4].name='遅い保存'})");E("PP.act.projects()");g.wait_for_selector('[data-po]');g.locator(f'[data-po]:not([data-po="{pid}"])').first.click();g.wait_for_function(f"PP.P.id!=='{pid}'");E('void(ST.put=window._q)');ok(E(f"(async()=>JSON.parse((await ST.get('{pid}')).data).tasks[4].name)()")=='遅い保存','遅い保存でも残る');E('PP.act.projects()');g.wait_for_selector(f'[data-po="{pid}"]');g.click(f'[data-po="{pid}"]');g.wait_for_function(f"PP.P.id==='{pid}'");g.wait_for_timeout(200)
    # 選んだものだけ組み直す
    g.click('[data-v=gantt]');g.locator('#glb .row').nth(10).locator('[data-c=no]').click();g.click('[data-a=menu]');g.click('[data-m=progress]');g.check('#g_o');b0=E("PP.P.tasks.map(t=>JSON.stringify(t))");g.click('#g_b');ok('直接変わるタスク（1）' in g.locator('#dlg').inner_text(),'組み直しの確認画面');g.click('#pvok');b1=E("PP.P.tasks.map(t=>JSON.stringify(t))");ok([i for i,(x,y) in enumerate(zip(b0,b1)) if x!=y]==[10],'選んだタスクだけ変わる')
    # 履歴から戻す
    E("PP.act.hist()");g.wait_for_selector('[data-hr]');ok('組み直す前' in g.locator('#dlg').inner_text(),'履歴に残る');g.locator('.li:has-text("組み直す前") [data-hr]').click();g.click('#asky');g.wait_for_timeout(250);ok(E("PP.P.tasks.map(t=>JSON.stringify(t))")==b0,'履歴から戻す')
    # 親にすると失うものを確かめる
    k=E("PP.P.tasks.length");E("PP.U.sel=new Set([PP.P.tasks[3].id]);PP.U.cur=PP.P.tasks[3].id;PP.act.ind()");g.wait_for_selector('#ask.on');g.click('#askn');g.wait_for_timeout(80);ok(E("PP.P.tasks[2].asg.length")==2 and E("PP.P.tasks[3].lv")==1,'親に変える前に確かめる')
    # ごみ箱
    nm=E("PP.P.name");E("PP.act.projects()");g.wait_for_selector('[data-pd]');g.locator(f'.li:has([data-po="{E("PP.P.id")}"]) [data-pd]').click();g.click('#asky');g.wait_for_selector('[data-pr]');ok(nm in g.locator('#dlg').inner_text(),'ごみ箱に入る');g.locator('[data-pr]').first.click();g.wait_for_timeout(250);ok(g.locator('[data-pr]').count()==0,'ごみ箱から戻す');g.click('[data-close]')
    # オフライン
    g.reload();rdy(g);g.wait_for_timeout(500);g.reload();rdy(g);c.set_offline(True);g.reload();rdy(g);E("PP.commit(()=>{PP.P.tasks[1].name='圏外'})");g.wait_for_timeout(200);g.reload();rdy(g);ok(E("PP.P.tasks[1].name")=='圏外','オフラインで開いて保存できる');c.set_offline(False)
    # 一覧と複数選択
    if sp:
        g.click('[data-v=list]');g.click('[data-a=multi]');g.locator('.lr').nth(11).click();g.locator('.lr').nth(15).click();ok(g.locator('#mb b').inner_text()=='2件','複数選択');g.click('#mb [data-a=shift]');g.click('#sg');ok('直接変わるタスク' in g.locator('#dlg').inner_text(),'まとめてずらす');g.click('#pvok');g.click('[data-a=multi]');g.locator('.lr').nth(11).locator('.lb').click();d=E("PP.SC.R[11].s");g.locator('[data-qd="1"]').click();ok(E("PP.P.tasks[11].dur")==2880,'1日のばすボタン');g.locator('[data-qp="50"]').click();ok(E("PP.P.tasks[11].pct")==50,'達成率ボタン');g.click('[data-close]')
    ok(not er,'例外なし '+str(er[:2]));c.close()
with sync_playwright() as p:
    for nm,o in (('デスクトップ',dict(viewport=dict(width=1360,height=800))),('iPhone 13',p.devices['iPhone 13']),('iPhone SE',p.devices['iPhone SE']),('iPhone 横',p.devices['iPhone 13 landscape'])):
        b=p.chromium.launch();c=b.new_context(**{k:v for k,v in o.items()},locale='ja-JP',timezone_id='Asia/Tokyo');g=c.new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(e.stack[:600]));g.goto(URL);g.wait_for_function('window.PP&&PP.P');g.wait_for_timeout(200);print(nm)
        try: run(g,'iPhone' in nm)
        except Exception as e: ng+=1;print('NG 中断',str(e)[:700]);import traceback;print([f.lineno for f in traceback.extract_tb(e.__traceback__)]);print(g.evaluate('JSON.stringify([PP.P.name,PP.P.tasks.length])'));g.screenshot(path='/tmp/fail.png')
        for e in er[:4]: ng+=1;print('NG 例外',e)
        try: fails(b,o,'iPhone' in nm)
        except Exception as e: ng+=1;print('NG 中断2',str(e)[:500]);import traceback;print([f.lineno for f in traceback.extract_tb(e.__traceback__)][:3])
        b.close()
print(n,'件中 NG',ng);raise SystemExit(bool(ng))
