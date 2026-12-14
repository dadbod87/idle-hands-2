import {briarStrikeInReach,briarThreat} from './briar-hollow.ts';
import type {BriarPracticeView} from './briar-practice-protocol.ts';

// A single explicit swing can straddle the last part of the leap and one
// confirmation interval. The server still resolves reach, damage and cooldown.
export type PendingCounter={encounter:string;contact:number;health:number;lastPoll?:number;
 recovery?:{until:number;enemy:number;sequence:number}};

// One intentional second press, only in the same confirmed opening. No
// repeat on hold, no earlier damage and no swing carried to the next tell.
const followThroughMs=140;
export function queueFollowUp(view:BriarPracticeView,now:number):PendingCounter|null{
 const {health,foe,player,readyAt,pairStep,rematch}=view.field;
 if(!Number.isFinite(now)||!health||!foe.health||foe.phase!=='opening'||pairStep||rematch||
    readyAt===undefined||!(readyAt>now&&readyAt-now<=followThroughMs&&readyAt<foe.until)||
    !briarStrikeInReach(player,foe.position))return null;
 return {encounter:view.encounter,health,contact:readyAt,lastPoll:now,
  recovery:{until:foe.until,enemy:foe.health,sequence:view.sequence}};
}
export function queueCounter(view:BriarPracticeView,now:number):PendingCounter|null{
 const {player,health,foe}=view.field;
 if(view.field.pairStep===1||foe.phase!=='warning'||!health||!foe.warning||foe.until-now>180||now>foe.until+60||
    briarThreat(player,foe.warning))return null;
 const landing=foe.warning.kind==='sweep'?foe.position:foe.warning.target;
 if(!briarStrikeInReach(player,landing))return null;
 return {encounter:view.encounter,contact:foe.until,health};
}
export function checkCounter(queued:PendingCounter,view:BriarPracticeView|null,now:number){
 return resolveCounter(queued,view,now,260);
}

// Only a continuously observed, still-safe windup can wait longer for the
// opening packet. A stalled tab cannot earn extra time. The original tap
// window, server contact and actual damage rules remain unchanged.
export function pollCounter(queued:PendingCounter,view:BriarPracticeView|null,now:number){
 if(queued.recovery)return checkCounter(queued,view,now);
 const previous=queued.lastPoll;
 const continuous=previous!==undefined&&now>=previous&&now-previous<=100;
 const late=now>queued.contact+260;
 if(late&&(!continuous||!view||view.serverAt>queued.contact+260))return 'cancel';
 const decision=resolveCounter(queued,view,now,late?420:260);
 if(decision==='wait')queued.lastPoll=now;
 return decision;
}

function resolveCounter(queued:PendingCounter,view:BriarPracticeView|null,now:number,limit:number){
 if(!view||view.encounter!==queued.encounter||view.field.health!==queued.health||
    now>queued.contact+limit||now<queued.contact-180)return 'cancel';
 const {foe,player}=view.field;
 if(queued.recovery){
  const {until,enemy,sequence}=queued.recovery;
  const {readyAt}=view.field;
  if(!Number.isFinite(now)||now<(queued.lastPoll??queued.contact)||now>queued.contact+100||
     view.sequence<sequence||foe.phase!=='opening'||foe.until!==until||now>=until||
     foe.health!==enemy||view.field.pairStep||view.field.rematch||
     (readyAt===undefined?view.serverAt<queued.contact:readyAt!==queued.contact)||
     !briarStrikeInReach(player,foe.position))return 'cancel';
  return now<queued.contact?'wait':'swing';
 }
 if(foe.phase==='warning'&&foe.until===queued.contact&&foe.warning){
  const landing=foe.warning.kind==='sweep'?foe.position:foe.warning.target;
  return !briarThreat(player,foe.warning)&&briarStrikeInReach(player,landing)?'wait':'cancel';
 }
 // Allow one extra tick of delivery jitter, never an expired opening or a spent swing.
 return foe.phase==='opening'&&view.serverAt>=queued.contact&&now<foe.until&&
  (view.field.readyAt??0)<=now&&briarStrikeInReach(player,foe.position)?'swing':'cancel';
}
