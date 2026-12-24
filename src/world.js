/* ───────── the miniature set: felt puppets standing in a real 3D courtyard, moved like stop motion ─────────
   The simulation works in flat map units (x, y). Here x stays x, y becomes depth, and U units = 1 metre.
   Depth is stretched by K so that a circle on the map still looks like a circle from the tilted camera:
   what you see as the parry ring is what the simulation tests. */
const U=40,TILT=.80,YS=1/Math.cos(TILT);let K=1.3;
const FPS=11; // puppets change pose this often; where they stand always updates every frame
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},baked=new Map();
function smooth(c,wrap){const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.magFilter=1006;t.minFilter=1008;t.generateMipmaps=true;t.anisotropy=4;if(wrap)t.wrapS=t.wrapT=wrap;return t} // linear, trilinear
const art=k=>{const a=ART[k];if(!a.tex)a.tex=smooth(a.img,k==='snow'?1002:0);return a}; // 1002: mirrored tiling hides the seams
function bake(key,w,h,ox,oy,draw){let r=baked.get(key);if(r)return r;const q=4,c=cvs(w*q,h*q),keep=g;g=c.getContext('2d');g.scale(q,q);g.translate(ox,oy);draw();g=keep;baked.set(key,r={tex:smooth(c),w,h,ox,oy});return r}
const world={ok:false};
/* Five ordinary Christmas places in a new order every time, and the bath yard for whoever goes on after the end.
   bg_<name> stands behind. p: what stands about, by job. lh, l2: how high the two lamps sit, l1, lx: how far their light is from the post. sky, fog: the dark behind. am, mo, pt: ambient, moon and lamp light. fl: what drifts down. dots: soft lights far away [x, height, size, colour]. puff: chimneys */
const LAMP=0xffa04a,PLACE=[
  {name:'inn',lh:61,l2:58,sky:0x2c3a5c,fog:0x33446a,am:[0xdde4f2,0x9a9fb4],mo:0xf1f0f6,pt:0xffb469,fl:0xe9f2ff,snow:0xffffff,p:{tall:'inn_tall',tall2:'inn_tall2',light:'inn_light',light2:'inn_light2',low:'inn_low',rock:'inn_rock',odd1:'inn_odd1',odd2:'inn_odd2',gag:'gag0',corner:'corner0'},puff:[[-112,150],[104,152]],dots:[[-190,77,1.9,LAMP],[-130,77,1.9,LAMP],[130,77,1.9,LAMP],[190,77,1.9,LAMP],[-67,68,2.3,LAMP],[67,68,2.3,LAMP]]},
  {name:'market',lh:83,l2:71,sky:0x2b2c50,fog:0x403c62,am:[0xebe4ee,0xa49cae],mo:0xf6eff0,pt:0xffb060,fl:0xf2f2ff,snow:0xfffaf6,p:{tall:'market_tall',tall2:'inn_tall',light:'market_light',light2:'roof_light',low:'market_low',rock:'market_rock',odd1:'roof_low',odd2:'inn_low',gag:'gag1',corner:'corner1'},puff:[],dots:[[-246,73,2.4,LAMP],[-125,73,2.4,LAMP],[1,73,2.4,LAMP],[128,73,2.4,LAMP],[250,73,2.4,LAMP],[60,152,2,LAMP]]},
  {name:'cabin',lh:68,l1:12,l2:61,sky:0x17293f,fog:0x274058,am:[0xdbe6f0,0x93a2b0],mo:0xecf2f8,pt:0xffb060,fl:0xeef6ff,snow:0xf6fbff,p:{tall:'cabin_tall',tall2:'inn_tall2',light:'cabin_light',light2:'inn_light',low:'cabin_low',rock:'cabin_rock',odd1:'inn_odd1',odd2:'inn_odd2',gag:'spa_odd1',corner:'corner3'},puff:[[39,196]],dots:[[-80,71,2.4,LAMP],[8,71,2.4,LAMP],[70,71,2.2,LAMP],[-36,135,1.8,LAMP]]},
  {name:'square',lh:71,l2:71,sky:0x26264c,fog:0x3b3a6a,am:[0xe6e4f0,0xa09cb4],mo:0xf4f0f6,pt:0xffb060,fl:0xf0f2ff,snow:0xfafaff,p:{tall:'market_tall',tall2:'inn_tall',light:'roof_light',light2:'roof_light',low:'roof_low',rock:'roof_rock',odd1:'tree_tall',odd2:'tree_odd1',gag:'gag2',corner:'corner2'},puff:[[-265,238],[155,220]],dots:[[0,184,2.2,0xffd07a],[-210,50,1.9,LAMP],[-65,60,1.9,LAMP],[101,58,1.9,LAMP],[231,54,2,LAMP]]},
  {name:'station',lh:81,l2:81,sky:0x1f3350,fog:0x30486a,am:[0xe0e6f0,0x9aa2b2],mo:0xf0f2f8,pt:0xffb868,fl:0xeef4ff,snow:0xf8faff,p:{tall:'station_tall',tall2:'cabin_tall',light:'station_light',light2:'station_light',low:'station_low',rock:'station_rock',odd1:'roof_light2',odd2:'roof_low',gag:'gag0',corner:'corner3'},puff:[[-244,98],[-119,166]],dots:[[-148,97,1.7,LAMP],[-89,97,1.7,LAMP],[-40,97,1.7,LAMP],[22,97,1.7,LAMP],[90,103,1.7,LAMP],[178,103,1.7,LAMP],[265,103,1.7,LAMP],[-80,66,2.4,LAMP],[80,66,2.4,LAMP],[220,66,2.4,LAMP]]},
  {name:'spa',cut:1,dim:.62,lh:58,l2:52,sky:0x1d2746,fog:0x2f3c62,am:[0xe6e6f0,0x9f9fb0],mo:0xf4f0f2,pt:0xffb060,fl:0xeef4ff,snow:0xf4f6ff,p:{tall:'spa_tall',tall2:'spa_tall2',light:'spa_light',light2:'spa_light2',low:'spa_low',rock:'spa_rock',odd1:'spa_odd1',odd2:'spa_odd2',gag:'spa_odd1',corner:'spa_low'},puff:[[-120,62],[-20,60],[80,62]],dots:[[-114,112,2,LAMP],[123,112,2,LAMP]]}],
  place=()=>PLACE[run?run.place:0];
{
let R3,scene,cam,comp,fsq,fscene,ocam,rt={},statics=null,sizeW=1,sizeH=1,quality=1,slowN=0,avg=16,dprMax=1;
const up=new Float32Array(16),pools={},PB={},tmp={};
const X=x=>(x-195)/U,Z=y=>(y-MID)/U*K;
const quadGeo=()=>tmp.quad||(tmp.quad=new T3.PlaneGeometry(1,1)),flatGeo=()=>tmp.flat||(tmp.flat=new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2));

// billboards stand upright and are stretched by YS, so the tilted camera sees their true pixel height
function board({lit=true,glow=.5,shadow=true}={}){
  const m=lit?new T3.MeshLambertMaterial({transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:glow}):new T3.MeshBasicMaterial({transparent:true,alphaTest:.02,depthWrite:false});
  const o=new T3.Group(),q=new T3.Mesh(quadGeo(),m);q.castShadow=shadow&&lit;m.shadowSide=2;o.add(q);if(lit)frosty(m);o.q=q;o.m=m;o.glow=glow;scene.add(o);return o;
}
// frozen things turn the blue-white of ice whatever colour they were
function frosty(m){const u=m.userData.ice={value:0};m.onBeforeCompile=s=>{s.uniforms.ice=u;const F=(v,a)=>`\n{float il=dot(${v}.rgb,vec3(.35,.5,.15));${v}.rgb=mix(${v}.rgb,vec3(.5,.74,1.)*il*1.15+${a},ice);}`;s.fragmentShader='uniform float ice;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>'+F('diffuseColor','vec3(.12,.2,.3)')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>'+F('totalEmissiveRadiance','vec3(.03,.06,.1)'))};m.customProgramCacheKey=()=>'ice';return m}
function skin(o,s,fl=1){if(o.s!==s||o.fl!==fl){o.s=s;o.fl=fl;if(!o.m.map)o.m.needsUpdate=true;o.m.map=s.tex;if(o.m.emissiveMap!==undefined)o.m.emissiveMap=s.tex;o.q.scale.set(s.w/U*fl,s.h/U*YS,1);o.q.position.set((s.w/2-s.ox)/U*fl,(s.oy-s.h/2)/U*YS,0)}}
// tilt and squash about the feet. The upright stretch comes last, so a tilted puppet is tilted and not sheared
function pose(o,r,sx,sy){const a=o.s,x=(a.w/2-a.ox)/U*o.fl*sx,y=(a.oy-a.h/2)/U*sy,C=Math.cos(r),N=Math.sin(r);o.rotation.z=0;o.scale.set(1,YS,1);o.q.scale.set(a.w/U*o.fl*sx,a.h/U*sy,1);o.q.position.set(x*C-y*N,x*N+y*C,0);o.q.rotation.z=r}
const onSnow=o=>o.traverse(q=>{if(q.material){q.material.depthTest=false;q.renderOrder=-1}}); // warnings lie over the snow bank, under everyone's feet
function hero(o,on){o.traverse(q=>on?q.layers.enable(1):q.layers.disable(1))}
// pools keep one 3D object per simulation object
world.pool=n=>pools[n]||{live:new Map(),free:[]};
function sync(name,list,make,update){
  const p=pools[name]||(pools[name]={live:new Map(),free:[]});for(const[k,o]of p.live)if(!list.includes(k)){p.live.delete(k);o.visible=false;p.free.push(o)}
  for(const k of list){let o=p.live.get(k);if(!o){o=p.free.pop();if(o&&o.q){o.s=null;o.rotation.set(0,0,0);o.scale.set(1,1,1);o.q.rotation.set(0,0,0)}o=o||make(); // whoever had this puppet before may have left it upside down
    o.visible=true;p.live.set(k,o)}update(o,k)}
}

/* ── poses ── */
const capyArt=(v,k)=>art(ART[`capy${v}_${k}`]?`capy${v}_${k}`:`capy${v&1?(v+1)%16:v}_${ART[`capy4_${k}`]?k:'w1'}`);
const GOOSE=10,WALK=['w2','w3','w1','w4'],beat=()=>Math.floor(time*FPS); // one beat = one photograph
function foePose(f,gone){return gone||f.stun>0||f.flash>.3?'c':teles.some(t=>t.f===f)||f.wind>0||f.wu||f.type==='tree'&&f.sw>.12||f.str&&f.tune[f.str.i]&&f.tune[f.str.i].t-f.str.t<.17||f.swat>.4||f.boss&&f.sq>.25||f.sq>.7?'b':'a'}
// the bosses have pictures in between as well: tree e just thrown, f low, g stretched. giraffe e cheeks full, f lips out, g chewing. twin e follows through, f g steps
const poseKey=(n,p,or)=>ART[n+'_'+p]?n+'_'+p:n+'_'+or; // a pose nobody has photographed yet: use the ordinary one
function bossPose(o,f,ps,bt,dt,gone){
  o.wt=f.wu?(o.wt||0)+dt:0;o.tt=!f.wu&&(f.th>0||o.tt>0)&&!(o.tt>.46)?(o.tt||0)+dt:0;if(gone||f.stun>0||f.flash>.3)return ps;
  if(f.type==='tree'){const h=f.mode==='charge'?Math.abs(Math.sin(f.y*.026)):f.mode==='back'?Math.abs(Math.sin(f.t*9)):f.mode==='enter'?Math.abs(Math.sin(clamp((run.pt-.7)/1.15,0,1)*Math.PI*4)):f.mode==='idle'&&!f.wu&&!(f.th>0)&&Math.abs(f.tx-f.x)>4?Math.abs(Math.sin(f.t*8)):-1;if(h>=0)return h>.6?'g':h<.25&&(f.mode!=='enter'||run.pt>.75&&run.pt<1.85)?'f':'a';return f.wu?o.wt<.1?'h':ps:f.sw<.12&&o.tt>0?o.tt<.1?'i':o.tt<.25?'e':'j':ps}
  if(f.type==='giraffe')return f.wu?o.wt<.13?'e':'b':f.th>0?'f':ps==='a'&&f.up<.05&&f.t%8<2.6?'g':ps;
  if(f.type==='twin')return f.wu?o.wt<.1?'h':ps:o.tt>0?o.tt<.1?'i':o.tt<.25?'e':'j':ps==='a'&&(f.mode==='charge'||f.mode==='back'||f.mode==='enter'||Math.abs(f.tx-f.x)>4)?['f','a','g','a'][(f.mode==='idle'?bt>>1:bt)%4]:ps;
  return ps}
function ballSprite(k,own,red){
  const r=R0[k],s=Math.ceil((r+11)*2);return bake(`b${k}${own}${red?1:0}`,s,s,s/2,s/2,()=>{
    const rim=own?'255,222,140':red?'255,40,30':'225,240,255',q=g.createRadialGradient(0,0,r*.8,0,0,r+9);q.addColorStop(0,`rgba(${rim},1)`);q.addColorStop(.42,`rgba(${rim},.92)`);q.addColorStop(1,`rgba(${rim},0)`);
    if(k==='yuzu')return yuzu(0,0,9);
    if(k==='ice'){const p=[[15,0],[3,-7],[-11,-5],[-14,1],[-8,7],[4,6]];g.shadowColor=`rgba(${rim},1)`;g.shadowBlur=22;for(let i=0;i<3;i++)poly(p,`rgb(${rim})`,`rgb(${rim})`,3);g.shadowBlur=0;const l=g.createLinearGradient(0,-7,0,7);l.addColorStop(0,'#f2fbff');l.addColorStop(.5,'#a9dcf7');l.addColorStop(1,'#6fb3e0');poly(p,l,'#ffffff',1);curve('M-9-1L10-.5M-6 3L4 3',null,'rgba(255,255,255,.9)',1.4);return}
    if(red){ // solid red with a cross: colour is not the only sign
      const p=[];for(let i=0;i<20;i++){const a=i*Math.PI/10,d=i%2?r+1:r+6;p.push([Math.cos(a)*d,Math.sin(a)*d])}ell(0,0,r+9,r+9,q);poly(p,'#d3201c','#7d0f12',2);ell(-r*.3,-r*.38,r*.34,r*.22,'rgba(255,255,255,.4)');
      for(const s of[-1,1]){g.beginPath();g.moveTo(-r*.46,-r*.46*s);g.lineTo(r*.46,r*.46*s);g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=4;g.stroke()}return}
    if(own)ell(0,0,r+9,r+9,q);else{const d=g.createRadialGradient(0,0,r*.9,0,0,r+7);d.addColorStop(0,'rgba(24,38,92,.95)');d.addColorStop(.42,'rgba(24,38,92,.72)');d.addColorStop(1,'rgba(24,38,92,0)');ell(0,0,r+7,r+7,d)}ballPic(0,0,r+.8);
    if(k==='burst'){curve(`M${-r*.95} 1Q0 6 ${r*.95} 1`,null,'#d8433b',4.4);curve('M0-12C-9-21-12-9 0-10C12-9 9-21 0-12','#e8574d','#a52a25',1.2)}
  });
}

// the marks on the snow are made of the same stuff as everything else: a wool thread sewn in a circle, loose powder, a patch of felt
function markT(k){return tmp['mk'+k]||(tmp['mk'+k]=paint(256,256,(x,w)=>{const c=w/2,R=c/1.1;let a=7;const r=()=>(a=a*16807%2147483647)/2147483647;x.lineCap='round';
  if(k==='wool'){const n=22,d=TAU/n;for(let i=0;i<n;i++){const t=i*d,e=t+d*.66,m=R*.915;x.strokeStyle='rgba(255,255,255,.98)';x.lineWidth=R*.145;x.beginPath();x.arc(c,c,m,t,e);x.stroke();x.strokeStyle='rgba(150,150,160,.55)';x.lineWidth=1.6;for(let j=0;j<5;j++){const q=t+(e-t)*(j+.3)/5;x.beginPath();x.moveTo(c+Math.cos(q)*(m-R*.06),c+Math.sin(q)*(m-R*.06));x.lineTo(c+Math.cos(q+.05)*(m+R*.06),c+Math.sin(q+.05)*(m+R*.06));x.stroke()}x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;for(let j=0;j<7;j++){const q=t+(e-t)*r(),l=m+(r()-.5)*R*.12;x.beginPath();x.moveTo(c+Math.cos(q)*l,c+Math.sin(q)*l);x.lineTo(c+Math.cos(q+(r()-.5)*.1)*(l+(r()-.5)*R*.2),c+Math.sin(q+(r()-.5)*.1)*(l+(r()-.5)*R*.2));x.stroke()}}}
  else if(k==='dust')for(let i=0;i<1500;i++){const t=r()*TAU,l=R*(.95+(r()+r()+r()-1.5)*.075),s=.8+r()*2.6;x.fillStyle=`rgba(255,255,255,${.35+r()*.6})`;x.beginPath();x.arc(c+Math.cos(t)*l,c+Math.sin(t)*l,s,0,TAU);x.fill();if(i===1499){x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(c,c,R*.93,0,TAU);x.stroke()}}
  else{const q=x.createRadialGradient(c,c,R*.3,c,c,R);q.addColorStop(0,'rgba(255,255,255,.72)');q.addColorStop(.9,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,w,w);x.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){const t=r()*TAU,l=R*Math.sqrt(r()),z=r()*TAU;x.strokeStyle=`rgba(0,0,0,${r()*.3})`;x.lineWidth=1.4;x.beginPath();x.moveTo(c+Math.cos(t)*l,c+Math.sin(t)*l);x.lineTo(c+Math.cos(t)*l+Math.cos(z)*9,c+Math.sin(t)*l+Math.sin(z)*9);x.stroke()}x.globalCompositeOperation='source-over'}}))}

/* ── the courtyard: every prop is a photographed miniature standing on real snow ── */
function paint(w,h,fn,repeat){const c=cvs(w,h);fn(c.getContext('2d'),w,h);return smooth(c,repeat?T3.RepeatWrapping:0)}
let sd=3;const r01=()=>(sd=sd*16807%2147483647)/2147483647;
function buildStatic(){
  if(statics){scene.remove(statics);statics.traverse(o=>{if(o.geometry&&o.geometry!==tmp.quad&&o.geometry!==tmp.flat)o.geometry.dispose();if(o.material)o.material.dispose()})}
  sd=3;const p1=run?run.place%2:0,L=place(),G=statics=new T3.Group();scene.add(G);tmp.place=run?run.place:0;R3.setClearColor(L.sky);scene.fog.color.set(L.fog);tmp.amb.color.set(L.am[0]);tmp.amb.groundColor.set(L.am[1]);tmp.moon.color.set(L.mo);for(const l of tmp.pl)l.color.set(L.pt);tmp.snow.material.color.set(L.fl);if(tmp.yardG)tmp.yardG.bm.material.color.set(L.snow);
  const prop=(k,x,z,sc=1,glow=.42,fl=1,shadow=true)=>{const s=art(k),m=new T3.MeshLambertMaterial({map:s.tex,transparent:true,alphaTest:.3,emissiveMap:s.tex,emissive:0xffffff,emissiveIntensity:glow}),q=new T3.Mesh(quadGeo(),m),o=new T3.Group();m.shadowSide=2;q.castShadow=shadow;q.scale.set(s.w/U*sc*fl,s.h/U*sc*YS,1);q.position.set((s.w/2-s.ox)/U*sc*fl,(s.oy-s.h/2)/U*sc*YS,0);o.position.set(x,0,z);o.add(q);G.add(o);return o};
  // snow
  const t=art('snow').tex,gw=30,gd=48,ground=new T3.Mesh(new T3.PlaneGeometry(gw,gd).rotateX(-Math.PI/2),new T3.MeshLambertMaterial({map:t,color:L.snow}));t.repeat.set(gw/12,gd/20);t.offset.set(.25,.24);ground.receiveShadow=true;if(L.cut)ground.position.z=gd/2+Z(100)-.1;G.add(ground); // in the bath yard the white ends where the backdrop stands

  // the inn, and a drift that hides where it meets the ground
  const iz=Z(100),fz=Z(MID);tmp.inn=prop('bg_'+L.name,0,iz,1,.62,1,false).children[0].material;tmp.bg=L.dim||1;tmp.inn.color.setScalar(tmp.bg);tmp.win=[];
  const drift=new T3.MeshLambertMaterial({map:t,color:L.snow}),heap=(x,z,a,b,c)=>{const q=new T3.Mesh(tmp.dome||(tmp.dome=new T3.SphereGeometry(1,28,14)),drift);q.position.set(x,-.05,z);q.scale.set(a,b,c);q.receiveShadow=true;G.add(q)};
  for(const s of[-1,1]){heap(s*4.6,iz-.55,2.9,.42,.7);heap(s*7.4,iz-.4,2.4,.55,.9)}
  // the trampled patch you fight in, with the snow shovelled up around it
  tmp.yardKey='';
  prop(L.p.light,X(20),Z(250),1.12,.95);prop(L.p.light2,X(367),Z(262),1.12,.95,-1); // no two sides of a place are the same
  for(const[k,x,y,s,f]of[['tall',-5,170,1.02,1],['tall2',4.7,184,1.08,-1],['tall',-6.2,136,1.34,-1],['tall',6,134,1.24,1],['odd1',-5.7,214,1.1,1],['tall',6.4,226,1.12,-1]])prop(L.p[k],x,Z(y),s,.42,f);
  {const p=run?run.place:0,s=p%2?-1:1;tmp.gag=prop(L.p.gag,s*2.75,iz+1.3,1.55,.5);prop(L.p.low,s*-3.2,iz+.85,.9,.45,s);prop(L.p.corner,X(p%2?68:332),Z(FIELD_BOTTOM+(p%2?18:12)),1.25,.45,1)} // somebody lives here
  for(const[k,x,y,s,f]of[['pine',p1?6.3:-6.2,FIELD_BOTTOM+10,1.3,1],['odd',X(p1?338:50),FIELD_BOTTOM-22,1.3,p1?-1:1]])prop(L.p[k==='pine'?'tall':'odd2'],x,Z(y),s,.42,f);
  tmp.halo=tmp.halo||(()=>{const c=cvs(64,64),x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.32)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t})();
  const halo=(x,h,z,s,o,c)=>{const q=new T3.Sprite(new T3.SpriteMaterial({map:tmp.halo,color:c,blending:T3.AdditiveBlending,opacity:o,depthWrite:false,transparent:true}));q.position.set(x,h/U*YS,z);q.scale.setScalar(s);G.add(q);return q.material};
  for(const[x,h,s,c]of L.dots)tmp.win.push(halo(x/U,h,h>120?iz-1.5:iz+.1,s,.32,c));
  halo(X(20)+(L.l1||0)/U,L.lh,Z(250)+.1,2.8,.4,L.pt);halo(X(367)-(L.lx||0),L.l2,Z(262)+.1,2.4,.4,L.pt);
}
// the trampled patch you fight in, with the snow shovelled up around it. Rebuilt when a stage has another shape
function strip(n,m,fn){ // a closed ribbon round the yard. fn(angle, t across) gives [x, height, z, u, v]
  const bg=new T3.PlaneGeometry(1,1,m-1,n),ps=bg.attributes.position,uv=bg.attributes.uv,nm=bg.attributes.normal;
  for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const q=fn(i%n/n*TAU,j/(m-1),j);ps.setXYZ(i*m+j,q[0],q[1],q[2]);uv.setXY(i*m+j,q[3],q[4])}
  bg.computeVertexNormals();for(let j=0;j<m;j++){const q=n*m+j,v=[0,1,2].map(k=>nm.array[j*3+k]+nm.array[q*3+k]),l=Math.hypot(...v)||1;for(const k of[j,q])nm.setXYZ(k,v[0]/l,v[1]/l,v[2]/l)} // no seam where it closes
  return bg}
function buildYard(){ // the trampled floor and the bank round it. As the yard closes, the bank grows inwards and leaves a mound behind it
  if(!tmp.yardG){const G=tmp.yardG=new T3.Group();
    const c=tmp.yard||(tmp.yard=paint(512,512,x=>{const q=x.createRadialGradient(256,256,120,256,256,250);q.addColorStop(0,'rgba(92,112,160,.42)');q.addColorStop(.8,'rgba(84,104,154,.4)');q.addColorStop(1,'rgba(84,104,154,0)');x.fillStyle=q;x.fillRect(0,0,512,512);for(let i=0;i<260;i++){const a=r01()*TAU,r=Math.sqrt(r01())*215,s=5+r01()*9;x.fillStyle=r01()<.5?'rgba(255,255,255,.10)':'rgba(60,80,130,.10)';x.beginPath();x.ellipse(256+Math.cos(a)*r,256+Math.sin(a)*r,s,s*.7,r01()*TAU,0,TAU);x.fill()}}));
    G.q=new T3.Mesh(undefined,new T3.MeshBasicMaterial({map:c,transparent:true,depthWrite:false,side:2}));G.q.renderOrder=-3;G.bm=new T3.Mesh(undefined,new T3.MeshLambertMaterial({map:art('snow').tex,color:place().snow,side:2}));G.bm.castShadow=G.bm.receiveShadow=true;
    // the line of the next yard, and the part that is about to go under
    G.tint=new T3.Mesh(undefined,new T3.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:2}));G.line=new T3.Mesh(undefined,new T3.MeshBasicMaterial({transparent:true,depthWrite:false,side:2}));G.line.material.color.setRGB(1.9,1.9,1.9);G.add(G.q,G.bm,G.tint,G.line);onSnow(G.tint);onSnow(G.line);G.tint.renderOrder=-2;scene.add(G)}
  const G=tmp.yardG,set=(m,g)=>{m.geometry.dispose();m.geometry=g},S0=SHAPE[YARD.id],A=YARD.a/U,B=YARD.b/U*K,A0=S0.a/U,B0=S0.b/U*K,cx=X(YARD.x),cz=Z(YARD.y),hx=X(HOME.x),hz=Z(HOME.y),e34=34/U;
  set(G.q,strip(72,3,(a,t)=>{const r=rim(a)*t,x=cx+Math.cos(a)*r*(A+e34),z=cz+Math.sin(a)*r*(B+e34*K);return[x,.008,z,.5+(x-hx)/(A0+e34)/2,.5+(z-hz)/(B0+e34*K)/2]}));
  const f=[1.1,4.2,2.7],wob=(a,k)=>Math.sin(a*3+f[0]+k)*.5+Math.sin(a*7+f[1]+k*2)*.3+Math.sin(a*13+f[2])*.2,sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  set(G.bm,strip(108,14,(a,t0,j)=>{const t=.5-.5*Math.cos(Math.PI*t0),ca=Math.cos(a),sa=Math.sin(a),wd=(36+10*wob(a,0))/U,ht=(.17+.2*(.5-.5*sa))*(1+.42*wob(a,2)),r=rim(a),g=(12+4*wob(a,4))/U,xi=cx+ca*(A*r+g),zi=cz+sa*(B*r+g*K),xo=hx+ca*(A0*r+g+wd),zo=hz+sa*(B0*r+g*K+wd),len=hyp(xo-xi,zo-zi),e=clamp((len-wd*1.05)/(50/U),0,1),q=t*len;
    const low=Math.sin(Math.PI*t**.72)**1.3*(1+.12*Math.sin(a*29+j)),pile=sm(q/(wd*.6))*sm((len-q)/(wd*.9))*(1+.26*Math.sin(a*7+q*2.6)+.2*Math.sin(a*13-q*4.4)+.1*Math.sin(a*29+q*7)),x=xi+(xo-xi)*t,z=zi+(zo-zi)*t;
    return[x,lerp(low,pile,e)*ht*(1+e*(1.9-.9*sa))-.01,z,x/12+.75,-z/15+.9]}));
  const n=run&&run.zone.to;G.tint.visible=G.line.visible=!!n;if(n){const p=(Y,a,o)=>{const r=rim(a);return[X(Y.x)+Math.cos(a)*(Y.a/U*r+o),Z(Y.y)+Math.sin(a)*(Y.b/U*K*r+o*K)]};
    set(G.tint,strip(72,2,(a,t)=>{const u=p(n,a,0),v=p(YARD,a,.25);return[lerp(u[0],v[0],t),.03,lerp(u[1],v[1],t),0,0]}));
    set(G.line,strip(144,2,(a,t)=>{const w=Math.round(a/TAU*144)%4<2?4.2/U:.6/U,u=p(n,a,(t-.5)*2*w);return[u[0],.034,u[1],0,0]}))}
}
const V=(s)=>({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:s,depthTest:false,depthWrite:false});
function initPost(){
  ocam=new T3.OrthographicCamera(-1,1,1,-1,0,1);fscene=new T3.Scene();fsq=new T3.Mesh(new T3.PlaneGeometry(2,2),null);fsq.frustumCulled=false;fscene.add(fsq);
  tmp.down=new T3.ShaderMaterial({...V('varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float cut;void main(){vec3 c=(texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px).rgb)*.25;c=min(c,vec3(6.));if(cut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(cut,cut+.7,l);}gl_FragColor=vec4(c,1.);}'),uniforms:{t:{value:null},px:{value:new T3.Vector2()},cut:{value:0}}});
  tmp.blur=new T3.ShaderMaterial({...V('varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+px*1.385).rgb+texture2D(t,v-px*1.385).rgb)*.316;c+=(texture2D(t,v+px*3.231).rgb+texture2D(t,v-px*3.231).rgb)*.0705;gl_FragColor=vec4(c,1.);}'),uniforms:{t:{value:null},px:{value:new T3.Vector2()}}});
  comp=new T3.ShaderMaterial({...V(`varying vec2 v;uniform sampler2D ts,ta,tb,tg;uniform vec4 band;uniform vec2 hero;uniform float asp,frz,zen,seed,age;
    float h1(float n){return fract(sin(n*91.7)*43758.5);}
    void main(){
      float far=smoothstep(band.x,band.y,v.y)*.42,near=smoothstep(band.z,band.w,v.y),d=max(far,near);
      vec3 c=mix(texture2D(ts,v).rgb,texture2D(ta,v).rgb,clamp(d*2.,0.,1.));c=mix(c,texture2D(tb,v).rgb,clamp(d*2.-1.,0.,1.)*.8);
      vec3 b=texture2D(tg,v).rgb;c+=b*.85;
      vec2 q=v-.5;c*=1.-dot(q,q)*.62;c=mix(c,c*vec3(.95,.99,1.05),.6);
      if(frz+zen>0.){
        float l=dot(c,vec3(.3,.55,.15));vec2 p=(v-hero)*vec2(asp,1.);float r=length(p),a=atan(p.y,p.x);
        float s=a*22.,i=floor(s),f=abs(fract(s)-.5)*2.,ray=step(.5,h1(i+seed))*smoothstep(.95-.5*clamp(r*1.4,0.,1.),0.,f)*smoothstep(.14+h1(i*1.7+seed)*.16,.42,r);
        l=smoothstep(.02,.75,l);vec3 cold=vec3(.018,.028,.085)+vec3(.075,.105,.25)*l;cold*=1.-.55*smoothstep(.1,.75,r);cold=mix(cold,vec3(.004,.006,.02),ray*.34);float w2=step(.86,h1(i*3.1+seed+7.))*smoothstep(.8,1.,1.-f)*smoothstep(.3,.6,r);cold+=vec3(.10,.22,.36)*w2*.25+vec3(.12,.42,.5)*exp(-r*9.)*.35;
        c=mix(c,cold,frz);
        vec3 dream=mix(vec3(l),c,.35)*vec3(.62,.86,1.12);dream+=vec3(.1,.5,.55)*smoothstep(.32,.72,length(q))*.35;c=mix(c,dream,zen*(1.-frz)*.8);
      }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`),uniforms:{ts:{value:null},ta:{value:null},tb:{value:null},tg:{value:null},band:{value:new T3.Vector4()},hero:{value:new T3.Vector2(.5,.4)},asp:{value:.5},frz:{value:0},zen:{value:0},seed:{value:1},age:{value:0}}});
}
function pass(m,src,dst,ux,uy){fsq.material=m;if(src)m.uniforms.t.value=src.texture;if(ux!==undefined)m.uniforms.px.value.set(ux,uy);R3.setRenderTarget(dst);R3.render(fscene,ocam)}
function targets(){
  for(const k in rt)rt[k].dispose();const d=R3.getDrawingBufferSize(new T3.Vector2()),o={type:T3.HalfFloatType,depthBuffer:false},mk=(s,x={})=>new T3.WebGLRenderTarget(Math.max(2,d.x/s|0),Math.max(2,d.y/s|0),{...o,...x});
  rt={full:mk(1,{depthBuffer:true}),d2:mk(2),d4:mk(4),b4:mk(4),d8:mk(8),b8:mk(8),g8:mk(8),h8:mk(8)};
}
/* ── camera: solve distance, aim and depth stretch so the field fits the screen ── */
const v3=()=>tmp.v||(tmp.v=new T3.Vector3());
function px(x,y,h,m){const v=v3().set(X(x),h/U*YS,Z(y)).applyMatrix4(m||tmp.vp);return[(v.x+1)/2*W,(1-v.y)/2*H]}
function solve(){
  const a=H/W;cam.aspect=1/a;cam.fov=2*Math.atan(Math.tan(.14)*a)*180/Math.PI;cam.clearViewOffset();cam.updateProjectionMatrix();K=1.3;let D=34,tz=2;const wantTop=Math.max(safeTop+190,H*.315),wantBot=H*.835;
  for(let i=0;i<140;i++){cam.position.set(0,Math.sin(TILT)*D,tz+Math.cos(TILT)*D);cam.lookAt(0,0,tz);cam.updateMatrixWorld();tmp.vp=(tmp.vp||new T3.Matrix4()).multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const e=px(W+4,FIELD_BOTTOM,0)[0]-195,b=px(195,FIELD_BOTTOM,0)[1],t=px(195,162,0)[1];D*=1+(e/195-1)*.5;tz+=(b-wantBot)*.012;K=clamp(K*(1+(t-wantTop)*.0012),.85,1.9)}
  tmp.base=tmp.vp.clone();tmp.lens=cam.projectionMatrix.clone();
}
function look(z,fx,fy,ax,ay){ // crop the lens: zoom z, putting the point (fx,fy) of the full view at (ax,ay)
  const w=W/z,h=H/z;cam.setViewOffset(W,H,fx-ax/z,fy-ay/z,w,h);cam.updateMatrixWorld();tmp.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
}
world.at=(x,y,h=0)=>px(x,y,h);
world.scale=()=>tmp.z||1;

world.init=canvas=>{
  try{R3=new T3.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){return false}
  R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFShadowMap;R3.shadowMap.autoUpdate=false;R3.setClearColor(0x2c3a5c);R3.info.autoReset=true;
  scene=new T3.Scene();scene.fog=new T3.Fog(0x33446a,40,80);cam=new T3.PerspectiveCamera(30,.5,6,110);
  const amb=tmp.amb=new T3.HemisphereLight(0xdde4f2,0x9a9fb4,1.75),moon=tmp.moon=new T3.DirectionalLight(0xf1f0f6,1.45);moon.position.set(-9,11,4);moon.castShadow=true;moon.shadow.mapSize.set(1024,1536);const s=moon.shadow.camera;s.left=-7;s.right=7;s.top=11;s.bottom=-11;s.near=1;s.far=40;moon.shadow.bias=-.002;moon.shadow.normalBias=.03;moon.shadow.radius=3;
  tmp.pl=[[0,3.2,100,1.5,0xffb070,7,9],[20,2.6,250,.7,0xffb469,4.5,6],[370,2.6,250,.7,0xffb469,4.5,6]].map(([x,h,y,dz,c,i,d])=>{const l=new T3.PointLight(c,i,d,1.7);l.user=[x?X(x):0,h,y,dz];l.base=i;scene.add(l);return l});
  tmp.hl=new T3.PointLight(0xffd9a0,0,7,1.6);scene.add(tmp.hl);scene.add(amb,moon,moon.target);for(const l of[amb,moon,tmp.hl,...tmp.pl])l.layers.enable(1);
  initPost();
  // the capybara, with real yuzu that lag behind its head
  tmp.capy=board({glow:.5});tmp.yz=Array.from({length:5},()=>{const s=art('yuzu'),q=new T3.Mesh(quadGeo(),new T3.MeshLambertMaterial({map:s.tex,emissiveMap:s.tex,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.5}));q.castShadow=true;tmp.capy.add(q);q.lag=0;tmp.yS=s;return q});{const s=art('crown'),q=tmp.crown=new T3.Mesh(quadGeo(),new T3.MeshLambertMaterial({map:s.tex,emissiveMap:s.tex,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.5}));q.castShadow=true;tmp.capy.add(q);q.s=s;const d=new Date();tmp.xmas=Q.has('xmas')||d.getMonth()===11&&d.getDate()===25}
  {const mk=k=>{const s=art(k),q=new T3.Mesh(quadGeo(),new T3.MeshLambertMaterial({map:s.tex,emissiveMap:s.tex,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.42}));q.castShadow=true;q.visible=false;tmp.capy.add(q);return q};tmp.gs={f2:mk('goose_f'),b:mk('goose'),f1:mk('goose_f'),f:1,on:true,sd:1,face:-1,hk:0,n:0};tmp.rest=1;tmp.sat=true}
  tmp.haz=paint(16,16,x=>{x.clearRect(0,0,16,16);x.fillStyle='#fff6ee';x.fillRect(0,0,16,16);x.fillStyle='#cf1f24';for(let i=0;i<16;i++)for(let j=0;j<16;j++)if((i+j)%16<8)x.fillRect(i,j,1,1)},1);
  const pg=new T3.BufferGeometry(),N=170,pp=tmp.snowP=Array.from({length:N},()=>[rnd(-7,7),rnd(0,9),rnd(-9,13),rnd(.5,1.2),rnd(9)]);pg.setAttribute('position',new T3.BufferAttribute(new Float32Array(N*3),3));tmp.snow=new T3.Points(pg,new T3.PointsMaterial({color:0xe9f2ff,size:.075,transparent:true,opacity:.85,depthWrite:false}));tmp.snow.frustumCulled=false;scene.add(tmp.snow);
  tmp.prints=new T3.InstancedMesh(new T3.CircleGeometry(.085,6).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:0x4a5f8e,transparent:true,opacity:.55,depthWrite:false}),92);tmp.prints.frustumCulled=false;scene.add(tmp.prints);
  tmp.M=new T3.Matrix4();world.ok=true;world.renderer=R3;world.scene=scene;world.dbg=()=>[tmp.vi,(tmp.va||0).toFixed(2)];return true;
};
world.resize=(w,h,dpr)=>{sizeW=w;sizeH=h;dprMax=Math.min(dpr,2);R3.setPixelRatio(dprMax*quality);R3.setSize(w,h,false);targets();solve();buildStatic();for(const l of tmp.pl)l.position.set(l.user[0],l.user[1],Z(l.user[2])+l.user[3]);tmp.moon.target.position.set(0,0,1)};
world.warm=()=>{ // hand every picture to the GPU before play so the first throw does not hitch
  for(const k in ART)if(!/^(cut_|bath|strip|tag|judge)/.test(k))R3.initTexture(art(k).tex);for(const k of['ball','ice','shard','burst','big'])for(const o of[0,1])R3.initTexture(ballSprite(k,o).tex);R3.initTexture(ballSprite('ball',0,1).tex);
};
world.frame=(dt)=>{
  tmp.dt=dt;  if(run&&tmp.place!==run.place)buildStatic();
  const title=S==='title',fight=run.phase==='fight',frozen=hs>0&&frz&&frz.t===0&&S!=='title'?1:0;
  tmp.frz=(tmp.frz||0)+(frozen-(tmp.frz||0))*(frozen?1:Math.min(1,dt*13));if(tmp.frz<.004)tmp.frz=0;
  const zen=fight&&run.zen>0?Math.min(1,run.zen/.35):0;
  const vivid=tmp.frz>0||zen>0; // the capybara and the snowballs keep their colour while the world loses its own
  // capybara
  const c=tmp.capy,px0=P.x,py0=P.y,walk=P.moving&&(title||S==='play'),swing=P.arm*P.arm,down=!title&&(run.phase==='dead'||S==='over'&&run.killer)?clamp((S==='over'?9:run.pt)-.3,0,.32)/.32:0,fell=down*down*(1+.12*Math.sin(down*Math.PI)),stuck=P.ouch>0||P.shove>0||down>0,bt=beat(),turnTo=P.arm>.35?P.armA:P.face;
  tmp.tb=tmp.tb===undefined?+title:tmp.tb+(title-tmp.tb)*(shakeOn?Math.min(1,dt*5):1);if(Math.abs(title-tmp.tb)<.003)tmp.tb=+title;const tb=tmp.tb,big=1.12+.38*tb,pace=Math.min(1,hyp(P.vx,P.vy)/TUNE.walk);
  // it turns through the views in between, never jumps; turning right round it goes past the camera
  {let d=((turnTo-tmp.va+Math.PI*5)%TAU+TAU)%TAU-Math.PI;if(tmp.va===undefined||P.arm>.35)tmp.va=turnTo,d=0;if(Math.abs(d)>2.6){tmp.td=tmp.td||(Math.cos(tmp.va)>=0?1:-1);d=Math.abs(d)*tmp.td}else tmp.td=0;tmp.va+=clamp(d,-19*dt,19*dt);const e=((tmp.va-(tmp.vi||0)*Math.PI/8+Math.PI*5)%TAU+TAU)%TAU-Math.PI;if(tmp.vi===undefined||Math.abs(e)>Math.PI/16+.05)tmp.vi=(Math.round(tmp.va/(Math.PI/8))%16+16)%16}
  // the stride follows the ground it covers. Step, paw up, other step, paw up; it stands for a moment before it sits down
  const went=P.walk-(tmp.w0||0);tmp.w0=P.walk;if(walk){if(!tmp.on){tmp.on=1;tmp.wp=0}tmp.wp+=Math.max(0,went)*.74/big;tmp.rest=0}else{tmp.on=0;tmp.rest=(tmp.rest||0)+dt}
  {const k=Math.floor(tmp.wp/Math.PI);if(walk&&k>(tmp.wk||0)&&!(run.phase==='dead'))sfx.step(k&1,pace,P.zip<=0&&run.obs.some(o=>o.k==='ice'&&hyp(o.x-P.x,o.y-P.y)<o.r));tmp.wk=k} // heard when a paw lands
  const ph=Math.floor(tmp.wp/(Math.PI/2)+.5)%4,sit=!walk&&tmp.rest>.4,view=tmp.vi,fl=view>4&&view<12?-1:1,vw=fl<0?(24-view)%16:view,s=capyArt(vw,stuck?'hit':P.arm>.3?'bump':walk?WALK[ph]:sit?'a':'p');
  tmp.go=(tmp.go||0)+((walk?pace:0)-(tmp.go||0))*Math.min(1,dt*14);if(sit&&!tmp.sat)tmp.plop=1;tmp.sat=sit;tmp.plop=Math.max(0,(tmp.plop||0)-dt*5);
  const lift=walk?Math.sin(tmp.wp)**2*2.7*tmp.go*big:0,sway=walk?Math.sin(tmp.wp)*.9*tmp.go*Math.abs(Math.sin(tmp.va))*big:0;
  skin(c,s,fl);c.position.set(X(px0+sway)+Math.cos(P.armA)*swing*.42,(lift+Math.sin(Math.PI*Math.min(1,swing*1.15))*7)/U*YS,Z(py0+13)+Math.sin(P.armA)*swing*.5);{const o=P.inv>0&&!stuck&&fight&&hs<=0&&time*7%1<.45?.5:1;if(c.m.opacity!==o)c.m.opacity=o} // see-through for a moment, never gone
  const pop=P.pop*.1+tmp.plop*.045,breath=walk?0:Math.sin(time*2.4)*.009,pack=P.ready>0?-P.ready*.07:0,tilt=swing>.05?-Math.cos(P.armA)*.16*swing:down>0?(P.x<W/2?-1:1)*-1.5*fell:stuck?(bt%2?.05:-.05):0;if(down>0)c.position.y+=s.w*.36*fell/U*YS;pose(c,tilt,(1+pop+pack)*big,(1-pop-pack+breath)*big);
  // the yuzu ride on the head: springs that trail behind the walk and swing back when it stops
  const jump=hyp(px0-(tmp.lx||0),py0-(tmp.ly||0))>60||tmp.hx===undefined,k0=jump?1:Math.min(1,dt*30);tmp.lx=px0;tmp.ly=py0;tmp.hx=lerp(tmp.hx||0,s.hx*fl,k0);tmp.hy=lerp(tmp.hy||s.hy,s.hy,k0);
  tmp.yz.forEach((q,i)=>{q.visible=i<P.hp&&tb<.5;const to=-clamp(P.vx/TUNE.walk,-1.5,1.5)*(i+1)*1.8-Math.cos(P.armA)*swing*(i+1)*2.4+(i%2?.7:-.5)+Math.sin(time*1.7+i*.8)*.3;let left=Math.min(dt,.05);while(left>0){const h=Math.min(left,.01);q.v=(q.v||0)+((to-q.lag)*(175-i*24)-(q.v||0)*(11.5-i))*h;q.lag+=q.v*h;left-=h}
    const x=(tmp.hx+q.lag)*big,y=(tmp.hy-3.5+i*PILE+8.4)*big,C=Math.cos(tilt),N=Math.sin(tilt);q.position.set((x*C-y*N)/U,(x*N+y*C)/U,.012*(i+1));q.scale.set(tmp.yS.w/U*big,tmp.yS.h/U*big,1)});
  {const q=tmp.crown,i=P.hp,k=tb>=.5?'':tmp.xmas?'crown':i>4&&S!=='over'?'hat':'';q.visible=!!k;if(k){if(q.k!==k){q.k=k;q.s=art(k);q.material.map=q.material.emissiveMap=q.s.tex}const lag=i?tmp.yz[Math.min(i,5)-1].lag:0,x=(tmp.hx+lag*1.1)*big,y=(tmp.hy-4+i*PILE+(i?6:4))*big,C=Math.cos(tilt),N=Math.sin(tilt);q.position.set((x*C-y*N)/U,(x*N+y*C)/U,.012*(i+2));q.scale.set(q.s.w/U*big,q.s.h/U*big,1);q.rotation.z=tilt+lag*.02}}
  // the goose, a friend. It sits on the head at home, and in a fight from ten hits in a row until the row breaks. It changes nothing but the view.
  // G.f is the way it has come: it waddles in from the side of the picture on its own two feet (up to WAD), and then one hop. It leaves the same way, after a honk
  {const G=tmp.gs,WAD=.66,on=title||P.combo>=GOOSE&&S!=='over'&&run.phase!=='dead';if(on!==G.on){G.on=on;if(G.f<=0||G.f>=1)G.sd=(on?px0>=W/2:px0<W/2)?-1:1;if(!on&&G.f>.9)G.hk=.45,sfx.honk()}
    const f0=G.f;if(on||G.hk<=.12)G.f=clamp(G.f+(on?dt/1.15:-dt/1.05),0,1);if(on&&G.f===1&&f0<1){G.hk=.4;G.sq=1;G.n++;if(S==='play')sfx.honk(.6)}G.hk=Math.max(0,G.hk-dt);G.sq=Math.max(0,(G.sq||0)-dt*5);
    const vis=G.f>0,away=vis&&G.f<1;G.b.visible=vis;G.f1.visible=G.f2.visible=away;if(vis){
      const n=tb>=.5?0:P.hp,cr=tmp.crown.visible?9:0,lag=n?tmp.yz[Math.min(n,5)-1].lag:0,C=Math.cos(tilt),N=Math.sin(tilt),x1=(tmp.hx+lag*1.1)*big,y1=(tmp.hy-(n?4:2)+n*PILE+cr)*big,k=big*(tb>=.5?1:.92),snow=4.4*k-c.position.y/YS*U,near=G.sd*46;
      let sx=x1*C-y1*N,sy=x1*N+y1*C,r=tilt+lag*.02+(G.hk>0?-G.face*.06:0),step=0;
      if(away){G.face=on?G.sd:-G.sd;
        if(G.f<WAD){const far=(G.sd>0?W+34:-34)-px0;sx=lerp(far,near,G.f/WAD);step=Math.floor(Math.abs(sx-far)/11)%2?1:-1;sy=snow+(step>0?1.6:0);r=.11*step}
        else{const v=(G.f-WAD)/(1-WAD);sx=lerp(near,sx,v);sy=lerp(snow,sy,v)+Math.sin(v*Math.PI)*26;r=G.face*(on?-.2:.16)*Math.sin(v*Math.PI)+tilt*v}
      }else if(Math.abs(Math.cos(tmp.va))>.2)G.face=Math.cos(tmp.va)>0?-1:1; // it looks where the capybara goes
      G.tn=G.tn===undefined||away?G.face:clamp(G.tn+Math.sign(G.face-G.tn)*dt*13,-1,1); // and turns round, not over in one frame
      const s=art(G.hk>0?'goose_h':'goose'),fc=G.tn<0?-1:1,kx=k*(1+G.sq*.12)*Math.max(.3,Math.abs(G.tn)),ky=k*(1-G.sq*.14),c1=Math.cos(r),n1=Math.sin(r),put=(q,s,ox,oy,a,z)=>{const cx=(s.w/2-s.ox)*fc*kx,cy=(s.oy-s.h/2)*ky,CA=Math.cos(a),NA=Math.sin(a);q.position.set((sx+ox*c1-oy*n1+cx*CA-cy*NA)/U,(sy+ox*n1+oy*c1+cx*NA+cy*CA)/U,z);q.rotation.z=a;q.scale.set(s.w/U*fc*kx,s.h/U*ky,1)};
      if(G.b.material.map!==s.tex)G.b.material.map=G.b.material.emissiveMap=s.tex;put(G.b,s,0,0,r,.012*(n+3));
      if(away){const w=art('goose_f'),air=!step;put(G.f1,w,-3*fc*k,(2.6+(step>0?2.4:0))*k,air?fc*.5:0,.012*(n+2.4));put(G.f2,w,4*fc*k,(2.6+(step<0?2.4:0))*k,air?fc*.7:0,.012*(n+2))}}}
  tmp.yb=tmp.yb===undefined?bt:tmp.yb;const tick=tmp.yb!==bt;tmp.yb=bt;
  hero(c,vivid);c.m.emissiveIntensity=tmp.frz>0?1:.5;
  // everyone else
  const chicks=[],tower=[];let neck=null;tmp.legs&&(tmp.legs.visible=false);
  sync('foe',[...foes,...gone.map(q=>q.f)],()=>board(),(o,f)=>{
    const q=gone.find(q=>q.f===f),idle=!q&&f.type!=='croc'&&ART[f.type+'_w4']&&f.mode==='idle'&&f.wind<=0&&!f.str&&!(f.nud>0)&&!(f.gloat>0)&&f.stun<=0&&f.flash<=.3&&!(f.th>0)&&((f.t+(f.max||0))%5.5<1.7||f.off>0&&f.off<1),ps=idle&&foePose(f,false)==='a'?'w4':q&&f.type==='twin'&&q.t>1.5&&run.stage<=FINAL?'o':q&&(f.type==='twin'||f.type==='tree'||f.type==='elfy')?'d':q&&(f.type==='fox'||f.type==='faker'&&q.t<=.35||f.type==='snowman'&&q.t>.42||f.type==='bill'&&q.t<.55)?'a':!q&&f.th>0&&f.stun<=0&&f.flash<=.3&&ART[f.type+'_w3']&&!(f.str&&f.tune[f.str.i]&&f.tune[f.str.i].t-f.str.t<.12)?'w3':!q&&(f.mode==='walk'||f.nud>0)&&f.wind<=0&&f.stun<=0&&f.flash<=.3&&ART[f.type+'_w1']&&foePose(f,false)==='a'?['w1','a','w2','a'][Math.floor(f.walk*1.1)%4]:q&&f.type==='faker'&&q.t>.35?['w1','a','w2','a'][Math.floor(q.t*9)%4]:foePose(f,!!q),ck=f.type==='chick',gi=f.type==='giraffe';o.q.visible=!ck;skin(o,art(poseKey(f.type==='twin'&&run.stage>FINAL?'spec':f.type,f.boss?bossPose(o,f,ps,bt,dt,!!q):ps,ps)),f.type==='tree'&&P.x<f.x-8||!f.boss&&!q&&f.mode==='idle'&&f.wind<=0&&!f.str&&f.stun<=0&&!(f.th>0)&&(f.t*.9+(f.max||0)*1.7+(f.tx||0)*.05)%4<.75?-1:1);let x=f.x,h=0,r=0,roll=1;if(ck)chicks.push([f,q,ps]);
    if(q&&(f.type==='twin'||f.type==='tree'))r=0; // one sits down, the other goes out and stays where it is
    else if(q&&f.type==='elfy'){r=bt%2?.02:-.02;h=bt%4===0?3:0;x+=bt%2?.8:-.8}
    else if(q&&KO[f.type]){ // everybody is beaten in character
      const t=Math.floor(q.t*13)/13,H=o.s.h*1.1,sd=q.vx<0?-1:1,sink=Math.max(0,q.t-q.d+.3)*150;let a=0,mid=0;
      if(f.type==='snowman'){a=Math.PI*Math.min(1,t/.42);mid=1;h=Math.sin(Math.min(1,t/.42)*Math.PI)*26-sink} // lands the right way up at last
      else if(f.type==='thirty'){h=-sink} // down it goes
      else if(f.type==='orb'){a=-sd*t*8;mid=1;x+=sd*t*175;h=Math.abs(Math.sin(t*9))*9*(1-t/2)} // rolls away
      else if(f.type==='curver'){a=-sd*Math.min(1,t/.16)*1.5;x+=sd*t*t*260;h=Math.min(1,t/.16)*15} // leaves on its belly
      else if(f.type==='duck'){const k=Math.min(1,t/.24);a=-sd*k*k*1.52;h=17*k-sink} // face down, finally off duty
      else if(f.type==='kid'){const u=Math.max(0,t-.22);x+=sd*u*190;h=Math.abs(Math.sin(u*Math.PI/.3))*30;a=-sd*Math.cos(u*Math.PI/.3)*.12*(u>0)} // three hops and it is back on leave
      else if(f.type==='uncle'){const k=clamp((t-.35)/.4,0,1)*.62+clamp((t-1.35)/.25,0,1)*.5;h=-H*k;x+=k>0&&k<.6?bt%2*2-1:0} // digs itself in, listens, and goes all the way down
      else if(f.type==='croc'){const u=Math.max(0,t-.2);roll=Math.cos(u*13);roll=(roll<0?-1:1)*Math.max(.3,Math.abs(roll));h=H*.5*(1-roll);x+=sd*u*u*150} // a death roll, with nobody
      else if(f.type==='bill'){const k=clamp((t-.55)/.3,0,1);a=-sd*k*k*1.5+(t<.55?Math.sin(t*40)*.015:0);h=13*k-sink} // thinks about it, then goes over like a plank
      else if(f.type==='fox')x+=sd*Math.max(0,t-.3)*150; // slides off without a change of face
      else{const w=Math.floor(t*9);x+=sd*Math.max(0,t-.35)*135;h=t>.35&&w%2?4:0;a=t>.35?(w%4<2?.05:-.05):0} // walks off, nothing happened
      r=a;if(mid){x+=Math.sin(a)*H*.5;h+=H*.5*(1-Math.cos(a))}}
    else if(q&&gi){h=q.t*q.t*420}
    else if(f.gloat>0&&f.stun<=0&&!gi){const k=Math.abs(Math.sin((f.gloat+(f.x%7)*.05)*(f.boss?8:11)));h=k*(f.boss?7:11);r=(Math.floor(f.gloat*3.5)%2?.09:-.09)*(1-k*.5)}
    else if(q){x+=q.vx*q.t;const k=Math.max(0,q.t-.18);h=k*k*820;r=Math.sin(q.t*9)*.14+q.vx*.004*q.t}
    else if(gi){const w=f.str||f.sq>.02?f.sq:0,lean=(P.x-x)*.0009;h=34+f.up*430+(f.stun>0?bt%2*5:0)-w*20+Math.abs(Math.sin(f.t*2.6))*5;r=(f.tx-x)*.0014+Math.sin(f.t*1.9)*.055+(f.stun>0?bt%2?.06:-.06:lean*(1+w*2.2))}
    else if(f.type==='tree'){ // it has no legs: it hops on its tub, bends back before it throws, and otherwise stands perfectly still
      const far=Math.abs(f.tx-f.x)>4,hop=f.mode==='charge'?Math.abs(Math.sin(f.y*.026)):f.mode==='back'?Math.abs(Math.sin(f.t*9)):f.mode==='idle'&&far&&f.stun<=0?Math.abs(Math.sin(f.t*8)):0;h=hop*(f.mode==='charge'?34:9);
      const g=f.wu?.13:f.sw>.05?.1*f.sw+(f.sw>.5?Math.sin(time*46)*.02:0):f.sq>.05?-.12*f.sq:hop?Math.sin(f.t*8)*.05:f.stun>0?Math.sin(f.t*30)*.05:0;o.g=(o.g||0)+(g-(o.g||0))*Math.min(1,dt*16);r=o.g;f.bend=hop?-.12*(1-hop):0}
    else if(f.boss&&(f.mode==='charge'||f.mode==='back')){h=bt%2*4;r=bt%2?.06:-.06}
    else if((f.mode==='walk'||f.nud>0)&&f.wind<=0&&f.stun<=0||f.boss&&f.mode==='idle'&&Math.abs(f.tx-f.x)>4){const w=f.boss?bt>>1:Math.floor(f.walk*1.1);h=f.type==='snowman'?Math.abs(Math.sin(f.walk*2.2))*11:w%2?f.boss?3.4:4.5:0;r=f.boss?w%4<2?.05:-.05:f.type==='snowman'?0:w%2?0:w%4?.085:-.085}
    else if(f.wind>0){const k=1-f.wind/f.windD;r=f.freeze?-.1:-.1*Math.round(k*3)/3+(k>.7&&bt%2?.03:0)}
    else r=((bt>>1)+Math.round(f.t))%3*.012-.012; // hands left tiny differences between photographs
    if(!q&&f.kn>0&&!f.boss){const k=Math.floor(f.kn/.3*4)/4;h+=Math.sin(Math.PI*k)*15;r+=(f.x<P.x?1:-1)*.22*k} // knocked off its feet for a moment
    if(f.boss&&f.mode==='enter')h=Math.max(0,f.home-f.y)*1.2;if(f.type==='tree'&&f.mode==='enter')h=Math.abs(Math.sin(clamp((run.pt-.7)/1.15,0,1)*Math.PI*4))*16;const y=f.boss&&f.mode==='enter'&&f.type!=='tree'?f.home:f.y;
    o.position.set(X(x)+(f.stun>0&&!(f.ice>0)?(bt%2?.05:-.05):0),h/U*YS,Z(y)+.02);const sq=f.sq*.08-(f.type==='tree'&&!q?f.bend||0:0),gk=gi?1.28:1;o.sy=(1-sq)*gk;if(gi){o.rotation.z=r;o.scale.set((1+sq)*gk,o.sy,1)}else{const B=f.type==='tree'?1.3:f.boss?1:run.ar.tiny?.58:1.18;if(run.ar.flip&&!f.boss&&!q){const H=o.s.h*B;o.position.x=X(x-Math.sin(r)*H*.5);o.position.y+=H/U*YS*(1+Math.cos(r))/2;r+=Math.PI}pose(o,r,(1+sq)*B,o.sy*B*roll)}
    if(gi)neck=[o,f];if(f.type==='twin'&&!q)tower.push([o,f]);
    const ice=f.ice>0;o.m.userData.ice.value=ice?1:0;o.m.emissiveIntensity=(ice?.7:o.glow)+f.flash*.4});
  sync('belly',title?[]:foes.filter(f=>f.type==='kid'&&f.stun<=0&&(f.wind>0||f.str)),()=>{const q=new T3.Sprite(new T3.SpriteMaterial({map:tmp.halo,color:0xffb52e,blending:T3.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));q.renderOrder=4;scene.add(q);return q},(o,f)=>{const k=f.wind>0?1-f.wind/f.windD:.8;o.position.set(X(f.x),25/U*YS,Z(f.y)+.06);o.scale.setScalar(.62+.2*k);o.material.opacity=(bt%2?.7:.95)*(.2+.55*k)});
  // a small dark spot where the feet touch the snow, so nobody floats
  sync('fsh',title?[]:[...foes,...gone.map(q=>q.f).filter(f=>f.boss)].filter(f=>f.type!=='giraffe'&&f.type!=='chick'),()=>{const q=new T3.Mesh(tmp.cg||(tmp.cg=new T3.CircleGeometry(.5,12).rotateX(-Math.PI/2)),new T3.MeshBasicMaterial({map:blobT(),color:0x18223f,transparent:true,opacity:.72,depthWrite:false}));q.renderOrder=-.8;scene.add(q);return q},(o,f)=>{const g=pools.foe.live.get(f);if(!g)return;const w=f.boss?1.5:.92;o.position.set(g.position.x,.014,g.position.z);o.scale.set(w,1,w*.5)});
  // steam from the bath behind the inn, smoke from the chimneys
  {const P0=place().puff,N=P0.length*5;sync('puff',Array.from({length:N},(_,i)=>puffN[i]),()=>{const q=new T3.Sprite(new T3.SpriteMaterial({map:blobT(),fog:false,color:0xeef2fa,depthWrite:false,transparent:true}));q.renderOrder=.5;scene.add(q);return q},(o,i)=>{i=i.i;const[x,h]=P0[i%P0.length],k=((time*.16+i*.2)%1),t=Math.floor(k*30)/30;o.position.set((x+Math.sin(t*5+i)*5+t*16)/U,(h+t*62)/U*YS,Z(100)+.08);o.scale.setScalar(.5+t*1.5);o.material.opacity=.6*Math.sin(Math.PI*Math.min(1,t*1.02))})}
  // friends of the last boss. They are only here to watch
  sync('pal',title||!boss||!run.pals?[]:Array.from({length:run.pals},(_,i)=>palN[i]),()=>board({glow:.4}),(o,p)=>{skin(o,art('twin_'+((bt+p.i*7)%29<2?'c':'d')),p.i%2?-1:1);o.position.set(X(p.x),(boss.stun>0||run.phase==='clear'?bt%2*4:0)/U*YS,Z(p.y));pose(o,0,.62,.62)});
  // whoever got you wears your last yuzu
  sync('loot',!title&&run.thief&&(run.phase==='dead'&&run.pt>.45||S==='over')&&pools.foe.live.get(run.thief)?[run.thief]:[],()=>board({glow:.45}),(o,f)=>{const g=pools.foe.live.get(f),s=g.s,r=g.q.rotation.z,x=s.hx*g.q.scale.x/s.w,y=(s.hy-3)*g.q.scale.y/s.h,C=Math.cos(r),N=Math.sin(r);skin(o,art('yuzu'));o.position.set(g.position.x+x*C-y*N,g.position.y+(x*N+y*C)*YS,g.position.z+.05);o.scale.set(1.3,1.3,1)});
  sync('bite',title?[]:foes.filter(f=>f.chew>0),()=>board({glow:.45}),(o,f)=>{skin(o,art('roofbit'));const k=Math.ceil(f.chew*1.9)/5,g=pools.foe.live.get(f);o.position.set(g.position.x+.05,g.position.y-(8-bt%2*3)/U*YS,g.position.z+.06);o.scale.set(1.15*k,1.15*k,1)});
  bossBits(chicks,tower,neck,bt,tick);
  // snowballs hang at chest height with their own contact shadow, so the map position is never in doubt
  sync('ball',title?[]:bullets,()=>{const o=board({lit:false});o.sh=new T3.Mesh(tmp.cg||(tmp.cg=new T3.CircleGeometry(.5,12).rotateX(-Math.PI/2)),new T3.MeshBasicMaterial({color:0x1b2850,transparent:true,opacity:.6,depthWrite:false}));o.sh.renderOrder=1;scene.add(o.sh);o.q.renderOrder=3;o.q.rotation.order='ZYX';return o},(o,b)=>{
    skin(o,b.pup?art(b.pup+'_c'):ballSprite(b.k,b.own,b.red));o.q.scale.set(o.s.w/U,o.s.h/U,1);o.q.position.set(0,0,0);const h=ballH(b);o.position.set(X(b.x),h/U*YS,Z(b.y));o.q.rotation.z=b.pup?b.ice?Math.sin(Math.floor(b.t*12))*.12:-Math.sign(b.vx||1)*Math.floor(b.t*14)*.7:b.k==='ice'?-Math.atan2(b.vy,b.vx):b.k==='burst'||b.red&&!b.own?Math.sin(b.t*9)*.2:-Math.round(b.rot*2)/2;
    let z=1;if(b.delay>0)z=.35+.65*Math.max(0,1-b.delay/.95);if(b.fuse&&!b.own){const f=b.t/b.fuse;z=1+f*.14+(f>.6?Math.sin(b.t*45)*.08:0)}if(b.grow&&b.own)z*=1+.14*b.grow;if(tmp.frz>0&&b.hero===1)z*=1+.45*tmp.frz;o.scale.set(z,z*YS,z);const l=b.pup?1:b.own?b.perf?1.6:1.12:1.04;b.ice?o.m.color.setRGB(.5,.85,1.15):o.m.color.setRGB(l,l,l);
    {const d=!(b.lob&&!b.own&&b.T-b.t<.45);if(o.m.depthTest!==d)o.m.depthTest=d} // never lost behind the yuzu when it matters
    o.m.opacity=b.own&&!b.perf&&!b.pup&&b.t>.08?.66:1;o.sh.visible=true;o.sh.position.set(X(b.x),.02,Z(b.y));const r=b.r*2/U*z;o.sh.scale.set(r,1,r*.8);hero(o,vivid)});
  if(pools.ball)for(const o of pools.ball.free)o.sh.visible=false;
  // where a lobbed one will land: a fixed mark, and a ring that closes on it at the moment to tap
  const lobs=title?[]:bullets.filter(b=>b.lob&&!b.own&&!b.dead),first=lobs.reduce((m,b)=>!m||b.T-b.t<m.T-m.t?b:m,null);
  sync('mark',lobs,()=>{const o=new T3.Group(),pl=(k,s)=>{const q=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({map:markT(k),transparent:true,depthWrite:false}));q.scale.setScalar(s);const G=new T3.Group();G.add(q);G.material=q.material;return G};o.d=pl('fill',2.06);o.w=pl('wool',2.34);o.w.material.color.setRGB(1.25,1.3,1.4);o.w.position.y=-.004;o.add(o.w);o.a=pl('wool',2.2);o.b=pl('dust',2.2);
    o.x=[-1,1].map(s=>{const q=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false}));q.rotation.y=s*Math.PI/4;q.scale.set(.95,1,.17);q.position.y=.012;o.add(q);return q});o.add(o.d,o.a,o.b);onSnow(o);scene.add(o);return o},(o,b)=>{
    const u=clamp(b.t/b.T,0,1),near=off(b)<=reach(),go=P.cd<=0&&!b.red&&canHit(b),gold=go&&prime(b),nth=lobs.filter(o=>o.T-o.t<b.T-b.t).length,r=(b.red?SPLASH:reach()-9)/U,q=Math.max(0,b.T-b.t),s=1+Math.min(1.5,q*1.25);o.position.set(X(b.lx),.035,Z(b.ly));o.scale.set(r,1,r*K);
    const c=b.red?[2.1,.16,.12]:gold?[2.3,1.2,.1]:go?[.1,1.15,1.7]:near?[.08,.2,.95]:[.05,.1,.42];for(const m of[o.a,o.b,o.d])m.material.color.setRGB(...c);const wait=b.red&&lobs.some(o=>o!==b&&!o.red&&o.T-o.t<q&&hyp(o.lx-b.lx,o.ly-b.ly)<60),lead=b===first||q<.38,a=clamp(u*5,0,1)*(wait?.55:lead?1:nth<2?.4:.26); // the next one to land is the one that shines
    {const z=b.red?-.5:-1;if(o.z!==z){o.z=z;o.traverse(q=>{q.renderOrder=z})}}o.a.material.opacity=a;o.w.material.opacity=b.red?0:a*.95;o.b.material.opacity=lead&&!wait?a*.9:0;o.d.material.opacity=wait?0:a*(b.red?.42:gold?.6:go?.4:lead?.2:0);o.b.scale.set(s,1,s);for(const m of o.x){m.visible=!!b.red;m.material.opacity=wait?a*.8:a}});
  // a yuzu that fell in the snow: the same fruit as on its head, a little bigger, in a warm pool of light
  sync('yz',title||!run.yz?[]:[run.yz],()=>{const o=board({glow:.3});o.d=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({map:tmp.halo,color:0xffb040,transparent:true,depthWrite:false}));scene.add(o.d);return o},(o,q)=>{
    skin(o,art('yuzu'));const h=q.t<.5?(1-(q.t/.5)**2)*170:Math.abs(Math.sin(Math.floor(q.t*12)/12*3.4))*5;o.position.set(X(q.x),h/U*YS,Z(q.y)+.02);const z=1.7;o.scale.set(z,z,1);o.visible=q.t<YZ-2||Math.floor(q.t*8)%2===0;o.d.visible=true;o.d.position.set(X(q.x),.03,Z(q.y));o.d.scale.set(78/U,1,78/U*K);o.d.material.opacity=.5*Math.min(1,q.t*2);hero(o,vivid)});
  if(pools.yz)for(const o of pools.yz.free)o.d.visible=false;
  sync('spud',title?[]:run.spuds,()=>{const o=board({glow:.3});o.d=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({map:tmp.halo,color:0xff7a3a,transparent:true,depthWrite:false}));scene.add(o.d);return o},(o,q)=>{
    skin(o,art('ic_spud'));o.position.set(X(q.x),(q.t<.4?(1-(q.t/.4)**2)*120:0)/U*YS,Z(q.y)+.02);o.scale.set(1.35,1.35,1);o.visible=q.t<SPUD-2||Math.floor(q.t*8)%2===0;o.d.visible=true;o.d.position.set(X(q.x),.03,Z(q.y));o.d.scale.set(74/U,1,74/U*K);o.d.material.opacity=.5*Math.min(1,q.t*2);hero(o,vivid)});
  if(pools.spud)for(const o of pools.spud.free)o.d.visible=false;
  const zn=run.zone,key=[YARD.id,K.toFixed(3),Math.round(YARD.x),Math.round(YARD.y),Math.round(YARD.a),zn.to?zn.to.x:0].join();if(tmp.yardKey!==key&&!((zn.shut||zn.open)&&tmp.yardB===bt)){tmp.yardKey=key;tmp.yardB=bt;buildYard()} // it moves one photograph at a time
  if(zn.to){const w=zn.shut?1:1-zn.warn/WARN,p=.5+.5*Math.sin(time*(6+w*10));tmp.yardG.tint.material.opacity=.16+.3*w+.14*p;tmp.yardG.line.material.opacity=.75+.25*p}
  const dome=(o,x,y,r,h)=>{o.position.set(X(x),-.04,Z(y));o.scale.set(r/U*1.25,h,r/U*1.25*K)};
  for(const[n,k]of[['stone','stone'],['pile','pile'],['heap','heap'],['ice','ice']])sync(n,title?[]:run.obs.filter(o=>o.k===k),()=>{if(n==='stone')return board({glow:.4});
    if(n==='ice'){const m=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({map:tmp.iceT||(tmp.iceT=paint(256,256,x=>{const q=x.createRadialGradient(128,128,60,128,128,124);q.addColorStop(0,'rgba(112,140,178,.62)');q.addColorStop(.78,'rgba(140,166,202,.66)');q.addColorStop(1,'rgba(156,182,214,.7)');const puddle=()=>{x.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,R=106*(1+.1*Math.sin(a*2+.6)+.07*Math.sin(a*3+2)+.045*Math.sin(a*7));x.lineTo(128+Math.cos(a)*R,128+Math.sin(a)*R)}x.closePath()};puddle();x.save();x.clip();x.fillStyle=q;x.fillRect(0,0,256,256);{let a=11;const r=()=>(a=a*16807%2147483647)/2147483647;for(let i=0;i<900;i++){const t=r()*TAU,l=128*Math.sqrt(.55+r()*.42);x.fillStyle=`rgba(248,252,255,${r()*.5*(l/128)**3})`;x.beginPath();x.arc(128+Math.cos(t)*l,128+Math.sin(t)*l,.8+r()*2.6,0,TAU);x.fill()}for(let i=0;i<9;i++){let u=60+r()*136,v=60+r()*136,t=r()*TAU;x.strokeStyle=`rgba(236,246,255,${.25+r()*.4})`;x.lineWidth=.8+r();x.beginPath();x.moveTo(u,v);for(let j=0;j<5;j++){t+=(r()-.5)*1.1;u+=Math.cos(t)*13;v+=Math.sin(t)*13;x.lineTo(u,v)}x.stroke()}}x.strokeStyle='rgba(255,255,255,.34)';x.lineCap='round';for(const[a,b,c,d,w]of[[70,120,130,62,7],[98,132,146,86,4],[130,180,186,126,7],[160,186,196,150,4]]){x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}x.restore();puddle();x.lineWidth=6;x.strokeStyle='rgba(236,244,252,.75)';x.stroke()})),transparent:true,depthWrite:false}));m.renderOrder=-2;scene.add(m);return m}
    const lump=(a,t)=>1+t*(.1*Math.sin(a*3+1)+.05*Math.sin(a*5+2)),m=new T3.Mesh(tmp.lump||(tmp.lump=strip(44,10,(a,t)=>{const q=lump(a,t)*t;return[Math.cos(a)*q,Math.max(0,1-t**1.7)**.8*(1+.14*t*Math.sin(a*3+4*t+.6)+.07*t*Math.sin(a*5+9*t)),Math.sin(a)*q,.3+Math.cos(a)*q*.16,.3+Math.sin(a)*q*.13]})),new T3.MeshLambertMaterial({map:art('snow').tex,side:2}));m.castShadow=m.receiveShadow=true;scene.add(m);return m},(o,b)=>{
    if(n==='stone'){skin(o,art(place().p.rock));o.position.set(X(b.x),-.03,Z(b.y+b.r*.45));o.scale.set(1.25,1.25,1)}else if(n==='ice'){o.position.set(X(b.x),.02,Z(b.y));o.scale.set(b.r*2.1/U,1,b.r*2.1/U*K)}else dome(o,b.x,b.y,b.r,n==='heap'?.85:.62)});
  {const n=!title&&run.ar.night?1:0;tmp.nt=(tmp.nt||0)+(n-(tmp.nt||0))*Math.min(1,dt*3);tmp.amb.intensity=1.75*(1-.42*tmp.nt);tmp.moon.intensity=1.45*(1-.36*tmp.nt);tmp.inn.emissiveIntensity=.62*(tmp.bg||1)*(1-.93*tmp.nt);for(const m of tmp.win)m.opacity=.32*(1-tmp.nt)} // a power cut: only the candle lamps stay lit
  // rolling snowballs are true spheres
  sync('roll',title?[]:hazards,()=>{const o=new T3.Mesh(new T3.SphereGeometry(.88,28,18),new T3.MeshLambertMaterial({map:art('snow').tex,emissiveMap:art('snow').tex,emissive:0xffffff,emissiveIntensity:.42,transparent:true}));o.castShadow=true;scene.add(o);return o},(o,h)=>{o.position.set(X(h.x),.86,Z(h.y));o.rotation.x=h.y*.035});
  // telegraphs lie on the snow
  tmp.haz.offset.y=time*1.4;
  sync('lane',title?[]:teles.filter(t=>t.k==='lane'),()=>{const o=new T3.Group(),t=tmp.haz,e=()=>new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));o.f=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({color:0xff5a4a,transparent:true,depthWrite:false}));o.a=e();o.b=e();t.repeat.set(1,26);o.add(o.f,o.a,o.b);onSnow(o);scene.add(o);return o},(o,t)=>{const f=clamp(t.t/t.d,0,1),z0=Z(MID+22),z1=Z(FIELD_BOTTOM+70),L=z1-z0,w=t.w/U;o.position.set(X(t.x),.03,(z0+z1)/2);o.f.scale.set(w,1,L);o.f.material.opacity=.14+.26*f;for(const[q,s]of[[o.a,-1],[o.b,1]]){q.scale.set(.2,1,L);q.position.set(s*w/2,.005,0)}});
  sync('aim',title?[]:teles.filter(t=>t.k==='aim'),()=>{const o=new T3.Mesh(flatGeo(),new T3.MeshBasicMaterial({transparent:true,depthWrite:false}));onSnow(o);scene.add(o);return o},(o,t)=>{const lk=t.t>t.lock,x0=X(t.x),z0=Z(t.y),x1=X(t.x+Math.cos(t.a)*620),z1=Z(t.y+Math.sin(t.a)*620),L=hyp(x1-x0,z1-z0);o.position.set((x0+x1)/2,.26,(z0+z1)/2);o.rotation.y=-Math.atan2(z1-z0,x1-x0);o.scale.set(L,1,lk?.15:.08);o.material.color.setRGB(lk?1.5:.95,lk?.42:.3,lk?.05:.06);o.material.opacity=lk?1:.62+.25*Math.sin(time*18)});
  sync('ring',title?[]:rings.filter(r=>!r.stamp&&!r.arm),()=>{const o=new T3.Mesh(tmp.rg||(tmp.rg=new T3.RingGeometry(.9,1,48).rotateX(-Math.PI/2)),new T3.MeshBasicMaterial({transparent:true,depthWrite:false}));scene.add(o);return o},(o,r)=>{const f=r.t/r.d,s=r.r/U*(.55+.45*(1-(1-f)**3));o.position.set(X(r.x),.05,Z(r.y));o.scale.set(s,1,s*K);r.hurt?o.material.color.setRGB(1.3,1.4,1.6):o.material.color.setRGB(2,.5,.45);o.material.opacity=1-f});
  const gl=tmp.hl;gl.position.set(X(px0),1.7,Z(py0)+1.7);gl.color.set(tmp.frz>0?0xfff0d8:zen?0x9feaff:0xffd49a);gl.intensity=tmp.frz>0?5:zen?4:P.cd<=0?2.2:.5;
  for(const[i,l]of tmp.pl.entries())l.intensity=l.base*(i?1+1.1*(tmp.nt||0):1-.95*(tmp.nt||0))*(.94+.06*Math.sin(time*(7+i*2.3)+i)+.03*Math.sin(time*23+i));
  // footprints and snowfall (which stops when time stops)
  const M=tmp.M;let n=0;for(const q of prints)if(q.t<4&&n<92){const s=1-q.t/4*.8;M.makeScale(s,1,s*1.1);M.setPosition(X(q.x),.012,Z(q.y-22));tmp.prints.setMatrixAt(n++,M)}tmp.prints.count=n;tmp.prints.instanceMatrix.needsUpdate=true;
  const a=tmp.snow.geometry.attributes.position;tmp.snowP.forEach((s,i)=>{let y=(s[1]-wtime*s[3])%9;if(y<0)y+=9;a.setXYZ(i,s[0]+Math.sin(wtime*.6+s[4])*.4,y,s[2])});a.needsUpdate=true;

  // camera: title close-up, punch-in on a perfect parry, shake
  const b=px(px0,py0,30,tmp.base),k=shakeOn?trauma*trauma*.9:0;let z=1,ax=W/2,ay=H/2,fx=W/2,fy=H/2;
  if(tb>0){const c=px(YARD.x,YARD.y,20,tmp.base);z=lerp(1,world.tz||1.2,tb);fx=c[0];fy=c[1];ax=lerp(c[0],W/2,tb);ay=lerp(c[1],world.ty||H*.5,tb)}else if(shakeOn&&tmp.frz+zen>0){const e=Math.max(tmp.frz,zen*.35);z=1+.13*e;fx=b[0];fy=ay=b[1];ax=lerp(fx,clamp(fx,92,W-92),e)}
  tmp.z=z;look(z,fx+Math.sin(shT*1.7)*9*k,fy+Math.sin(shT*2.3)*7*k,ax,ay);

  // render, blur pyramid, composite
  const t0=performance.now();R3.shadowMap.needsUpdate=true;R3.autoClear=true;cam.layers.set(0);R3.setRenderTarget(rt.full);R3.render(scene,cam);
  const dn=(s,q,cut=0)=>{tmp.down.uniforms.cut.value=cut;pass(tmp.down,s,q,.5/s.width*2,.5/s.height*2)},bl=(s,q)=>{pass(tmp.blur,s,q,1/s.width,0);pass(tmp.blur,q,s,0,1/s.height)};
  dn(rt.full,rt.d2);dn(rt.d2,rt.d4);dn(rt.d4,rt.g8,1.02);bl(rt.g8,rt.h8);bl(rt.d4,rt.b4);dn(rt.d4,rt.d8);bl(rt.d8,rt.b8);bl(rt.d8,rt.b8);
  const w=comp.uniforms,uy=y=>1-y/H,hb=px(px0,py0,24);w.ts.value=rt.full.texture;w.ta.value=rt.d4.texture;w.tb.value=rt.d8.texture;w.tg.value=rt.g8.texture;
  w.band.value.set(uy(px(195,100,60)[1]),uy(px(195,20,300)[1]),uy(px(195,FIELD_BOTTOM+22,0)[1]),uy(px(195,FIELD_BOTTOM+110,0)[1]));
  w.hero.value.set(hb[0]/W,1-hb[1]/H);w.asp.value=W/H;w.frz.value=tmp.frz;w.zen.value=zen;w.seed.value=frozen?Math.floor(time*24):3;
  pass(comp,null,null);
  if(vivid){R3.autoClear=false;R3.clearDepth();cam.layers.set(1);R3.render(scene,cam);cam.layers.set(0);R3.autoClear=true}
  // if a phone cannot keep up, trade resolution for frame rate
  if(!Q.has('debug')&&S==='play'&&dt>0){avg+=(Math.min(dt,.1)*1000-avg)*.03;if(avg>21&&++slowN>90&&quality>.5){quality=Math.max(.5,quality*.82);slowN=0;avg=16;R3.setPixelRatio(dprMax*quality);R3.setSize(sizeW,sizeH,false);targets()}}
};
/* What a boss is made of besides one picture: thirty chicks, a tower of yuzu, a neck that never ends and the legs that belong to it */
const CHICKS=30;let fallen=[];
const blobT=()=>tmp.blob||(tmp.blob=paint(64,64,x=>{const q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}));
const puffN=Array.from({length:15},(_,i)=>({i}));
const palN=[[52,214],[338,208],[112,190],[284,188]].map(([x,y],i)=>({x,y,i}));
function bossBits(chicks,tower,neck,bt,tick){
  if(!tmp.ck){tmp.ck=['chick_a','chick_b','chick_c','oddchick'].map(k=>{const s=art(k),m=new T3.InstancedMesh(quadGeo(),frosty(new T3.MeshLambertMaterial({map:s.tex,emissiveMap:s.tex,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.5})),64);m.material.shadowSide=2;m.castShadow=true;m.frustumCulled=false;m.s=s;m.n=0;scene.add(m);return m});
    tmp.tw=Array.from({length:6},()=>{const o=board({glow:.5});skin(o,art('yuzu'));return o});
    const a=art('giraffe_a'),h=Math.round(a.img.height*.22),y0=Math.round(a.img.height*.04),c=cvs(a.img.width,h);c.getContext('2d').drawImage(a.img,0,-y0);const t=smooth(c,1002),nh=a.h*h/a.img.height,L=560;t.wrapS=1001;t.repeat.set(1,L/nh);t.offset.set(0,1); // mirrored upwards, so it meets the picture without a seam
    tmp.neck=new T3.Mesh(quadGeo(),frosty(new T3.MeshLambertMaterial({map:t,emissiveMap:t,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.5})));tmp.neck.scale.set(a.w/U,L/U*YS,1);tmp.neck.position.set((a.w/2-a.ox)/U,(a.oy-a.h*.04+L/2)/U*YS,.004);
    tmp.legs=new T3.Group();const l=art('giraffe_l');for(const[x,y,f]of[[64,122,1],[108,104,-1],[282,104,1],[326,122,-1]]){const o=board({glow:.25});scene.remove(o);skin(o,l,f);o.position.set(X(x),0,Z(y));o.scale.set(1.5,1.9,1);tmp.legs.add(o)}scene.add(tmp.legs)}
  tmp.neck.visible=!!neck;if(neck){const[o,f]=neck;if(tmp.neck.parent!==o)o.add(tmp.neck);tmp.neck.material.userData.ice.value=f.ice>0?1:0}
  tmp.legs.visible=!!neck;if(neck){const q=gone.find(q=>q.f===neck[1]);tmp.legs.children.forEach((o,i)=>{const u=q?Math.max(0,q.t-.55-[0,2,3,1][i]*.3):0;o.position.y=Math.floor(u*12)/12*Math.min(1,u*3)*9;o.rotation.z=u>0?(i%2?.05:-.05)*(1-Math.min(1,u)):0})} // the legs leave one at a time
  // the last of the thirty chicks has nowhere else to be. It follows you from then on and changes nothing
  {const on=run&&S!=='title'&&run.stage>15&&!(boss&&boss.type==='chick');if(on){const q=tmp.tail||(tmp.tail={x:P.x-50,y:P.y+20,n:0,d:1});if(hyp(q.x-P.x,q.y-P.y)>170){q.x=P.x-60;q.y=P.y+16}const dx=P.x-q.x,dy=P.y+4-q.y,d=hyp(dx,dy);q.go=d>(q.go?40:58);if(q.go){const v=Math.min(d-34,190*(tmp.dt||0));q.x+=dx/d*v;q.y+=dy/d*v;if(Math.abs(dx)>6)q.d=dx<0?-1:1}}
  sync('tail',on?[tmp.tail]:[],()=>board({glow:.4}),(o,q)=>{skin(o,art('chick_a'),q.d);const h=q.go?Math.abs(Math.sin(bt*1.3))*7:0;o.position.set(X(q.x),h/U*YS,Z(q.y));pose(o,q.go?(bt%2?.12:-.12):0,.72,(q.go?1:1-.05*(bt%9<2))*.72)})}
  sync('peek',run&&run.peek&&S!=='title'?[run.peek]:[],()=>{const o=board({glow:.42});o.n=tmp.neck.clone();o.n.material=tmp.neck.material.clone();o.n.visible=true;o.add(o.n);return o},(o,k)=>{skin(o,art('giraffe_'+(k.wu>.2?'e':k.wu>0?'b':k.th>0?'f':bt%22<9?'g':'a')),k.x<195?-1:1);o.position.set(X(k.x),(36+k.up*k.up*(3-2*k.up)*460-(k.th>0?14:0)+(bt>>1)%2*2)/U*YS,Z(homeY())-.12);o.rotation.z=Math.sin(Math.floor(k.t*FPS)/FPS*1.7)*.05;o.scale.set(1.05,1.05*(1-(k.wu>0?.05:0)),1)});
  for(const m of tmp.ck)m.n=0;const M=tmp.M,put=(k,x,h,y,r=0,z=1)=>{const m=tmp.ck[k],s=m.s,c=Math.cos(r)*z,n=Math.sin(r)*z,w=s.w/U,q=s.h/U;if(m.n>=64)return;M.set(w*c,-q*n,0,X(x)-(s.oy-s.h/2)/U*n,w*n*YS,q*c*YS,0,(h+(s.oy-s.h/2)*c)/U*YS,0,0,1,Z(y)+m.n*.0004,0,0,0,1);m.setMatrixAt(m.n++,M)};
  for(const[f,q,pose]of chicks){
    const n=q?1:Math.max(1,Math.ceil(CHICKS*f.hp/f.max)),C=f.ch||(f.ch=Array.from({length:CHICKS},()=>({x:0,y:-60}))),go=f.mode==='charge',mv=go||f.mode==='back'||Math.abs(f.tx-f.x)>4,per=go?3:7;
    for(let i=n;i<(f.cn||n);i++)fallen.push({x:f.x+C[i].x,y:f.y+C[i].y,vx:rnd(-90,90),vh:rnd(150,300),t:0,s:rnd(-1,1)});f.cn=n;
    const odd=n>3?n-(n%per>2?Math.ceil(n%per/2):4):0;for(let i=0;i<n;i++){const j=i===0?odd:i===odd?0:i,row=j/per|0,m=Math.min(per,n-row*per),c=C[i];let u=(j%per-(m-1)/2)*(go?24:23)+(row%2?6:-6),v=(row-(n/per)/2)*14+8;if(q)u=v=0;else if(f.form==='line'){u=n>1?(i/(n-1)-.5)*340:0;v=i%2*12}
      if(tick){c.x+=(u-c.x)*.45;c.y+=(v-c.y)*.45}const up=!q&&f.sq>.15&&i===((f.beat|0)*11)%n,hop=mv?[0,6,2][(bt+i*5)%3]:up?9:!q&&(bt+i*7)%23===0?4:0,hit=!q&&(f.stun>0||f.flash>.3);
      put(i===0?3:hit?2:pose==='b'&&f.sq<=.15||up?1:0,f.x+c.x,hop,f.y+c.y,mv?(bt+i)%2*.12-.06:[0,.05,-.04,.02][i%4],i===0?1:[1,.88,1.1,.95,1.04][i%5])}
    for(const m of tmp.ck)m.material.userData.ice.value=f.ice>0?1:0}
  if(!chicks.length)fallen=[];const dt=tmp.dt||0;fallen=fallen.filter(q=>(q.t+=dt)<1.1);for(const q of fallen){const h=Math.max(0,q.vh*q.t-420*q.t*q.t);put(2,q.x+q.vx*Math.min(q.t,q.vh/420),h,q.y,h>0?q.s*Math.floor(q.t*FPS)*.5:0)}
  for(const m of tmp.ck){m.count=m.n;m.visible=m.n>0;m.instanceMatrix.needsUpdate=true}
  tmp.tw.forEach((y,i)=>{const e=tower[0],k=1.2;y.visible=!!e&&i<e[1].yz;if(!y.visible)return;const[o,f]=e,s=o.s;if(tick)y.lag=(Math.sin(bt*.5+i)*.5+(f.x-f.tx)*.012*(i+1)+(i%2?1:-1))*(f.stun>0?1.8:1);y.position.set(o.position.x+(s.hx+(y.lag||0))/U,o.position.y+(s.hy*o.sy-5+i*PILE*k)/U*YS,o.position.z+.012*(i+1));y.scale.set(k,k,1)});
}
world.goose=(x,y)=>{const G=tmp.gs;if(!G||G.f<1)return false;const s=1.12+.38*(tmp.tb||0),p=world.at(P.x,P.y+13,(tmp.hy+15)*s);return hyp(x-p[0],y-p[1])<38};world.looks=()=>-tmp.gs.tn;world.sat=()=>tmp.gs?tmp.gs.f:0;world.honk=()=>{tmp.gs.hk=.45;tmp.gs.sq=.8;sfx.honk()};
world.pals=palN;const ballH=world.ballH=b=>b.own&&b.tgt&&b.tgt.up>.05?24+b.tgt.up*430*clamp(1-hyp(b.x-b.tgt.x,b.y-b.tgt.y)/330,0,1):b.lob&&!b.own?(u=>17+(b.h0||0)*(1-u)+(b.hi?450*(1-u):(b.moon?760:430)*u*(1-u)))(Math.min(1,lobU(b))):(b.pup?34:b.own?b.k==='yuzu'?26:24:b.k==='big'?25:17);
}

