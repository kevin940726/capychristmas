// real phone-size visit to the live address: title, play by ordinary touch, end card
import {open} from './h.mjs';import {writeFileSync} from 'fs';
const{b,p,errs}=await open({locale:'zh-TW'});const reqs=[];p.on('request',r=>{if(!/^(data|blob):/.test(r.url()))reqs.push(r.url())});
console.log('url',p.url(),'loader gone',await p.evaluate(()=>!document.getElementById('load')));
await p.waitForTimeout(800);await p.screenshot({path:'live_title.png'});
await p.evaluate(()=>{localStorage.setItem('capy_tut4','true');G.begin()});await p.waitForTimeout(3500);await p.screenshot({path:'live_play.png'});
await p.evaluate(()=>{G.P.hp=1;for(let i=0;i<120*40&&G.S==='play';i++)G.step(1/120)});await p.waitForTimeout(900);await p.screenshot({path:'live_end.png'});
await p.evaluate(()=>{navigator.canShare=()=>false});await p.tap('#share');await p.waitForTimeout(1200);
const d=await p.evaluate(async()=>{const r=await fetch(document.getElementById('shareImg').src);const u=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)});
writeFileSync('live_card.png',Buffer.from(d,'base64'));console.log('other requests',reqs.length,reqs.slice(0,5),'errors',errs.length,errs.slice(0,3));await b.close();process.exit(0);
