// pieces of the public version that do not arrive: the page tries again by itself, and gives up after five times
import {serve} from './serve.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
let left=2,pages=0,what=/^\/d\/(05|game)\./;const srv=await serve(0,u=>{if(u==='/')pages++;if(what.test(u)&&left>0){left--;return true}return false});process.env.GAME=srv.url;const{open}=await import('./h.mjs');
const{b,p}=await open({locale:'en-US'},'');const up=t=>p.waitForFunction(()=>!document.getElementById('load')&&document.getElementById('start')?.textContent==='Play'||document.getElementById('start')?.offsetParent&&!document.getElementById('load'),null,{timeout:t}).then(()=>true,()=>false);
ok('two lost pieces: the game still opens',await up(15000));ok('after a retry or two',pages>1&&pages<4,pages);ok('and forgets about it',await p.evaluate(()=>sessionStorage.again===undefined));
what=/^\/d\/a_/;left=5;pages=0;await p.reload();ok('lost tunes do not stop the game',await up(8000)&&pages===1,pages);
// Cloudflare puts its visitor counter into the page, and ad blockers take it out again: nobody may notice
let cut=0;await p.route('**/beacon.min.js',r=>{cut++;return r.abort()});await p.route(srv.url,async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace('</body>','<script defer src="https://static.cloudflareinsights.com/beacon.min.js"></script></body>')})});
pages=0;await p.reload();const opened=await up(8000);await p.waitForTimeout(2500);ok('a blocked visitor counter does not reload the page',opened&&cut===1&&pages===1,[opened,cut,pages]);await b.close();srv.close();console.log(bad?'FAIL '+bad:'PASS lost');process.exit(bad?1:0);
