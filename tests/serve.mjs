// a stand-in for Cloudflare Pages: site/ with its _headers and its 404 page. node serve.mjs [port]
import http from 'http';import fs from 'fs';import path from 'path';import zlib from 'zlib';import {fileURLToPath} from 'url';
const ROOT=fileURLToPath(new URL('../site',import.meta.url)),TYPE={html:'text/html; charset=utf-8',js:'application/javascript',png:'image/png',jpg:'image/jpeg',ico:'image/x-icon',woff2:'font/woff2',xml:'application/xml',txt:'text/plain; charset=utf-8'};
export const serve=(port=0,lose=()=>false)=>new Promise(done=>{const s=http.createServer((q,r)=>{
  const u=decodeURIComponent(new URL(q.url,'http://x').pathname);let f=path.join(ROOT,u);if(!f.startsWith(ROOT)){r.writeHead(400);return r.end()}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory()){if(!u.endsWith('/')){r.writeHead(308,{location:u+'/'});return r.end()}f=path.join(f,'index.html')}
  const ok=fs.existsSync(f)&&!u.startsWith('/_')&&!lose(u);if(!ok)f=path.join(ROOT,'404.html');const e=path.extname(f).slice(1),zip=/html|js|xml|txt/.test(e);
  r.writeHead(ok?200:404,{'content-type':TYPE[e]||'application/octet-stream','cache-control':ok&&u.startsWith('/d/')?'public, max-age=31536000, immutable':'public, max-age=0, must-revalidate',...(zip?{'content-encoding':'gzip'}:{})});
  zip?fs.createReadStream(f).pipe(zlib.createGzip({level:6})).pipe(r):fs.createReadStream(f).pipe(r)}).listen(port,()=>done({url:`http://localhost:${s.address().port}/`,close:()=>s.close()}))});
if(process.argv[1]===fileURLToPath(import.meta.url))console.log((await serve(+process.argv[2]||8080)).url);
