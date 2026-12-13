import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startHollow,stepHollow,briarStrikeInReach,strikeHollow,type BriarState} from '../src/game/briar-hollow.ts';
import type {Point} from '../src/game/world.ts';

const idle={x:0,y:0};
const keys=Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4),y:Math.sin(i*Math.PI/4)}));
function walk(state:BriarState,end:number,dir:Point,dt:number,until?:(state:BriarState)=>boolean){
 while(state.at<end&&!until?.(state))state=stepHollow(state,Math.min(state.at+dt,end),dir);
 return state;
}

for(const rematch of [undefined,'sweep'] as const){
 test((rematch?'sweep':'rush')+' leaves multiple keyboard escapes and a return counter across the entrance',()=>{
  for(const dt of [16,33,50])for(let x=8;x<=17.5;x+=.5){
   const first={...startHollow(),player:{x,y:12.4},rematch};
   const tell=walk(first,12000,idle,dt,s=>s.foe.phase==='warning');
   assert.ok(tell.foe.warning,'Expected a warning near '+x);
   const impact=tell.foe.until;
   assert.equal(walk(tell,impact,idle,dt).health,4);
   for(const delay of [250,500,750]){
    const start=walk(tell,tell.at+delay,idle,dt);
    const escapes=keys.filter(dir=>{
     const moved=walk(start,Math.min(impact,start.at+(rematch?720:280)),dir,dt);
     const after=walk(moved,impact,idle,dt);
     if(after.health!==6||after.foe.phase!=='opening')return false;
     const target=after.foe.position;
     const aim={x:target.x-after.player.x,y:target.y-after.player.y};
     const back=walk(after,after.foe.until-100,aim,dt,s=>briarStrikeInReach(s.player,target));
     return strikeHollow(back).foe.health===3;
    });
    assert.ok(escapes.length>=2,'Too few escapes from '+x+' at '+dt+' ms per step with '+delay+' ms delay');
   }
  }
 });
}
