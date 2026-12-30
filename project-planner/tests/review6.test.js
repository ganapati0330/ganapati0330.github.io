// 6回目の審査で見つかった不具合の再発防止。NODE_PATH に @xmldom/xmldom が必要
const {DOMParser}=require('@xmldom/xmldom'),E=require('../src/engine.js');let n=0,ng=0;
const eq=(a,b,m)=>{n++;const x=JSON.stringify(a),y=JSON.stringify(b);if(x!==y){ng++;console.log('NG',m,'\n  結果',x,'\n  期待',y);}},ok=(c,m)=>eq(!!c,true,m),near=(a,b,m,e)=>{n++;if(!(Math.abs(a-b)<=(e||0.5))){ng++;console.log('NG',m,a,'/',b);}};
const D=s=>E.parseDay(s),T=s=>E.fromISO(s),day=x=>E.iso(x).slice(0,10),P=(l,o,res)=>E.fromLines(Object.assign(E.newProject('t',D('2027-01-18')),o),l,res),A=[{name:'甲',rate:1000}],K=(p,i)=>{const o=E.schedule(p).R[i||0];return [o.aw,o.ac,o.work,o.cost];};let p,s,t,r;
// 【1】① 着手後の「指定日以後に終了」
p=P('検査|2d|\n輸送|3d|1');s=E.schedule(p);E.setPct(p.tasks[0],s.R[0],50);p.tasks[0].con='FNET';p.tasks[0].cd=T('2027-01-21T17:00:00');s=E.schedule(p);eq([day(s.R[0].f),day(s.R[1].f),s.R[0].warn.length],['2027-01-21','2027-01-26',0],'着手後のFNET');
// ② 開始だけ入れた0%、逆算
p=P('製造|5d|\n検査|2d|1FF\n輸送|2d|2');p.tasks[1].as=T('2027-01-18T08:00:00');s=E.schedule(p);eq([day(s.R[1].s),day(s.R[1].f),day(s.R[2].f),s.R[1].warn.length],['2027-01-18','2027-01-22','2027-01-26',0],'0%で開始だけ');
p=P('製造|3d|\n検査|2d|1FF\n出荷|2d|2',{from:'finish',finish:D('2027-01-26')});p.tasks[1].as=T('2027-01-18T08:00:00');for(const q of [0,50]){p.tasks[1].pct=q;s=E.schedule(p);eq([day(s.R[0].f),day(s.R[1].f),s.R[1].warn.length],['2027-01-22','2027-01-22',0],'逆算でもFFを守る '+q);}
// 【2】① つながりで空いた期間は、完了しても実績として残る
p=P('製造|4d|\n検査|2d|1FF|甲',{},[{name:'甲',rate:1000}]);p.res[0].rates=[{f:D('2027-01-21'),rate:2000}];t=p.tasks[1];t.as=T('2027-01-18T08:00:00');t.pct=50;s=E.schedule(p);near(s.R[1].cost,24000,'50%のときの総費用');E.asPlanned(p,s,D('2027-01-21')*1440+1440);eq([t.pct,K(p,1)[1],day(t.af)],[100,24000,'2027-01-21'],'完了しても費用は同じ');
p=P('製造|4d|\n検査|2d|1FF|甲',{},[{name:'甲',rate:1000}]);p.res[0].rates=[{f:D('2027-01-20'),rate:2000}];t=p.tasks[1];t.as=T('2027-01-18T08:00:00');s=E.schedule(p);near(s.R[1].cost,32000,'0%で開始だけ');E.setPct(t,s.R[1],100);near(K(p,1)[1],32000,'完了しても費用は同じ',1);
// ② 進捗の自動入力は分の単位
for(const [d,k] of [[250,2],[500,3],[250,246],[250,249]]){p=P('長期|'+d+'d||甲',{},A);s=E.schedule(p);E.asPlanned(p,s,s.pc.add(s.R[0].s,k*480));near(K(p)[0],k*480,d+'日のうち'+k+'日');}
// ③ 0%でも、手入力の実績が総工数の下限
p=P('審査|2d||甲',{},A);t=p.tasks[0];t.hw=480;const j=JSON.stringify(t);eq(E.setWork(p,t,240),0,'8時間の実績に4時間は入らない');eq(JSON.stringify(t),j,'何も変えない');eq(E.setWork(p,t,1200),true);near(K(p)[2],1200,'入れたとおり');near(K(p)[0],480);
// ④ 使用料は時間に比例しない
p=P('設計|5d||甲',{},[{name:'甲',rate:1000,use:12000}]);t=p.tasks[0];E.setPct(t,E.schedule(p).R[0],100);t.hw=3000;near(K(p)[1],62000,'使用料12,000円＋50時間');
// ⑤ 前倒しの担当を外して戻す
p=P('設計|10d||甲',{},[{name:'甲',rate:1000,use:12000}]);t=p.tasks[0];t.asg[0].ct=2;for(const ty of ['units','work','dur']){t=JSON.parse(JSON.stringify(p.tasks[0]));const q=E.copy?E.copy(p):JSON.parse(JSON.stringify(p));t=q.tasks[0];t.type=ty;E.setPct(t,E.schedule(q).R[0],50);const a=K(q);E.unassign(q,t,q.res[0].id);E.assign(q,t,q.res[0].id,1);const b=K(q);for(let i=0;i<4;i++)near(b[i],a[i],'外して戻しても同じ '+ty+i,1);}
// ⑥ 平準化は、外した担当の終わった分も数える
p=P('済み|2d||甲\n別|2d||甲',{},A);E.setPct(p.tasks[0],E.schedule(p).R[0],100);E.unassign(p,p.tasks[0],p.res[0].id);eq([...E.loads(E.schedule(p)).values()][0].over.size,2);r=E.level(p);eq([r.left,day(E.schedule(p).R[1].s)],[0,'2027-01-20'],'超過を解消');
// 【4】基準からの遅れを生んだ作業
p=P('製造|3d|\n検査|2d|1\n輸送|1d|2\n事務|1d|');E.setBaseline(p,E.schedule(p),0,p.start);p.bl=0;p.tasks[0].dur=5*480;s=E.schedule(p);eq([0,1,2,3].map(i=>E.cause(s,i)),[960,0,0,0],'延びた作業だけに2日');E.setPct(p.tasks[0],s.R[0],100);eq(E.cause(E.schedule(p),0),960,'終わっていても同じ');
p=P('製造|3d|\n検査|2d|1');E.setBaseline(p,E.schedule(p),0,p.start);p.bl=0;p.tasks[0].con='SNET';p.tasks[0].cd=T('2027-01-20T08:00:00');s=E.schedule(p);eq([0,1].map(i=>E.cause(s,i)),[960,0],'始まりの遅れ');
// 【5】③ 基準の日別は、今の実績に左右されない
p=P('設計|10d||甲',{},A);E.setBaseline(p,E.schedule(p),0,p.start);p.bl=0;t=p.tasks[0];E.setPct(t,E.schedule(p).R[0],100);t.hw=5400;{const x=E.toXML(p),a=x.match(/<Assignment>.*?<\/Assignment>/s)[0];let w=0,c=0;a.replace(/<TimephasedData>(.*?)<\/TimephasedData>/gs,(m,z)=>{const ty=+z.match(/<Type>(\d+)/)[1],v=z.match(/<Value>([^<]*)/)[1];if(ty===4){const h=v.match(/PT(\d+)H(\d+)M(\d+)S/);w+=h[1]*60+ +h[2]+h[3]/60;}if(ty===5)c+=+v/100;});near(w,4800,'基準の作業 '+w,2);near(c,80000,'基準の費用',2);}
// Excel
const H=['番号','WBS','タスク名','期間','開始','終了','先行','進捗','担当','作業時間','固定費','総費用','実績費用','期限','制約','制約日','優先度','備考'],sheets=p=>{const s=E.schedule(p),d=x=>x==null?'':E.dayISO(E.dayOf(x)).replace(/-/g,'/');const S={'タスク':[H].concat(p.tasks.map((t,i)=>{const o=s.R[i];return [i+1,o.wbs,t.name,E.fmtDur(t.dur,s.per),d(o.s),d(o.f),E.fmtPreds(t,id=>s.idx.get(id)+1,s.per),o.pct+'%',t.asg.filter(a=>a.e==null).map(a=>s.resBy.get(a.r).name+(a.u===1?'':'['+a.u*100+'%]')).join(', '),o.work/60,t.fix||'',o.cost,o.ac,d(t.dl),'','',t.prio,t.note||''].map(String);})),'資源':[['名前','種類','グループ','上限','単価','残業単価','使用ごとの費用','単位']].concat(p.res.map(r=>[r.name,'人・機械','','100%',String(r.rate),'','0',''])),'割当':[['番号','資源','割当','参加（日）','終わり（日）','残業（時間）','配分']].concat(...p.tasks.map((t,i)=>t.asg.map(a=>[String(i+1),s.resBy.get(a.r).name,a.u*100+'%','','','',''])))};if(p.res.some(r=>r.rates))S['単価の改定']=[['資源','適用日','単価']].concat(...p.res.map(r=>(r.rates||[]).map(x=>[r.name,E.dayISO(x.f),String(x.rate)])));return S;};
const edit=(p,f)=>{const S=sheets(p),q=JSON.parse(JSON.stringify(S));q[E.REST]=E.stampRows(p,S);f(q);return E.unstampRows(q,'x',D('2027-01-18'));};
p=P('点検|2d||甲\n報告|2d|1|甲',{},A);E.setPct(p.tasks[0],E.schedule(p).R[0],100);r=edit(p,q=>{q['タスク'][1][3]='3日';});eq([r.p.tasks[0].pct,K(r.p)[0],day(r.p.tasks[0].af)],[100,1440,'2027-01-20'],'終わった作業の期間');ok(/終わった分の実績が変わりました/.test(r.warns[0])&&/16時間 → 24時間/.test(r.warns[0]),'実績の変化を知らせる '+r.warns[0]);eq(r.log,['点検：期間　2日 → 3日']);
p=P('点検|2d||甲',{},A);p.cals[0].shifts=[[540,720],[780,1020]];p.tasks[0].dur=840;r=edit(p,q=>{q['タスク'].push(['2','','片付け','1日','','','1','','乙']);});s=E.schedule(r.p);eq([r.p.tasks[1].dur,s.R[1].work,s.resBy.get(r.p.tasks[1].asg[0].r).name,r.p.res.length],[420,420,'乙',2],'7時間の暦で行を足し、担当も加える');
p=P('点検|2d||甲',{},A);r=edit(p,q=>{q['割当'][1][2]='50%';q['割当'][1][5]='2';});s=E.schedule(r.p);eq([s.R[0].work,r.log.length],[1080,2],'率と残業を同時に変える');
r=edit(p,q=>{q['割当'].splice(1,1);});eq(r.p.tasks[0].asg.length,0,'割当の行を消す');r=edit(p,q=>{q['資源'].push(['乙','人・機械','','100%','500','','0','']);q['割当'].push(['1','乙','100%','','','','']);});eq(r.p.tasks[0].asg.length,2,'割当の行を足す');
p=P('点検|2d||甲',{},A);p.res[0].rates=[{f:D('2027-01-19'),rate:2000}];near(K(p)[3],24000);r=edit(p,q=>{q['単価の改定'][1][2]='3000';});near(K(r.p)[3],32000,'単価の改定');eq(r.cnt,1);
r=edit(p,q=>{q['タスク'].push(['2','','済み','1日','','','','100%','甲']);});ok(r.p.tasks[1].pct===100&&r.p.tasks[1].af!=null&&r.p.tasks[1].as!=null,'終わった行を足す');
console.log(n+'件中 NG '+ng);process.exit(ng?1:0);
