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
// ランダム：先行関係・余裕・総和の不変条件
let seed=7;const rnd=k=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%k;};
for(let q=0;q<150;q++){const N=5+rnd(40),ls=[];for(let i=0;i<N;i++){const pr=[];for(let k=rnd(3);k-->0&&i;)pr.push((1+rnd(i))+['FS','SS','FF','FS'][rnd(4)]+(rnd(3)?'':'+'+rnd(5)+'d'));ls.push('T|'+rnd(10)+'d|'+pr.join(',')+'|甲');}
 p=P(ls.join('\n'),{},[{name:'甲',rate:100,max:3}]);s=E.schedule(p);
 p.tasks.forEach((t,i)=>{const o=s.R[i];for(const l of t.preds){const x=s.R[s.idx.get(l.id)],a=l.t[0]=='F'?x.f:x.s,b=l.t[1]=='S'?o.s:o.f;ok(s.pc.between(a,b)>=l.lag,'依存を守る');}ok(o.slack>=0,'余裕は0以上');ok(o.free<=o.slack,'自由余裕<=総余裕');ok(s.pc.between(o.s,o.f)===t.dur,'期間');});
 ok(s.R.some(o=>o.crit),'クリティカルがある');
 // 余裕ぶん遅らせても完了日は変わらない
 const i=rnd(N),f0=s.tot.f;if(s.R[i].slack){p.tasks[i].lvl=s.R[i].slack;const z=E.schedule(p);ok(s.pc.between(f0,z.tot.f)===0,'余裕の範囲');p.tasks[i].lvl+=480;ok(E.schedule(p).tot.f>f0,'余裕を超えると延びる');delete p.tasks[i].lvl;}
 {const r=E.level(p);eq(r.left,0,'平準化で超過0 '+q);const z=E.schedule(p);p.tasks.forEach((t,i)=>t.preds.forEach(l=>{const x=z.R[z.idx.get(l.id)];ok(z.pc.between(l.t[0]=='F'?x.f:x.s,l.t[1]=='S'?z.R[i].s:z.R[i].f)>=l.lag,'平準化後も依存を守る');}));}
 const p2=P(ls.join('\n'),{from:'finish',finish:D('2027-06-30')},[{name:'甲'}]),z=E.schedule(p2);p2.tasks.forEach((t,i)=>{for(const l of t.preds){const x=z.R[z.idx.get(l.id)],a=l.t[0]=='F'?x.f:x.s,b=l.t[1]=='S'?z.R[i].s:z.R[i].f;ok(z.pc.between(a,b)>=l.lag,'逆算でも依存を守る');}ok(z.R[i].slack>=0,'逆算の余裕');});ok(z.pc.between(z.tot.f,D('2027-06-30')*1440+1440)===0,'逆算の終了日');
}
{const N=1500,ls=[];for(let i=0;i<N;i++)ls.push('T|3d|'+(i>3?i-2:''));p=P(ls.join('\n'),{start:D('2020-01-06')});E.schedule(p);const a=Date.now();E.schedule(p);console.log('1500件の再計算',Date.now()-a,'ms');}
console.log(n+'件中 NG '+ng);process.exit(ng?1:0);
