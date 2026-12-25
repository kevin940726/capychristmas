// one tap is one tap: a wide thumb read as two fingers, or a finger or a mouse button that bounces, must not turn a hit into a miss. Tapping at nothing still costs
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
const{b,p,errs}=await open({locale:'en-US'});await p.evaluate(()=>localStorage.setItem('capy_tut5','true'));
// plan: [ms, down or up, finger, first finger?]. near: a snowball is in reach when it starts, but not in the perfect moment, which stops the clock
const go=(plan,near,type='touch')=>p.evaluate(async([plan,near,type])=>{await new Promise(r=>setTimeout(r,300));const st=document.getElementById('stage');
  G.begin();for(let i=0;i<1200&&(G.run.phase!=='fight'||!G.foes.length);i++)G.step(1/120);const P=G.P;P.hp=3;G.foes.forEach(f=>{f.stun=99;f.str=null});G.bullets.length=0;P.cd=0;P.tapT=0;G.hs=0;
  if(near){const q=G.lob(G.foes[0],'ball',P.x,P.y);q.lx=P.x;q.ly=P.y;q.T=q.t+(near===2?.45:.13)}const t0=performance.now(),n=G.run.n,f=G.run.fails;
  for(const[ms,what,id,first=true]of plan){while(performance.now()-t0<ms||ms>300&&near&&(G.hs>0||P.tapT>0)&&performance.now()-t0<4000)await new Promise(r=>setTimeout(r,1));const e=new PointerEvent('pointer'+what,{pointerId:id,pointerType:type,isPrimary:first,clientX:200+(first?0:24),clientY:700,bubbles:true,cancelable:true});Object.defineProperty(e,'timeStamp',{value:t0+ms});st.dispatchEvent(e)/* the planned time, however busy the computer is */}
  return[G.run.n-n,G.run.fails-f,!!pad,'perfect '+G.run.perf,'clock stopped '+G.hs.toFixed(2),G.run.phase]},[plan,near,type]);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&!a[2],t=async(name,plan,near,want,type)=>{const r=await go(plan,near,type);ok(name,same(r,want),r)};
await t('a hit',[[0,'down',1],[80,'up',1]],1,[1,0]);
await t('a hit with a thumb read as two fingers',[[0,'down',1],[30,'down',2,false],[110,'up',2,false],[130,'up',1]],1,[1,0]);
await t('a hit with a finger that bounces',[[0,'down',1],[50,'up',1],[75,'down',2],[120,'up',2]],1,[1,0]);
await t('a hit with a worn mouse button',[[0,'down',1],[60,'up',1],[80,'down',1],[130,'up',1]],1,[1,0],'mouse');
await t('a tap a little early that bounces is forgiven once',[[0,'down',1],[40,'up',1],[70,'down',2],[180,'up',2]],2,[0,0]);
await t('a tap at nothing costs',[[0,'down',1],[60,'up',1]],0,[0,1]);
await t('a real second tap after a hit costs',[[0,'down',1],[60,'up',1],[330,'down',2],[390,'up',2]],1,[1,1]);
{const r=await go(Array.from({length:40},(_,i)=>[[i*75,'down',i+1],[i*75+45,'up',i+1]]).flat(),0);ok('drumming on the glass keeps costing',r[0]===0&&r[1]>=2,r)}
ok('no errors',!errs.length,errs);await b.close();console.log(bad?'FAIL '+bad:'PASS echo');process.exit(bad?1:0);
