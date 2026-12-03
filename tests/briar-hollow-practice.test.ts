import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BriarHollowPractice} from '../server/briar-hollow-practice.ts';
import {BRIAR_HOLLOW,BRIAR_PRINT_STOP,HOLLOW_START} from '../src/game/briar-hollow-room.ts';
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

test('confirmed feet and the server clock decide whether a Briar rush hits',()=>{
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
 const wrong=practice.submit('b',feet(HOLLOW_START),after.serverAt,{id:randomUUID(),encounter:rush.encounter,action:'strike'});
 assert.equal(wrong.ok,false);
 assert.equal(wrong.view?.field.foe.health,7);
});

test('invalid actions, replay and persistent inventory are isolated from the field result',()=>{
 const practice=new BriarHollowPractice();
 const rush=drawRush(practice);
 const end=rush.field.foe.until;
 const at=rush.field.player;
 const wounded=practice.snapshot('a',feet(at),end)!;
 assert.equal(wounded.field.health,4);
 assert.equal(practice.snapshot('a',feet(at),end-1),null);
 const intent={id:randomUUID(),encounter:rush.encounter,action:'eat'};
 const outside=practice.submit('a',{room:'trail',position:at},end,intent);
 assert.equal(outside.view,null);
 assert.equal(practice.submit('a',feet(at),end,{...intent,position:{x:0,y:0}}).ok,false);
 const eat=practice.submit('a',feet(at),end,intent);
 assert.equal(eat.ok,true);
 assert.equal(eat.view?.field.health,6);
 assert.equal(eat.view?.field.snack,false);
 assert.equal(practice.submit('a',feet(at),end,intent).replayed,true);
 assert.equal(practice.submit('a',feet(at),end,{...intent,action:'strike'}).ok,false);
 assert.equal(practice.submit('a',feet(at),end,{...intent,id:randomUUID()}).ok,false);
 const strike={id:randomUUID(),encounter:rush.encounter,action:'strike'};
 const hit=practice.submit('a',feet(at),end,strike);
 assert.equal(hit.ok,true);
 assert.equal(hit.view?.field.foe.health,3);
 assert.equal(practice.submit('a',feet(at),end,strike).view?.field.foe.health,3);
 const clear=practice.submit('a',feet(at),end+470,{...strike,id:randomUUID()});
 assert.equal(clear.view?.field.foe.phase,'cleared');
 assert.equal(practice.atPrintPress('a',feet(at),end+470,rush.encounter),false);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),end+900,rush.encounter),true);
 assert.equal(practice.atPrintPress('b',feet(BRIAR_PRINT_STOP.point),end+900,rush.encounter),false);
 assert.equal(practice.atPrintPress('a',{room:'trail',position:BRIAR_PRINT_STOP.point},end+900,rush.encounter),false);
 assert.equal(practice.submit('a',feet(at),end+950,{...strike,id:randomUUID()}).ok,false);
 practice.leave('a');
 const next=practice.snapshot('a',feet(HOLLOW_START),end+2000)!;
 assert.notEqual(rush.encounter,next.encounter);
 assert.equal(practice.submit('a',feet(HOLLOW_START),end+2100,intent).ok,false);
});
