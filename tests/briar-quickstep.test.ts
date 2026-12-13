import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SoloBout} from '../tools/briar/session.ts';
import {HOLLOW_WORLD} from '../src/game/briar-hollow-room.ts';
import {canStand} from '../src/game/world.ts';

const idle={x:0,y:0};
function warning(){
 const game=new SoloBout();
 game.walk({x:12.5,y:9});
 for(let i=0;i<100&&!game.state.foe.warning;i++)game.tick(20,idle);
 assert.equal(game.state.foe.phase,'warning');
 game.stop();
 return game;
}
test('quickstep commits once and follows a shared practice clock with no diagonal boost',()=>{
 for(const dt of [10,20,30,50,80,100])for(const slow of [false,true]){
  const game=new SoloBout();
  const start=game.state.player;
  game.setSlow(slow);
  assert.equal(game.quickstep({x:1,y:-1}),true);
  assert.equal(game.quickstep({x:-1,y:0}),false);
  while(game.stepping)game.tick(dt,idle);
  const dx=game.state.player.x-start.x,dy=game.state.player.y-start.y;
  assert.ok(Math.abs(dx+dy)<.00001);
  assert.ok(Math.abs(Math.hypot(dx,dy)-1.36)<.00001);
  assert.equal(game.quickstep(idle),false);
  while(game.state.at<1250)game.tick(dt,idle);
  assert.equal(game.quickstep(idle),true);
  game.start('moss');
  assert.equal(game.stepWait,0);
  assert.equal(game.stepping,false);
 }
});
test('an angled quickstep clears a rush, a late step or a dash into the lane still takes damage',()=>{
 for(const [direction,left,hp] of [[{x:1,y:0},180,6],[{x:1,y:0},10,4],[{x:0,y:-1},180,4]] as const){
  const game=warning();
  const until=game.state.foe.until;
  while(game.state.at<until-left)game.tick(Math.min(25,until-left-game.state.at),idle);
  assert.equal(game.quickstep(direction),true);
  while(game.state.at<until)game.tick(10,idle);
  assert.equal(game.state.health,hp);
  if(hp===6){
   assert.equal(game.state.foe.phase,'opening');
   const prior=game.state.foe.health;
   game.act('strike');
   assert.ok(game.state.foe.health<prior);
  }
 }
});
test('repeated steps cannot pass through the clearing walls or use a nonfinite direction',()=>{
 const game=new SoloBout();
 assert.equal(game.quickstep({x:Infinity,y:0}),false);
 for(let i=0;i<8;i++){
  game.quickstep({x:1,y:0});
  for(let n=0;n<26;n++){
   game.tick(50,idle);
   assert.ok(canStand('trail',game.state.player,HOLLOW_WORLD));
  }
 }
 assert.ok(game.state.player.x<21);
});
