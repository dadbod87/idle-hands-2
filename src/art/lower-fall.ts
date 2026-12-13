import {clearedField,type LowerView} from '../game/lower-pumpworks.ts';

type Snapshot=Pick<LowerView,'room'|'enemy'|'progress'|'collectorChallenge'|'impact'>;

// Only a live encounter followed by a confirmed defeat may leave a shell.
// Retreat, death, room entry and restored save snapshots cannot trigger one.
export function confirmedFall(before:Snapshot|null,after:Snapshot|null){
 const foe=before?.enemy;
 if(!before||!after||before.room!==after.room||!foe||after.enemy)return;
 const flag=clearedField(foe.id);
 const first=!before.progress[flag]&&after.progress[flag];
 const rematch=foe.id==='collector'&&before.collectorChallenge?.status==='fighting'&&
  after.collectorChallenge?.status==='won'&&before.collectorChallenge.token===after.collectorChallenge.token;
 if(!first&&!rematch)return;
 return {id:foe.id,point:after.impact?.kind==='clear'?after.impact.point:foe.position};
}

export function fallFrame(ms:number,reduced:boolean){
 if(ms>=2600)return null;
 const landing=reduced?1:Math.max(0,Math.min(ms/460,1));
 const bounce=Math.sin(landing*Math.PI);
 return {
  drop:landing*landing,
  spread:bounce,
  turn:landing*Math.PI*1.5,
  opacity:reduced ? .76 : Math.min(1,(2600-ms)/700),
 };
}
