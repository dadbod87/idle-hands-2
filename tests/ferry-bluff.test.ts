import assert from 'node:assert/strict';
import {test} from 'node:test';
import {nearBluff} from '../src/phaser/FerryBluff.ts';

test('the far bank stays off the ordinary first frame and loads before entry from either road',()=>{
 for(const [width,height] of [[316,448],[659,252],[1080,514],[1400,688]]){
  const cam={width,height,zoom:1};
  assert.equal(nearBluff(cam,{x:24,y:25}),false);
  assert.equal(nearBluff(cam,{x:25.5,y:12.6}),true);
  assert.equal(nearBluff(cam,{x:75,y:13}),false);
  assert.ok(nearBluff(cam,{x:25.5,y:11+height/64}));
 }
 assert.ok(nearBluff({width:1400,height:1300,zoom:1},{x:24,y:25}));
});
