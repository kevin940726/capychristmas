// the picture chat apps show under the link: node web/og.mjs  ->  web/og.jpg. Only the capybara, like the title screen
import {open} from '../tests/h.mjs';import fs from 'fs';const{b,p,errs}=await open({locale:'en-US'});
const capy='data:image/webp;base64,'+fs.readFileSync(new URL('og-capy.webp',import.meta.url)).toString('base64');
const u=await p.evaluate(async capy=>{const pic=new Image;pic.src=capy;await pic.decode();const c=document.createElement('canvas');c.width=1200;c.height=630;const keep=g;g=c.getContext('2d');g.imageSmoothingQuality='high';const w=1200,h=630;
 {const m=ART.bg_market.img,z=1200/m.width*1.08;g.drawImage(m,w/2-m.width*z/2,-14,m.width*z,m.height*z)}
 {const t=g.createLinearGradient(0,0,0,430);t.addColorStop(0,'rgba(20,28,62,.62)');t.addColorStop(1,'rgba(20,28,62,.12)');g.fillStyle=t;g.fillRect(0,0,w,430)}
 const hill=()=>{g.beginPath();g.moveTo(0,392);for(let x=0;x<=w;x+=30)g.lineTo(x,392+Math.sin(x*.011)*9+Math.sin(x*.037)*4);g.lineTo(w,h);g.lineTo(0,h);g.closePath()};
 g.fillStyle='#dfe7f3';hill();g.fill();{const m=ART.snow.img;g.save();hill();g.clip();g.globalAlpha=.55;g.globalCompositeOperation='multiply';g.drawImage(m,0,370,w,w*m.height/m.width);g.restore()}
 for(let i=0;i<90;i++)ell(i*197.3%w,i*131.7%h,1.4+i%4*.8,1.4+i%4*.8,'rgba(255,255,255,.75)');
 {const H=408,W=H*pic.width/pic.height;ell(606,592,W*.5,15,'rgba(60,80,130,.32)');g.drawImage(pic,600-W/2,606-H,W,H)} // doing nothing at all
 {const a=ART.logo,W=410;g.drawImage(a.img,600-W/2,12,W,W*a.h/a.w)}
 g=keep;return c.toDataURL('image/jpeg',.88)},capy);
fs.writeFileSync(new URL('og.jpg',import.meta.url),Buffer.from(u.split(',')[1],'base64'));if(errs.length)console.log(errs);await b.close();
