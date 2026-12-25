// how many perfects stop the clock, and does a stop ever fall on a snowball in the air: node stops.mjs seed
import {open} from './h.mjs';const{b,p,errs}=await open();
const r=await p.evaluate(sd=>{localStorage.setItem('capy_red','true');localStorage.setItem('capy_tut5','true');const o=[];
for(const st of[1,3,5,8,10,13,18,20,24]){let perf=0,stop=0,air=0,t=0;for(let s=0;s<3&&t<150;s++){G.begin();G.setSeed(st*3+s+sd);G.run.stage=st-1;G.take(null);let u=0,c0=0;
 while(u<50&&G.S==='play'&&G.run.phase!=='dead'){G.P.inv=.5;const q=G.bullets.filter(q=>q.lob&&!q.own&&!q.red&&!q.dead).sort((a,b)=>(a.T-a.t)-(b.T-b.t))[0];if(q){const dx=q.lx-G.P.x,dy=q.ly-G.P.y;G.dir=Math.hypot(dx,dy)>9?(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8:-1}else G.dir=-1;
 if(G.bullets.some(q=>!q.own&&!q.red&&G.tauOf(q)<.035))G.tap();
 G.step(1/120);G.ambient(1/120);u+=1/120;if(G.run.cuts>c0){c0=G.run.cuts;perf++;if(G.hs>.2)stop++;if(G.hs>0&&G.bullets.some(q=>!q.own&&!q.dead&&q.lob&&q.T-q.t<1.25))air++}G.hs=0}t+=u}o.push(`stage ${st}: ${perf} perfects, ${stop} long freezes, ${air} with a ball in the air`)}return o},+process.argv[2]||0);
console.log(r.join('\n'),errs);await b.close()
