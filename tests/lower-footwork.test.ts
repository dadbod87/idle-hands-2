import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {LowerWorksOuting} from '../server/lower-pumpworks-outing.ts';
import {freshLowerProgress,LOWER_ENEMIES,lowerViewSchema,lowerThreat,type LowerWarning} from '../src/game/lower-pumpworks.ts';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {canStand} from '../src/game/world.ts';

type Dependencies=ConstructorParameters<typeof LowerWorksOuting>;
for(const [id,kind] of [['mite','lunge'],['crawler','sweep'],['collector','pressure'],['collector','lunge']] as const){
 test(id+' '+kind+' confirms a dodge only while the resident stays clear',async()=>{
  const {room,origin:from,health,radius}=LOWER_ENEMIES[id];
  const target={x:from.x-1.5,y:from.y};
  const aside={x:from.x,y:from.y+(kind==='pressure'?3.25:1.6)};
  const warning:LowerWarning=kind==='pressure'?{kind,from}:{kind,from,target};
  const service=new LowerWorksOuting(
   {loadOuting:async()=>({progress:freshLowerProgress(),orchardSnacks:0})} as unknown as Dependencies[0],
   {read:async()=>({state:freshPumpworks()})} as unknown as Dependencies[1],
   randomUUID(),()=>assert.fail('No gear change'),{} as Dependencies[4],()=>assert.fail('No award'));
  const state=await service.get('fern',{room,position:target},0);
  state.encounter=randomUUID();
  state.enemy={id,position:from,health,maxHealth:health,phase:'windup',until:1600,warning};
  assert.ok(canStand(room,aside,LOWER_WORLDS[room]));
  const view=(position:typeof target,at:number)=>lowerViewSchema.parse(service.view('fern',state,position,at));
  assert.equal(view(target,100).clearOfWarning,undefined);
  assert.equal(view(aside,500).clearOfWarning,true);
  assert.equal(view(target,900).clearOfWarning,undefined);
  assert.equal(view(aside,1599).clearOfWarning,true);
  assert.equal(view(aside,1600).clearOfWarning,undefined);
  if(kind==='lunge'){
   assert.ok(lowerThreat(room,{...target,x:target.x-radius+.01},warning,id));
   assert.ok(!lowerThreat(room,{...target,x:target.x-radius-.01},warning,id));
  }
  state.enemy={...state.enemy,phase:'opening',warning:null};
  assert.equal(view(aside,1700).clearOfWarning,undefined);
 });
}
