// opens the game on a pretend phone. GAME=http://... tests another copy. The offline file is tested with the network off
import {chromium,webkit} from 'playwright';import fs from 'fs';import os from 'os';
const exe=os.homedir()+'/AppData/Local/ms-playwright/chromium-1234/';
const dir=fs.readdirSync(exe).find(d=>d.startsWith('chrome-win'));
export const URL_=process.env.GAME||new URL('../index.html',import.meta.url).href;
export async function open(opt={},q='?debug'){const b=process.env.ENGINE==='webkit'?await webkit.launch():await chromium.launch({executablePath:exe+dir+'/chrome.exe',args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:'zh-TW',offline:!/^http/.test(process.env.GAME||""),...opt});const p=await c.newPage();const errs=[];
 p.on('pageerror',e=>errs.push('PAGE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&!m.text().includes('cloudflareinsights.com')&&errs.push('CON '+m.text()));p.on('requestfailed',r=>errs.push('REQ '+r.url()));
 await p.goto(URL_+q);if(q.includes('debug'))await p.waitForFunction(()=>window.G&&G.S,null,{timeout:8000}).catch(async()=>{console.log('BOOT FAILED',errs);await b.close();process.exit(1)});if(q.includes('debug'))await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:8000});if(q.includes('debug')&&!process.env.CALM)await p.evaluate(()=>{calm=false}).catch(()=>{});return{b,c,p,errs}}
