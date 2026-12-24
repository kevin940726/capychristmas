// the places: random order, never the same start twice running, none repeated in 20 stages, title = stage 1, bath yard at 21
import {open} from './h.mjs';const{b,p,errs}=await open({locale:'en-US'});
console.log(await p.evaluate(()=>{const o=[];let last=-1,bad=0;const firsts={};for(let i=0;i<60;i++){toTitle();const t=G.run.place;G.begin();const s1=G.run.place;if(s1!==t)bad++;if(s1===last)bad++;last=s1;firsts[s1]=(firsts[s1]||0)+1;const seq=[s1];for(const n of[6,11,16,21]){G.run.stage=n-1;G.take(null);seq.push(G.run.place)}if(new Set(seq).size!==5||seq[4]!==5)bad++;if(i<4)o.push(seq.join(' '));
 G.cut.at=G.time;G.run.stage=2;G.take(null);if(G.time-G.cut.at<3)bad++}return JSON.stringify({bad,firsts,o})}),errs);await b.close();
