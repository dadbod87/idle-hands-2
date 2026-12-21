import {ValveMotion} from '../src/art/valve-motion.ts';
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

import {shellTap} from '../src/game/lower-target.ts';
test('Only an available lower shell claims the tap, leaving the stones free',()=>{
 for(const [id,lift] of [['mite',.53],['crawler',.81],['collector',1.28]] as const){
  const enemy={id,phase:'opening' as const,position:{x:9,y:11},until:450,warning:null,health:2,maxHealth:8};
  const v={encounter:randomUUID(),weapon:'rod' as const,enemy,collectorCounterUsed:false,strikeCue:'ready' as const};
  const shell={x:9,y:11-lift};
  assert.equal(shellTap(v,shell),'strike');
  assert.equal(shellTap(v,enemy.position),undefined);
  assert.equal(shellTap(v,{x:11,y:11-lift}),undefined);
  for(const strikeCue of ['blocked','closed','out-of-range','too-close','unarmed'] as const)
   assert.equal(shellTap({...v,strikeCue},shell),undefined);
  assert.equal(shellTap({...v,collectorCounterUsed:true},shell),'hold');
  assert.equal(shellTap({...v,enemy:{...enemy,phase:'windup'}},shell),undefined);
  assert.equal(shellTap({...v,strikeCue:'resetting'},shell),'hold');
  assert.equal(shellTap({...v,drawUntil:420},shell),'hold');
  assert.equal(shellTap(null,shell),undefined);
 }
});

for(const id of ['mite','collector'] as const)test(id+' glances off a brace into a reachable, unobstructed counter',async()=>{
 const {room,origin,health}=LOWER_ENEMIES[id];
 const from={...origin},target={x:from.x,y:from.y+1.6};
 for(const weapon of ['rod','blade','pike'] as const){
  const service=new LowerWorksOuting(
   {loadOuting:async()=>({progress:freshLowerProgress(),orchardSnacks:0})} as unknown as Dependencies[0],
   {read:async()=>({state:freshPumpworks()})} as unknown as Dependencies[1],
   randomUUID(),()=>assert.fail('No gear change'),{} as Dependencies[4],()=>assert.fail('No award'));
  const pos={room,position:target};
  const state=await service.get('fern',pos,0);
  const encounter=state.encounter=randomUUID();
  state.weapon=weapon;
  state.enemy={id,position:from,health,maxHealth:health,phase:'windup',until:1600,warning:{kind:'lunge',from,target}};
  state.braceAt=2300;state.braceUntil=1601;
  const after=await service.tick('fern',pos,1600);
  const v=lowerViewSchema.parse(service.view('fern',after,target,1600));
  assert.equal(v.encounter,encounter);
  assert.equal(v.impact?.kind,'blocked');
  assert.equal(v.enemy?.health,health);
  assert.equal(v.progress.health,8);
  assert.equal(v.enemy?.phase,'opening');
  assert.equal(v.strikeCue,'ready');
  assert.ok(Math.abs(v.enemy!.position.x-target.x)>1);
  assert.ok(canStand(room,v.enemy!.position,LOWER_WORLDS[room]));
  assert.equal(shellTap(v,{...v.enemy!.position,y:v.enemy!.position.y-(id==='mite'?.53:1.28)}),'strike');
  assert.deepEqual(pos.position,{x:from.x,y:from.y+1.6});
 }
});

test('the rake stores tension, waits for the server, and drains its wake in 240 ms',()=>{
 const rule=LOWER_ENEMIES.crawler;
 const from=rule.origin,encounter=randomUUID();
 const enemy={id:'crawler',position:from,health:8,maxHealth:8,phase:'windup',until:2000,
  warning:{kind:'sweep',from,target:{x:from.x+1,y:from.y}}} as const;
 const first={encounter,enemy,serverAt:2000-rule.windup};
 const active=new ValveMotion();
 assert.equal(active.read(first,0,false)!.load,0);
 const half=active.read(first,875,false)!;
 assert.equal(half.load,.5);
 assert.ok(half.angle<0);
 const late=active.read(first,2200,false)!;
 assert.equal(late.load,1);
 assert.equal(late.stroke,0);
 const open={encounter,enemy:{...enemy,phase:'opening' as const,until:2000+rule.opening,warning:null},serverAt:2000};
 assert.ok(active.read(open,2200,false)!.angle<0);
 assert.ok(active.read(open,2399,false)!.angle>0);
 assert.equal(active.read(open,2440,false),undefined);
 assert.equal(active.read(first,0,true)!.angle,0);
 assert.equal(active.read(open,2200,true),undefined);
 active.read(first,0,false);
 assert.equal(active.read({...open,encounter:randomUUID()},2000,false),undefined);
 active.read(first,0,false);
 assert.equal(active.read({...open,impact:{kind:'bind',point:from,until:2400}},2000,false),undefined);
 assert.equal(active.read(open,2020,false),undefined);
});
