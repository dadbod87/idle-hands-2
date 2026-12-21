import {LOWER_ENEMIES,SWEEP_HALF_ANGLE,sweepHeading,type LowerView} from '../game/lower-pumpworks.ts';

type View=Pick<LowerView,'encounter'|'enemy'|'serverAt'|'impact'>;

// Project the *pose* between snapshots. Never advance the combat phase:
// even a very late packet cannot discharge the rake or grant a counter.
export class ValveMotion {
 private locked?:{encounter:string;heading:number;until:number};
 private sample=-1;
 private at=0;
 private progress=0;

 read(view:View|null,clock:number,reduced:boolean){
  const enemy=view?.enemy;
  if(!view?.encounter||enemy?.id!=='crawler'||enemy.phase==='chase'){
   this.locked=undefined;this.progress=0;
   return;
  }
  if(this.sample!==view.serverAt){this.at=clock;this.sample=view.serverAt;}
  const now=view.serverAt+Math.max(0,clock-this.at);
  const rule=LOWER_ENEMIES.crawler;
  if(enemy.phase==='windup'&&enemy.warning?.kind==='sweep'){
   const {from,target}=enemy.warning;
   if(this.locked?.encounter!==view.encounter||this.locked.until!==enemy.until){
    this.locked={encounter:view.encounter,heading:sweepHeading(from,target),until:enemy.until};
    this.progress=0;
   }
   this.progress=Math.min(1,Math.max(this.progress,1-(enemy.until-now)/rule.windup));
   const load=reduced?1:Math.floor(this.progress*16)/16;
   return {load,angle:this.locked.heading-(reduced?0:SWEEP_HALF_ANGLE*load),stroke:0};
  }
  const lock=this.locked,start=enemy.until-rule.opening;
  const elapsed=now-start;
  if(reduced||!lock||lock.encounter!==view.encounter||view.impact?.kind==='bind'||
     start<lock.until||elapsed<0||elapsed>=240){
   this.locked=undefined;
   return;
  }
  const stroke=(1+Math.floor(elapsed/20))/12;
  return {load:0,angle:lock.heading+SWEEP_HALF_ANGLE*(2*stroke-1),stroke};
 }
}
