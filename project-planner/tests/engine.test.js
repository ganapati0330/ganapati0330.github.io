// node tests/engine.test.js … 計算エンジンの検査（'use strict' のまま vm で実行）
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={module:{},console};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/engine.js'),'utf8'),ctx);
const E=ctx.module.exports;let n=0,ng=0;
const eq=(a,b,m)=>{n++;const x=JSON.stringify(a),y=JSON.stringify(b);if(x!==y){ng++;console.log('NG',m,'\n  結果',x,'\n  期待',y);}};
const ok=(c,m)=>eq(!!c,true,m);
const D=s=>E.parseDay(s),sd=(sc,i)=>E.iso(sc.R[i].s).slice(0,16),fd=(sc,i)=>E.iso(sc.R[i].f).slice(0,16);
const P=(lines,o,res)=>E.fromLines(Object.assign(E.newProject('t',D('2026-06-01')),o),lines,res);   // 2026-06-01 は月曜
// 祝日
eq(E.holidays(2026)[D('2026-09-22')],'国民の休日','2026年9月22日');eq(E.holidays(2026)[D('2026-05-06')],'振替休日','2026年5月6日');eq(E.holidays(2026)[D('2026-03-20')],'春分の日','春分2026');
eq(E.holidays(2027)[D('2027-03-22')],'振替休日','2027年3月22日');eq(E.holidays(2024)[D('2024-08-12')],'振替休日','2024年8月12日');eq(E.holidays(2025)[D('2025-11-24')],'振替休日','2025年11月24日');eq(Object.keys(E.holidays(2026)).length,18,'2026年の祝日数');
// 基本と4種の依存
let p=P('A|5d\nB|3d|1\nC|2d|1SS+1d\nD|2d|1FF\nE|1d|2SF\nF|0d|2'),s=E.schedule(p);
eq([sd(s,0),fd(s,0)],['2026-06-01T08:00','2026-06-05T17:00'],'A');eq([sd(s,1),fd(s,1)],['2026-06-08T08:00','2026-06-10T17:00'],'FS 週末をまたぐ');
eq(sd(s,2),'2026-06-02T08:00','SS+1日');eq([sd(s,3),fd(s,3)],['2026-06-04T08:00','2026-06-05T17:00'],'FF');eq(fd(s,5),'2026-06-10T17:00','マイルストーン');
ok(s.R[0].crit&&s.R[1].crit&&s.R[5].crit&&!s.R[2].crit,'クリティカル');eq(s.R[2].slack/480,5,'Cの余裕 = 6/2開始→6/9開始');
eq(E.fmtPreds(p.tasks[2],id=>s.idx.get(id)+1,480),'1SS+1日','先行の表示');
// 負のラグ・経過日・祝日またぎ
s=E.schedule(P('A|5d\nB|2d|1FS-2d\nC|3ed|1'));eq(sd(s,1),'2026-06-04T08:00','リード2日');eq(fd(s,2),'2026-06-08T17:00','経過3日');
s=E.schedule(P('A|3d',{start:D('2026-09-18')}));eq(fd(s,0),'2026-09-25T17:00','9月の連休をまたぐ');
s=E.schedule(P('A|3d',{start:D('2026-12-28')}));eq(fd(s,0),'2027-01-05T17:00','年末年始をまたぐ');
// サマリー
p=P('S\n  A|2d\n  B|3d|2\nT|1d|1\nU\n  V|2d\n  W|1d',{});p.tasks[4].preds=[{id:p.tasks[3].id,t:'FS',lag:0}];s=E.schedule(p);
eq([sd(s,0),fd(s,0),s.R[0].dur/480],['2026-06-01T08:00','2026-06-05T17:00',5],'集約');eq(sd(s,3),'2026-06-08T08:00','サマリーが先行');eq([sd(s,5),sd(s,6)],['2026-06-09T08:00','2026-06-09T08:00'],'サマリーが後続');eq(s.wbs,['1','1.1','1.2','2','3','3.1','3.2'],'WBS');
ok(s.R[0].crit&&s.R[3].crit&&s.R[5].crit&&!s.R[6].crit,'サマリー越しのクリティカル');
E.setPct(p.tasks[1],s.R[1],100);s=E.schedule(p);eq(s.R[0].pct,40,'サマリー達成率は期間の重み');
// 制約
p=P('A|5d\nB|2d|1\nC|2d');const day=(x,m)=>D(x)*1440+m;
p.tasks[2].con='SNET';p.tasks[2].cd=day('2026-06-03',480);eq(sd(E.schedule(p),2),'2026-06-03T08:00','SNET');
p.tasks[2].con='FNLT';p.tasks[2].cd=day('2026-06-04',1020);s=E.schedule(p);eq(s.R[2].slack/480,2,'FNLTの余裕');
p.tasks[2].con='ALAP';p.tasks[2].cd=null;eq(fd(E.schedule(p),2),'2026-06-09T17:00','ALAP');
p.tasks[1].con='MSO';p.tasks[1].cd=day('2026-06-04',480);s=E.schedule(p);eq(sd(s,1),'2026-06-04T08:00','MSO');ok(s.R[1].conf,'制約の衝突を知らせる');
p=P('A|5d');p.tasks[0].dl=day('2026-06-03',1020);s=E.schedule(p);eq(s.R[0].slack/480,-2,'期限で余裕マイナス');ok(s.R[0].late,'期限超過');
// 逆算
p=P('A|5d\nB|3d|1\nC|1d|1',{from:'finish',finish:D('2026-06-30')});s=E.schedule(p);eq([fd(s,1),sd(s,1),fd(s,0),sd(s,0),fd(s,2)],['2026-06-30T17:00','2026-06-26T08:00','2026-06-25T17:00','2026-06-19T08:00','2026-06-30T17:00'],'終了日から逆算');ok(s.R[0].crit&&s.R[1].crit&&!s.R[2].crit,'逆算のクリティカル');
// 資源・費用・種類
const RS=[{name:'甲',rate:5000,use:1000},{name:'乙',rate:3000},{name:'鉄',kind:'mat',rate:200},{name:'旅費',kind:'cost'}];
p=P('A|2d||甲,鉄*10,旅費*30000\nB|2d||甲\nC|2d||乙*0.5',{},RS);s=E.schedule(p);eq(s.R[0].cost,16*5000+1000+2000+30000,'費用');eq(s.R[2].work,480,'作業 50%');
let L=E.loads(s);eq(L.get(p.res[0].id).over.size,2,'超過2日');let r=E.level(p);eq([r.moved,r.left],[1,0],'平準化');s=E.schedule(p);eq(L=E.loads(s).get(p.res[0].id).over.size,0,'超過なし');eq(sd(s,1),'2026-06-03T08:00','後ろへ');
let t=p.tasks[0];t.eff=true;E.assign(p,t,p.res[1].id,1);eq(t.dur,480,'残存作業優先で半分');E.unassign(p,t,p.res[1].id);eq(t.dur,960,'戻る');
t.type='dur';E.setUnits(p,t,t.asg[0],2);eq(t.dur,960,'期間固定');t.type='work';E.setDur(p,t,480);eq(t.asg[0].u,4,'作業固定 期間変更');t.type='units';E.setUnits(p,t,t.asg[0],1);eq(t.dur,1920,'単位固定 単位変更');
// 個人の休み
p=P('A|3d||甲',{},[{name:'甲',vac:[{f:D('2026-06-02'),t:D('2026-06-02')}]}]);eq(fd(E.schedule(p),0),'2026-06-04T17:00','担当者の休み');
// 分割・再スケジュール・予定どおり
p=P('A|4d\nB|2d|1');p.tasks[0].splits=[[960,1440]];s=E.schedule(p);eq(fd(s,0),'2026-06-09T17:00','分割');eq(E.segments(s,0).map(x=>x.map(y=>E.iso(y).slice(5,10))),[['06-01','06-02'],['06-08','06-09']],'分割の区間');
p=P('A|4d\nB|2d|1');s=E.schedule(p);E.asPlanned(p,s,day('2026-06-02',1440));eq(p.tasks[0].pct,50,'予定どおり');s=E.schedule(p);E.reschedule(p,s,day('2026-06-04',1440));s=E.schedule(p);eq([sd(s,0),fd(s,0)],['2026-06-01T08:00','2026-06-08T17:00'],'残りを報告日以降へ');
// EVM
p=P('A|4d||甲\nB|4d|1|甲',{},[{name:'甲',rate:1000}]);s=E.schedule(p);E.setBaseline(p,s,0,D('2026-06-01'));E.setPct(p.tasks[0],s.R[0],50);p.tasks[0].ac=20000;s=E.schedule(p);let e=E.evm(s,day('2026-06-04',1440)).tot;
eq([e.bac,e.pv,e.ev,e.ac,e.sv,e.cv,e.spi,e.cpi,e.eac].map(x=>+x.toFixed(6)),[64000,32000,16000,20000,-16000,-4000,.5,.8,80000],'EVM');eq(E.pvCurve(s,[D('2026-05-31'),D('2026-06-04'),D('2026-06-11')]).map(x=>+x.toFixed(6)),[0,32000,64000],'PV曲線');
// 循環
p=P('A|1d|2\nB|1d|1');ok(E.schedule(p).cyc.length,'循環を見つける');p=P('A|1d\nB|1d|1\nC|1d|2');ok(E.wouldCycle(p,3,1),'循環になる');ok(!E.wouldCycle(p,1,3),'ならない');
p=P('A|2d\nB|2d|1');p.tasks[1].off=true;s=E.schedule(p);eq(E.iso(s.tot.f).slice(0,10),'2026-06-02','非アクティブを除く');
// 書式
eq(['5','２週','3時間','1ヶ月','3経過日','4ed','1.5d','x'].map(x=>{const q=E.parseDur(x,480);return q&&[q.m,q.el];}),[[2400,false],[4800,false],[180,false],[9600,false],[4320,true],[5760,true],[720,false],null],'期間');
// CSV
let c=E.fromCSV('番号,WBS,タスク名,期間,開始,先行,進捗,担当\n1,1,"設計,その他",,,,,\n2,1.1,基本設計,5日,2026/6/1,,100%,山田\n3,1.2,詳細設計,3日,,2,,"山田,佐藤[50%]"','c',0);
eq([c.p.tasks[0].name,c.p.tasks[1].lv,c.p.tasks[1].pct,c.p.res.map(x=>x.name),c.p.tasks[2].asg[1].u,c.warns.length],['設計,その他',1,100,['山田','佐藤'],.5,0],'CSV');eq(sd(E.schedule(c.p),2),'2026-06-08T08:00','CSVの先行');

// ===== 外部審査（ChatGPT・Gemini）で見つかった不具合の再発防止 =====
const T=(d,m)=>D(d)*1440+m,near=(a,b,m)=>ok(Math.abs(a-b)<0.01,m+' '+a+' / '+b);
{ // 1-1 組み直しても終了制約が残り、不足が分かる
 let p=P('A|3d',{start:D('2027-01-18')});p.tasks[0].con='FNLT';p.tasks[0].cd=T('2027-01-27',1020);let s=E.schedule(p);E.reschedule(p,s,T('2027-01-26',1440));s=E.schedule(p);
 eq([p.tasks[0].con,fd(s,0),s.R[0].slack/480],['FNLT','2027-01-29T17:00',-2],'1-1 制約を維持し2日不足');ok(s.R[0].warn.some(x=>/2日（暦で2日）超えます/.test(x)),'1-1 警告');
 p=P('A|4d');p.tasks[0].splits=[[960,960]];s=E.schedule(p);E.setPct(p.tasks[0],s.R[0],25);s=E.schedule(p);E.reschedule(p,s,T('2026-06-02',1440));eq(p.tasks[0].splits,[[480,480],[960,960]],'1-1 将来の中断を維持');}
{ // 1-2 経過日と休日を含む逆算
 const p=P('養生|1ed\n検査|1d|1',{from:'finish',finish:D('2027-01-25')}),s=E.schedule(p);eq([sd(s,0),fd(s,0),sd(s,1),fd(s,1)],['2027-01-24T08:00','2027-01-25T08:00','2027-01-25T08:00','2027-01-25T17:00'],'1-2 逆算');}
{ // 1-3 FF+経過日
 const p=P('A|1d\nB|1d|1FF+1ed',{start:D('2027-01-22')}),s=E.schedule(p);ok(s.R[1].f>=s.R[0].f+1440,'1-3 FF+1経過日');eq(fd(s,1),'2027-01-25T17:00','1-3 月曜に終了');}
{ // 2-1 完了日を延ばさない平準化
 const p=P('A|2d||田中\nB|1d||田中,佐藤\nC|3d',{start:D('2027-01-18')},[{name:'田中'},{name:'佐藤',vac:[{f:D('2027-01-19'),t:D('2027-01-19')}]}]);p.tasks[0].prio=800;const r=E.level(p,{slack:true}),s=E.schedule(p);eq([fd(s,1),r.left,r.delay],['2027-01-20T17:00',0,0],'2-1 平準化');}
{ // 2-2 休みの日の割当と、同じ時間帯の重なり
 let p=P('A|1d||甲',{},[{name:'甲',vac:[{f:D('2026-06-01'),t:D('2026-06-01')}]}]);p.tasks[0].cal='std';let s=E.schedule(p);eq(sd(s,0),'2026-06-02T08:00','2-2 タスク暦と担当の休みの両方を見る');p.tasks[0].ign=true;s=E.schedule(p);let l=[...E.loads(s).values()][0];eq([sd(s,0),l.over.size,l.off.size],['2026-06-01T08:00',1,1],'2-2 休みの日の割当を警告');
 p=P('A|4h||甲\nB|4h||甲',{},[{name:'甲'}]);s=E.schedule(p);l=[...E.loads(s).values()][0];eq([l.over.size,l.pk.get(D('2026-06-01'))],[1,2],'2-2 午前の二重割当');const r=E.level(p);s=E.schedule(p);eq([r.left,sd(s,1)],[0,'2026-06-01T13:00'],'2-2 午後へ送る');
 p=P('A|1d||甲\nB|1d||甲*0.5',{},[{name:'甲',max:1.5}]);eq([...E.loads(E.schedule(p)).values()][0].over.size,0,'上限150%なら超過なし');}
{ // 2-3 分割した作業の計画値と負荷
 const p=P('A|2d||甲',{start:D('2027-01-18')},[{name:'甲',rate:6250}]);p.tasks[0].splits=[[480,1440]];let s=E.schedule(p);E.setBaseline(p,s,0,0);eq(['18','19','20','21','22'].map(d=>Math.round(E.evm(s,T('2027-01-'+d,1440)).tot.pv)),[50000,50000,50000,50000,100000],'2-3 PV');E.setPct(p.tasks[0],s.R[0],100);s=E.schedule(p);eq([...[...E.loads(s).values()][0].day.keys()].map(E.dayISO),['2027-01-18','2027-01-22'],'2-3 完了しても負荷は動かない');}
{ // 2-4 途中で増員、実績超過、親の固定費
 let p=P('A|10d||甲',{},[{name:'甲',rate:1000},{name:'乙',rate:1000}]),s=E.schedule(p),t=p.tasks[0];t.eff=true;E.setPct(t,s.R[0],50);E.assign(p,t,p.res[1].id,1);s=E.schedule(p);near(t.dur/480,7.5,'2-4 残り5日が2.5日に');near(s.R[0].work/480,10,'2-4 総作業は不変');near(s.R[0].aw/480,5,'2-4 実績は不変');ok(Math.min(...E.loads(s).get(p.res[1].id).day.keys())>=D('2026-06-08'),'2-4 増員は残りだけ');
 E.setUnits(p,t,t.asg[0],2);s=E.schedule(p);near(s.R[0].aw/480,5,'2-4 率を変えても実績は不変');near(s.R[0].work/480,10,'2-4 率を変えても総作業は不変');E.unassign(p,t,p.res[0].id);s=E.schedule(p);near(s.R[0].aw/480,5,'2-4 外しても実績は残る');
 p=P('A|10d||甲',{},[{name:'甲',rate:1250}]);s=E.schedule(p);E.setBaseline(p,s,0,0);t=p.tasks[0];t.ac=120000;s=E.schedule(p);let e=E.evm(s,T('2026-06-01',0));eq([s.R[0].cost,e.tot.eac],[220000,220000],'2-4 進捗0%でも支出を予測に含める');E.setPct(t,s.R[0],100);s=E.schedule(p);eq([s.R[0].cost,s.R[0].cost-s.R[0].ac],[120000,0],'2-4 残りはマイナスにならない');
 p=P('S\n  A|1d||甲',{},[{name:'甲',rate:11250}]);p.tasks[0].fix=10000;s=E.schedule(p);E.setBaseline(p,s,0,0);s=E.schedule(p);eq([E.evm(s,T('2026-06-01',1440)).tot.pv,E.pvCurve(s,[D('2026-06-01')])[0]],[100000,100000],'2-4 固定費込みでSカーブと一致');}
{ // 単価の改定・残業
 const p=P('A|4d||甲',{},[{name:'甲',rate:1000,ot:1500,rates:[{f:D('2026-06-03'),rate:2000}]}]);let s=E.schedule(p);eq(s.R[0].cost,48000,'6/3からの単価');p.tasks[0].asg[0].ot=120;s=E.schedule(p);eq([s.R[0].cost,s.R[0].work],[51000,2040],'残業2時間');eq([...E.loads(s).values()][0].cost,51000,'負荷側の費用も同じ');}
{ // 曜日別の勤務時間
 const p=P('A|16h',{start:D('2026-06-01')});p.cals[0].ws={2:[[480,720]]};const s=E.schedule(p);eq(fd(s,0),'2026-06-03T12:00','火曜は4時間');}
{ // 線ごとの余裕、中断を残した終了日の変更、優先度
 const p=P('A|5d\nB|1d|1\nC|1d|1,2'),s=E.schedule(p),t=p.tasks[2];eq([s.drives(t.preds[0],2),s.drives(t.preds[1],2)],[false,true],'日程を決めている線');
 const q=P('A|4d');q.tasks[0].splits=[[960,960]];const z=E.schedule(q);eq(E.durTo(q.tasks[0],z.pc,z.R[0].s,z.pc.add(z.R[0].f,480))/480,5,'中断を残して1日延長');}
{ // 見通し
 const p=P('A|10d\nB|5d|1\nC|2d'),s=E.schedule(p);E.setBaseline(p,s,0,0);E.setPct(p.tasks[0],s.R[0],20);const z=E.schedule(p),f=E.forecast(z,0,T('2026-06-05',1440));eq([f.slip/480,f.hit/480],[3,3],'5日経過で2日分しか進んでいない');eq(E.forecast(z,2,T('2026-06-05',1440)).hit,0,'余裕があれば影響なし');}
{ // 逆算でも、経過日の待ちを実時刻で守る（乱数）
 let sd2=5;const rn=k=>{sd2=(sd2*1103515245+12345)&0x7fffffff;return (sd2>>8)%k;};for(let q=0;q<300;q++){const N=4+rn(12),ls=[];for(let i=0;i<N;i++){const pr=[];for(let k=rn(3);k-->0&&i;)pr.push((1+rn(i))+['FS','SS','FF','SF'][rn(4)]+['','+1ed','+2ed','+1d','+3h'][rn(5)]);ls.push('T|'+(rn(6)?(1+rn(6))+'d':(1+rn(3))+'ed')+'|'+pr.join(','));}
  for(const o of [{},{from:'finish',finish:D('2027-01-25')}]){const p=P(ls.join('\n'),o),s=E.schedule(p);p.tasks.forEach((t,i)=>{for(const l of t.preds){const x=s.R[s.idx.get(l.id)],a=l.t[0]=='F'?x.f:x.s,b=l.t[1]=='S'?s.R[i].s:s.R[i].f,c=l.el?a+l.lag:s.pc.add(a,l.lag);ok(b>=c||(!l.el&&s.pc.between(b,c)<=0),'実時刻 '+(o.from||'順')+l.t+l.lag+(l.el?'e':''));}ok(s.R[i].slack>=0,'余裕 '+(o.from||'順'));});}}}
{ // 完了した作業から担当を外しても実績は残る
 const p=P('A|10d||甲',{},[{name:'甲',rate:6000}]);E.setPct(p.tasks[0],E.schedule(p).R[0],100);E.unassign(p,p.tasks[0],p.res[0].id);const o=E.schedule(p).R[0];eq([o.aw/60,o.ac,o.pct],[80,480000,100],'完了後に外す');}
{ // 作業配分の形
 const p=P('A|10d||甲',{},[{name:'甲',rate:1000}]);p.tasks[0].asg[0].ct=2;let s=E.schedule(p),l=[...E.loads(s).values()][0];near(s.R[0].work/480,10,'配分しても総作業は同じ');near([...l.day.values()].reduce((a,b)=>a+b,0)/480,10,'配分の合計');ok([...l.day.values()][0]>[...l.day.values()][9]*5,'前倒し');E.setPct(p.tasks[0],s.R[0],50);s=E.schedule(p);near(s.R[0].aw/480,7.5,'前倒しなら半分の期間で4分の3');}
{ // 計算式
 const g=n=>({a:10,b:3,名:'x'})[n],f=x=>E.formula(x).run(g);eq([f('=[a]*[b]+2'),f('([a]-[b])/2'),f('IF([a]>5,"大","小")'),f('ROUND([a]/[b],1)'),f('[名]&"様"'),f('-[b]+MAX(1,[a])'),f('[a]/0'),f('[a]=10')],[32,3.5,'大',3.3,'x様',7,'','はい'],'計算式');for(const x of ['[a]+','FOO(1)','(1','1 2','IF(1,2)']){let e='';try{E.formula(x);}catch(q){e=q.message;}ok(e,'誤った式 '+x);}}
{ // 2つの変更を合わせる
 const b=P('A|1d||甲\nB|2d\nC|3d',{},[{name:'甲'}]),c=()=>JSON.parse(JSON.stringify(b)),m=c(),t=c();m.tasks[0].name='A2';m.tasks[1].dur=960;t.tasks[2].pct=50;t.tasks[2].as=1;t.manager='m';let r=E.merge(b,m,t);eq([r.clash.length,r.p.tasks[0].name,r.p.tasks[2].pct,r.p.manager],[0,'A2',50,'m'],'別々の変更は両方残る');t.tasks[0].name='A3';eq(E.merge(b,m,t).clash.length,1,'同じところの変更は知らせる');const n=c();n.tasks.splice(1,1);const k=c();k.tasks[0].name='Z';r=E.merge(b,n,k);eq([r.clash.length,r.p.tasks.length,r.p.tasks[0].name],[0,2,'Z'],'片方の削除');}
{ // 平準化で残った理由
 const p=P('A|2d||甲\nB|2d||甲',{},[{name:'甲'}]);p.tasks[0].con=p.tasks[1].con='MSO';p.tasks[0].cd=p.tasks[1].cd=T('2026-06-01',480);ok(/固定/.test(E.level(p).why.join()),'理由');}
// ===== 2回目の審査で見つかった不具合 =====
{ // 逆算の SS+経過日
 const p=P('A|1d\nB|0d|1SS+1ed',{from:'finish',finish:D('2027-01-25')}),s=E.schedule(p);ok(s.R[1].s-s.R[0].s>=1440,'SS+1経過日の逆算');}
{ // 休日を指定した終了制約
 const p=P('A|1d',{start:D('2027-01-18')});p.tasks[0].con='FNET';p.tasks[0].cd=T('2027-01-23',1020);let s=E.schedule(p);ok(s.R[0].f>=p.tasks[0].cd,'指定日以後に終了');p.tasks[0].con='MFO';s=E.schedule(p);ok(s.R[0].warn.length>0,'休日の指定日を知らせる');}
{ // 経過日タスクの実時間の余裕
 const p=P('打設|1d\n養生|1ed|1\n検査|1d|2',{start:D('2027-01-22')}),s=E.schedule(p);eq([s.R[1].real/60,s.R[1].crit,s.R[0].crit,s.R[2].crit],[39,false,true,true],'養生は39時間動かせる');}
{ // 基準計画は後の休暇で変わらない
 const p=P('A|10d||甲',{},[{name:'甲',rate:1000}]);let s=E.schedule(p);E.setBaseline(p,s,0,0);E.setPct(p.tasks[0],s.R[0],50);p.res[0].vac=[{f:D('2026-06-08'),t:D('2026-06-12')}];s=E.schedule(p);const e=E.evm(s,T('2026-06-05',1440)).tot;near(e.pv,40000,'休暇を足してもPVは同じ');near(e.spi,1,'SPI');ok(JSON.stringify(p.tasks[0].bl[0].q).length<200,'日別の内訳は小さい');}
{ // 単価の改定がある基準計画の日別費用
 const p=P('A|4d||甲',{},[{name:'甲',rate:1000,rates:[{f:D('2026-06-03'),rate:3000}]}]),s=E.schedule(p);E.setBaseline(p,s,0,0);near(E.evm(s,T('2026-06-02',1440)).tot.pv,16000,'改定前の計画値');}
{ // 完了の見込みは実際の組み直しと一致
 const p=P('A|2d\nB|10d|1SS');let s=E.schedule(p);E.setBaseline(p,s,0,0);E.setPct(p.tasks[0],s.R[0],50);E.setPct(p.tasks[1],s.R[1],20);s=E.schedule(p);const at=T('2026-06-02',1440),z=E.outlook(s,at);eq(E.iso(z.tot.f).slice(0,10),'2026-06-12','見込み完了');eq(E.forecast(s,0,at).hit,0,'影響なし');}
{ // 途中から参加した人の、参加前の休暇は数えない
 const p=P('A|10d||甲',{},[{name:'甲',rate:1000},{name:'乙',vac:[{f:D('2026-06-01'),t:D('2026-06-05')}]}]);let s=E.schedule(p),t=p.tasks[0];t.eff=true;E.setPct(t,s.R[0],50);E.assign(p,t,p.res[1].id,1);s=E.schedule(p);eq([E.dayISO(Math.min(...E.loads(s).get(p.res[1].id).day.keys())),fd(s,0)],['2026-06-08','2026-06-10T12:00'],'増員前の休暇');p.res[1].vac.push({f:D('2026-06-09'),t:D('2026-06-09')});s=E.schedule(p);eq(fd(s,0),'2026-06-11T12:00','参加後の休暇は数える');}
{ // 日程を決めている線：休日の丸め
 const p=P('A|1d\nB|1d|1FF+1ed',{start:D('2027-01-22')}),s=E.schedule(p);ok(s.drives(p.tasks[1].preds[0],1),'FF+1経過日');}
{ // 開始日を動かしても締切の制約は残る
 const p=P('A|3d',{start:D('2027-01-18')}),t=p.tasks[0];t.con='FNLT';t.cd=T('2027-01-27',1020);E.moveStart(t,T('2027-01-19',480));const s=E.schedule(p);eq([t.con,sd(s,0)],['FNLT','2027-01-19T08:00'],'締切の制約を維持');}
{ // 実績開始だけ入れた作業
 const p=P('A|3d');p.tasks[0].as=T('2026-06-01',480);let s=E.schedule(p);E.reschedule(p,s,T('2026-06-02',1440));s=E.schedule(p);eq([p.tasks[0].as,sd(s,0),fd(s,0)],[T('2026-06-01',480),'2026-06-01T08:00','2026-06-05T17:00'],'実績開始を守る');}
{ // 未達のマイルストーン
 const p=P('工事|1d\n運転開始|0d|1');E.setPct(p.tasks[0],E.schedule(p).R[0],100);const s=E.schedule(p);eq([s.tot.pct,s.tot.left],[100,1],'未完了の件数');}
{ // 名前の長音
 eq([E.z2h('クレーン'),E.z2h('ロー2'),E.z2h('ー２'),E.z2h('３−１')],['クレーン','ロー2','-2','3-1'],'長音');}
// ランダム：先行関係・余裕・総和の不変条件
let seed=7;const rnd=k=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%k;};
for(let q=0;q<150;q++){const N=5+rnd(40),ls=[];for(let i=0;i<N;i++){const pr=[];for(let k=rnd(3);k-->0&&i;)pr.push((1+rnd(i))+['FS','SS','FF','FS'][rnd(4)]+(rnd(3)?'':'+'+rnd(5)+'d'));ls.push('T|'+rnd(10)+'d|'+pr.join(',')+'|甲');}
 p=P(ls.join('\n'),{},[{name:'甲',rate:100,max:3}]);s=E.schedule(p);
 p.tasks.forEach((t,i)=>{const o=s.R[i];for(const l of t.preds){const x=s.R[s.idx.get(l.id)],a=l.t[0]=='F'?x.f:x.s,b=l.t[1]=='S'?o.s:o.f;ok(s.pc.between(a,b)>=l.lag,'依存を守る');ok(b>=s.pc.add(a,l.lag)||s.pc.between(b,s.pc.add(a,l.lag))===0,'依存を実時刻でも守る');}ok(o.slack>=0,'余裕は0以上');ok(o.free<=o.slack,'自由余裕<=総余裕');ok(s.pc.between(o.s,o.f)===t.dur,'期間');});
 ok(s.R.some(o=>o.crit),'クリティカルがある');
 // 余裕ぶん遅らせても完了日は変わらない
 const i=rnd(N),f0=s.tot.f;if(s.R[i].slack&&p.tasks[i].dur){const S0=s.R[i].s,L0=s.R[i].ls;p.tasks[i].lvl=L0-S0;const z=E.schedule(p);ok(s.pc.between(f0,z.tot.f)===0,'余裕の範囲');p.tasks[i].lvl=s.pc.next(s.pc.add(L0,480))-S0;ok(E.schedule(p).tot.f>f0,'余裕を超えると延びる');delete p.tasks[i].lvl;}
 {const r=E.level(p);eq(r.left,0,'平準化で超過0 '+q);const z=E.schedule(p);p.tasks.forEach((t,i)=>t.preds.forEach(l=>{const x=z.R[z.idx.get(l.id)];ok(z.pc.between(l.t[0]=='F'?x.f:x.s,l.t[1]=='S'?z.R[i].s:z.R[i].f)>=l.lag,'平準化後も依存を守る');}));}
 const p2=P(ls.join('\n'),{from:'finish',finish:D('2027-06-30')},[{name:'甲'}]),z=E.schedule(p2);p2.tasks.forEach((t,i)=>{for(const l of t.preds){const x=z.R[z.idx.get(l.id)],a=l.t[0]=='F'?x.f:x.s,b=l.t[1]=='S'?z.R[i].s:z.R[i].f;ok(z.pc.between(a,b)>=l.lag,'逆算でも依存を守る');}ok(z.R[i].slack>=0,'逆算の余裕');});ok(z.pc.between(z.tot.f,D('2027-06-30')*1440+1440)===0,'逆算の終了日');
}
{const N=1500,ls=[];for(let i=0;i<N;i++)ls.push('T|3d|'+(i>3?i-2:''));p=P(ls.join('\n'),{start:D('2020-01-06')});E.schedule(p);const a=Date.now();E.schedule(p);console.log('1500件の再計算',Date.now()-a,'ms');}
console.log(n+'件中 NG '+ng);process.exit(ng?1:0);
