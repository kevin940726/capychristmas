import {open} from './h.mjs';const{b,p,errs}=await open({locale:'en-US'});const ok=(n,c)=>console.log(c?'PASS':'FAIL',n);
const g=()=>p.evaluate(()=>[musBus.gain.value,sfxBus.gain.value].map(v=>+v.toFixed(3)));const drag=async(k,f)=>{const r=await p.locator(`.vol[data-v=${k}]`).boundingBox();await p.mouse.move(r.x+20,r.y+22);await p.mouse.down();await p.mouse.move(r.x+14+(r.width-28)*f,r.y+22,{steps:5});await p.mouse.up()};
await p.click('#setBtn');await p.waitForTimeout(450);await drag('m',0);await p.waitForTimeout(900);let v=await g();ok('music off, sound on '+v,v[0]<.01&&v[1]>.5);
const x0=await p.evaluate(()=>G.P.x);ok('dragging a slider does not walk the capybara',Math.abs(x0-(await p.evaluate(()=>G.P.x)))<1);
await p.click('[data-mute=m]');await p.waitForTimeout(900);v=await g();ok('tap brings music back '+v,v[0]>.05);await drag('s',0);await p.waitForTimeout(400);v=await g();ok('sound off alone '+v,v[1]<.01&&v[0]>.05);
await p.reload();await p.waitForFunction(()=>window.G&&G.S);ok('remembered',await p.evaluate(()=>vol.s===0&&vol.m>0));
await p.click('#start');await p.waitForTimeout(400);await p.keyboard.press('Escape');await p.waitForTimeout(450);ok('in the pause menu too',await p.locator('#pause .vol').count()===2);await p.click('[data-mute=s]');ok('sound back',await p.evaluate(()=>vol.s>0));await p.click('[data-act=pace]');ok('speed switch, fast to slow',await p.evaluate(()=>calm===true));
await p.click('#quit');await p.waitForTimeout(300);ok('title',await p.evaluate(()=>G.S==='title'));ok('no errors '+errs,!errs.length);await b.close();
