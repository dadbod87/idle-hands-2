import {FIELD_WEAPONS,fieldReach} from '../src/game/field-weapons.ts';
import {SockReview} from '../src/game/sock-review.ts';
import {selectedFieldRation} from '../src/ui/lower-pumpworks.ts';
import {orchardFirstPreference} from '../src/ui/ration-preference.ts';
import {fieldTradePracticeSchema,practicedTrade,tradePracticeLabel,TRADE_PRACTICE_REPEAT_MS} from '../src/game/trade-practice.ts';
import {JERKIN_ORDER_MS,nextJerkinMend} from '../src/game/hedgehide-jerkin.ts';
import {trainingPoints,trainingAllocationSchema,reviseTraining} from '../src/game/adventurer-attributes.ts';
import {armorWearHint,fieldConditionReadout,fieldConditionWarning} from '../src/game/armor-condition.ts';
import {advanceWeaponPractice,lowerContactPractice,nextPumpworksPracticeBonus,LOWER_FIRST_CLEAR_PRACTICE_CAP,MAX_WEAPON_RANK,PUMPWORKS_TRAINING_MARKS,WEAPON_RANK_MARKS,weaponRank} from '../src/game/weapon-practice.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {FIELD_CUES,renderFieldCue} from '../src/audio/combat-cues.ts';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applyPumpworks,armorContactOutcome,resolveArmorContact,fieldMaterialCost,fieldArmor,equippedArmor,FIELD_HEALTH,freshPumpworks,pumpworksRecordSchema,PUMPWORKS_KEY,SATCHEL_RECOVERY_MS,readPumpworks,satchelExpired,savePumpworks,type PumpworksAction,type PumpworksPlace,type PumpworksState} from '../src/game/pumpworks.ts';
import {HOPPER_FEET,LOST_PROPERTY_SHELF,PRACTICE_BELL,PUMPWORKS_DOOR,PUMPWORKS_ENTRY,PUMPWORKS_ROOM} from '../src/game/pumpworks-room.ts';
import {braceForHopper,freshHopper,hopperLeash,hopperNotices,inPracticeReach,practiceReachHint,patrolHopper,pushHopper,stepHopper,swingAtHopper,swingFieldWeapon,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import {Session} from '../src/game/session.ts';
import {satchelShelfPath} from '../src/game/pumpworks-satchel-route.ts';
import {earnedWorkshopPrints,selectedWorkshopPrint} from '../src/game/workshop-print.ts';
import {canStand,clearSegment,routeTo} from '../src/game/world.ts';

function play(state:PumpworksState,action:PumpworksAction,at:PumpworksPlace){
 const result=applyPumpworks(state,action,at);
 if(!result.ok)assert.fail(result.message);
 return result.state;
}
function prepared(){
 return play(freshPumpworks(),'issue','locker');
}
test('The guided satchel path follows the bridge and lower walkway outside the hopper’s chamber',()=>{
 for(const start of [PUMPWORKS_ENTRY,{x:11.2,y:11.75},{x:14.8,y:14.4}]){
  const route=satchelShelfPath(start);
  assert.ok(route?.length);
  assert.deepEqual(route.at(-1),LOST_PROPERTY_SHELF.point);
  const session=new Session(undefined,undefined,true);
  session.enter('pumpworks',start);
  assert.equal(session.walkPath(route),true);
  for(let i=0;i<200&&session.path.length;i++){
   session.tick(50);
   assert.equal(hopperLeash(session.position),false);
  }
  assert.deepEqual(session.position,LOST_PROPERTY_SHELF.point);
  assert.equal(session.nearby()?.id,LOST_PROPERTY_SHELF.id);
  assert.equal(session.takeArrival(),undefined);
 }
 assert.equal(satchelShelfPath(HOPPER_FEET),null);
 assert.equal(satchelShelfPath({x:8,y:6}),null);
});
test('Lost property offers one fixed recovery window and an empty replacement at the deadline',()=>{
 const now=Date.UTC(2026,10,30,16);
 const preparedFight=play(prepared(),'begin','arena');
 const defeated=applyPumpworks({...preparedFight,health:1},'hit','arena',now);
 if(!defeated.ok)assert.fail(defeated.message);
 const due=now+SATCHEL_RECOVERY_MS;
 assert.equal(defeated.state.satchelRecoverBy,due);
 const awake=play(defeated.state,'wake','bed');
 assert.equal(satchelExpired(awake,due-1),false);
 assert.equal(satchelExpired(awake,due),true);
 const recovered=applyPumpworks(awake,'recover','cache',due-1);
 if(!recovered.ok)assert.fail(recovered.message);
 assert.equal(recovered.state.oatcake,'packed');
 assert.equal(recovered.state.satchelRecoverBy,undefined);
 assert.equal(applyPumpworks(awake,'recover','cache',due).ok,false);
 assert.equal(applyPumpworks(awake,'replace-satchel','cache',due).ok,false);
 assert.equal(applyPumpworks(awake,'replace-satchel','bench',due-1).ok,false);
 const replacement=applyPumpworks(awake,'replace-satchel','bench',due);
 if(!replacement.ok)assert.fail(replacement.message);
 assert.equal(replacement.state.oatcake,'used');
 assert.equal(replacement.state.rod,'equipped');
 assert.equal(replacement.state.satchelRecoverBy,undefined);
 assert.equal(applyPumpworks(replacement.state,'replace-satchel','bench',due).ok,false);
 const legacy={...awake,satchelRecoverBy:undefined};
 assert.equal(applyPumpworks(legacy,'recover','cache',due+100_000).ok,true);
 const unissued={...awake,oatcake:'unissued' as const};
 assert.equal(applyPumpworks(unissued,'oatcake','locker',due).ok,false);
 const empty=applyPumpworks(unissued,'replace-satchel','bench',due);
 if(!empty.ok)assert.fail(empty.message);
 assert.equal(empty.state.oatcake,'unissued');
 assert.equal(play(empty.state,'oatcake','locker').oatcake,'packed');
 const secondFall=applyPumpworks({...awake,health:1,fight:{health:5}},'hit','arena',now+5000);
 assert.ok(secondFall.ok);
 assert.equal(secondFall.state.satchelRecoverBy,due);
});
test('The first inspection earns the short blade and its practice stays separate from Rodwork',()=>{
 const first=prepared();
 assert.equal(applyPumpworks(first,'borrow-blade','locker').ok,false);
 let state=play(first,'begin','arena');
 for(let hit=0;hit<3;hit++)state=play(state,'counter','arena');
 assert.equal(applyPumpworks(state,'borrow-blade','locker').ok,false);
 state=play(state,'report','desk');
 assert.equal(applyPumpworks(state,'borrow-blade','elsewhere').ok,false);
 state=play(state,'borrow-blade','locker');
 assert.equal(state.blade,'equipped');
 assert.equal(state.rod,'packed');
 assert.equal(applyPumpworks(state,'borrow-blade','locker').ok,false);
 const trained=play(play(play(state,'rematch','bench'),'begin','arena'),'strike','arena');
 assert.deepEqual(trained.fight,{health:7});
 assert.deepEqual(trained.weaponPractice,{rod:6,blade:1});
 assert.equal(applyPumpworks(trained,'pack-blade','elsewhere').ok,false);
 const packed=play(play(trained,'retreat','arena'),'pack-blade','elsewhere');
 assert.equal(packed.blade,'packed');
 assert.equal(play(packed,'equip-blade','elsewhere').blade,'equipped');
});
test('The hopper can chase an unarmed resident, and only equipped strikes damage it',()=>{
 const initial=freshPumpworks();
 assert.equal(applyPumpworks(initial,'issue','arena').ok,false);
 assert.equal(applyPumpworks(initial,'equip','elsewhere').ok,false);
 const surprised=play(initial,'begin','arena');
 assert.equal(applyPumpworks(surprised,'strike','arena').ok,false);
 let state=play(prepared(),'begin','arena');
 assert.equal(applyPumpworks(state,'pack','elsewhere').ok,false);
 assert.equal(applyPumpworks(state,'strike','bench').ok,false);
 state=play(state,'strike','arena');
 assert.deepEqual(state.fight,{health:8});
 assert.equal(state.health,FIELD_HEALTH);
 state=play(state,'guard','arena');
 assert.equal(state.health,7);
 state=play(state,'counter','arena');
 assert.deepEqual(state.fight,{health:4});
 state=play(state,'counter','arena');
 assert.equal(state.cleared,true);
 const rights={marigold:false,woodland:false,pond:false,pumpworks:state.reported};
 assert.equal(selectedWorkshopPrint('pumpworks-seal',null,rights),null);
 state=play(state,'report','desk');
 assert.deepEqual(earnedWorkshopPrints(null,{...rights,pumpworks:state.reported}),['pumpworks-seal']);
 assert.equal(state.reported,true);
 assert.equal(applyPumpworks(state,'report','desk').ok,false);
 assert.equal(applyPumpworks(state,'begin','arena').ok,false);
});
test('Real-time impacts can cause a return to bed and the lost satchel has one safe recovery',()=>{
 let state=play(prepared(),'begin','arena');
 state=play(play(state,'hit','arena'),'hit','arena');
 const defeat=applyPumpworks(state,'hit','arena');
 if(!defeat.ok)assert.fail(defeat.message);
 assert.equal(defeat.returnToBed,true);
 state=defeat.state;
 assert.equal(state.health,0);
 assert.equal(state.satchel,'at-pump');
 assert.equal(applyPumpworks(state,'recover','cache').ok,false);
 assert.equal(applyPumpworks(state,'wake','bench').ok,false);
 state=play(state,'wake','bed');
 assert.equal(state.health,FIELD_HEALTH);
 assert.equal(state.fight,null);
 state=play(state,'recover','cache');
 assert.equal(state.satchel,'carried');
 assert.equal(applyPumpworks(state,'recover','cache').ok,false);
 state=play(state,'begin','arena');
 state=play(state,'hit','arena');
 state=play(state,'retreat','arena');
 assert.equal(state.health,5);
 state=play(state,'rest','bench');
 assert.equal(state.health,FIELD_HEALTH);
});
test('Pumpworks saves keep unrelated, stale, and corrupted records untouched',()=>{
 const data=new Map<string,string>([['ih2:workshop:v2','existing work']]);
 const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value);}};
 assert.equal(savePumpworks(storage,null,'issue','locker').ok,true);
 const borrowed=data.get(PUMPWORKS_KEY)!;
 const first=readPumpworks(storage);
 if(!first.ok)assert.fail(first.message);
 assert.equal(first.state.rod,'equipped');
 assert.equal(first.state.oatcake,'packed');
 assert.equal(first.state.satchel,'carried');
 assert.equal(first.state.revision,1);
 assert.equal(savePumpworks(storage,borrowed,'issue','locker').ok,false);
 assert.equal(savePumpworks(storage,null,'pack','elsewhere').ok,false);
 assert.equal(data.get(PUMPWORKS_KEY),borrowed);
 assert.equal(savePumpworks({...storage,setItem:()=>{throw Error('quota');}},borrowed,'pack','elsewhere').ok,false);
 assert.equal(data.get(PUMPWORKS_KEY),borrowed);
 const legacy={...first.state,rod:'packed' as const};
 data.set(PUMPWORKS_KEY,JSON.stringify(legacy));
 assert.equal(savePumpworks(storage,JSON.stringify(legacy),'equip','elsewhere').ok,true);
 data.set(PUMPWORKS_KEY,'damaged');
 assert.equal(readPumpworks(storage).ok,false);
 assert.equal(savePumpworks(storage,'damaged','issue','locker').ok,false);
 assert.equal(data.get(PUMPWORKS_KEY),'damaged');
 assert.equal(data.get('ih2:workshop:v2'),'existing work');
});
test('All Pumpworks stations are reachable and the canal requires its footbridge',()=>{
 const local=new Session(undefined,[PUMPWORKS_DOOR],true);
 assert.ok(local.approach(PUMPWORKS_DOOR.id));
 local.enter('pumpworks',PUMPWORKS_ENTRY);
 for(const stop of PUMPWORKS_ROOM.stops){
  assert.ok(canStand('pumpworks',stop.point,PUMPWORKS_ROOM),stop.id);
  assert.ok(routeTo('pumpworks',PUMPWORKS_ENTRY,stop.point,PUMPWORKS_ROOM).length,stop.id);
 }
 assert.equal(clearSegment('pumpworks',{x:5,y:8},{x:14,y:8},PUMPWORKS_ROOM),false);
 assert.equal(clearSegment('pumpworks',{x:5,y:11.5},{x:14,y:11.5},PUMPWORKS_ROOM),true);
 assert.equal(canStand('pumpworks',PUMPWORKS_ENTRY),false);
 const remote=new Session();
 assert.throws(()=>remote.enter('pumpworks'));
 assert.equal(remote.stops.some(s=>s.id===PUMPWORKS_DOOR.id),false);
 assert.equal(new Session(local.save()).room,'square');
 assert.equal(new Session(local.save(),undefined,true).room,'pumpworks');
});

test('An oatcake heals once, never at full health, and waits with a lost satchel',()=>{
 let state=play(prepared(),'begin','arena');
 assert.equal(applyPumpworks(state,'eat','arena').ok,false);
 state=play(state,'hit','arena');
 const warning=state.fight;
 state=play(state,'eat','arena');
 assert.equal(state.health,FIELD_HEALTH);
 assert.equal(state.oatcake,'used');
 assert.deepEqual(state.fight,warning);
 assert.equal(applyPumpworks(state,'eat','arena').ok,false);
 assert.equal(applyPumpworks(state,'oatcake','locker').ok,false);
 let old=play(prepared(),'begin','arena');
 old=play(play(play(old,'hit','arena'),'hit','arena'),'hit','arena');
 old=play(old,'wake','bed');
 old=play(play(old,'begin','arena'),'hit','arena');
 assert.equal(old.satchel,'at-pump');
 assert.equal(applyPumpworks(old,'eat','arena').ok,false);
 const {oatcake,...legacy}=prepared();
 const storage={getItem:()=>JSON.stringify(legacy)};
 const decoded=readPumpworks(storage);
 if(!decoded.ok)assert.fail(decoded.message);
 assert.equal(decoded.state.oatcake,'unissued');
 assert.equal(play(decoded.state,'oatcake','locker').oatcake,'packed');
});

function untilPhase(start:HopperMotion,player:{x:number;y:number},phase:HopperMotion['phase'],enemyHealth=9){
 let motion=start;
 const impacts:string[]=[];
 for(let i=0;i<240&&motion.phase!==phase;i++){
  const next=stepHopper(motion,player,.025,enemyHealth);
  motion=next.motion;
  if(next.impact)impacts.push(next.impact);
 }
 assert.equal(motion.phase,phase);
 return {motion,impacts};
}
test('The real-time hopper notices, follows, and locks its lunge to a dodgeable line',()=>{
 const player={x:13.7,y:10};
 assert.equal(hopperNotices({x:10,y:10}),false);
 assert.equal(hopperNotices(player),true);
 const started=stepHopper(freshHopper(),player,.04).motion;
 const moved=stepHopper(started,player,.04).motion;
 assert.ok(moved.feet.x<started.feet.x);
 const windup=untilPhase(moved,player,'windup').motion;
 assert.deepEqual(windup.aim,player);
 const sidestep={x:13.8,y:11.8};
 const dodge=untilPhase(windup,sidestep,'recover');
 assert.deepEqual(dodge.impacts,[]);
 assert.deepEqual(dodge.motion.feet,player);
 const stationary=untilPhase(windup,player,'recover');
 assert.deepEqual(stationary.impacts,['hit']);
 const guard=braceForHopper(windup,player)!;
 assert.equal(braceForHopper(guard,player),null);
 assert.deepEqual(untilPhase(guard,player,'recover').impacts,['braced']);
 const retreat=stepHopper(windup,{x:11.5,y:12},.04);
 assert.equal(retreat.motion.phase,'idle');
 assert.equal(retreat.impact,null);
});
test('Swings need reach and gear, have a cooldown, and deal more after a lunge',()=>{
 const player={x:15,y:9};
 const windup=untilPhase(freshHopper(),player,'windup').motion;
 const recover=untilPhase(windup,player,'recover').motion;
 assert.equal(swingAtHopper(recover,player,false),null);
 const miss=swingAtHopper(recover,{x:13,y:5},true)!;
 assert.equal(miss.hit,null);
 assert.equal(swingAtHopper(miss.motion,player,true),null);
 const shell=swingAtHopper(windup,windup.feet,true)!;
 assert.equal(shell.hit,null);
 assert.equal(shell.deflected,true);
 const counter=swingAtHopper(recover,player,true)!;
 assert.equal(counter.hit,'counter');
 const followup=swingAtHopper({...counter.motion,strikeCooldown:0},player,true);
 assert.equal(followup?.hit,'strike');
 const nextOpening=untilPhase(untilPhase(counter.motion,player,'windup',4).motion,player,'recover',4);
 assert.equal(swingAtHopper(nextOpening.motion,player,true)?.hit,'counter');
});

test('Combat cues are short, bounded and silent at their endpoints',()=>{
 const clips=FIELD_CUES.map(cue=>renderFieldCue(cue,22050));
 for(const clip of clips){
  assert.ok(clip.length<4000);
  assert.equal(Math.abs(clip[0]),0);
  assert.equal(Math.abs(clip.at(-1)!),0);
  assert.ok(clip.every(sample=>Number.isFinite(sample)&&Math.abs(sample)<.2));
  assert.ok(clip.some(sample=>Math.abs(sample)>.01));
 }
 assert.notDeepEqual(clips[0],clips[1]);
});

test('A tired hopper alternates wider splashes with lunges and rewards backing out of the ring',()=>{
 const player={x:15,y:9};
 const windup=untilPhase(freshHopper(),player,'windup',3).motion;
 assert.equal(windup.pattern,'splash');
 assert.deepEqual(windup.aim,windup.feet);
 const sidestep={x:14.75,y:10};
 assert.deepEqual(untilPhase(windup,sidestep,'recover',3).impacts,['splash']);
 const out={x:13.2,y:9};
 const dodge=untilPhase(windup,out,'recover',3);
 assert.deepEqual(dodge.impacts,[]);
 assert.equal(untilPhase(dodge.motion,player,'windup',3).motion.pattern,'lunge');
 const hurt=play(play(prepared(),'begin','arena'),'splash-hit','arena');
 assert.equal(hurt.health,6);
});

test('The visible patrol stays on dry chamber floor and senses from the hopper’s actual feet',()=>{
 const boundary={x:12.8,y:11.9};
 assert.equal(hopperNotices(boundary),false);
 assert.equal(inPracticeReach(PRACTICE_BELL),true);
 assert.equal(hopperLeash(PRACTICE_BELL),false);
 assert.equal(inPracticeReach(HOPPER_FEET),false);
 let patrol=freshHopper(),notices=false;
 assert.deepEqual(patrol.feet,HOPPER_FEET);
 for(let i=0;i<192;i++){
  patrol=patrolHopper(patrol,.05);
  assert.equal(patrol.phase,'idle');
  assert.equal(hopperLeash(patrol.feet),true);
  assert.equal(canStand('pumpworks',patrol.feet,PUMPWORKS_ROOM),true);
  assert.equal(hopperNotices(PUMPWORKS_ENTRY,patrol.feet),false);
  if(hopperNotices(boundary,patrol.feet)){
   notices=true;
   const chasing=stepHopper(patrol,boundary,.05).motion;
   assert.equal(chasing.phase,'chase');
   assert.deepEqual(chasing.feet,patrol.feet);
  }
 }
 assert.equal(notices,true);
 assert.ok(Math.hypot(patrol.feet.x-HOPPER_FEET.x,patrol.feet.y-HOPPER_FEET.y)<.01);
});

test('A rematch starts only from the dry bench after reporting and keeps the earned seal',()=>{
 const clear=(state:PumpworksState)=>{
  const going=play(state,'begin','arena');
  return play(play(play(going,'counter','arena'),'counter','arena'),'counter','arena');
 };
 const finished=clear(prepared());
 assert.equal(applyPumpworks(finished,'rematch','bench').ok,false);
 const stamp=play(finished,'report','desk');
 const {rematch:priorField,...old}=stamp;
 assert.equal(priorField,false);
 let raw=JSON.stringify(old);
 const storage={getItem:()=>raw,setItem:(_key:string,value:string)=>{raw=value;}};
 const before=readPumpworks(storage);
 if(!before.ok)assert.fail(before.message);
 assert.equal(before.state.rematch,false);
 assert.equal(applyPumpworks(before.state,'rematch','arena').ok,false);
 const ready=savePumpworks(storage,raw,'rematch','bench');
 if(!ready.ok)assert.fail(ready.message);
 assert.equal(ready.state.reported,true);
 assert.equal(ready.state.rematch,true);
 assert.equal(ready.state.cleared,false);
 assert.equal(ready.state.health,FIELD_HEALTH);
 assert.equal(ready.state.oatcake,stamp.oatcake);
 assert.equal(ready.state.satchel,stamp.satchel);
 assert.equal(ready.state.rod,stamp.rod);
 assert.equal(savePumpworks(storage,raw,'rematch','bench').ok,false);
 const result=clear(ready.state);
 assert.equal(result.reported,true);
 assert.equal(result.rematch,false);
 assert.equal(result.cleared,true);
 assert.equal(applyPumpworks(result,'report','desk').ok,false);
});

test('The bow is obtained once, swaps the active hand, and deals less opening damage at longer reach',()=>{
 const kit=prepared();
 const {bow:legacyBow,...legacy}=kit;
 assert.equal(legacyBow,'unissued');
 const old=readPumpworks({getItem:()=>JSON.stringify(legacy)});
 if(!old.ok)assert.fail(old.message);
 assert.equal(old.state.rod,'equipped');
 assert.equal(old.state.bow,'unissued');
 assert.equal(applyPumpworks(old.state,'borrow-bow','arena').ok,false);
 const bow=play(old.state,'borrow-bow','locker');
 assert.equal(bow.rod,'packed');
 assert.equal(bow.bow,'equipped');
 assert.equal(applyPumpworks(bow,'borrow-bow','locker').ok,false);
 const swap=play(bow,'equip','elsewhere');
 assert.equal(swap.rod,'equipped');
 assert.equal(swap.bow,'packed');
 assert.equal(play(swap,'equip-bow','elsewhere').rod,'packed');
 const fight=play(bow,'begin','arena');
 assert.equal(applyPumpworks(fight,'equip','elsewhere').ok,false);
 const counter=play(fight,'counter','arena');
 assert.deepEqual(counter.fight,{health:6});
 const holding={...freshHopper(),feet:{x:16,y:8},phase:'recover' as const};
 const atRange={x:14,y:9};
 assert.equal(swingFieldWeapon(holding,atRange,'rod')?.hit,null);
 const fired=swingFieldWeapon(holding,atRange,'bow')!;
 assert.equal(fired.hit,'counter');
 assert.equal(swingFieldWeapon(fired.motion,atRange,'bow'),null);
 assert.equal(swingFieldWeapon({...holding,phase:'windup'},atRange,'bow')?.deflected,true);
});

test('Padded armor protects the resident independently of the equipped weapon',()=>{
 const kit=prepared();
 const {vest:priorVest,...legacy}=kit;
 assert.equal(priorVest,'unissued');
 const old=readPumpworks({getItem:()=>JSON.stringify(legacy)});
 if(!old.ok)assert.fail(old.message);
 assert.equal(old.state.vest,'unissued');
 assert.equal(applyPumpworks(old.state,'borrow-vest','arena').ok,false);
 let ready=play(old.state,'borrow-vest','locker');
 assert.equal(ready.rod,'equipped');
 assert.equal(applyPumpworks(ready,'borrow-vest','locker').ok,false);
 ready=play(ready,'borrow-bow','locker');
 assert.equal(ready.vest,'equipped');
 assert.equal(ready.bow,'equipped');
 const armed=play(ready,'begin','arena');
 assert.equal(applyPumpworks(armed,'pack-vest','elsewhere').ok,false);
 assert.equal(play(armed,'hit','arena').health,6);
 assert.equal(play(armed,'splash-hit','arena').health,7);
 assert.equal(play(armed,'guard','arena').health,7);
 const without=play(play(ready,'pack-vest','elsewhere'),'begin','arena');
 assert.equal(without.bow,'equipped');
 assert.equal(play(without,'hit','arena').health,5);
});

test('Kerchief dyes and hiding the clothing layer never change armor, weapon, or health',()=>{
 const kit=prepared();
 const {kerchief:priorLook,...legacy}=kit;
 assert.equal(priorLook,'none');
 const old=readPumpworks({getItem:()=>JSON.stringify(legacy)});
 if(!old.ok)assert.fail(old.message);
 assert.equal(old.state.kerchief,'none');
 const protectedGear=play(play(old.state,'borrow-vest','locker'),'borrow-bow','locker');
 const indigo=play(protectedGear,'kerchief-indigo','elsewhere');
 assert.equal(indigo.vest,'equipped');
 assert.equal(indigo.bow,'equipped');
 assert.equal(indigo.kerchief,'indigo');
 assert.equal(indigo.health,protectedGear.health);
 assert.equal(applyPumpworks(indigo,'kerchief-indigo','elsewhere').ok,false);
 const fighting=play(indigo,'begin','arena');
 assert.equal(applyPumpworks(fighting,'kerchief-fern','elsewhere').ok,false);
 assert.equal(play(fighting,'hit','arena').health,6);
 const off=play(indigo,'kerchief-none','elsewhere');
 assert.equal(off.kerchief,'none');
 assert.equal(off.kerchiefDye,'indigo');
 assert.equal(off.vest,'equipped');
 const packed=play(off,{dye:'clay',wear:false,tie:'wrap'},'elsewhere');
 assert.equal(packed.kerchief,'none');
 assert.equal(packed.kerchiefDye,'clay');
 const restored=readPumpworks({getItem:()=>JSON.stringify(packed)});
 if(!restored.ok)assert.fail(restored.message);
 assert.equal(restored.state.kerchiefDye,'clay');
 assert.equal(restored.state.kerchiefTie,'wrap');
 const dressed=play(restored.state,'kerchief-clay','elsewhere');
 assert.equal(dressed.kerchief,'clay');
 assert.equal(dressed.vest,'equipped');
 assert.equal(dressed.bow,'equipped');
});

test('The staff trades opening damage for space and a push stays on chamber floor',()=>{
 const withStaff=play(play(prepared(),'borrow-bow','locker'),'borrow-staff','locker');
 assert.equal(withStaff.rod,'packed');
 assert.equal(withStaff.bow,'packed');
 assert.equal(withStaff.staff,'equipped');
 assert.equal(play(withStaff,'equip','elsewhere').staff,'packed');
 const armed=play(withStaff,'begin','arena');
 assert.deepEqual(play(armed,'counter','arena').fight,{health:7});
 const enemy={...freshHopper(),feet:{x:16,y:8},phase:'recover' as const};
 const resident={x:14,y:9};
 const pushed=pushHopper(enemy,resident);
 assert.ok(Math.hypot(pushed.feet.x-enemy.feet.x,pushed.feet.y-enemy.feet.y)>.85);
 assert.equal(pushed.phase,enemy.phase);
 const ledge={...enemy,feet:{x:19,y:4.5}};
 const bounded=pushHopper(ledge,{x:18,y:5});
 assert.equal(hopperLeash(bounded.feet),true);
 assert.equal(canStand('pumpworks',bounded.feet,PUMPWORKS_ROOM),true);
});


test('Breeze spells are prepared upstairs and removing Intelligence restores the default',()=>{
 const staff=play(prepared(),'borrow-staff','locker');
 const live={connected:true as const,earnedTraining:1};
 assert.equal(staff.staffSpell,undefined);
 assert.equal(applyPumpworks(staff,'prepare-bind','bench',0,live).ok,false);
 const trained=applyPumpworks(staff,'train-intelligence','training',0,live);
 assert.ok(trained.ok);
 assert.equal(applyPumpworks(trained.state,'prepare-bind','elsewhere',0,live).ok,false);
 const bound=applyPumpworks(trained.state,'prepare-bind','bench',0,live);
 assert.ok(bound.ok);
 const loaded=pumpworksRecordSchema.parse(JSON.parse(JSON.stringify(bound.state)));
 assert.equal(loaded.staffSpell,'bind');
 assert.equal(loaded.staff,'equipped');
 assert.equal(applyPumpworks(loaded,'prepare-bind','bench',0,live).ok,false);
 const ward=applyPumpworks(loaded,'prepare-ward','bench',0,live);
 assert.ok(ward.ok);
 assert.equal(ward.state.staffSpell,undefined);
 const untrained=applyPumpworks(loaded,'untrain-intelligence','training',0,live);
 assert.ok(untrained.ok);
 assert.equal(untrained.state.staffSpell,undefined);
 assert.match(untrained.message,/Ward/);
});

test('The forge owns one timed practice blank and two vests cannot stack',()=>{
 const start=Date.UTC(2026,10,25,18);
 const at=(state:PumpworksState,action:PumpworksAction,place:PumpworksPlace,now:number)=>{
  const result=applyPumpworks(state,action,place,now);
  if(!result.ok)assert.fail(result.message);
  return result.state;
 };
 assert.equal(applyPumpworks(freshPumpworks(),'start-forge','forge',start).ok,false);
 const loan=play(play(prepared(),'borrow-vest','locker'),'borrow-bow','locker');
 assert.equal(applyPumpworks(loan,'start-forge','elsewhere',start).ok,false);
 const order=at(loan,'start-forge','forge',start);
 assert.deepEqual(order.forge,{startedAt:start,readyAt:start+FORGE_ORDER_MS,phase:'working'});
 assert.equal(applyPumpworks(order,'start-forge','forge',start+1).ok,false);
 assert.equal(applyPumpworks(order,'collect-forge','forge',start+FORGE_ORDER_MS-1).ok,false);
 assert.equal(applyPumpworks(order,'collect-forge','elsewhere',start+FORGE_ORDER_MS).ok,false);
 const finished=at(order,'collect-forge','forge',start+FORGE_ORDER_MS);
 assert.equal(equippedArmor(finished),'riveted');
 assert.equal(fieldArmor(finished),1);
 assert.equal(finished.vest,'packed');
 assert.equal(finished.bow,'equipped');
 assert.equal(applyPumpworks(finished,'collect-forge','forge',start+FORGE_ORDER_MS).ok,false);
 const rival=play(finished,'equip-vest','elsewhere');
 assert.equal(equippedArmor(rival),'padded');
 assert.equal(rival.forge!.phase,'packed');
 const restored=readPumpworks({getItem:()=>JSON.stringify(rival)});
 if(!restored.ok)assert.fail(restored.message);
 const preparedFight=play(play(restored.state,'equip-riveted','elsewhere'),'begin','arena');
 assert.equal(play(preparedFight,'hit','arena').health,6);
 assert.equal(applyPumpworks(preparedFight,'equip-vest','elsewhere').ok,false);
 assert.equal(preparedFight.satchel,loan.satchel);
 const faked={...finished,vest:'equipped'};
 assert.equal(readPumpworks({getItem:()=>JSON.stringify(faked)}).ok,false);
});


test('Successful use advances only the equipped skill and Pumpworks tops out below mastery',()=>{
 const starter=play(freshPumpworks(),'issue','locker');
 const fight=play(starter,'begin','arena');
 const first=play(fight,'counter','arena');
 const second=play(first,'counter','arena');
 assert.equal(first.weaponPractice?.rod,2);
 assert.equal(second.weaponPractice?.rod,4);
 assert.equal(second.fight?.health,1);
 assert.equal(weaponRank(second.weaponPractice!.rod!),1);
 assert.equal(second.weaponPractice?.bow,undefined);
 assert.equal(applyPumpworks(second,'strike','bench').ok,false);
 const lethal=play(second,'strike','arena');
 assert.equal(lethal.weaponPractice?.rod,5);
 const bow=play(play(play(lethal,'report','desk'),'borrow-bow','locker'),'rematch','bench');
 const trainedBow=play(play(bow,'begin','arena'),'counter','arena');
 assert.deepEqual(trainedBow.weaponPractice,{rod:5,bow:2});
 const rankTwo=play({...fight,weaponPractice:{rod:WEAPON_RANK_MARKS[2]}},'counter','arena');
 assert.equal(rankTwo.fight?.health,4);
 const open={...freshHopper(),phase:'recover',feet:HOPPER_FEET} as const;
 const atEdge={x:HOPPER_FEET.x+1.9,y:HOPPER_FEET.y};
 assert.equal(swingFieldWeapon(open,atEdge,'rod',WEAPON_RANK_MARKS[2])?.hit,null);
 assert.equal(swingFieldWeapon(open,atEdge,'rod',WEAPON_RANK_MARKS[3])?.hit,'counter');
 const atLimit=play({...fight,weaponPractice:{rod:PUMPWORKS_TRAINING_MARKS-1}},'counter','arena');
 assert.equal(atLimit.weaponPractice?.rod,PUMPWORKS_TRAINING_MARKS);
 assert.deepEqual(play(atLimit,'strike','arena').weaponPractice,atLimit.weaponPractice);
 assert.equal(weaponRank(PUMPWORKS_TRAINING_MARKS),4);
 assert.equal(weaponRank(WEAPON_RANK_MARKS[MAX_WEAPON_RANK]!),10);
 for(let index=2;index<WEAPON_RANK_MARKS.length;index++){
  assert.ok(WEAPON_RANK_MARKS[index]!-WEAPON_RANK_MARKS[index-1]!>WEAPON_RANK_MARKS[index-1]!-WEAPON_RANK_MARKS[index-2]!);
 }
});


test('Vest finishes follow the individual owned piece and leave protection and cloth untouched',()=>{
 const arm=play(prepared(),'borrow-vest','locker');
 const look=play(arm,{dye:'fern',wear:true,tie:'wrap'},'elsewhere');
 const change={armor:'padded',finish:'blackberry'} as const;
 const custom=play(look,change,'elsewhere');
 assert.equal(fieldArmor(custom),fieldArmor(look));
 assert.equal(custom.kerchief,'fern');
 assert.equal(custom.kerchiefTie,'wrap');
 const packed=play(custom,'pack-vest','elsewhere');
 assert.equal(fieldArmor(packed),0);
 assert.deepEqual(packed.armorFinishes,{padded:'blackberry'});
 assert.deepEqual(play(packed,'equip-vest','elsewhere').armorFinishes,packed.armorFinishes);
 assert.equal(applyPumpworks(prepared(),change,'elsewhere').ok,false);
 assert.equal(applyPumpworks(custom,change,'elsewhere').ok,false);
 assert.equal(applyPumpworks(custom,{armor:'riveted',finish:'dusk'},'elsewhere').ok,false);
 const fighting=play(custom,'begin','arena');
 assert.equal(applyPumpworks(fighting,{armor:'padded',finish:'dusk'},'elsewhere').ok,false);
});

test('earned Strength changes rest and ration capacity, and Dexterity changes only weapon recovery',()=>{
 const first=applyPumpworks(prepared(),'train-strength','training',0,{earnedTraining:2});
 if(!first.ok)assert.fail(first.message);
 const second=applyPumpworks(first.state,'train-strength','training',0,{earnedTraining:2});
 if(!second.ok)assert.fail(second.message);
 assert.equal(second.state.health,FIELD_HEALTH);
 const rested=play(second.state,'rest','bench');
 assert.equal(rested.health,10);
 assert.equal(pumpworksRecordSchema.safeParse({...rested,training:undefined}).success,false);
 const fight=play({...rested,health:9},'begin','arena');
 assert.equal(play(fight,'eat','arena').health,10);
 const motion={...freshHopper(),phase:'chase' as const};
 const base=swingFieldWeapon(motion,HOPPER_FEET,'rod',0)!;
 const quick=swingFieldWeapon(motion,HOPPER_FEET,'rod',0,{strength:0,dexterity:2})!;
 assert.equal(base.motion.strikeCooldown,.460);
 assert.equal(quick.motion.strikeCooldown,.414);
 assert.deepEqual({...quick,motion:{...quick.motion,strikeCooldown:.460}},base);
});

test('A collected Collector gauge opens one more allocation while attributes retain two tiers',()=>{
 assert.equal(trainingPoints(true,true),2);
 const earned=trainingPoints(true,true,true);
 assert.equal(earned,3);
 const allocation={strength:2,dexterity:0,intelligence:0};
 assert.equal(reviseTraining(allocation,'train-strength',earned),null);
 assert.deepEqual(reviseTraining(allocation,'train-intelligence',earned),{...allocation,intelligence:1});
 assert.equal(trainingAllocationSchema.safeParse({strength:2,dexterity:2,intelligence:0}).success,false);
});

test('Combat condition warns only on a change to worn or broken',()=>{
 assert.equal(fieldConditionReadout(undefined,0).text,'No vest');
 const usable=fieldConditionReadout({current:11,ceiling:40},1);
 const worn=fieldConditionReadout({current:10,ceiling:40},1);
 const broken=fieldConditionReadout({current:0,ceiling:40},0);
 assert.equal(usable.text,'Vest 11/40');
 assert.equal(worn.text,'Vest 10/40 · Worn');
 assert.match(worn.label,/Cushions 5 more hits/);
 assert.equal(armorWearHint({current:1,ceiling:40}),'Cushions one more hit.');
 assert.equal(armorWearHint({current:2,ceiling:40}),'Cushions one more hit.');
 assert.equal(armorWearHint({current:3,ceiling:40}),'Cushions 2 more hits.');
 assert.equal(broken.label,'Vest broken. Armor 0.');
 assert.equal(fieldConditionWarning('none',worn.stage),'');
 assert.match(fieldConditionWarning(usable.stage,worn.stage),/Vest worn/);
 assert.equal(fieldConditionWarning(worn.stage,worn.stage),'');
 assert.match(fieldConditionWarning(worn.stage,broken.stage),/no longer protects/);
 assert.equal(fieldConditionWarning(broken.stage,usable.stage),'');
});

test('Armor condition preserves the last protected hit and ignores damage it cannot absorb',()=>{
 const now=Date.UTC(2026,10,30,18);
 const equipped=play(prepared(),'borrow-vest','locker');
 assert.equal(fieldArmor(pumpworksRecordSchema.parse(equipped)),1);
 const fight=play(equipped,'begin','arena');
 const last={...fight,armorCondition:{padded:{current:2,ceiling:24 as const}}};
 const guard=applyPumpworks(last,'guard','arena',now,{wear:true});
 assert.ok(guard.ok);
 assert.equal(guard.state.health,7);
 assert.deepEqual(guard.state.armorCondition,last.armorCondition);
 const hit=applyPumpworks(guard.state,'hit','arena',now,{wear:true});
 assert.ok(hit.ok);
 assert.equal(hit.state.health,5);
 assert.match(hit.message,/vest broke/);
 assert.equal(fieldArmor(hit.state),0);
 const unprotected=applyPumpworks(hit.state,'hit','arena',now,{wear:true});
 assert.ok(unprotected.ok);
 assert.equal(unprotected.state.health,2);
 const safe=play(unprotected.state,'retreat','arena');
 assert.equal(applyPumpworks(safe,'exchange-padded','forge',now,{wear:true}).ok,false);
 const exchanged=applyPumpworks(safe,'exchange-padded','locker',now,{wear:true});
 assert.ok(exchanged.ok);
 assert.equal(exchanged.state.armorCondition?.padded?.current,24);
 assert.equal(applyPumpworks(exchanged.state,'exchange-padded','locker',now,{wear:true}).ok,false);
});

test('A riveted vest has three repairs and a new body keeps its earned finish',()=>{
 const now=Date.UTC(2026,10,30,18);
 const loan=play(prepared(),'borrow-vest','locker');
 const forge={startedAt:now-FORGE_ORDER_MS,readyAt:now,phase:'equipped' as const};
 let current:PumpworksState={...loan,vest:'packed',forge,armorFinishes:{riveted:'dusk'}};
 assert.equal(applyPumpworks(current,'repair-riveted','forge',now,{wear:true}).ok,false);
 for(const ceiling of [80,60,40] as const){
  const worn={...current,armorCondition:{riveted:{current:0,ceiling:current.armorCondition?.riveted?.ceiling??100}}};
  assert.equal(applyPumpworks(worn,'replace-riveted','forge',now,{wear:true}).ok,false);
  const repair=applyPumpworks(worn,'repair-riveted','forge',now,{wear:true});
  assert.ok(repair.ok);
  assert.deepEqual(repair.state.armorCondition?.riveted,{current:ceiling,ceiling});
  current=repair.state;
 }
 const broken:PumpworksState={...current,armorCondition:{riveted:{current:0,ceiling:40}}};
 assert.equal(applyPumpworks(broken,'repair-riveted','forge',now,{wear:true}).ok,false);
 const replace=applyPumpworks(broken,'replace-riveted','forge',now,{wear:true});
 assert.ok(replace.ok);
 const restored=pumpworksRecordSchema.parse(replace.state);
 assert.deepEqual(restored.armorCondition?.riveted,{current:100,ceiling:100});
 assert.deepEqual(restored.armorFinishes,current.armorFinishes);
 assert.deepEqual(restored.forge,current.forge);
 assert.equal(fieldArmor(restored),1);
});

test('lower practice counts a mix of contacts and stays bounded per first clear',()=>{
 const opening=lowerContactPractice(lowerContactPractice(0,'strike'),'counter');
 assert.equal(opening,3);
 const longFight=Array.from({length:10}).reduce<number>(marks=>lowerContactPractice(marks,'counter'),0);
 assert.equal(longFight,LOWER_FIRST_CLEAR_PRACTICE_CAP);
 assert.equal(advanceWeaponPractice(PUMPWORKS_TRAINING_MARKS-1,longFight),PUMPWORKS_TRAINING_MARKS);
 assert.equal(advanceWeaponPractice(PUMPWORKS_TRAINING_MARKS+1,longFight),PUMPWORKS_TRAINING_MARKS+1);
 assert.deepEqual(nextPumpworksPracticeBonus(4),{rank:2,counter:1,reach:0});
 assert.deepEqual(nextPumpworksPracticeBonus(11),{rank:3,counter:0,reach:.15});
 assert.equal(nextPumpworksPracticeBonus(22),null);
});

test('Gear examples distinguish the jerkin and plate and cap wear at actual condition',()=>{
 assert.deepEqual(armorContactOutcome('jerkin',36,2),{damage:1,conditionLost:1});
 assert.deepEqual(armorContactOutcome('plate',72,2),{damage:1,conditionLost:3});
 assert.deepEqual(armorContactOutcome('jerkin',36,3),{damage:2,conditionLost:3});
 assert.deepEqual(armorContactOutcome('plate',72,3),{damage:1,conditionLost:4});
 assert.deepEqual(armorContactOutcome('plate',1,3),{damage:1,conditionLost:1});
 assert.deepEqual(armorContactOutcome('plate',0,3),{damage:3,conditionLost:0});
 assert.deepEqual(armorContactOutcome(null,0,3),{damage:3,conditionLost:0});
});

test('The light woodland jerkin pays once per order and conserves one torso slot through combat and mending',()=>{
 const before=freshPumpworks(),now=1_000_000,options={connected:true,knowsJerkin:true} as const;
 const act=(state:PumpworksState,action:PumpworksAction,place:PumpworksPlace='sewing-table',at=now)=>
  applyPumpworks(state,action,place,at,options);
 assert.deepEqual(fieldMaterialCost('start-jerkin'),{scrap:1,supplies:2});
 assert.deepEqual(fieldMaterialCost('mend-jerkin'),{scrap:0,supplies:1});
 assert.equal(applyPumpworks(before,'start-jerkin','sewing-table',now,{connected:true}).ok,false);
 assert.equal(applyPumpworks(before,'start-jerkin','sewing-table',now,{...options,sewingBusy:true}).ok,false);
 assert.equal(act(before,'start-jerkin','elsewhere').ok,false);
 const ordered=act(before,'start-jerkin');
 assert.ok(ordered.ok);
 const due=now+JERKIN_ORDER_MS;
 assert.equal(ordered.state.jerkin?.readyAt,due);
 assert.equal(act(ordered.state,'collect-jerkin','sewing-table',due-1).ok,false);
 const collected=act(ordered.state,'collect-jerkin','sewing-table',due);
 assert.ok(collected.ok);
 assert.equal(equippedArmor(collected.state),null);
 assert.deepEqual(collected.state.armorCondition?.jerkin,{current:36,ceiling:36});
 const worn=act(collected.state,'equip-jerkin','elsewhere',due);
 assert.ok(worn.ok);
 assert.equal(equippedArmor(worn.state),'jerkin');
 assert.equal(fieldArmor(worn.state),1);
 const glancing=resolveArmorContact(worn.state,2);
 const heavy=resolveArmorContact(worn.state,3);
 assert.equal(glancing.damage,1);
 assert.equal(glancing.conditions?.jerkin?.current,35);
 assert.equal(heavy.damage,2);
 assert.equal(heavy.conditions?.jerkin?.current,33);
 const last=pumpworksRecordSchema.parse({...worn.state,armorCondition:{jerkin:{current:1,ceiling:36}}});
 const lastHit=resolveArmorContact(last,3);
 assert.equal(lastHit.damage,2);
 assert.equal(lastHit.conditions?.jerkin?.current,0);
 assert.equal(resolveArmorContact({...last,armorCondition:lastHit.conditions},3).damage,3);
 assert.equal(nextJerkinMend({current:27,ceiling:36}),null);
 const mended=act({...last,armorCondition:lastHit.conditions},'mend-jerkin','sewing-table',due);
 assert.ok(mended.ok);
 assert.deepEqual(mended.state.armorCondition?.jerkin,{current:27,ceiling:27});
 assert.equal(equippedArmor(mended.state),'jerkin');
 const issued=act(mended.state,'issue','locker',due);
 assert.ok(issued.ok);
 const borrowed=act(issued.state,'borrow-vest','locker',due);
 assert.ok(borrowed.ok);
 assert.equal(borrowed.state.jerkin?.phase,'packed');
 assert.equal(equippedArmor(borrowed.state),'padded');
 const again=act(borrowed.state,'equip-jerkin','elsewhere',due);
 assert.ok(again.ok);
 assert.equal(again.state.vest,'packed');
 assert.equal(pumpworksRecordSchema.safeParse({...again.state,vest:'equipped'}).success,false);
 const replaced=act({...again.state,armorCondition:{jerkin:{current:0,ceiling:9}}},'start-jerkin','sewing-table',due);
 assert.ok(replaced.ok);
 assert.equal(equippedArmor(replaced.state),null);
 assert.equal(replaced.state.armorCondition?.jerkin,undefined);
});

test('practice guidance tracks normal weapon reach and the pike’s minimum without training bonuses',()=>{
 const below=(tiles:number)=>({x:PRACTICE_BELL.x,y:PRACTICE_BELL.y+tiles});
 assert.equal(practiceReachHint(below(.5),'rod'),'ready');
 assert.equal(practiceReachHint(below(.5),'pike'),'too-close');
 assert.equal(practiceReachHint(below(2),'rod'),'out-of-range');
 assert.equal(practiceReachHint(below(2),'bow'),'ready');
 assert.equal(practiceReachHint(below(5),'bow'),null);
 for(const weapon of ['rod','bow','staff','blade','maul','pike','repeater','stormglass'] as const){
  for(const gap of [.5,1.5,2.45,3.4,5])assert.equal(practiceReachHint(below(gap),weapon)==='ready',inPracticeReach(below(gap),weapon));
 }
});

test('field trade practice gains come from distinct finished work and slow to a fixed cap',()=>{
 const now=5_000;
 assert.equal(practicedTrade(undefined,'start-forge',now),undefined);
 const first=practicedTrade(undefined,'collect-forge',now)!;
 assert.equal(first.smithing,1);
 assert.equal(tradePracticeLabel('smithing',first),'Smithing practice · Level 0 · 1/2 marks');
 assert.equal(practicedTrade(first,'collect-forge',now+TRADE_PRACTICE_REPEAT_MS-1),undefined);
 const second=practicedTrade(first,'collect-stamp',now+1)!;
 assert.equal(tradePracticeLabel('smithing',second),'Smithing practice · Level 1 · 2/5 marks');
 const sewn=practicedTrade(second,'collect-field-dressing',now+1)!;
 assert.equal(sewn.tailoring,1);
 assert.equal(sewn.smithing,2);
 assert.equal(practicedTrade(sewn,'mend-jerkin',NaN),undefined);
 assert.equal(practicedTrade(sewn,'collect-field-dressing',now),undefined);
 let practiced=sewn;
 for(let repeat=1;repeat<=26;repeat++)
  practiced=practicedTrade(practiced,'collect-field-dressing',now+1+repeat*TRADE_PRACTICE_REPEAT_MS)!;
 assert.equal(practiced.tailoring,27);
 assert.equal(tradePracticeLabel('tailoring',practiced),'Tailoring practice · Mastered');
 assert.equal(practicedTrade(practiced,'mend-jerkin',now+28*TRADE_PRACTICE_REPEAT_MS),undefined);
 assert.equal(fieldTradePracticeSchema.safeParse(practiced).success,true);
 assert.equal(fieldTradePracticeSchema.safeParse({...practiced,smithing:28}).success,false);
});


test('the ration preference is resident scoped and preserves default fallback',()=>{
 const saved=new Map<string,string>();
 const storage={getItem:(key:string)=>saved.get(key)??null,setItem:(key:string,value:string)=>{saved.set(key,value);}};
 let owner:string|undefined='ash';
 const choice=orchardFirstPreference(()=>owner,storage);
 const both={oatcake:true,orchardSnacks:2};
 assert.equal(selectedFieldRation(both,choice.read()),'oatcake');
 assert.equal(choice.set(true),true);
 assert.equal(selectedFieldRation(both,choice.read()),'orchard');
 assert.equal(selectedFieldRation({...both,orchardSnacks:0},choice.read()),'oatcake');
 assert.equal(selectedFieldRation({...both,oatcake:false},false),'orchard');
 assert.equal(selectedFieldRation(null,true),null);
 owner='birch';
 assert.equal(choice.read(),false);
 assert.equal(selectedFieldRation(both,choice.read()),'oatcake');
 owner=undefined;
 assert.equal(choice.set(true),false);
 owner='ash';
 assert.equal(orchardFirstPreference(()=>owner,storage).read(),true);
});

test('Dry Socks rewards one clean counter-only rematch per kit and preserves old records',()=>{
 const counter=(s:PumpworksState)=>play(s,'counter','arena');
 const win=(s:PumpworksState)=>{while(s.fight)s=counter(s);return s;};
 const first=win(play(prepared(),'begin','arena'));
 assert.equal(first.drySocks,undefined);
 const bench=play(play(first,'report','desk'),'rematch','bench');
 const begin=(s:PumpworksState)=>play(s,'begin','arena');
 const fresh=begin(bench);
 const read=(s:PumpworksState)=>pumpworksRecordSchema.parse(JSON.parse(JSON.stringify(s)));
 assert.ok(fresh.fight?.dry);
 for(const action of ['hit','guard','splash-hit','strike'] as const){
  const wet=read(play(fresh,action,'arena'));
  assert.equal(win(wet).drySocks,undefined);
  assert.deepEqual(win(begin(play(wet,'retreat','arena'))).drySocks,['rod']);
 }
 const legacy={...fresh,fight:{health:3}};
 assert.equal(win(read(legacy)).drySocks,undefined);
 const result=read(win(read(counter(fresh))));
 assert.deepEqual(result.drySocks,['rod']);
 assert.deepEqual(win(begin(play(result,'rematch','bench'))).drySocks,['rod']);
 assert.equal(pumpworksRecordSchema.safeParse({...result,drySocks:['rod','rod']}).success,false);
 assert.equal(pumpworksRecordSchema.safeParse({...result,drySocks:['blade']}).success,false);
 let book=result;
 for(const loan of ['borrow-bow','borrow-staff','borrow-blade'] as const){
  const equipped=play(book,loan,'locker');
  book=read(win(begin(play(equipped,'rematch','bench'))));
 }
 assert.deepEqual(book.drySocks,['rod','bow','staff','blade']);
 const shared=applyPumpworks(bench,'begin','arena',0,{connected:true});
 assert.ok(shared.ok&&!shared.state.fight?.dry);
});

test('Workshop print needs a reported survey and a clean stamp, and keeps an existing choice',()=>{
 const rights={pond:false,marigold:false,woodland:false,pumpworks:true,drySocks:true};
 assert.equal(selectedWorkshopPrint('dry-socks',null,rights),'dry-socks');
 assert.equal(selectedWorkshopPrint('dry-socks',null,{...rights,drySocks:false}),null);
 assert.equal(selectedWorkshopPrint('dry-socks',null,{...rights,pumpworks:false}),null);
 assert.equal(selectedWorkshopPrint('pumpworks-seal',null,rights),'pumpworks-seal');
});

test('the laundry records only confirmed rematches and explains the first broken rule',()=>{
 let first=play(prepared(),'begin','arena');
 while(first.fight)first=play(first,'counter','arena');
 const bench=play(play(first,'report','desk'),'rematch','bench');
 for(const [reason,word] of [['hit','lunge'],['splash-hit','splash'],['guard','block'],['strike','ordinary'],['counter','laundry']] as const){
  const review=new SockReview();
  let state=bench;
  function run(action:PumpworksAction){
   const before=state;
   state=play(before,action,'arena');
   return review.observe(before,action,state);
  }
  run('begin');
  const tip=run(reason);
  if(reason!=='counter'){
   assert.ok(tip?.includes(word));
   assert.equal(run('strike'),undefined);
  }
  while(state.fight)run('counter');
  assert.equal(review.last?.title,reason==='counter'?'Stamp earned':'Rematch won');
  assert.ok(review.last?.tip.includes(word));
  assert.ok(review.last?.line.includes(reason==='strike'||reason==='counter'?'0 contacts':'1 contact'));
 }
 const review=new SockReview();
 const begun=play(bench,'begin','arena');
 review.observe(bench,'begin',begun);
 review.observe(begun,'retreat',play(begun,'retreat','arena'));
 assert.equal(review.last,undefined);
});

test('Overtime is an optional solo shift with its own award, clean upgrade and a safe exit',()=>{
 const win=(s:PumpworksState)=>{while(s.fight)s=play(s,'counter','arena');return s;};
 const first=win(play(prepared(),'begin','arena'));
 const permit=play(first,'report','desk');
 assert.equal(applyPumpworks(first,'overtime','bench').ok,false);
 assert.equal(applyPumpworks(permit,'overtime','arena').ok,false);
 assert.equal(applyPumpworks(permit,'overtime','bench',1,{connected:true}).ok,false);
 assert.equal(pumpworksRecordSchema.safeParse({...first,shiftAward:'silent'}).success,false);
 assert.equal(pumpworksRecordSchema.safeParse({...permit,overtime:true}).success,false);
 const reload=(s:PumpworksState)=>pumpworksRecordSchema.parse(JSON.parse(JSON.stringify(s)));
 const shift=reload(play(permit,'overtime','bench'));
 assert.ok(shift.overtime);
 const ring=play(shift,'begin','arena');
 assert.equal(applyPumpworks(ring,'strike','arena').ok,false);
 assert.equal(applyPumpworks(ring,'clock-out','bench').ok,false);
 const exit=reload(play(play(ring,'retreat','arena'),'clock-out','bench'));
 assert.ok(exit.cleared&&!exit.overtime&&!exit.shiftAward);
 assert.equal(exit.health,ring.health);
 const wet=reload(win(reload(play(ring,'guard','arena'))));
 assert.equal(wet.shiftAward,'bell');
 assert.equal(applyPumpworks(permit,'double-time','bench').ok,false);
 assert.equal(applyPumpworks(wet,'double-time','bench',1,{connected:true}).ok,false);
 assert.equal(pumpworksRecordSchema.safeParse({...wet,doubleTime:true}).success,false);
 const second=reload(play(wet,'double-time','bench'));
 assert.ok(second.doubleTime&&second.overtime);
 assert.ok(!reload(play(second,'clock-out','bench')).doubleTime);
 const hired=play(second,'begin','arena');
 assert.ok(!applyPumpworks(hired,'strike','arena').ok);
 const punched=reload(win(play(hired,'guard','arena')));
 assert.equal(punched.timeCard,'double');
 const again=(s:PumpworksState)=>play(play(s,'double-time','bench'),'begin','arena');
 const perfect=reload(win(again(punched)));
 assert.equal(perfect.timeCard,'spotless');
 assert.ok(!perfect.doubleTime&&!perfect.overtime);
 assert.equal(reload(win(play(again(perfect),'guard','arena'))).timeCard,'spotless');
 assert.equal(wet.drySocks,undefined);
 const enter=(s:PumpworksState)=>play(play(s,'overtime','bench'),'begin','arena');
 const clean=reload(win(enter(wet)));
 assert.equal(clean.shiftAward,'silent');
 assert.equal(clean.drySocks,undefined);
 assert.equal(reload(win(play(enter(clean),'splash-hit','arena'))).shiftAward,'silent');
 const normal=win(play(play(clean,'rematch','bench'),'begin','arena'));
 assert.deepEqual(normal.drySocks,['rod']);
 assert.equal(normal.shiftAward,'silent');
});

import {soloTrainingPoints} from '../src/game/pumpworks.ts';
test('solo points survive save, refund and stale tab attempts and only count the first stamp and bell',()=>{
 const win=(s:PumpworksState)=>{while(s.fight)s=play(s,'counter','arena');return s;};
 const first=win(play(prepared(),'begin','arena'));
 const survey=play(first,'report','desk');
 const stamp=win(play(play(survey,'rematch','bench'),'begin','arena'));
 const bell=win(play(play(stamp,'overtime','bench'),'begin','arena'));
 assert.deepEqual([first,survey,stamp,bell].map(soloTrainingPoints),[0,1,2,3]);
 assert.equal(soloTrainingPoints({...bell,drySocks:['rod','blade']}),3);
 let raw=JSON.stringify(survey);
 const storage={getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v;}};
 const move=(a:PumpworksAction)=>savePumpworks(storage,raw,a,'training');
 const stale=raw;
 assert.ok(move('train-strength').ok);
 assert.equal(move('train-dexterity').ok,false);
 assert.equal(savePumpworks(storage,stale,'untrain-strength','training').ok,false);
 assert.ok(move('untrain-strength').ok);
 assert.ok(move('train-dexterity').ok);
 raw=JSON.stringify(bell);
 for(const a of ['train-intelligence','train-intelligence','train-dexterity'] as const)assert.ok(move(a).ok);
 assert.equal(move('train-strength').ok,false);
 const reload=readPumpworks(storage);
 assert.ok(reload.ok);
 assert.deepEqual(reload.state.training,{strength:0,intelligence:2,dexterity:1});
 assert.equal(reload.state.shiftAward,bell.shiftAward);
});

test('the safe bell rehearses earned reach without shrinking the pike blind spot',()=>{
 const below=(tiles:number)=>({x:PRACTICE_BELL.x,y:PRACTICE_BELL.y+tiles});
 for(const weapon of ['rod','bow','staff','blade','maul','pike','repeater','stormglass'] as const){
  const base=FIELD_WEAPONS[weapon].reach;
  assert.equal(inPracticeReach(below(base+.1),weapon,21),false);
  assert.equal(inPracticeReach(below(base+.1),weapon,22),true);
  assert.equal(inPracticeReach(below(base+.16),weapon,22),false);
  for(const gap of [.1,base-.01,base+.1,base+.16,base+.95]){
   assert.equal(practiceReachHint(below(gap),weapon,22),fieldReach(weapon,gap,22));
  }
 }
 assert.equal(practiceReachHint(below(.5),'pike',22),'too-close');
});

test('Restoring the pump can finish the existing solo vest once and preserves its real start time',()=>{
 const start=1_800_000_000_000;
 const order=applyPumpworks(prepared(),'start-forge','forge',start);
 if(!order.ok)assert.fail(order.message);
 const unsealed={...order.state,cleared:true};
 const signed={...unsealed,reported:true};
 const complete=start+26000;
 const press=(s:PumpworksState,now=complete)=>applyPumpworks(s,'press-vest','forge',now);
 assert.equal(press(unsealed).ok,false);
 assert.equal(press({...signed,cleared:false,rematch:true}).ok,false);
 assert.equal(press(signed,start-1).ok,false);
 assert.equal(applyPumpworks(signed,'press-vest','bench',complete).ok,false);
 assert.equal(applyPumpworks(signed,'press-vest','forge',complete,{connected:true}).ok,false);
 const raw=JSON.stringify(signed);
 let saved=raw;
 const storage={getItem:()=>saved,setItem:(_key:string,v:string)=>{saved=v;}};
 const result=savePumpworks(storage,raw,'press-vest','forge',complete);
 if(!result.ok)assert.fail(result.message);
 assert.deepEqual(result.state.forge,{startedAt:start,readyAt:complete,phase:'equipped',waterDriven:true});
 assert.equal(equippedArmor(result.state),'riveted');
 assert.equal(fieldArmor(result.state),1);
 assert.equal(applyPumpworks(result.state,'start-stamp','forge',complete).ok,true);
 const first=saved;
 for(const expected of [raw,first])for(const action of ['press-vest','collect-forge'] as const){
  assert.equal(savePumpworks(storage,expected,action,'forge',start+FORGE_ORDER_MS).ok,false);
  assert.equal(saved,first);
 }
 assert.equal(pumpworksRecordSchema.safeParse({...result.state,reported:false}).success,false);
 assert.equal(pumpworksRecordSchema.safeParse({...result.state,forge:{...result.state.forge,phase:'working'}}).success,false);
 const due=start+FORGE_ORDER_MS;
 assert.deepEqual(press(signed,due),applyPumpworks(signed,'collect-forge','forge',due));
});

import {smithingRank} from '../src/game/pumpworks.ts';
import {bindingKey} from '../src/game/leaf-binding.ts';
import {wildlifeKey} from '../src/game/inkwood-wildlife.ts';
import {plateDie} from '../src/game/field-imprint.ts';

test('only earned wildlife dies finish the restored solo brass order and its credit survives restamping',()=>{
 const supplied=play(prepared(),'start-forge','forge');
 const vest=applyPumpworks({...supplied,reported:true,cleared:true},'press-vest','forge',supplied.forge!.startedAt+1);
 if(!vest.ok)assert.fail(vest.message);
 const order=applyPumpworks(vest.state,'start-stamp','forge',vest.state.forge!.readyAt+1);
 if(!order.ok)assert.fail(order.message);
 const raw=JSON.stringify(order.state),now=order.state.stamp!.startedAt+1000;
 const data=new Map([[PUMPWORKS_KEY,raw],['ih2:solo:briar:v1:won','1'],['ih2:solo:briar:v1:print','1']]);
 const storage={getItem:(key:string)=>data.get(key)??null,setItem:(k:string,v:string)=>data.set(k,v)};
 for(const key of ['pass','trailhead','lookout','delivered','receipt'])data.set('ih2:solo:unclaimed:v1:'+key,'1');
 data.set(wildlifeKey,JSON.stringify({pages:['fox','owl'],active:'snail'}));
 assert.equal(savePumpworks(storage,raw,'engrave-fox','forge',now).ok,false);
 data.set(bindingKey,'bound');
 assert.equal(applyPumpworks(order.state,'engrave-fox','forge',now,{connected:true,patterns:['fox']}).ok,false);
 assert.equal(savePumpworks(storage,raw,'engrave-snail','forge',now).ok,false);
 assert.equal(savePumpworks(storage,raw,'engrave-fox','locker',now).ok,false);
 assert.equal(savePumpworks(storage,raw,'engrave-fox','forge',now-1001).ok,false);
 const result=savePumpworks(storage,raw,'engrave-fox','forge',now);
 if(!result.ok)assert.fail(result.message);
 const s=result.state;
 assert.equal(plateDie(s.stamp),'fox');
 assert.equal(smithingRank(s),2);
 assert.equal(fieldArmor(s),fieldArmor(order.state));
 assert.deepEqual(s.forge,order.state.forge);
 assert.equal(s.stamp?.readyAt,order.state.stamp?.readyAt);
 assert.equal(s.stamp?.collectedAt,now);
 assert.equal(pumpworksRecordSchema.safeParse({...s,stamp:{...s.stamp,die:undefined}}).success,false);
 assert.equal(pumpworksRecordSchema.safeParse({...s,stamp:{...s.stamp,die:'boar'}}).success,false);
 assert.equal(savePumpworks(storage,raw,'engrave-owl','forge',now+1).ok,false);
 const live=data.get(PUMPWORKS_KEY)!;
 assert.equal(savePumpworks(storage,live,'collect-stamp','forge',s.stamp!.readyAt).ok,false);
 assert.equal(savePumpworks(storage,live,'engrave-fox','forge',now+1).ok,false);
 const changed=savePumpworks(storage,live,'engrave-owl','forge',now+2);
 if(!changed.ok)assert.fail(changed.message);
 assert.equal(changed.state.stamp?.collectedAt,now);
 assert.equal(smithingRank(changed.state),2);
 assert.equal(plateDie(changed.state.stamp),'owl');
 assert.equal(savePumpworks(storage,data.get(PUMPWORKS_KEY)!,'engrave-fox','forge',now-1).ok,false);
 const idle=applyPumpworks(order.state,'collect-stamp','forge',s.stamp!.readyAt);
 if(!idle.ok)assert.fail(idle.message);
 assert.equal(smithingRank(idle.state),2);
 assert.equal(plateDie(idle.state.stamp),undefined);
});

test('The guided bell stop leaves the brass visible, within reach and outside the pike band',()=>{
 const s=new Session(undefined,undefined,true);
 for(const start of [PUMPWORKS_ENTRY,{x:4.4,y:9.2},{x:6.3,y:5.85},{x:14,y:11.5}]){
  s.enter('pumpworks',start);
  assert(s.approach('pumpworks-bell'));
  let arrived=false;
  for(let i=0;i<180&&!arrived;i++){s.tick(50);arrived=s.takeArrival()?.id==='pumpworks-bell';}
  assert(arrived);
  assert.equal(s.nearby()?.id,'pumpworks-bell');
  assert(s.position.x<PRACTICE_BELL.x-1);
  assert(inPracticeReach(s.position));
  assert(!inPracticeReach(s.position,'pike'));
 }
});
