import {open} from './h.mjs';const{b,p,errs}=await open({locale:process.argv[2]||'en-US'});
const st=()=>p.evaluate(()=>({out:G.run.out,up:Object.fromEntries(Object.entries(G.run.up).filter(e=>e[1])),S:G.S,sub:document.querySelector('#dSub').textContent}));
await p.evaluate(()=>{localStorage.setItem('capy_tut5','true');G.begin();G.setSeed(3);['big','just','split','frost','yuzu'].forEach((k,j)=>G.run.up[k]=j%2+1);G.run.stage=12;G.openDraft()});await p.waitForTimeout(900);console.log('start',await st());
await p.click('#mine [data-own=frost]');await p.waitForTimeout(150);console.log('tapped frost',await st());await p.screenshot({path:'pickout.png'});
await p.click('#mine [data-own=yuzu]',{force:true});console.log('yuzu cannot go',(await st()).out);
const n=await p.$$eval('.card',c=>c.map(x=>x.dataset.up));const nu=n.find(k=>!['big','just','split','frost','yuzu'].includes(k));await p.click(`.card[data-up=${nu}]`);await p.waitForTimeout(200);console.log('took',nu,await st(),errs);await b.close()
