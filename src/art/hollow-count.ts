import {briarWindupMs} from '../game/briar-hollow.ts';

// Keep the last beat readable for a fixed time on both moves. The marks
// disappear at impact even if an older warning is still in transit.
export function hollowCount(kind:'lunge'|'sweep'|undefined,remaining:number){
 if(!kind||remaining<=0||!Number.isFinite(remaining))return 0;
 const span=briarWindupMs(kind==='sweep');
 return remaining<=240?1:Math.min(4,1+Math.ceil(3*(remaining-240)/(span-240)));
}
