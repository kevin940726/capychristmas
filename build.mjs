// node build.mjs  ->  index.html  the whole game in one offline file
//                     site/       the public version: small pieces, one page a language, and what search engines and chat apps ask for
import fs from 'fs';import crypto from 'crypto';
const at=f=>new URL(f,import.meta.url),rd=f=>fs.readFileSync(at(f),'utf8').replaceAll('\r\n','\n'),b64=f=>fs.readFileSync(at(f)).toString('base64');

let h=rd('src/template.html');
for(const k of['sim','art','world','view','input'])h=h.replace(`/*@${k}*/`,()=>rd(`src/${k}.js`).trimEnd());
h=h.replace('<!--@loader-->',()=>`<div id="load" role="progressbar" aria-label="Loading"><img alt="" src="data:image/webp;base64,${b64('web/loader.webp')}"><b><i></i></b></div><script>const ART={},MUSIC={},LOADED=p=>document.getElementById('load').style.setProperty('--p',p)</script>`);

// pictures and music come in pieces, and after each piece the bar on the loading screen moves
const loops=JSON.parse(rd('art-src/music/sets.json')); // name: [length of the loop, key]. The rest are single sounds
for(const k of['vi_clear_bb','vi_clear_eb','vi_clear_fs','vi_clear_g','vi_win','ja_dead','ja_boss','heh','snow0','snow1','snow2','snow3','snow4'])loops[k]=0;
const song=([k,l])=>`MUSIC.${k}={len:${[l].flat()[0]},key:${[l].flat()[1]||0},u:'${b64(`art-src/music/${k}.mp3`)}'};`,long=Object.entries(loops).filter(x=>x[1]);
const parts=[...Object.entries(JSON.parse(rd('src/assets.js').trim().slice(10,-1))).map(([k,v])=>`ART.${k}=${JSON.stringify(v)};`),...Object.entries(loops).filter(x=>!x[1]).map(song)];
const pack=parts=>{const all=parts.reduce((a,p)=>a+p.length,0),out=[];let buf='',n=0;for(const p of parts){buf+=p+'\n';n+=p.length;if(buf.length>350000||n===all){out.push(`${buf}LOADED(${(.06+.94*n/all).toFixed(3)})`);buf=''}}return out};
const three=`/* three.js r187, MIT licence, (c) three.js authors. Unmodified, tree-shaken. */\n${rd('vendor/three.min.js').replaceAll('</script','<\\/script')}`;
const faces=u=>`@font-face{font-family:Capy;src:url(${u('capy')}) format('woff2');font-weight:900}\n@font-face{font-family:CapyKR;src:url(${u('capykr')}) format('woff2');font-weight:900;unicode-range:U+1100-11FF,U+3131-318E,U+AC00-D7A3}`;

const tag=s=>`<script>${s}</script>`;
const one=h.replace('/*@font*/',()=>faces(f=>`data:font/woff2;base64,${b64(`vendor/${f}.woff2`)}`)).replace('<!--@three-->',()=>tag(three)).replace('<!--@data-->',()=>pack([...parts,...long.map(song)]).map(tag).join('\n'));
fs.writeFileSync(at('index.html'),one);console.log('index.html',one.length>>10,'KB');

/* ───────── the public site ───────── */
const HOME='https://capychristmas.pages.dev/',NAME='Capy Christmas';
const PAGES=[ // folder, language code in the game, html lang, og locale, title for search results, description, without JavaScript
  ['','','en','en_US','Capy Christmas - Capybara Snowball Fight Game','You are a capybara in a snowball fight. Drag to run, tap to hit the snowball back, and beat a boss every 5 stages. Free, right in your browser.','Turn on JavaScript to play.'],
  ['zh/','zh','zh-Hant','zh_TW','Capy Christmas - 水豚打雪仗小遊戲','水豚打雪仗，打開就能玩！拖曳走位，看準時機點一下，把雪球打回去。每 5 關有一隻魔王，看你能撐到第幾關。免費、免下載。','要開啟 JavaScript 才能玩。'],
  ['ko/','ko','ko','ko_KR','Capy Christmas - 카피바라 눈싸움 게임','설치 없이 바로 즐기는 카피바라 눈싸움! 드래그로 움직이고, 타이밍 맞춰 탭해서 눈덩이를 되받아치세요. 5스테이지마다 보스 등장. 무료 브라우저 게임.','JavaScript를 켜야 플레이할 수 있어요.'],
  ['ja/','ja','ja','ja_JP','Capy Christmas - カピバラの雪合戦ゲーム','カピバラで雪合戦！ドラッグで走って、タイミングよくタップで雪玉を打ち返そう。5ステージごとにボス登場。無料、ダウンロード不要ですぐ遊べます。','遊ぶにはJavaScriptをオンにしてください。']];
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
for(const[dir,code,lang,loc,title,desc,nojs]of PAGES){
  const up=dir?'../':'',url=HOME+dir,ld={'@context':'https://schema.org','@type':'VideoGame',name:NAME,url,description:desc,image:og,inLanguage:PAGES.map(p=>p[2]),genre:['Action','Casual'],playMode:'SinglePlayer',gamePlatform:'Web browser',applicationCategory:'Game',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:0,priceCurrency:'USD'}};
  const head=[`<meta name="description" content="${esc(desc)}">`,`<link rel="canonical" href="${url}">`,
    ...PAGES.map(p=>`<link rel="alternate" hreflang="${p[2]}" href="${HOME+p[0]}">`),`<link rel="alternate" hreflang="x-default" href="${HOME}">`,
    `<link rel="icon" href="${up}favicon.ico" sizes="48x48">`,`<link rel="icon" type="image/png" href="${up}icon.png" sizes="180x180">`,`<link rel="apple-touch-icon" href="${up}icon.png">`,
    ...Object.entries({type:'website',site_name:NAME,title:NAME,description:desc,url,locale:loc,image:og,'image:type':'image/jpeg','image:width':1200,'image:height':630,'image:alt':'A capybara lying in the snow, kicking a snowball to pieces'}).map(([k,v])=>`<meta property="og:${k}" content="${esc(String(v))}">`),
    ...PAGES.filter(p=>p[3]!==loc).map(p=>`<meta property="og:locale:alternate" content="${p[3]}">`),
    '<meta name="twitter:card" content="summary_large_image">',`<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<','\\u003c')}</script>`].join('\n');
  const page=body.replace(/<html lang="[^"]*">/,`<html lang="${lang}"${code?` data-l="${code}"`:''}>`).replace(/<title>[^<]*<\/title>/,()=>`<title>${esc(title)}</title>`).replace(/<meta name="claude:search"[^>]*>/,()=>head)
    .replace('/*@font*/',()=>faces(f=>up+font[f])).replace('<body>',()=>`<body>\n<noscript><p style="position:fixed;z-index:100;left:24px;right:24px;bottom:40px;color:#fff;text-align:center">${esc(desc)}<br>${esc(nojs)}</p></noscript>`)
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
