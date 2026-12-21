import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bailiffRush,combatReadout,contactLabels,hopperLabels} from '../src/art/combat-readout.ts';

const warning={encounter:'a',sequence:1,hp:6,enemy:7,warning:true,opening:false};
const open={...warning,sequence:2,warning:false,opening:true};

test('confirmed rush outcomes distinguish hits, dodges, healing and counters',()=>{
 assert.equal(combatReadout(warning,open).player,'Dodge');
 assert.equal(combatReadout(warning,open).dodge,true);
 for(const hp of [4,7])assert.equal(combatReadout(warning,{...open,hp}).dodge,false);
 const hit={...open,hp:4};
 assert.equal(combatReadout(warning,hit).player,'−2 HP');
 assert.equal(combatReadout(hit,{...open,sequence:3}).player,'+2 HP');
 assert.equal(combatReadout(open,{...open,sequence:3,enemy:3}).enemy,'Counter −4');
 assert.equal(combatReadout(warning,{...open,enemy:5}).enemy,'−2');
});
test('loading, retreat, repeated and stale views never invent hits',()=>{
 assert.deepEqual(combatReadout(undefined,warning),{});
 assert.deepEqual(combatReadout(open,warning),{});
 assert.deepEqual(combatReadout(open,open),{});
 assert.deepEqual(combatReadout(open,{...open,sequence:3,hp:2,encounter:'b'}),{});
 assert.equal(combatReadout(warning,{...open,opening:false}).player,undefined);
 assert.equal(combatReadout({...open,enemy:1},{...open,sequence:3}).enemy,undefined);
});
test('two close hits stay above both sprites and on opposite sides',()=>{
 const player={x:100,y:130};
 for(const enemy of [{x:100,y:175},{x:100,y:90},{x:62,y:140},{x:131,y:120}]){
  const labels=contactLabels(player,enemy);
  assert.ok(Math.abs(labels.enemy.x-labels.player.x)>=96);
  assert.ok(Math.max(labels.enemy.y,labels.player.y)<Math.min(player.y,enemy.y)-60);
 }
});
test('a hopper crossing the player between brace and counter cannot flip the text lanes',()=>{
 const player={x:200,y:200};
 const brace=hopperLabels(player,{x:195,y:191},32).player;
 const counter=hopperLabels(player,{x:210,y:160},32).enemy;
 assert.ok(counter.x-brace.x>=125);
 assert.ok(brace.y<160-100);
 assert.ok(counter.y<160-100);
 assert.equal(hopperLabels(player,{x:425,y:200},32).enemy.x,425);
});

test('Bailiff pushes off late and waits for confirmed contact at every frame rate',()=>{
 assert.equal(bailiffRush(1160),0);
 assert.equal(bailiffRush(210),0);
 assert.equal(bailiffRush(105),.42);
 for(const step of [16,33,100]){
  let previous=0;
  for(let remaining=300;remaining>=-250;remaining-=step){
   const fraction=bailiffRush(remaining);
   assert.ok(fraction>=previous&&fraction<1);
   previous=fraction;
  }
  assert.equal(previous,.84);
 }
});

import {swingPose,confirmedSwing} from '../src/art/combat-readout.ts';
test('the confirmed trail distinguishes guard, miss and contact without guessing on arrival',()=>{
 assert.equal(confirmedSwing(undefined,warning,true,true),undefined);
 assert.equal(confirmedSwing(open,warning,false,false),undefined);
 assert.equal(confirmedSwing(warning,open,false,false),'miss');
 assert.equal(confirmedSwing(warning,open,true,true),'guard');
 assert.equal(confirmedSwing(warning,{...open,enemy:6},true,false),'hit');
 assert.equal(confirmedSwing(open,{...open,sequence:3,enemy:3},true,true),'counter');
});
test('the strike follows a bounded arc and reduced motion gets one still',()=>{
 for(const remaining of [-1,0,271,NaN])assert.equal(swingPose(remaining,false),undefined);
 let previous=-1;
 for(let remaining=270;remaining>0;remaining--){
  const pose=swingPose(remaining,false)!;
  assert.ok(pose.turn>=previous&&pose.turn<.56&&pose.scale>=.73&&pose.scale<=1.11&&pose.alpha>0&&pose.alpha<=1);
  const back=swingPose(remaining,false,true)!;
  assert.equal(back.turn,-pose.turn);
  assert.ok(back.scale>pose.scale&&back.scale<=1.2);
  assert.deepEqual(swingPose(remaining,true,true),swingPose(remaining,true));
  previous=pose.turn;
  assert.deepEqual(swingPose(remaining,true),{turn:0,scale:1,alpha:1});
 }
});

test('paired attacks acknowledge each dodge without treating a reset or a hit as a dodge',()=>{
 const first={...warning,pairStep:1 as const};
 const middle={...open,pairStep:2 as const,opening:false,chasing:true};
 assert.equal(combatReadout(first,middle).player,'Dodge 1/2');
 assert.equal(combatReadout(first,{...middle,chasing:false}).player,undefined);
 assert.equal(combatReadout(first,{...middle,pairStep:1}).player,undefined);
 assert.equal(combatReadout(first,{...middle,hp:4}).player,'−2 HP');
 assert.equal(combatReadout({...warning,pairStep:2},{...open,pairStep:1}).player,'Dodge 2/2');
});

import {HitLabel} from '../src/phaser/HitLabel.ts';
test('combat readouts stay in the camera during a rise and return to their original anchor after a resize',()=>{
 const worldView={left:20,right:320,top:50,bottom:230};
 const caption={
  width:110,height:24,x:0,y:0,visible:false,
  setVisible(value:boolean){this.visible=value;return this;},
  setPosition(x:number,y:number){this.x=x;this.y=y;return this;},
  setOrigin(){return this;},setDepth(){return this;},setText(){return this;},setColor(){return this;},setAlpha(){return this;},
 };
 const scene={cameras:{main:{worldView}},add:{text:()=>caption}};
 const hit=new HitLabel(scene as unknown as ConstructorParameters<typeof HitLabel>[0]);
 hit.show(100,{x:305,y:40},'Counter −4','#ffe294');
 hit.paint(520,false);
 assert.deepEqual([caption.x,caption.y],[261,66]);
 worldView.top=0;worldView.right=480;
 hit.paint(520,false);
 assert.deepEqual([caption.x,caption.y],[305,30]);
 hit.paint(520,true);
 assert.equal(caption.y,40);
 hit.paint(1200,false);
 assert.equal(caption.visible,false);
});

import {hollowDepth} from '../src/art/combat-readout.ts';
test('Briar rush interpolation cannot hide the local traveler or dim a standing foe',()=>{
 for(const dx of [-34,-16,0,16,34]){
  const layer=hollowDepth(240+dx,340,240,310,false);
  assert.ok(layer.depth<310);
  assert.equal(layer.alpha,1);
 }
 assert.deepEqual(hollowDepth(280,340,240,310,false),{depth:340,alpha:1});
 assert.deepEqual(hollowDepth(240,380,240,310,false),{depth:380,alpha:1});
 assert.deepEqual(hollowDepth(240,310,240,310,true),{depth:310,alpha:.42});
});

import {hollowFacing} from '../src/art/combat-readout.ts';
test('a stopped sidestep faces the opening, including the last contact, without steering the next walk',()=>{
 const field={health:6,player:{x:5,y:6},effectUntil:0,snack:false,message:'',
  foe:{position:{x:4,y:6},phase:'opening' as const,health:3,until:3000,warning:null}};
 assert.equal(hollowFacing('east',false,field,1100),'west');
 assert.equal(hollowFacing('east',true,field,1100),'east');
 assert.equal(hollowFacing('east',false,{...field,health:0},1100),'east');
 const won={...field,foe:{...field.foe,phase:'cleared' as const,health:0},effectUntil:1370};
 assert.equal(hollowFacing('east',false,won,1100),'west');
 assert.equal(hollowFacing('east',false,won,1370),'east');
 for(const phase of ['returning','warning','chase','patrol'] as const){
  assert.equal(hollowFacing('east',false,{...field,foe:{...field.foe,phase}},1100),'east');
 }
});

test('the seated Bailiff stays legible beside the player and fades smoothly into an overlap',()=>{
 assert.equal(hollowDepth(277,330,240,310,true).alpha,1);
 let last=1;
 for(let offset=36;offset>=0;offset--){
  const layer=hollowDepth(240+offset,330,240,310,true);
  assert(layer.alpha<=last&&last-layer.alpha<.04);
  if(offset<36)assert(layer.depth<=310);
  last=layer.alpha;
 }
 assert.equal(last,.42);
});
