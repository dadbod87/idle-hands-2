import {test} from 'node:test';
import assert from 'node:assert/strict';
import {destinations,chartRoute,markedStop} from '../src/game/atlas-route.ts';
import {COMMONS_STOPS} from '../src/game/town-expansion.ts';
import {clearSegment} from '../src/game/world.ts';

const tiles=Array.from({length:192},(_,i)=>String(i));
const all=new Set([...tiles,...COMMONS_STOPS.map(s=>s.id),'bench']);
test('fog, undiscovered landmarks and workshop secrets stay out of selections',()=>{
 const empty=new Set<string>(),pond={x:69,y:68};
 assert.equal(destinations(empty).length,0);
 assert.equal(markedStop(empty,pond,9),'');
 assert.equal(chartRoute(empty,pond,'commons-pond'),undefined);
 const roads=new Set(tiles);
 assert(!destinations(roads).some(s=>s.id.startsWith('commons-')||s.id==='workshop'));
 assert.equal(markedStop(roads,pond,5),'');
 assert.equal(markedStop(new Set(['commons-pond']),pond,5),'commons-pond');
 assert.equal(chartRoute(all,undefined,'workshop'),undefined);
});
test('all 15 destinations are selectable and 210 directed routes clear walls',()=>{
 const stops=destinations(all);
 assert.equal(stops.length,15);
 let total=0;
 for(const a of stops){
  assert.equal(markedStop(all,a.point,8),a.id);
  for(const b of stops){
   if(a===b)continue;
   const route=chartRoute(all,a.point,b.id);
   assert(route,a.id+' to '+b.id);
   let from=a.point;
   for(const pt of route.path){
    assert(clearSegment('square',from,pt),a.id+' to '+b.id);
    from=pt;
   }
   assert.deepEqual(from,b.point);
   total++;
  }
 }
 assert.equal(total,210);
});

import {chartLabels} from '../src/ui/chart-label.ts';
test('the chart leaves room for a turning traveler at all 15 destinations',()=>{
 for(const stop of destinations(all)){
  const place=chartLabels(stop.point);
  const label=place(stop.point,32);
  assert.ok(label,stop.name);
  assert.ok(label.x>=17&&label.x<=111);
  assert.ok(label.y>=2.5&&label.y<=93.5);
  assert.ok(Math.abs(label.y-stop.point.y)>=7,stop.name);
 }
});
test('charted names do not cover the outlined sector or other names',()=>{
 const place=chartLabels(undefined,0);
 const label=place({x:4,y:4},22)!;
 assert.ok(label.y>10);
 const second=place({x:5,y:10},22)!;
 assert.ok(Math.abs(second.y-label.y)>4.8);
});
