// Dependency-free server for the prebuilt solo playtest. Only files verified
// against the packaged manifest enter the in-memory response map.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

const host='127.0.0.1',port=4289,authority=host+':'+port;
const address='http://'+authority+'/';
const manifest=JSON.parse(await readFile(new URL('./build.json',import.meta.url),'utf8'));
const types={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',
 svg:'image/svg+xml',png:'image/png',txt:'text/plain'};
const files=new Map();
for(const [path,expected] of Object.entries(manifest.files)){
 const type=types[path.split('.').pop()];
 if(!type||!/^((art|assets|licenses)\/[a-zA-Z0-9_./-]+|index\.html)$/.test(path)||path.includes('..'))
  throw Error('Unexpected package path: '+path);
 const data=await readFile(new URL('./game/'+path,import.meta.url));
 if(createHash('sha256').update(data).digest('hex')!==expected)
  throw Error('Damaged file: '+path+'. Extract a clean copy of the game.');
 files.set('/'+path,{data,type});
}
if(!files.has('/index.html'))throw Error('Incomplete game. Extract the whole folder.');
const server=createServer((request,response)=>{
 const fail=code=>{response.writeHead(code);response.end();};
 if(request.headers.host!==authority)return fail(400);
 if(request.method!=='GET'&&request.method!=='HEAD')return fail(405);
 const path=request.url.split('?')[0];
 const file=files.get(path==='/'?'/index.html':path);
 if(!file)return fail(404);
 response.writeHead(200,{'Content-Type':file.type,'Content-Length':file.data.length,
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});
 response.end(request.method==='HEAD'?undefined:file.data);
});

try{
 server.listen(port,host);
 await once(server,'listening');
 console.log('Idle Hands 2 · Solo playtest · '+manifest.source.slice(0,10)+'\n'+address);
 if(process.argv.includes('--check')){
  try{
   for(const [path,file] of files){
    const result=await fetch(address+path.slice(1));
    if(!result.ok||!Buffer.from(await result.arrayBuffer()).equals(file.data))throw Error('Read failed: '+path);
   }
   for(const path of ['api/town/snapshot','build.json','start.mjs','missing.svg']){
    if((await fetch(address+path)).status!==404)throw Error('Unexpected route: '+path);
   }
   console.log('Verified '+files.size+' files and solo isolation.');
  }finally{server.close();}
 }else{
  console.log('Keep this window open. Press Control+C to stop. Use the same browser profile to return.');
  if(!process.argv.includes('--no-open')){
   const [program,...args]=process.platform==='darwin'?['open',address]:
    process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',address]:['xdg-open',address];
   spawn(program,args,{stdio:'ignore'}).on('error',()=>console.log('Open '+address+' in your browser.'));
  }
 }
}catch(error){
 if(error.code!=='EADDRINUSE')throw error;
 console.error('Port 4289 is busy. Close the previous player before starting this copy. Your save stays on the original address.');
 process.exitCode=1;
}
