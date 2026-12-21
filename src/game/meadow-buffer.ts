import {clearMark,nearStorm,stormActionTime,stormPhase,type Move,type StormView} from './stormhart.ts';
import type {Point} from './world.ts';

// A deliberate input near the line may wait for the next beat. This never
// extends an old beat on the server or carries a choice into a different hunt.
export const LEAD_MS=500;
export type FollowUp={move:Move;version:number;hunt:number;beat:number;at:number;clear:boolean};
export function canPrepare(view:StormView,now:number){
 const phase=stormPhase(view,now);
 return phase.active&&phase.ready&&view.fight?.you?.last===phase.beat&&
  phase.until-now<=LEAD_MS&&stormActionTime(view,now)===phase.until;
}
export function prepare(view:StormView,now:number,feet:Point,move:Move):FollowUp|null{
 if(!canPrepare(view,now)||!nearStorm({room:'square',position:feet})||move==='echo'&&view.fight?.echo)return null;
 const phase=stormPhase(view,now);
 return {move,version:view.version,hunt:phase.hunt,beat:phase.beat+1,at:phase.until,clear:clearMark(view.fight?.you?.mark,feet)};
}
export function followUp(input:FollowUp,view:StormView,now:number,feet?:Point){
 const phase=stormPhase(view,now);
 if(!feet||!nearStorm({room:'square',position:feet})||!phase.active||!phase.ready||
  view.version!==input.version||phase.hunt!==input.hunt||now<input.at-LEAD_MS||
  now>input.at+350||!view.fight?.you||input.move==='echo'&&view.fight.echo||
  input.move!=='shelter'&&input.clear&&!clearMark(view.fight.you.mark,feet))return 'cancel';
 if(now<input.at)return 'wait';
 return phase.beat===input.beat&&stormActionTime(view,now)===now?'cast':'cancel';
}
