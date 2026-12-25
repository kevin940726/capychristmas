window.bot5=(kind,seed,maxT=900)=>{
 const cfg={beginner:{sd:.065,lapse:.1,red:.2,lag:.5,ar:18},casual:{sd:.048,lapse:.06,red:.1,lag:.38,ar:15},good:{sd:.034,lapse:.03,red:.04,lag:.3,ar:12},expert:{sd:.023,lapse:.012,red:.015,lag:.24,ar:9},ace:{sd:.014,lapse:.005,red:.005,lag:.2,ar:7},still:{sd:.034,lapse:.03,red:.05,lag:99,ar:9,still:1},spam:{spam:.14,lag:.3,ar:12}}[kind];
 localStorage.setItem('capy_tut5','true');const start=window.START||'';localStorage.setItem('capy_red','true');G.begin();G.setSeed(seed);for(const x of start.split(' ').filter(Boolean)){const k=x.slice(0,-1),n=+x.slice(-1);G.run.up[k]=n;if(k==='yuzu'){G.P.hp+=n;G.P.maxHp+=n}}let s=seed*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647,gs=()=>(r()+r()+r()+r()+r()+r()-3)*1.41;
 let stillT=0,nn=0,fT=0,sT=0,first=0,backs=0,t=0,st=0,t0=0,think=0,sp=0,dir=-1,lastTap=-1,hold=0,h0=3,n0=0,f0=0,froze=0,thrown=0,moved=0;const plan=new Map(),seen=new Map(),at=[],log=[],dt=1/120,cnt=new Set();
 const near0=(inc,P)=>inc[0]&&!inc[0][1].red&&inc[0][0]<.14&&P.cd<=0;const go=(x,y)=>(Math.round(Math.atan2(y-G.P.y,x-G.P.x)/(Math.PI/4))+8)%8;
 while(t<maxT){
  if(G.S==='end'){document.getElementById('more').disabled=0;document.querySelector('#end').classList.remove('lock');document.getElementById('more').click();froze+=4}
  while(G.S==='draft'){const c=document.querySelectorAll('#cards button');const u=c.length?c[r()*c.length|0].dataset.up:null;if(u==='odd'){G.run.odd=G.run.oddK;G.take(null)}else G.take(u);froze+=4}
  if(G.S==='back'){first=first||t+froze;backs++;froze+=3;G.comeBack()}
  if(G.S!=='play')break;const P=G.P,R=G.run;
  if(R.stage!==st){if(st){at.push([st,t+froze]);log.push({n:st,d:t-t0,lost:h0-P.hp,f:R.fails-f0})}st=R.stage;t0=t;h0=P.hp;f0=R.fails}
  const inc=[],lobs=[];for(const b of G.bullets){if(b.own)continue;if(!seen.has(b))seen.set(b,t);if(!cnt.has(b)&&!b.red){cnt.add(b);thrown++}const q=b.touch>0?b.touch-.045:G.tauOf(b);if(q<1.3)inc.push([q,b]);if(b.lob)lobs.push(b)}inc.sort((a,b)=>a[0]-b[0]);lobs.sort((a,b)=>(a.T-a.t)-(b.T-b.t));
  if(cfg.spam){if((sp-=dt)<=0){sp=cfg.spam;G.tap()}}
  else if(P.cd<=0){const w=G.winT();for(const[q,b]of inc){if(b.max&&b.rally!==b._r){b._r=b.rally;plan.delete(b)}
    if(!plan.has(b)){const skip=r()<cfg.lapse||b.red&&r()>cfg.red&&!(R.up.red>1||R.up.red&&cfg.sd<.03);plan.set(b,skip?-9:(b.red&&R.up.red<2?G.perfT()*.5:w*.5-.045)+gs()*cfg.sd*(b.hang||b.wave?1.2:1))}
    if(q<=plan.get(b)&&t-lastTap>.12&&R.phase==='fight'){plan.set(b,-9);lastTap=t;hold=.14;G.tap();break}}}
  if((think-=dt)<=0&&!cfg.still){think=.06;let bad=null;for(const L of[...G.teles.filter(q=>q.k==='lane'),...G.hazards,...(G.boss&&G.boss.mode==='charge'?[G.boss]:[])]){if(!seen.has(L))seen.set(L,t);if(t-seen.get(L)>cfg.lag&&Math.abs(P.x-L.x)<60)bad=L}
   const redL=lobs.find(b=>b.red&&!(R.up.red>1||R.up.red&&cfg.sd<.03)&&b.T-b.t<.8&&t-seen.get(b)>cfg.lag&&Math.hypot(b.lx-P.x,b.ly-P.y)<56);
   const th=inc.find(q=>(q[1].red&&!(plan.get(q[1])>0)||q[0]<P.cd+.05)&&q[0]<1&&t-seen.get(q[1])>cfg.lag);
   const near=inc[0]&&inc[0][0]<.12&&P.cd<=0;
   dir=-1;
   if(bad)dir=(P.x>=bad.x?P.x<310:P.x<80)?0:4;
   else if(redL)dir=(go(redL.lx,redL.ly)+(Math.hypot(redL.lx-P.x,redL.ly-P.y)<6?0:4))%8;
   else if(th&&!th[1].lob){const b=th[1],c=b.vx*(P.y-b.y)-b.vy*(P.x-b.x);dir=c>0?4:0;if(P.x<78)dir=0;if(P.x>312)dir=4}
   else if(th)dir=P.x>195?4:0;
   else {const g=lobs.find(b=>(!b.red||R.up.red>1||R.up.red&&cfg.sd<.03)&&t-seen.get(b)>cfg.lag&&(b.T-b.t)>P.cd);const y=R.yz||(R.spuds&&G.P.yam<=0&&R.spuds[0]);if(y&&y.t>.3+cfg.lag&&(!g||g.T-g.t>(Math.hypot(y.x-P.x,y.y-P.y)+Math.hypot(y.x-g.lx,y.y-g.ly))/258+.25))dir=go(y.x,y.y);else if(g&&Math.hypot(g.lx-P.x,g.ly-P.y)>cfg.ar)dir=go(g.lx,g.ly)}
  }
  if(hold>0){hold-=dt;G.dir=-1}else if(near0(inc,P))G.dir=-1;else G.dir=dir;const ox=P.x,oy=P.y;if(G.hs>0){froze+=G.hs;G.hs=0}G.step(dt);t+=dt;{const st=Math.hypot(G.P.x-ox,G.P.y-oy)<.2;stillT=st?stillT+dt:0;if(G.run.n>nn){nn=G.run.n;(window.WT=window.WT||[]).push([R.stage,stillT])}if(R.phase==='fight'){fT+=dt;if(st)sT+=dt}}moved+=Math.hypot(G.P.x-ox,G.P.y-oy)}
 G.dir=null;const R=G.run;return{idle:sT/fT,t:t+froze,mv:moved/t,first:first||t+froze,backs,stage:R.stage,at,log,n:R.n,thrown,perf:R.perf,rel:R.fails,k:R.killer&&R.killer[2]}}
