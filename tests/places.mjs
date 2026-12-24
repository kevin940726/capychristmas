import {open} from './h.mjs';const{b,p,errs}=await open({locale:'en-US'});
for(let i=0;i<6;i++){await p.evaluate(i=>{G.begin();G.run.tour=[i,i,i,i];G.run.stage=i===5?20:5;G.take(null);for(let k=0;k<200;k++){G.P.inv=9;G.hs=0;G.step(1/120);G.ambient(1/120)}banner=null},i);await p.waitForTimeout(700);await p.screenshot({path:`pl_${i}.png`})}console.log(errs);await b.close();
