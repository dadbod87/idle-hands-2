import assert from 'node:assert/strict';
import {test} from 'node:test';
import {HOLLOW_POSTS,HOLLOW_WORLD,inHollow,snackHollow,startHollow,stepHollow,strikeHollow,type BriarState} from '../src/game/briar-hollow.ts';
import {clearSegment,routeTo,type Point} from '../src/game/world.ts';

const idle={x:0,y:0},north={x:0,y:-1};
function advance(state:BriarState,ms:number,direction=idle){
 const end=state.at+ms;
 while(state.at<end)state=stepHollow(state,Math.min(end,state.at+20),direction);
 return state;
}
function approach(){
 let state=startHollow();
 for(let i=0;i<100&&state.foe.phase!=='warning';i++)state=advance(state,20,north);
 assert.equal(state.foe.phase,'warning','walking into the clearing should draw a visible rush');
 assert.ok(inHollow(state.player));
 return state;
}

test('the Bailiff patrols while residents use the safe trail',()=>{
 const start=startHollow();
 const after=advance(start,3000);
 assert.notDeepEqual(after.foe.position,start.foe.position);
 assert.equal(after.foe.phase,'patrol');
 assert.equal(after.health,6);
 assert.equal(strikeHollow(after).wins,0);
 assert.equal(advance(approach(),790,{x:0,y:1}).foe.phase,'patrol');
});

test('the locked lunge can be sidestepped and countered twice for one practice tally',()=>{
 const warned=approach(),windup=warned.foe.warning!;
 const dodge=advance(warned,290,{x:1,y:0});
 assert.equal(dodge.foe.warning,windup);
 const opening=advance(dodge,warned.foe.until-dodge.at+5);
 assert.equal(opening.foe.phase,'opening');
 assert.deepEqual(opening.foe.position,windup.target);
 assert.equal(opening.health,6);
 const counter=strikeHollow(opening);
 assert.equal(counter.foe.health,3);
 assert.equal(strikeHollow(counter),counter,'recovery blocks immediate repeat contact');
 const clear=strikeHollow(advance(counter,480));
 assert.equal(clear.wins,1);
 assert.equal(clear.foe.phase,'cleared');
 assert.equal(strikeHollow(advance(clear,500)).wins,1);
});

test('staying in the warning costs Health; only an available oatcake can restore it',()=>{
 const warned=approach();
 const hit=advance(warned,warned.foe.until-warned.at+1);
 assert.equal(hit.health,4);
 assert.equal(hit.foe.phase,'chase');
 assert.equal(strikeHollow(hit).foe.health,7,'Taking a hit does not open the guard');
 const eaten=snackHollow(hit);
 assert.equal(eaten.health,6);
 const almostFull=snackHollow({...hit,health:5});
 assert.equal(almostFull.health,6);
 assert.match(almostFull.message,/Restored 1 Health/);
 assert.equal(eaten.snack,false);
 assert.equal(snackHollow({...eaten,health:4}).health,4);
 assert.equal(stepHollow(hit,hit.at-1,north),hit);
 assert.equal(stepHollow(hit,NaN,north),hit);
 assert.equal(snackHollow(startHollow()).snack,true);
 const defeated=advance(hit,9000);
 assert.equal(defeated.health,0);
 assert.match(defeated.message,/Step sideways/);
 assert.equal(strikeHollow(defeated),defeated);
 assert.notEqual(startHollow(defeated.at).health,0);
});

test('the fallen brush blocks straight travel but leaves an actual walkable detour',()=>{
 const from:Point={x:4.8,y:6.7},to:Point={x:10.2,y:6.7};
 assert.equal(clearSegment('trail',from,to,HOLLOW_WORLD),false);
 const course=routeTo('trail',from,to,HOLLOW_WORLD);
 assert.ok(course.length>1);
 assert.deepEqual(course.at(-1),to);
 assert.ok(course.every((point,i)=>clearSegment('trail',i?course[i-1]!:from,point,HOLLOW_WORLD)));
 assert.equal(inHollow({x:HOLLOW_POSTS.left+.1,y:HOLLOW_POSTS.y+.2}),false);
});

test('sidestepping clears the warning but walking back into it before contact still costs health',()=>{
 const start=approach(),side=advance(start,300,{x:1,y:0});
 assert.match(side.message,/Clear of/);
 const back=advance(side,300,{x:-1,y:0});
 assert.match(back.message,/Step sideways/);
 assert.equal(advance(back,start.foe.until-back.at).health,4);
 assert.equal(advance(side,start.foe.until-side.at).health,6);
});

test('the earned rematch alternates a raised paw and rush and needs two deliberate dodges',()=>{
 const from={x:12.5,y:8.1};
 const initial:BriarState={...startHollow(),player:{x:12.5,y:10},rematch:'sweep'};
 const sweep=stepHollow(initial,0,idle);
 assert.equal(sweep.foe.warning?.kind,'sweep');
 assert.equal(strikeHollow(sweep).foe.health,7);
 const caught=advance(sweep,1620);
 assert.equal(caught.health,4);
 assert.equal(caught.foe.phase,'chase');
 assert.equal(strikeHollow(caught).foe.health,7);
 // Move around the shoulder while the paw is raised.
 const side=advance(advance(sweep,300,{x:1,y:0}),450,north);
 const open=advance(side,1620-side.at);
 assert.deepEqual(open.foe.position,from);
 assert.equal(open.health,6);
 assert.equal(open.foe.phase,'opening');
 const first=strikeHollow(open);
 assert.equal(first.foe.health,3);
 const rush=advance(first,20);
 assert.equal(rush.foe.warning?.kind,'lunge');
 assert.equal(strikeHollow(advance(rush,480)).foe.health,3);
 const dodged=advance(rush,300,{x:0,y:1});
 const finish=strikeHollow(advance(dodged,rush.foe.until-dodged.at));
 assert.equal(finish.health,6);
 assert.equal(finish.foe.phase,'cleared');
 assert.equal(finish.wins,1);
 assert.match(finish.message,/Perfect dodge/);
 const healed=strikeHollow({...advance(dodged,rush.foe.until-dodged.at),snack:false});
 assert.doesNotMatch(healed.message,/Perfect dodge/);
 assert.equal(healed.wins,1);
});

test('a sweep aimed at the fence teaches circling instead of abandoning the bout',()=>{
 const state=startHollow();
 const near=stepHollow({...state,rematch:'sweep',player:{x:12.5,y:12.3},
  foe:{...state.foe,position:{x:12.5,y:9.6}}},0,idle);
 assert.match(near.message,/Circle behind/);
 assert.equal(advance(near,100,north).message,near.message);
 assert.equal(advance(near,100,{x:0,y:1}).foe.phase,'returning');
 const center=stepHollow({...state,rematch:'sweep',player:{x:12.5,y:10}},0,idle);
 assert.match(center.message,/Back out/);
});

test('the Mossward requires a clean dodge, pauses after a catch and leaves time for a two-hit return',()=>{
 const initial={...startHollow(0,'mossward'),player:{x:12.5,y:10}};
 const sweep=stepHollow(initial,0,idle);
 const caught=advance(sweep,1620);
 assert.equal(caught.health,4);
 assert.equal(caught.foe.phase,'chase');
 assert.equal(caught.foe.warning,null);
 const spam=strikeHollow(caught);
 assert.equal(spam.foe.health,7);
 assert.equal(advance(spam,649).foe.warning,null);
 const again=advance(spam,650);
 assert.equal(again.foe.warning?.kind,'sweep');
 const flank=advance(advance(again,300,{x:1,y:0}),450,north);
 const opening=advance(flank,again.foe.until-flank.at);
 assert.equal(opening.health,4);
 assert.equal(opening.foe.phase,'opening');
 const first=strikeHollow(opening);
 assert.equal(first.foe.health,3);
 assert.equal(strikeHollow(advance(first,480)).wins,1);
 let planted=initial;
 for(let tick=1;tick<=160;tick++)planted=strikeHollow(stepHollow(planted,tick*50,idle));
 assert.equal(planted.health,0);
 assert.equal(planted.foe.health,7);
 assert.equal(planted.wins,0);
});
