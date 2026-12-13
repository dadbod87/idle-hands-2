import {test} from 'node:test';
import assert from 'node:assert/strict';
import {floorCells} from '../src/ui/home-floor.ts';
import {emptyWorkroom,type HomeLayout} from '../src/game/live-home-layout.ts';
test('floor preview places all six or eight nooks without creating furniture or editing a save',()=>{
 const plot:HomeLayout={level:1,workroomPlacements:emptyWorkroom(),placements:{
  'north-west':'stool','north-middle':null,'north-east':null,'south-west':null,'south-middle':null,'south-east':'lamp',
 }};
 for(const level of [1,2] as const){
  plot.level=level;
  if(level===2)plot.workroomPlacements['workroom-north']='rug';
  const before=structuredClone(plot);
  const cells=floorCells(plot);
  assert.equal(new Set(cells.map(c=>c.row+','+c.column)).size,level===1?6:8);
  assert.equal(cells.find(c=>c.column===3&&c.row===2)?.prop,'lamp');
  assert.equal(cells.find(c=>c.column===4&&c.row===1)?.prop,level===2?'rug':undefined);
  assert.deepEqual(plot,before);
 }
});
