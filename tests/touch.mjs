// what a phone may do by itself with a finger on the glass. ENGINE=webkit node touch.mjs asks Safari's engine
import {open} from './h.mjs';let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
const{b,p,errs}=await open({locale:'en-US'}),w=t=>p.waitForTimeout(t),S=()=>p.evaluate(()=>G.S);
await p.evaluate(()=>{localStorage.setItem('capy_tut4','true');window.seen=[];addEventListener('touchstart',e=>seen.push([e.target.id||e.target.className||e.target.tagName,e.defaultPrevented]))});
// a touch nobody can see coming: true when the page kept it from the phone
const held=(q,type='touchstart')=>p.evaluate(([q,type])=>{const e=typeof q==='string'?document.querySelector(q):document.elementFromPoint(...q);if(!e)return'nothing at '+q;const v=new Event(type,{bubbles:true,cancelable:true});e.dispatchEvent(v);return v.defaultPrevented},[q,type]);
ok('title: the snow',await held([195,500])===true);ok('title: the logo',await held('#logo')===true);ok('title: a button still clicks',await held('#start')===false);
await p.touchscreen.tap(195,560);await w(80);const s1=await p.evaluate(()=>seen.at(-1));ok('a real finger on the snow is kept',!!s1&&s1[1]===true,s1);
await p.touchscreen.tap(...await p.evaluate(()=>{const r=document.getElementById('start').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}));await w(500);ok('a real finger on Play starts',await S()==='play',await S());
ok('play: the yard',await held([195,600])===true);ok('play: the sky',await held([195,120])===true);ok('play: the pause button still clicks',await held('#pauseBtn')===false);
for(const k of['selectstart','dragstart','dblclick','gesturestart'])ok('play: no '+k,await held([195,500],k)===true);
// drag, hold, and tap tap tap: every tap is heard and nothing is selected
const n=await p.evaluate(async()=>{const st=document.getElementById('stage'),ev=(t,id,x,y,o={})=>st.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,bubbles:true,cancelable:true,...o})),z=ms=>new Promise(r=>setTimeout(r,ms));let miss=0;const out=[];
 ev('pointerdown',50,200,700);ev('pointermove',50,240,700);await z(60);out.push(!!G.pad&&G.pad.sx>.3);ev('pointerup',50,240,700);out.push(!G.pad);
 ev('pointerdown',51,200,700);out.push(!!G.pad);/* its lift never comes */ev('pointerdown',52,260,650);out.push(!!G.pad&&G.pad.id===52);ev('pointerdown',53,100,650,{isPrimary:false});out.push(G.pad?.id===52);ev('pointercancel',52,0,0);out.push(!G.pad);return out});
ok('drag, lift, a lost lift, a second finger, a cancel',n.every(Boolean),n);
await p.evaluate(()=>{G.begin();let i=0;for(const k of Object.keys(UPS))if(k!=='yuzu'&&i++<5)G.run.up[k]=1;G.run.stage=10;G.openDraft()});await w(450);
ok('skill pick: a card still clicks',await held('#cards .card')===false);ok('skill pick: a skill to swap still clicks',await held('#mine [role=button]')===false);ok('skill pick: the heading',await held('#dTitle')===true);
await p.setViewportSize({width:390,height:380});await w(250);ok('a page that has to scroll still scrolls',await p.evaluate(()=>{const o=document.getElementById('draft');return o.scrollHeight>o.clientHeight+1})&&await held('#dTitle')===false);await p.setViewportSize({width:390,height:844});await w(250);
await p.evaluate(()=>document.getElementById('pauseBtn').click());await w(450);ok('pause: the sliders are kept from the phone',await held('#pause .vol')===true);const v0=await p.evaluate(()=>vol.m);const r=await p.evaluate(()=>{const r=document.querySelector('#pause .vol').getBoundingClientRect();return[r.left+r.width*.9,r.top+r.height/2]});await p.touchscreen.tap(...r);await w(80);ok('and still slide',await p.evaluate(()=>vol.m)>v0,v0);
await p.evaluate(()=>{G.begin();G.P.hp=1;for(let i=0;i<120*60&&G.S==='play';i++)G.step(1/120)});await w(500);ok('game over: the card',await held('#receipt')===true);await p.evaluate(()=>{navigator.canShare=()=>false;document.getElementById('share').click()});await w(900);
ok('share picture: may be held to save it',await held('#shareImg')===false&&await held('#shareImg','contextmenu')===false&&await held('#shareImg','selectstart')===false);ok('share picture: beside it not',await held('#shareSay')===true);
ok('nothing selected',await p.evaluate(()=>String(getSelection()))==='');ok('no errors',!errs.length,errs);console.log(bad?'FAIL '+bad:'PASS touch');await b.close();process.exit(bad?1:0);
