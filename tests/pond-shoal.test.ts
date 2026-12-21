import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PondSchool} from '../src/art/pond-shoal.ts';
import {COMMONS_PONDS} from '../src/game/town-expansion.ts';

test('an approach flushes fish away once and backing away lets them startle again',()=>{
 const pond=new PondSchool(),quiet=new PondSchool();
 const feet={x:84,y:40.7};
 pond.sample(0,0,feet);
 const moved=pond.sample(0,450,feet);
 assert(moved.every((f,i)=>f.y<quiet.sample(0,450)[i].y));
 assert.deepEqual(pond.sample(0,5000,feet),quiet.sample(0,5000));
 pond.sample(0,5100,{x:84,y:42});
 assert.deepEqual(pond.sample(0,5400,feet),quiet.sample(0,5400));
 pond.sample(0,6000,{x:84,y:46});
 pond.sample(0,6400,feet);
 assert(pond.sample(0,6700,feet).some(f=>f.flee>0));
 assert.deepEqual(pond.sample(0,6800,feet,false),pond.sample(0,9120,feet,false));
});

test('both ponds keep fish inside the water under approaches from every shore',()=>{
 for(const [index,[x,y,w,h]] of COMMONS_PONDS.entries()){
  for(const [px,py] of [[x-1,y+h/2],[x+w+1,y+h/2],[x+w/2,y-1],[x+w/2,y+h+1]]){
   const school=new PondSchool();
   for(let ms=0;ms<60000;ms+=100){
    const player=ms%4100<3900?{x:px,y:py}:undefined;
    for(const f of school.sample(index,ms,player)){
     assert(f.x>x*32+20&&f.x<(x+w)*32-20);
     assert(f.y>y*32+20&&f.y<(y+h)*32-20);
     assert(Number.isFinite(f.angle));
    }
   }
  }
 }
});
