import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fitTrailSign,signVisibility} from '../src/phaser/Wayplate.ts';

test('Inkwood labels and their seals stay whole at either edge as the camera moves',()=>{
 for(const w of [75,111,143])for(const seal of [false,true]){
  for(const width of [290,320,390,844,1400]){
   const left=34.75,right=left+width;
   for(let x=10;x<right+25;x+=.5){
    const {center,alpha}=fitTrailSign(x,w,left,right,seal);
    assert.ok(center-w/2>=left+6);
    assert.ok(center+w/2<=right-(seal?15:6));
    if(x<=left-8||x>=right+8)assert.equal(alpha,0);
    if(x>=left+8&&x<=right-8)assert.equal(alpha,1);
    if(x>=left+90&&x<=right-90)assert.equal(center,Math.round(x));
   }
  }
 }
 assert.equal(fitTrailSign(41,120,0,95,true).alpha,0);
 assert.equal(fitTrailSign(0,95,0,320,false).alpha,.5);
});

test('town signs clear the entire walker and recover on both sides without a stale fade',()=>{
 for(const w of [90,156]){
  for(const dy of [0,31,62]){
   assert.equal(signVisibility(0,dy,w,24),0);
   for(const dir of [-1,1]){
    assert.equal(signVisibility(dir*(w/2+23),dy,w,24),.5);
    assert.equal(signVisibility(dir*(w/2+30),dy,w,24),1);
   }
  }
  assert.equal(signVisibility(0,-40,w,24),1);
  assert.equal(signVisibility(0,102,w,24),1);
 }
});
