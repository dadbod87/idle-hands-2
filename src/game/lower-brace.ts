import type {LowerView} from './lower-pumpworks.ts';

// The earliest tap on the longest sweep can precede the normal brace window
// by 250 ms. Allow one more 100 ms view interval and 100 ms of jitter.
export function holdBrace(view:LowerView,now:number){
 if(view.braceCue!=='early'||view.clearOfWarning||!view.encounter||
    view.enemy?.phase!=='windup'||!view.enemy.warning||view.enemy.warning.kind==='pressure')return null;
 return {at:now,until:view.enemy.until,turn:view.turn,encounter:view.encounter,
  player:view.playerId,instance:view.serverInstance};
}
export function braceIntent(held:NonNullable<ReturnType<typeof holdBrace>>,view:LowerView|null,now:number){
 if(!view||view.encounter!==held.encounter||view.playerId!==held.player||view.serverInstance!==held.instance||
    view.turn!==held.turn||view.enemy?.phase!=='windup'||view.enemy.until!==held.until||view.clearOfWarning||
    view.serverAt>=held.until||now<held.at||now-held.at>450)return 'cancel';
 return view.braceCue==='early'?'wait':view.braceCue==='ready'?'brace':'cancel';
}
