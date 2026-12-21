import {CompanionTrail} from '../src/game/companion-trail.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
test('the follower rounds the same corner as the resident and stops when they stop',()=>{
 const trail=new CompanionTrail();
 trail.follow(100,100);
 for(let i=1;i<=50;i++)trail.follow(100+i,100);
 const step=trail.follow(150,120);
 assert.equal(step.x,135);
 assert.equal(step.distance,70);
 const corner=trail.follow(150,140);
 assert.deepEqual(corner,{x:150,y:107,facing:1,distance:90});
 assert.deepEqual(trail.follow(150,140),corner);
 assert.deepEqual(trail.follow(900,900),{x:866,y:902,distance:0,facing:1});
});
test('an about-face keeps a ground companion legible and never changes the resident',()=>{
 const trail=new CompanionTrail();
 for(let i=0;i<=70;i++)trail.follow(40+i,100);
 const meet=trail.follow(92,100);
 assert(meet.y>=120);
 const end=trail.follow(60,100);assert.equal(end.facing,-1);
});
