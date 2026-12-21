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

test('driving into the lowered guard breaks the rush but demands a second approach',()=>{
 const from={x:12,y:8},target={x:12,y:10.5};
 const initial=startHollow();
 const stance:BriarState={...initial,player:{x:12,y:9.45},at:600,
  foe:{...initial.foe,phase:'warning',position:from,until:1160,warning:{kind:'lunge',from,target}}};
 const broken=strikeHollow(stance);
 assert.equal(broken.foe.health,3);
 assert.equal(broken.foe.phase,'opening');
 assert.equal(broken.foe.warning,null);
 assert.equal(broken.health,6);
 assert.equal(broken.foe.position.y,stance.player.y-2.35);
 assert.equal(briarStrikeInReach(broken.player,broken.foe.position),false);
 assert.equal(strikeHollow(broken),broken);
 const finish=walk(broken,1150,{x:0,y:-.45},16);
 assert.equal(strikeHollow(finish).wins,1);
 for(const at of [260,950])assert.equal(strikeHollow({...stance,at}).foe.health,3);
 for(const outside of [{at:259},{at:951},{player:target},{player:{x:13,y:9}},
   {player:{x:12,y:7.4}},{attackAt:650},{health:0},{rematch:'lunge' as const},
   {pairStep:1 as const},{foe:{...stance.foe,variant:'mossward' as const}}]){
  assert.equal(strikeHollow({...stance,...outside}).foe.health,7,JSON.stringify(outside));
 }
});

test('only a timely rear catch can turn the first appeal sweep',()=>{
 const from={x:12,y:8},target={x:12,y:10.5};
 const initial=startHollow();
 const stance:BriarState={...initial,rematch:'sweep',player:{x:12,y:6.85},at:980,
  foe:{...initial.foe,phase:'warning',position:from,until:1620,warning:{kind:'sweep',from,target}}};
 for(const at of [710,980,1420]){
  const tug=strikeHollow({...stance,at});
  assert.equal(tug.foe.health,3);assert.equal(tug.health,6);
  assert.equal(tug.foe.phase,'chase');assert.equal(tug.foe.warning,null);
  assert.equal(tug.rematch,'lunge');assert.equal(tug.wins,0);
  assert.equal(strikeHollow(tug),tug);
 }
 for(const outside of [{at:709},{at:1421},{player:{x:12,y:8.9}},{player:{x:11,y:8}},
   {player:{x:12,y:7.7}},{player:{x:12,y:6}},{attackAt:985},{health:0},{rematch:undefined},
   {pairStep:1 as const},{pairStep:2 as const},{foe:{...stance.foe,variant:'mossward' as const}}]){
  assert.equal(strikeHollow({...stance,...outside}).foe.health,7);
 }
});
