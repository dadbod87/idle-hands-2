import {test} from 'node:test';
import assert from 'node:assert/strict';
import {floorCells,furnitureSources,sourceKey} from '../src/ui/home-floor.ts';
import {createWorkshop} from '../src/game/live-workshop.ts';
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

test('each copy has a distinct origin and a stale source cannot silently select a different copy',()=>{
 const state=createWorkshop(10);
 const plot:HomeLayout&{yard:{gate:'stool'}}={level:2,placements:{...state.placements,'south-west':'stool'},
  workroomPlacements:{...emptyWorkroom(),'workroom-north':'stool'},yard:{gate:'stool'}};
 state.placements['north-east']='stool';
 state.owned.stool=5;
 const before=structuredClone({state,plot});
 const read=(housing=true)=>furnitureSources(state,plot,'stool',housing).map(sourceKey);
 assert.deepEqual(read(),['bag/','indoor/south-west','indoor/workroom-north','yard/gate','rental/north-east']);
 assert.deepEqual(read(false),read().slice(0,3));
 assert.deepEqual({state,plot},before);
 state.owned.stool=4;
 assert.equal(read().includes('bag/'),false);
 const selected=read()[1];
 plot.workroomPlacements['workroom-north']=null;
 assert.equal(read().includes(selected),false);
 assert.equal(read()[0],'bag/');
});
