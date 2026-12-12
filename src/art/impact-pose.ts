import {FIELD_IMPACT_MS,type FieldImpact} from '../game/pumpworks-chase.ts';

// Evaluate the confirmed cue against its original deadline on each render.
// No tween to restart on the next snapshot and no change to the encounter clock.
export function impactPose(hit:FieldImpact|null|undefined,now:number,reduced:boolean){
 if(!hit||reduced||!(hit.kind==='strike'||hit.kind==='counter'))return 0;
 const age=FIELD_IMPACT_MS-(hit.until-now);
 const heavy=hit.kind==='counter';
 const peak=heavy?1:.56;
 const hold=heavy?50:0;
 if(age<0||age>=FIELD_IMPACT_MS)return 0;
 if(age<32)return peak*(1-(1-age/32)**2);
 if(age<32+hold)return peak;
 const decay=(age-32-hold)/(heavy?245:152);
 return decay>=1?0:peak*Math.cos(decay*Math.PI)*(1-decay)**2;
}
