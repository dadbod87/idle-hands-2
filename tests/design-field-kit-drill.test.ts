import assert from 'node:assert/strict';
import test from 'node:test';
import {actInDrill,advanceDrill,moveDrill,startDrill} from '../src/design/field-kit-drill.ts';

test('buckler extends the charge window but stepping stays necessary for a pressure ring',()=>{
 const guard=actInDrill(startDrill('guard'),'brace',450),heavy=actInDrill(startDrill('heavy'),'brace',450);
 assert.equal(advanceDrill(guard,2099).phase,'charge');
 assert.equal(advanceDrill(guard,2100).blocks,1);
 assert.equal(advanceDrill(heavy,2100).hp,4);
 const nextPressure=advanceDrill(guard,4100);
 assert.equal(nextPressure.phase,'pressure');
 assert.equal(advanceDrill(actInDrill(nextPressure,'brace',4750),5450).hp,4);
 assert.equal(advanceDrill(moveDrill(nextPressure,2),5450).dodges,1);
});

test('maul trades recovery for a stronger counter and bow draw cancels on movement',()=>{
 const heavy=moveDrill(advanceDrill(moveDrill(startDrill('heavy'),1.5),2100),-1.4);
 const swing=actInDrill(heavy,'strike',2150);
 assert.equal(swing.enemy,7);
 assert.equal(actInDrill(swing,'strike',2800).enemy,7);
 assert.equal(actInDrill(swing,'strike',3070).enemy,5);
 const bow=moveDrill(startDrill('bow'),1.5),draw=actInDrill(bow,'strike',1000);
 assert.equal(advanceDrill(draw,1379).enemy,12);
 assert.equal(advanceDrill(draw,1380).enemy,11);
 assert.equal(advanceDrill(moveDrill(draw,.2),1380).enemy,12);
});

test('pike has room to counter after moving clear, and needs space for its point',()=>{
 const close=actInDrill(startDrill('pike'),'strike',0);
 assert.equal(close.enemy,12);
 assert.match(close.note,/Too close/);
 const started=moveDrill(startDrill('pike'),1.35);
 const opening=advanceDrill(started,2100);
 assert.equal(opening.dodges,1);
 const hit=actInDrill(opening,'strike',2110);
 assert.equal(hit.enemy,9);
 assert.equal(hit.counters,1);
 const far=moveDrill(opening,1);
 assert.equal(actInDrill(far,'strike',2110).enemy,12);
 assert.equal(actInDrill(hit,'strike',2390).enemy,9);
});

test('repeater fires three short shots and needs a safe reload while moving',()=>{
 const first=actInDrill(moveDrill(startDrill('repeater'),1.5),'strike',0);
 assert.equal(first.enemy,11);
 assert.equal(first.bolts,2);
 assert.equal(actInDrill(first,'strike',200).bolts,2);
 const second=actInDrill(first,'strike',320);
 const empty=actInDrill(second,'strike',640);
 assert.equal(empty.bolts,0);
 assert.equal(empty.enemy,9);
 assert.match(actInDrill(empty,'strike',960).note,/Reload/);
 const reloading=actInDrill(empty,'reload',960);
 assert.equal(actInDrill(reloading,'reload',1000).reloadAt,2360);
 assert.equal(advanceDrill(reloading,2359).bolts,0);
 const reloaded=advanceDrill(moveDrill(reloading,.1),2360);
 assert.equal(reloaded.bolts,3);
 assert.equal(reloaded.hp,6);
 const hit=advanceDrill(moveDrill(reloading,-1.5),2360);
 assert.equal(hit.reloadAt,0);
 assert.equal(hit.hp,4);
 assert.equal(hit.bolts,0);
 assert.match(hit.note,/Hit while reloading/);
});
