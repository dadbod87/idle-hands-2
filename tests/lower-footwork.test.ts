import {lowerWarningSound} from '../src/audio/lower-warning.ts';
import {holdBrace,braceIntent} from '../src/game/lower-brace.ts';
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
  const sound=lowerWarningSound();
  assert.equal(sound(view(target,100),100),kind);
  assert.equal(sound(view(target,200),200),undefined);
  assert.equal(sound(view(aside,500),500),undefined);
  const late=lowerWarningSound();
  assert.equal(late(view(target,1500),1500),undefined);
  assert.equal(late(view(target,1500),1200),undefined,'Clock corrections cannot replay a stale cue');
  assert.equal(view(target,100).clearOfWarning,undefined);
  if(kind==='pressure'){
   assert.equal(view(target,500).braceCue,'pressure');
   assert.equal(holdBrace(view(target,500),0),null);
  }else{
   assert.equal(view(target,100).braceCue,'early','Exact expiry does not protect');
   assert.equal(view(target,101).braceCue,'ready');
   const early=view(target,100),ready=view(target,101);
   const held=holdBrace(early,0)!;
   assert.equal(braceIntent(held,early,80),'wait');
   assert.equal(braceIntent(held,ready,100),'brace');
   assert.equal(braceIntent(held,ready,451),'cancel');
   assert.equal(braceIntent(held,view(aside,160),160),'cancel');
   for(const stale of [null,{...ready,encounter:randomUUID()},{...ready,turn:ready.turn+1},
    {...ready,playerId:'other'},{...ready,serverInstance:randomUUID()},
    {...ready,enemy:{...ready.enemy!,until:3200}}])
    assert.equal(braceIntent(held,stale,175),'cancel');
   state.buckler=true;
   assert.equal(view(target,50).braceCue,'ready');
   state.buckler=false;
   state.braceAt=2300;state.braceUntil=1600;
   assert.equal(view(target,600).braceCue,'recovering');
   state.braceUntil++;
   assert.equal(view(target,600).braceCue,'covered');
   state.braceAt=state.braceUntil=0;
  }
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
