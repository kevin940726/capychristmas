// does any stage ever stay open with nobody left in it, and does the duck go home without breaking the stage?
import {open} from './h.mjs';const{b,p,errs}=await open({locale:'en-US'});
console.log(await p.evaluate(()=>{localStorage.setItem('capy_tut5','true');localStorage.setItem('capy_red','true');let stuck=0,left=0,back=0,n=0;
 for(let seed=1;seed<=24;seed++){G.begin();G.setSeed(seed);G.run.stage=[2,3,8,16,17,22][seed%6];G.take(null);let empty=0,had=0;n++;for(let i=0;i<120*70;i++){G.P.inv=1;G.hs=0;G.step(1/120);if(G.S!=='play')break;const d=G.foes.find(f=>f.off);if(d)had=1;if(i>120*14&&had&&i%120===0&&!d&&seed%2){for(const f of G.foes)f.hp=Math.min(f.hp,1)}
  if(d&&seed%3===0&&G.foes.length>1){for(const f of [...G.foes])if(f!==d)G.foes.splice(G.foes.indexOf(f),1);back++}
  if(!G.foes.length&&!G.run.queue.length&&G.run.phase==='fight')empty+=1/120;else empty=0;if(empty>1){stuck++;break}}
  if(had)left++}return{n,left,back,stuck}}),errs);await b.close()
