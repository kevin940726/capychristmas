// node build.mjs  ->  index.html  the whole game in one offline file
//                     site/       the public version: small pieces, one page a language, and what search engines and chat apps ask for
import fs from 'fs';import crypto from 'crypto';
const at=f=>new URL(f,import.meta.url),rd=f=>fs.readFileSync(at(f),'utf8').replaceAll('\r\n','\n'),b64=f=>fs.readFileSync(at(f)).toString('base64');

let h=rd('src/template.html');
for(const k of['sim','art','world','view','input'])h=h.replace(`/*@${k}*/`,()=>rd(`src/${k}.js`).trimEnd());
// the loading screen: the goose walks to the capybara as the pieces arrive, and hops on when the last one is here. pictures: python web/loader.py
const pic=n=>`data:image/webp;base64,${b64(`web/load_${n}.webp`)}`;
h=h.replace('<!--@loader-->',()=>`<div id="load" role="progressbar" aria-label="Loading"><s></s><u></u><div id="ld">${Array.from({length:11},(_,i)=>`<i style="--i:${i}"></i>`).join('')}<em></em><img class="cp" alt="" src="${pic('capy')}"><div class="gx"><div class="gh"><div class="gw"><img class="ft" alt="" src="${pic('foot')}"><img class="ft" alt="" src="${pic('foot')}"><img class="gs" alt="" src="${pic('goose')}"></div></div></div></div></div><script>const ART={},MUSIC={},LOADED=p=>{const l=document.getElementById('load');l.style.setProperty('--p',p);if(p>=1)l.classList.add('go')}</script>`);

// pictures and music come in pieces, and after each piece the goose on the loading screen walks on
const loops=JSON.parse(rd('art-src/music/sets.json')); // name: [length of the loop, key]. The rest are single sounds
for(const k of['vi_clear_bb','vi_clear_eb','vi_clear_fs','vi_clear_g','vi_win','ja_dead','ja_boss','heh','snow0','snow1','snow2','snow3','snow4','honk0','honk1','honk2'])loops[k]=0;
const song=([k,l])=>`MUSIC.${k}={len:${[l].flat()[0]},key:${[l].flat()[1]||0},u:'${b64(`art-src/music/${k}.mp3`)}'};`,long=Object.entries(loops).filter(x=>x[1]);
const parts=[...Object.entries(JSON.parse(rd('src/assets.js').trim().slice(10,-1))).map(([k,v])=>`ART.${k}=${JSON.stringify(v)};`),...Object.entries(loops).filter(x=>!x[1]).map(song)];
const pack=parts=>{const all=parts.reduce((a,p)=>a+p.length,0),out=[];let buf='',n=0;for(const p of parts){buf+=p+'\n';n+=p.length;if(buf.length>350000||n===all){out.push(`${buf}LOADED(${(.06+.94*n/all).toFixed(3)})`);buf=''}}return out};
const three=`/* three.js r187, MIT licence, (c) three.js authors. Unmodified, tree-shaken. */\n${rd('vendor/three.min.js').replaceAll('</script','<\\/script')}`;
const faces=u=>`@font-face{font-family:Capy;src:url(${u('capy')}) format('woff2');font-weight:900}\n@font-face{font-family:CapyKR;src:url(${u('capykr')}) format('woff2');font-weight:900;unicode-range:U+1100-11FF,U+3131-318E,U+AC00-D7A3}`;

// a piece that did not arrive (bad reception, or an update going out this minute): load the page again, five times at most. What did arrive is kept. The tunes, added later, do not count
const AGAIN=`<script>{let once=0;addEventListener('error',e=>{const t=e.target;if(t.tagName!=='SCRIPT'||t.async||!t.src.includes('/d/')||once++)return;let n=9;try{n=+sessionStorage.again||0;sessionStorage.again=n+1}catch{}if(n<5)setTimeout(()=>location.reload(),1500+n*1500)},true);addEventListener('load',()=>{if(!once)try{delete sessionStorage.again}catch{}})}</script>`;
const tag=s=>`<script>${s}</script>`;
const one=h.replace('/*@font*/',()=>faces(f=>`data:font/woff2;base64,${b64(`vendor/${f}.woff2`)}`)).replace('<!--@three-->',()=>tag(three)).replace('<!--@data-->',()=>pack([...parts,...long.map(song)]).map(tag).join('\n'));
fs.writeFileSync(at('index.html'),one);console.log('index.html',one.length>>10,'KB');

/* ───────── the public site ───────── */
const HOME='https://capychristmas.pages.dev/',NAME='Capy Christmas';
const PAGES=[ // folder, language code in the game, html lang, og locale, description, without JavaScript. Kept plain on purpose: it is a link for friends, not an advert
  ['','','en','en_US','A capybara snowball fight.','Turn on JavaScript to play.'],
  ['zh/','zh','zh-Hant','zh_TW','水豚打雪仗','要開啟 JavaScript 才能玩。'],
  ['ko/','ko','ko','ko_KR','카피바라 눈싸움','JavaScript를 켜야 플레이할 수 있어요.'],
  ['ja/','ja','ja','ja_JP','カピバラの雪合戦','遊ぶにはJavaScriptをオンにしてください。']];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
fs.rmSync(at('site/'),{recursive:true,force:true});fs.mkdirSync(at('site/d/'),{recursive:true});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,10);
// everything heavy goes into site/d under a name that changes with its content, so a browser may keep it for good
const put=(name,ext,body)=>{const f=`d/${name}.${hash(body)}.${ext}`;fs.writeFileSync(at('site/'+f),body);return f};
const cut=h.lastIndexOf("<script>\n'use strict';"),end=h.lastIndexOf('</script>'),game=h.slice(cut+9,end);
const font=Object.fromEntries(['capy','capykr'].map(f=>[f,put(f,'woff2',fs.readFileSync(at(`vendor/${f}.woff2`)))]));
const js=[put('three','js',three),...pack(parts).map((c,i)=>put(String(i+1).padStart(2,'0'),'js',c)),put('game','js',game)];
// the long tunes come one after another once the game is open, in the order they are needed
const tunes=['a_title','a_play','a_boss','a_play2','a_final'].map(k=>put(k,'js',song([k,loops[k]])));if(tunes.length!==long.length)throw Error('a tune is missing from the list');
const og=`${HOME}og.jpg?v=${hash(fs.readFileSync(at('web/og.jpg')))}`; // chat apps remember a picture by its address
const body=h.slice(0,cut)+'<!--@game-->'+h.slice(end+9);
for(const[dir,code,lang,loc,desc,nojs]of PAGES){
  const up=dir?'../':'',url=HOME+dir;
  const head=[`<meta name="description" content="${esc(desc)}">`,`<link rel="canonical" href="${url}">`,
    ...PAGES.map(p=>`<link rel="alternate" hreflang="${p[2]}" href="${HOME+p[0]}">`),`<link rel="alternate" hreflang="x-default" href="${HOME}">`,
    `<link rel="icon" href="${up}favicon.ico" sizes="48x48">`,`<link rel="icon" type="image/png" href="${up}icon.png" sizes="180x180">`,`<link rel="apple-touch-icon" href="${up}icon.png">`,
    ...Object.entries({type:'website',site_name:NAME,title:NAME,description:desc,url,locale:loc,image:og,'image:type':'image/jpeg','image:width':1200,'image:height':630,'image:alt':'A capybara lying in the snow, kicking a snowball to pieces'}).map(([k,v])=>`<meta property="og:${k}" content="${esc(String(v))}">`),
    ...PAGES.filter(p=>p[3]!==loc).map(p=>`<meta property="og:locale:alternate" content="${p[3]}">`),
    '<meta name="twitter:card" content="summary_large_image">'].join('\n');
  const page=body.replace(/<html lang="[^"]*">/,`<html lang="${lang}"${code?` data-l="${code}"`:''}>`).replace(/<meta name="claude:search"[^>]*>/,()=>head)
    .replace('/*@font*/',()=>faces(f=>up+font[f])).replace('<body>',()=>`<body>\n<noscript><p style="position:fixed;z-index:100;left:24px;right:24px;bottom:40px;color:#1d2947;text-align:center">${esc(desc)}<br>${esc(nojs)}</p></noscript>\n${AGAIN}`)
    .replace('<!--@three-->',()=>js.slice(0,-1).map(f=>`<script src="${up+f}"></script>`).join('\n')).replace('<!--@data-->\n','').replace('<!--@game-->',()=>`<script src="${up+js.at(-1)}"></script>\n<script>addEventListener('load',async()=>{for(const f of ${JSON.stringify(tunes.map(f=>up+f))})await new Promise(r=>{const s=document.createElement('script');s.src=f;s.onload=s.onerror=r;document.body.append(s)})})</script>`);
  if(/<!--@|\/\*@/.test(page))throw Error('a marker was left in '+(dir||'the home page'));
  fs.mkdirSync(at('site/'+dir),{recursive:true});fs.writeFileSync(at(`site/${dir}index.html`),page)}
for(const f of['icon.png','favicon.ico','og.jpg','404.html'])fs.copyFileSync(at('web/'+f),at('site/'+f));
fs.writeFileSync(at('site/robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${HOME}sitemap.xml\n`);
fs.writeFileSync(at('site/sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${PAGES.map(p=>`<url><loc>${HOME+p[0]}</loc>${PAGES.map(q=>`<xhtml:link rel="alternate" hreflang="${q[2]}" href="${HOME+q[0]}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${HOME}"/></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(at('site/_headers'),'/d/*\n  Cache-Control: public, max-age=31536000, immutable\n');
const big=[...js,...tunes].map(f=>[fs.statSync(at('site/'+f)).size,f]).sort((a,b)=>b[0]-a[0])[0];
console.log('site/',js.length+tunes.length+2,'pieces, the biggest',big[1],big[0]>>10,'KB, the page',fs.statSync(at('site/index.html')).size>>10,'KB');
if(big[0]>2e6)throw Error('Googlebot stops reading a file at 2 MB');
