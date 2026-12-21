import {clearSegment,type Point} from './world.ts';
import {CAVE,MOONPOOL} from './moonpool.ts';
export const onBank=(p:Point)=>p.x>=7&&p.x<=18&&p.y>=1.75&&p.y<=4.2;
// Choose from dry, reachable points when the claw locks. Aim beyond the
// damage radius so a thumb does not have to land on its last safe pixel.
export function drySteps(from:Point,reach:number){
 const safe:Point[]=[];
 if(!onBank(from))return safe;
 for(const sign of [-1,1]){
  for(const dx of [2.45,reach+.7,reach+.4]){
   const x=from.x+dx*sign;
   if(x<7.22||x>17.78)continue;
   const y=Math.max(2.18,Math.min(3.12,from.y));
   const goal={x,y};
   if(!onBank(goal)||!clearSegment(MOONPOOL,from,goal,CAVE))continue;
   safe.push(goal);
   break;
  }
 }
 if(!safe.length){
  // At the south lip the pool can cut off the long step on one side
  // while the other would leave the arena. Fan toward the dry upper bank.
  for(const sign of [-1,1]){
   for(const dx of [1.55,1.25,.9,.5]){
    const goal={x:from.x+dx*sign,y:1.98};
    if(goal.x<7.2||goal.x>17.8||Math.hypot(dx,from.y-goal.y)<reach+.34)continue;
    if(!onBank(goal)||!clearSegment(MOONPOOL,from,goal,CAVE))continue;
    safe.push(goal);
    break;
   }
  }
 }
 return safe;
}
