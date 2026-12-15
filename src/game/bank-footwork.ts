import {clearSegment,type Point} from './world.ts';
import {CAVE,MOONPOOL} from './moonpool.ts';
import {onBank,clearOfClaw,radius,type BankRun} from './bank-run.ts';
import {drySteps} from './bank-steps.ts';

export function bankLandings(run:BankRun){
 const steps=drySteps(run.target,radius(run));
 return run.second?steps.filter(p=>clearOfClaw(run,p)):steps;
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
