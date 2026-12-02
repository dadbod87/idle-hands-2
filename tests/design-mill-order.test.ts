import assert from 'node:assert/strict';
import test from 'node:test';
import {
  collectMillOrder,millOrderView,MILL_ORDER_MS,placeMillOrder,type MillRehearsal,
} from '../src/design/mossbank-mill-order.ts';

const firstVisit:MillRehearsal={surveyDone:true,timber:3,order:null};
const now=Date.UTC(2026,11,2,15);

test('the mill rehearsal costs the stated stock once and leaves the chosen finish fixed',()=>{
  assert.equal(millOrderView(firstVisit,now),'available');
  for(const state of [{...firstVisit,surveyDone:false},{...firstVisit,timber:1}])
    assert.strictEqual(placeMillOrder(state,'honey',now,true),state);
  assert.strictEqual(placeMillOrder(firstVisit,'honey',now,false),firstVisit);
  assert.strictEqual(placeMillOrder(firstVisit,'honey',NaN,true),firstVisit);
  assert.strictEqual(placeMillOrder(firstVisit,'honey',Number.MAX_SAFE_INTEGER,true),firstVisit);
  const placed=placeMillOrder(firstVisit,'smoked',now,true);
  assert.equal(placed.timber,1);
  assert.equal(placed.order?.readyAt,now+MILL_ORDER_MS);
  assert.equal(firstVisit.timber,3);
  assert.strictEqual(placeMillOrder(placed,'honey',now+100,true),placed);
  assert.equal(placed.order?.finish,'smoked');
});

test('the exact deadline allows deliberate collection at the mill only once',()=>{
  const placed=placeMillOrder(firstVisit,'honey',now,true);
  const deadline=placed.order!.readyAt;
  assert.equal(millOrderView(placed,deadline-1),'working');
  assert.equal(millOrderView(placed,deadline),'ready');
  assert.strictEqual(collectMillOrder(placed,deadline-1,true),placed);
  assert.strictEqual(collectMillOrder(placed,deadline,false),placed);
  assert.strictEqual(collectMillOrder(placed,Infinity,true),placed);
  const collected=collectMillOrder(placed,deadline,true);
  assert.equal(collected.order?.collected,true);
  assert.equal(collected.timber,placed.timber);
  assert.equal(millOrderView(collected,deadline),'collected');
  assert.strictEqual(collectMillOrder(collected,deadline+1,true),collected);
  assert.strictEqual(placeMillOrder(collected,'smoked',deadline+2,true),collected);
});
