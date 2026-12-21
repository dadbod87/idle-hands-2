// Run with node --experimental-strip-types tools/bench-world-routes.mjs.
// No browser, profile, database or runtime world changes.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import os from 'node:os';
import {routeTo,clearSegment} from '../src/game/world.ts';

const runs=Number(process.argv[2]??15);
assert(Number.isInteger(runs)&&runs>=5&&runs<=100);
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model,runs,warmups:3}));
for(const size of [64,128,256,512]){
 const from={x:2,y:2},to={x:size-3,y:size-3},half=size/2;
 for(const [name,blocked,end] of [
  ['open',[],to],
  ['local',[[9,1,2,14]],{x:18,y:5}],
  ['detour',[[half,1,2,size-6]],to],
  ['sealed',[[half,1,2,size-2]],to],
  ['switchbacks',Array.from({length:3},(_,i)=>[(i+1)*size/4,i===1?6:1,2,size-7]),to],
 ]){
  const w={width:size,height:size,blocked,stops:[]};
  const timings=[];
  let corners=0,length=0;
  for(let i=-3;i<runs;i++){
   const start=performance.now();
   const path=routeTo('square',from,end,w);
   const elapsed=performance.now()-start;
   if(i>=0)timings.push(elapsed);
   if(name==='sealed'){assert.deepEqual(path,[]);continue;}
   assert.deepEqual(path.at(-1),end);
   let prev=from;length=0;corners=path.length;
   for(const p of path){
    assert(clearSegment('square',prev,p,w));
    length+=Math.hypot(p.x-prev.x,p.y-prev.y);prev=p;
   }
  }
  timings.sort((a,b)=>a-b);
  const ms=q=>+timings[Math.ceil(q*runs)-1].toFixed(3);
  console.log(JSON.stringify({size,name,corners,tiles:+length.toFixed(1),medianMs:ms(.5),p95Ms:ms(.95),maxMs:ms(1)}));
 }
}
