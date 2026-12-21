import assert from 'node:assert/strict';
import test from 'node:test';
import {chartMarks} from '../../src/game/coastal-chart.ts';
test('Journal distinguishes incomplete and unreadable charts',()=>{
 assert.equal(chartMarks(null),0);
 assert.equal(chartMarks('bad'),null);
 assert.equal(chartMarks('{}'),null);
 const marks=[2,1,0].map(id=>({type:'survey',id}));
 assert.equal(chartMarks(JSON.stringify(marks.slice(1))),2);
 assert.equal(chartMarks(JSON.stringify([...marks,...marks])),null);
 assert.equal(chartMarks(JSON.stringify([...marks,{type:'home',id:0}])),3);
 assert.equal(chartMarks(JSON.stringify([{type:'survey',id:'2'}])),null);
});
