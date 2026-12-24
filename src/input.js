/* ───────── input: one thumb ─────────
   Drag: a stick appears under the thumb; a slight tilt creeps, a full tilt runs. Lift: stop. Tap: parry.
   There is no aiming: the big snowball goes to whoever threw last. */
let pad=null,touchUI=matchMedia('(pointer: coarse)').matches;
function toUnits(e){const r=cv.getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]}
const STICK=48,FULL=46,DEAD=9,TAP_T=170,TAP_D=11;
function padMove(x,y,t){
  const mx=x-pad.lx,my=y-pad.ly,mv=hyp(mx,my),kd=hyp(pad.kx,pad.ky); // a quick pull back counts for more than a slow one, so stopping is snappy and easing off stays fine
  if(mv&&kd>DEAD&&mx*pad.kx+my*pad.ky<0){const g=.22*clamp((mv/Math.max(4,t-pad.lt)*1000-180)/300,0,1),r=Math.min(mv*g,kd-kd/(1+g));pad.ax-=mx/mv*r;pad.ay-=my/mv*r}
  let dx=x-pad.ax,dy=y-pad.ay,d=hyp(dx,dy);
  if(d>STICK){pad.ax=x-dx/d*STICK;pad.ay=y-dy/d*STICK;dx*=STICK/d;dy*=STICK/d;d=STICK} // the base trails the thumb, so turning back has no slack
  pad.kx=dx;pad.ky=dy;const m=clamp((d-DEAD)/(FULL-DEAD),0,1)**1.35;pad.sx=d?dx/d*m:0;pad.sy=d?dy/d*m:0;
  pad.far=Math.max(pad.far,hyp(x-pad.x0,y-pad.y0));pad.lx=x;pad.ly=y;pad.lt=t;
}
const stopInput=()=>{pad=null;for(const k in keys)keys[k]=false;if(P){P.vx=P.vy=0;P.buf=0}};
/* An iPhone has no vibration for web pages. The one thing that ticks is a switch flipped by a real finger, so a see-through label of a hidden switch lies over the yard,
   and only the touch that hit a snowball is let through to it. It ticks as that finger lifts */
const TICK=THUMB&&!navigator.vibrate&&'switch'in HTMLInputElement.prototype?document.createElement('label'):null;
if(TICK){TICK.id='tick';TICK.setAttribute('aria-hidden','true');TICK.innerHTML='<input type="checkbox" switch tabindex="-1">';$('c').after(TICK)}
const HAPTIC=THUMB&&!!(TICK||navigator.vibrate);
/* What a phone does by itself with a finger on the glass, and a game must not have: the iOS magnifier (a tap and then a hold brings it up, whatever the CSS says),
   selecting, zooming, lifting a picture off the page, swiping back from the edge. Only cancelling the raw touch stops all of them.
   A cancelled touch never becomes a click, so buttons are left alone, and so are the score card, which is held to save it, and a page that has to scroll */
let lastTouch=-1e4;
document.addEventListener('touchstart',e=>{const t=e.target,again=e.timeStamp-lastTouch<450;lastTouch=e.timeStamp;if(t===TICK&&hapOn&&!again&&pad?.hit&&e.touches.length===1)return;const o=t.closest?.('.ov');if(!e.cancelable||t.closest?.('button,[role=button],#tune')||o&&o.scrollHeight>o.clientHeight+1&&!t.closest('.vol'))return;e.preventDefault()},{passive:false});
for(const k of['gesturestart','gesturechange','dblclick','selectstart','dragstart'])document.addEventListener(k,e=>{if(e.target.id!=='shareImg'&&!e.target.closest?.('#tune'))e.preventDefault()},{passive:false});
$('stage').addEventListener('pointerdown',e=>{if(pad&&e.isPrimary)pad=null; // a new first finger means the old one is gone, even if nobody said so
  if(S!=='play'&&S!=='title'||pad||e.target.closest('button,#opts,#set')||e.pointerType==='mouse'&&e.button)return;e.preventDefault();audioInit();touchUI=e.pointerType==='touch';
  const[x,y]=toUnits(e),t=e.timeStamp;pad={id:e.pointerId,ax:x,ay:y,x0:x,y0:y,lx:x,ly:y,t0:t,lt:t,far:0,used:false,kx:0,ky:0,sx:0,sy:0};if(e.pointerType!=='touch')try{$('stage').setPointerCapture(e.pointerId)}catch{} // a finger belongs to what it landed on anyway
  if(S==='play')skip();if(S==='play'&&anyRipe()){pad.used=true;const n=run.n;tap();pad.hit=run.n>n}}); // judged the moment the thumb lands. A touch that lands too early may still be a drag, so a miss is only called when it lifts
addEventListener('pointermove',e=>{if(!pad||e.pointerId!==pad.id||S!=='play'&&S!=='title')return;padMove(...toUnits(e),e.timeStamp)});
addEventListener('pointerup',e=>{if(ac&&ac.state!=='running')audioInit();if(!pad||e.pointerId!==pad.id)return;if(!pad.used&&e.timeStamp-pad.t0<=TAP_T&&pad.far<=TAP_D){if(S==='play')tap(true);else if(S==='title')nudge()}pad=null});
addEventListener('pointercancel',e=>{if(pad&&e.pointerId===pad.id)pad=null});
const HIT=/^(Space|KeyZ|KeyJ|Enter)$/;
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(e.repeat)return;if(S==='title'){if($('set').classList.contains('on'))$('setClose').click()}else S==='pause'?$('resume').click():pause();return}
  if(S==='title'){if(e.target.closest?.('button')&&!/^Arrow/.test(e.code)||e.repeat)return;touchUI=false;keys[e.code]=true;if(HIT.test(e.code)){audioInit();nudge()}return}
  if(S==='draft'){const n=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(n&&!e.repeat){touchUI=false;$('cards').children[n[1]-1]?.click()}return} // 1 2 3 take a card
  if(S!=='play')return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;audioInit();touchUI=false;keys[e.code]=true;if(HIT.test(e.code)){skip();tap()}});
addEventListener('keyup',e=>{keys[e.code]=false});
const away=()=>{if(S==='play')pause()};addEventListener('blur',away);document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else if(ac)ac.resume().catch(()=>{})});
addEventListener('contextmenu',e=>{if(e.target.id!=='shareImg')e.preventDefault()}); // the score card may be saved by hand
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,400)); // iOS tells the old size at first
