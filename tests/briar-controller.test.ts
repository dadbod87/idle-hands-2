import test from 'node:test';
import assert from 'node:assert/strict';
import {ClearingPad} from '../tools/briar/controller.ts';

function sample(pressed:number[]=[],x=0,y=0,index=1){
 return {index,mapping:'standard' as const,connected:true,axes:[x,y],
  buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i),touched:false,value:0}))};
}
test('A controller needs a neutral frame after reconnect and ignores held attacks',()=>{
 const pad=new ClearingPad();
 assert.equal(pad.read([null,{...sample(),mapping:''}]).action,undefined);
 assert.equal(pad.connected,false);
 assert.deepEqual(pad.read([sample([0],.8)]),{});
 assert.deepEqual(pad.read([sample([],0,.3)]),{});
 pad.read([sample()]);
 for(const [button,action] of [[0,'strike'],[1,'step'],[3,'eat'],[9,'menu'],[12,'previous'],[13,'next'],[14,'less'],[15,'more']] as const){
  assert.equal(pad.read([sample([button])]).action,action);
  assert.equal(pad.read([sample([button])]).action,undefined);
  pad.read([sample()]);
 }
 assert.equal(pad.read([sample([0,1,9])]).action,'menu');
 pad.reset();
 assert.deepEqual(pad.read([sample([0])]),{});
 assert.equal(pad.read([sample([],0,0,2)]).lost,true);
 assert.equal(pad.connected,false);
 assert.deepEqual(pad.read([sample([0],0,0,2)]),{});
});
test('Stick drift stays below the dead zone and D-pad takes priority over an analog direction',()=>{
 const pad=new ClearingPad();
 const read=(x:number,y=0,press:number[]=[])=>pad.read([sample(press,x,y)]).direction;
 read(0);
 assert.equal(read(.24),undefined);
 assert.deepEqual(read(.33),{x:1,y:0});
 assert.deepEqual(read(.24),{x:1,y:0});
 assert.equal(read(.17),undefined);
 assert.deepEqual(read(1,0,[14,12]),{x:-1,y:-1});
 assert.equal(read(NaN),undefined);
 assert.equal(read(.9),undefined);
 read(0);
 for(let deg=0;deg<360;deg++){
  const angle=deg*Math.PI/180;
  const d=read(.6*Math.cos(angle),.6*Math.sin(angle))!;
  assert.ok(Math.abs(Math.hypot(d.x,d.y)-1)<1e-6);
 }
});
test('Swapping face buttons keeps the bumpers, menu and simultaneous dodge priority',()=>{
 const pad=new ClearingPad();
 for(const swap of [false,true]){
  pad.reset();
  const read=(...indices:number[])=>pad.read([sample(indices)],swap).action;
  assert.equal(read(4),undefined);
  read();
  for(const [buttons,expected] of [
   [[4],'step'],[[5],'strike'],[[swap?0:1],'step'],[[swap?1:0],'strike'],
   [[0,1],'step'],[[swap?0:1,5],'step'],[[4,5,9],'menu'],[[3],'eat']
  ] as const){
   assert.equal(read(...buttons),expected);
   assert.equal(read(...buttons),undefined);
   read();
  }
 }
});

test('Joined hunt can distinguish both bumpers and A without repeating a held contact',()=>{
 const pad=new ClearingPad();
 pad.read([sample()]);
 for(const button of [0,4,5]){
  const contact=pad.read([sample([button])]);
  assert.equal(contact.button,button);
  assert.equal(contact.action,button===4?'step':'strike');
  assert.equal(pad.read([sample([button])]).button,undefined);
  pad.read([sample()]);
 }
 pad.disconnect();
 assert.equal(pad.read([sample([5])]).button,undefined);
});
