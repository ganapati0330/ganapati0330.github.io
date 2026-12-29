// node tests/mpxj_make.js 出力先 … 比較用の工程を作る
const fs=require('fs'),vm=require('vm'),path=require('path'),ctx={module:{},console};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/engine.js'),'utf8'),ctx);const E=ctx.module.exports,out=process.argv[2];fs.mkdirSync(out,{recursive:true});
let seed=11;const rnd=k=>{seed=(seed*1103515245+12345)&0x7fffffff;return (seed>>8)%k;},D=E.parseDay;
const kinds={fs:0,links:1,con:2,res:3,sum:4,cal:5,act:6,mix:8,link2:9};
for(const [k,m] of Object.entries(kinds))for(let q=0;q<25;q++){const N=5+rnd(30),L=[];for(let i=0;i<N;i++){const pr=[],g=m===4&&i%6===0;for(let z=rnd(3);z-->0&&i;){const b=1+rnd(i);if(m===4&&(b-1)%6===0&&Math.floor((b-1)/6)===Math.floor(i/6))continue;pr.push(b+(m===1||m===9||m===11?['FS','SS','FF','SF'][rnd(4)]+['','+2d','+1d','-1d'][rnd(4)]:'FS'));}
 L.push((m===4&&!g?'  ':'')+'T'+(i+1)+'|'+(rnd(8)?1+rnd(12):0)+'d|'+(g?'':pr.join(','))+(m===3||m===10?'|'+['甲','乙','甲*0.5',''][rnd(4)]:''));}
 const p=E.fromLines(Object.assign(E.newProject(k+q,D('2026-06-01')),{}),L.join('\n'),m===3||m===10?[{name:'甲',vac:[{f:D('2026-06-10'),t:D('2026-06-12')},{f:D('2026-07-01'),t:D('2026-07-03')}]},{name:'乙'}]:[]);
 if(m===2)for(const t of p.tasks)if(!rnd(4)){t.con=['SNET','FNET','SNLT','FNLT','MSO','MFO'][rnd(6)];const d=E.dayOf(E.makeCal(p.cals[0]).next((D('2026-06-01')+rnd(60))*1440));t.cd=d*1440+(/^(MFO|FN)/.test(t.con)?1020:480);}
 if(m===5){p.cals[0].ws={2:[[480,720]],5:[[540,720],[780,1080]]};for(const t of p.tasks)if(!rnd(5))t.cal='sat';}
 if(m===10){let s=E.schedule(p);E.asPlanned(p,s,(D('2026-06-01')+12)*1440);s=E.schedule(p);for(const t of p.tasks)if(t.pct>0&&t.pct<100)E.assign(p,t,p.res[rnd(2)].id,1);}
 if(m===11){p.from='finish';p.finish=D('2027-03-31');}
 if(m===7)for(const t of p.tasks)if(!rnd(5)&&t.dur){t.el=true;t.dur=1440*(1+rnd(9));}
 if(m===8)for(const t of p.tasks){for(const l of t.preds)if(!rnd(5)){l.el=true;l.lag=1440*(1+rnd(4));}if(!rnd(8)){t.con='SNET';t.cd=E.makeCal(p.cals[0]).next((D('2026-06-01')+rnd(60))*1440);}}
 if(m===6||m===8){const s=E.schedule(p);E.asPlanned(p,s,(D('2026-06-01')+10+rnd(20))*1440);}
 fs.writeFileSync(path.join(out,k+String(q).padStart(2,'0')+'.xml'),E.toXML(p));}
const n={};for(const f of fs.readdirSync(out))for(const x of fs.readFileSync(path.join(out,f),'utf8').matchAll(/<PredecessorLink>.*?<Type>(\d)<\/Type>.*?<LagFormat>(\d+)/g)){const k=['FF','FS','SF','SS'][x[1]];n[k]=(n[k]||0)+1;if(x[2]==='8')n['経過日の待ち']=(n['経過日の待ち']||0)+1;}console.log('依存の件数',JSON.stringify(n));
