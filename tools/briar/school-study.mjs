// Measure the actual first lesson against identical delayed inputs. Each
// sample starts with a fresh lesson, including a fresh Step and route.
import assert from 'node:assert/strict';
import {warmup} from './rehearsal.ts';
import {counterSteps} from '../../src/game/briar-hollow.ts';

const trials=Number(process.argv[2]??20);
assert.ok(Number.isInteger(trials)&&trials>0&&trials<=1000);
for(const kind of ['rush','sweep'])for(const slow of [false,true]){
 for(const step of [false,true])for(const hz of [30,60,120]){
  const results=[];
  for(let wait=0;wait<=2400;wait+=50){
   const result={wait,clear:0,caught:0,retreat:0};
   for(let i=0;i<trials;i++){
    const drill=warmup(kind,slow);
    const bout=drill.attempt;
    const marks=counterSteps(bout.state.foe.warning);
    assert.ok(marks.length);
    let seed=i+1;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
    const mark=marks[i%marks.length];
    let sent=false;
    for(let t=0;t<4000&&!drill.outcome;){
     if(!sent&&t>=wait){
      sent=true;
      bout.walk(mark);
      if(step)assert.ok(bout.quickstep({x:0,y:0}));
     }
     const delta=(.85+rand()*.3)*1000/hz;
     bout.tick(delta,{x:0,y:0});
     t+=delta;
    }
    assert.ok(drill.outcome);
    result[drill.outcome]++;
   }
   results.push(result);
  }
  assert.equal(results[0].clear,trials);
  assert.equal(results.at(-1).caught,trials);
  console.log(JSON.stringify({kind,slow,step,hz,trials,results}));
 }
}
