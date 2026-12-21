import {clearSegment,type Point} from './world.ts';
import {CAVE,MICA_SEAM,MOONPOOL} from './moonpool.ts';
import {cordPoint,canParry,onBank,clearOfClaw,radius,type BankRun} from './bank-run.ts';
import {drySteps} from './bank-steps.ts';

export function bankLandings(run:BankRun){
 const steps=drySteps(run.target,radius(run));
 return run.second?steps.filter(p=>clearOfClaw(run,p)):steps;
}

// As soon as a miss is confirmed the claw cannot hurt the player again.
// Begin the ordinary walk on contact. Only advanceRun scores a gold return.
export function canTurnBack(run:BankRun){
 return run.dodged&&(run.phase==='impact'||run.phase==='return');
}

// Taps near a painted mark can aim for its centre. Only the ordinary
// walking path moves the player. Counter and damage still test actual feet.
export function bankTap(run:BankRun,feet:Point,tap:Point){
 if(!onBank(feet))return tap;
 const distance=(goal:Point)=>Math.hypot(goal.x-tap.x,goal.y-tap.y);
 if(canTurnBack(run)&&distance(run.target)<=.91&&clearSegment(MOONPOOL,feet,run.target,CAVE)){
  return run.target;
 }
 const cord=cordPoint(run);
 if(cord){
  const grip=run.hooked?run.target:cord;
  if(distance(grip)<=.69&&clearSegment(MOONPOOL,feet,grip,CAVE))return grip;
 }
 if(run.phase==='tell'&&!clearOfClaw(run,feet)){
  return bankLandings(run).find(goal=>distance(goal)<=.70&&clearSegment(MOONPOOL,feet,goal,CAVE))??tap;
 }
 return tap;
}

// Thumb, keyboard and pad all ask for the same ordinary stride. A lost
// dodge, closed window or obstructed bank can never spend a counter.
export function sealStride(run:BankRun,feet:Point){
 if(!canTurnBack(run)||!onBank(feet)||!onBank(run.target))return;
 if(!clearSegment(MOONPOOL,feet,run.target,CAVE))return;
 return run.target;
}

// A prompt near the mica seam may pause the run between attacks. A
// press during the tell must never open the inspection over a live claw.
export function canPauseBank(run:BankRun,nearby?:string){
 return nearby===MICA_SEAM.id&&(run.phase==='aim'||run.phase==='recover');
}

export function sealPrompt(run:BankRun,feet:Point){
 if(canTurnBack(run))return sealStride(run,feet)?'Return stamp':'Reach gold';
 switch(run.phase){
  case 'tell':return canParry(run,feet)?'Parry':clearOfClaw(run,feet)?'Clear':'Dodge';
  case 'impact':return run.dodged?'Clear':run.guard==='caught'?'Blocked':'Pinched';
  case 'counter':return 'Sent!';
  default:return 'Watch claw';
 }
}
