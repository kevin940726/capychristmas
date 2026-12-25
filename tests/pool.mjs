import {open} from './h.mjs';const{b,p,errs}=await open({locale:'en-US'});await p.evaluate(()=>{localStorage.setItem('capy_tut5','true')});
for(const st of[5,10,15,20,25]){await p.evaluate(s=>{G.begin();G.run.stage=s-2;G.take(null)},st);await p.waitForTimeout(600);
 // the last one standing is a snowman, and it is beaten the ordinary way: it ends on its head
 const left=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const f=mkFoe('snowman');f.x=195;f.y=300;f.mode='idle';foes=[f];run.queue=[];await w(300);run.phase='fight';f.hp=.1;hitFoe({x:f.x,y:f.y,vx:0,vy:-300,own:1,dmg:3,perf:0,t:1},f);for(let i=0;i<20;i++){await w(150);if(S==='draft')break}await w(300);return[S,world.pool('foe').live.size,world.pool('foe').free.map(o=>+o.q.rotation.z.toFixed(2)).join()]});
 await p.evaluate(s=>{G.run.stage=s-1;G.take(null)},st);await p.waitForTimeout(900);if(st===10)await p.screenshot({path:'pool10.png'});
 const r=await p.evaluate(()=>[...world.pool('foe').live.values()].map(o=>[o.q.rotation.z,o.rotation.z]));const ok=r.length&&r.every(q=>Math.abs(q[0])+Math.abs(q[1])<.8);console.log(ok?'PASS':'FAIL','boss',st,'stands upright after a snowman ['+left+']',JSON.stringify(r).slice(0,60))}
console.log(errs.length?'FAIL '+errs:'PASS no errors');await b.close();
