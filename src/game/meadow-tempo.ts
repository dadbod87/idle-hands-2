import {BEAT,stormActionTime,stormPhase,type StormView} from './stormhart.ts';

// Show time until this resident can cast, including skipped beats. A pause
// between hunts isn't an input cooldown and should leave the track empty.
export function meadowTempo(view:StormView,now:number){
 const phase=stormPhase(view,now);
 if(!phase.active||!view.fight?.you)return {waiting:false,percent:0};
 const next=stormActionTime(view,now);
 if(next<=now)return {waiting:false,percent:100};
 const start=view.fight.start+view.fight.you.last*BEAT;
 const fraction=(now-start)/(next-start);
 return {waiting:true,percent:Math.min(99,Math.max(0,Math.floor(100*fraction)))};
}
