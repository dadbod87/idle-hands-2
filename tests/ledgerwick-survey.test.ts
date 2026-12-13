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
