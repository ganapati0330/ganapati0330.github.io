// 4回目の審査で見つかった不具合の再発防止と、操作を続けて行ったときの検査。NODE_PATH に @xmldom/xmldom が必要
const {DOMParser}=require('@xmldom/xmldom'),E=require('../src/engine.js');let n=0,ng=0;
const eq=(a,b,m)=>{n++;const x=JSON.stringify(a),y=JSON.stringify(b);if(x!==y){ng++;if(ng<40)console.log('NG',m,'\n  結果',x,'\n  期待',y);}},ok=(c,m)=>eq(!!c,true,m),near=(a,b,m,e)=>{n++;if(!(Math.abs(a-b)<=(e||0.5))){ng++;if(ng<40)console.log('NG',m,a,'/',b);}};
const D=s=>E.parseDay(s),T=s=>E.fromISO(s),I=x=>E.iso(x).slice(0,16),P=(l,o,res)=>E.fromLines(Object.assign(E.newProject('t',D('2026-06-01')),o),l,res),dom=x=>new DOMParser().parseFromString(x,'text/xml').documentElement;
const plain=p=>E.toXML(p).replace(/<!--[^>]*-->/,''),xml=(p,r)=>E.fromXML(dom(plain(p)),r||{}),K=p=>{const o=E.schedule(p).R[0];return [o.aw,o.ac,o.work,o.cost];};let p,s,r,t;
// 【1】着手後の FF、逆算の目標超過、土曜に働けるタスク
p=P('製造|2d|\n検査|2d|1FF',{start:D('2027-01-18')});s=E.schedule(p);for(const k of [0,1])E.setPct(p.tasks[k],s.R[k],50);E.setDur(p,p.tasks[0],1920);s=E.schedule(p);eq([I(s.R[1].f),I(s.R[1].s),s.R[1].warn.length],['2027-01-21T17:00','2027-01-18T08:00',0],'始まった検査の残りは、製造の終わりに合わせる');
{p=P('製造|2d|\n検査|2d|1FF\n輸送|3d|2',{start:D('2027-01-18')});s=E.schedule(p);for(const k of [0,1])E.setPct(p.tasks[k],s.R[k],50);E.setDur(p,p.tasks[0],1920);eq(I(E.schedule(p).tot.f),'2027-01-26T17:00','後ろの輸送まで動く');}
p=P('搬入|1d|',{from:'finish',finish:D('2027-01-25')});p.tasks[0].con='SNET';p.tasks[0].cd=T('2027-01-26T08:00:00');s=E.schedule(p);eq([I(s.R[0].f),s.R[0].slack,s.R[0].crit],['2027-01-26T17:00',-480,true],'目標日を超えたら余裕はマイナス');ok(s.R[0].warn.some(x=>/目標日/.test(x)),'知らせる');
p=P('搬入|1d|',{start:D('2027-01-18')});p.cals.push({id:'sat',name:'土曜も',week:[0,1,1,1,1,1,1],shifts:[[480,720],[780,1020]],ex:[]});p.tasks[0].cal='sat';p.tasks[0].con='SNET';p.tasks[0].cd=T('2027-01-22T08:00:00');s=E.schedule(p);eq(I(E.outlook(s,D('2027-01-22')*1440+1440).R[0].f),'2027-01-23T17:00','土曜に働ける作業は土曜から');
// 【2】使うたびの費用・材料・残業・配分
const mk=(o)=>{p=P('設計|10d||甲',{},[{name:'甲',rate:1000,use:o.use||0},{name:'材',kind:'mat',rate:12000},{name:'輸送',kind:'cost'}]);t=p.tasks[0];t.type=o.type||'work';if(o.ct)t.asg[0].ct=o.ct;if(o.ot)t.asg[0].ot=o.ot;if(o.mat)t.asg.push({r:p.res[1].id,u:o.mat});if(o.fix)t.fix=o.fix;s=E.schedule(p);E.setPct(t,s.R[0],50);return K(p);};
let a=mk({ct:2,use:12000});eq(a,[3600,66000,4800,92000],'元の実績');E.assign(p,t,p.res[2].id,0);const q0=K(p);a.forEach((x,i)=>near(q0[i],x,'0円の費用を足しても変わらない '+i));
a=mk({mat:10});E.setUnits(p,t,t.asg[0],.5);near(K(p)[1],a[1],'率を下げても材料の実績は同じ');near(K(p)[3],a[3],'材料の総額も同じ');E.setPct(t,E.schedule(p).R[0],100);near(K(p)[1],a[3],'終われば全額');
a=mk({ot:480});E.setUnits(p,t,t.asg[0],.5);near(K(p)[0],a[0],'残業の実績も同じ');near(K(p)[2],a[2],'残業を含む総工数も同じ');
a=mk({});E.setCT(t,t.asg[0],2);near(K(p)[0],2400,'形を変えても、終わった分は同じ');near(K(p)[2],4800,'総工数も同じ');
a=mk({fix:100000});E.setDur(p,t,9600);near(K(p)[1],a[1],'期間を延ばしても固定費の実績は同じ');eq(E.setFix(t,40000),0,'使った額より小さい固定費は受け付けない');ok(E.setFix(t,200000));near(K(p)[1],a[1],'固定費を増やしても使った分は同じ');
a=mk({});eq(E.setWork(p,t,1200),0,'実績より少ない総工数は受け付けない');eq(K(p),a,'何も変わらない');
// 【2】⑤ 余裕を先に見れば解ける場合を知らせる
p=P('甲1|2d||甲\n後|6d|1|乙\n甲2|2d||甲\n待|1d|3|丙',{},[{name:'甲'},{name:'乙'},{name:'丙'}]);p.tasks[2].prio=800;r=E.level(p,{slack:true});if(r.left)ok(r.alt===0,'代わりの順番を知らせる '+JSON.stringify(r));else ok(true);
// 【5】材料の途中追加（控えを使わない読み取りで）
for(const at of [25,50])for(const to of [50,75,100])for(const k of [1,2]){mk({type:'units'});E.setPct(t,E.schedule(p).R[0],at);E.assign(p,t,p.res[k].id,k===1?10:90000);E.setPct(t,E.schedule(p).R[0],to);const x=K(p),y=K(xml(p));x.forEach((v,i)=>near(y[i],v,`途中で足した${k===1?'材料':'費用'} ${at}→${to} [${i}]`,60));}
// 控えつきのファイルは、書き出したままならすべて同じ。1文字でも変わればふつうに読む
{mk({ct:2,use:500,mat:3,ot:60});E.setUnits(p,t,t.asg[0],.5);p.res[0].vac=[{f:D('2026-06-03'),t:D('2026-06-04')}];t.hw=5000;const x=E.toXML(p);r={};const q=E.fromXML(dom(x),r),J=z=>JSON.stringify(E.validate(Object.assign(JSON.parse(JSON.stringify(z)),{id:'x'})));eq(J(q),J(p),'書き出したままなら完全に同じ');ok(r.exact);r={};const q2=E.fromXML(dom(x.replace('設計','設計2')),r);ok(!r.exact&&q2.tasks[0].name==='設計2','書き換えたら表の側を読む');r={};E.fromXML(dom(x.replace(/project-planner (\w+) (\w+) (.{40})/,'project-planner $1 $2 '+'A'.repeat(40))),r);ok(!r.exact,'壊れた控えは使わない');}
// 操作を続けて行っても、進捗以外の編集で実績は動かない。使うたびの費用は1回。日別の合計は総工数と一致。XML でも工数と費用が残る
let seed=20261230,told=0;const rnd=k=>{seed=seed+0x6D2B79F5|0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,61|x)^x;return Math.floor(((x^x>>>14)>>>0)/4294967296*k);},cov={ct:0,ot:0,fix:0,mat:0,use:0,split:0,hw:0,join:0};
for(let c=0;c<1500;c++){p=P('作業|'+(4+rnd(12))+'d||甲',{},[{name:'甲',rate:1000,use:rnd(2)*5000},{name:'乙',rate:2000,use:rnd(2)*3000},{name:'材',kind:'mat',rate:500,use:rnd(2)*700},{name:'費',kind:'cost'},{name:'丙',rate:1500}]);t=p.tasks[0];t.type=['units','dur','work'][rnd(3)];t.eff=!!rnd(2);if(rnd(2))t.asg[0].ct=1+rnd(7);if(rnd(3)===0)t.asg[0].ot=120;if(rnd(2))t.fix=30000;if(rnd(2))t.asg.push({r:p.res[2].id,u:20});if(rnd(3)===0)t.splits=[[960,960]];const log=[];if(t.asg[0].ct)cov.ct++;if(t.asg[0].ot)cov.ot++;if(t.fix)cov.fix++;if(t.asg.length>1)cov.mat++;if(p.res[0].use)cov.use++;if(t.splits)cov.split++;
 for(let k=0;k<8;k++){s=E.schedule(p);const b=K(p),lv=t.asg.filter(x=>x.e==null),g=lv[rnd(Math.max(1,lv.length))],op=rnd(10);let prog=false;
  if(op===0||k===0){delete t.hw;E.setPct(t,s.R[0],Math.min(95,Math.max(t.pct+rnd(30),5)));prog=true;log.push('pct'+t.pct.toFixed(1));}
  else if(op===1&&g){const w=p.res.find(x=>x.id===g.r).kind==='work',u=w?[.5,1,2][rnd(3)]:g.u*(1+rnd(2));if(!(w||u))continue;E.setUnits(p,t,g,u);log.push('units'+u);}
  else if(op===2){E.setDur(p,t,t.dur+480*(rnd(5)-1));log.push('dur');}
  else if(op===3){E.setWork(p,t,b[2]*(1+rnd(3)*.3));log.push('work');}
  else if(op===4){const x=p.res[rnd(5)];if(E.assign(p,t,x.id,x.kind==='work'?1:x.kind==='mat'?10:4000)!==false)cov.join++;log.push('assign '+x.name);}
  else if(op===5&&g&&lv.length>1){E.unassign(p,t,g);log.push('un '+p.res.find(x=>x.id===g.r).name);}
  else if(op===6&&g&&p.res.find(x=>x.id===g.r).kind==='work'){E.setCT(t,g,rnd(8));log.push('ct');}
  else if(op===7&&g&&p.res.find(x=>x.id===g.r).kind==='work'){E.setOT(t,g,60*(1+rnd(5)));log.push('ot');}
  else if(op===9&&t.pct>0&&t.hw==null&&rnd(4)===0){t.hw=Math.round(b[0]*1.1);prog=true;cov.hw++;log.push('hw');}
  else if(op===8){E.setFix(t,10000*(1+rnd(9)));log.push('fix');}else continue;
  const z=K(p),m='連続'+c+' '+log.join('>');if(!prog&&b[0]>0){near(z[0],b[0],m+' 実績時間',3);near(z[1],b[1],m+' 実績費用',80);}ok(z[2]>=z[0]-3&&z[3]>=z[1]-80,m+' 総量は実績以上 '+z);let q=0;for(const l of E.loads(E.schedule(p)).values())q+=l.work;if(t.hw==null)near(q,z[2],m+' 日別の合計',5);if(ng>25)break;}
 if(ng>25)break;const rp={},x=K(p),y=K(xml(p,rp));if(rp.vals.length){told++;continue;}near(y[2],x[2],'連続'+c+' XML 工数 '+log.join('>'),Math.max(12,x[2]*.004));near(y[3],x[3],'連続'+c+' XML 費用 '+log.join('>'),Math.max(400,x[3]*.006));near(y[1],x[1],'連続'+c+' XML 実績費用',100);
 delete t.hw;E.setPct(t,E.schedule(p).R[0],100);const f=K(p);near(f[0],f[2],'連続'+c+' 終われば実績＝総量',3);near(f[1],f[3],'連続'+c+' 終われば実績費用＝総費用 '+log.join('>'),80);}
for(const k in cov)ok(cov[k]>=100,'条件ごとの件数 '+k+' '+cov[k]);console.log('条件ごとの件数',JSON.stringify(cov));ok(told<=75,'違いを知らせた数 '+told);console.log('連続操作1,500通りのうち、違いを知らせて読んだもの',told);console.log(n+'件中 NG '+ng);process.exit(ng?1:0);
