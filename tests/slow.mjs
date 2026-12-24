// what a slow phone sees while the page comes in: node slow.mjs tag
import {chromium} from 'playwright';import fs from 'fs';import os from 'os';
const exe=os.homedir()+'/AppData/Local/ms-playwright/chromium-1234/',dir=fs.readdirSync(exe).find(d=>d.startsWith('chrome-win'));import {serve} from './serve.mjs';const tag=process.argv[2]||'site',srv=await serve();
const b=await chromium.launch({executablePath:exe+dir+'/chrome.exe',args:['--mute-audio','--use-angle=d3d11']});const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'zh-TW'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const s=await c.newCDPSession(p);await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:1.25e6,uploadThroughput:3e5});
const t0=Date.now();p.goto(srv.url).catch(()=>{});for(const t of[1200,4000]){await p.waitForTimeout(t-(Date.now()-t0));await p.screenshot({path:`slow_${tag}_${t}.png`,timeout:3000}).catch(e=>console.log('no shot at',t))}
await p.waitForFunction(()=>document.getElementById('start')?.textContent.length>0,null,{timeout:40000});console.log(tag,'ready after',((Date.now()-t0)/1000).toFixed(1),'s at 10 Mbit');await p.waitForTimeout(700);await p.screenshot({path:`slow_${tag}_ready.png`});console.log(errs);await b.close();srv.close();
