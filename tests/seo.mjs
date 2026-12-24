// what search engines and chat apps find: node seo.mjs [https://capychristmas.pages.dev/]
import {serve} from './serve.mjs';import fs from 'fs';
const HOME='https://capychristmas.pages.dev/',srv=process.argv[2]?{url:process.argv[2],close(){}}:await serve(),at=u=>srv.url+u.replace(HOME,'').replace(/^\//,'');
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,v?'':x)};const get=async(u,o={})=>{const r=await fetch(at(u),{redirect:'manual',...o});return{s:r.status,h:r.headers,b:Buffer.from(await r.arrayBuffer())}};
const pages=['','zh/','ko/','ja/'],seen={d:new Set()},files=new Set();
for(const p of pages){const n='/'+p,r=await get(p),t=r.b.toString(),one=re=>[...t.matchAll(re)].map(m=>m[1]),meta=k=>one(new RegExp(`<meta (?:name|property)="${k}" content="([^"]*)"`,'g'));
  ok(n+' opens',r.s===200&&/text\/html/.test(r.h.get('content-type')));ok(n+' is small enough to read whole',r.b.length<3e5,r.b.length);ok(n+' tags come before 100 KB',t.indexOf('og:image')<1e5);
  const T=one(/<title>([^<]*)/g),D=meta('description');ok(n+' one title, one description',T.length===1&&D.length===1&&T[0]==='Capy Christmas'&&!seen.d.has(D[0]));seen.d.add(D[0]);
  const wide=s=>[...s].reduce((a,c)=>a+(c.codePointAt(0)>0x1100?2:1),0);ok(n+' they fit in a search result',wide(T[0])<=62&&wide(D[0])<=165,wide(T[0])+' '+wide(D[0]));
  ok(n+' canonical and og:url are itself',one(/rel="canonical" href="([^"]*)/g)[0]===HOME+p&&meta('og:url')[0]===HOME+p);
  const alt=[...t.matchAll(/hreflang="([^"]*)" href="([^"]*)"/g)].map(m=>m[1]+' '+m[2]).join('|');ok(n+' points to all languages',alt===`en ${HOME}|zh-Hant ${HOME}zh/|ko ${HOME}ko/|ja ${HOME}ja/|x-default ${HOME}`,alt);
  ok(n+' share tags',['og:title','og:description','og:type','og:site_name','og:locale','og:image','og:image:alt','twitter:card'].every(k=>meta(k).length===1&&meta(k)[0])&&meta('og:locale:alternate').length===3);
  const im=await get(meta('og:image')[0]);ok(n+' share picture is there, under 300 KB',im.s===200&&im.h.get('content-type')==='image/jpeg'&&im.b.length<3e5,im.b.length);let i=2,w=0,h=0;while(i<im.b.length&&!w){if(im.b[i+1]>=0xc0&&im.b[i+1]<=0xc2){h=im.b.readUInt16BE(i+5);w=im.b.readUInt16BE(i+7)}i+=2+im.b.readUInt16BE(i+2)}ok(n+' share picture is the size it says',w===+meta('og:image:width')[0]&&h===+meta('og:image:height')[0],w+'x'+h);
  ok(n+' a heading and a word for browsers without JavaScript',/<h1/.test(t)&&/<noscript>/.test(t));
  for(const f of[...one(/(?:src|href)="((?:\.\.\/)?(?:d\/|icon|favicon)[^"]*)"/g),...one(/url\(((?:\.\.\/)?d\/[^)]*)\)/g),...one(/"((?:\.\.\/)?d\/a_[^"]*)"/g)])files.add(f.replace('../',''));}
const L=await Promise.all([...files].map(async f=>[f,await get(f)]));ok(`all ${L.length} files are there`,L.length>25&&L.filter(([f])=>f.includes('/a_')).length===5&&L.every(([,r])=>r.s===200),L.filter(([,r])=>r.s!==200).map(x=>x[0]));ok('none over 2 MB',L.every(([,r])=>r.b.length<2e6));ok('the heavy ones may be kept for good',L.filter(([f])=>f.startsWith('d/')).every(([,r])=>/immutable/.test(r.h.get('cache-control'))));
const R=await get('robots.txt');ok('robots.txt',R.s===200&&/text\/plain/.test(R.h.get('content-type'))&&R.b.toString().includes(`Sitemap: ${HOME}sitemap.xml`)&&!/Disallow: \//.test(R.b.toString()));
const M=await get('sitemap.xml');ok('sitemap.xml',M.s===200&&/xml/.test(M.h.get('content-type'))&&pages.every(p=>M.b.toString().includes(`<loc>${HOME+p}</loc>`)));
for(const u of['nothing-here','ko/nothing-here','manifest.json']){const r=await get(u);ok('/'+u+' says 404',r.s===404&&r.b.length<5000&&/noindex/.test(r.b.toString()),r.s+' '+r.b.length)}
const priv=/C:[\\/]|AppData|@gmail/i;const all=[...pages.map(p=>p),...files].filter(f=>!/\.(woff2|png|ico)$/.test(f));let leak=[];for(const f of all){const s=(await get(f)).b.toString().replace(/base64,[A-Za-z0-9+/=]+|u:'[^']*'/g,'');const m=s.match(priv);if(m)leak.push(f+': '+m[0])}ok('nothing private',!leak.length,leak);
console.log(bad?`FAIL ${bad}`:'PASS seo');srv.close();process.exit(bad?1:0);
