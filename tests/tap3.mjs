import {open} from './h.mjs';const{b,c,p,errs}=await open();const ok=(n,v)=>console.log(v?'PASS':'FAIL',n);const w=ms=>p.waitForTimeout(ms);
const cdp=await c.newCDPSession(p);let pt=null;const send=t=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pt?[{x:pt[0],y:pt[1],id:1}]:[]});
const down=(x,y)=>(pt=[x,y],send('touchStart')),move=(x,y)=>(pt=[x,y],send('touchMove')),up=()=>(pt=null,send('touchEnd')),tap=async()=>{await down(200,700);await w(20);await up()};
await p.evaluate(()=>localStorage.setItem('capy_tut5','true'));await p.tap('#start');await w(1250);
const st=()=>p.evaluate(()=>({x:G.P.x,cd:G.P.cd,mx:G.P.cdMax,seg:G.P.seg,n:G.run.n,perf:G.run.perf,rel:G.run.rel,fails:G.run.fails,hp:G.P.hp,combo:G.P.combo,sp:Math.hypot(G.P.vx,G.P.vy),vx:G.P.vx,own:G.bullets.filter(b=>b.own).map(b=>[b.k,b.dmg,b.tgt===G.foes[0]])}));
const calm=()=>p.evaluate(()=>{G.TUNE.speed=1;G.TUNE.freeze=.05;G.bullets.length=0;const P=G.P;P.inv=0;P.x=195;P.y=540;P.cd=0;P.buf=0;P.hp=3;G.run.dirT=99;G.run.zen=0;G.foes.forEach((f,i)=>{f.x=f.tx=[70,320,195][i];f.y=f.ty=215;f.idle=99;f.hp=f.max=99;f.wind=0;f.str=null})});
// a ball parked at a chosen arrival time: it creeps so slowly that tau stays put while the touch travels through the browser
const ball=(ms,o={})=>p.evaluate(([ms,o])=>{const P=G.P,v=1,q=G.shoot(o.k||'ball',P.x,P.y-99,Math.PI/2,v,{src:G.foes[0],...o});q.y=P.y-G.hitR(q)-v*ms/1000;q.py=q.y;return G.tauOf(q)},[ms,o]);
const keep=(ms,o)=>p.evaluate(([ms,o])=>{clearInterval(window.kk);const P=G.P,q=G.shoot(o?.k||'ball',P.x,P.y-99,Math.PI/2,1,{src:G.foes[0],...o});const f=()=>{if(q.dead||q.own)return clearInterval(window.kk);q.y=q.py=P.y-G.hitR(q)-ms/1000;q.x=P.x};f();window.kk=setInterval(f,2)},[ms,o]);
const sp=[];for(const d of[4,20,30,46]){await calm();await down(200,700);await move(200+d,700);await w(170);sp.push(Math.round((await st()).sp));await up();await w(60)}ok('speed by tilt '+sp,sp[0]===0&&sp[1]>5&&sp[2]>sp[1]&&sp[3]>=208);
for(const n of[1,3,8]){await calm();await down(200,700);await move(246,700);await w(120);for(let i=1;i<=n;i++)await move(246-46*i/n,700);await w(150);const v=(await st()).vx;ok('return in '+n+' steps stops '+v.toFixed(0),Math.abs(v)<6);await up();await w(40)}
await calm();await down(200,700);await w(260);await up();await w(120);let q=await st();ok('long press is not a tap',q.cd===0&&q.fails===0);

await calm();await down(200,700);await w(20);await up();await w(60);q=await st();ok('tap at nothing locks about 1 s',q.cd>.6&&q.mx>=.85);await down(200,700);await move(250,700);await w(200);q=await st();ok('still runs at full speed while locked '+q.sp.toFixed(0),q.sp>208);await up();
await calm();await p.evaluate(()=>{const P=G.P,q=G.lob(G.foes[0],'ball',195,215,{});q.lx=P.x;q.ly=P.y});await p.waitForFunction(()=>G.bullets.some(b=>G.tauOf(b)<.13));await down(200,700);await move(246,700);await w(160);q=await st();ok('one touch can hit and then keep running '+q.sp.toFixed(0),q.n>=1&&q.sp>150);await up();
await p.evaluate(()=>dispatchEvent(new Event('blur')));await w(450);await p.tap('#resume');await w(80);ok('pause and resume',await p.evaluate(()=>G.S)==='play');console.log(errs);await b.close()
