// every stage is played, one skill at a time, however well it went: node noskip.mjs
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,x);if(!v)bad++};const{b,p,errs}=await open({locale:'en-US'});
for(const n of [1,2]){const r=await p.evaluate(n=>{localStorage.setItem('capy_tut5','true');G.begin();G.run.stage=n;G.run.noHit=true;G.run.fails=0;G.run.pfs=9;openDraft();return[document.getElementById('dTitle').textContent,document.getElementById('dSub').textContent]},n);
 await p.waitForTimeout(600);await p.click('#cards .card');const q=await p.evaluate(()=>[G.S,G.run.stage,Object.values(G.run.up).reduce((a,v)=>a+v,0)]);ok(`a flawless stage ${n} leads to stage ${n+1} and one skill`,q[0]==='play'&&q[1]===n+1&&q[2]===1,JSON.stringify([r,q]))}
ok('no errors',!errs.length,errs);await b.close();console.log(bad?'FAIL '+bad:'PASS noskip');process.exit(bad?1:0);
