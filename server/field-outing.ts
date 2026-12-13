import {contactAmount} from '../src/game/field-contact.ts';
import {isFieldDressingAction} from '../src/game/field-dressing.ts';
import {interruptRepeater,readyRepeater,reloadRepeater,settleRepeater,spendRepeaterRound,type RepeaterMagazine} from '../src/game/hedgerow-repeater.ts';
import {SEWING_TABLE} from '../src/game/tailoring.ts';
import {isJerkinStationAction} from '../src/game/hedgehide-jerkin.ts';
import {isTrainingAction,trainingHealth,weaponRecovery} from '../src/game/adventurer-attributes.ts';
import {LODGING_BEDSIDE,LODGING_ROOM} from '../src/game/lodging.ts';
import {randomUUID} from 'node:crypto';
import {FieldStore,type FieldRecord,type FieldReceipt} from './field-store.ts';
import type {TownPosition} from './live-store.ts';
import {FIRST_AID_CHECKPOINT,type FieldRecoveryCheckpoint,type SharedFieldAction,type SharedFieldInput,type SharedFieldReply,type SharedFieldView} from '../src/game/shared-field.ts';
import {type PumpworksAction,type PumpworksPlace} from '../src/game/pumpworks.ts';
import {FORGE_STOP,PRACTICE_BELL,PUMPWORKS_ROOM,PUMPWORKS_SAFE_BENCH} from '../src/game/pumpworks-room.ts';
import {BOW_DRAW_SECONDS,BOW_STILL_RADIUS,BOW_TRACE_MS,equippedFieldWeapon,FIELD_WEAPONS,ROD_SWEEP_MS,STAFF_PULSE_MS,
 type BowDraw,type FieldWeapon} from '../src/game/field-weapons.ts';
import {braceForHopper,FIELD_IMPACT_MS,freshHopper,hopperLeash,hopperNotices,retreatHopper,inPracticeReach,patrolHopper,pushHopper,stepHopper,swingFieldWeapon} from '../src/game/pumpworks-chase.ts';
import {learnedReach} from '../src/game/weapon-practice.ts';
import {clearSegment,worlds,type Point} from '../src/game/world.ts';

const sharedTiming={windupSeconds:1.3,restSeconds:1.3};
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const stationFor:Partial<Record<Extract<SharedFieldAction,string>,{id:string;place:PumpworksPlace}>>={
 issue:{id:'pumpworks-locker',place:'locker'},'borrow-bow':{id:'pumpworks-locker',place:'locker'},
 oatcake:{id:'pumpworks-locker',place:'locker'},
 'borrow-staff':{id:'pumpworks-locker',place:'locker'},'borrow-blade':{id:'pumpworks-locker',place:'locker'},'borrow-vest':{id:'pumpworks-locker',place:'locker'},
 'prepare-bind':{id:'pumpworks-bench',place:'bench'},'prepare-ward':{id:'pumpworks-bench',place:'bench'},
 rest:{id:'pumpworks-bench',place:'bench'},rematch:{id:'pumpworks-bench',place:'bench'},
 wake:{id:'pumpworks-bench',place:'bed'},recover:{id:'pumpworks-cache',place:'cache'},'replace-satchel':{id:'pumpworks-bench',place:'bench'},
 report:{id:'pumpworks-report',place:'desk'},
 'exchange-padded':{id:'pumpworks-locker',place:'locker'},
 'repair-riveted':{id:FORGE_STOP.id,place:'forge'},'replace-riveted':{id:FORGE_STOP.id,place:'forge'},
 'start-forge':{id:FORGE_STOP.id,place:'forge'},'collect-forge':{id:FORGE_STOP.id,place:'forge'},
 'start-stamp':{id:FORGE_STOP.id,place:'forge'},'collect-stamp':{id:FORGE_STOP.id,place:'forge'},
 'start-plate':{id:FORGE_STOP.id,place:'forge'},'collect-plate':{id:FORGE_STOP.id,place:'forge'},
 'refit-plate':{id:FORGE_STOP.id,place:'forge'},
 'start-stormglass':{id:FORGE_STOP.id,place:'forge'},'collect-stormglass':{id:FORGE_STOP.id,place:'forge'},
 'start-repeater':{id:FORGE_STOP.id,place:'forge'},'collect-repeater':{id:FORGE_STOP.id,place:'forge'},
 'start-pike':{id:FORGE_STOP.id,place:'forge'},'collect-pike':{id:FORGE_STOP.id,place:'forge'},
 'start-maul':{id:FORGE_STOP.id,place:'forge'},'collect-maul':{id:FORGE_STOP.id,place:'forge'},
 'start-buckler':{id:FORGE_STOP.id,place:'forge'},'collect-buckler':{id:FORGE_STOP.id,place:'forge'},
 'start-lantern':{id:FORGE_STOP.id,place:'forge'},'collect-lantern':{id:FORGE_STOP.id,place:'forge'},
 'start-night-lantern':{id:FORGE_STOP.id,place:'forge'},'collect-night-lantern':{id:FORGE_STOP.id,place:'forge'},
 'use-night-lantern':{id:FORGE_STOP.id,place:'forge'},'use-original-lantern':{id:FORGE_STOP.id,place:'forge'},
};
type Draw={view:BowDraw;receipt:Omit<FieldReceipt,'message'>};
type Run={
 record:FieldRecord;inRoom:boolean;sequence:number;at:number;sentAt:number;recovery:FieldRecoveryCheckpoint|null;
 encounter:string|null;nextTurn:number;lastIntent?:{id:string;request:string;ok:boolean;message:string};
 hopper:SharedFieldView['hopper'];draw:Draw|null;impact:SharedFieldView['impact'];
 shot:SharedFieldView['shot'];sweep:SharedFieldView['sweep'];pulse:SharedFieldView['pulse'];
 magazine:RepeaterMagazine;practiceAt:number;message:string;
};
const trainingBench=worlds.workshop.stops.find(stop=>stop.id==='bench')!;
const where=(input:SharedFieldAction,position:TownPosition):PumpworksPlace|null=>{
 if(typeof input==='object')return 'elsewhere';
 if(isJerkinStationAction(input)||isFieldDressingAction(input))return position.room==='workshop'&&distance(position.position,SEWING_TABLE.point)<=1.4&&
  clearSegment('workshop',position.position,SEWING_TABLE.point,worlds.workshop)?'sewing-table':null;
 if(isTrainingAction(input))return position.room==='workshop'&&distance(position.position,trainingBench.point)<=1.4&&
  clearSegment('workshop',position.position,trainingBench.point,worlds.workshop)?'training':null;
 if(input==='wake'&&position.room==='lodging'){
  return distance(position.position,LODGING_BEDSIDE)<=1.4&&
   clearSegment('lodging',position.position,LODGING_BEDSIDE,LODGING_ROOM)?'bed':null;
 }
 const station=stationFor[input];
 if(!station)return 'elsewhere';
 const stop=PUMPWORKS_ROOM.stops.find(site=>site.id===station.id)!;
 return position.room==='pumpworks'&&distance(position.position,stop.point)<=1.4&&
   clearSegment('pumpworks',position.position,stop.point,PUMPWORKS_ROOM)?station.place:null;
};

const QUIET_FIELD_VIEW_MS=1000;

export class SharedField {
 private runs=new Map<string,Run>();
 private sequence=0;
 private store:FieldStore;private instance:string;
 constructor(store:FieldStore,instance:string){this.store=store;this.instance=instance;}
 inRoom(id:string){return this.runs.get(id)?.inRoom===true;}
 tickDue(id:string,now:number){
  const run=this.runs.get(id);
  if(!run?.inRoom||!run.record.state.cleared||run.recovery)return true;
  // The cleared room has no patrol to advance. Reload completion still publishes immediately.
  const reloadAt=run.magazine.reloadAt;
  return (reloadAt!==null&&reloadAt<=now)||now-run.sentAt>=QUIET_FIELD_VIEW_MS;
 }
 invalidate(id:string){this.runs.delete(id);}
 private nextSequence(run:Run){run.sequence=++this.sequence;}
 async get(id:string,position:TownPosition,now:number){
  let run=this.runs.get(id);
  if(!run){
   const record=await this.store.read(id);
   const recovery=!record.state.recovering?null:position.room==='lodging'?FIRST_AID_CHECKPOINT:
    position.room==='pumpworks'?{room:'pumpworks' as const,position:PUMPWORKS_SAFE_BENCH}:null;
   run={record,recovery,inRoom:false,sequence:0,at:now,sentAt:0,encounter:null,nextTurn:1,hopper:freshHopper(),
    draw:null,impact:null,shot:null,sweep:null,pulse:null,magazine:readyRepeater(),practiceAt:0,message:''};
   // A restart can load the last confirmed health and marks. The old motion
   // and any unconfirmed shot belonged to the retired process.
   if(record.state.fight)await this.commit(id,run,'retreat','arena',now);
   this.runs.set(id,run);
  }
  if(position.room==='pumpworks'&&!run.inRoom&&!run.record.state.recovering){
   run.inRoom=true;run.encounter=randomUUID();run.at=now;run.nextTurn=1;this.nextSequence(run);
  }
  return run;
 }
 private reset(run:Run,now:number,stay:boolean){
  run.inRoom=stay;run.at=now;run.encounter=stay?randomUUID():null;run.nextTurn=1;
  run.hopper=freshHopper();run.draw=null;run.impact=null;run.shot=null;run.sweep=null;run.pulse=null;
  run.lastIntent=undefined;run.practiceAt=0;this.nextSequence(run);
 }
 view(id:string,run:Run,now:number):SharedFieldView{
  this.nextSequence(run);
  return {
   playerId:id,serverInstance:this.instance,sequence:run.sequence,serverAt:now,inRoom:run.inRoom,
   encounter:run.encounter,nextTurn:run.nextTurn,state:run.record.state,hopper:run.hopper,
   draw:run.draw?.view??null,impact:run.impact&&run.impact.until>now?run.impact:null,
   shot:run.shot&&run.shot.until>now?run.shot:null,sweep:run.sweep&&run.sweep.until>now?run.sweep:null,
   pulse:run.pulse&&run.pulse.until>now?run.pulse:null,
   returnTo:run.recovery,practiceReadyAt:run.practiceAt,message:run.message,
   ...(run.inRoom&&run.record.state.repeater==='equipped'?{magazine:settleRepeater(run.magazine,now)}:{}),
  };
 }
 due(run:Run,now:number){
  // Recovering and cleared rooms have no moving target. Keep a quiet
  // checkpoint for reconnecting clients and send actual actions immediately.
  const still=run.record.state.recovering||run.record.state.cleared;
  const magazine=settleRepeater(run.magazine,now);
  const reloaded=magazine!==run.magazine;
  run.magazine=magazine;
  if(reloaded)run.message='Repeater loaded.';
  if(!reloaded&&now-run.sentAt<(still?QUIET_FIELD_VIEW_MS:100))return false;
  run.sentAt=now;return true;
 }
 async leave(id:string,now:number,stay=false){
  const run=this.runs.get(id);
  if(!run?.inRoom)return;
  if(run.record.state.fight)await this.commit(id,run,'retreat','arena',now);
  this.reset(run,now,stay);
  if(!stay)run.magazine=readyRepeater();
  return run;
 }
 private async commit(id:string,run:Run,action:PumpworksAction,place:PumpworksPlace,now:number,receipt?:Omit<FieldReceipt,'message'>){
  const changed=await this.store.apply(id,run.record,action,place,now,receipt);
  if(changed.ok){
   run.record=changed.record;
   run.message=changed.returnToBed?'First aid brought you to the workshop’s spare room. Get up when ready.':changed.message;
   if(changed.returnToBed)run.recovery=FIRST_AID_CHECKPOINT;
   else if(!run.record.state.recovering)run.recovery=null;
  }
  return changed;
 }
 async tick(id:string,position:TownPosition,now:number){
  const run=await this.get(id,position,now);
  if(!run.inRoom||position.room!=='pumpworks'||run.record.state.cleared||run.record.state.recovering)return run;
  const point=position.position;
  const dt=Math.min(.13,Math.max(0,(now-run.at)/1000));run.at=Math.max(run.at,now);
  if(run.record.state.fight&&!hopperLeash(point)){
   const retreat=retreatHopper(run.hopper);
   await this.leave(id,now,true);
   if(!run.record.state.fight)run.hopper=retreat;
   return run;
  }
  if(!run.record.state.fight){
   run.hopper=patrolHopper(run.hopper,dt);
   if(!run.hopper.returning&&hopperNotices(point,run.hopper.feet))await this.commit(id,run,'begin','arena',now);
  }
  if(run.record.state.fight&&dt>0){
   // Bound catch-up so a stalled service never skips an entire telegraph.
   const substeps=Math.ceil(dt/.055);
   for(let step=0;step<substeps&&run.record.state.fight;step++){
    const next=stepHopper(run.hopper,point,dt/substeps,run.record.state.fight.health,sharedTiming);
    if(next.impact){
     const contact=next.impact==='braced'?'guard':next.impact==='splash'?'splash-hit':'hit';
     const before=run.record.state;
     const decided=await this.commit(id,run,contact,'arena',now);
     if(decided.ok){
      const kind=contact==='guard'?'blocked':'damage';
      run.impact={kind,amount:contactAmount(kind,before,run.record.state),point,until:now+FIELD_IMPACT_MS};
      run.draw=null;
      if(contact!=='guard')run.magazine=interruptRepeater(run.magazine,now);
     }
     if(decided.ok&&decided.returnToBed){this.reset(run,now,false);return run;}
    }
    run.hopper=next.motion;
   }
  }
  if(run.draw){
   const draw=run.draw;
   if(!this.practiceOrFight(run,point,'bow')||distance(point,draw.view.from)>BOW_STILL_RADIUS){
    run.draw=null;
    run.message='Bow draw canceled. Stand still before shooting.';
   }else{
    draw.view.remaining-=dt;
    if(draw.view.remaining<=0){
     run.draw=null;
     await this.attack(id,run,point,'bow',draw.view.practice,now,draw.receipt);
    }
   }
  }
  return run;
 }
 private practiceOrFight(run:Run,point:Point,weapon:FieldWeapon){
  return run.record.state.fight?hopperLeash(point):inPracticeReach(point,weapon);
 }
 private async attack(id:string,run:Run,point:Point,weapon:FieldWeapon,practice:boolean,now:number,receipt:Omit<FieldReceipt,'message'>){
  const profile=FIELD_WEAPONS[weapon],marks=run.record.state.weaponPractice?.[weapon]??0;
  const target=practice?PRACTICE_BELL:run.hopper.feet;
  const reach=profile.reach+(practice?0:learnedReach(marks));
  const scale=Math.min(1,reach/Math.max(.001,distance(point,target)));
  const to={x:point.x+(target.x-point.x)*scale,y:point.y+(target.y-point.y)*scale};
  if(practice){
   run.message='The practice bell rang.';
   run.practiceAt=now+weaponRecovery(profile.cooldown,run.record.state.training);
   run.impact={kind:'bell',point:target,until:now+FIELD_IMPACT_MS};
  }else{
   const swing=swingFieldWeapon(run.hopper,point,weapon,marks,run.record.state.training);
   if(!swing)return false;
   if(swing.hit){
    const before=run.record.state;
    const result=await this.commit(id,run,swing.hit,'arena',now,receipt);
    if(!result.ok)return false;
    run.impact={kind:swing.hit,amount:contactAmount(swing.hit,before,run.record.state),point:target,until:now+FIELD_IMPACT_MS};
   }else{
    run.message=swing.deflected?'The shell deflected it.':swing.tooClose?'Too close for the pike. Step back.':'Out of reach. Move in when it opens.';
    run.impact={kind:swing.deflected?'shell':'miss',point:swing.deflected?target:to,until:now+FIELD_IMPACT_MS};
   }
   run.hopper=weapon==='staff'&&swing.hit==='counter'&&run.record.state.fight
    ?pushHopper(swing.motion,point):swing.motion;
  }
  if(weapon==='rod'||weapon==='blade'||weapon==='maul'||weapon==='pike')run.sweep={from:point,to,until:now+ROD_SWEEP_MS};
  else if(weapon==='bow'||weapon==='repeater')run.shot={from:point,to,until:now+BOW_TRACE_MS};
  else run.pulse={from:point,to,until:now+STAFF_PULSE_MS};
  return true;
 }
 async input(id:string,position:TownPosition,input:SharedFieldInput,now:number,connected:boolean):Promise<SharedFieldReply>{
  const run=connected&&position.room==='pumpworks'?await this.tick(id,position,now):await this.get(id,position,now);
  const reply=(ok:boolean,message:string,replayed?:true):SharedFieldReply=>({ok,message,...(replayed?{replayed}:{}),view:this.view(id,run,now)});
  // Wake receipts are already scoped to the owner. Keep their original stored shape.
  const requestBody=input.kind==='station'&&input.action==='wake'?
   {id:input.id,revision:input.revision,kind:input.kind,action:input.action}:input;
  const receipt={id:input.id,request:JSON.stringify(requestBody)};
  const known=run.record.receipts.find(saved=>saved.id===receipt.id);
  if(known)return known.request===receipt.request?reply(true,known.message,true):reply(false,'That request ID belongs to another field action.');
  const last=run.lastIntent;
  if(last?.id===receipt.id)return last.request===receipt.request?reply(last.ok,last.message,true):reply(false,'That request ID belongs to another field action.');
  if(input.revision!==run.record.state.revision)return reply(false,'The field record changed. Check your current position and try again.');
  if(input.kind==='station'){
   const place=where(input.action,position);
   if(!place)return reply(false,'Walk to the marked station first.');
   if(run.record.state.recovering&&input.action!=='wake')return reply(false,'Get up before using another station.');
   const result=await this.commit(id,run,input.action,place,now,receipt);
   if(result.ok&&(input.action==='wake'||input.action==='rest'||input.action==='rematch')){
    const message=run.message;this.reset(run,now,position.room==='pumpworks');run.message=message;
   }
   return reply(result.ok,result.message);
  }
  if(!connected||!run.inRoom||position.room!=='pumpworks'||input.encounter!==run.encounter||input.turn!==run.nextTurn||run.record.state.recovering)
   return reply(false,'That combat input expired. Check the current field view.');
  run.nextTurn++;
  const remember=(ok:boolean,message:string)=>{
   run.lastIntent={...receipt,ok,message};return reply(ok,message);
  };
  const point=position.position,state=run.record.state,weapon=equippedFieldWeapon(state);
  if(input.action==='brace'){
   const motion=state.fight?braceForHopper(run.hopper,point):null;
   if(!motion)return remember(false,'Brace when the hopper approaches.');
   run.draw=null;run.magazine=interruptRepeater(run.magazine,now);run.hopper=motion;return remember(true,'Braced.');
  }
  if(input.action==='eat'){
   if(!state.fight||!hopperLeash(point)||state.health>=trainingHealth(state.training))return remember(false,'Save your oatcake for a hurt resident in the chamber.');
   const healed=await this.commit(id,run,'eat','arena',now,receipt);
   if(healed.ok){run.draw=null;run.impact={kind:'heal',amount:contactAmount('heal',state,run.record.state),point,until:now+FIELD_IMPACT_MS};}
   return remember(healed.ok,healed.message);
  }
  if(input.action==='reload'){
   if(weapon!=='repeater')return remember(false,'Equip the repeater to reload.');
   const magazine=settleRepeater(run.magazine,now);
   const loading=reloadRepeater(magazine,now);
   if(loading===magazine)return remember(false,magazine.reloadAt===null?'All three slots are loaded.':'Reloading.');
   run.magazine=loading;
   return remember(true,'Reloading · keep moving.');
  }
  if(!weapon||run.draw||!this.practiceOrFight(run,point,weapon)||
   (state.fight?run.hopper.strikeCooldown>0||run.hopper.phase==='idle':now<run.practiceAt))
   return remember(false,'Move within reach and let your weapon reset.');
  if(weapon==='bow'){
   run.draw={view:{from:point,remaining:BOW_DRAW_SECONDS,practice:!state.fight},receipt};
   return remember(true,'Drawing bow.');
  }
  const magazine=weapon==='repeater'?spendRepeaterRound(run.magazine,now):run.magazine;
  if(!magazine)return remember(false,run.magazine.reloadAt!==null?'Reloading.':'Empty · reload the repeater.');
  const attacked=await this.attack(id,run,point,weapon,!state.fight,now,receipt);
  if(attacked)run.magazine=magazine;
  return remember(attacked,run.message);
 }
}
