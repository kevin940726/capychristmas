/* ───────── state ───────── */
let S='title',P=null,boss=null,run=null,foes=[],gone=[],bullets=[],teles=[],hazards=[],parts=[],floats=[],rings=[],prints=[];
let tally=null,hs=0,trauma=0,time=0,flash=0,banner=null,wtime=0,slow=1,slowT=0,shT=0,botDir=null;
/* The game: snowballs are lobbed at marked spots. Run to the mark, tap as it lands, and it flies back at whoever threw it.
   A perfect tap sends a big one and stops time. A tap at nothing locks your hands for a second. One you cannot reach costs only the streak.
   Small enemies take 2 hits. Only skills change you; only stages change the enemies. */
const HOME={x:195,y:506},WARN=2.8,SHUT=1.5,REST=2.5,ZMIN=8; // the closing snow: seconds of warning (longer than any snowball flies), seconds to close, pause between two, and the last half-width: one place to stand
const stallT=n=>15+.5*Math.min(n,40)+(n%5?0:15); // seconds of fight before it starts: 15 at first, later in harder stages, much later for a boss
const STRETCH=29,RING=36,GRACE=.045,BONK=24,SPLASH=42;
const early=()=>Math.max(0,1-(run.stage-1)/4); // the first four stages forgive more: 1 at stage 1, 0 from stage 5
const winT=()=>(clamp(TUNE.win-.0055*lvl(),.1-Math.min(.034,.0017*Math.max(0,run.stage-22)),.22)+.09*early())*(1+SK.eyes[run.up.eyes]/100),perfT=()=>Math.max(.045,winT()*.3),lockS=()=>TUNE.lock*(1-.12*early())*(1+.5*Math.min(3,P.miss)); // misses in a row lock longer: 1, 1.5, 2, 2.5 s
const off=b=>hyp(b.lx-P.x,(b.ly-P.y)*(b.ly<P.y?.75:1)); // a ball behind you passes over your head on its way down, so it looks nearer than its mark
const reach=()=>40+10*early()+(run.up.eyes>2?12:0); // how far from a mark you can still catch
// what each skill is worth at level 0, 1, 2, 3. The cards read the same numbers
const SK={chain:2,big:[2,3,3.5,4],split:[0,1,2,2],dash:[0,1,1.5,2],frost:[0,1,1.2,1.4],eyes:[0,10,20,30],red:[0,1,2,3],still:[0,1,2,3],yuzu:[0,1,2],
  just:[0,0,1,1],bowl:[0,1,2,2],spud:[0,5,6,7],hop:[0,1,2,2],zip:[0,.7,1,1.3],graze:[0,2,3,4]};
const soft=d=>d>4?4+(d-4)*.5:d; // skills add up, but past four hits in one snowball only half of the rest counts
const JUST=.35,ZIP=1.4,YAM=[0,1,1.5,1.5],SPUD=6,NEAR=70; // tap this soon after running; how much faster; what a sweet potato adds; how long it lies there; how close a red one must land
// the field has a fixed size in map units; the 3D camera fits it to any screen
const fieldTop=()=>142,FIELD_BOTTOM=664;
const mix=was=>{const a=[0,1,2,3,4];for(let i=4;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}if(was&&a[0]===was[0])a.push(a.shift());return a}; // never the same start twice in a row
function newRun(){
  P={x:W/2,y:510,px:0,py:0,dir:2,face:Math.PI/2,moving:false,walk:0,step:0,cd:0,cdMax:1,safe:0,legs:0,since:9,yam:0,zip:0,shove:0,hot:0,late:0,miss:0,ax:W/2,ay:510,camp:0,deny:0,ready:0,ouch:0,tapT:0,buf:0,inv:0,hp:3,maxHp:3,combo:0,arm:0,armA:0,say:0,pop:0,vx:0,vy:0,fx:0,fy:0};
  P.px=P.x;P.py=P.y;
  const up={};for(const k in UPS)up[k]=0;const tour=run&&!run.stage&&run.tour||mix(run&&run.tour); // what the title showed is where it starts
  run={tws:{},met:{},song:0,streakB:0,pfs:0,fresh:[],ate:0,cutS:0,cuts:0,cleared:false,score:0,shown:0,n:0,perf:0,best:0,fails:0,stage:0,up,killer:null,t:0,ft:0,phase:'intro',pt:0,tut:0,moved:0,quit:false,noHit:true,place:tour[0],tour,leg:0,queue:[],hpMax:1,hpShown:1,dirT:1,zen:0,relT:-9,spuds:[],zone:{done:0,t:99,to:null},redHint:0,wt:0,land:[],back:0,s0:0,seat:0,yz:null,yzN:0,yzT:0,ar:{},obs:[]};
  tally=null;foes=[];gone=[];bullets=[];teles=[];hazards=[];parts=[];floats=[];rings=[];prints=[];hs=trauma=flash=0;slow=1;slowT=0;boss=null;
}
/* You stand in a small trampled patch and they stand around it: left, right and above. No net, no two sides */
const SHAPE={title:{a:124,b:88},oval:{a:143,b:134},runway:{a:146,b:88},corridor:{a:86,b:140},donut:{a:146,b:138},diamond:{a:156,b:146,f:t=>(Math.abs(Math.cos(t))**1.25+Math.abs(Math.sin(t))**1.25)**-.8}};
const YARD={x:195,y:506,id:'oval',f:null,...SHAPE.oval},rim=t=>YARD.f?YARD.f(t):1;
const inYard=(x,y,k=1,Y=YARD)=>{const u=(x-Y.x)/Y.a,v=(y-Y.y)/Y.b,q=hyp(u,v)/(rim(Math.atan2(v,u))*k);return q>1?[Y.x+(x-Y.x)/q,Y.y+(y-Y.y)/q]:[x,y]},soon=()=>run&&run.zone.to||YARD,tight=()=>Math.min(soon().a,soon().b)<50; // soon: the yard as it will be. Once the line is drawn, everything lands inside it
/* What makes a stage its own place: a yard shape (s), things standing in it (stone, pile, ice: how many) and at most one rule. At most two twists at once.
   stone: solid, flat shots and rolling snowballs break on it. pile: the same, but red splashes, rolling ones and a charging boss knock it down. ice: you slide.
   night: the lights go out. volley: no red, no pauses. redrain: mostly red. After 30, stages 21 to 30 come round again */
const ARENA={0:{s:'title'},6:{s:'runway'},7:{ice:1},9:{s:'corridor'},10:{pile:2},11:{stone:1},12:{s:'diamond'},13:{volley:1},14:{s:'donut'},15:{ice:1,pile:1},16:{ice:2},17:{s:'runway',pile:2},18:{s:'diamond',stone:2},19:{night:1},20:{pile:2},
  21:{stone:1,pile:2},22:{redrain:1},23:{s:'donut',ice:1},24:{volley:1,ice:1},25:{pile:2},26:{s:'diamond',night:1},27:{stone:2},28:{s:'corridor',ice:1},29:{redrain:1,pile:2},30:{night:1,stone:2}};
const OBR={stone:20,pile:24,ice:48},PR=14,solid=o=>o.k!=='ice';
const fightNow=()=>S==='play'&&run.phase==='fight';
const MORE=['wind','flip','moon','twice','tiny']; // flip and tiny only change what it looks like
function setArena(n){
  const {x,y,a,b}=YARD,was=run&&(run.zone.done>0||n>1);  const c=ARENA[n>30?21+(n-21)%10:n]||{},s=c.s||'oval';Object.assign(YARD,{id:s,f:null,...HOME},SHAPE[s]);if(!run)return;run.ar=c;if(n>FINAL&&n%5){const w=(n-FINAL-1)/5|0,e=(w*3+[0,0,0,1,2][n%5])%5;if(n%5!==2)run.ar={...c,[MORE[e]]:1};if(w>2&&n%5===4)run.ar={...run.ar,[MORE[(e+2)%5]]:1}}run.x2=0;if(run.odd&&n%5){run.ar={...run.ar,[run.odd]:1};run.x2=1}run.odd=null; // a new rule every five endless stages, then two at once
  run.obs=[];if(s==='donut'){const dx=YARD.x-P.x,dy=YARD.y-P.y,d=hyp(dx,dy),m=Math.max(0,42+PR+12-d),a=d>1?Math.atan2(dy,dx):-Math.PI/2;run.obs.push({k:'heap',x:YARD.x+Math.cos(a)*m,y:YARD.y+Math.sin(a)*m,r:42})} // never on top of whoever is standing there
  for(const k of['stone','pile','ice'])for(let i=0;i<(c[k]||0);i++){const r=OBR[k];let best=-1e9,b=null;for(let j=0;j<24;j++){const a=rng()*TAU,q=Math.sqrt(rng())*(k==='ice'?.6:.58),t=rim(a),x=YARD.x+Math.cos(a)*YARD.a*q*t,y=YARD.y+Math.sin(a)*YARD.b*q*t;let d=Math.min(90,hyp(x-P.x,y-P.y)-r);for(const o of run.obs)d=Math.min(d,hyp(o.x-x,o.y-y)-o.r-r);if(d>best){best=d;b={k,x,y,r}}}if(best>30)run.obs.push(b)}
  run.leg=Math.max(0,(n-1)/5|0);run.place=n<=FINAL?run.tour[run.leg]:n<=FINAL+5?5:n%5===1?(run.place+1+(rng()*5|0))%6:run.place; // another place every five stages, in an order nobody knows. The bath yard waits behind the end
  clampP();run.zone={done:0,t:stallT(n),to:null,shut:0,open:was?{x,y,a,b,u:0}:null};if(was)Object.assign(YARD,{x,y,a,b});
}
// keep a point out of solid things, m away from them
function dry(x,y,m){for(let i=0;i<2;i++){for(const o of run.obs)if(solid(o)){const d=hyp(x-o.x,y-o.y),w=o.r+m;if(d<w){const a=d>1?Math.atan2(y-o.y,x-o.x):Math.atan2(YARD.y+30-o.y,YARD.x+9-o.x);x=o.x+Math.cos(a)*w;y=o.y+Math.sin(a)*w}}[x,y]=m>PR?inYard(x,y,.93,soon()):inYard(x,y)}return[x,y]}
const clampP=()=>{[P.x,P.y]=dry(P.x,P.y,PR)};
// how far it is on foot, walking round whatever stands between
const path2=(ax,ay,bx,by)=>{const l=hyp(bx-ax,by-ay);let e=0;if(l>1)for(const o of run.obs)if(solid(o)){const t=clamp(((o.x-ax)*(bx-ax)+(o.y-ay)*(by-ay))/l/l,0,1),d=hyp(ax+(bx-ax)*t-o.x,ay+(by-ay)*t-o.y);if(d<o.r+PR)e+=(o.r+PR-d)*1.1+4}return l+e};
function crumble(o){run.obs=run.obs.filter(q=>q!==o);sfx.plop();addShake(.18);for(let i=0;i<3;i++)sparks(o.x+(i-1)*12,o.y,-1.57,6,'#fff')}
/* Stage 20 is the final boss. After it the game is endless: the same curve goes on at less than half the slope, and it is back every fifth stage with one more trick */
const FINAL=20,SNOW=40,BOSSES=['tree','giraffe','chick','twin'],bossOf=n=>BOSSES[n/5-1]||'twin',isBoss=()=>run.stage%5===0,loopN=()=>Math.max(0,Math.ceil((run.stage-FINAL)/5)),heat=()=>1+Math.min(loopN(),6)*.1;
/* The difficulty curve. L is the pressure of a stage: it rises by one a stage, on a sawtooth of five:
   a breather after each boss, two climbs, a short rest, then the boss. Everything below reads L. */
const SAW=[-1.6,.2,1.2,-.4,0],lvl=()=>Math.max(.4,Math.min(run.stage,FINAL)+Math.max(0,Math.min(run.stage,32)-FINAL)*.55+Math.max(0,run.stage-32)*.36+(run.stage>5?1:.5)*SAW[(run.stage-1)%5]);
const spd=()=>{const L=lvl();return TUNE.speed*Math.min(2.6,.82+.04*Math.min(L,14)+.034*Math.max(0,L-14))}; // ball speed
const beatT=()=>clamp(1.35-.028*lvl(),.76,1.3);              // how fast rhythms are played. Never so fast that every landing falls in one place
// calm: the whole world runs 12% slower to begin with and is back at full speed by stage 22. The waits between throws are not stretched, and you slow down less than the snowballs do
const pace=()=>calm?.88+.12*clamp((run.stage-10)/12,0,1):1;
const gapT=()=>(.35+1.15*Math.exp(-.09*lvl()))*pace()*(run.ar.volley?.6:1);                 // the breath between two performers
const lead=()=>clamp((lvl()-5)*.05,0,.7);                     // share of throws aimed ahead of you
const redP=()=>run.stage<4||run.ar.volley?0:run.ar.redrain?.85:clamp(.2+(run.stage-4)*.03,0,.65); // rhythms that end on a red one
const verse=()=>run.stage>20?2:run.stage>10?1:0;              // the same tune, longer
const bossHp=n=>n<=FINAL?Math.round((n===10?1.08:n===5?.85:1)*(15+n)*(1+Math.max(0,n-15)*.04)):42+Math.round((n-FINAL)*2.4); // in plain hits
const WAVES=[0,['kid','kid'],['kid','elfy','kid'],['duck','kid','elfy'],['snowman','kid','kid'],0,
  ['croc','kid','elfy','kid'],['orb','kid','duck','elfy'],['uncle','croc','elfy','kid'],['faker','snowman','duck','kid'],0,
  ['bill','kid','elfy'],['curver','faker','uncle','elfy'],['kid','orb','croc','elfy'],['fox','snowman','curver','duck','kid'],0,
  ['fox','croc','orb','duck','elfy','thirty'],['uncle','curver','bill','snowman','kid','croc'],['duck','bill','faker','croc','fox','kid','orb'],['snowman','curver','faker','orb','uncle','elfy'],0,
  ['croc','orb','fox','duck','elfy'],['bill','uncle','curver','faker','fox'],['snowman','thirty','uncle','croc','orb'],['elfy','orb','faker','croc','kid','kid'],0,
  ['bill','faker','curver','fox','croc'],['uncle','snowman','orb','curver','duck'],['duck','uncle','thirty','bill','faker','fox'],['uncle','snowman','bill','croc','curver','orb'],0];
const KO={thirty:1.6,kid:1.35,uncle:1.75,croc:1.5,duck:1.6,snowman:1.7,orb:1.5,curver:1.5,fox:1.9,bill:1.7,faker:1.9}; // these have their own way of being beaten, and how long it takes
const FOE={thirty:{hp:1,r:17,s:1},kid:{hp:2,r:19,s:.86},elfy:{hp:2,r:20,s:.95},duck:{hp:2,r:21,s:1},croc:{hp:3,r:25,s:1},orb:{hp:2,r:23,s:1},fox:{hp:2,r:21,s:1},bill:{hp:2,r:21,s:1},uncle:{hp:3,r:21,s:1},faker:{hp:2,r:20,s:1},curver:{hp:2,r:21,s:1},snowman:{hp:3,r:27,s:1.12}}; // in plain hits
function mkFoe(type){
  const b=BOSS[type],n=run.stage,side=rng()<.5?-1:1;
  const hp=b?bossHp(n):Math.max(1,Math.min(4,FOE[type].hp+Math.floor((Math.min(n,21)-1)/10)+(run.ar.volley?1:0))+(n>44)+(n>66)-(run.ar.redrain?1:0));
  const f={type,boss:!!b,x:b?W/2:side<0?-30:W+30,y:b?-90:lerp(fieldTop()+20,MID-62,rng()),tx:W/2,ty:0,mv:120,home:homeY(),hp,max:hp,flash:0,sq:0,stun:0,t:rnd(9),walk:0,wind:0,windD:1,cd:.5+rng(),idle:0,r:b?42:FOE[type].r,p2:false,mode:b?'enter':'walk',wait:0,script:null,side:b&&loopN()?overtime():null,up:0,upT:0,sw:0,swT:0,form:'block',ret:0,yz:6,lw:type==='tree'?104:84,sideW:3,swat:0,str:null,daze:0,sixth:6};
  if(!b){const k=run.seat++%4;f.high=run.seat>4;f.zone=k===0?-1:k===1?1:0;const s=f.zone||side;f.x=s<0?-30:W+30;f.y=f.zone?lerp(350,440,rng()):lerp(fieldTop()+30,MID-20,rng());spot(f)}return f;
}
const LAMPS=[[20,250],[367,262]]; // nobody hides behind a lamp post
function spot(f){ // walk to a free place in the upper field
  let best=-1e9;for(let i=0;i<18;i++){const x=f.zone?f.zone<0?rnd2(6)+(f.high?58:30):W-(f.high?58:30)+rnd2(6):(foes.length>4?110:70)+rng()*(W-(foes.length>4?220:140)),y=f.zone?f.high?lerp(262,318,rng()):lerp(385,448,rng()):lerp(fieldTop()+30,MID-24,rng());let d=999;{const q=inYard(x,y,1.12);if(q[0]===x&&q[1]===y)d=-500;if(LAMPS.some(l=>Math.abs(x-l[0])<44&&y<l[1]+2&&y>l[1]-95))d=-400}for(const o of foes)if(o!==f)d=Math.min(d,Math.min(120,hyp(o.tx-x,(o.ty-y)*.8))+rng()*8);if(d>best){best=d;f.tx=x;f.ty=y}}
  f.idle=f.type==='bill'?1e9:2.5+rng()*3; // the shoebill stands where it stands
}
function startStage(){
  const n=++run.stage;tally=null;cut.at=-99;run.pfs=0;run.fresh=[];run.phase='intro';run.pt=0;run.ft=0;run.land=[];run.seat=0;run.s0=run.score;run.yz=null;run.yzN=n===FINAL?2:n===FINAL-1?1:run.stage<=10?isBoss()?3:1:n===15?2:isBoss()||rng()<(n<FINAL?store.get('bathed',0)?.75:1:.35)?1:0;run.yzT=2+rng()*2;run.noHit=true;run.dirT=n<3?.9:.6;boss=null;foes=[];P.cd=0;run.zen=run.tip=run.fanTip=run.redHint=0;run.peek=null;run.spuds=[];setArena(n);run.verseUsed=0;
  if(isBoss()){const id=bossOf(n);boss=mkFoe(id);foes=[boss];run.queue=[];boss.script=SCRIPT[id]();run.hpMax=boss.max;banner={t:0,d:1.8,top:L.ding,a:L.attempt(n),b:bossName(id,n)};run.pals=id==='twin'?Math.min(4,loopN()):0;
    if(loopN()>1)for(const k of['kid','croc','duck','fox'].slice(loopN()%2,loopN()%2+2)){const f=mkFoe(k);foes.push(f);run.hpMax+=f.max}} // from the second time round it brings company
  else{let w=WAVES[n];if(!w){w=[];for(let i=0;i<Math.min(10,6+Math.floor((n-28)/5));i++)w.push(pick(['kid','elfy','duck','uncle','snowman','faker','curver','croc','orb','fox','bill','thirty']))}
    run.tut=0;if(n<3&&!store.get('tut5',false)&&(store.get('far',0)<3||store.get('need',false))||wantHelp){run.tut=run.teach=1;run.ask=wantHelp;wantHelp=false}
    if(n>=3&&store.get('far',0)<n)store.set('far',n);if(n===1&&!run.tut&&store.get('far',0)>=3)w=['kid','elfy','kid']; // whoever has been here before starts with a full yard
    run.queue=w.map(mkFoe);run.hpMax=run.queue.reduce((a,f)=>a+f.max,0);
    const nw=[...new Set(w)].filter(k=>!run.met[k]);const lk=w[w.length-1];if(!nw.length)run.met[lk]++;for(const k of nw)run.met[k]=1;run.fresh=nw.slice(); // only newcomers are introduced, standing on the card
    banner={t:0,d:nw.length?2:1.3,top:L.incoming,a:nw.length?nw.map(k=>NAMES[k][lang]).join(lang==='zh'||lang==='ja'?'、':', '):ENCORE[lk][(run.met[lk]-1)%2][LANGS.indexOf(lang)],b:L.attempt(n)}}
  const tw=['wind','flip','tiny','moon','twice','volley','redrain','night',YARD.id,'stone','pile','ice'].filter(k=>k===YARD.id||k==='endless'?L.tw[k]:run.ar[k]).map(k=>{const again=run.tws[k]=(run.tws[k]||0)+1;return k==='stone'?L.tw.stone[run.place]:again>1&&L.tw2[k]||L.tw[k]});if(boss)tw.unshift(run.pals?L.pals(run.pals):L.bl[boss.type]);if(n<FINAL&&n%5===1)tw.unshift(L.toBath(FINAL+1-n,L.at[run.place]));if(n>FINAL&&n<SNOW&&n%5===1)tw.unshift(L.toSnow(SNOW-n));if(tw.length)banner.tw=tw[0],banner.d+=.3; // one thing at a time: the biggest change is named, the rest can be seen
  run.hpShown=run.hpMax;if(!isBoss())sfx.go();else if(!band('ding',.2,1.7))sfx.ding();
}
const clearT=()=>isBoss()?bossOf(run.stage)==='giraffe'?.8:1.5:.25; // when the marks for a stage come up: once whoever lost has finished losing
const hpLeft=()=>[...foes,...run.queue].reduce((a,f)=>a+Math.max(0,f.hp),0);

/* ───────── attacks ───────── */
const R0={yuzu:9,ball:11,ice:9,shard:7,burst:15,big:24};
let uid=0;
function shoot(k,x,y,a,v,o){
  const b={id:++uid,k,x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:R0[k],own:0,red:0,rot:rnd(TAU),vr:rnd(-3,3),t:0,delay:0,graze:false,perf:false,dmg:1,rally:0,max:0,src:null,tgt:null,home:0,touch:0,...o};
  if(k==='big')b.vr*=.4;bullets.push(b);return b;
}
// v: the ball's speed. Given one, a growing share of throws aims at where you will be, so drifting sideways is no free pass
const toP=(x,y,v)=>{let tx=P.x,ty=P.y;if(v&&!run.tut&&rng()<lead()){const t=hyp(tx-x,ty-y)/(v*spd())*rnd(.55,1);tx=clamp(tx+P.fx*t,24,W-24);ty=clamp(ty+P.fy*t,MID+40,FIELD_BOTTOM)}return Math.atan2(ty-y,tx-x)};
const bossShot=(k,a,v,o)=>{voice(boss.type,3.4);boss.sq=.5;boss.th=.34;sfx.toss();if(!store.get('fan',false)){store.set('fan',true);if(run.stage<12)run.fanTip=2.8}return shoot(k,boss.x+rnd(-8,8),boss.y+26,a,v*spd(),{src:boss,...o})};
/* Where the next one lands. The throwing rhythm is the landing rhythm, and each enemy walks its own shape: TURN is how far it turns between throws.
   A spot is never further than you can walk in the time between two landings, so a miss is always a choice or a mistake */
const TURN={thirty:1.3,kid:Math.PI,elfy:.35,duck:2.2,uncle:1.57,snowman:2.6,faker:2.9,curver:1.05,croc:2.4,orb:.8,fox:1.9,bill:2.7,tree:2.2,giraffe:1.3,chick:.5,twin:2.5};
const flyT=()=>clamp(1.55-.032*lvl(),.78,1.55),stretch=()=>clamp(.62+.018*lvl(),.62,.95),HANG=.45;
function landing(f,at){
  run.land=run.land.filter(l=>l.t>run.wt-.1);let prev={x:P.x,y:P.y,t:run.wt},next=null;for(const l of run.land)if(l.t<=at){if(l.t>=prev.t)prev=l}else if(!next||l.t<next.t)next=l;
  const far=(a,b)=>Math.max(0,b-a-.3)*LEG*stretch(),d=clamp(far(prev.t,at),0,215);if(f.ang===undefined)f.ang=Math.atan2(YARD.y-prev.y,YARD.x-prev.x)+rnd2(1.2);else f.ang+=TURN[f.type];
  let x=prev.x,y=prev.y,best=-13;for(const t of[0,Math.PI,1.57,-1.57]){const[u,v]=inYard(prev.x+Math.cos(f.ang+t)*d,prev.y+Math.sin(f.ang+t)*d,.9,soon()),q=hyp(u-prev.x,v-prev.y);if(q>best+12){best=q;x=u;y=v}if(best>d*.8)break} // turned back by the edge of the yard: take the next best way
  if(next){const m=far(at,next.t)+20,q=hyp(x-next.x,y-next.y);if(q>m){x=next.x+(x-next.x)*m/q;y=next.y+(y-next.y)*m/q}}
  [x,y]=dry(x,y,24);{const q=path2(prev.x,prev.y,x,y);if(q>d+14)[x,y]=dry(prev.x+(x-prev.x)*(d+14)/q,prev.y+(y-prev.y)*(d+14)/q,24)} // the way round something counts
  if(camping()&&hyp(x-P.x,y-P.y)<reach()+26)[x,y]=inYard(P.x+(P.x<195?125:-125),y,.9,soon());
  return[x,y];
}
const LEG=215,walkV=()=>TUNE.walk*(calm?1.38:1.5),reachable=(x,y,t)=>run.land.every(l=>l.t<run.wt||hyp(l.x-x,l.y-y)<=Math.max(0,Math.abs(l.t-t)-.2)*LEG*.95+20);
const rnd2=a=>(rng()-.5)*2*a;
const HAND={thirty:66,tree:118,twin:84,giraffe:8,chick:20,bill:62,croc:40,uncle:62,fox:52,orb:46,elfy:56,snowman:30}; // how high the hand, beak or treetop is that lets go of it
function lob(f,k,sx,sy,o={}){
  if(o.red&&tight())o.red=0; // no room to dodge: it comes as a white one
  const T=o.T||((run.tut?1.9:flyT())+(o.hang?HANG:0))*(run.ar.moon?1.5:1),at=run.wt+T;let x,y;
  if(o.same)[x,y]=f.lastL;
  else if(o.red&&(camping()||f.lastL))[x,y]=camping()?[P.x,P.y]:f.lastL;                      // red ones land where you just were
  else if(!run.tut&&!camping()&&rng()<.16&&reachable(P.x,P.y,at))[x,y]=[P.x,P.y]; // some are still meant for you
  else[x,y]=landing(f,at);
  if(run.tut&&!o.red&&hyp(x-P.x,y-P.y)<95)[x,y]=inYard(P.x+(P.x<YARD.x?110:-110),P.y,.8); // far enough to have to run
  if(!boss&&!camping()){const no=(u,v)=>bullets.some(b=>b.lob&&!b.own&&!b.dead&&b.src!==f&&!b.red!==!o.red&&Math.abs(b.T-b.t-T)<.55&&hyp(b.lx-u,b.ly-v)<SPLASH+26); // "stand here" and "leave" never on one spot at one time
    for(let i=0;i<8&&no(x,y);i++){const a=rng()*TAU;[x,y]=dry(...inYard(x+Math.cos(a)*70,y+Math.sin(a)*70,.9,soon()),24)}}
  if(!o.red){[x,y]=inYard(x,y,1,soon());y=Math.min(y,Math.max(YARD.y,618))} // not under the thumb
  if(!o.red)[x,y]=inYard(x,y,1,soon()); // a red one may land on the part that is going under, but never where the snow will push you
  if(!o.red){f.lastL=[x,y];run.land.push({x,y,t:at})}
  return shoot(k,sx,sy,0,0,{src:f,h0:HAND[f.type]??34,lob:1,moon:run.ar.moon,sx,sy,lx:x,ly:y,T,...o});
}
/* Learning happens inside stage 1, with its own snowballs. The first one does not land until you stand on its mark, and then waits right above you for the tap. Help is only drawn for whoever hesitates.
   A snowball hit without any waiting ends it, so whoever knows the game never notices. After a hit with help the next one comes down by itself; miss it and the one after waits again */
let wantHelp=false; // asked for in the settings
const lesson=()=>bullets.find(b=>b.lob&&!b.own&&!b.red&&!b.dead),inRing=b=>hyp(b.lx-P.x,b.ly-P.y)<=reach();
function waits(b,dt){const on=inRing(b),left=b.T-b.t-(on?.04:.75),go=clamp(on?left:dt*left/.3,0,dt);if(go<dt*.5)b.held=(b.held||0)+dt;b.over=on&&left<.001?(b.over||0)+dt:0;return go}
function learnt(b){if(b.held>.35){run.teach=0;run.aided=1;if(!run.ask)store.set('need',true);return} // need: got this far only with help, so stage 3 does not count as knowing how
  run.tut=0;store.set('tut5',true);if(run.aided){run.tip=4;float(P.x,P.y-80,L.good,20,'#f4ecd8',1.2)}}
function helpStep(dt){const b=lesson(),on=b&&inRing(b);run.still=b&&!on&&!P.moving?(run.still||0)+dt:0;
  run.show=!b?'':on?b.over>.2?'tap':'':run.still>(run.ask?0:.7)||b.held>.3?'go':''}
const camping=()=>!run.tut&&!tight()&&P.camp>4; // rooted to one spot: nothing is thrown there any more, except the red ones
const lobU=b=>{if(!b.hang)return b.t/b.T;const m=(b.T-HANG)*.62;return b.t<m?b.t/(b.T-HANG):b.t<b.T-(b.T-HANG)*.22?.62+.03*(b.t-m)/(b.T-m):lerp(.65,1,(b.t-b.T+(b.T-HANG)*.22)/((b.T-HANG)*.22))};
/* No stage goes on for ever: after stallT seconds the snow closes in, like the circle in a battle royale, again and again until there is one place left to stand and the only way out is to hit back. A line on the ground shows the yard to come, off centre and leaning away from where you stand; then the bank slides in as far as the line.
   It never hurts: it shoves you along, buries what stands in its way and pushes fallen things in front of it. The next stage starts with a full yard again */
function zoneStep(dt,fight){
  const z=run.zone,ease=u=>u*u*(3-2*u),mix=(p,q,k)=>{for(const i of['x','y','a','b'])YARD[i]=lerp(p[i],q[i],k)};
  if(z.open){const o=z.open;o.u=Math.min(1,o.u+dt/.7);mix(o,{...HOME,...SHAPE[YARD.id]},ease(o.u));if(o.u>=1)z.open=null;clampP();return}
  if(!fight&&!z.shut){z.to=null;return}
  if(!z.to){
    if(run.tut||run.stage<2||z.last||(z.t-=dt)>0)return;const s=.62,a=Math.max(ZMIN,YARD.a*s),b=Math.max(ZMIN,YARD.b*s);
    const u=(YARD.x-P.x)/YARD.a,v=(YARD.y-P.y)/YARD.b,t=hyp(u,v)>.12?Math.atan2(v,u)+rnd2(.6):rng()*TAU,q=.95*rim(t);
    z.to={x:YARD.x+Math.cos(t)*q*(YARD.a-a),y:YARD.y+Math.sin(t)*q*(YARD.b-b),a,b};z.warn=WARN;z.hum=0;sfx.snowWarn();return}
  if((z.hum-=dt)<=0){z.hum=z.shut?.12:.4;const a=rng()*TAU,r=rim(a);if(z.shut){sfx.snowRoll();addShake(.1)}crumbs(YARD.x+Math.cos(a)*YARD.a*r,YARD.y+Math.sin(a)*YARD.b*r,z.shut?4:2)}
  if(!z.shut){if((z.warn-=dt)<=0){z.from={x:YARD.x,y:YARD.y,a:YARD.a,b:YARD.b};z.u=0;z.shut=1;z.done++;z.hum=0}return}
  z.u=Math.min(1,z.u+dt/SHUT);mix(z.from,z.to,ease(z.u));
  const m=Math.min(YARD.a,YARD.b);for(const o of[...run.obs]){const k=(m-(solid(o)?o.r+PR*2:0))/m,[x,y]=inYard(o.x,o.y,Math.max(.01,k));if(hyp(x-o.x,y-o.y)>.5)solid(o)?crumble(o):run.obs.splice(run.obs.indexOf(o),1)}
  for(const q of[run.yz,...run.spuds])if(q)[q.x,q.y]=inYard(q.x,q.y,.88);
  if(run.phase!=='dead'){const x=P.x,y=P.y;clampP();if(hyp(P.x-x,P.y-y)>.02){if(P.shove<=0){P.say=1.1;sfx.plop();crumbs(x,y,8)}P.shove=.25}}
  if(z.u>=1){z.last=Math.max(z.to.a,z.to.b)<=ZMIN;if(z.last&&fight)float(P.x,P.y-84,L.zoneEnd,19,'#fff',1.6);z.to=null;z.shut=0;z.t=REST}
}
const crumbs=(x,y,n)=>{for(let i=0;i<n&&parts.length<90;i++)parts.push({k:'snow',x:x+rnd(-14,14),y:y+rnd(-6,6),vx:rnd(-60,60),vy:rnd(-150,-40),g:520,t:0,d:rnd(.35,.6),r:rnd(2,5)})};
/* Sometimes a yuzu drops into the yard, only when one is missing from your head: once a stage and twice against a boss; after stage 10 one in three stages, once against a boss.
   It lands away from you and stays YZ seconds. Clearing the stage first sends it to you anyway */
const YZ=8;
function yuzuStep(dt,fight){
  const q=run.yz;if(!q){if(fight&&!run.tut&&run.yzN>0&&P.hp<P.maxHp&&(run.yzT-=dt)<=0){let best=-1,o=null;for(let i=0;i<6;i++){const a=rng()*TAU,r=.35+rng()*.5,x=YARD.x+Math.cos(a)*YARD.a*r,y=YARD.y+Math.sin(a)*YARD.b*r,d=Math.min(130,hyp(x-P.x,y-P.y));if(d>best){best=d;o={x,y,t:0}}}[o.x,o.y]=dry(o.x,o.y,26);run.yz=o;if(!store.get('yz1',false)){store.set('yz1',true);run.yzTip=4}run.yzN--;run.yzT=9+rng()*4}return}
  q.t+=dt;if(run.phase==='clear'){const k=Math.min(1,dt*7);q.x=lerp(q.x,P.x,k);q.y=lerp(q.y,P.y,k);q.t=Math.min(q.t,YZ-2.1)}
  if(q.t>.45&&run.phase!=='dead'&&hyp(q.x-P.x,q.y-P.y)<34){run.yz=null;if(P.hp<P.maxHp)P.hp++;P.pop=.6;sfx.nice(4);buzz(15);float(P.x,P.y-74,L.gotYz,19,'#ffc84a',.9);sparks(q.x,q.y,-1.57,8,'#ffd84d')}
  else if(q.t>YZ)run.yz=null;
}
const SAFE=.15; // nothing can hurt you until this long after the ball you hit would have landed: two landing almost together count as one beat. Shorter than the closest two beats of any tune (.2), so it never excuses a missed one
function landed(b){ // nobody caught it
  b.dead=true;const d=hyp(b.lx-P.x,b.ly-P.y);if(!b.red&&d<=reach())run.gone=time;sfx.plop();sparks(b.lx,b.ly,-1.57,b.red?9:5,b.red?'#ff7a6a':'#fff');if(b.red)for(const o of run.obs)if(o.k==='pile'&&hyp(o.x-b.lx,o.y-b.ly)<o.r+SPLASH*.7)crumble(o);if(run.phase!=='fight')return;
  if(P.safe>0&&d<=reach())return;
  if(run.tut&&!b.red){run.teach=1;if(d<=reach())float(P.x,P.y-62,L.late,17,'#fff',1.1)}
  if(!b.red&&b.src&&foes.includes(b.src)&&d>BONK&&b.src.stun<=0){b.src.gloat=.75;if(run.t-(run.hehT||-9)>1.2){run.hehT=run.t+rnd(2.5);sfx.heh()}}
  if(b.red&&run.up.graze&&P.inv<=0&&d>SPLASH&&d<=SPLASH+NEAR&&foes.includes(b.src)){P.say=1;for(const o of foes)o.daze=0;for(const o of run.up.graze>2?foes:[b.src]){o.daze=6;if(!o.boss){o.stun=Math.max(o.stun,1.5);o.str=null;o.wind=0;teles=teles.filter(t=>t.f!==o)}}} // it lands beside you and you do not react
  if(d<=(b.red?SPLASH:BONK)){if(!b.red&&P.inv<=0)P.late=1;hurt(b.src?b.src.type:null,b.red);return}
  if(!b.red&&P.inv<=0&&P.combo>0){if(P.combo>2)float(b.lx,Math.min(b.ly-14,hyp(b.lx-P.x,b.ly-P.y)<70?P.y-70-P.hp*13:1e4),L.dropped,15,'#ff9d86',.8);const c=P.combo>>1;unstreak();P.combo=c}
  else if(!b.red&&P.inv<=0&&d<=reach())float(P.x,P.y-62,L.late,16,'#ff9d86',.9); // you were in the ring and did nothing
}
/* Every enemy plays its own fixed tune. Beats are seconds at the opening pace; lines 2 and 3 are the longer versions met after stages 10 and 20.
   h: the ball hangs in the air, then drops fast */
const TUNES={
thirty:{v:150,k:'big',s:[['h0'],['h0',1.1],['h0',1.1,1.35]]},                  // one snowball, three times its own size
kid:{v:180,s:[[0,.55],[0,.55,.8],[0,.55,.8,1.35,1.6]]},                       // 1-2
elfy:{v:172,s:[[0,.4,.8],[0,.4,.8,1.55],[0,.4,.8,1.55,1.95]]},                 // 1-2-3
duck:{v:180,s:[['aim',.9],['aim',.9,1.2],['aim',.9,1.2,1.8]]},                // one fast shot ... 2
uncle:{v:185,s:[['lane',.95,1.55],['lane',.95,1.55,1.8],['lane',.95,1.25,1.8,2.05]]}, // a rolling one to dodge, then 1-2
snowman:{v:150,k:'big',s:[['h0'],['h0',.95],['h0',.95,1.6]]},                  // hangs, hangs, drops
faker:{v:200,s:[[0,.5,.75],[0,.5,.75,'h1.5'],[0,.5,.75,'h1.5',1.9]]},          // pretends, then 1-23
curver:{v:150,wave:1,s:[[0,.95],[0,.95,1.3],[0,.95,1.3,2.2]]},                 // wobbles in, 1--2
croc:{v:190,s:[[0,.3],[0,.3,1.15],[0,.3,1.15,1.45]]},                          // snap-snap
orb:{v:170,s:[[0,.3,.6,.9],[0,.3,.6,.9,1.7],[0,.3,.6,.9,1.7,2]]},               // pecks: 1234 on the spot
fox:{v:150,s:[[0,1.3],[0,1.3,1.55],[0,1.3,1.55,2.7]]},                         // no hurry at all ... 1 ...... 2
bill:{v:200,s:[['aim','h.7'],['aim','h.7',1.6],['aim','h.7',1.6,1.85]]}        // stares, one fast shot, then one that hangs
};
function tuneOf(f){ // [{t,kind,h,red}], sorted
  const T=TUNES[f.type],B=beatT(),q=(run.stage<3?[0]:T.s[verse()]).map(x=>x==='aim'||x==='lane'?{t:0,do:x}:typeof x==='string'?{t:+x.slice(1)*B,h:1}:{t:x*B});for(let i=1;i<q.length;i++)if(!q[i-1].do)q[i].t=Math.max(q[i].t,q[i-1].t+.2);
  const first=run.stage===4&&!run.verseUsed;if(first&&!store.get('red',false)){q.length=0;q.push({t:0,red:1})}else if(run.stage>=4&&(first||rng()<redP())||camping())q.push({t:q[q.length-1].t+.72*Math.max(.75,B),red:1});run.verseUsed=1;f.ang=f.lastL=undefined;return q;
}
function playBeat(f,b,i){
  const T=TUNES[f.type];
  if(b.do==='aim'){const first=!store.get('fan',false),D=first?2.2+bullets.reduce((a,q)=>q.lob&&!q.own&&!q.dead?Math.max(a,q.T-q.t):a,0):1.05;teles.push({k:'aim',f,x:f.x,y:f.y,a:toP(f.x,f.y),t:0,d:D,lock:first?D-.4:.72});sfx.warn();if(first){run.dirT=Math.max(run.dirT,D+1.4);if(f.str)f.str.t-=D;store.set('fan',true);if(run.stage<12)run.fanTip=3.8}return} // the very first one waits until the hint has been read
  if(b.do==='lane'){let x=clamp(P.x,46,W-46);const q=bullets.find(b=>b.lob&&!b.own&&!b.dead&&!b.red&&Math.abs(b.T-b.t-1.25)<.6&&Math.abs(b.lx-x)<62);if(q)x=clamp(q.lx+(q.lx<W/2?84:-84),46,W-46);teles.push({k:'lane',x,w:74,t:0,d:1.25,go:1,f});sfx.warn();return}
  if(b.red&&!store.get('red',false)){store.set('red',true);run.redHint=4.5}
  const k=b.red||i>0&&T.k?'ball':T.k||'ball';f.sq=1;f.th=.3;b.red?sfx.redToss():sfx.toss();const q=lob(f,k,f.x+12,f.y-16,{red:b.red?1:0,hang:b.h?1:0});if(run.ar.twice&&!b.red&&f.tune.filter(t=>!t.red).at(-1)===b)lob(f,'ball',f.x+12,f.y-16,{same:1,T:q.T+.5});
}
function enlist(){const cap=run.stage<3?2:run.stage<11?3:run.stage<16?4:run.stage<22?5:run.stage<44?6:7;while(run.queue.length&&foes.length<cap)foes.push(run.queue.shift())}
function director(dt){
  enlist();
  if(run.tut&&(bullets.some(b=>!b.own)||foes.some(f=>f.wind>0||f.str)))run.dirT=Math.max(run.dirT,.5); // one snowball at a time while learning
  if(run.stage>5&&!boss&&run.dirT>.7&&run.dirT<50&&!teles.length&&!foes.some(f=>f.wind>0||f.str)&&!bullets.some(b=>!b.own&&!b.dead))run.dirT=.7; // never a long silence
  if((run.dirT-=dt*(!boss&&run.stage>1&&foes.length+run.queue.length===1?1.5:1))>0)return; // the last one standing hurries up
  if(!boss&&bullets.filter(b=>b.lob&&!b.own&&!b.dead).length>=(run.stage<30?3:4)){run.dirT=.12;return} // more marks than that and nobody chooses, they only react
  const c=foes.filter(f=>!f.boss&&(f.mode==='idle'||f.mode==='walk')&&f.wind<=0&&!f.str&&f.stun<=0&&f.x>18&&f.x<W-18);if(!c.length)return;
  const debut=c.filter(f=>run.fresh.includes(f.type)),fresh=debut.length?debut:c.filter(f=>f!==run.lastF),f=pick(fresh.length?fresh:c),w=f.type==='fox'?1.35:f.type==='snowman'?.95:Math.max(.5,.76-lvl()*.012);run.lastF=f;run.fresh=run.fresh.filter(k=>k!==f.type);f.windD=f.wind=w;f.tune=tuneOf(f);if(debut.length)voice(f.type,.3);
  run.dirT=w+f.tune[f.tune.length-1].t*(1-clamp((lvl()-8)*.03,0,.3))+gapT()-Math.min(.25,run.ft*.006);if(run.stage<3)run.dirT=w+flyT()-(run.n<1?.75:run.stage<2?1.25:1.85);if(boss)run.dirT+=2.2; // one snowball in the air at a time, until the first few have gone back
}
// a boss tune: beats in seconds. In the second half of the fight the same tune grows a late last hit
const bossBeat=(v,o)=>{voice(boss.type,3.4);boss.sq=.5;boss.th=.34;boss.wu=0;boss.beat=(boss.beat|0)+1;sfx.toss();lob(boss,'ball',boss.x+(boss.type==='chick'?rnd(-60,60):0),boss.y+26,o)};
function* pStr(beats,v,red){let t=0;const z=1.4;boss.ang=undefined;const q=[...beats];if(boss.p2)q.push('h'+((+String(q[q.length-1]).replace('h',''))+.85));
  for(const x of q){const at=+String(x).replace('h','');const w=(at-t)*z;t=at;if(w>.3)yield w-.26;boss.wu=1;yield w>.3||!w?.26:w;bossBeat(v,{hang:typeof x==='string'?1:0})} // it draws back before every throw
  if(red){yield .6*z-.3;boss.wu=1;yield .3;bossBeat(v,{red:1})}yield .9}
function* pFan(n,arc,v){const a=toP(boss.x,boss.y+26);for(let i=0;i<n;i++)bossShot('ball',a+(i/(n-1)-.5)*arc,v);yield .3}
function* pSweep(dir,v,gap){boss.tx=dir>0?46:W-46;boss.mv=260;yield .7;boss.tx=dir>0?W-46:46;boss.mv=135;for(let t=0;t<1.75;t+=gap){bossShot('ball',Math.PI/2+rnd(-.05,.05),v);yield gap}boss.mv=120}
function* pExpress(n,gap){for(let i=0;i<n;i++){const x=clamp(boss.x+(rng()-.5)*220,24,W-24);teles.push({k:'aim',f:boss,x,y:boss.y+34,a:toP(x,boss.y+34),t:0,d:1.05,lock:.72});sfx.warn();yield gap}yield .7}
function* pBauble(n){for(let i=0;i<n;i++){bossShot('burst',toP(boss.x,boss.y)+(i-(n-1)/2)*.55,165,{fuse:1.5+i*.15});yield .3}}
function* pPinch(n){const cx=P.x,cy=P.y;sfx.warn();for(let i=0;i<n;i++){const a=-Math.PI*(.04+.92*i/(n-1)),x=clamp(cx+Math.cos(a)*200,16,W-16),y=Math.max(cy+Math.sin(a)*200,MID-20),d=hyp(cx-x,cy-y);
  shoot('ball',x,y,Math.atan2(cy-y,cx-x),d/1.35*spd(),{delay:.95,src:boss})}yield 2.3}
function* pWall(rows,v){let q=2+rng()*3|0;for(let r=0;r<rows;r++){for(let i=0;i<8;i++)if(i!==q&&i!==q+1)shoot('ball',W/16+i*W/8,MID-30,Math.PI/2,v*spd(),{delay:.35,src:boss});sfx.toss();q=q===3?rng()<.5?2:4:rng()<.5?3:6-q;yield 1.6}}
function* pSpiral(n,v,gap){let a=rng()<.5?.35:Math.PI-.35;const s=a<1?1:-1;for(let i=0;i<n;i++){bossShot('ball',a,v);bossShot('ball',Math.PI-a,v);a+=s*.31;if(a>Math.PI-.3||a<.3)a=s>0?.35:Math.PI-.35;yield gap}}
function* pCharge(n){for(let i=0;i<n;i++){const x=clamp(P.x,50,W-50),slow=run.stage===5&&!run.lane1?.6:0;run.lane1=1;run.free=!store.get('lane',false);store.set('lane',true);if(slow)run.laneTip=2.6;boss.tx=x;boss.mv=460;teles.push({k:'lane',x,w:boss.lw,t:0,d:1.2+slow});boss.form='col';sfx.warn();yield .9+slow;boss.mode='charge';boss.vy=560;while(boss.mode==='charge')yield .03;run.free=false;boss.form='block';yield .5}if(boss.type==='tree'){boss.tx=W/2;boss.mv=250;yield .55}boss.mv=120;boss.tx=W/2}
function* pLane(n,gap){for(let i=0;i<n;i++){const x=clamp(P.x+(i?(rng()-.5)*120:0),46,W-46);teles.push({k:'lane',x,w:74,t:0,d:1.25,go:1});sfx.warn();yield gap}yield .5}
function* pHeavy(max){boss.tx=W/2;yield .5;const b=shoot('big',boss.x,boss.y+30,toP(boss.x,boss.y+30),170*spd(),{max,src:boss});boss.sq=1;sfx.swat();for(let t=0;t<11&&bullets.includes(b);t+=.1)yield .1;yield .4}
function* wander(){boss.tx=60+rng()*(W-120);boss.mv=100;yield 0}
// the giraffe looks in on the last boss's fights and helps itself: a head from above, a few mouthfuls, gone
function* pPeek(n){const k=run.peek={x:boss.x<W/2?W-70:70,up:1,upT:0,wu:0,th:0,t:0};voice('giraffe',.3);yield .8;for(let i=0;i<n;i++){k.wu=.45;yield .45;k.th=.35;sfx.toss();lob(boss,'ball',k.x,boss.home+26,{h0:26});yield .75}k.upT=1;yield .5}
function* overtime(){for(;;){const l=Math.max(1,loopN()),k=run.stage===25&&!run.peeked?3:rng()*4|0;if(k===3){run.peeked=1;yield* pPeek(1+Math.min(l,3))}else if(k===0)yield* pLane(1+Math.min(l,3),1.3);else if(k===1)yield* pExpress(1+Math.min(l,2),.6);else yield* pBauble(1);yield Math.max(1.6,4.6-l*.7)}}
/* One plain animal each, with one strange fact about it, and that fact is the fight.
   tree: a Christmas tree. It stands there like any other, bends back, and lets its snow fly.
   giraffe: too tall for the screen. Only its head comes down; now and then it goes back up and lets snow fall from out of sight, until you hit it.
   chick: thirty of them, moving as one. Every hit knocks some out.
   twin: another capybara. It plays by your rules: it hits every third plain return straight back (every second one in the second half). It cannot return a big one */
function* pShake(n,arc,v){boss.swT=1;sfx.rustle();yield 1.15;boss.swT=0;yield* pFan(n,arc,v)}
function* pUp(n){boss.upT=1;sfx.whiff();yield .25;for(let i=0;i<n;i++){boss.x=boss.tx=60+rng()*(W-120);sfx.toss();lob(boss,'ball',boss.x,boss.y+26,{hang:1,hi:1});yield .9}for(let t=0;t<1.5&&boss.upT;t+=.1)yield .1;boss.upT=0;boss.chew=2.6;yield .7}
function* pLine(rows,v){boss.tx=W/2;boss.mv=260;boss.form='line';yield .8;yield* pWall(rows,v);boss.form='block';boss.mv=120;yield .5}
const SCRIPT={
*tree(){yield .5;if(run.stage===5){yield* pStr([0,1],175);yield .8;yield* pStr([0,.7],180);yield .8} // ten seconds of plain throws before anything new
  for(let c=0;;c++){const h=heat();
  yield* pStr([0,.5,1],185);yield .9;
  yield* pStr([0,.35,1.05],185,c>0||loopN());yield 1;
  yield* pShake(5,1.05,170);yield 1.1;
  yield* pStr([0,.35,.7,1.4],185,true);yield 1;
  if(c||boss.p2){yield* pCharge(1);yield .8}
  yield* pStr([0,'h.5',1],185);yield .8;
  yield* pShake(5+Math.min(c,2)*2,1.4,175*h);yield 1}},
*giraffe(){yield .5;for(let c=0;;c++){const h=heat();
  yield* pStr([0,.3,.6,1.3],190,true);yield .8;
  yield* pUp(3+Math.min(c,2));yield .5;
  yield* pStr([0,.55,.8,1.35,1.6],190);yield .8;
  yield* pSweep(c%2?1:-1,175,.3/h);yield .8;boss.tx=W/2;
  yield* pStr([0,'h.4',.9,1.2],190,true);yield .8;yield* wander();
  yield* pCharge(2);yield .6;
  yield* pLane(2,.8/h);yield .5;
  yield* pExpress(3,.7/h);yield .7}},
*chick(){yield .5;for(let c=0;;c++){const h=heat();
  yield* pStr([0,.3,.6,.9,1.2],190,true);yield .8;yield* wander();
  yield* pPinch(7+Math.min(c,2));yield .5;
  yield* pStr([0,.25,.8,1.05,1.6],190);yield .8;
  yield* pLine(2,165);yield .9;
  yield* pStr([0,.3,.6,.9,1.6,1.9],190,true);yield .8;
  yield* pCharge(2);yield .7;
  yield* pSpiral(9,170,.21/h);yield 1.2;yield* wander()}},
*twin(){yield .5;for(let c=0;;c++){const h=heat();
  yield* pStr([0,.4,.8],195,true);yield .8;
  yield* pHeavy(boss.p2?3:2);yield .6;
  yield* pStr([0,.25,.8,1.05,1.6],195);yield .7;yield* wander();
  yield* pStr([0,'h.35',.8,'h1.2',1.6],195,true);yield .8;
  yield* pLane(boss.p2?3:2,.75/h);yield .6;
  yield* pStr([0,.3,.6,.9,1.6],195,true);yield .7;yield* wander();
  yield* pExpress(boss.p2?4:3,.65/h);yield .8;
  yield* pFan(7,1.5,180);yield 1}}
};

/* ───────── verbs ───────── */
// Seconds until a snowball reaches the capybara, or Infinity if it will pass by or is still hanging. The parry is judged in time, not distance, so fast and slow balls are equally fair
const hitR=b=>8+b.r*.55;
function tauOf(b){
  if(b.lob&&!b.own){if(b.dead||hyp(b.lx-P.x,b.ly-P.y)>reach())return Infinity;return b.touch>0?0:Math.max(0,b.T-b.t)}
  if(b.own||b.dead||b.delay>0||b.hang&&b.hung!==-1)return Infinity;if(b.touch>0)return 0;
  const x=b.x-P.x,y=b.y-P.y,vx=b.vx-P.vx,vy=b.vy-P.vy,w=vx*vx+vy*vy,d=hyp(x,y);if(d<=hitR(b))return 0;if(!w)return Infinity;
  const t=-(x*vx+y*vy)/w;if(t<0)return Infinity;const m=hyp(x+vx*t,y+vy*t);if(m>hitR(b)+14)return Infinity;const R=Math.max(hitR(b),m);return Math.max(0,t-Math.sqrt(Math.max(0,R*R-m*m)/w));
}
const eatsRed=b=>run.up.red>1||run.up.red&&tauOf(b)<=perfT(),ripe=b=>tauOf(b)<=winT()-GRACE&&(!b.red||eatsRed(b)),lunge=b=>b.lob&&!b.own&&!b.red&&!b.dead&&b.T-b.t<=winT()&&off(b)<=reach()+STRETCH,canHit=b=>ripe(b)||lunge(b),anyRipe=()=>bullets.some(canHit),prime=b=>tauOf(b)<=perfT(); // ripe: a tap sends it back. prime: a tap now is a perfect
/* A freeze stretches the gap to the next snowball, so nobody could keep time through one. The clock therefore only ever stops when nothing is on its way and nobody is in the middle of a tune */
const rolling=()=>bullets.some(b=>!b.own&&!b.dead&&(b.lob?b.T-b.t:hyp(b.x-P.x,b.y-P.y)/(hyp(b.vx,b.vy)||1))<1.3)||foes.some(f=>f.str||f.boss&&f.stun<=0&&f.wait<.5),stop=s=>{if(!rolling())hs=Math.max(hs,s)};
function tap(early){ // early: the finger landed before anything was in reach
  if(run.phase!=='fight'||P.tapT>0)return;if(P.late&&P.ouch>.4){P.late=0;float(P.x,P.y-62,L.late,17,'#ff9d86',.9);return}if(hs>.02){if(anyRipe())P.buf=1;return}
  if(P.cd>0){P.deny=1;sfx.deny();return}
  P.arm=1;P.armA=P.face;P.pop=.6;sfx.swing();
  const q=early?[]:bullets.filter(ripe);
  if(!q.length&&!early){const s=bullets.find(lunge);if(s){ // it looks like it touches, so it counts: a stretch, never a perfect one
    const d=hyp(s.lx-P.x,s.ly-P.y)||1;[P.x,P.y]=inYard(P.x+(s.lx-P.x)/d*STRETCH*.7,P.y+(s.ly-P.y)/d*STRETCH*.7);P.tapT=.07;P.safe=Math.max(0,s.T-s.t)+GRACE+SAFE;P.legs=0;P.miss=0;P.zip=SK.zip[run.up.zip];const h=P.hot;P.hot=0;block(s,false,0,false);P.hot=h;return}}
  if(!q.length&&run.tut){const b=lesson();if(b)float(P.x,P.y-62,inRing(b)?L.soon:L.far,17,'#fff',.9);return} // trying things out is free while learning
  if(!q.length){const s=bullets.find(b=>b.lob&&!b.own&&!b.red&&!b.soon&&tauOf(b)<winT()+.3);if(s){s.soon=1;P.cd=P.cdMax=.12;float(P.x,P.y-62,L.soon,15,'#fff',.9);return} // one tap too early for each snowball is forgiven
    rings.push({x:P.x,y:P.y,r:RING,t:0,d:.2});const red=bullets.some(b=>b.red&&tauOf(b)<=winT()+.12);{const far=!red&&bullets.some(b=>b.lob&&!b.own&&!b.red&&!b.dead&&b.T-b.t<=winT()+.1&&off(b)>reach());if(far)rings.push({x:P.x,y:P.y,r:reach(),t:0,d:.9,arm:1});fail(red,far)}return}
  P.tapT=.07;P.safe=Math.max(...q.map(tauOf))+GRACE+SAFE;const dash=Math.min(SK.dash[run.up.dash],P.legs),just=run.up.just&&P.legs>0&&P.since<=JUST;P.legs=0;P.miss=0;P.zip=SK.zip[run.up.zip];if(just)float(P.x+40,P.y-44,L.just,15,'#ffd84d',.6);let best=null;
  for(const b of q){const p=b.touch<=0&&tauOf(b)<=perfT()||just&&run.up.just>2&&!b.red,o=block(b,p,dash,just);if(o)best=o}
  if(q.length>=3){float(P.x,P.y-74,L.multi(q.length),q.length>=6?30:23,'#f7a823',1.1);run.score+=q.length*q.length*40*mult()}
  if(best)bigOne(best);
}
function fail(red,far){
  run.fails++;lock(lockS());P.miss++;sfx.whiff();float(P.x,P.y-62,red?L.redNo:far?L.far:time-(run.gone??-9)<.16?L.late:L.whiff,17,'#ff9d86',1.1);
}
const unstreak=()=>{P.combo=0;run.song=[0,8,16,24][run.song>>3]||0}; // the tune goes back to the start of its line
function lock(s){unstreak();P.cd=P.cdMax=s;P.ready=0} // hands full of snow. Your feet are still yours
const mult=()=>(1+Math.min(P.combo,60)*.1)*(1+loopN()*.25)*(run.x2?2:1); // endless stages are worth more and more
const VAL={ball:100,ice:180,shard:50,burst:260,big:300};
function block(b,perf,dash,just){ // back it goes. Returns the ball if it became a big one
  if(run.tut&&b.lob)learnt(b);const u=run.up;run.n++;P.combo+=1;run.best=Math.max(run.best,P.combo);if(perf){if(run.stage<4&&!run.tut)run.dirT=Math.min(run.dirT,.12);run.perf++;run.pfs++;run.tip=Math.min(run.tip,.5)}if(!b.lob)run.fanTip=Math.min(run.fanTip,.4);run.score+=VAL[b.k]*(perf?4:1)*mult();
  const nt=SONG[run.song++];if(run.song>=SONG.length){run.song=0;run.score+=3000*mult();float(P.x,P.y-96,L.song,22,'#ffd84d',1.6);sparks(P.x,P.y-40,-1.57,16,'#ffd84d');band('answ3',.3,2.2)}
  const a=Math.atan2(b.y-P.y,b.x-P.x);sparks(b.x,b.y,a,perf?9:5,perf?'#ffe39a':'#dff6ff');rings.push({x:b.x,y:b.y,r:perf?20:13,t:0,d:.34,stamp:1,a:rnd(-.35,.35)});
  if(perf)sfx.great(nt);else sfx.good(nt);if(!perf)stop(.03);buzz(perf?30:20);addShake(perf?.14:.07);if(dash)float(P.x-36,P.y-40,L.dash,14,'#9ff0e4',.6);
  if(b.max){b.rally+=1;b.own=1;b.lob=0;b.touch=0;b.t=0;b.home=9;b.tgt=boss;const v=300+b.rally*40;b.vx=0;b.vy=-v;b.dmg=.5;return null}
  const hot=!perf&&P.hot>0;if(perf)P.hot=u.still>2?6:SK.still[u.still];else if(hot)P.hot--;const big=perf||hot||just||u.dash>2&&dash>=SK.dash[3],f=foes.find(o=>o.daze>0)||target(b.src,P),add=dash+(just?SK.just[u.just]:0)+(P.yam>0?YAM[u.spud]:0)+(f&&f.daze>0?SK.graze[u.graze]:0),red=b.red?2:1,all=b.red&&u.red>2;b.grow=dash;b.lob=b.red=b.touch=b.t=b.fuse=b.wave=b.hang=0;if(f)P.armA=Math.atan2(f.y-P.y,f.x-P.x);b.x=b.px=P.x+Math.cos(P.armA)*26;b.y=b.py=P.y-8+Math.sin(P.armA)*20;if(big){b.k='big';b.r=R0.big}
  b.fam={n:SK.chain}; // however many skills come together, one snowball sets off only so many extra hits
  send(b,f,big?640:560,soft(((big?SK.big[u.big]:1)+add)*red));if(f)f.daze=0;b.hop=!big||u.big?u.hop:0;b.perf=big;b.pf=perf;if(all)for(const o of foes)if(o!==f)send(shoot('ball',P.x,P.y-26,0,0,{}),o,540,2);if(!big)return null;b.hero=b.main=1;if(u.big>2&&!(f&&f.boss)){b.cur=1;b.left=2;b.hit=[]}return b;
}
function target(src,b){if(src&&foes.includes(src))return src;let t=null,m=1e9;for(const f of foes){const d=hyp(f.x-b.x,f.y-b.y);if(d<m){m=d;t=f}}return t}
function send(b,f,v,dmg){const a=f?Math.atan2(f.y-b.y,f.x-b.x):-1.57;b.own=1;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.tgt=f;b.home=9;b.dmg=dmg;b.vr=rnd(-9,9);return b}
function bigOne(b){ // a perfect: time stops, and the big one goes
  const u=run.up,f=b.tgt,quick=!b.pf||run.t-run.relT<(boss?6:run.stage<4?3.2:5); // one long freeze at a time, or a good streak would play in slow motion
  if(u.frost)for(const o of foes){const z=SK.frost[u.frost]*(o.boss?.4:1);o.ice=z;o.stun=Math.max(o.stun,z);if(!o.boss){o.str=null;o.wind=0}teles=teles.filter(t=>!t.f||t.f!==o)}
  if(u.frost>2)for(const q of bullets)if(q.red&&!q.own&&!q.dead){q.dead=true;sparks(q.x,q.y,-1.57,5,'#bfefff');rings.push({x:q.x,y:q.y,r:14,t:0,d:.34,stamp:1,a:0})}
  const others=foes.filter(o=>o!==f);for(let i=0;i<SK.split[u.split]&&foes.length;i++){if(b.fam)b.fam.n--;const o=others.length?others[i%others.length]:f,c=send(shoot('ball',P.x+(i-1)*16,P.y-26,0,0,{fam:b.fam}),o,540,o===f?.3:1);c.vx+=(i-1)*160;if(u.split>2){c.hop=1;c.fam=null}}
  sfx.perfect(5);buzz([30,40,50]);P.arm=1;
  if(b.pf){cut.on=time-cut.at<cut.d;cut.at=time;cut.big=!boss&&run.cutS!==run.stage&&(run.stage<4||run.stage%5===3||run.stage%5===1);run.cutS=run.stage;run.cuts++;cut.d=3;cut.side=f&&f.x<W/2-20?1:f&&f.x>W/2+20?-1:cut.side===1?-1:1;cut.fox=!boss&&run.cuts%17===6;if(cut.fox)cut.big=true;const rare=!boss&&!cut.fox&&run.cuts%9===7;if(rare)cut.big=true;cut.n=rare?CUTS.length-1:(run.cuts*5+run.stage*2)%(CUTS.length-1)} // every perfect gets its picture; one straight after another swaps in without sliding
  if(b.pf&&run.pals){run.markT=time;run.marks=Array.from({length:run.pals},(_,i)=>['5.5','5.4','5.6','5.5','5.9'][(run.cuts*3+i*(run.cuts%3+1))%5])}
  if(b.pf&&cut.big&&!cut.fox)cut.sign=run.signs=(run.signs??-1)+1;
  if(quick){stop(b.pf?.1:.05);addShake(.2)}
  else if(rolling())addShake(.38); // the picture stops, the snowballs do not
  else{run.relT=run.t;hs=Math.max(hs,.38*TUNE.freeze);frz={x:P.x,y:P.y,id:b.id,t:0};sfx.freeze();addShake(.35)}
  if(frz&&frz.id===b.id)run.zen=.3; // a breath of cold light. It is only a look: nothing slows down
}
function hurt(src,red){
  if(red&&run.up.zip>2&&P.zip>0){P.zip=Math.max(P.zip,.25);return}
  if(P.inv>0||P.safe>0||run.phase!=='fight')return;
  parts.push(...Array.from({length:9},()=>({k:'snow',x:P.x,y:P.y-8,vx:rnd(-150,150),vy:rnd(-190,-30),g:520,t:0,d:rnd(.35,.6),r:rnd(2,5)})));P.ouch=.7;if(!run.tut)lock(.6);
  if(run.tut||run.free){P.inv=1;sfx.hurt();addShake(.3);blast();return} // the first one of its kind only knocks you over
  buzz(80);P.hp--;if(run.up.yuzu&&foes.length){const f=foes.find(f=>f.type===src)||pick(foes),b=send(shoot('ball',P.x,P.y-40,0,0,{}),f,420,run.up.yuzu);b.k='yuzu';b.r=9;b.fruit=1}P.yam=0;foes.forEach((f,i)=>{f.gloat=.8+i%3*.12});P.inv=P.hp===1?2.2:1.5;run.zen=0;run.noHit=false;sfx.hurt();hs=Math.max(hs,.12);addShake(.85);
  parts.push({k:'yuzu',x:P.x,y:P.y-40,vx:rnd(-90,90),vy:-260,g:700,t:0,d:1,r:8});blast();
  if(P.hp<=0){parts=parts.filter(p=>p.k!=='yuzu');{const s=P.x<W/2?1:-1;P.face=Math.PI/2;P.dir=2;run.thief=foes.find(f=>f.type===src&&f.type!=='chick'&&f.type!=='giraffe')||null;if(!run.thief)parts.push({k:'yuzu',x:P.x+s*24,y:P.y+44,vx:s*105,vy:3,g:0,t:0,d:3,r:9})}run.killer=[0,0,src];run.phase='dead';run.pt=0;if(run.pals){run.markT=time;run.marks=['5.4','5.5','5.3','5.4']}for(const f of foes)f.gloat=9;band('dead',0,7);slow=.3;slowT=.55}
}
// halfway through, something gives. The tree loses ornaments, the giraffe sneezes, one more chick than expected falls over, the other capybara drops fruit
function gag(f){const t=f.type,n=t==='twin'?3:22;for(let i=0;i<n;i++)parts.push(t==='twin'?{k:'yuzu',x:f.x+rnd(-20,20),y:f.y-60,vx:rnd(-120,120),vy:rnd(-300,-160),g:700,t:0,d:1.1,r:8}:{k:t==='giraffe'?'snow':'dot',c:t==='chick'?'#ffd23e':['#d3201c','#f0b429','#2f8f4e','#3f6fd1','#f6efe0'][i%5],x:f.x+rnd(-34,34),y:f.y+(t==='tree'?rnd(-90,-20):rnd(-20,20)),vx:rnd(-190,190),vy:t==='giraffe'?rnd(40,260):rnd(-260,-60),g:t==='giraffe'?120:640,t:0,d:rnd(.7,1.15),r:t==='giraffe'?rnd(5,11):rnd(4,6.5)});if(t==='giraffe')sfx.sneeze()}
function blast(){for(const b of bullets)if(!b.own&&hyp((b.lob?b.lx:b.x)-P.x,(b.lob?b.ly:b.y)-P.y)<110){b.dead=true;sparks(b.x,b.y,-1.57,2,'#fff')}rings.push({x:P.x,y:P.y,r:110,t:0,d:.35,hurt:1})}
function hitFoe(b,f){
  if(run.phase!=='fight')return;
  if(b.max&&b.rally<=b.max){ // the sender returns the return
    f.hp=Math.max(.2,f.hp-.15);f.swat=1;f.sq=1;b.own=0;b.t=0;b.graze=false;b.home=0;const a=toP(b.x,b.y),v=(195+b.rally*34)*spd();b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.y=f.y+50;b.px=b.x;b.py=b.y;
    sfx.swat();addShake(.25);stop(.05);return}
  if(b.max){b.dmg=f.max*.18;f.stun=1.8;addShake(.7);stop(.13);sfx.stamp();run.score+=800*mult();sparks(b.x,b.y,1.57,14,'#ffd84d')}
  if(f.type==='twin'&&!b.main&&!b.max&&f.stun<=0&&++f.ret%(f.p2?2:3)===0){ // it hits yours back, to a new mark, clear of whatever else is about to land
    b.dead=true;f.swat=1;f.sq=1;sfx.swat();addShake(.12);let T=flyT();while(T<2.4&&run.land.some(l=>Math.abs(l.t-run.wt-T)<.34))T+=.08;f.ang=undefined;rings.push({x:b.x,y:b.y,r:15,t:0,d:.34,stamp:1,a:.2});lob(f,'ball',f.x,f.y+26,{T});if(loopN()){let U=T+.55;while(U<3.4&&run.land.some(l=>Math.abs(l.t-run.wt-U)<.34))U+=.08;lob(f,'ball',f.x,f.y+26,{T:U})}return}
  if(f.up>.3){f.upT=0;f.chew=2.6;f.stun=Math.max(f.stun,.9)} // found it
  if(b.hit)b.hit.push(f);if(f.ice>0&&!b.max&&!b.cur)b.dmg+=[0,1,1,1.5][run.up.frost]; // frozen things crack
  b.dead=true;if(!f.boss){const s=b.vx<-40?-1:b.vx>40?1:0;f.x=clamp(f.x+s*14,22,W-22);f.y=Math.max(fieldTop()+10,f.y-(b.main?20:17));f.stun=Math.max(f.stun,b.main?.42:.34);f.kn=.3;if(!b.main){stop(.035);f.x=clamp(f.x+s*8,22,W-22)}}if(f.boss){const cap=f.max*(run.stage<10?.2:run.stage<15?.16:.12);if(run.t-(f.bt??-9)>.7){f.bt=run.t;f.bd=0}const k=Math.min(b.dmg,cap,Math.max(.2,cap*1.35-f.bd));f.bd+=k;f.hp-=k}else f.hp-=b.dmg;f.flash=1;f.sq=1;sfx.hit();addShake(b.main?.45:.17);sparks(b.x,b.y,-1.57,b.main?14:12,'#fff');if(!b.main)crumbs(b.x,b.y,6);run.score+=30*mult();if(b.main){sfx.stamp();rings.push({x:f.x,y:f.y,r:46,t:0,d:.4,hurt:1})}
  if(b.main&&run.up.big)for(const o of foes)if(o!==f&&!o.boss&&!o.off&&hyp(o.x-f.x,o.y-f.y)<125){o.kn=.3;o.wind=0;o.str=null;o.stun=Math.max(o.stun,.9);teles=teles.filter(t=>t.f!==o);crumbs(o.x,o.y+20,5)} // the big one lands with a thud: whoever stands beside it loses its footing
  if(b.main){if(!f.boss){f.wind=0;f.str=null;f.stun=Math.max(f.stun,.5);teles=teles.filter(t=>t.f!==f)}}
  if(f.boss&&!f.p2&&f.hp<f.max/2){f.p2=true;voice(f.type,.3);gag(f);run.yzN=Math.max(1,run.yzN);run.yzT=P.hp<P.maxHp?.5:1;f.stun=Math.max(f.stun,1.1);addShake(.5);sfx.swat()}
  if(b.cur&&--b.left!==0&&(b.pup||!b.fam||b.fam.n-->0)&&foes.some(o=>o!==f&&!b.hit.includes(o))){b.dead=false;b.t=0}
  if(b.hop>0&&(!b.fam||b.fam.n-->0)){const o=nearest(f,foes.filter(o=>o!==f));if(o)send(shoot('ball',f.x,f.y,0,0,{hit:[f],fam:b.fam}),o,480,run.up.hop>2?Math.min(b.main?1:b.dmg,2)+.5:1).hop=b.hop-1;b.hop=0}
  if(f.type==='twin'){const k=Math.ceil(f.hp/f.max*6-.01);for(let i=f.yz;i>k;i--)parts.push({k:'yuzu',x:f.x,y:f.y-60-i*12,vx:rnd(-120,120),vy:rnd(-300,-200),g:700,t:0,d:1.1,r:11});f.yz=Math.max(0,k)}
  if(f.boss&&f.hp>.01){const k=Math.ceil(f.hp/f.max*6);if(k<f.sixth){f.sixth=k;dropSpud(f)}}
  if(f.hp<=.01){
    f.hp=0;foes=foes.filter(o=>o!==f);if(!f.boss)dropSpud(f);const fly=!f.boss&&!b.pup&&run.up.bowl&&foes.length&&(!b.fam||b.fam.n-->0);if(fly){const o=nearest(f,foes);send(shoot('ball',f.x,f.y,0,0,{hit:[],r:16,pup:f.type,ice:f.ice>0,cur:f.ice>0&&run.up.frost||run.up.bowl>2?1:0,left:f.ice>0&&run.up.frost?0:2}),o,440,f.ice>0&&run.up.frost?1:SK.bowl[run.up.bowl])} // it flies into the next one. A frozen one slides on through everybody
    else gone.push({f,t:0,d:f.type==='giraffe'?3:f.boss?99:f.type==='elfy'?2.5:KO[f.type]||.95,vx:f.type==='elfy'?0:(f.x<W/2?-1:1)*rnd(30,90)});sfx.stamp();voice(f.type,.25);run.score+=(f.boss?1000:300)*mult();teles=teles.filter(t=>t.f!==f);
    if(!foes.length&&!run.queue.length){
      run.phase='clear';run.pt=0;run.tut=0;band(isBoss()?'won':'answ'+(run.stage-1)%5,isBoss()?.03:.1,isBoss()?8.8:2.6);slow=f.boss?.3:.5;slowT=f.boss?.55:.25;addShake(f.boss?.9:.45);if(f.boss)flashOnce();
      let left=0;for(const q of bullets)if(!q.own&&!q.dead){left++;q.dead=true;rings.push({x:q.x,y:q.y,r:16,t:0,d:.5,stamp:1,a:rnd(-.3,.3)})}
      const V=[(isBoss()?350:200)*run.stage,run.noHit?150*run.stage:0,run.pfs*(100+25*run.stage)];run.score+=left*50+V[0]+V[1]+V[2];tally=L.tl.map((k,i)=>[k+(i===2?' ×'+run.pfs:''),V[i]]).filter(q=>q[1]);if(run.stage%2===0){run.score++;tally.push([L.plus1[(run.stage>>1)%L.plus1.length],1])}teles=[];hazards=[]}
  }
}
const nearest=(f,a)=>a.reduce((m,o)=>!m||hyp(o.x-f.x,o.y-f.y)<hyp(m.x-f.x,m.y-f.y)?o:m,null);
// a roast sweet potato: beaten enemies drop one at their edge of the yard, bosses one for every sixth of their health
function dropSpud(f){if(run.up.spud&&run.phase==='fight'){const[x,y]=dry(...inYard(f.x,f.y,.8,soon()),24);run.spuds.push({x,y,t:0})}}
function spudStep(dt){
  P.yam=Math.max(0,P.yam-dt);run.spuds=run.spuds.filter(q=>{q.t+=dt;if(q.t>.9){const d=hyp(P.x-q.x,P.y-q.y)||1,v=Math.min(d,(26+q.t*16)*dt);q.x+=(P.x-q.x)/d*v;q.y+=(P.y-q.y)/d*v} // it rolls after whoever is hungry
    if(q.t<.3||hyp(q.x-P.x,q.y-P.y)>=34)return q.t<SPUD&&run.phase==='fight';P.yam=run.up.spud>2?1e9:SK.spud[run.up.spud];P.pop=.6;sfx.nice(3);buzz(15);float(P.x,P.y-74,L.gotSpud,17,'#ffb35a',.8);return false});
}
const buzz=p=>{if(hapOn&&THUMB)try{navigator.vibrate?.(p)}catch{}}; // Android only, and short: it comes with every hit
const CUTS=['rump','kick','mug','bat','wrap','bicycle','nap'],cut={at:-99,n:-1,d:.62,on:false,big:true,side:1}; // the last one is rare
let frz=null,flashAt=-9;const flashOnce=()=>{if(shakeOn&&time-flashAt>.4){flash=1;flashAt=time}};
const addShake=v=>{trauma=Math.min(1,trauma+v)};
function float(x,y,s,z,c,d,top){const R=[L.late,L.far,L.whiff,L.soon,L.redNo];if(R.includes(s))floats=floats.filter(q=>q.s===s||!R.includes(q.s)); // one verdict on one tap
  const same=floats.find(q=>q.s===s&&q.t<.8);if(same){same.t=Math.min(same.t,.1);return}for(const q of floats)if(q.t<.6&&Math.abs(q.x-x)<70&&Math.abs(q.y-y)<18)y=q.y-22; // two remarks at once stand one above the other
  if(floats.length>7)floats.shift();floats.push({x,y,s,z,c,d,t:0,top})}
function sparks(x,y,a,n,c){for(let i=0;i<n&&parts.length<110;i++){const q=a+rnd(-.75,.75),v=rnd(120,420);parts.push({k:'s',x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,g:0,t:0,d:rnd(.16,.34),c})}}

/* ───────── simulation (fixed 120 Hz) ───────── */
const DT=1/120,keys={};
function curDir(){ // 0 = east, clockwise in 45° steps, -1 = standing
  if(botDir!==null)return botDir;
  const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
  if(kx||ky)return(Math.round(Math.atan2(ky,kx)/(Math.PI/4))+8)%8;
  return-1;
}
/* Movement: a velocity every tick, any angle. The title screen uses it too: walk about before you press play */
function walk(dt){
  const ice=P.zip<=0&&run.obs.some(o=>o.k==='ice'&&hyp(o.x-P.x,o.y-P.y)<o.r),alive=run.phase!=='dead',mul=(P.zip>0?ZIP:1)*(ice?1.12:1),d8=curDir();let vx=0,vy=0;
  if(alive&&d8>=0){const a=d8*Math.PI/4,k=Math.min(1,dt*(ice?7:18));vx=lerp(P.vx,Math.cos(a)*walkV()*mul,k);vy=lerp(P.vy,Math.sin(a)*walkV()*mul,k)}
  else if(alive&&pad&&botDir===null){const go=pad.sx||pad.sy,k=Math.min(1,dt*(ice?7:go?38:60));vx=lerp(P.vx,pad.sx*walkV()*mul,k);vy=lerp(P.vy,pad.sy*walkV()*mul,k);if(!go&&hyp(vx,vy)<25)vx=vy=0} // a little weight going, none stopping
  P.vx=vx;P.vy=vy;const v=hyp(vx,vy);P.moving=v>5;P.since=v>60?0:P.since+dt;P.zip=Math.max(0,P.zip-dt);
  if(v>0){const ox=P.x,oy=P.y;P.x+=vx*dt;P.y+=vy*dt;for(const o of run.obs)if(solid(o)){const nx=o.x-P.x,ny=o.y-P.y,d=hyp(nx,ny);if(d<o.r+PR&&d>1&&nx*vx+ny*vy>0){const s=(ny*vx-nx*vy)>=0?1:-1;P.x+=ny/d*s*v*dt*.75;P.y-=nx/d*s*v*dt*.75}}clampP();const m=hyp(P.x-ox,P.y-oy);run.moved+=m;P.walk+=m*.115;P.step+=m;
    const k=Math.min(1,dt*36);P.fx+=(vx-P.fx)*k;P.fy+=(vy-P.fy)*k; // it turns with the overall motion, not with every tremble of the thumb
    if(hyp(P.fx,P.fy)>8){const a=P.face=Math.atan2(P.fy,P.fx),df=Math.abs(((a-P.dir*Math.PI/4+Math.PI*3)%TAU)-Math.PI);if(df>Math.PI/8+.09)P.dir=(Math.round(a/(Math.PI/4))+8)%8}
    const a=P.dir*Math.PI/4;
    if(P.step>15){P.step=0;const s=(uid++%2?1:-1)*5;prints.push({x:P.x-Math.sin(a)*s,y:P.y+22+Math.cos(a)*s*.6,t:0});if(prints.length>90)prints.shift()}}
  if(hyp(P.x-P.ax,P.y-P.ay)>50){P.ax=P.x;P.ay=P.y;P.camp=0;P.legs++}else if(run.phase==='fight')P.camp+=dt;
}
function titleStep(dt){walk(dt);if(P.moving||P.arm>0)run.idle=0;else if((run.idle=(run.idle||0)+dt)>14&&P.hp<5){run.idle=0;P.hp++;P.pop=.6;sfx.plop()} // stand still long enough and somebody adds a yuzu. No comment
  P.arm=Math.max(0,P.arm-dt*4.5);P.pop=Math.max(0,P.pop-dt*4);for(const q of prints)q.t+=dt}
function skip(){if(run.phase==='intro'&&run.pt>(boss?.9:.3)&&banner){run.pt=9;banner.d=Math.min(banner.d,banner.t+.2)}else if(run.phase==='clear'&&run.pt>(isBoss()?clearT()+.6:.75)||run.phase==='dead'&&run.pt>.4)run.pt=9}
function nudge(){P.arm=1;P.armA=P.face;P.pop=.6;sfx.swing()} // a tap on the title: it headbutts the air
function step(dt){
  if(P.buf){P.buf=0;tap()}
  run.t+=dt;run.pt+=dt;const real=dt;if(run.redHint>0)run.redHint-=dt;if(run.tip>0)run.tip-=dt;if(run.fanTip>0)run.fanTip-=dt;if(run.laneTip>0)run.laneTip-=dt;if(P.combo>9&&fightNow()&&(run.st=(run.st||0)-dt)<0){run.st=.3;parts.push({k:'steam',x:P.x+rnd(-7,7),y:P.y-52,vx:rnd(-6,6),vy:-34,g:0,t:0,d:1,r:rnd(4,7)})}if(run.phase==='clear'&&run.pt>.35&&!P.moving&&P.arm<=0)P.face=Math.PI/2;if(run.yzTip>0)run.yzTip-=dt;if(run.zen>0)run.zen-=dt;const wd=dt*pace();
  walk(dt);for(const q of prints)q.t+=dt;
  P.inv=Math.max(0,P.inv-dt);P.safe=Math.max(0,P.safe-wd);P.arm=Math.max(0,P.arm-dt*4.5);P.tapT=Math.max(0,P.tapT-dt);P.ouch=Math.max(0,P.ouch-dt);P.pop=Math.max(0,P.pop-dt*4);P.say=Math.max(0,P.say-dt);
  P.deny=Math.max(0,P.deny-dt*5);P.ready=Math.max(0,P.ready-dt*3.5);
  if(P.cd>0&&(P.cd-=dt)<=0){P.cd=0;P.ready=1;sfx.ready()}

  if(run.phase==='clear'&&tally)for(let i=0;i<tally.length;i++)if(!tally[i].on&&run.pt>clearT()+i*.13){tally[i].on=1;sfx.tick(i)}
  if(run.phase==='intro'&&run.pt>(boss?boss.type==='tree'?1.9:1.55:run.fresh.length?1:.7)){run.phase='fight';run.pt=0}
  if(run.phase==='clear'&&run.pt>(isBoss()?clearT()+1.7:1.05)){openDraft();return}
  if(run.phase==='dead'&&run.pt>1.1){gameOver();return}
  if(run.phase==='intro'&&!boss&&run.stage>1)enlist(); // they walk on while the card is still up
  const fight=run.phase==='fight';if(fight)run.ft+=dt;
  run.hpShown+=(hpLeft()-run.hpShown)*Math.min(1,dt*7);
  dt=wd;run.wt+=dt;zoneStep(dt,fight);P.shove=Math.max(0,P.shove-dt);
  if(fight&&(!boss||foes.some(f=>!f.boss)))director(dt);yuzuStep(real,fight);spudStep(real);if(run.tut&&fight)helpStep(real);

  for(const f of foes){
    f.t+=dt;f.flash=Math.max(0,f.flash-dt*7);f.sq=Math.max(0,f.sq-dt*5);if(f.kn>0)f.kn-=dt;f.swat=Math.max(0,f.swat-dt*4);if(f.stun>0)f.stun-=dt;if(f.ice>0)f.ice-=dt;if(f.daze>0)f.daze-=dt;if(f.gloat>0)f.gloat-=real;if(f.chew>0){const c=Math.ceil(f.chew*3);f.chew-=dt;if(Math.ceil(f.chew*3)<c){for(let i=0;i<4;i++)parts.push({k:'s',c:'#c98a4a',x:f.x+rnd(-8,8),y:f.y-34,vx:rnd(-70,70),vy:rnd(-60,40),g:600,t:0,d:rnd(.3,.5)});sfx.plop()}}
    if(f.boss){if(f.th>0)f.th-=dt;f.up+=clamp(f.upT-f.up,-dt*4,dt*2);f.sw+=clamp(f.swT-f.sw,-dt*5,dt*.9);
      if(f.mode==='enter'&&f.type==='tree'){const u=fight?1:clamp((run.pt-.7)/1.15,0,1);f.x=lerp(38,W/2,u);f.y=lerp(196,f.home,u);if(u>0&&u<1&&(f.hp0=(f.hp0||0)+dt)>.28){f.hp0=0;sfx.plop()}if(fight)f.mode='idle'} // it was one of the trees in the row
      else if(f.mode==='enter'){f.y+=(f.home-f.y)*Math.min(1,dt*4);if(fight)f.mode='idle'}
      else if(f.mode==='charge'){f.y+=f.vy*dt;if(tight()&&f.y>HOME.y-SHAPE[YARD.id].b-50){f.mode='back';f.stun=.9;f.sq=1;sfx.stamp();addShake(.5);crumbs(f.x,f.y+30,14);continue}for(const o of run.obs)if(o.k==='pile'&&Math.abs(o.x-f.x)<50&&Math.abs(o.y-f.y)<30)crumble(o);if(Math.abs(P.x-f.x)<f.lw/2-2&&Math.abs(P.y-f.y)<42)hurt(f.type);if(f.y>FIELD_BOTTOM+(f.type==='giraffe'?40:150)){if(f.type==='tree'){f.x=f.x<W/2?W+48:-48;f.y=f.home;f.mv=250}else if(f.type!=='giraffe')f.y=-90;f.mode='back'}}
      else if(f.mode==='back'){f.y+=(f.home-f.y)*Math.min(1,dt*6);if(Math.abs(f.home-f.y)<3)f.mode='idle'}
      else if(f.stun<=0){f.y=f.home+Math.sin(f.t*2.1)*5;f.x+=clamp(f.tx-f.x,-f.mv*dt,f.mv*dt)}
      if(fight&&f.stun<=0){f.wait-=dt;let guard=0;while(f.wait<=0&&guard++<50&&run.phase==='fight')f.wait+=(f.script.next().value||0)*clamp(1.32-run.stage*.018,.7,1.3)*(f.p2?f.type==='giraffe'||f.type==='chick'?.66:.78:1);
        if(f.side&&f.mode==='idle'){f.sideW-=dt;guard=0;while(f.sideW<=0&&guard++<50)f.sideW+=f.side.next().value||0}}
      continue}
    if(f.type==='duck'&&!run.duckOff&&fight&&run.ft>12&&foes.length>1&&f.wind<=0&&!f.str&&f.stun<=0&&!teles.some(t=>t.f===f)){run.duckOff=1;f.off=.01;voice('duck',0);float(f.x,f.y-58,L.shift,17,'#fff',1.8)} // the duck's shift is over, so it goes home. Once a run
    if(f.off&&foes.length===1){f.off=0;float(f.x,f.y-58,'…',22,'#fff',1.6)} // everyone else has gone, so it is overtime again
    if(f.off){f.off+=dt;if(f.off>1){f.mode='walk';f.walk+=dt*11;f.x+=(f.x<W/2?-1:1)*78*dt;if(f.x<-34||f.x>W+34){f.hp=0;f.left=1}}continue}
    if(f.nud>0)f.nud-=dt;if(f.th>0)f.th-=dt;
    if(f.stun>0)continue;
    if(f.str){if(fight){f.str.t+=dt;while(f.str&&f.str.i<f.tune.length&&f.tune[f.str.i].t<=f.str.t){playBeat(f,f.tune[f.str.i],f.str.i);f.str.i++}if(f.str.i>=f.tune.length){f.str=null;f.idle=Math.max(f.idle,.6)}}continue}
    if(f.wind>0){if((f.wind-=dt)<=0&&fight){if(f.type==='faker'&&!f.faked){f.faked=1;f.wind=f.windD=.35+rng()*.9;f.freeze=1}else{f.faked=f.freeze=0;f.str={t:0,i:0}}}continue}
    const dx=f.tx-f.x,dy=f.ty-f.y,d=hyp(dx,dy);
    if(d>3){const v=(f.type==='snowman'?34:f.type==='uncle'?85:62)*dt,a=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4;if(Math.abs(dx)<4||Math.abs(dy)<4){f.x+=clamp(dx,-v,v);f.y+=clamp(dy,-v,v)}else{f.x+=Math.cos(a)*v;f.y+=Math.sin(a)*v}f.walk+=v*.16;f.mode='walk';if((f.st=(f.st||0)+v)>13){f.st=0;const s=(uid++%2?1:-1)*6;prints.push({x:f.x+s,y:f.y+23,t:0});if(prints.length>90)prints.shift()}}
    else{f.mode='idle';if((f.idle-=dt)<=0)spot(f)}
  }
  foes=foes.filter(f=>!f.left);
  for(let i=0;i<foes.length;i++)for(let j=0;j<i;j++){const a=foes[i],b=foes[j];if(a.boss||b.boss||a.off||b.off)continue;const dx=a.x-b.x;if(Math.abs(dx)<56&&Math.abs(a.y-b.y)<78){const s=(dx||.1)>0?1:-1;for(const[f,k]of[[a,s],[b,-s]]){f.nud=.12;f.walk+=48*dt*.16;if(f.x>26&&f.x<W-26)f.x=clamp(f.x+k*48*dt,24,W-24);f.tx=clamp(f.tx+k*40*dt,24,W-24);f.ty=clamp(f.ty+((a.y-b.y||.1)>0?1:-1)*(f===a?1:-1)*22*dt,fieldTop()+16,455);f.y=clamp(f.y+((a.y-b.y||.1)>0?1:-1)*(f===a?1:-1)*26*dt,fieldTop()+16,455)}}} // nobody stands in front of somebody else
  if(run.peek){const k=run.peek;k.t+=dt;k.wu=Math.max(0,k.wu-dt);k.th=Math.max(0,k.th-dt);if(run.phase!=='fight')k.upT=1;k.up+=clamp(k.upT-k.up,-dt*2.2,dt*2);if(k.upT&&k.up>=1)run.peek=null}
  for(const q of gone){q.t+=dt;if(q.f.type==='uncle'&&(q.t>.35&&q.t<.8||q.t>1.35&&q.t<1.6)&&(q.c=(q.c||0)+dt)>.09){q.c=0;crumbs(q.f.x,q.f.y+20,3)}}gone=gone.filter(q=>q.t<q.d);

  for(const t of teles){t.t+=dt;if(t.k==='aim'){if(t.f&&!t.f.boss){t.x=t.f.x;t.y=t.f.y-10}if(t.t<t.lock)t.a=toP(t.x,t.y)}if(t.t>=t.d){t.dead=true;
    if(t.k==='aim'){shoot('ice',t.x,t.y,t.a,(390+Math.min(80,run.stage*7))*spd(),{src:t.f});sfx.swat();if(t.f)t.f.sq=1}else if(t.go){hazards.push({x:t.x,y:MID-70,v:330*TUNE.speed,src:t.f?t.f.type:boss?boss.type:null});sfx.swat()}}}
  const top=tight()?HOME.y-SHAPE[YARD.id].b:1e9; // the piled snow stops whatever rolls or charges
  for(const h of hazards){h.y+=h.v*dt;if(h.y>top-20){h.dead=true;sfx.plop();crumbs(h.x,h.y,8);continue}for(const o of run.obs)if(solid(o)&&Math.abs(h.x-o.x)<o.r+20&&Math.abs(h.y-o.y)<o.r+8){if(o.k==='pile')crumble(o);h.dead=true;sfx.plop();sparks(h.x,h.y,-1.57,10,'#fff')}if(h.dead)continue;if(Math.abs(P.x-h.x)<37&&Math.abs(P.y-h.y)<34)hurt(h.src);if(h.y>FIELD_BOTTOM+90){h.dead=true;sparks(h.x,h.y-50,-1.57,8,'#fff')}}

  for(let i=0;i<bullets.length;i++){
    const b=bullets[i];if(b.dead)continue;b.px=b.x;b.py=b.y;b.t+=run.tut&&run.teach&&fight&&b.lob&&!b.own&&!b.red?waits(b,dt):dt;
    if(b.delay>0){b.delay-=dt;continue}
    if(b.own){const dt=real;
      if(b.home){if(!foes.includes(b.tgt)||b.hit&&b.hit.includes(b.tgt))b.tgt=b.hit?nearest(b,foes.filter(o=>!b.hit.includes(o))):target(null,b);const f=b.tgt;if(f){const a=Math.atan2(f.y-b.y,f.x-b.x),v=hyp(b.vx,b.vy),k=Math.min(1,b.home*dt);b.vx=lerp(b.vx,Math.cos(a)*v,k);b.vy=lerp(b.vy,Math.sin(a)*v,k)}}
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;
      const f=foes.find(f=>hyp(b.x-f.x,b.y-f.y)<f.r+b.r&&!(b.hit&&b.hit.includes(f)));if(f){hitFoe(b,f);continue}
      if(b.x<-60||b.x>W+60||b.y<-80)b.dead=true;
      if(b.y>FIELD_BOTTOM+150||b.t>4)b.dead=true;continue;
    }
    if(b.lob){
      if(b.touch>0){if((b.touch-=real)<=0)landed(b);continue}
      if(run.ar.wind&&!b.red&&b.T-b.t>.4)[b.lx,b.ly]=inYard(b.lx+(run.stage%2?26:-26)*dt,b.ly,1,soon());
      const u=Math.min(1,lobU(b));b.x=lerp(b.sx,b.lx,u);b.y=lerp(b.sy,b.ly,u);b.vx=b.lx-b.sx;b.vy=b.ly-b.sy;b.rot+=b.vr*dt;
      if(!b.wh&&fight&&b.T-b.t<.42){b.wh=1;sfx.whoosh(Math.max(.05,b.T-b.t-winT()*.3),b.red)}
      if(b.t>=b.T){if(b.red)landed(b);else b.touch=GRACE}continue}
    if(b.touch>0){if((b.touch-=real)<=0){b.dead=true;hurt(b.src?b.src.type:null)}continue} // a breath of mercy after contact: a tap in here still counts
    if(b.hang&&b.hung!==-1){const dx=P.x-b.x,dy=P.y-b.y,d=hyp(dx,dy);if(b.hung>0){b.rot+=dt*14;if((b.hung-=dt)<=0){b.hung=-1;const v=hyp(b.vx,b.vy)*1.6;b.vx=dx/d*v;b.vy=dy/d*v}continue}if(d<185)b.hung=.42}
    if(!b.wh&&fight){const q=tauOf(b);if(q<.42){b.wh=1;sfx.whoosh(Math.max(.05,q-winT()*.3),b.red)}}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;if(b.wave){const v=hyp(b.vx,b.vy)||1,dx=P.x-b.x,dy=P.y-b.y,d=hyp(dx,dy)||1,q=Math.cos(b.t*5.2)*190*dt*clamp((d-45)/110,0,1),k=b.vy*dy>0?Math.min(1,dt*2.6):0;b.vx=lerp(b.vx,dx/d*v,k);b.vy=lerp(b.vy,dy/d*v,k);b.x-=b.vy/v*q;b.y+=b.vx/v*q} // weaves wide, then straightens into you
    if(b.fuse&&b.t>b.fuse){b.dead=true;sfx.toss();for(let j=0;j<6;j++){const a=j/6*TAU+.2;shoot('shard',b.x,b.y,a,150*spd(),{src:b.src})}sparks(b.x,b.y,0,5,'#fff');continue}
    if(!b.max&&run.obs.some(o=>solid(o)&&hyp(o.x-b.x,o.y-b.y)<o.r+b.r*.4)){b.dead=true;sfx.plop();sparks(b.x,b.y,-1.57,5,'#fff');continue}
    if(b.y>FIELD_BOTTOM+70||b.x<-40||b.x>W+40||b.y<-60){b.dead=true;continue}
    // swept test in the capybara's frame, so nothing tunnels through
    const ax=b.px-P.px,ay=b.py-P.py,bx=b.x-P.x,by=b.y-P.y,dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,u=l2?clamp(-(ax*dx+ay*dy)/l2,0,1):0,d=hyp(ax+dx*u,ay+dy*u);
    if(!fight||P.inv>0)continue;
    if(d<hitR(b)){if(b.red){b.dead=true;hurt(b.src?b.src.type:null)}else b.touch=GRACE;continue}
    if(!b.graze&&d<20+b.r)b.graze=1;
    if(b.graze===1&&b.y>P.y+b.r&&d>hitR(b)+6){b.graze=2;run.score+=20*mult();sfx.graze();sparks((P.x+b.x)/2,(P.y+b.y)/2,Math.atan2(b.y-P.y,b.x-P.x),2,'#fff');}
  }
  bullets=bullets.filter(b=>!b.dead);teles=teles.filter(t=>!t.dead);hazards=hazards.filter(h=>!h.dead);
  P.px=P.x;P.py=P.y;
}
function ambient(dt){ // cosmetics run on real time so nothing hangs mid-freeze
  time+=dt;if(hs<=0)wtime+=dt;if(frz&&hs<=0)frz.t+=dt;trauma=Math.max(0,trauma-dt*2.1);shT+=dt*30;flash=Math.max(0,flash-dt*9);
  if(slowT>0&&(slowT-=dt)<=0)slow=1;if(banner&&(banner.t+=dt)>banner.d)banner=null;
  if(run)run.shown+=(run.score-run.shown)*Math.min(1,dt*10);
  for(const a of[parts,floats,rings])for(let i=a.length;i--;){const p=a[i];p.t+=dt;if(p.t>=p.d){a.splice(i,1);continue}if(p.vx!==undefined){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
}

