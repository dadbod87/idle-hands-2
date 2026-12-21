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

// A refused turn never carries over to a new beat. Describe the current
// choice from the latest accepted view, including a teammate's Echo.
export function meadowRefusal(view:StormView,now:number,attempt:{hunt:number;beat:number;move:string}){
 const phase=stormPhase(view,now);
 if(!phase.ready)return 'Hunt finished · no move spent';
 if(phase.hunt!==attempt.hunt)return 'New hunt · choose again';
 const party=phase.active?view.fight:undefined;
 if(party?.you&&party.you.stun>phase.beat)return 'Recover before acting';
 if(party?.you?.last===phase.beat)return 'Already acted this beat';
 if(party&&!party.you&&party.crew.length>=10)return 'Full party · join next hunt';
 if(attempt.move==='echo'&&party?.echo)return phase.surge?'Echo ready · Shelter +4':'Echo ready · Spark or Shelter +4';
 if(phase.beat!==attempt.beat)return phase.beat>attempt.beat?'Late move · choose again':'Early move · check the beat';
 return 'Move declined · check position';
}

// Keep the footer about the next decision. The moving clock, damage and
// individual ring appear on the combat panel itself.
export function meadowAdvice(footing:'none'|'inside'|'clear',lightning:boolean,echo:boolean){
 if(footing==='clear'){
  if(lightning)return 'Stay clear for Spark, or counter with Shelter.';
  return echo?'Stay clear. Spark can release the shared Echo.':'Stay clear until you cast. Spark hits safely.';
 }
 if(lightning)return 'Shelter turns lightning back on Stormhart.';
 if(footing==='inside')return 'Tap an arrow or walk past the gold ring.';
 return echo?'Spark or Shelter releases the shared Echo.':'Spark hits hard. Echo boosts the next hit.';
}
