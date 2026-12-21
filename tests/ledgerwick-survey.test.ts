import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canStand,clearSegment} from '../src/game/world.ts';
import {discoveries,companyArrival} from '../server/company.ts';
import {surveySheets,surveyBearing} from '../src/game/ledgerwick-survey.ts';

test('all twelve prints are earnable on foot from the actual ferry arrival',()=>{
 const points=[companyArrival('crew-bea-1').position];
 const visited=new Set([points[0].x+'/'+points[0].y]),seen=new Set<string>();
 for(const p of points){
  for(const id of discoveries({room:'square',position:p}))seen.add(id);
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const q={x:p.x+dx,y:p.y+dy},id=q.x+'/'+q.y;
   if(visited.has(id)||!canStand('square',q)||!clearSegment('square',p,q))continue;
   visited.add(id);points.push(q);
  }
 }
 assert(seen.has("pond-lily")&&seen.has("pond-reed"));
 const all=surveySheets(seen);
 assert.equal(all.filter(s=>s.print).length,12);
 assert.equal(new Set(all.map(s=>s.print?.name)).size,12);
 assert.equal(surveyBearing(all.flatMap(s=>s.missing),points[0]),undefined);
});
test('old marks restore credit, with no spoilers or duplicate sectors',()=>{
 const seen=new Set(['bench','square','commons-pond','-1','192']);
 const blank=surveySheets(seen);
 const ids=blank.flatMap(s=>s.missing);
 assert.equal(ids.length,192);
 assert.equal(new Set(ids).size,192);
 assert.ok(blank.every(s=>!s.print));
 for(const id of blank[1].missing.slice(0,15))seen.add(String(id));
 const almost=surveySheets(seen)[1];
 assert.equal(almost.count,15);
 assert.equal(almost.print,undefined);
 assert.deepEqual(surveyBearing(almost.missing,{x:80,y:28}),{direction:'west',sector:55,grid:'H4'});
 seen.add('55');
 assert.equal(surveySheets(seen)[1].print?.name,'Three nails');
});

import {pondMarks,watersComplete,shoreStory} from '../src/game/two-waters.ts';
test('Two Waters accepts either shore first and never counts repeats or indoor coordinates',()=>{
 const lily=pondMarks({x:84,y:41.5}),reed=pondMarks({x:57,y:69});
 assert.deepEqual(lily,['pond-lily']);
 assert.deepEqual(reed,['pond-reed']);
 assert.deepEqual(pondMarks({x:84,y:41.7}),[]);
 assert.deepEqual(pondMarks({x:91.2,y:41.2}),[]);
 assert.deepEqual(discoveries({room:'workshop',position:{x:84,y:41}}),['workshop']);
 for(const [first,last] of [[lily,reed],[reed,lily]]){
  assert.equal(watersComplete([...first,...first]),false);
  assert.doesNotMatch(shoreStory(new Set(first)),/fastens/);
  assert.ok(watersComplete([...first,...last]));
  assert.match(shoreStory(new Set([...first,...last])),/fastens/);
 }
});

import {surveyCompass,withinSurvey} from '../src/game/ledgerwick-survey.ts';
test('the survey needle turns as you skirt a pond, with credit only inside the server radius',()=>{
 const k4=58;
 assert.equal(surveyCompass(k4,{x:84,y:40.7}),'↑ K4 · north');
 assert.equal(surveyCompass(k4,{x:92,y:40.7}),'↖ K4 · northwest');
 assert.equal(surveyCompass(k4,{x:92,y:35}),'K4 · In reach');
 for(const y of [40.01,40,39.99]){
  const position={x:84,y};
  assert.equal(withinSurvey(k4,position),y<40);
  assert.equal(discoveries({room:'square',position}).includes('58'),y<40);
 }
 for(const id of [NaN,-1,0.5,192])assert.equal(withinSurvey(id,{x:0,y:0}),false);
});
