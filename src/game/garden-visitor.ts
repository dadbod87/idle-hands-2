import {GARDEN_RULES,type GardenLike} from './garden.ts';

// A visitor notices the first harvest you can actually take. After a soil
// inspection she checks the same plant, then returns to the middle arch.
export function wrenPerch(garden:GardenLike,now:number){
 const beds=garden.beds;
 const ready=beds.findIndex(b=>b&&b.readyAt<=Math.max(now,garden.observedAt)&&garden.produce[b.crop]<GARDEN_RULES.stack);
 if(ready>=0)return {bed:ready,ready:true};
 const admired=beds.findIndex(b=>b?.cared);
 const planted=beds.findIndex(Boolean);
 return {bed:admired>=0?admired:planted>=0?planted:1,ready:false};
}
