import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fitTrailSign} from '../src/phaser/Wayplate.ts';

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
