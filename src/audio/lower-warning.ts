import type {LowerView} from '../game/lower-pumpworks.ts';

// Consume a warning even when sound is muted or a menu is open. Repainting
// the same warning on return should never play it late.
export function lowerWarningSound(){
 let last='';
 return (view:LowerView,now:number)=>{
  const enemy=view.enemy;
  if(!view.encounter||enemy?.phase!=='windup'||!enemy.warning)return;
  const key=[view.serverInstance,view.playerId,view.encounter,enemy.until].join(':');
  if(last===key)return;
  last=key;
  if(enemy.until-now<=120)return;
  return enemy.warning.kind;
 };
}
