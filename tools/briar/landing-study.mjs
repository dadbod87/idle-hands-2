// Sample the optional preview across the entire practice floor. The guide
// predicts the projected end of a burst, not safety along the way.
import assert from 'node:assert/strict';
import {landingGuide,Quickstep} from './quickstep.ts';
import {startHollow,briarThreat,inHollow,HOLLOW_POSTS,HOLLOW_WORLD} from '../../src/game/briar-hollow.ts';
import {HOLLOW_NORTH} from '../../src/game/briar-hollow-room.ts';
import {clearSegment} from '../../src/game/world.ts';
const spacing=Number(process.argv[2]??.25);
assert.ok(spacing>=.02&&spacing<=.5);
for(const kind of ['sweep','lunge'])for(const hz of [20,30,60,90,120]){
 const row={kind,hz,spacing,clear:0,danger:0,exit:0,wrong:0,hidden:0};
 const base=startHollow(0,kind==='sweep'?'mossward':undefined);
 for(let x=HOLLOW_POSTS.left+.01;x<HOLLOW_POSTS.right;x+=spacing)
 for(let y=HOLLOW_NORTH+.01;y<HOLLOW_POSTS.y;y+=spacing){
  const player={x,y};
  const from={x:x<13?x+1:x-1,y};
  if(!clearSegment('trail',from,player,HOLLOW_WORLD)||!inHollow(player))continue;
  const warning={from,target:player,kind};
  const state={...base,player,foe:{...base.foe,position:from,phase:'warning',until:1100,warning}};
  for(let i=0;i<360;i+=3){
   const angle=i*Math.PI/180,d={x:Math.cos(angle),y:Math.sin(angle)};
   const guide=landingGuide(state,d);
   if(!guide){row.hidden++;continue;}
   const burst=new Quickstep();
   burst.begin(0,d);
   let result=state;
   for(let frame=0;frame<24&&burst.active(result.at);frame++)result=burst.advance(result,1000/hz);
   assert.ok(!burst.active(result.at));
   const expected=!inHollow(result.player)?'exit':briarThreat(result.player,warning)?'danger':'clear';
   row[guide.state]++;
   if(guide.state!==expected){
    if(!row.wrong)console.error({player,i,guide,actual:result.player,expected});
    row.wrong++;
   }
  }
 }
 console.log(JSON.stringify(row));
}
