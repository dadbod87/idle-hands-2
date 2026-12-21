import type Phaser from 'phaser';
import {oval,wash} from '../art/inkwood-verge.ts';

// The court's velvet case follows only an accepted walk to the bench.
// It never owns the reward. Cancelling a trip leaves the pearl earned.
export function courtPearl(scene:Phaser.Scene){
 const key='court-pearl-in-transit';
 if(!scene.textures.exists(key)){
  const t=scene.textures.createCanvas(key,144,144);
  if(!t)return;
  const c=t.context;
  c.scale(2,2);c.translate(36,36);
  wash(c,0,0,35,'#ff956386');
  wash(c,0,0,19,'#ffbb91ab');
  c.lineWidth=1.5;c.strokeStyle='#382e36';
  const box=new Path2D('M-8 0Q0 4 8 0L6 9Q0 12 -6 9Z');
  c.fillStyle='#913e52';c.fill(box);c.stroke(box);
  oval(c,0,1,9,4,'#45323c');oval(c,0,1,8,3,'#ffd38a');
  oval(c,0,-3,6.5,6.5,'#793d58');oval(c,0,-3,5.5,5.5,'#f493bd');
  oval(c,-1,-4,4,4,'#ffe2d3');oval(c,-2,-5,2,2,'#ffffff');
  c.fillStyle='#fde5a0';c.fillRect(-1,4,2,5);
  c.fill(new Path2D('M7 -17L8 -13L11 -12L8 -11L7 -7L6 -11L3 -12L6 -13Z'));
  t.refresh();
 }
 return scene.add.image(0,0,key).setScale(.5);
}
