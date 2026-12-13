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

test('holding a movement key past the retreat posts never walks off the fixed Solo camera',()=>{
 for(const move of [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}]){
  const game=new SoloBout();
  for(let i=0;i<90;i++){
   if(i%21===0)game.quickstep(move);
   game.tick(80,move);
   const {x,y}=game.state.player;
   assert.ok(x>6.5&&x<19.5&&y>3.4&&y<16);
  }
 }
});

test('the woodland silhouettes leave the playable rectangle clear',async()=>{
 const {treeLine}=await import('../tools/briar/woodland.ts');
 for(const [x,y,scale] of treeLine){
  const half=36*scale/32;
  assert.ok(x+half<7.5||x-half>19.5||y+.2<4.75||y-102*scale/32>16.35, 'Tree '+x+','+y+' enters the arena');
 }
});

test('a fractional browser frame during quickstep always yields back to the renderer',()=>{
 for(const slow of [false,true]){
  const bout=new SoloBout();
  bout.state.at=8432.314159;
  bout.setSlow(slow);
  assert.ok(bout.quickstep({x:1,y:0}));
  for(let i=0;i<30;i++)bout.tick(1000/60+(i%3)*.017,idle);
  assert.equal(bout.stepping,false);
  assert.ok(Math.abs(bout.state.at-8432.314159-(500+.51)*(slow ? .7 : 1))<1e-6);
 }
});

test('Step honors both short and distant tap destinations while steering overrides the route',()=>{
 for(const distance of [.46,1.35,2.35]){
  const game=new SoloBout(),p=game.state.player;
  game.walk({x:p.x+distance,y:p.y});
  assert.ok(game.quickstep(idle));
  for(let i=0;i<50;i++){
   game.tick(16.667,idle);
   assert.ok(game.state.player.x<=p.x+distance+.06);
  }
  assert.ok(Math.abs(game.state.player.x-p.x-distance)<.06);
 }
 const game=new SoloBout(),p=game.state.player;
 game.walk({x:p.x+2.3,y:p.y});
 assert.ok(game.quickstep({x:-1,y:0}));
 for(let i=0;i<50;i++)game.tick(16.667,idle);
 assert.ok(Math.abs(game.state.player.x-p.x+1.36)<.001);
});

test('the destination marker judges the tapped spot against the locked lane and clears on manual input',()=>{
 const bout=warning();
 const warningAim=bout.state.foe.warning!;
 bout.walk(warningAim.target);
 assert.equal(bout.destination?.danger,true);
 bout.walk({x:warningAim.target.x+1.4,y:warningAim.target.y});
 assert.equal(bout.destination?.danger,false);
 bout.tick(20,{x:1,y:0});
 assert.equal(bout.destination,undefined);
});

test('Step holds one late input through recovery without shortening it',()=>{
 for(const slow of [false,true])for(const dt of [9,16.67,50,100]){
  const game=new SoloBout();
  game.setSlow(slow);
  assert.ok(game.requestStep({x:1,y:0}));
  while(game.stepWait>175)game.tick(20,idle);
  assert.equal(game.requestStep(idle),false);
  while(game.stepWait>130)game.tick(dt,idle);
  const from=game.state.player.x;
  assert.ok(game.requestStep({x:-1,y:0}));
  assert.equal(game.requestStep({x:1,y:0}),false);
  while(game.state.at<1250){
   assert.equal(game.state.player.x,from);
   game.tick(dt,idle);
  }
  if(game.state.at===1250)game.tick(dt,idle);
  assert.ok(game.stepping);
  assert.ok(game.state.player.x<from);
  assert.equal(game.stepQueued,false);
  assert.ok(Math.abs(game.state.at+game.stepWait-2500)<.0001);
 }
});

test('a new tap, explicit cancel or new round disarms the buffered Step',()=>{
 for(const reset of ['tap','pause','round']){
  const game=new SoloBout();
  game.requestStep({x:1,y:0});
  for(let i=0;i<12;i++)game.tick(100,idle);
  assert.ok(game.requestStep({x:-1,y:0}));
  if(reset==='tap')game.walk(game.state.player);
  if(reset==='pause')game.cancelStep();
  if(reset==='round')game.start('moss');
  game.tick(100,idle);
  assert.equal(game.stepQueued,false);
  assert.equal(game.stepping,false);
  assert.equal(game.stepWait,0);
 }
});
