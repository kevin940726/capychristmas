// the first fight teaches whoever needs it and stays out of the way of whoever does not
import {open} from './h.mjs';
const {b,p,errs}=await open({locale:'en-US'});
const R=await p.evaluate(()=>{const out=[],ok=(n,v)=>out.push((v?'PASS ':'FAIL ')+n),get=k=>localStorage.getItem('capy_'+k),D=1/120;
 const fresh=(o={})=>{localStorage.clear();for(const k in o)localStorage.setItem('capy_'+k,o[k]);G.toTitle();G.begin()};
 const ball=()=>G.bullets.find(b=>b.lob&&!b.own&&!b.dead),shown=new Set(),tick=(n=1)=>{for(let i=0;i<n;i++){G.hs=0;G.step(D);if(G.run.tut)shown.add(G.run.show||'')}},next=()=>{let k=0;while(!ball()&&k++<2400)tick();return ball()},stand=q=>{G.P.x=q.lx;G.P.y=q.ly;G.P.vx=G.P.vy=0};
 fresh();let q=next();ok('a snowball comes without having to walk first',!!q);ok('it lands far enough away to have to run',Math.hypot(q.lx-G.P.x,q.ly-G.P.y)>70);
 tick(1200);ok('nobody runs: it waits in the air, nobody is hurt',ball()===q&&G.P.hp===3&&q.T-q.t>.7);ok('and the way there is shown',G.run.show==='go');
 G.tap();ok('a tap from far away costs nothing',G.P.cd===0&&G.P.miss===0);
 stand(q);tick(5);G.tap();ok('nor does one too early',G.P.cd===0&&ball()===q);tick(600);ok('on the mark: it waits for the tap',ball()===q&&G.run.show==='tap'&&G.ripe(q));
 G.tap();ok('the tap sends it back, and learning goes on',q.own===1&&G.run.tut===1&&!get('tut5'));
 let r=next();stand(r);tick(480);ok('the second one does not wait',r.dead&&G.P.hp===3);r=next();stand(r);tick(480);ok('missed it: the next one waits again',ball()===r&&G.run.show==='tap');
 const good=()=>{const q=next();if(!q)return null;stand(q);let k=0;while(q.T-q.t>.1&&k++<900)tick();G.tap();return q};
 fresh();shown.clear();q=good();ok('hit in time: over after one snowball',q.own===1&&!G.run.tut&&get('tut5')==='true');ok('and no help was ever drawn: '+JSON.stringify([...shown]),![...shown].some(Boolean));ok('nor a tip afterwards',!(G.run.tip>0)&&!q.held);
 fresh();q=next();stand(q);tick(400);G.tap();q=good();ok('with help first, then alone: over',!!q&&!G.run.tut&&get('tut5')==='true');
 fresh({far:3});ok('whoever has been to stage 3 is not taught',!G.run.tut);fresh({tut5:true});ok('nor whoever has learnt it',!G.run.tut);fresh({tut4:true});ok('whoever got lost in the old one is',G.run.tut===1);
 const walkTo=(q,late)=>{tick(late*120);let k=0;while(k++<900){const x=q.lx-G.P.x,y=q.ly-G.P.y,d=Math.hypot(x,y);if(d<8)break;G.setPad(x/d,y/d);tick()}G.setPad(null)};
 fresh();shown.clear();q=next();walkTo(q,.5);{let k=0;while(q.T-q.t>.12&&k++<900)tick()}G.tap();ok('really running there, half a second late: still no help',q.own===1&&!G.run.tut&&![...shown].some(Boolean));
 fresh();q=next();stand(q);tick(400);G.P.x+=q.lx>195?-110:110;tick(200);ok('leaving the mark: it waits and shows the way back',ball()===q&&G.run.show==='go');stand(q);tick(60);G.tap();ok('back again: it can be hit',q.own===1);
 r=next();stand(r);{let k=0;while(!r.dead&&k++<900)tick()}ok('hit by one while learning: no yuzu lost, hands stay free',G.P.hp===3&&G.P.cd===0);
 {let k=0;while(G.run.phase==='fight'&&k++<40){const r=next();if(!r)break;stand(r);tick(480);if(!r.dead){G.tap();tick(150)}}}ok('stage 1 can be won with help only',G.run.phase==='clear'&&G.run.stage===1);
 {let k=0;while(G.S!=='draft'&&k++<3000)tick()}G.take(null);q=next();ok('then stage 2 goes on helping',G.run.stage===2&&G.run.tut===1);
 G.run.stage=2;G.bullets.length=0;G.take(null);ok('stage 3 never does',G.run.stage===3&&!G.run.tut);G.toTitle();G.begin();ok('but the next game does, for whoever got there with help only',G.run.tut===1);
 localStorage.clear();localStorage.setItem('capy_far','9');G.toTitle();return out});
R.forEach(l=>console.log(l));
await p.tap('#setBtn');await p.waitForTimeout(500);await p.screenshot({path:'learn_set.png'});await p.tap('#learn');await p.waitForTimeout(200);const s=await p.evaluate(()=>[G.S,G.run.tut,G.run.stage]);console.log(s+''==='play,1,1'?'PASS':'FAIL','how to play in the settings starts it again',s+'');
 // with a keyboard, and through a pause
{const{b,p,errs:e}=await open({locale:'en-US',viewport:{width:1280,height:800},hasTouch:false,isMobile:false});await p.click('#start');const show=k=>p.waitForFunction(k=>G.run.show===k,k,{timeout:12000}).then(()=>true,()=>false),ok=(n,v)=>console.log(v?'PASS':'FAIL',n);
 ok('keyboard: the way is shown',await show('go'));await p.screenshot({path:'learn_key.png'});await p.keyboard.press('Escape');await p.waitForTimeout(500);await p.keyboard.press('Escape');ok('still there after a pause',await show('go'));
 const K=['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'];for(let i=0;i<300;i++){const d=await p.evaluate(()=>{const b=G.bullets.find(b=>b.lob&&!b.own);return[b.lx-G.P.x,b.ly-G.P.y]});if(Math.hypot(...d)<20)break;for(const[k,on]of[[0,d[0]>8],[1,d[0]<-8],[2,d[1]>8],[3,d[1]<-8]])await p.keyboard[on?'down':'up'](K[k]);await p.waitForTimeout(12)}for(const k of K)await p.keyboard.up(k);
 ok('then it waits for Space',await show('tap'));await p.keyboard.press('Space');await p.waitForTimeout(100);ok('and Space hits it',await p.evaluate(()=>G.run.n)===1);errs.push(...e);await b.close()}
console.log(errs.length?'FAIL '+errs.join('\n'):'PASS no errors');await b.close();
