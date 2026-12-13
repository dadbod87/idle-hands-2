import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BriarScorecard} from '../src/game/briar-scorecard.ts';
import type {BriarPracticeView} from '../src/game/briar-practice-protocol.ts';

function result(encounter:string,options:Partial<BriarPracticeView['field']>={}):BriarPracticeView{
 const position={x:10,y:9};
 return {encounter,serverAt:100,sequence:1,field:{health:6,snack:true,player:position,
  foe:{health:0,phase:'cleared',until:0,warning:null,position},effectUntil:0,message:'',...options}};
}
test('the session challenge counts each completed drill once, excludes healed runs and stays private',()=>{
 const book=new BriarScorecard(),owner='piper',read=()=>book.report(owner);
 const active=result('one');
 active.field.foe.phase='warning';
 book.observe(owner,active);
 assert.equal(read(),undefined);
 book.observe(owner,result('one'));
 book.observe(owner,null);
 book.observe(owner,result('one'));
 assert.match(read()!.streak,/row · 1 · Best 1/);
 assert.match(read()!.goal,/Appeal, Mossward/);
 book.observe(owner,result('two',{rematch:true,snack:false}));
 assert.match(read()!.summary,/scratch/);
 assert.match(read()!.streak,/row · 0 · Best 1/);
 book.observe(owner,result('three',{rematch:true}));
 const drill=result('four');
 drill.field.foe.variant='mossward';
 book.observe(owner,drill);
 assert.match(read()!.goal,/investigation/);
 assert.match(read()!.streak,/row · 2 · Best 2/);
 book.observe(owner,result('five',{health:0,foe:active.field.foe}));
 assert.match(read()!.summary,/Defeat/);
 assert.match(read()!.streak,/row · 0 · Best 2/);
 assert.equal(book.report('another'),undefined);
 book.select('another');
 assert.equal(read(),undefined);
 assert.equal(book.report('another'),undefined);
});
