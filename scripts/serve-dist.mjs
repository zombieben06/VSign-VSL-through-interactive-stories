// Serve the prebuilt static application on localhost with no npm install.
// Browser getUserMedia requires localhost/127.0.0.1 or HTTPS, not file://.
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReadStream,existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.wasm':'application/wasm','.mp4':'video/mp4','.task':'application/octet-stream','.bin':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
const port=Number(process.env.PORT||5173);
if(!Number.isInteger(port)||port<1||port>65535){console.error('Invalid PORT.');process.exit(1);}
if(!existsSync(path.join(root,'index.html'))){console.error('Missing dist/index.html. Run npm ci and npm run build.');process.exit(1);}
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const target=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!target.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return;}
  const file=await stat(target).catch(()=>null);
  if(!file?.isFile()){res.writeHead(404,{'content-type':'text/plain; charset=utf-8'}).end('File not found');return;}
  const headers={'content-type':types[path.extname(target).toLowerCase()]||'application/octet-stream','cache-control':'no-cache','accept-ranges':'bytes','x-content-type-options':'nosniff'};
  let start=0,end=file.size-1,status=200;
  if(req.headers.range&&file.size>0){
   const m=req.headers.range.match(/^bytes=(\d*)-(\d*)$/);
   if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'content-range':`bytes */${file.size}`}).end();return;}
   start=m[1]?Number(m[1]):Math.max(0,file.size-Number(m[2]));end=m[1]&&m[2]?Math.min(Number(m[2]),file.size-1):file.size-1;
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=file.size){res.writeHead(416,{'content-range':`bytes */${file.size}`}).end();return;}
   status=206;headers['content-range']=`bytes ${start}-${end}/${file.size}`;
  }
  headers['content-length']=Math.max(0,end-start+1);
  res.writeHead(status,headers);
  if(req.method==='HEAD'||!file.size){res.end();return;}
  createReadStream(target,{start,end}).on('error',()=>res.destroy()).pipe(res);
 }catch{if(!res.headersSent)res.writeHead(400);res.end();}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`Port ${port} is already in use. Close the old server or choose PORT=5174.`:e.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`VSign – Chuyện kể bằng tay: http://localhost:${port}/\nPress Ctrl+C to stop. No AI server required.`));
