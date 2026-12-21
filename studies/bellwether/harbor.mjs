// Local rehearsal only. Launch links are seat credentials. Never expose over LAN.
import {createServer} from 'node:http';
import {randomBytes,randomInt} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';
import {launch,apply,view,crew,validSave} from './watch.ts';
import {elevation} from './estate-art.mjs';
import {cargo,svg} from './cargo-art.mjs';
import {needs} from './ferry.ts';

export async function host(dir,port=4294){
 mkdirSync(dir,{recursive:true,mode:0o700});
 const save=join(dir,'watch.json');
 const icons=Object.fromEntries(cargo.map(item=>[item[0],svg(item)]));
 const html=readFileSync(new URL('watch.html',import.meta.url),'utf8').replace('/* ART */',()=>JSON.stringify(icons));
 const keys=Object.fromEntries(crew.map(name=>[name,randomBytes(24).toString('hex')]));
 let game=existsSync(save)?JSON.parse(readFileSync(save,'utf8')):launch();
 if(!validSave(game))throw Error('Cannot load rehearsal save. Original file retained.');
 const streams=new Set();
 let base;
 const snapshot=name=>JSON.stringify({...view(game,name,Date.now()),needs});
 function publish(){
  for(const {socket,name} of streams)socket.write('data: '+snapshot(name)+'\n\n');
 }
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; frame-ancestors 'none'");
  function send(status,data='',type='text/plain'){
   res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});res.end(data);
  }
  if('http://'+req.headers.host!==base||req.headers.origin&&req.headers.origin!==base)return send(403);
  if(req.method==='GET'&&req.url==='/')return send(200,html,'text/html');
  const house=/^\/estates\/([0-4])([01])([01])\.svg$/.exec(req.url);
  if(req.method==='GET'&&house)return send(200,elevation(Number(house[1]),house[2]==='1',house[3]==='1'),'image/svg+xml');
  if(req.url==='/favicon.ico')return send(204);
  const name=crew.find(n=>'Bearer '+keys[n]===req.headers.authorization);
  if(!name)return send(403);
  if(req.url==='/events'&&req.method==='GET'){
   res.writeHead(200,{'Content-Type':'text/event-stream'});
   const stream={socket:res,name};
   streams.add(stream);res.on('close',()=>streams.delete(stream));
   res.write('data: '+snapshot(name)+'\n\n');return;
  }
  if(req.url!=='/act'||req.method!=='POST'||req.headers['content-type']!=='application/json')return send(404);
  let payload;
  try{
   let text='';
   for await(const chunk of req){text+=chunk;if(text.length>1024)return send(413)}
   payload=JSON.parse(text);
  }catch{return send(400)}
  if(!payload||!Number.isSafeInteger(payload.rev)||!payload.action)return send(400);
  try{
   const next=apply(game,name,payload.rev,payload.action,Date.now(),()=>randomInt(100));
   if(next===game)return send(409,snapshot(name),'application/json');
   if(!validSave(next))throw Error('Inconsistent next state');
   writeFileSync(save+'.tmp',JSON.stringify(next),{mode:0o600,flush:true});
   renameSync(save+'.tmp',save);
   game=next;
   publish();return send(200,snapshot(name),'application/json');
  }catch{return send(500,'Could not confirm this action. Reconnect to check the save.')}
 });
 server.listen(port,'127.0.0.1');await once(server,'listening');
 base='http://127.0.0.1:'+server.address().port;
 const pulse=setInterval(()=>{if(streams.size)publish()},15000);
 return {base,keys,close:async()=>{
  clearInterval(pulse);
  for(const {socket} of streams)socket.end();
  const done=once(server,'close');server.close();server.closeAllConnections();await done;
 }};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const app=await host(join(homedir(),'.idle-hands-2','bellwatch'));
 console.log('Bellwatch · local two-seat rehearsal\nOpen these private links in separate tabs on this computer. Keep this terminal open.');
 for(const name of crew)console.log(name+'  '+app.base+'/#'+app.keys[name]);
 console.log('Control+C to stop. On restart use the newly printed links.');
 process.once('SIGINT',()=>void app.close());
}
