// the goose: on the head at home, honks when touched, comes at ten hits in a row, leaves when the row breaks, and never changes the fight
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
const{b,p,errs}=await open({locale:'en-US'}),w=t=>p.waitForTimeout(t),sat=()=>p.evaluate(()=>world.sat()),is=(v,t=5000)=>p.waitForFunction(v=>world.sat()===v,v,{timeout:t}).then(()=>true,()=>false);
await p.evaluate(()=>{localStorage.setItem('capy_tut4','true');window.honks=0;const f=sfx.honk;sfx.honk=v=>{honks++;f(v)}});const honks=()=>p.evaluate(()=>honks);
ok('at home it sits on the head',await is(1));
const xy=h=>p.evaluate(h=>{const f=document.getElementById('c').getBoundingClientRect(),q=world.at(G.P.x,G.P.y+13,h),k=f.width/390;return[f.left+q[0]*k,f.top+q[1]*k]},h);
await p.touchscreen.tap(...await xy(100));await w(100);ok('touched, it honks',await honks()===1,await honks());const n=await p.evaluate(()=>G.run.n);await p.touchscreen.tap(...await xy(-60));await w(100);ok('a tap on the snow is still a headbutt',await honks()===1&&await p.evaluate(()=>G.run.n)===n+1);
await p.evaluate(()=>{G.begin();for(let i=0;i<1200&&(G.run.phase!=='fight'||!G.foes.length);i++)G.step(1/120);G.foes.forEach(f=>{f.stun=99;f.str=null});G.bullets.length=0;G.P.combo=9});ok('it leaves when the fight starts',await is(0));await w(500);ok('nine hits: not yet',await sat()===0);
await p.evaluate(()=>{G.P.combo=10});ok('ten: it lands',await is(1));const h0=await honks();const s0=await p.evaluate(()=>[G.P.hp,G.run.score]);await p.evaluate(()=>{G.P.combo=0});ok('the row breaks: it leaves with a honk',await is(0)&&await honks()===h0+1);ok('and nothing else changed',JSON.stringify(await p.evaluate(()=>[G.P.hp,G.run.score]))===JSON.stringify(s0));
await p.evaluate(()=>toTitle());ok('home again',await is(1));ok('no errors',!errs.length,errs);console.log(bad?'FAIL '+bad:'PASS goose');await b.close();process.exit(bad?1:0);
