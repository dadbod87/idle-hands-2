// Compare one real Overtime pair across chamber positions and render rates.
// The pilot knows where to stand. No network, storage or aim assistance.
import assert from 'node:assert/strict';
import {WALK_SPEED} from '../../src/game/session.ts';
import {advanceTowards} from '../../src/game/pursuit.ts';
import {freshHopper,hopperLeash,hopperOpen,HOPPER_LEASH,swingFieldWeapon} from '../../src/game/pumpworks-chase.ts';
import {SluiceStep,stepHeading,SLUICE_STEP} from '../../src/game/sluice-step.ts';
import {splashExit,splashReturn} from '../../src/game/sluice-route.ts';
import {overtimeStep} from '../../src/game/overtime.ts';

import {isFieldWeapon} from '../../src/game/field-weapons.ts';

const intelligence=Number(process.argv.find(arg=>arg.startsWith('--intelligence='))?.slice(15)??0);
assert.ok([0,1,2].includes(intelligence));
const training={strength:0,dexterity:0,intelligence};
const kit=process.argv.find(s=>s.startsWith('--kit='))?.slice(6)??'rod';
assert.ok(isFieldWeapon(kit));
const count=Number(process.argv[2]??100);
assert.ok(Number.isInteger(count)&&count>=1&&count<=50000);
const {west,east,north,south}=HOPPER_LEASH;
const margin=Number(process.argv.find(arg=>arg.startsWith('--margin='))?.slice(9)??.36);
assert.ok(margin>=.36&&margin<=.8);
const triple=process.argv.includes('--double-time');
const boosted=process.argv.includes('--second-step');
const buffer=process.argv.includes('--buffer');
const early=process.argv.includes('--early');
assert.ok(!buffer||boosted,'--buffer requires --second-step');
const error=Number(process.argv[3]??0);
assert.ok(error>=0&&error<=.35);
for(const hz of [20,30,60,90,120])for(const delay of [250,450,550,650,750,810,900,1000]){
 // A later response to the second tell puts the press near cooldown.
 const splashDelay=early?delay+80:delay;
 const row={...(triple?{walked:0,again:0}:{}),...(early||buffer?{buffer,splashDelay,queued:0,released:0}:{}),kit,hz,delay,count,boosted,error,rush:0,splash:0,retreat:0,clear:0,counter:0,reset:0,second:0,stuck:0};
 for(let id=0;id<count;id++){
  let seed=(id+4619)*7919;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
  let p={x:west+(east-west)*rand(),y:north+(south-north)*rand()};
  const facing=rand()*Math.PI*2;
  let feet={x:p.x+1.6*Math.cos(facing),y:p.y+1.6*Math.sin(facing)};
  if(!hopperLeash(feet))feet={x:2*p.x-feet.x,y:2*p.y-feet.y};
  if(!hopperLeash(feet))feet=p;
  let m=overtimeStep({...freshHopper(),phase:'chase',feet},p,1/hz).motion;
  const step=new SluiceStep(()=>training);
  const angle=rand()*Math.PI*2,gap=error*Math.sqrt(rand());
  let due=delay,where,stepped=false,splashed=false,hit=false,out=false;
  for(let t=0;t<(triple?8000:6000);t+=1000/hz){
   if(t>=due){
    due=Infinity;
    if(m.phase==='windup'&&m.pattern==='lunge'){
     if(m.secondRush){
      const heading=stepHeading(p,m,{x:0,y:0});
      if(step.start(t,p,m,{x:0,y:0})){stepped=true;row.again++;}
      else if(heading){
       row.walked++;
       where={x:p.x+heading.x*SLUICE_STEP.distance,y:p.y+heading.y*SLUICE_STEP.distance};
       splashed=true;
      }
     }else stepped=step.start(t,p,m,{x:0,y:0});
    }else if(m.phase==='windup'&&m.pattern==='splash'&&where){
     where={x:where.x+gap*Math.cos(angle),y:where.y+gap*Math.sin(angle)};
     if(boosted&&Math.hypot(where.x-p.x,where.y-p.y)>=1.26){
      const steer={x:where.x-p.x,y:where.y-p.y};
      if(buffer&&step.buffer(t,p,m,steer))row.queued++;
      else if(step.start(t,p,m,steer))row.second++;
     }
     splashed=true;
    }else if(hopperOpen(m)){
     const back=splashReturn(m,p,kit);
     if(back)where=back;
     splashed=true;
    }
   }
   if(step.buffered&&step.release(t,p,m,{x:0,y:0})){
    row.released++;row.second++;
   }
   const s=step.consume(1000/hz);
   if(s)p={x:p.x+s.distance*s.direction.x,y:p.y+s.distance*s.direction.y};
   else if(splashed&&where)p=advanceTowards(p,where,WALK_SPEED/hz);
   if(!hopperLeash(p)){row.retreat++;out=true;break;}
   const next=overtimeStep(m,p,1/hz,triple);
   if(next.impact){
    if(m.pattern==='lunge')row.rush++;else row.splash++;
    hit=true;
   }
   if(step.resolve(m,next.motion,!!next.impact,p,t)){
    assert.ok(!next.impact&&stepped);
    if(m.pattern==='lunge')row.reset++;
   }
   if(m.phase==='charge'&&next.motion.phase==='windup'){
    splashed=false;
    if(next.motion.secondRush){due=t+1000/hz+delay;where=undefined;}
    else{
    where=splashExit(next.motion,p,margin);
    due=t+1000/hz+splashDelay;
    if(!where)row.stuck++;
    }
   }
   if(m.phase==='charge'&&next.motion.phase==='recover'){
    where=undefined;
    due=t+1000/hz+delay;
   }
   m=next.motion;
   if(hopperOpen(m)&&due===Infinity&&swingFieldWeapon(m,p,kit)?.hit==='counter'){
    if(!hit)row.counter++;
    break;
   }
   if(m.phase==='chase')break;
  }
  if(!hit&&!out)row.clear++;
 }
 if(buffer)assert.ok(row.released<=row.queued&&row.second<=count);
 assert.ok(row.clear>=row.counter&&row.reset<=row.count*(triple?2:1));
 console.log(JSON.stringify(row));
}
