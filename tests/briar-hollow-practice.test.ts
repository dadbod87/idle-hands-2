import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BriarHollowPractice} from '../server/briar-hollow-practice.ts';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,BRIAR_PRINT_STOP,HOLLOW_START} from '../src/game/briar-hollow-room.ts';
import {briarPracticeViewSchema} from '../src/game/briar-practice-protocol.ts';
import type {Point} from '../src/game/world.ts';

const feet=(position:Point)=>({room:BRIAR_HOLLOW,position});
function drawRush(practice:BriarHollowPractice,id='a'){
 let run=practice.snapshot(id,feet(HOLLOW_START),0)!;
 for(let at=50;at<=1800&&run.field.foe.phase!=='warning';at+=50){
  run=practice.snapshot(id,feet({x:12.5,y:Math.max(9.4,HOLLOW_START.y-at*.00425)}),at)!;
 }
 assert.equal(run.field.foe.phase,'warning');
 return run;
}

test('confirmed feet and the server clock decide whether a Briar rush hits',async()=>{
 const practice=new BriarHollowPractice();
 const rush=drawRush(practice);
 assert.ok(briarPracticeViewSchema.safeParse(rush).success);
 const dodge={x:rush.field.player.x+1.2,y:rush.field.player.y};
 const before=practice.snapshot('a',feet(dodge),rush.field.foe.until-1)!;
 assert.equal(before.field.foe.phase,'warning');
 const after=practice.snapshot('a',feet(dodge),rush.field.foe.until)!;
 assert.equal(after.field.health,6);
 assert.equal(after.field.foe.phase,'opening');
 const view=practice.snapshot('b',feet(HOLLOW_START),after.serverAt)!;
 assert.notEqual(view.encounter,after.encounter);
 assert.equal(view.field.foe.phase,'patrol');
 const wrong=await practice.submit('b',feet(HOLLOW_START),after.serverAt,{id:randomUUID(),encounter:rush.encounter,action:'strike'},async()=>assert.fail('The other resident cannot record this bout.'));
 assert.equal(wrong.ok,false);
 assert.equal(wrong.view?.field.foe.health,7);
});

test('invalid practice actions and a failed victory save keep the current attempt retryable',async()=>{
 const practice=new BriarHollowPractice();
 let winWrites=0;
 const submit=(resident:string,at:ReturnType<typeof feet>,time:number,raw:unknown)=>
  practice.submit(resident,at,time,raw,async()=>{
   winWrites++;
   if(winWrites===1)throw Error('Held victory save');
  });
 const rush=drawRush(practice);
 const end=rush.field.foe.until;
 const at=rush.field.player;
 const wounded=practice.snapshot('a',feet(at),end)!;
 assert.equal(wounded.field.health,4);
 assert.equal(practice.snapshot('a',feet(at),end-1),null);
 const intent={id:randomUUID(),encounter:rush.encounter,action:'eat'};
 const outside=await submit('a',{room:'trail',position:at},end,intent);
 assert.equal(outside.view,null);
 assert.equal((await submit('a',feet(at),end,{...intent,position:{x:0,y:0}})).ok,false);
 const eat=await submit('a',feet(at),end,intent);
 assert.equal(eat.ok,true);
 assert.equal(eat.view?.field.health,6);
 assert.equal(eat.view?.field.snack,false);
 assert.equal((await submit('a',feet(at),end,intent)).replayed,true);
 assert.equal((await submit('a',feet(at),end,{...intent,action:'strike'})).ok,false);
 assert.equal((await submit('a',feet(at),end,{...intent,id:randomUUID()})).ok,false);
 const strike={id:randomUUID(),encounter:rush.encounter,action:'strike'};
 const hit=await submit('a',feet(at),end,strike);
 assert.equal(hit.ok,true);
 assert.equal(hit.view?.field.foe.health,3);
 assert.equal((await submit('a',feet(at),end,strike)).view?.field.foe.health,3);
 const finalStrike={...strike,id:randomUUID()};
 await assert.rejects(submit('a',feet(at),end+470,finalStrike),/Held victory save/);
 assert.equal(practice.snapshot('a',feet(at),end+470)?.field.foe.health,3);
 const clear=await submit('a',feet(at),end+470,finalStrike);
 assert.equal(clear.view?.field.foe.phase,'cleared');
 assert.equal((await submit('a',feet(at),end+470,finalStrike)).replayed,true);
 assert.equal(winWrites,2);
 assert.equal(practice.atPrintPress('a',feet(at),end+470,rush.encounter),false);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),end+900,rush.encounter),true);
 assert.equal(practice.atPrintPress('b',feet(BRIAR_PRINT_STOP.point),end+900,rush.encounter),false);
 assert.equal(practice.atPrintPress('a',{room:'trail',position:BRIAR_PRINT_STOP.point},end+900,rush.encounter),false);
 assert.equal((await submit('a',feet(at),end+950,{...strike,id:randomUUID()})).ok,false);
 const post=feet(BRIAR_PRACTICE_POST.point);
 const rematch={id:randomUUID(),encounter:rush.encounter,action:'restart'};
 assert.equal((await submit('a',feet(at),end+960,rematch)).ok,false);
 assert.equal((await submit('a',post,end+970,rematch)).ok,false,'A denied request replays its original outcome.');
 const fresh={...rematch,id:randomUUID()};
 assert.equal((await submit('b',post,end+980,fresh)).ok,false,'Another resident cannot reset that round.');
 const again=await submit('a',post,end+990,fresh);
 assert.equal(again.ok,true);
 assert.notEqual(again.view?.encounter,rush.encounter);
 assert.equal(again.view?.field.health,6);
 assert.equal(again.view?.field.snack,true);
 assert.equal(again.view?.field.foe.health,7);
 assert.deepEqual(again.view?.field.player,post.position);
 const duplicate=await submit('a',post,end+1000,fresh);
 assert.equal(duplicate.replayed,true);
 assert.equal(duplicate.view?.encounter,again.view?.encounter);
 assert.equal((await submit('a',post,end+1010,{...fresh,id:randomUUID()})).ok,false);
 assert.equal((await submit('a',post,end+1020,{...fresh,id:randomUUID(),encounter:again.view?.encounter})).ok,false);
 assert.equal(winWrites,2,'Restarting does not commit another victory.');
 practice.leave('a');
 const next=practice.snapshot('a',feet(HOLLOW_START),end+2000)!;
 assert.notEqual(rush.encounter,next.encounter);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),end+2050,next.encounter),true);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),end+2050,rush.encounter),false);
 assert.equal((await submit('a',feet(HOLLOW_START),end+2100,intent)).ok,false);
});

test('a defeated resident can recover at the post without automatically spending an oatcake',async()=>{
 const practice=new BriarHollowPractice();
 let view=drawRush(practice);
 const encounter=view.encounter,stationary=feet(view.field.player);
 for(let count=0;count<3;count++){
  assert.equal(view.field.foe.phase,'warning');
  view=practice.snapshot('a',stationary,view.field.foe.until)!;
  assert.equal(view.field.health,4-count*2);
  assert.equal(view.field.snack,true);
  if(view.field.health>0)view=practice.snapshot('a',stationary,view.field.foe.until)!;
 }
 const post=feet(BRIAR_PRACTICE_POST.point);
 const reset=await practice.submit('a',post,view.serverAt+100,{id:randomUUID(),encounter,action:'restart'},
  async()=>assert.fail('Defeat and restart must not record a victory.'));
 assert.equal(reset.ok,true);
 assert.equal(reset.view?.field.health,6);
 assert.equal(reset.view?.field.snack,true);
 assert.equal(reset.view?.field.foe.phase,'patrol');
});
