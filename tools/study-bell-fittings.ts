/** Offline design study. No runtime imports this file. Run with Node 24 --experimental-strip-types. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIELD_WEAPONS} from '../src/game/field-weapons.ts';
import {HOPPER_HEALTH} from '../src/game/pumpworks.ts';
import {HOPPER_MOVEMENT,freshHopper,stepHopper,swingFieldWeapon} from '../src/game/pumpworks-chase.ts';
import {weaponRecovery,TRAINING_TIER_CAP} from '../src/game/adventurer-attributes.ts';
import {PUMPWORKS_TRAINING_MARKS,learnedCounter,learnedReach} from '../src/game/weapon-practice.ts';

const shared={windupSeconds:1.3,restSeconds:1.3};
assert.ok(readFileSync(new URL('../server/field-outing.ts',import.meta.url),'utf8')
 .includes('const sharedTiming={windupSeconds:1.3,restSeconds:1.3}'),'Review shared timing before rerunning');
const fits=[
 {name:'Bare',bonus:0,extraMs:0,extension:0},
 {name:'Brass echo',bonus:1,extraMs:120,extension:0},
 {name:'Reed wrap',bonus:-1,extraMs:0,extension:.3},
 {name:'Clean echo study',bonus:1,extraMs:200,extension:0},
];
const rod=FIELD_WEAPONS.rod;
const rows=[];
for(const [room,rules] of [['solo',HOPPER_MOVEMENT],['shared',shared]] as const){
 for(const marks of [0,PUMPWORKS_TRAINING_MARKS]){
  for(const dexterity of [0,TRAINING_TIER_CAP]){
   for(const hz of [30,60]){
    for(const fit of fits){
     const training={strength:0,dexterity};
     const counter=rod.counter+learnedCounter(marks)+fit.bonus;
     const reach=Number((rod.reach+learnedReach(marks)+fit.extension).toFixed(2));
     const recovery=weaponRecovery((Math.round(rod.cooldown*1000)+fit.extraMs)/1000,training);
     function exchange(delay:number,eager:boolean){
      let state=freshHopper();
      const player={...state.feet};
      let swings=0,deflections=0,counters=0,damage=0,open=false;
      for(let tick=0;tick<6*hz;tick++){
       state=stepHopper(state,player,1/hz,HOPPER_HEALTH,rules).motion;
       if(state.phase==='recover')open=true;
       if(open&&state.phase!=='recover')break;
       // Eager input repeats from the windup. Deliberate input waits for the opening.
       if(!open&&(!eager||state.phase==='chase'))continue;
       if(!eager&&state.elapsed*1000<delay)continue;
       const swing=swingFieldWeapon(state,player,'rod',marks,training);
       if(!swing)continue;
       swings++;
       state=swing.motion;
       if(fit.extraMs)state={...state,strikeCooldown:recovery/1000};
       if(swing.deflected)deflections++;
       if(swing.hit==='counter'){counters++;damage+=counter-(fit.name==='Clean echo study'&&deflections?1:0);}
       if(swing.hit==='strike')damage+=rod.damage;
      }
      assert.ok(open&&counters<=1);
      if(!eager)assert.ok(counters===1&&deflections===0);
      return {damage,counters,swings,deflections};
     }
     const onCue=[0,100,200,300,400].map(delay=>exchange(delay,false).damage);
     assert.ok(onCue.every((d,i)=>!i||d<=onCue[i-1]!));
     rows.push({room,marks,dexterity,hz,fit:fit.name,counter,reach,recovery,onCue,eager:exchange(0,true)});
    }
   }
  }
 }
}
assert.equal(rows.length,64);
for(let i=0;i<rows.length;i+=4){
 const [bare,brass,reed,clean]=rows.slice(i,i+4);
 assert.equal(reed.counter,bare.counter-1);
 assert.ok(Math.abs(reed.reach-bare.reach-.3)<1e-8);
 assert.equal(brass.counter,bare.counter+1);
 assert.equal(clean.counter,brass.counter);
 assert.ok(clean.eager.deflections>0);
}
console.log(JSON.stringify({enemyHealth:HOPPER_HEALTH,delayMs:[0,100,200,300,400],rows},null,2));
