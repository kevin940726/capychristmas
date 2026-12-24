// node build.mjs  →  index.html, one offline file
import fs from 'fs';
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');let h=rd('src/template.html');
for(const k of['sim','art','world','view','input'])h=h.replace(`/*@${k}*/`,()=>rd(`src/${k}.js`).trimEnd());
// a_ arcade battle set, ja_ its jingles (made in art-src/music/arcade). Older music stays in art-src
const loops=JSON.parse(rd('art-src/music/sets.json'));for(const k of['vi_clear_bb','vi_clear_eb','vi_clear_fs','vi_clear_g','vi_win','ja_dead','ja_boss','heh','snow0','snow1','snow2','snow3','snow4'])loops[k]=0;const b64=f=>fs.readFileSync(new URL(f,import.meta.url)).toString('base64');
// pictures and music come in pieces, and after each piece the bar on the loading screen moves
{const parts=[...Object.entries(JSON.parse(rd('src/assets.js').trim().slice(10,-1))).map(([k,v])=>`ART.${k}=${JSON.stringify(v)};`),...Object.entries(loops).map(([k,l])=>`MUSIC.${k}={len:${[l].flat()[0]},key:${[l].flat()[1]||0},u:'${b64(`art-src/music/${k}.mp3`)}'};`)];
  const all=parts.reduce((a,p)=>a+p.length,0);let out='<script>const ART={},MUSIC={};</script>',buf='',n=0;
  for(const p of parts){buf+=p+'\n';n+=p.length;if(buf.length>350000||n===all){out+=`\n<script>${buf}LOADED(${(.06+.94*n/all).toFixed(3)})</script>`;buf=''}}
  h=h.replace('<!--@data-->',()=>out)}
h=h.replace('<!--@loader-->',()=>`<div id="load" role="progressbar" aria-label="Loading"><img alt="" src="data:image/webp;base64,${b64('web/loader.webp')}"><b><i></i></b></div><script>const LOADED=p=>document.getElementById('load').style.setProperty('--p',p)</script>`);
h=h.replace('/*@font*/',()=>`@font-face{font-family:Capy;src:url(data:font/woff2;base64,${fs.readFileSync(new URL('vendor/capy.woff2',import.meta.url)).toString('base64')}) format('woff2');font-weight:900}\n@font-face{font-family:CapyKR;src:url(data:font/woff2;base64,${fs.readFileSync(new URL('vendor/capykr.woff2',import.meta.url)).toString('base64')}) format('woff2');font-weight:900;unicode-range:U+1100-11FF,U+3131-318E,U+AC00-D7A3}`);
h=h.replace('<!--@three-->',()=>`<script>/* three.js r187, MIT licence, (c) three.js authors. Unmodified, tree-shaken. */\n${rd('vendor/three.min.js').replaceAll('</script','<\\/script')}</script>`);
fs.writeFileSync(new URL('index.html',import.meta.url),h);console.log('index.html',(h.length/1024|0)+' KB');
// the public site: the same page, plus what link previews and home screens ask for
{const T='Capy Christmas',X='A snowball fight with a very calm capybara. One thumb: run, tap, hit it back.',U='https://capychristmas.pages.dev/';
  const head=`<meta name="description" content="${X}">\n<link rel="canonical" href="${U}">\n<link rel="icon" type="image/png" href="icon.png">\n<link rel="apple-touch-icon" href="icon.png">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="${T}">\n<meta property="og:title" content="${T}">\n<meta property="og:description" content="${X}">\n<meta property="og:url" content="${U}">\n<meta property="og:image" content="${U}og.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">`;
  const site=h.replace(/<meta name="claude:search"[^>]*>/,()=>head);fs.mkdirSync(new URL('site/',import.meta.url),{recursive:true});fs.writeFileSync(new URL('site/index.html',import.meta.url),site);
  for(const f of['icon.png','og.jpg'])if(fs.existsSync(new URL('web/'+f,import.meta.url)))fs.copyFileSync(new URL('web/'+f,import.meta.url),new URL('site/'+f,import.meta.url))}
