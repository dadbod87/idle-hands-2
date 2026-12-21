import assert from 'node:assert/strict';
import {SluiceStep} from '../../src/game/sluice-step.ts';
import {freshHopper,stepHopper,canQueueHopper,resolveHopperQueue,swingFieldWeapon,hopperLeash} from '../../src/game/pumpworks-chase.ts';
const result=[];
for(const hz of [16,20,24,30,45,60,90,120,144]){
 const stats={hz,cases:0,counters:0,contact:0,retreat:0,refused:0,canceled:0,unavailable:0};
 for(const x of [12.75,12.85,16,19.05,19.15])for(const y of [4.35,4.45,8.5,12.5,12.6])
 for(const r of [0,0.4,1.25,2.2])for(let i=0;i<(r===0?1:36);i++){
  const feet={x:x+r*Math.cos(i*Math.PI/18),y:y+r*Math.sin(i*Math.PI/18)};
  if(!hopperLeash(feet))continue;
  for(const weapon of ['blade','rod','staff']){
   stats.cases++;
   let p={x,y},m=stepHopper({...freshHopper(),phase:'chase',feet},p,1/hz).motion;
   assert.equal(m.phase,'windup');
   m.elapsed=.92;
   const step=new SluiceStep();
   if(!step.start(0,p,m,{x:0,y:0})){stats.refused++;continue;}
   let q=null;
   for(let f=1;f<=hz;f++){
    const stride=step.consume(1000/hz);
    if(stride)p={x:p.x+stride.direction.x*stride.distance,y:p.y+stride.direction.y*stride.distance};
    const now=1000*f/hz;
    m=stepHopper(m,p,1/hz).motion;
    if(m.returning){stats.retreat++;break;}
    if(m.contact){stats.contact++;break;}
    if(!q&&canQueueHopper(m,p,weapon))q={weapon,revision:2,expires:now+300};
    if(!q)continue;
    const action=resolveHopperQueue(q,m,p,now,2,weapon);
    if(action==='counter'){
     assert.equal(swingFieldWeapon(m,p,weapon).hit,'counter');
     stats.counters++;
     break;
    }
    if(action==='cancel'){stats.canceled++;break;}
   }
  }
 }
 stats.unavailable=stats.cases-stats.counters-stats.contact-stats.retreat-stats.refused-stats.canceled;
 console.log(JSON.stringify(stats));
 result.push(stats);
}
assert.ok(result.every(r=>r.cases===r.counters));
