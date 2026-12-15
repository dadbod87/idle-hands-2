import {clearSegment,type Point} from './world.ts';
import {CAVE,MOONPOOL} from './moonpool.ts';
import {onBank,radius,clearOfClaw,type BankRun} from './bank-run.ts';

// Choose from dry, reachable points when the claw locks. Aim beyond the
// damage radius so a thumb does not have to land on its last safe pixel.
export function bankLandings(run:BankRun){
 const from=run.target,reach=radius(run);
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

// Taps near a painted mark can aim for its centre. Only the ordinary
// walking path moves the player. Counter and damage still test actual feet.
export function bankTap(run:BankRun,feet:Point,tap:Point){
 if(!onBank(feet))return tap;
 const distance=(goal:Point)=>Math.hypot(goal.x-tap.x,goal.y-tap.y);
 if(run.phase==='return'&&distance(run.target)<=.91&&clearSegment(MOONPOOL,feet,run.target,CAVE)){
  return run.target;
 }
 if(run.phase==='tell'&&!clearOfClaw(run,feet)){
  return bankLandings(run).find(goal=>distance(goal)<=.70&&clearSegment(MOONPOOL,feet,goal,CAVE))??tap;
 }
 return tap;
}
