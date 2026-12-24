// what Android does and a computer does not: it refuses to decode() many pictures at once, and a Galaxy phone says it can hover
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
const{b,c,p,errs}=await open({userAgent:'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'},'');
await c.addInitScript(()=>{let n=0;const d=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return++n>200?Promise.reject(new DOMException('The source image cannot be decoded.','EncodingError')):d.call(this)};
  const m=window.matchMedia.bind(window);window.matchMedia=q=>/hover:\s*none/.test(q)?{matches:false,media:q,addEventListener(){}}:m(q);navigator.vibrate=()=>true;navigator.canShare=()=>true;navigator.share=async d=>{window.sent=d.files.length}});
await p.reload();ok('the game opens',await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:12000}).then(()=>true,()=>false),errs);if(bad){await b.close();process.exit(1)}
ok('it is a phone: it buzzes and shows the stick',await p.evaluate(()=>THUMB&&HAPTIC&&touchUI));
await p.evaluate(()=>{begin();run.stage=3;run.killer=[0,0,'chick'];gameOver()});await p.waitForTimeout(400);await p.locator('#share').click();
ok('the score card goes to the share sheet',await p.waitForFunction(()=>window.sent===1,null,{timeout:4000}).then(()=>true,()=>false));errs.splice(0,errs.length,...errs.filter(e=>!e.startsWith('REQ')));ok('no errors',!errs.length,errs); // the reload cuts off a tune that is still on its way
await b.close();console.log(bad?'FAIL '+bad:'PASS android');process.exit(bad?1:0);
