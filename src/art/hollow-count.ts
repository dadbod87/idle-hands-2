import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {queueFollowUp} from '../game/briar-counter.ts';
import {FIELD_WEAPONS} from '../game/field-weapons.ts';
import {briarThreat,inHollow,briarStrikeInReach,briarWindupMs} from '../game/briar-hollow.ts';

// Keep the last beat readable for a fixed time on both moves. The marks
// disappear at impact even if an older warning is still in transit.
export function hollowCount(kind:'lunge'|'sweep'|undefined,remaining:number){
 if(!kind||remaining<=0||!Number.isFinite(remaining))return 0;
 const span=briarWindupMs(kind==='sweep');
 return remaining<=240?1:Math.min(4,1+Math.ceil(3*(remaining-240)/(span-240)));
}

// Keep the cue anchored at the paws. The gold notch uses the input
// buffer's eligibility check, including its final viable opening.
export function hollowAnswer(view:BriarPracticeView,now:number,reduced:boolean){
 const {foe,player,health,readyAt=0,rematch,pairStep}=view.field;
 if(foe.phase!=='opening'||!Number.isFinite(now)||now>=foe.until||!health||!foe.health||
    !briarStrikeInReach(player,foe.position))return 'none';
 if(readyAt<=now)return 'ready';
 if(rematch||pairStep||readyAt>=foe.until)return 'none';
 if(queueFollowUp(view,now))return 'queue';
 return reduced||readyAt-now>FIELD_WEAPONS.rod.cooldown*1000*.65?'rest':'lift';
}

// This is the local traveler's position against a locked mark. Only the
// resolved encounter can award a dodge, open the guard or accept a hit.
export function hollowFooting(foe:BriarPracticeView['field']['foe'],feet:{x:number;y:number},now:number){
 if(foe.phase!=='warning'||!foe.warning||!(foe.until>now)||!inHollow(feet))return 'none';
 return briarThreat(feet,foe.warning)?'inside':'clear';
}
