// Deterministic tap study against actual solo movement. No rendering, wall clock,
// network, real residents or saved state. The simulation is not a player survey.
import {SoloBout} from './session.ts';
import {counterSteps,briarStrikeInReach} from '../../src/game/briar-hollow.ts';
import assert from 'node:assert/strict';

const runs=Number(process.argv[2]??50);
assert.ok(Number.isInteger(runs)&&runs>=1&&runs<=2000);
const initial=Number(process.argv[3]??127);
const slow=process.argv.includes('--slow');
let seed=initial;
function random(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed/4294967296;
}
const idle={x:0,y:0};
for(const mode of ['bear','appeal','moss','final']){
 for(const reaction of [300,500,700,800,900,1000,1100]){
  const row={mode,reaction,slow,runs,clean:0,wounded:0,lost:0,timeout:0,missedRush:0,missedSweep:0};
  for(let i=0;i<runs;i++){
   seed=initial+i*7919;
   const game=new SoloBout();
   game.start(mode);
   game.setSlow(slow);
   game.walk({x:12.5+random()*2-1,y:9.8+random()*.6});
   let seen=0,answer=0,hitAt=0,real=0;
   const frame=[16,33,50,67][i%4];
   while(real<45000&&!game.done){
    const prior=game.state;
    const dt=frame+Math.floor(random()*8);
    real+=dt;game.tick(dt,idle);
    const {foe,at,player,attackAt,health}=game.state;
    if(health<prior.health){
     if(prior.foe.warning?.kind==='sweep')row.missedSweep++;
     else row.missedRush++;
    }
    if(foe.warning&&seen!==foe.until){
     seen=foe.until;
     answer=real+reaction;
    }
    if(foe.warning&&answer&&real>=answer){
     const steps=counterSteps(foe.warning);
     assert.ok(steps.length>0);
     const p=steps[Math.floor(random()*steps.length)];
     const angle=2*Math.PI*random(),error=.17*Math.sqrt(random());
     game.walk({x:p.x+error*Math.cos(angle),y:p.y+error*Math.sin(angle)});
     answer=0;
    }
    if(foe.phase==='opening'&&briarStrikeInReach(player,foe.position)){
     if(!hitAt)hitAt=real+Math.floor(reaction*.62);
     if(real>=hitAt&&at>=attackAt){
      game.act('strike');
      hitAt=0;
     }
    }else hitAt=0;
   }
   if(!game.done)row.timeout++;
   else if(!game.state.health)row.lost++;
   else if(game.state.health===6)row.clean++;
   else row.wounded++;
  }
  console.log(JSON.stringify(row));
 }
}
