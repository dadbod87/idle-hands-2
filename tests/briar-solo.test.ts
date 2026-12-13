import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SoloBout} from '../tools/briar/session.ts';
import {counterSteps,briarStrikeInReach} from '../src/game/briar-hollow.ts';

const idle={x:0,y:0};
for(const mode of ['bear','appeal','moss','final'] as const){
 test('portable '+mode+' supports a full tap route with finger error and variable frame pacing',()=>{
  for(const dt of [16,33,50,80])for(const side of [0,1])for(const [dx,dy] of [[0,0],[.17,0],[-.17,0],[0,.17],[0,-.17]]){
   const bout=new SoloBout();
   bout.start(mode);
   bout.walk({x:12.5,y:10});
   let answered=0,seen=0,impacts=0;
   for(let t=0;t<15000&&!bout.done;t+=dt){
    bout.tick(dt,idle);
    const {field,serverAt}=bout.view(),{foe}=field;
    if(foe.warning&&foe.until!==answered){
     if(!seen)seen=serverAt;
     if(serverAt-seen>=400){
      const steps=counterSteps(foe.warning);
      const p=steps[side]??steps[0];
      assert.ok(p);
      bout.walk({x:p.x+dx,y:p.y+dy});
      answered=foe.until;seen=0;
     }
    }
    if(foe.phase==='opening'&&field.readyAt!<=serverAt&&briarStrikeInReach(field.player,foe.position)){
     bout.act('strike');impacts++;
    }
   }
   const where=JSON.stringify({mode,dt,side,dx,dy});
   assert.equal(bout.state.wins,1,where);
   assert.equal(bout.state.health,6,where);
   assert.equal(impacts,2,where);
   assert.match(bout.view().field.message,/Bailiff|Appeal|Mossward|Final appeal/);
   assert.match(bout.report!.summary,/Untouched/);
   bout.start('bear');
   assert.equal(bout.state.rematch,undefined);
   assert.equal(bout.state.foe.variant,undefined);
   assert.equal(bout.state.snack,true);
  }
 });
}
test('manual steering cancels a tap and stopping clears the previous route',()=>{
 const bout=new SoloBout();
 bout.walk({x:12.5,y:10});
 bout.tick(50,{x:1,y:0});
 const player=bout.state.player;
 assert.ok(player.x>12.5);
 bout.tick(100,idle);
 assert.deepEqual(bout.state.player,player);
 bout.walk({x:13,y:9});bout.stop();bout.tick(50,idle);
 assert.deepEqual(bout.state.player,player);
});

test('a second hit breaks the final appeal chain and a fresh pair is required',()=>{
 const bout=new SoloBout();
 bout.start('final');bout.walk({x:12.5,y:10});
 const wait=(check:()=>boolean)=>{
  for(let t=0;t<6000&&!check();t+=20)bout.tick(20,idle);
  assert.ok(check());
 };
 const avoid=()=>{
  const warning=bout.state.foe.warning!;
  bout.walk(counterSteps(warning)[0]!);
  wait(()=>!bout.state.foe.warning);
 };
 wait(()=>!!bout.state.foe.warning);avoid();
 assert.equal(bout.state.pairStep,2);
 wait(()=>!!bout.state.foe.warning);
 wait(()=>!bout.state.foe.warning);
 assert.equal(bout.state.health,4);
 assert.equal(bout.state.pairStep,1);
 assert.equal(bout.state.foe.phase,'chase');
 bout.act('strike');
 assert.equal(bout.state.foe.health,7);
 wait(()=>!!bout.state.foe.warning);avoid();
 assert.equal(bout.state.pairStep,2);
 assert.equal(bout.state.foe.phase,'chase');
 wait(()=>!!bout.state.foe.warning);avoid();
 assert.equal(bout.state.foe.phase,'opening');
 assert.equal(bout.state.health,4);
});

test('standing in the first rush and mashing strike cannot wear down the Bailiff',()=>{
 for(const y of [9.6,10,10.4]){
  const bout=new SoloBout();
  bout.start('bear');
  bout.state.player={x:12.5,y};
  const full=bout.state.foe.health;
  for(let t=0;t<30000&&!bout.done;t+=50){
   bout.tick(50,idle);
   bout.act('strike');
   if(bout.state.health===3)bout.act('eat');
   assert.equal(bout.state.foe.health,full);
  }
  assert.equal(bout.state.health,0);
  assert.equal(bout.state.wins,0);
  bout.start('bear');
  assert.equal(bout.state.health,6);
 }
});

test('one oatcake carries damage, food and clean dodges across the circuit and forbids skipping a bout',()=>{
 for(const injured of [false,true]){
  const game=new SoloBout();
  game.startCircuit();
  for(let round=0;round<4;round++){
   assert.equal(game.advance(),false);
   assert.equal(game.state.health,injured&&round===1?4:6);
   assert.equal(game.state.snack,!injured||round<2);
   if(injured&&round===1)game.act('eat');
   game.walk({x:12.5,y:10});
   let skip=injured&&round===0,answered=0;
   for(let n=0;n<400&&!game.done;n++){
    game.tick(40,idle);
    const {foe,player,at,attackAt}=game.state;
    if(foe.warning&&foe.until!==answered){
     answered=foe.until;
     if(skip)skip=false;
     else game.walk(counterSteps(foe.warning)[0]!);
    }
    if(foe.phase==='opening'&&at>=attackAt&&briarStrikeInReach(player,foe.position))game.act('strike');
    game.view();
   }
   assert.equal(game.state.wins,1,game.challenge);
   assert.match(game.report!.summary,injured&&!round?/scratch/:/Untouched/);
   assert.equal(game.recap.split('\n').length,round+1);
   assert.equal(game.advance(),round!==3);
  }
  assert.match(game.challenge,/Circuit won/);
  assert.equal(game.ribbons.filter(row=>row.earned).length,injured?4:5);
  assert.equal(game.newRibbons.includes('Leftovers'),!injured);
  assert.match(game.report!.streak,injured?/row · 3/:/row · 4/);
  assert.match(game.recap,injured?/Bailiff · 1 hit · 4 HP left/:/Bailiff · Untouched · 6 HP left/);
  assert.match(game.recap,/Mossward · Untouched · 6 HP left/);
  assert.ok(game.challenge.includes('8 dodges · 8 counters · '+Number(injured)+' hits taken'),game.challenge);
  game.start('final');
  assert.equal(game.challenge,'');
  assert.equal(game.recap,'');
  assert.equal(game.state.snack,true);
 }
});

test('slow practice scales movement and warning clocks together and can be turned off mid-bout',()=>{
 const slow=new SoloBout(),regular=new SoloBout();
 slow.setSlow(true);
 for(let n=0;n<30;n++){
  slow.tick(100,{x:0,y:-1});
  regular.tick(70,{x:0,y:-1});
  assert.deepEqual(slow.state,regular.state);
 }
 slow.setSlow(false);
 slow.tick(50,idle);
 regular.tick(50,idle);
 assert.deepEqual(slow.state,regular.state);
});

for(const dt of [16,33,50,80])for(const edge of [-1,1])test('Bare paws without chalk lookups, '+dt+' ms frames, side '+edge,()=>{
 const game=new SoloBout();
 game.startCircuit(true);
 for(let round=0;round<4;round++){
  assert.equal(game.suddenDeath,true);
  game.act('eat');
  assert.equal(game.state.health,2);
  assert.equal(game.state.snack,false);
  game.walk({x:12.5+edge*.45,y:10});
  let last=0,reactAt=0;
  for(let i=0;i<15000/dt&&!game.done;i++){
   game.tick(dt,idle);
   const {foe,player,at,attackAt}=game.state;
   if(foe.warning&&foe.until!==last){
    last=foe.until;reactAt=at+350;
   }
   if(foe.warning&&reactAt&&at>=reactAt){
    // Read only the lane or fan. Walk perpendicular to its centerline,
    // favoring the side closer to the middle of the clearing.
    const {from,target,kind}=foe.warning;
    const angle=Math.atan2(target.y-from.y,target.x-from.x);
    const anchor=kind==='sweep'?from:target;
    const choices=[-1,1].map(side=>({
     x:anchor.x-side*1.2*Math.sin(angle),y:anchor.y+side*1.2*Math.cos(angle),
    }));
    const center=(p:typeof player)=>Math.hypot(p.x-13,p.y-8);
    game.walk(choices.sort((a,b)=>center(a)-center(b))[0]!);
    reactAt=0;
   }
   if(foe.phase==='opening'&&at>=attackAt)game.act('strike');
   game.view();
  }
  assert.match(game.report!.summary,/Untouched/);
  assert.equal(game.advance(),round!==3);
 }
 assert.match(game.challenge,/Bare paws won/);
 assert.ok(game.newRibbons.includes('Paw and order'));
 assert.equal(game.newRibbons.includes('Lunch break'),false);
 game.startCircuit();
 assert.equal(game.suddenDeath,false);
 assert.equal(game.state.health,6);
 assert.equal(game.state.snack,true);
});
