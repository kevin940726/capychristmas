// footsteps: how often, which, and are they loaded: node steps.mjs
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,x);if(!v)bad++};const{b,p,errs}=await open({hasTouch:false,isMobile:false,viewport:{width:900,height:800}});
await p.mouse.click(450,300);await p.waitForTimeout(900);await p.evaluate(()=>{window.log=[];const f=sfx.step;sfx.step=(o,s,i)=>{f(o,s,i);log.push([performance.now(),sfx.was,s,!!i])}});
ok('five recordings ready',await p.evaluate(()=>[0,1,2,3,4].every(i=>mBuf['snow'+i]?.duration>.15)));
const go=async()=>{for(const k of['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','ArrowRight','ArrowLeft']){await p.keyboard.down(k);await p.waitForTimeout(420);await p.keyboard.up(k)}};
await go();let l=await p.evaluate(()=>log.splice(0));const T=(l.at(-1)[0]-l[0][0])/1000;ok('title: '+(l.length/T).toFixed(1)+' steps a second',l.length/T>3&&l.length/T<8);ok('never the same twice',l.every((x,i)=>!i||x[1]!==l[i-1][1]));
await p.waitForTimeout(500);ok('silent when still',await p.evaluate(()=>log.splice(0).length)===0);
await p.evaluate(()=>{localStorage.setItem('capy_tut4','true');G.begin();G.P.inv=99});await p.waitForTimeout(1200);await p.evaluate(()=>{log.length=0;G.P.inv=99});await go();l=await p.evaluate(()=>log.splice(0));ok('in play: '+l.length+' steps in 2.5 s',l.length>5&&l.length<20);
await p.evaluate(()=>{G.run.obs=[{k:'ice',x:G.P.x,y:G.P.y,r:300}];G.P.inv=99});await go();l=await p.evaluate(()=>log.splice(0));ok('ice sounds different',l.length>3&&l.every(x=>x[3]));ok('no errors',!errs.length,errs);await b.close();process.exit(bad?1:0);
