"""画面の通し検査: python3 tests/e2e.py（要 playwright）"""
import http.server, threading, pathlib, json, tempfile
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
    for v in ['board','net','cal','res','rep','gantt']:
        g.click(f'#nav [data-v={v}]');g.wait_for_timeout(60);ok(ov()==[True,True],v+' はみ出し')
    for m in ['projects','info','cals','export','print','baseline','progress','level','recur','insert','help']:
        g.click('[data-a=menu]');g.click(f'[data-m={m}]');ok(g.locator('#dlg .db').count()==1,m);ok(E("(()=>{const d=document.querySelector('#dlg .db');return d.scrollWidth<=d.clientWidth+1})()"),m+' 横はみ出し');g.click('[data-close]')
    # 新規作成と入力
    g.click('#ttl');g.click('#pn');g.fill('#nn','検査');g.fill('#ns','2026-06-01');g.click('#ng');ok(E("PP.P.name")=='検査','新規作成')
    g.click('[data-a=add]');g.keyboard.type('親');g.keyboard.press('Enter')
    for x in ['甲','乙','丙']: g.keyboard.type(x);g.keyboard.press('Enter')
    g.keyboard.press('Escape');ok(E("PP.P.tasks.filter(t=>t.name).map(t=>t.name)")==['親','甲','乙','丙'],'連続入力 '+str(names()))
    E("PP.commit(()=>{PP.P.tasks=PP.P.tasks.filter(t=>t.name)})")
    row=lambda k:g.locator('#glb .row').nth(k);cell=lambda k,c:row(k).locator(f'[data-c={c}]')
    if sp: E("(()=>{PP.U.multi=true})()")
    cell(1,'name').click()
    for k in (2,3): cell(k,'name').click(modifiers=[] if sp else ['Control'])
    E("PP.U.multi=false");g.click('#gtb [data-a=ind]');ok(names()==['親','  甲','  乙','  丙'],'字下げ')
    g.click('#gtb [data-a=link]');ok(E("PP.P.tasks.map(t=>t.preds.length)")==[0,0,1,1],'リンク');ok(E("PP.SC.tot.dur/480")==3,'3日')
    def ed(k,c,v):
        cell(k,c).scroll_into_view_if_needed();cell(k,c).click();g.wait_for_timeout(30)
        if not g.locator('#glb input').count(): cell(k,c).click()
        g.fill('#glb input',v);g.keyboard.press('Enter');g.wait_for_timeout(30)
    ed(1,'dur','５日');ed(2,'pred','2FS+1日');ed(3,'dur','2週');ed(1,'res','山田, 佐藤[50%]')
    ok(E("PP.P.tasks.map(t=>t.dur/480).slice(1)")==[5,1,10],'期間');ok(E("PP.P.res.map(r=>r.name)")==['山田','佐藤'],'担当の自動登録');ok(E("PP.P.tasks[2].preds[0].lag")==480,'ラグ')
    before=E("JSON.stringify(PP.P.tasks)");ed(1,'pred','4');ok(E("JSON.stringify(PP.P.tasks)")==before,'循環を拒む');ed(1,'dur','あ');ok(E("JSON.stringify(PP.P.tasks)")==before,'不正な期間を拒む')
    ed(1,'pct','50');ok(E("Math.round(PP.SC.R[0].pct*16)")==250,'達成率の集計')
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
    # 編集中に別のボタンや行を押しても取りこぼさない
    ed(1,'name','甲');cell(1,'name').click()
    if not g.locator('#glb input').count(): cell(1,'name').click()
    g.fill('#glb input','甲2');cell(3,'name').click();g.wait_for_timeout(120);ok(E("[PP.P.tasks[1].name,PP.U.cur===PP.P.tasks[3].id]")==['甲2',True],'編集中に別の行を押す')
    cell(3,'name').click();g.fill('#glb input','丙2');g.click('#gtb [data-a=info]');g.wait_for_timeout(120);ok(E("PP.P.tasks[3].name")=='丙2' and g.locator('#ov.on').count()==1,'編集中に詳細を押す')
    g.fill('#t_name','丙');g.click('#t_dur');g.wait_for_timeout(150);ok(E("[PP.P.tasks[3].name,document.activeElement.id]")==['丙','t_dur'],'次の欄に移っても焦点を保つ')
    g.fill('#t_dur','8日');g.click('[data-tab=adv]');g.wait_for_timeout(120);ok(E("PP.P.tasks[3].dur")==3840 and g.locator('#t_con').count()==1,'入力してすぐタブを押す');g.click('[data-close]');ed(1,'name','甲');cell(1,'name').click()
    if sp: g.locator('#gtb [data-a=wide]').click()
    g.evaluate("document.querySelector('#gl').scrollLeft=200");g.wait_for_timeout(60);ok(cell(1,'name').bounding_box()['x']>=0,'名前の列が固定')
    g.evaluate("document.querySelector('#gl').scrollLeft=0")
    if sp: g.locator('#gtb [data-a=wide]').click()
    # 詳細
    g.click('#gtb [data-a=info]')
    for t in ['base','pred','res','act','adv','note']: g.click(f'[data-tab={t}]');ok(g.locator('#dlg .db').inner_text()!='',t)
    g.fill('#t_note','めも <b>x</b>');g.click('[data-tab=adv]');g.wait_for_timeout(120);ok(E("PP.P.tasks[1].note")=='めも <b>x</b>','メモ');g.fill('#sp1','2日');g.fill('#sp2','1日');g.click('#spa');ok(E("PP.P.tasks[1].splits.length")==1,'分割');g.select_option('#t_con','FNLT');g.wait_for_timeout(30);ok(E("PP.P.tasks[1].cd!=null"),'制約');g.click('[data-tab=pred]');g.click('[data-close]')
    print('   ',names()) if names()!=['親','  甲','  乙','  丙'] else 0
    # 上下移動・コピー・削除
    cell(3,'name').click();g.click('#gtb [data-a=up]');ok(names()==['親','  甲','  丙','  乙'],'上へ');g.click('#gtb [data-a=down]');ok(names()==['親','  甲','  乙','  丙'],'下へ')
    if not sp:
        g.keyboard.press('Control+c');g.keyboard.press('Control+a');g.keyboard.press('Escape');cell(3,'name').click()
        E("(()=>{const d=new DataTransfer();d.setData('text/plain','外壁\\t3日\\n内装\\t1週');document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))})()");ok(E("PP.P.tasks.slice(-2).map(t=>[t.name,t.dur/480])")==[['外壁',3],['内装',5]],'Excelから貼り付け');g.keyboard.press('Delete');ok(len(names())==4,'削除')
    # 基準計画・進捗・平準化・絞り込み
    g.click('[data-a=menu]');g.click('[data-m=baseline]');g.click('[data-bs="0"]');g.click('[data-close]');ok(E("PP.P.tasks.every(t=>t.bl&&t.bl[0])"),'基準計画')
    for k in ['track','vari','cost','slack','evm','mine','entry']: g.select_option('#sset',k);ok(g.locator('#glh .c').count()>4,k)
    for k in ['open','late','crit','warn','all']: g.select_option('#sfil',k)
    for k in ['res','state','prio','crit','start','finish','none']: g.select_option('#sgrp',k)
    g.fill('#sq','乙');g.wait_for_timeout(260);ok(E("document.querySelectorAll('#glb .row').length")==2,'検索');g.fill('#sq','');g.wait_for_timeout(260)
    # 保存の復元
    s=E("JSON.stringify(PP.P.tasks)");g.reload();g.wait_for_timeout(200);ok(E("JSON.stringify(PP.P.tasks)")==s,'再読み込みで復元')
    # 書き出し→読み込み
    E("PP.act.projects()");g.locator('[data-po]').last.click();E("PP.commit(()=>{PP.P.tasks[2].note='a&b';PP.P.tasks[18].splits=[[960,480]];PE.level(PP.P)})")
    key="(()=>{const s=PP.SC;return PP.P.tasks.map((t,i)=>[t.name,t.lv,PE.iso(s.R[i].s),PE.iso(s.R[i].f),Math.round(s.R[i].pct),Math.round(s.R[i].cost),t.preds.map(l=>[s.idx.get(l.id),l.t,l.lag,!!l.el]),t.asg.length,s.R[i].crit])})()"
    E("PP.commit(()=>{delete PP.P.tasks[18].splits;for(const t of PP.P.tasks)delete t.lvl})");k0=E(key);x=E("PE.toXML(PP.P)")
    E("async s=>{await PP.readFile(new File([s],'a.xml'))}",x);k1=E(key)
    for p,q in zip(k0,k1): ok(p==q,f'XML往復 {p} {q}')
    ok(len(k0)==len(k1),'XML件数');ok(E("PP.P.tasks.every(t=>t.bl&&t.bl[0])"),'XMLの基準計画');ok(E("PP.P.tasks[2].note")=='a&b','XMLのメモ')
    c=E("PP.toCSV()");E("async s=>{await PP.readFile(new File([s],'b.csv'))}",c);k2=E("PP.P.tasks.map(t=>[t.name,t.lv,t.preds.length])");ok(k2==[[q[0],q[1],len(q[6])] for q in k0],'CSV往復')
    E("async s=>{await PP.readFile(new File([s],'m.xml'))}",MPP);ok(E("[PP.P.name,PP.P.tasks.map(t=>t.name),PE.iso(PP.SC.R[0].f),PE.iso(PP.SC.R[1].s),PE.iso(PP.SC.R[1].f),PP.SC.R[0].cost]")==['MSP出力',['設計','施工 & 検査'],'2026-06-04T17:00:00','2026-06-08T08:00:00','2026-06-09T17:00:00',120000],'MSPの形のXML')
    E("async()=>{await PP.readFile(new File(['x'],'m.mpp'))}");ok('直接開けません' in g.locator('#dlg').inner_text(),'mppの案内');g.click('[data-close]')
    E("async()=>{await PP.readFile(new File(['<a/>'],'m.xml'))}");ok('読み込めませんでした' in g.locator('#dlg').inner_text(),'別のXML');g.click('[data-close]')
    # ひな形・繰り返し・差し込み・空
    for t in ['app','event','blank']:
        g.click('#ttl');g.click('#pn');g.select_option('#nt',t);g.click('#ng')
        for v in ['board','net','cal','res','rep','gantt']: g.click(f'#nav [data-v={v}]')
    g.click('[data-a=menu]');g.click('[data-m=recur]');g.click('#q_g');ok(E("PP.P.tasks.length")==11,'繰り返し');g.click('[data-a=menu]');g.click('[data-m=insert]');g.locator('[data-in]').first.click();ok(E("PP.P.tasks.length")>12,'差し込み')
    # 1000件
    E("(()=>{const p=PE.newProject('大',PE.parseDay('2026-01-05'));const l=[];for(let i=0;i<1000;i++)l.push(i%10?'  T'+i+'|3d|'+(i%10>1?i:''):'G'+i);PE.fromLines(p,l.join('\\n'));PP.openP(p)})()")
    ms=E("(()=>{const a=performance.now();PP.commit(()=>{PP.P.tasks[5].dur+=480});return performance.now()-a})()");print('  1000件の編集',round(ms),'ms');ok(ms<400,'速さ');E("document.querySelector('#gs').scrollTop=20000");g.wait_for_timeout(120);ok(E("document.querySelectorAll('#glb .row').length")<90 and g.locator('#glb .row[data-id=\"600\"]').count()==1 or E("document.querySelectorAll('#glb .row').length")<90,'仮想表示')
with sync_playwright() as p:
    for nm,o in (('デスクトップ',dict(viewport=dict(width=1360,height=800))),('iPhone 13',p.devices['iPhone 13']),('iPhone SE',p.devices['iPhone SE']),('iPhone 横',p.devices['iPhone 13 landscape'])):
        b=p.chromium.launch();c=b.new_context(**{k:v for k,v in o.items()},locale='ja-JP',timezone_id='Asia/Tokyo');g=c.new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(e.stack[:600]));g.goto(URL);g.wait_for_timeout(200);print(nm)
        try: run(g,'iPhone' in nm)
        except Exception as e: ng+=1;print('NG 中断',str(e)[:700]);import traceback;print([f.lineno for f in traceback.extract_tb(e.__traceback__)]);print(g.evaluate('JSON.stringify([PP.P.name,PP.P.tasks.length])'));g.screenshot(path='/tmp/fail.png')
        for e in er[:4]: ng+=1;print('NG 例外',e)
        b.close()
print(n,'件中 NG',ng);raise SystemExit(bool(ng))
