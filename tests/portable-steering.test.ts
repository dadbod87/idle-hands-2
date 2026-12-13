import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Steering,CursorSteering} from '../tools/briar/steering.ts';

const point=(x:number,y:number,t=0,id=1)=>({pointerId:id,clientX:x,clientY:y,timeStamp:t});
test('a tap can drift by 12 CSS pixels but a hold and a released swipe never start a walk',()=>{
 const input=new Steering();
 input.start(point(0,0));
 assert.equal(input.finish(point(12,0,450)),true);
 input.start(point(0,0));assert.equal(input.finish(point(0,0,451)),false);
 input.start(point(0,0));assert.equal(input.finish(point(13,0,100)),false);
 input.start(point(0,0));input.move(point(25,28));input.move(point(0,0));
 assert.equal(input.direction,undefined);
 assert.equal(input.dragging,true);
 assert.equal(input.finish(point(0,0,120)),false);
});
test('the steering finger owns motion even when the other thumb releases an attack',()=>{
 const input=new Steering();
 input.start(point(5,10));input.move(point(35,50));
 assert.deepEqual(input.direction,{x:.6,y:.8});
 assert.equal(Math.round(Math.hypot(input.thumb.x,input.thumb.y)),22);
 input.cancel(2);
 assert.equal(input.finish(point(90,88,300,2)),false);
 assert.equal(input.dragging,true);
 assert.deepEqual(input.direction,{x:.6,y:.8});
 input.cancel();
 assert.equal(input.direction,undefined);
 assert.equal(input.anchor,undefined);
 assert.equal(input.finish(point(5,10,420)),false);
});

test('mouse jitter keeps a click route, deliberate drag stops only on the controlling pointer release',()=>{
 const input=new CursorSteering();
 const event={pointerId:3,clientX:5,clientY:0,timeStamp:1};
 input.start(event);
 assert.equal(input.move({...event,clientY:6}),false);
 assert.equal(input.finish(3),false);
 input.start(event);
 assert.equal(input.move({...event,clientY:9,pointerId:2}),false);
 assert.equal(input.move({...event,clientY:9}),true);
 assert.equal(input.finish(2),false);
 assert.equal(input.move(event),true);
 assert.equal(input.finish(3),true);
 assert.equal(input.finish(3),false);
});
