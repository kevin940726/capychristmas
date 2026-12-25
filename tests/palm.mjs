// a palm or a finger that rests on the edge of the phone must not take the stick or kill the buttons
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
const{b,p,errs}=await open({locale:'en-US'});await p.evaluate(()=>localStorage.setItem('capy_tut5','true'));
const cdp=await p.context().newCDPSession(p),at=new Map(),send=(type,l)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:l.map(([id,[x,y]])=>({id,x,y}))}),ms=t=>p.waitForTimeout(t);
const down=async(id,x,y)=>{at.set(id,[x,y]);await send('touchStart',[...at])},up=async id=>{const q=[[id,at.get(id)]];at.delete(id);await send('touchEnd',q)}; // "touchEnd" lists the fingers that lift
const drag=async(id,dx,n=8)=>{for(let i=0;i<n;i++){const[x,y]=at.get(id);at.set(id,[x+dx/n,y]);await send('touchMove',[...at]);await ms(16)}};
const where=()=>p.evaluate(()=>P.x),yard=()=>p.evaluate(()=>{begin();for(let i=0;i<400&&run.phase!=='fight';i++)step(1/120);foes.forEach(f=>f.stun=999);run.zone.t=1e9;P.x=195;P.y=506}),mid=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},s);
const walks=async f=>{const a=await where();await f();await ms(200);return await where()-a};let d;
await yard();await down(1,3,500);await ms(80);d=await walks(async()=>{await down(2,200,700);await drag(2,46)});ok('a resting palm: the thumb walks',d>50,d);await up(2);await ms(100);
d=await walks(()=>ms(100));ok('and stops when it lifts',Math.abs(d)<4,d);
await p.evaluate(()=>{P.x=195});d=await walks(async()=>{await down(3,200,700);await drag(3,-46)});ok('and walks again',d<-50,d);
await up(1);await p.evaluate(()=>{P.x=195});d=await walks(()=>ms(50));ok('the palm goes, the thumb goes on',d<-20,d);await up(3);await ms(80);
await yard();await down(1,3,500);await ms(60);const f0=await p.evaluate(()=>run.fails);await down(2,200,700);await ms(50);await up(2);await ms(60);ok('a tap beside a palm is a tap',await p.evaluate(()=>run.fails)===f0+1);await up(1);ok('a palm that leaves is no tap',await p.evaluate(()=>run.fails)===f0+1);
await yard();await down(1,200,700);await drag(1,46);await down(2,300,600);await p.evaluate(()=>{P.x=100});d=await walks(async()=>{for(let i=0;i<8;i++){await drag(1,i%2?1:-1,1);await drag(2,-2,1)}});ok('a second finger that slides does not take the stick from a thumb that steers',d>30,d);await up(2);await up(1);await ms(80);
for(const palm of[false,true]){const w=palm?'beside a palm':'alone',hit=async s=>{const c=await mid(s);if(palm)await down(1,3,500);await ms(60);await p.evaluate(s=>{window.nPress=0;window.offPress?.abort();window.offPress=new AbortController;document.querySelector(s).addEventListener('click',()=>{window.nPress++},{signal:window.offPress.signal})},s);await down(2,...c);await ms(70);await up(2);await ms(450);if(palm)await up(1);await ms(60);return p.evaluate(()=>[S,run.stage,window.nPress])},is=(n,r,s)=>ok(n+' '+w+', pressed once',r[0]===s&&r[2]===1,r);
  await p.evaluate(()=>toTitle());await ms(450);is('Play',await hit('#start'),'play');
  await p.evaluate(()=>{begin();run.stage=2;S='draft';openDraft()});await ms(450);const r=await hit('#cards button');is('a skill',r,'play');ok('one stage on '+w,r[1]===3,r);
  await yard();is('Pause',await hit('#pauseBtn'),'pause');is('Go on',await hit('#resume'),'play')}
await yard();await down(1,200,700);await drag(1,46);await p.evaluate(()=>{S='draft';openDraft()});await ms(450);const c=await mid('#cards button');await down(2,...c);await ms(60);await up(2);await ms(200);await p.evaluate(()=>{P.x=195});d=await walks(()=>drag(1,-46));ok('a thumb that stayed down while a skill was picked goes on steering',d<-20,d);await up(1);
ok('no errors',!errs.length,errs);await b.close();console.log(bad?'FAIL '+bad:'PASS palm');process.exit(bad?1:0);
