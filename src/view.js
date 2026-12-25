/* ───────── overlay: words, stamps and sparks, pinned to the 3D world ───────── */
const at=(x,y,h)=>world.at(x,y,h);
function speech(s,x,y,o=0){g.font=`700 14px ${FONT}`;const w=Math.min(g.measureText(s).width+22,190),bx=clamp(x-w/2,6,W-w-6);poly([[x-6,y+25],[x+6,y+25],[x,y+34]],C.paper);rr(bx,y,w,28,14,C.paper);txt(s,bx+w/2,y+14.5,14,C.ink,{w:700,max:w-14})}
function pow(x,y,r,a,z,al){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);g.globalAlpha=al;for(const[f,k]of[['#a9bbdc',1],['#fff',.86]])for(let i=0;i<9;i++){const t=i*.7+a,d=i?r*(.42+.34*(i*37%10)/10):0,q=r*(i?.3+.14*(i*53%7)/7:.5)*k;ell(Math.cos(t)*d,Math.sin(t)*d,q,q,f)}g.restore()} // a burst of powder
/* The splash every perfect gets, stuck together from what is lying about: a strip of red felt for the first of a stage, where a cat who has seen better holds up the verdict,
   and after that a gift tag on the side where nobody is standing. It moves like everything else here: moved a bit by hand, photographed, moved again */
const PURR='PURRFECT!',INK='#2a1420'; // the same word in every language
function splash(t){
  const n=Math.floor(t*16),i=cut.on?1:[.45,.86][n]??1,o=clamp((t-cut.d+.14)/.14,0,1)**2,jig=(n%4<2?1:-1),a=ART['cut_'+CUTS[cut.n]];
  if(cut.big){const T=ART.strip,z=W*1.14/T.w,h=T.h*z,s=Math.min(.9,204/a.w),dx=(i-1)*W*1.15+o*W*1.15;
    g.save();g.translate(W/2,H*.185);g.rotate(-.055+jig*.004);g.drawImage(T.img,-T.w*z/2+dx,-h/2,T.w*z,h);
    g.save();g.beginPath();g.rect(-W/2-20,-h/2-130,W+40,h+130-15*z);g.clip();const kk=(cut.sign||0),who=cut.fox?-1:[0,4,0,5,0,3][kk%6],J=cut.fox?ART.judge2:who?ART['judge'+who]:ART.judge,k=1.1,up=[.8,.3,.08][n-1]??(n<1?1:0),jx=W/2-J.w*k+2,jy=-h/2-62+(up+o)*195; // the judge comes up out of the pocket behind the seam
    g.drawImage(J.img,jx,jy,J.w*k,J.h*k);txt(cut.fox?L.okay:PURR,jx+J.w*k*.5,jy+J.h*k*(who>0?.715:.705),21,INK,{max:J.w*k*(who>0?.56:.59)});g.restore();
    g.translate(-W/2+10+dx*1.2+a.w*s/2,4);g.rotate(jig*.012-.02);g.drawImage(a.img,-a.w*s/2,-a.h*s*.56,a.w*s,a.h*s);g.restore();return}
  const T=ART.tag,z=boss?.92:1.16,w=T.w*z,y=boss?H*.128:H*.19,s=Math.min(boss?.36:.46,(boss?78:96)/a.w),L0=cut.side<0,k=(1-i+o)*w*1.1,c0=40*z; // c0: where the card begins, after its string
  g.save();g.translate(L0?-k:W+k,y);g.rotate((L0?-.05:.05)+jig*.006);g.save();g.scale(L0?1:-1,1);g.drawImage(T.img,-c0+8,-T.h*z/2,w,T.h*z);g.restore();
  const cw=w-c0,x=L0?8:-cw-8,px=L0?x+16*z:x+cw-16*z-a.w*s,tx=L0?px+a.w*s:x;g.drawImage(a.img,px,-a.h*s*.54,a.w*s,a.h*s);const sub=run.cuts>3&&run.cuts%2?L.tagl[(run.cuts>>1)%L.tagl.length]:'',mx=tx+(cw-16*z-a.w*s)/2;txt(PURR,mx,sub?-7*z:1,22,INK,{max:cw-16*z-a.w*s-8});if(sub)txt(sub,mx,14*z,15*z,INK,{w:700,max:cw-16*z-a.w*s-10});g.restore();
}
// a felt label with a running stitch
function patch(x,y,w,h,r,f=C.paper,st='#dcc7a2'){rr(x,y+3,w,h,r,'rgba(40,24,30,.35)');rr(x,y,w,h,r,f);g.setLineDash([6,4]);rr(x+4,y+4,w-8,h-8,Math.max(3,r-4),null,st,1.6);g.setLineDash([])}
// a power cut. Snowballs glow, the yuzu glow a little, and whoever is about to throw is holding a light
let nt=0;const tmpN=dt=>nt+=((run.ar.night&&S!=='title'?1:0)-nt)*Math.min(1,dt*3);
function lightsOut(k){g.save();g.fillStyle=`rgba(4,7,24,${.7*k})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,r*.15,x,y,r);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  const p=at(P.x,P.y,24);hole(p[0],p[1],118,.95);for(const f of foes){const q=at(f.x,f.y,30);hole(q[0],q[1],f.boss?150:64,f.boss?.95:f.wu>0?1:.74)}
  for(const b of bullets){const q=at(b.x,b.y,world.ballH(b));hole(q[0],q[1],b.r*3+26,.95)}for(const l of run.land||[]){if(l.x===undefined)continue;const q=at(l.x,l.y,0);hole(q[0],q[1],66,.95)}
  g.lineWidth=18;g.strokeStyle=`rgba(0,0,0,${.1*k})`;g.beginPath();for(let i=0;i<=44;i++){const a=i/44*TAU,[u,v]=inYard(YARD.x+Math.cos(a)*600,YARD.y+Math.sin(a)*600),q=at(u,v,0);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();g.lineWidth=34;g.stroke();g.lineWidth=5;g.stroke(); // the edge of the yard stays findable
  g.restore()}
function render(dt=0){
  g=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  if(S==='title'){const k=W/$('frame').clientWidth,top=($('label').offsetTop+$('label').offsetHeight)*k,bot=document.querySelector('#title .foot').offsetTop*k,gap=bot-top;world.tz=clamp(gap/262,.85,1.08);world.ty=top+gap*.6}
  if(world.ok)world.frame(dt);g.setTransform(SC,0,0,SC,0,0);if(S==='title'){if(!world.ok)return;if(pad)controls();return}
  const fight=run.phase==='fight',zs=world.scale();
  if(tmpN(dt)>.01)lightsOut(tmpN(0));
  if(nt>.3)for(const b of bullets){if(!b.lob||b.own||b.dead)continue;const o=at(b.lx,b.ly,0),r=b.red?SPLASH:reach()-9,rx=(at(b.lx+r,b.ly,0)[0]-at(b.lx-r,b.ly,0)[0])/2,ry=(at(b.lx,b.ly+r,0)[1]-at(b.lx,b.ly-r,0)[1])/2,k=1+Math.min(1.5,Math.max(0,b.T-b.t)*1.25),c=b.red?'255,90,70':P.cd<=0&&canHit(b)?prime(b)?'255,205,90':'255,255,255':'150,180,255';g.globalAlpha=nt*clamp(b.t*4,0,1);ell(o[0],o[1],rx,ry,`rgba(${c},.16)`,`rgba(${c},.95)`,3);ell(o[0],o[1],rx*k,ry*k,null,`rgba(${c},.75)`,2.4);g.globalAlpha=1} // in the dark the marks give off their own light
  

  for(const b of bullets){const h=world.ballH(b),p=at(b.x,b.y,h);
    if(b.own){const v=hyp(b.vx,b.vy)||1,R=b.r*(b.perf?1.25:.95),ux=b.vx/v,uy=b.vy/v,L0=R*(b.perf?4.2:3.4),a=at(b.x-ux*R*.75,b.y-uy*R*.75,h),q=at(b.x-ux*L0,b.y-uy*L0,h),d=hyp(q[0]-a[0],q[1]-a[1])||1,nx=-(q[1]-a[1])/d*R*.72*zs,ny=(q[0]-a[0])/d*R*.72*zs,l=g.createLinearGradient(a[0],a[1],q[0],q[1]),c=b.perf?'255,236,170':'255,250,238';l.addColorStop(0,`rgba(${c},0)`);l.addColorStop(.2,`rgba(${c},.6)`);l.addColorStop(1,`rgba(${c},0)`);g.fillStyle=l;g.beginPath();g.moveTo(a[0]+nx,a[1]+ny);g.quadraticCurveTo((a[0]+q[0])/2+nx*.8,(a[1]+q[1])/2+ny*.8,q[0],q[1]);g.quadraticCurveTo((a[0]+q[0])/2-nx*.8,(a[1]+q[1])/2-ny*.8,a[0]-nx,a[1]-ny);g.fill()} // a soft streak that starts behind the ball
    else if(fight&&P.cd<=0&&canHit(b))ell(p[0],p[1],b.r+8,b.r+8,null,prime(b)?'#ffc23d':'#fff',4)}
  for(const f of foes)if(!f.boss&&f.hp<f.max&&f.hp>0){const n=Math.min(6,Math.ceil(f.max)),p=at(f.x,f.y,0);for(let i=0;i<n;i++)ell(p[0]+(i-(n-1)/2)*13,p[1]+9,5,5,i<f.hp/f.max*n-.01?'#fff':'#3b4a78','#1b2750',1.6)}
  // a ball that comes straight at you has no mark on the snow, so its ring closes on you instead. Same rule: tap when they meet
  if(fight&&P.hp>0&&hs<=0){let b=null,m=1.1;for(const o of bullets){if(o.own||o.lob||o.red||o.dead)continue;const q=tauOf(o);if(q<m){m=q;b=o}const p=at(o.x,o.y,0),v=hyp(o.vx,o.vy)||1,e=at(o.x+o.vx/v*150,o.y+o.vy/v*150,0),l=g.createLinearGradient(p[0],p[1],e[0],e[1]);l.addColorStop(0,'rgba(38,56,112,.42)');l.addColorStop(1,'rgba(38,56,112,0)');g.strokeStyle=l;g.lineWidth=5;g.lineCap='round';g.setLineDash([2,11]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(e[0],e[1]);g.stroke();g.setLineDash([])}
    if(b&&P.cd<=0){const o=at(P.x,P.y,15),k=1+m*1.9,rx=(at(P.x+RING,P.y,15)[0]-at(P.x-RING,P.y,15)[0])/2,ry=(at(P.x,P.y+RING,15)[1]-at(P.x,P.y-RING,15)[1])/2,go=ripe(b);g.globalAlpha=clamp((1.1-m)*4,0,1);ell(o[0],o[1],rx*k,ry*k,null,'rgba(255,255,255,.85)',go?7:5);ell(o[0],o[1],rx*k,ry*k,null,go?prime(b)?'#ffb01f':'#19b9e6':'#2c4488',go?5:3);g.globalAlpha=1}}
  // hands: a thin ring when free. After a mistake it turns red and winds back up
  if(fight&&P.hp>0&&!(hs>0&&frz&&frz.t===0)){g.save();if(P.hp>0){const t=at(P.x,P.y+13,60+P.hp*PILE),u=at(P.x,P.y+13,46);g.beginPath();g.rect(-20,-20,W+40,H+40);g.rect(t[0]-12,t[1],24,u[1]-t[1]);g.clip('evenodd')} // the ring goes behind the yuzu
    const o=at(P.x,P.y,15),rx=(at(P.x+RING,P.y,15)[0]-at(P.x-RING,P.y,15)[0])/2,ry=(at(P.x,P.y+RING,15)[1]-at(P.x,P.y-RING,15)[1])/2,x=o[0]+Math.sin(time*70)*5*P.deny,y=o[1];
    if(P.cd>0){const f=clamp(1-P.cd/P.cdMax,0,1),A=-Math.PI/2;g.lineCap='round';ell(x,y,rx,ry,'rgba(120,20,20,.2)','rgba(40,16,30,.78)',11);if(f>.01){g.beginPath();g.ellipse(x,y,rx,ry,0,A,A+TAU*f);path(0,null,P.deny>.05?'#fff':'#ff5a45',6)}}
    else{g.setLineDash([7,5]);ell(x,y,rx,ry,null,'rgba(255,246,230,.62)',2.2);g.setLineDash([])}
    if(P.cd<=0&&P.ready>0){const k=1+(1-P.ready)*.35;g.globalAlpha=P.ready;ell(x,y,rx*k,ry*k,null,'#fff',3+6*P.ready);g.globalAlpha=1}g.restore()}
  const c=at(P.x,P.y,0),hd=at(P.x,P.y+13,62+P.hp*PILE);
  if(hs>0&&frz&&frz.t===0){ // the held breath
    const p=at(P.x,P.y,17),n=time*9;g.save();g.translate(p[0],p[1]);for(let i=0;i<14;i++){const a=i*.449+.3,r0=62+(i*37%19),r1=r0+16+(i*53%34);g.strokeStyle=i%3?'#fff':'#ffd668';g.lineWidth=i%3?2:3.2;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);g.stroke()}
    ell(0,0,54,54,null,'rgba(255,250,238,.95)',4);ell(0,0,59,59,null,'rgba(255,214,104,.9)',1.8);for(let i=0;i<7;i++){const a=i*.9+1,r=72+(i*29%31);g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.rotate(i+Math.sin(n*.1)*.05);poly([[0,-6],[4,0],[0,7],[-4,0]],'#fff','#c3d0ea',1.4);g.restore()}g.restore();
  }
  // the friends of the last boss give marks. Nobody has ever had a six
  if(boss&&run.pals&&S==='play'){const u=time-run.markT;if(u<1.5)for(let i=0;i<run.pals;i++){const q=world.pals[i],e=[.3,.75,1][Math.floor((u-i*.07)*14)]??(u<i*.07?0:u>1.36?.4:1);if(!e)continue;const p=at(q.x,q.y,52);g.save();g.translate(p[0]+(q.x<195?13:-13),p[1]-15*e);g.rotate((i%2?.07:-.07)+(Math.floor(u*8)%2?.02:0));g.globalAlpha=e<.5?.7:1;patch(-18,-13,36,25,5);txt(run.marks[i],0,0,16,'#b3161b');g.restore()}}
  if(time-cut.at<cut.d&&S==='play')splash(time-cut.at);
  if(fight&&P.yam>0&&P.yam<99&&hs<=0){rr(c[0]-28,c[1]+17,56,7,3.5,'rgba(10,18,48,.8)');rr(c[0]-26,c[1]+19,52*clamp(P.yam/SK.spud[run.up.spud],0,1),3,1.5,'#ff8a3c')} // the sweet potato is still warm
  if(P.combo>1&&S==='play'&&run.phase!=='clear'){const l=c[0]+46*zs>W-84;const u=c[0]+(l?-46:46)*zs,o={al:l?'right':'left',o:C.ink};txt(P.combo,u,c[1]+2,17+Math.min(P.combo,30)*.3,C.paper,o);if(P.combo<4)txt(L.inrow,u,c[1]+18,13.5,C.paper,{...o,ow:3})}

  // sparks spawn on the map, then fly across the glass
  for(const p of parts){if(!p.o){p.o=at(p.x,p.y,p.k==='yuzu'?50:16);p.x0=p.x;p.y0=p.y}const f=1-p.t/p.d,x=p.o[0]+p.x-p.x0,y=p.o[1]+p.y-p.y0;if(p.k==='yuzu')yuzu(x,y,p.r);else if(p.k==='dot'){ell(x,y,p.r,p.r,p.c,'rgba(40,20,30,.35)',1);ell(x-p.r*.3,y-p.r*.35,p.r*.28,p.r*.22,'rgba(255,255,255,.6)')}else if(p.k==='steam'){g.globalAlpha=f*.5;const q=p.r*(1.9-f);ell(x+Math.sin(p.t*5+p.r)*3,y,q,q,'#fff');g.globalAlpha=1}else if(p.k==='snow'){ell(x,y,p.r*f*.9,p.r*f*.9,'#fff')}else{g.strokeStyle=p.c;g.globalAlpha=f;g.lineWidth=2.6*f+.6;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x-p.vx*.035,y-p.vy*.035);g.stroke();g.globalAlpha=1}}
  for(const r of rings)if(r.arm){const o=at(P.x,P.y,0),rx=(at(P.x+r.r,P.y,0)[0]-at(P.x-r.r,P.y,0)[0])/2,ry=(at(P.x,P.y+r.r,0)[1]-at(P.x,P.y-r.r,0)[1])/2;g.globalAlpha=Math.min(1,(1-r.t/r.d)*2);ell(o[0],o[1],rx,ry,'rgba(255,157,134,.16)','#ff9d86',3);g.globalAlpha=1} // this is as far as a head goes
  for(const r of rings)if(r.stamp){const f=r.t/r.d,p=at(r.x,r.y,17);if(hs>0&&frz&&frz.t===0)continue;pow(p[0],p[1],r.r*.86,r.a,f<.18?1.7-f/.18*.7:1,f>.6?1-(f-.6)/.4:1)}
  for(const q of gone){const f=q.t/q.d,k=Math.max(0,q.t-.18),p=at(q.f.x+q.vx*q.t,q.f.y,32+k*k*820);if(q.f.type==='elfy'){if(q.t<.3){const p=at(q.f.x,q.f.y,40);pow(p[0],p[1],24,-.2,1.6-q.t*2,1-q.t*3)}}else if(KO[q.f.type]){if(q.t<.3){const p=at(q.f.x,q.f.y,34);pow(p[0],p[1],22,-.2,1.6-q.t*2.4,1-q.t*3)}}else if(!q.f.boss)pow(p[0],p[1],22,-.2,f<.14?1.8-f/.14*.8:1,1)}
  const tall=f=>({giraffe:120,chick:60})[f.type]||ART[f.type+'_a'].h;
  for(const f of foes)if(f.ice>0){const p=at(f.x,f.y,tall(f)+8);txt('❄',p[0],p[1],f.boss?26:18,'#c9f7ff',{o:'#1f4a86',ow:4})}
  for(const f of foes)if(f.daze>0){const p=at(f.x,f.y,tall(f)+12+(Math.floor(time*4)%2*2));txt('?',p[0],p[1],f.boss?30:24,'#ffd84d',{o:C.ink,ow:5})}
  if(P.yam>0)for(let i=0;i<3;i++){const u=(time*.9+i/3)%1;g.globalAlpha=(1-u)*.75*Math.min(1,P.yam);ell(hd[0]+18+Math.sin(u*7+i*2)*5+u*8,at(P.x,P.y,46)[1]-u*34,3+u*6,3+u*5,'#fff3e2');g.globalAlpha=1} // still chewing
  const seen=[];for(let i=floats.length-1;i>=0;i--){const f=floats[i];if(!f.o)f.o=at(f.x,f.y,20);const e=f.t/f.d;let y=f.o[1]-26*(1-(1-e)**3); // the newest keeps its place, older ones make room
    g.font=`900 ${f.z*1.12}px ${FONT}`;const hw=Math.min(W/2-12,g.measureText(f.s).width/2+4),hh=f.z*.66,cx=clamp(f.o[0],hw+8,W-hw-8);for(const q of seen)if(Math.abs(q[0]-cx)<q[2]+hw&&Math.abs(q[1]-y)<q[3]+hh)y=q[1]-q[3]-hh-1;y=Math.max(y,safeTop+62);seen.push([cx,y,hw,hh+(f.top?6:0)]);f.dy=(f.dy??y-f.o[1])+(y-f.o[1]-(f.dy??y-f.o[1]))*.3;y=f.o[1]+f.dy;
    g.globalAlpha=e>.7?1-(e-.7)/.3:1;const z=f.z*(e<.12?.6+e/.12*.4:1),x=cx;if(f.top)txt(f.top,x,y-f.z*1.15,11,C.yuzu,{o:C.ink,ow:3});txt(f.s,x,y,z*1.12,f.c,{o:C.ink,ow:5,max:W-24});g.globalAlpha=1}
  if(P.say>0)speech('……',hd[0]+30,hd[1]-20);
  if(flash>0){g.fillStyle=`rgba(255,246,230,${flash*.16})`;g.fillRect(0,0,W,H)}
  if(S!=='draft'&&S!=='over'&&S!=='end'&&S!=='pause')hud();controls();
  if(S==='play'&&fight&&run.tut&&run.show)guide(lesson());
}
// a hand, drawn from the fingertip
const HANDS=[[-5,0,10,30,5],[4,13,9,20,4.5],[12,15,9,20,4.5],[20,18,8,18,4],[-5,20,33,26,11]];
function hand(x,y,k=1){g.save();g.translate(x,y);g.rotate(-.22);g.scale(k,k);g.lineJoin='round';for(const pass of[0,1]){for(const[a,b,w,h,r]of HANDS)rr(a,b,w,h,r,pass?C.paper:C.ink,pass?null:C.ink,5);g.save();g.translate(-3,34);g.rotate(-.75);rr(-5,-17,10,24,5,pass?C.paper:C.ink,pass?null:C.ink,5);g.restore()}
  g.strokeStyle='#cdb48c';g.lineWidth=1.6;g.lineCap='round';for(const u of[4.5,12.5,20.5]){g.beginPath();g.moveTo(u,20);g.lineTo(u,28);g.stroke()}g.restore()}
function keycaps(x,y,ux,uy){for(const[i,j]of[[0,-1],[-1,0],[0,0],[1,0]]){const dx=i,dy=i||j?j:1,on=dx*ux+dy*uy>.38,X=x+i*37,Y=y+j*37+(on&&time*2.4%1<.5?3:0);patch(X-16,Y-16,32,32,8,on?'#ffd668':C.paper,on?'#d9a93c':'#dcc7a2');const a=Math.atan2(dy,dx),c=Math.cos(a)*7,s=Math.sin(a)*7;poly([[X+c,Y+s],[X-c*.6-s,Y-s*.6+c],[X-c*.6+s,Y-s*.6-c]],C.ink)}} // the arrow keys, and which of them to hold
function chip(s,x,y,z,b){g.font=`900 ${z}px ${FONT}`;const w=Math.min(W-20,g.measureText(s).width+32),h=z*1.35+14;x=clamp(x,w/2+10,W-w/2-10);if(b&&Math.abs(b[1]-y)<h/2+18&&Math.abs(b[0]-x)<w/2+16)y=b[1]-h/2-18;patch(x-w/2,y-h/2,w,h,14);txt(s,x,y+.5,z,C.ink,{max:w-20});return x}
function guide(b){ // for whoever hesitates in the very first fight: where to run and how, or that now is the moment to tap
  if(!b)return;const p=at(P.x,P.y,0),m=at(b.lx,b.ly,0);
  if(run.show==='tap'){const y=Math.min(p[1]+58,H-92),u=time*1.5%1,down=u<.35?Math.sin(u/.35*Math.PI):0,x=chip(touchUI?L.tapNow:L.tapKey,p[0],y+down*2,26);if(touchUI){if(u>.15&&u<.75){const e=(u-.15)/.6;g.globalAlpha=1-e;ell(x+26,y+16,8+e*30,8+e*30,null,'#fff',4);g.globalAlpha=1}hand(Math.min(x+26,W-46),y+18+(1-down)*12)}return}
  const dx=m[0]-p[0],dy=m[1]-p[1],d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d,to=d-30;
  if(to>44){g.lineCap='round';g.setLineDash([1,13]);g.lineDashOffset=-time*40%14;for(const[c,w]of[[C.ink,9],['#fff',5.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0]+ux*32,p[1]+uy*32);g.lineTo(p[0]+ux*(to-12),p[1]+uy*(to-12));g.stroke()}g.setLineDash([]);g.lineJoin='round';for(const[c,w]of[[C.ink,9],['#fff',5.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const[i,a]of[[0,-9],[1,0],[2,9]]){const q=i===1?to:to-9;g[i?'lineTo':'moveTo'](p[0]+ux*q-uy*a,p[1]+uy*q+ux*a)}g.stroke()}}
  const up=b.ly<P.y-60,z=at(b.x,b.y,world.ballH(b)),x=up?m[0]:p[0],y=up?m[1]-66:at(P.x,P.y+13,62+P.hp*PILE)[1]-30;chip(touchUI?L.toMark:L.toMarkKey,x,y,18,z); // never over the mark, nor over the snowball
  if(touchUI){const e=clamp(time*.8%1*1.7,0,1),k=e*e*(3-2*e)*STICK,ox=pad?pad.ax:W/2,oy=pad?pad.ay:H-92;hand(clamp(ox+ux*k,20,W-46),clamp(oy+uy*k,20,H-56),1.05)}else keycaps(W/2,H-50,ux,uy)
}
function controls(){ // the stick waits at the bottom and jumps to wherever the thumb lands
  if(S!=='play'&&S!=='title')return;
  if(touchUI||pad){const x=pad?pad.ax:W/2,y=pad?pad.ay:H-92,kx=pad?pad.kx:0,ky=pad?pad.ky:0,snow=P.cd>0;g.globalAlpha=pad?.5:run.stage>2?.2:.4;ell(x,y,STICK+8,STICK+8,pad?null:'rgba(20,28,60,.2)','rgba(255,246,230,.7)',pad?1.8:2.5);ell(x,y,DEAD+8,DEAD+8,null,'rgba(255,246,230,.45)',1.5);
    if(P.cd>0&&run.phase==='fight'){g.beginPath();g.arc(x,y,STICK+8,-Math.PI/2,-Math.PI/2+TAU*(1-P.cd/P.cdMax));g.globalAlpha=.9;path(0,null,'#ff5a45',5);g.globalAlpha=.5}
    if(pad)g.globalAlpha=.62;ell(x+kx,y+ky,pad?14:17,pad?14:17,snow?'#c9d6ee':C.paper,'#cdb48c',2.5);g.globalAlpha=1}
  if(S==='play'&&!touchUI&&run.stage<2&&!(run.tut&&run.show))txt(L.keys,W/2,H-14,12,C.paper,{o:C.ink,ow:3});
}
function hud(){
  const y=safeTop+10,n=foes.length+run.queue.length,o={o:'#121a38',ow:4};
  txt(L.attempt(Math.max(1,run.stage)),14,y+10,17,'#fff',{al:'left',...o});for(let i=0;i<5;i++){const k=(run.stage-1)%5,b=i===4;ell(20+i*17.5,y+33,b?7.6:5.8,b?7.6:5.8,i<k?C.yuzu:i===k?'#fff':'#2b3559',b?C.red:'#121a38',b?2.2:1.6)}
  if(!((cut.big||cut.side<0)&&time-cut.at<cut.d)){let i=0;for(const k in run.up)if(run.up[k]){const im=ART['ic_'+k].img,yy=y+60+i++*31,z=19/Math.max(im.width,im.height);if(!im.width)continue;ell(26,yy,13.5,13.5,C.paper,'#cdb48c',1.6);g.drawImage(im,26-im.width*z/2,yy-im.height*z/2,im.width*z,im.height*z);for(let j=0;j<run.up[k]&&UPS[k][0]>1;j++)ell(26+(j-(run.up[k]-1)/2)*8.6,yy+13.5,3.7,3.7,C.yuzu,'#3a2a22',1.2)}} // what you carry
  txt(fmt(run.shown),W-64,y+13,23,C.yuzu,{al:'right',...o});
  {const m=mult();if(m>1.05&&run.phase==='fight')txt('×'+m.toFixed(1),W-64,y+34,15,'#fff',{al:'right',...o})} // what every point is worth right now
  const room=(g.font=`900 23px ${FONT}`,W-64-g.measureText(fmt(run.shown)).width-14),bx=boss?W/2-95:108,bw=boss?190:clamp(room-bx,44,118),by=boss?y+52:y+9;if(boss)txt(bossName(boss.type,run.stage),W/2,by-11,14,'#fff',o);rr(bx-2,by-2,bw+4,10,5,'rgba(14,20,46,.8)');const f=clamp(Math.max(run.hpShown/run.hpMax,foes.length?.035:0),0,1);if(f>.01)rr(bx,by,bw*f,6,3,boss?C.red:'#ff7a5c');if(!boss)txt(L.left(n),bx+bw/2,by+21,15,'#fff',{w:900,...o});
  const low=boss||time-cut.at<cut.d; // while a splash is up, words go under it
  if(run.zone.to&&run.phase==='fight'){ // the snow is coming: where to go and how long is left
    const z=run.zone,[u,v]=inYard(P.x,P.y,1,z.to),out=hyp(u-P.x,v-P.y)>2,s=out?L.zoneIn:L.zoneOk;g.font=`900 17px ${FONT}`;const w=g.measureText(s).width+34,yy=low?H*.425:H*.2-20,x=(W-w)/2;patch(x,yy,w,42,14,out?'#ffe08a':C.paper,out?'#d9a93c':'#dcc7a2');txt(s,W/2,yy+17,17,C.ink);rr(x+18,yy+30,w-36,4,2,'rgba(58,42,34,.18)');const f=z.shut?0:clamp(z.warn/WARN,0,1);if(f>.02)rr(x+18,yy+30,(w-36)*f,4,2,C.red)}
  else if((run.tut&&run.aided&&!run.teach&&lesson()||run.laneTip>0||run.redHint>0||run.tip>0||run.fanTip>0||run.yzTip>0&&run.yz)&&run.phase==='fight'){const s=run.tut?touchUI?L.relRun:L.relRunKey:run.laneTip>0?L.laneTip:run.redHint>0?L.redHint:run.tip>0?L.perfTip:run.fanTip>0?L.fanTip:L.yzTip;g.font=`900 18px ${FONT}`;const w=Math.min(W-24,g.measureText(s).width+32),yy=low?H*(run.tut?.31:.425):H*.2-20;if(!banner){patch((W-w)/2,yy,w,40,14);txt(s,W/2,yy+20.5,18,C.ink,{max:w-20})}}
  if(run.phase==='clear'&&tally&&S!=='draft'&&S!=='end'){const t0=run.pt-clearT(),yy=H*(isBoss()?.76:.3),n=tally.length;tally.forEach(([k,val],i)=>{const e=clamp((t0-i*.13)/.1,0,1);if(!e)return;const y=yy+i*34,z=1+(1-e)*.5;g.globalAlpha=e;patch(56,y-15,W-112,30,10);txt(k,74,y+.5,15,C.ink,{al:'left',max:150});txt('+'+fmt(val),W-74,y+.5,17*z,'#a5161a',{al:'right'});g.globalAlpha=1})}
  if(banner&&S!=='draft'&&S!=='pause'){const t=banner.t,a=Math.min(1,t/.18,(banner.d-t)/.25),yy=H*(boss?.74:banner.who&&banner.who.length?.36:.3);g.globalAlpha=a;const sp=lang==='zh'||lang==='ja'?'、':', ',nm=boss?[]:(banner.a||'').split(sp).filter(Boolean),two=nm.length>2;patch(34,yy-46,W-68,two?96:88,20); // the names are the joke, so the names are big
    txt(boss?L.ding+(banner.tw?' · '+banner.tw:''):nm.length?banner.b+(banner.tw?' · '+banner.tw:''):banner.tw||banner.top,W/2,yy-24,16,'#a5161a',{max:W-100});
    if(two){const k=Math.ceil(nm.length/2);txt(nm.slice(0,k).join(sp)+sp.trimEnd(),W/2,yy+5,20,C.ink,{max:W-90});txt(nm.slice(k).join(sp),W/2,yy+30,20,C.ink,{max:W-90})}else if(nm.length)txt(banner.a,W/2,yy+11,nm.length>1?24:29,C.ink,{max:W-94});
    else{txt(banner.b,W/2,yy+(banner.a?3:9),29,C.ink,{max:W-94});txt(banner.a,W/2,yy+28,15,C.ink,{w:700,max:W-100})}
    (banner.who||[]).slice(0,4).forEach((k,i,l)=>{const e=clamp((t-.08-i*.09)/.16,0,1),q=Math.sin(e*Math.PI)*.16,bob=Math.floor(t*7+i)%2;if(!e)return;const s=l.length>2?.86:1.05;g.save();g.translate(W/2+(i-(l.length-1)/2)*(l.length>2?74:104),yy-45);g.rotate((bob-.5)*.05);g.scale(1+q,e*(1-q));pic(k+'_a',0,0,s);g.restore()});g.globalAlpha=1}
}

