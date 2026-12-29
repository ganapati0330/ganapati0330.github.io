// 3回目の審査で見つかった不具合の再発防止。NODE_PATH に @xmldom/xmldom が必要
const {DOMParser}=require('@xmldom/xmldom'),E=require('../src/engine.js');let n=0,ng=0;
const plain=p=>E.toXML(p).replace(/<!--[^>]*-->/,''); // 復元用の控えを除き、ふつうの読み取りを検査する
const eq=(a,b,m)=>{n++;const x=JSON.stringify(a),y=JSON.stringify(b);if(x!==y){ng++;console.log('NG',m,'\n  結果',x,'\n  期待',y);}},ok=(c,m)=>eq(!!c,true,m),near=(a,b,m,e)=>{n++;if(!(Math.abs(a-b)<=(e||0.5))){ng++;console.log('NG',m,a,'/',b);}};
const D=s=>E.parseDay(s),T=s=>E.fromISO(s),I=x=>E.iso(x).slice(0,16),P=(l,o,res)=>E.fromLines(Object.assign(E.newProject('t',D('2026-06-01')),o),l,res);
const xml=(p,r)=>E.fromXML(new DOMParser().parseFromString(plain(p),'text/xml').documentElement,r||{});let p,s,r;
// 【1】① 担当の休みと FF / SF
for(const t of ['FF','SF']){p=P('養生|2ed\n判定|1d|1'+t+'|甲',{start:D('2027-01-25')},[{name:'甲'}]);p.res[0].vac=[{f:D('2027-01-26'),t:D('2027-01-26')}];s=E.schedule(p);const at=t==='FF'?s.R[0].f:s.R[0].s;ok(s.R[1].f>=at,t+' 休みをまたいで先行より前に終わらない '+I(s.R[1].f)+' '+I(at));}
// 境目の総当たり：実時刻でも満たす（稼働日の先行は、前日の終わりと翌朝の始まりを同じとみなす）
for(const t of ['FF','SF','FS','SS'])for(let v=0;v<6;v++)for(const el of [0,1])for(let d=1;d<4;d++){p=P('A|'+(el?'2ed':'2d')+'\nB|'+d+'d|1'+t+'|甲',{start:D('2027-01-25')},[{name:'甲'}]);p.res[0].vac=[{f:D('2027-01-25')+v,t:D('2027-01-25')+v+(v%2)}];s=E.schedule(p);const a=t[0]==='F'?s.R[0].f:s.R[0].s,b=t[1]==='S'?s.R[1].s:s.R[1].f;ok(el?b>=a:s.pc.between(b,a)<1&&(b>=a||a-b<=15*60*4+3000),t+' v'+v+' el'+el+' d'+d);}
// 【1】② 始めたが0%の作業を先へ送ったあと
p=P('作業|1d|');s=E.schedule(p);p.tasks[0].as=T('2026-06-01T08:00:00');s=E.schedule(p);E.reschedule(p,s,D('2026-06-02')*1440+1440);s=E.schedule(p);eq([I(s.R[0].f),s.R[0].slack,s.R[0].crit],['2026-06-03T17:00',0,true],'唯一の作業に余裕は出ない');
E.setPct(p.tasks[0],s.R[0],50);s=E.schedule(p);eq([I(s.R[0].s),I(s.R[0].f),s.R[0].crit],['2026-06-01T08:00','2026-06-03T12:00',true],'50%にしても残りは再開日から');
// 【2】① 完了後に外して戻す
p=P('計画|10d||甲',{},[{name:'甲',rate:6000},{name:'材',kind:'mat',rate:50000}]);p.tasks[0].asg.push({r:p.res[1].id,u:1});s=E.schedule(p);E.setPct(p.tasks[0],s.R[0],100);const rec=()=>{const x=E.schedule(p).R[0];return [x.aw,x.ac,x.work,x.cost];},w0=rec();eq(w0,[4800,530000,4800,530000],'元の実績');
for(const k of [0,1]){E.unassign(p,p.tasks[0],p.res[k].id);eq(rec(),w0,'外しても残る '+k);ok(E.assign(p,p.tasks[0],p.res[k].id,1),'戻せる');eq(rec(),w0,'戻しても増えない '+k);}
p.res.push(E.newRes({name:'乙',rate:1000}));eq(E.assign(p,p.tasks[0],p.res[2].id,1),false,'終わった作業へは、断りなく実績を足さない');eq(rec(),w0,'増えない');ok(E.assign(p,p.tasks[0],p.res[2].id,1,true));eq(rec()[1],610000,'選んだときだけ足す');
// 途中で材料を外す・足す
p=P('打設|10d||甲',{},[{name:'甲',rate:1000},{name:'材',kind:'mat',rate:100}]);p.tasks[0].asg.push({r:p.res[1].id,u:400});s=E.schedule(p);E.setPct(p.tasks[0],s.R[0],25);let a0=E.schedule(p).R[0].ac;E.unassign(p,p.tasks[0],p.res[1].id);near(E.schedule(p).R[0].ac,a0,'途中で材料を外しても、使った分は残る');E.assign(p,p.tasks[0],p.res[1].id,400);near(E.schedule(p).R[0].ac,a0,'戻しても変わらない');near(E.schedule(p).R[0].cost,120000,'総額も元どおり');
p.res.push(E.newRes({name:'新材',kind:'mat',rate:100}));E.assign(p,p.tasks[0],p.res[2].id,100);near(E.schedule(p).R[0].ac,a0,'途中で足した材料は、過去の費用にならない');E.setPct(p.tasks[0],E.schedule(p).R[0],100);near(E.schedule(p).R[0].ac,130000,'終われば全額');
// 【2】② 配分形と実績。どの編集をしても、終わった分は動かない
for(const ct of [0,1,2,3,4,5,6,7])for(const ty of ['work','units','dur'])for(const pc of [10,33,50,75])for(const op of ['units','dur','work','assign','un','twice']){p=P('設計|10d||甲',{},[{name:'甲',rate:1000},{name:'乙',rate:2000}]);const t=p.tasks[0];t.type=ty;if(ct)t.asg[0].ct=ct;s=E.schedule(p);E.setPct(t,s.R[0],pc);const b=E.schedule(p).R[0],tot=b.work;
 if(op==='units')E.setUnits(p,t,t.asg[0],0.5);else if(op==='dur')E.setDur(p,t,7200);else if(op==='work')E.setWork(p,t,6000);else if(op==='assign')E.assign(p,t,p.res[1].id,1);else if(op==='un')E.unassign(p,t,t.asg[0]);else{E.setUnits(p,t,t.asg[0],0.5);E.setDur(p,t,t.dur+2400);E.setUnits(p,t,t.asg.find(x=>x.e==null),2);}
 const c=E.schedule(p),k=c.R[0],m='配分'+ct+' '+ty+' '+pc+'% '+op;near(k.aw,b.aw,m+' 実績時間',2);near(k.ac,b.ac,m+' 実績費用',40);if(ty==='work'&&op==='units')near(k.work,tot,m+' 総工数',4);if(op==='work'&&ty!=='x')near(k.work,6000,m+' 指定の工数',12);const l=E.loads(c);let q=0;for(const x of l.values())q+=x.work;near(q,k.work,m+' 日別の合計',3);}
// 作業時間でみた PV
p=P('設計|10d||甲',{},[{name:'甲',rate:1000}]);p.tasks[0].asg[0].ct=2;p.evb='work';s=E.schedule(p);E.setBaseline(p,s,0,p.start);s=E.schedule(p);near(E.evm(s,D('2026-06-05')*1440+1440).tot.pv,3600,'配分形どおりの作業時間のPV',2);
// 【2】③ 平準化：優先度1000の前にある準備
p=P('準備|1d||乙\n重要|1d|1|甲\n雑務|1d||甲\n前|1d||丙\n最後|2d|2|丙',{},[{name:'甲'},{name:'乙'},{name:'丙'}]);p.tasks[2].con='SNET';p.tasks[2].cd=T('2026-06-02T08:00:00');p.tasks[1].prio=1000;p.tasks[0].prio=100;let f0=E.schedule(p).tot.f;r=E.level(p,{slack:true});s=E.schedule(p);eq([r.left,s.tot.f===f0],[0,true],'雑務をずらして解消 '+JSON.stringify(r));
// 【2】④ 手で直した実績を担当別にも
p=P('設計|10d||甲',{},[{name:'甲',rate:1000}]);s=E.schedule(p);E.setPct(p.tasks[0],s.R[0],100);p.tasks[0].hw=5400;s=E.schedule(p);eq([s.R[0].aw,E.loads(s).get(p.res[0].id).aw,E.loads(s).get(p.res[0].id).work],[5400,5400,4800],'資源の実績と計画を分ける');
// 【5】① 途中増員のあと、どの達成率でも往復できる
for(const at of [25,50])for(const to of [25,50,60,75,90,100])for(const ct of [0,2]){if(to<at)continue;p=P('作業|8d||甲',{},[{name:'甲',rate:1000},{name:'乙',rate:2000}]);const t=p.tasks[0];t.type='dur';if(ct)t.asg[0].ct=ct;s=E.schedule(p);E.setPct(t,s.R[0],at);E.assign(p,t,p.res[1].id,1);E.setPct(t,E.schedule(p).R[0],to);const a=E.schedule(p),q=xml(p),b=E.schedule(q),m='増員 '+at+'→'+to+' 形'+ct;for(const k of ['work','cost','aw','ac'])near(b.R[0][k],a.R[0][k],m+' '+k,k==='work'||k==='aw'?3:90);eq(I(b.R[0].f),I(a.R[0].f),m);const L=x=>[...E.loads(x).values()].map(l=>[...l.day].map(d=>[d[0],Math.round(d[1]/10)]));if(!ct)eq(L(b),L(a),m+' 日別');}
// 【5】② 固定しても作業時間と費用は変わらない
p=P('点検|2d||甲',{},[{name:'甲',rate:1000}]);E.pin(p,[{id:1,s:T('2026-06-01T08:00:00'),f:T('2026-06-05T17:00:00')}]);s=E.schedule(p);eq([I(s.R[0].f),s.R[0].work,Math.round(s.R[0].cost)],['2026-06-05T17:00',960,16000],'固定後');q_=xml(p);s=E.schedule(q_);eq([I(s.R[0].f),Math.round(s.R[0].cost)],['2026-06-05T17:00',16000],'固定後の往復');
// 【5】③ 単価の改定・配分形の PV が往復で変わらない
for(const [ct,rates,work] of [[0,[{f:D('2026-06-02'),rate:2000}],0],[2,null,1],[2,null,0],[1,[{f:D('2026-06-04'),rate:3000}],0]]){p=P('設計|10d||甲\n確認|3d|1|甲\n待ち|2d|2',{},[{name:'甲',rate:1000}]);if(ct)p.tasks[0].asg[0].ct=ct;if(rates)p.res[0].rates=rates;if(work)p.evb='work';E.setBaseline(p,E.schedule(p),0,p.start);const q=xml(p);if(work)q.evb='work';const a=E.schedule(p),b=E.schedule(q);for(let d=0;d<22;d++){const x=(D('2026-06-01')+d)*1440+1440;near(E.evm(b,x).tot.pv,E.evm(a,x).tot.pv,'PV 形'+ct+' '+d+'日目',work?3:60);}}
// 【5】④⑤ 書き方の違いと、そろわない基準計画
{const x=plain(P('A|1d|')).replace('</Task>','<Baseline><Number>0</Number><Start>2026-06-01T08:00:00</Start></Baseline></Task>').replace(/(<Task>.*?<Finish>)2026-06-01T17:00:00/s,'$12026-06-02T08:00:00');r={};E.fromXML(new DOMParser().parseFromString(x,'text/xml').documentElement,r);eq([r.diff.length,r.near.length],[0,1],'書き方だけの違いも数える');ok(r.lost.some(z=>/基準計画/.test(z)),'欠けた基準計画を知らせる '+r.lost);}
// 【6】② 合わせた結果の検査
{const b=P('A|1d|\nB|1d|\nC|1d|'),m=JSON.parse(JSON.stringify(b)),t=JSON.parse(JSON.stringify(b));m.tasks[1].preds=[{id:1,t:'FS',lag:0}];t.tasks[0].preds=[{id:2,t:'FS',lag:0}];r=E.merge(b,m,t);ok(!r.p&&/循環/.test(r.clash.join()),'循環になる合わせ方をしない');t.tasks[0].preds=[];t.tasks[0].name='A2';ok(E.merge(b,m,t).p,'ふつうは合わせられる');
 const t2=JSON.parse(JSON.stringify(b)),m2=JSON.parse(JSON.stringify(b));t2.tasks[1].lv=1;m2.tasks[1].preds=[{id:1,t:'FS',lag:0}];r=E.merge(b,m2,t2);ok(!r.p&&/親子/.test(r.clash.join()),'親子のつながりになる合わせ方をしない');}
console.log(n+'件中 NG '+ng);process.exit(ng?1:0);
