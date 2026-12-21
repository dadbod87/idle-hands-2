import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BriarHollowPractice} from '../server/briar-hollow-practice.ts';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,BRIAR_PRINT_STOP,HOLLOW_START,MOSSWARD_POST} from '../src/game/briar-hollow-room.ts';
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
 const retry=practice.snapshot('a',feet(at),wounded.field.foe.until)!;
 const land=retry.field.foe.until;
 const counterAt=counterSteps(retry.field.foe.warning!)[0]!;
 const open=practice.snapshot('a',feet(counterAt),land)!;
 assert.equal(open.field.foe.phase,'opening');
 assert.equal(open.field.health,6);
 const strike={id:randomUUID(),encounter:rush.encounter,action:'strike'};
 const hit=await submit('a',feet(counterAt),land,strike);
 assert.equal(hit.ok,true);
 assert.equal(hit.view?.field.foe.health,3);
 assert.ok((hit.view?.field.readyAt??0)>land);
 assert.equal(hit.view?.field.rematch,undefined);
 assert.equal((await submit('a',feet(counterAt),land,strike)).view?.field.foe.health,3);
 const finalStrike={...strike,id:randomUUID()};
 await assert.rejects(submit('a',feet(counterAt),land+470,finalStrike),/Held victory save/);
 assert.equal(practice.snapshot('a',feet(counterAt),land+470)?.field.foe.health,3);
 const clear=await submit('a',feet(counterAt),land+470,finalStrike);
 assert.equal(clear.view?.field.foe.phase,'cleared');
 assert.equal((await submit('a',feet(counterAt),land+470,finalStrike)).replayed,true);
 assert.equal(winWrites,2);
 assert.equal(practice.atPrintPress('a',feet(counterAt),land+470,rush.encounter),false);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),land+900,rush.encounter),true);
 assert.equal(practice.atPrintPress('b',feet(BRIAR_PRINT_STOP.point),land+900,rush.encounter),false);
 assert.equal(practice.atPrintPress('a',{room:'trail',position:BRIAR_PRINT_STOP.point},land+900,rush.encounter),false);
 assert.equal((await submit('a',feet(counterAt),land+950,{...strike,id:randomUUID()})).ok,false);
 const post=feet(BRIAR_PRACTICE_POST.point);
 const rematch={id:randomUUID(),encounter:rush.encounter,action:'restart'};
 assert.equal((await submit('a',feet(counterAt),land+960,rematch)).ok,false);
 assert.equal((await submit('a',post,land+970,rematch)).ok,false,'A denied request replays its original outcome.');
 const fresh={...rematch,id:randomUUID()};
 assert.equal((await submit('b',post,land+980,fresh)).ok,false,'Another resident cannot reset that round.');
 const again=await submit('a',post,land+990,fresh);
 assert.equal(again.ok,true);
 assert.notEqual(again.view?.encounter,rush.encounter);
 assert.equal(again.view?.field.health,6);
 assert.equal(again.view?.field.rematch,true);
 assert.equal(again.view?.field.readyAt,undefined);
 assert.equal(again.view?.field.snack,true);
 assert.equal(again.view?.field.foe.health,7);
 assert.deepEqual(again.view?.field.player,post.position);
 const duplicate=await submit('a',post,land+1000,fresh);
 assert.equal(duplicate.replayed,true);
 assert.equal(duplicate.view?.encounter,again.view?.encounter);
 assert.equal((await submit('a',post,land+1010,{...fresh,id:randomUUID()})).ok,false);
 assert.equal((await submit('a',post,land+1020,{...fresh,id:randomUUID(),encounter:again.view?.encounter})).ok,false);
 assert.equal(winWrites,2,'Restarting does not commit another victory.');
 const nextTell=practice.snapshot('a',feet({x:12.5,y:10}),land+1200)!;
 assert.equal(nextTell.field.foe.warning?.kind,'sweep');
 assert.equal(nextTell.field.foe.variant,undefined);
 assert.ok(briarPracticeViewSchema.safeParse(nextTell).success);
 const {position,until}=nextTell.field.foe;
 const rear=feet({x:position.x,y:position.y-1.1});
 const tug={id:randomUUID(),encounter:nextTell.encounter,action:'strike'};
 assert.equal((await submit('b',rear,until-620,tug)).ok,false);
 const catchTail=await submit('a',rear,until-600,tug);
 assert.equal(catchTail.view?.field.foe.health,3);
 assert.equal(catchTail.view?.field.foe.phase,'chase');
 assert.equal((await submit('a',rear,until-590,tug)).replayed,true);
 assert.equal(winWrites,2);
 practice.leave('a');
 const next=practice.snapshot('a',feet(HOLLOW_START),land+3000)!;
 assert.notEqual(rush.encounter,next.encounter);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),land+3050,next.encounter),true);
 assert.equal(practice.atPrintPress('a',feet(BRIAR_PRINT_STOP.point),land+3050,rush.encounter),false);
 assert.equal((await submit('a',feet(HOLLOW_START),land+3100,intent)).ok,false);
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


test('Mossward is a separate unlocked drill, blocks early hits, and opens after a fixed sweep',async()=>{
 const practice=new BriarHollowPractice();
 const post=feet(MOSSWARD_POST.point);
 const initial=practice.snapshot('a',post,0)!;
 const first={id:randomUUID(),encounter:initial.encounter,action:'practice-mossward'};
 const credits:string[]=[];
 const finish=async(variant?:'mossward')=>{credits.push(variant??'bailiff');};
 const refused=await practice.submit('a',post,1,first,finish);
 assert.equal(refused.ok,false);
 assert.match(refused.message,/Win a Bailiff bout/);
 assert.equal((await practice.submit('a',post,2,first,finish,true)).replayed,true);
 const request={...first,id:randomUUID()};
 const wrongPost=await practice.submit('a',feet(BRIAR_PRACTICE_POST.point),3,request,finish,true);
 assert.equal(wrongPost.ok,false);
 const atPost={...request,id:randomUUID()};
 const start=await practice.submit('a',post,4,atPost,finish,true);
 assert.ok(start.ok);
 assert.equal(start.view?.field.foe.variant,'mossward');
 assert.ok((await practice.submit('a',post,5,atPost,finish,true)).replayed);
 assert.equal((await practice.submit('a',post,6,{...atPost,action:'restart'},finish,true)).ok,false);
 assert.equal(practice.snapshot('b',post,6)?.field.foe.variant,undefined);

 let sweep=start.view!;
 for(let at=54;at<=1900&&sweep.field.foe.phase!=='warning';at+=50){
  sweep=practice.snapshot('a',feet({x:12.5,y:Math.max(9.4,HOLLOW_START.y-at*.00425)}),at)!;
 }
 assert.equal(sweep.field.foe.warning?.kind,'sweep');
 assert.ok(briarPracticeViewSchema.safeParse(sweep).success);
 const origin=sweep.field.foe.position,front={x:origin.x,y:origin.y+1.45};
 const strike=()=>({id:randomUUID(),encounter:sweep.encounter,action:'strike'});
 const swing=await practice.submit('a',feet(front),sweep.serverAt+20,strike(),finish);
 assert.equal(swing.view?.field.foe.health,7,'The shell stays shut during the warning.');
 const end=sweep.field.foe.until;
 const side={x:origin.x-2,y:origin.y};
 assert.equal(practice.snapshot('a',feet(side),end-1)?.field.foe.phase,'warning');
 const opening=practice.snapshot('a',feet(side),end)!;
 assert.equal(opening.field.health,6);
 assert.equal(opening.field.foe.phase,'opening');
 assert.deepEqual(opening.field.foe.position,origin,'The sweep does not teleport the foe.');
 const hit=await practice.submit('a',feet(front),end+100,strike(),finish);
 assert.equal(hit.view?.field.foe.health,3);
 const final=strike();
 const win=await practice.submit('a',feet(front),end+580,final,finish);
 assert.equal(win.view?.field.foe.phase,'cleared');
 assert.deepEqual(credits,['mossward']);
 assert.equal((await practice.submit('a',feet(front),end+630,final,finish,true)).replayed,true);
 assert.deepEqual(credits,['mossward']);
});

test('opening a safe trail keeps the invitation but a disconnected rush is canceled',()=>{
 const practice=new BriarHollowPractice();
 const start=practice.snapshot('visitor',feet(HOLLOW_START),0)!;
 practice.pause('visitor');
 assert.equal(practice.snapshot('visitor',feet(HOLLOW_START),100)!.field.message,start.field.message);
 const rush=drawRush(practice);
 practice.pause('a');
 const after=practice.snapshot('a',feet(HOLLOW_START),rush.field.foe.until+100)!;
 assert.equal(after.field.health,rush.field.health);
 assert.equal(after.field.foe.warning,null);
});

test('returning under the bear gets breathing room before a fresh full warning',()=>{
 const practice=new BriarHollowPractice();
 const at=feet({x:12.5,y:10.1});
 const old=practice.snapshot('close',at,0)!;
 assert.equal(old.field.foe.warning?.kind,'lunge');
 practice.pause('close');
 const back=practice.snapshot('close',at,30000)!;
 assert.equal(back.field.foe.warning,null);
 assert.equal(back.field.health,6);
 assert.equal(practice.snapshot('close',at,30899)!.field.foe.warning,null);
 const next=practice.snapshot('close',at,30900)!;
 assert.equal(next.field.foe.warning?.kind,'lunge');
 assert.equal(next.field.foe.until,32060);
 assert.equal(next.field.health,6);
 assert.equal(practice.snapshot('close',at,32060)!.field.health,4);
});

import {counterSteps} from '../src/game/briar-hollow.ts';
import {queueCounter} from '../src/game/briar-counter.ts';
test('the final appeal unlocks on a rematch win and reverses two full warnings without early swings',async()=>{
 const game=new BriarHollowPractice();
 let now=0,writes=0;
 const pay=async()=>{writes++;};
 const center=feet({x:12.5,y:10});
 const post=feet(BRIAR_PRACTICE_POST.point);
 let view=game.snapshot('a',center,now)!;
 for(const [round,pattern] of [['first',['lunge']],['appeal',['sweep','lunge']],['final',['lunge','sweep','sweep','lunge']]] as const){
  const two=round==='final';
  assert.equal(view.field.pairStep,two?1:undefined);
  let here=center;
  for(const [i,kind] of pattern.entries()){
   for(let n=0;n<60&&!view.field.foe.warning;n++)view=game.snapshot('a',here,now+=50)!;
   const {warning,until}=view.field.foe;
   assert.equal(warning?.kind,kind);
   const safe=counterSteps(warning!)[0]!;
   here=feet(safe);
   view=game.snapshot('a',here,now=until-80)!;
   assert.equal(briarPracticeViewSchema.safeParse(view).success,true);
   const follow=two&&i%2===0;
   assert.equal(!!queueCounter(view,now),!follow);
   view=game.snapshot('a',here,now=until)!;
   assert.equal(view.field.health,6);
   if(follow){
    assert.equal(view.field.foe.phase,'chase');
    assert.equal(view.field.pairStep,2);
    assert.equal(game.snapshot('a',here,now+=309)!.field.foe.warning,null);
    continue;
   }
   assert.equal(view.field.foe.phase,'opening');
   for(let hit=0;hit<(round==='first'?2:1);hit++){
    const request={id:randomUUID(),encounter:view.encounter,action:'strike'};
    view=(await game.submit('a',here,now+=470,request,pay)).view!;
    assert.equal((await game.submit('a',here,now,request,pay)).replayed,true);
   }
  }
  assert.equal(view.field.foe.phase,'cleared');
  view=(await game.submit('a',post,now+=900,{id:randomUUID(),encounter:view.encounter,action:'restart'},pay)).view!;
 }
 assert.equal(writes,3);
 assert.equal(view.field.pairStep,1);
});

test('the Bailiff gives ground only to confirmed forward feet and cannot pay twice',async()=>{
 const practice=new BriarHollowPractice();
 const rush=drawRush(practice),other=drawRush(practice,'b');
 const {from,target}=rush.field.foe.warning!;
 const forward=feet({x:(target.x+from.x)/2,y:(target.y+from.y)/2});
 const now=rush.field.foe.until-610;
 const swing={id:randomUUID(),action:'strike',encounter:rush.encounter};
 let writes=0;
 const win=async()=>{writes++};
 const held=await practice.submit('b',feet(other.field.player),now,{...swing,encounter:other.encounter},win);
 assert.equal(held.view?.field.foe.health,7);
 const broken=await practice.submit('a',forward,now,swing,win);
 const field=briarPracticeViewSchema.parse(broken.view).field;
 assert.equal(field.foe.phase,'opening');
 assert.equal(field.foe.health,3);
 assert.equal(field.health,6);
 const end=field.foe.position;
 const pursue=feet({x:(end.x+forward.position.x)/2,y:(end.y+forward.position.y)/2});
 const replay=await practice.submit('a',pursue,now+600,swing,win);
 assert.equal(replay.view?.field.foe.health,3);
 assert.equal(writes,0);
 const finish={...swing,id:randomUUID()};
 const cleared=await practice.submit('a',pursue,now+650,finish,win);
 assert.equal(cleared.view?.field.foe.phase,'cleared');
 await practice.submit('a',pursue,now+700,finish,win);
 assert.equal(writes,1);
 assert.equal(practice.snapshot('b',feet(other.field.player),now+700)?.field.health,4);
});
