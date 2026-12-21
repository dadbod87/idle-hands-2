import {GARDEN_RULES,type GardenState} from './garden.ts';
import {workshopRank} from './workshop-trades.ts';

export type FlowerUse='print'|'trellis'|'locked';
export function flowerAdvice(use:FlowerUse){
 switch(use){
  case 'print':return {line:'Your marigold has sat for a portrait. You keep the flower.',route:'print'};
  case 'trellis':return {line:'Mabel’s trellis needs two pine bundles and a marigold. Yours has volunteered.',route:'trellis'};
  case 'locked':return {line:'Save that marigold. First Pressing unlocks Mabel’s trellis.'};
 }
}
export function adaAdvice(s:Pick<GardenState,'practice'|'seeds'|'beds'|'produce'|'errand'|'observedAt'>,now:number,flowers:FlowerUse='locked'){
 const rank=workshopRank('gardening',s.practice);
 const title=rank.level>1?rank.title+', ':'';
 const bed=s.beds.findIndex(b=>b&&b.readyAt<=Math.max(now,s.observedAt)&&s.produce[b.crop]<GARDEN_RULES.stack);
 if(bed>=0)return {line:title+'bed '+(bed+1)+' is ready. I heard a very small round of applause.',route:'beds'};
 if(s.errand.accepted&&!s.errand.assembled&&s.errand.pieces.length===3)
  return {line:'All three pieces! Assemble the marker before one of them develops a bend.'};
 if(s.produce.radish)return {line:title+'the café wants a word with your radish. I told it to bring a witness.',route:'cafe'};
 if(s.produce.marigold)return flowerAdvice(flowers);
 if(s.errand.assembled)return {line:'Your marker passed inspection. We tilted the inspector.'};
 if(s.errand.accepted)return {line:'Find the missing stakes below. Try to look surprised when one is straight.'};
 if(s.beds.some(Boolean))return {line:'Your crop can mind itself. Fancy a stake errand while it grows?'};
 if(rank.level>1)return {line:title+'the beds are taking applications. Plant your next crop.'};
 if(!s.seeds.radish)return {line:'Check Starter seed help if you are short of seeds.'};
 return {line:'Start a radish in the beds. Five minutes. Just long enough for a small scandal.'};
}
