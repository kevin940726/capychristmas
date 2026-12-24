import {open} from './h.mjs';
for(const [loc,l] of [['en-US','en'],['zh-TW','zh'],['ko-KR','ko']]){const{b,p,errs}=await open({locale:loc});
 await p.evaluate(()=>{G.begin();G.run.stage=7;G.run.up.big=2;G.run.up.zip=1;G.run.up.frost=2;G.openDraft()});await p.waitForTimeout(500);await p.screenshot({path:`e_${l}_draft.png`});
 if(l!=='ko'||1){await p.evaluate(()=>{G.take(null);G.run.stage=20;G.run.cleared=false;G.openDraft()});await p.waitForTimeout(600);await p.screenshot({path:`e_${l}_end.png`});
 await p.click('#clockout');await p.waitForTimeout(600);await p.screenshot({path:`e_${l}_won.png`});await p.click('#retry');await p.waitForTimeout(300);
 await p.evaluate(k=>{G.run.stage=k[1];G.run.score=12480;G.run.killer=[0,0,k[0]];G.run.phase='dead';G.run.pt=.8;G.hs=0;G.step(1/120)},l==='en'?['tree',5]:l==='zh'?['elfy',7]:['chick',15]);await p.waitForTimeout(600);await p.screenshot({path:`e_${l}_over.png`})}
 console.log(l,errs);await b.close()}
