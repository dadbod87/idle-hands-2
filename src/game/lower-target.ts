import type {LowerEnemyId,LowerView} from './lower-pumpworks.ts';
import {TILE,type Point} from './world.ts';

// Mirror the three illustrated shell heights. Leave the stones immediately
// under their feet available to walk through, even during an opening.
export const exposedShell={
 mite:{width:52,height:34,lift:17},
 crawler:{width:58,height:48,lift:26},
 collector:{width:84,height:83,lift:41},
} as const satisfies Record<LowerEnemyId,{width:number;height:number;lift:number}>;

export function shellTap(v:Pick<LowerView,'enemy'|'encounter'|'collectorCounterUsed'|'weapon'|'strikeCue'|'drawUntil'>|null,p:Point){
 const enemy=v?.enemy;
 if(!v?.encounter||!v.weapon||!enemy||enemy.phase!=='opening')return;
 const {width,height,lift}=exposedShell[enemy.id];
 const x=(p.x-enemy.position.x)*TILE,y=(p.y-enemy.position.y)*TILE;
 if(y>=-2||Math.hypot(x/(width*.5),(y+lift)/(height*.51))>1)return;
 // A second tap on the same opening must not walk into the next attack,
 // start a second draw or spend another server turn during recovery.
 if(v.collectorCounterUsed||v.drawUntil||v.strikeCue==='resetting')return 'hold';
 if(v.strikeCue==='ready')return 'strike';
}
