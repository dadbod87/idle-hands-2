import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TravelPack} from '../src/art/travel-pack.ts';
import {FACINGS} from '../src/art/kit.ts';
import {RESIDENT_IDS} from '../src/art/variety.ts';

test('pack pins refresh on promotion, survive walking and disappear under capes',()=>{
 for(const rig of RESIDENT_IDS)for(const facing of FACINGS){
  let paints=0,visible=true,destroyed=false;
  const calls:string[]=[];
  const ink=new Proxy({}, {get(_,key){
   if(key==='visible')return visible;
   return (...args:unknown[])=>{
    if(key==='clear'){paints++;calls.length=0;}
    if(key==='destroy')destroyed=true;
    if(key==='setVisible')visible=Boolean(args[0]);
    if(!String(key).startsWith('set'))calls.push(String(key)+args.join(','));
    return ink;
   };
  }});
  const pack=new TravelPack({add:{graphics:()=>ink}} as unknown as ConstructorParameters<typeof TravelPack>[0]);
  const drawings=new Set<string>();
  for(let rank=0;rank<=3;rank++){
   pack.update(0,0,rig,facing,0,true,rank);
   drawings.add(calls.join('|'));
   for(let frame=1;frame<=6;frame++)pack.update(frame,1,rig,facing,frame,true,rank);
   assert.equal(paints,rank+1);
  }
  assert.equal(drawings.size,4);
  pack.update(1,1,rig,facing,0,false);
  assert.equal(visible,false);
  pack.update(1,1,rig,facing,0,true);
  assert.equal(visible,true);
  assert.equal(paints,5);
  pack.destroy();
  assert(destroyed);
 }
});
