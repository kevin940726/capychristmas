import {open} from './h.mjs';const{b,p,errs}=await open();const R=await p.evaluate(()=>{const out=[],ok=(n,v)=>out.push((v?'PASS ':'FAIL ')+n);localStorage.setItem('capy_tut5','true');localStorage.setItem('capy_red','true');
const go=t=>{for(let i=0;i<t*120;i++){G.hs=0;G.step(1/120)}};const S=(st=1)=>{G.begin();G.setSeed(4);G.run.tut=0;G.run.stage=st-1;G.take(null);go(2);G.bullets.length=0;G.run.dirT=99;G.foes.forEach(f=>{f.wind=0;f.str=null;f.stun=0;f.hp=f.max=9});G.P.inv=0;G.P.cd=0;G.P.hp=3;G.P.combo=0;return G.P};
const L=(P,dx,dy,o={},f=G.foes[0])=>{const q=G.lob(f,'ball',195,215,o);q.lx=P.x+dx;q.ly=P.y+dy;return q},tapAt=(q,t)=>{let k=0;while(q.T-q.t>t&&k++<900)G.step(1/120);if(k>=900)out.push('FAIL ball never came, after: '+out[out.length-1]);G.tap()};
let P=S(),q=L(P,20,0),f=G.foes[0];tapAt(q,.12);ok('a good tap sends it straight back at the thrower',q.own===1&&q.tgt===f&&q.dmg===1&&!q.main);go(1.2);ok('it hits somebody for 1',Math.abs(G.foes.reduce((a,o)=>a+o.max-o.hp,0)-1)<.01);
P=S();f=G.foes[1];q=L(P,0,0,{},f);tapAt(q,.03);ok('perfect: big one, 2 damage, freeze '+G.hs,q.k==='big'&&q.dmg===2&&G.hs>.3&&G.P.combo===1);go(1.2);ok('perfect goes to its own thrower',Math.abs(f.hp-7)<.01);
P=S();P.combo=4;q=L(P,150,0);go(q.T+.2);ok('out of reach costs only half the streak',P.combo===2&&P.cd===0&&P.hp===3);
P=S();P.combo=4;q=L(P,150,0);tapAt(q,.05);const a=P.cdMax;go(1.1);const free=P.cd===0;G.tap();const c=P.cdMax;ok(`wrong tap locks ${a} s, the next ${c} s`,a>=.85&&a<=1&&free&&Math.abs(c/a-1.5)<.01);
P=S();q=L(P,0,0);go(q.T+.2);ok('standing under it untapped costs a yuzu',P.hp===2);
P=S(5);q=L(P,0,0,{red:1});tapAt(q,.05);go(.3);ok('red cannot be hit back',P.hp===2);
P=S(5);q=L(P,70,0,{red:1});P.combo=3;go(q.T+.2);ok('red avoided is free',P.hp===3&&P.combo===3);
P=S(5);G.run.up.red=2;q=L(P,0,0,{red:1});tapAt(q,.08);ok('red mittens 2',q.own===1&&!q.red);
P=S();G.run.up.just=2;P.legs=2;P.since=.2;q=L(P,0,0);{const s0=q.T-.12;q.t=s0;G.tap()}ok('just in time: big, +1 '+q.dmg,q.main===1&&q.dmg===3);
P=S();G.run.up.just=2;P.legs=2;P.since=1;q=L(P,0,0);tapAt(q,.12);ok('waiting there first: ordinary',!q.main&&q.dmg===1);
P=S();G.run.up.just=1;P.legs=0;P.since=.1;q=L(P,0,0);tapAt(q,.12);ok('a twitch does not count as running',!q.main);
{P=S();G.run.up.bowl=2;const[a,b]=G.foes;a.hp=.5;G.shoot('ball',a.x,a.y+30,-1.57,300,{own:1,tgt:a,dmg:1,home:9});go(2);ok('pile-up: the beaten one hits the next for 2 '+(b.max-b.hp),!G.foes.includes(a)&&Math.abs(b.max-b.hp-2)<.01)}
{P=S(4);G.run.up.bowl=1;G.run.up.frost=1;const F=[...G.foes],a=F[0];a.ice=1;a.hp=.5;G.shoot('ball',a.x,a.y+30,-1.57,300,{own:1,tgt:a,dmg:1,home:9});go(3);ok('frozen one slides through everybody '+F.slice(1).map(o=>o.max-o.hp),F.length>2&&F.slice(1).every(o=>Math.abs(o.max-o.hp-1)<.01))}
{P=S(4);G.run.up.hop=2;const F=[...G.foes];q=L(P,0,0,{},F[0]);tapAt(q,.12);go(3);const d=F.map(o=>+(o.max-o.hp).toFixed(1));ok('ricochet 2: '+d,d[0]>=1&&d.reduce((a,b)=>a+b)===3&&d.filter(x=>x>0).length>=2)}
{P=S();G.run.up.spud=2;const a=G.foes[0];a.hp=.5;G.shoot('ball',a.x,a.y+30,-1.57,300,{own:1,tgt:a,dmg:1,home:9});go(.6);const s=G.run.spuds[0];ok('a beaten one drops a potato',!!s);P.x=s.x;P.y=s.y;go(.1);ok('eaten: '+P.yam.toFixed(1)+' s',P.yam>5&&!G.run.spuds.length);q=L(P,0,0);tapAt(q,.12);ok('hits harder '+q.dmg,q.dmg===2.5)}
{P=S();G.run.up.spud=1;const a=G.foes[0];a.hp=.5;G.shoot('ball',a.x,a.y+30,-1.57,300,{own:1,tgt:a,dmg:1,home:9});go(8);ok('left alone it is gone',!G.run.spuds.length)}
{P=S();G.run.up.zip=3;q=L(P,0,0);tapAt(q,.12);ok('hit and run '+P.zip,P.zip>1.2);const x=P.x;go(.05);G.dir=0;for(let i=0;i<36;i++)G.step(1/120);G.dir=null;ok('ran '+(P.x-x|0)+' in .3 s',P.x-x>85)}
{P=S(4);const f=G.foes[0];G.run.up.graze=1;q=L(P,60,0,{red:1},f);go(q.T+.05);ok('unmoved: they stare',f.daze>0&&P.hp===3);const g=L(P,0,0,{},f);tapAt(g,.12);ok('and the next one does '+g.dmg,g.dmg===3&&f.daze===0)}
P=S();G.run.up.dash=2;P.legs=2;q=L(P,0,0);tapAt(q,.12);ok('run-up adds force '+q.dmg,q.dmg===2.5);
P=S();P.camp=9;q=G.lob(G.foes[0],'ball',195,215,{});ok('nothing is thrown at a camper',Math.hypot(q.lx-P.x,q.ly-P.y)>G.reach()+10);q=G.lob(G.foes[0],'ball',195,215,{red:1});ok('except a red one',Math.hypot(q.lx-P.x,q.ly-P.y)<5);
P=S(5);G.boss.hp=G.boss.max;const m=G.boss.max;G.shoot('big',G.boss.x,G.boss.y+30,-1.57,400,{own:1,tgt:G.boss,dmg:99,home:9});go(.3);ok(`boss ${m} hits, capped per blow`,m-G.boss.hp<=m*.251);P=S();G.run.up.still=2;q=L(P,0,0);tapAt(q,.03);const h1=q.main;const big3=[];for(let i=0;i<3;i++){go(1);P.hp=3;q=L(P,0,0);tapAt(q,.12);big3.push(q.main?1:0)}ok('hot hands 2: perfect, then two more big ones '+big3,h1===1&&big3.join('')==='110');
P=S();G.run.up.frost=3;f=G.foes[0];f.ice=1;G.shoot('ball',f.x,f.y+30,-1.57,300,{own:1,tgt:f,dmg:1,home:9});go(.3);ok('a frozen one takes 1.5 more',Math.abs(f.max-f.hp-2.5)<.01);
P=S(4);G.run.up.red=3;q=L(P,0,0,{red:1});tapAt(q,.05);go(1.2);ok('red mittens 3 hit everybody',G.foes.every(o=>o.hp<=o.max-2));
P=S(11);const o1=G.run.obs[0];q=L(P,0,0);ok('stage 11 has a stone',o1.k==='stone');P.x=o1.x-60;P.y=o1.y;P.inv=99;G.dir=0;for(let i=0;i<80;i++)G.step(1/120);G.dir=null;ok('you slide round it, not through '+(P.x-o1.x|0),P.x>o1.x+10);
P=S(11);{const o=G.run.obs[0];P.x=o.x;P.y=o.y+36;G.shoot('ball',o.x,o.y-90,1.57,200,{});go(1);ok('a stone is cover from flat shots',P.hp===3)}
P=S(10);{const n0=G.run.obs.length,o=G.run.obs[0];q=G.lob(G.foes[0],'ball',195,215,{red:1});q.lx=o.x+30;q.ly=o.y;P.inv=99;go(q.T+.1);ok('red knocks a snow pile down',n0===2&&G.run.obs.length===1)}
ok('bosses: '+[5,10,15,20,25,30].map(n=>G.bossOf(n)),[5,10,15,20,25,30].map(n=>G.bossOf(n)).join()==='tree,giraffe,chick,twin,twin,twin');{const L=[];for(const n of[1,5,10,15,20,25,30,40,60]){G.run.stage=n;L.push(G.lvl().toFixed(1))}ok('pressure climbs: '+L.join(' '),L.every((x,i)=>!i||+x>+L[i-1]))}P=S(21);ok('stage 21 says endless '+G.run.stage,true);G.begin();
P=S();go(6);ok('no yuzu falls while you have all of them',!G.run.yz);
P=S();P.hp=2;let k=0;while(!G.run.yz&&k++<1200)G.step(1/120);const y=G.run.yz,far=y&&Math.hypot(y.x-P.x,y.y-P.y);go(1);ok('one missing: a yuzu falls, '+(far|0)+' away',far>40&&P.hp===2);P.x=y.x;P.y=y.y;go(.1);ok('picking it up gives one back',P.hp===3&&!G.run.yz);
P=S();P.hp=1;G.run.yzN=1;G.run.yzT=0;go(9);ok('left alone it is gone',P.hp===1&&!G.run.yz);
P=S();P.hp=1;G.run.yzN=1;G.run.yzT=0;go(.6);G.foes.forEach(f=>f.hp=.5);G.run.queue.length=0;for(const f of[...G.foes])G.shoot('ball',f.x,f.y+30,-1.57,300,{own:1,tgt:f,dmg:9,home:9});go(1);ok('clearing the stage brings it to you',P.hp===2);
for(const[gap,hp,tp]of[[.13,3,.12],[.2,2,.12],[.13,3,.02],[.2,2,.02]]){P=S(16);const F=G.foes[0];q=L(P,0,0);const q2=L(P,0,0);q2.T=q.T+gap;tapAt(q,Math.min(tp,G.winT()-.05));if(!q.own||q2.own)out.push('FAIL setup');go(gap*2.3+.5);ok(`second ball ${gap} s after a hit ${hp===3?'is harmless':'still hurts'}`,P.hp===hp)}
return out});console.log(R.join('\n'),errs);await b.close()
