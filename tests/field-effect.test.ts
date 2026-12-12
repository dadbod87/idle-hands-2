import test from 'node:test';
import assert from 'node:assert/strict';
import {FieldEffect} from '../src/art/field-effect.ts';
import {impactPose} from '../src/art/impact-pose.ts';
import {FIELD_IMPACT_MS,type FieldImpact} from '../src/game/pumpworks-chase.ts';

test('Repeated replies cannot replay the sound, extend the animation or resurrect a stale impact',()=>{
 const clock=new FieldEffect<FieldImpact>();
 const hit:FieldImpact={kind:'counter',point:{x:6,y:7},until:1450};
 const see=(time:number,wall:number,key='first')=>clock.sample(key,hit,wall,time,FIELD_IMPACT_MS);
 const confirmed=see(50,1100);
 assert.equal(confirmed.fresh,true);
 assert.equal(confirmed.effect?.until,400);
 assert.equal(hit.until,1450);
 const repeated=see(60,1000);
 assert.equal(repeated.fresh,false);
 assert.deepEqual(repeated.effect,confirmed.effect);
 assert.equal(impactPose(repeated.effect,60,false),impactPose(confirmed.effect,60,false));
 assert.deepEqual(see(401,1000),{effect:null,fresh:false});
 assert.equal(see(402,1100,'other player').fresh,true);
 assert.equal(see(403,1550,'stale on arrival').fresh,false);
 assert.equal(see(404,1200,'stale on arrival').effect,null);
});

test('A newer contact plays immediately and defensive or missed swings never recoil the hopper',()=>{
 const clock=new FieldEffect<FieldImpact>();
 for(const [index,kind] of (['miss','shell','blocked','strike','counter'] as const).entries()){
  const now=index*40;
  const event={kind,point:{x:1,y:2},until:now+FIELD_IMPACT_MS};
  const sample=clock.sample('me',event,now,now,FIELD_IMPACT_MS);
  assert.equal(sample.fresh,true);
  assert.equal(impactPose(sample.effect,now+40,true),0);
  assert.equal(impactPose(sample.effect,now+40,false)>0,kind==='strike'||kind==='counter');
 }
});
