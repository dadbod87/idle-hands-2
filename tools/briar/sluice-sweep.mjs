// Sweep the chamber, including edges, when a player Steps from the marked aim.
// This measures geometry only, not timing or the player's reaction.
import {HOPPER_LEASH as bounds,freshHopper,hopperLeash,clearOfHopper,swingFieldWeapon} from '../../src/game/pumpworks-chase.ts';
import {SLUICE_STEP,stepHeading} from '../../src/game/sluice-step.ts';
const total={marked:0,stuck:0,hit:0,outOfReach:0};
for(let x=0;x<=32;x++)for(let y=0;y<=33;y++)for(let i=0;i<72;i++){
 const aim={x:bounds.west+(bounds.east-bounds.west)*x/32,y:bounds.north+(bounds.south-bounds.north)*y/33};
 const angle=i*Math.PI/36;
 const origin={x:aim.x+Math.cos(angle)*1.5,y:aim.y+Math.sin(angle)*1.5};
 if(!hopperLeash(origin))continue;
 const m={...freshHopper(),origin,feet:origin,aim,phase:'windup'};
 const h=stepHeading(aim,m,{x:0,y:0});
 total.marked++;
 if(!h){total.stuck++;continue;}
 const end={x:aim.x+h.x*SLUICE_STEP.distance,y:aim.y+h.y*SLUICE_STEP.distance};
 if(!clearOfHopper(m,end))total.hit++;
 if(swingFieldWeapon({...m,feet:aim,phase:'recover'},end,'blade')?.hit!=='counter')total.outOfReach++;
}
console.log(total);
if(!total.marked||total.stuck||total.hit||total.outOfReach)process.exitCode=1;
