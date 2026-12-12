import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {database,migrate} from './db.ts';
import {createCompany} from './company.ts';
import {createTownServer} from './http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';

const url=process.env.IH2_DATABASE_URL;
if(!url||!['/ih2_company','/ih2_company_test'].includes(new URL(url).pathname))throw Error('Use a dedicated ih2_company database.');
const origin=process.env.IH2_PUBLIC_ORIGIN;
if(origin&&(new URL(origin).origin!==origin||!origin.startsWith('https://')))throw Error('Expected a bare HTTPS origin.');
const pool=database(url);
const invite=process.env.IH2_INVITE??(await readFile('.local/club-invite','utf8')).trim();
await migrate(pool);
const company=await createCompany(pool,invite);
const types:Record<string,string>={'.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.ico':'image/x-icon','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.json':'application/json'};
const voicePlayer='<script type="module" src="/audio/ferry/player.js"></script>';
const entry=(await readFile('dist/index.html','utf8')).replace('</body>',voicePlayer+'</body>');
const landing=(await readFile('server/arrival.html','utf8')).replace('__SCHEMA__',TOWN_SCHEMA).replace('</body>',voicePlayer+'</body>');
const app=createTownServer({pool,company,origin,secret:randomBytes(32).toString('hex'),port:Number(process.env.IH2_PORT??4297),
 async web(path,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  if(path==='/'||path==='/play'){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end(path==='/'?landing:entry);return;
  }
  const type=types[extname(path)];
  if(type&&/^\/(?:art|assets|audio|fonts)\/[a-zA-Z0-9_./-]+$/.test(path)&&!path.includes('..')){
   try{const data=await readFile('dist'+path);res.setHeader('Content-Type',type);res.end(data);return;}
   catch{/* Unknown asset */}
  }
  res.writeHead(404).end();
 }});
const port=await app.listen();
console.log('Company town ready at http://127.0.0.1:'+port);
for(const signal of ['SIGINT','SIGTERM'] as const)process.once(signal,()=>{void app.close().then(()=>pool.end());});
