/* ───────── drawing helpers for the overlay; puppets are photographs in assets.js ───────── */
const C={ink:'#3a2a22',paper:'#fff6e6',red:'#d8433b',kraft:'#c68f58',yuzu:'#ffb52e',teal:'#7fe6d8'};
let g=ctx;
function path(c,fill,stroke,lw){if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}}
const ell=(x,y,rx,ry,f,s,lw,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);path(0,f,s,lw)};
const rr=(x,y,w,h,r,f,s,lw)=>{g.beginPath();g.roundRect(x,y,w,h,r);path(0,f,s,lw)};
const poly=(pts,f,s,lw)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.lineJoin='round';path(0,f,s,lw)};
const curve=(d,f,s,lw)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=lw||2;g.lineCap=g.lineJoin='round';g.stroke(p)}};
function txt(s,x,y,z,c,{al='center',w=900,o='',ow=4,max}={}){g.font=`${w} ${z}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';if(o){g.strokeStyle=o;g.lineWidth=ow;g.lineJoin='round';g.strokeText(s,x,y,max)}g.fillStyle=c;g.fillText(s,x,y,max)}
// a puppet picture with its feet at (x,y)
const pic=(k,x,y,s=1)=>{const a=ART[k];g.drawImage(a.img,x-a.ox*s,y-a.oy*s,a.w*s,a.h*s)};
const ballPic=(x,y,r)=>pic('ball',x,y+r,r/12);
const yuzu=(x,y,r)=>pic('yuzu',x,y+r,r/8);
const PILE=13.2; // height of one yuzu in the stack
function capy(x,y,s,hp,hit){const k=hit?'capy4_hit':'capy4_a',a=ART[k];pic(k,x,y,s);for(let i=0;i<hp;i++)pic('yuzu',x+a.hx*s+(i%2?.8:-.6)*s,y-(a.hy-3.5+i*PILE)*s,s)}
