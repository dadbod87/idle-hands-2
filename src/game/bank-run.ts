import {drySteps,onBank} from './bank-steps.ts';
export {onBank};
import {qualified} from './counterclerk.ts';
import type {Point} from './world.ts';

export const bankKey='ih2:solo:moonpool:v1:bank-seal';
export const requiredCounters=3,maxStrikes=5;
export type BankPhase='aim'|'tell'|'impact'|'return'|'counter'|'recover'|'won'|'lost'|'left';
export type BankRun={
 hooked?:true;crossedClaws?:true;
 parried?:true;volley?:Point;
 phase:BankPhase;age:number;target:Point;hearts:number;counters:number;strikes:number;
 double:boolean;star:boolean;answered:number;lastSide:-1|0|1;second?:Point;
 dodged:boolean;pin:boolean;boots:boolean;guard:'none'|'ready'|'caught'|'spent';clearedAt?:number;
};
type Store=Pick<Storage,'getItem'|'setItem'>;
export function sealState(store:Store):'stored'|'worn'|null{
 try{
  const value=store.getItem(bankKey);
  if(qualified(store)&&(value==='worn'||value==='stored'))return value;
 }catch{/* Unavailable storage never grants a pin. */}
 return null;
}
export function wearSeal(store:Store,expected:'worn'|'stored'){
 const next=expected==='stored'?'worn':'stored';
 try{
  if(sealState(store)!==expected)return false;
  store.setItem(bankKey,next);
  return sealState(store)===next;
 }catch{return false;}
}
export function awardSeal(store:Store,run:BankRun){
 if(run.phase!=='won'||run.counters!==requiredCounters||!run.hearts||run.strikes>maxStrikes||
    run.strikes<requiredCounters||!qualified(store))return false;
 try{
  if(sealState(store))return true;
  if(store.getItem(bankKey)!==null)return false;
  store.setItem(bankKey,'stored');
  return sealState(store)==='stored';
 }catch{return false;}
}
export const starKey=bankKey+'-star';
export function starEarned(store:Store){
 try{return !!sealState(store)&&store.getItem(starKey)==='1';}catch{return false;}
}
export function awardStar(store:Store,run:BankRun){
 if(!run.double||run.phase!=='won'||run.counters!==requiredCounters||!run.hearts||
    run.strikes>maxStrikes||run.strikes<requiredCounters||run.answered<1||
    !Number.isInteger(run.answered)||run.answered>run.counters||!sealState(store))return false;
 try{
  const old=store.getItem(starKey);
  if(old!==null)return old==='1';
  store.setItem(starKey,'1');
  return starEarned(store);
 }catch{return false;}
}
export function startRun(p:Point,pin=false,boots=false,guard=false,mode?:{double:boolean;star:boolean}):BankRun{
 return {double:!!mode?.double,star:pin&&!!mode?.star,answered:0,lastSide:0,phase:'aim',age:0,target:{...p},hearts:2,counters:0,strikes:0,dodged:false,pin,boots,guard:guard?'ready':'none'};
}
export function radius(run:BankRun){return 1.16+run.counters*.16;}
export const starBonus=250;
export const returnWindow=(counters:number,pin:boolean,star=false)=>
 1800-counters*130+(pin?350:0)+(pin&&star&&counters===requiredCounters-1?starBonus:0);
// Extra grip extends the end of the warning. Keep the original opening
// of the close-shave interval so equipping boots never costs a bonus.
export const gripMs=250;
export const gripLabel='+'+gripMs/1000+' s to dodge';
export const gripTime=(run:BankRun)=>run.boots?gripMs:0;
export const closeShaveMs=400;
export const tellMs=(counters:number)=>1600-counters*190;
export const closeShave=(run:BankRun)=>run.dodged&&run.clearedAt!==undefined&&
 run.clearedAt>=tellMs(run.counters)-closeShaveMs;
export const stampFlightMs=240;
export function duration(run:BankRun){
 switch(run.phase){
  case 'aim':return run.strikes?700:1200;
  case 'tell':return tellMs(run.counters)+gripTime(run);
  case 'impact':return 240;
  case 'return':return returnWindow(run.counters,run.pin,run.star)+(closeShave(run)?closeShaveMs:0);
  case 'counter':return 540;
  case 'recover':return 720;
  default:return 0;
 }
}
export function clearOfClaw(r:BankRun,p:Point){
 return onBank(p)&&Math.hypot(p.x-r.target.x,p.y-r.target.y)>radius(r)&&
  (!r.second||Math.hypot(p.x-r.second.x,p.y-r.second.y)>radius(r));
}

// A single-claw clear cannot earn enamel. Guide feet inward before
// the lock while leaving the edges available for defensive play.
export function baitDirection(r:BankRun,p:Point){
 if(!r.double||r.answered||r.phase!=='aim')return 0;
 return p.x<10?1:p.x>15?-1:0;
}
// A single claw carries its stamp on the outside shoulder. Meet it
// inside the pinch radius. There is no safe fallback if the strike is late.
export const parryWindowMs=480;
export const clawSide=(r:BankRun):1|-1=>r.strikes%2===Number(r.phase==='impact')?1:-1;
export function parrySide(r:BankRun){
 if(r.phase!=='tell'||r.second||r.parried||r.clearedAt!==undefined)return 0;
 const side=clawSide(r);
 return onBank({x:r.target.x+side*.75,y:r.target.y})?side:0;
}
export function atWrist(r:BankRun,feet:Point){
 const side=parrySide(r);
 return !!side&&onBank(feet)&&Math.hypot(feet.x-r.target.x-side*.75,feet.y-r.target.y)<=.4;
}
export function canParry(r:BankRun,feet:Point){
 const left=duration(r)-r.age;
 return left>0&&left<=parryWindowMs&&atWrist(r,feet);
}
export function parryStamp(r:BankRun,feet:Point):BankRun{
 if(!canParry(r,feet))return r;
 return {...r,phase:'counter',age:0,parried:true,volley:{...feet},lastSide:clawSide(r),
  counters:r.counters+1,strikes:r.strikes+1};
}
// Once per Double entry the clerk leaves a loose cord between the arms.
// Pick it up in the gap, then reverse direction before the jaws close.
// Hits and counters still use actual feet, never a pointer destination.
export function cordPoint(r:BankRun){
 if(!r.double||!r.second||r.phase!=='tell'||r.crossedClaws||r.clearedAt!==undefined)return;
 const a=r.target,b=r.second;
 return {x:a.x+(b.x-a.x)*.56,y:a.y+(b.y-a.y)*.56};
}
export function bankHint(r:BankRun,feet?:Point){
 const tally=r.counters+'/3 · '+r.hearts+'♥ · ';
 switch(r.phase){
  case 'aim':{
   const inward=feet?baitDirection(r,feet):0;
   if(inward)return tally+(inward>0?'Move right':'Move left')+' to bait both claws.';
   if(r.double&&!r.answered&&r.lastSide)return tally+'Watch for two rings.';
   return tally+(r.guard==='ready'?'Sash ready. Bait the claw.':'Bait the claw on the bank.');
  }
  case 'tell':
   if(r.hooked&&cordPoint(r))return tally+'Pull back to cross the claws!';
   if(feet&&atWrist(r,feet))return tally+(canParry(r,feet)?'Strike the clasp!':'Wait for the clasp to open.');
   if(feet&&parrySide(r)&&!clearOfClaw(r,feet))return tally+(clawSide(r)>0?'Right claw.':'Left claw.')+' Dodge or meet the clasp.';
   return tally+(feet&&clearOfClaw(r,feet)?'Clear. Wait for gold.':r.second?(r.second.x>r.target.x?'Two claws! Dodge left.':'Two claws! Dodge right.'):'Dodge out of the red ring!');
  case 'impact':return tally+(r.guard==='caught'?'Sash caught the claw!':r.dodged?'Clear! Turn back.':'Pinched!');
  case 'return':return tally+(closeShave(r)?'Close shave! Gold +0.4s':'Step on the gold seal!');
  case 'counter':return tally+(r.hooked?'The clerk has countersigned himself!':r.volley?'Objection sustained!':r.second?'Both claws outwitted!':'Stamp returned!');
  case 'recover':return tally+(r.guard==='caught'?'Sash spent. Dodge the next claw.':'Next claw follows your feet.');
  case 'left':return 'You left the bank. Retry at Moon mica.';
  case 'won':return 'Three stamps returned. The clerk objects.';
  case 'lost':return 'The tide turned. Try again at Moon mica.';
 }
}
// Each visible phase gets its full opportunity, even after a stalled frame.
// The renderer and the collision test use the same locked point and radius.
export function advanceRun(r:BankRun,feet:Point,dt:number):BankRun{
 if(!duration(r))return r;
 const advance=(phase:BankPhase):BankRun=>({...r,phase,age:0});
 if(!onBank(feet))return advance('left');
 if(!Number.isFinite(dt)||dt<=0)return r;
 const distance=Math.hypot(feet.x-r.target.x,feet.y-r.target.y);
 if(r.phase==='return'&&distance<=.78)return {...advance('counter'),counters:r.counters+1,answered:r.answered+Number(!!r.second)};
 const age=r.age+Math.min(dt,70);
 const cord=cordPoint(r);
 if(cord&&age<duration(r)){
  if(r.hooked&&distance<=.46){
   return {...advance('counter'),crossedClaws:true,counters:r.counters+1,answered:r.answered+1,
    lastSide:r.second!.x>r.target.x?-1:1,strikes:r.strikes+1};
  }
  if(!r.hooked&&Math.hypot(feet.x-cord.x,feet.y-cord.y)<=.39)
   return {...r,age,hooked:true};
 }
 const crossed=r.phase==='tell'&&r.clearedAt===undefined&&clearOfClaw(r,feet);
 if(age<duration(r))return crossed?{...r,age,clearedAt:age}:{...r,age};
 switch(r.phase){
  case 'aim':{
   // Read the last escape, never the next input. Only fence off a side if
   // the opposite step is reachable over dry ground from the locked feet.
   const steps=r.double&&r.lastSide?drySteps(feet,radius(r)):[];
   const second=steps.length===2?steps.find(p=>Math.sign(p.x-feet.x)===r.lastSide):undefined;
   return {...advance('tell'),hooked:undefined,volley:undefined,target:{...feet},second,dodged:false,guard:r.guard==='caught'?'spent':r.guard,clearedAt:undefined};
  }
  case 'tell':{
   const dodged=clearOfClaw(r,feet);
   // A snag saves a heart, never a stamp or a strike. Re-equipping
   // or pausing mid-run cannot rearm the knot.
   const caught=!dodged&&r.guard==='ready';
   const lastSide=dodged?(feet.x<r.target.x?-1:1):r.lastSide;
   return {...advance('impact'),hooked:undefined,dodged,lastSide,guard:caught?'caught':r.guard,clearedAt:crossed?duration(r):r.clearedAt,hearts:r.hearts-Number(!dodged&&!caught),strikes:r.strikes+1};
  }
  case 'impact':return advance(!r.hearts?'lost':r.dodged?'return':'recover');
  case 'return':return advance('recover');
  case 'counter':
  case 'recover':return advance(r.counters===requiredCounters?'won':r.strikes>=maxStrikes?'lost':'aim');
  default:return r;
 }
}
