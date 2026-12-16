import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkCounter,queueCounter} from '../src/game/briar-counter.ts';
import type {BriarPracticeView} from '../src/game/briar-practice-protocol.ts';

const from={x:12,y:8},target={x:12,y:10};
const warning:BriarPracticeView={encounter:'one',sequence:1,serverAt:900,field:{
 player:{x:13.2,y:10},health:6,snack:true,message:'',effectUntil:0,
 foe:{health:7,position:from,phase:'warning',until:1000,warning:{from,target,kind:'lunge'}}
}};
const open:BriarPracticeView={...warning,sequence:2,serverAt:1010,field:{...warning.field,
 foe:{...warning.field.foe,position:target,phase:'opening',warning:null,until:2650}}};
test('a late sidestep holds one deliberate swing until confirmed contact',()=>{
 assert.equal(queueCounter(warning,819),null);
 assert.equal(queueCounter(warning,1061),null);
 const queued=queueCounter(warning,820)!;
 assert.equal(checkCounter(queued,warning,980),'wait');
 assert.equal(checkCounter(queued,warning,1061),'wait');
 assert.equal(checkCounter(queued,open,1010),'swing');
 assert.equal(checkCounter(queued,open,1200),'swing');
 assert.equal(checkCounter(queued,open,1260),'swing');
 assert.equal(checkCounter(queued,open,1261),'cancel');
 assert.equal(checkCounter(queued,{...open,field:{...open.field,readyAt:1300}},1250),'cancel');
 assert.equal(checkCounter(queued,{...open,field:{...open.field,foe:{...open.field.foe,until:1250}}},1250),'cancel');
});
test('no automatic attacks after a hit, leaving reach, a retreat or a different encounter',()=>{
 const queued=queueCounter(warning,950)!;
 for(const player of [target,{x:16,y:10}]){
  const unsafe={...warning,field:{...warning.field,player}};
  assert.equal(queueCounter(unsafe,950),null);
  assert.equal(checkCounter(queued,unsafe,950),'cancel');
 }
 assert.equal(checkCounter(queued,null,1010),'cancel');
 assert.equal(checkCounter(queued,{...open,encounter:'other'},1010),'cancel');
 assert.equal(checkCounter(queued,{...open,field:{...open.field,health:4}},1010),'cancel');
 assert.equal(checkCounter(queued,{...open,field:{...open.field,player:{x:16,y:10}}},1010),'cancel');
});

import {BriarControls,boutWalks} from '../src/ui/briar-controls.ts';
test('two taps during one leap send one counter, and interruption clears a pending tap',async()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 const oldWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
 const timers:(()=>void)[]=[];
 Object.defineProperty(globalThis,'window',{configurable:true,value:{
  setTimeout:(fn:()=>void)=>timers.push(fn)
 }});
 class Control {
  className='';textContent='';isConnected=true;blur(){}
  disabled=false;hidden=true;dataset={};style={setProperty(){}};
  append(){} replaceChildren(){} setAttribute(){} toggleAttribute(){} addEventListener(){}
  onclick?:()=>void;
 }
 const buttons:Control[]=[],elements:Control[]=[];
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement(tag:string){
  const element=new Control();elements.push(element);
  if(tag==='button')buttons.push(element);
  return element;
 }}});
 try{
  let current=warning,available=true,requests=0,printed=false;
  const walks:string[]=[],sounds:string[]=[];
  let active=true;
  const controls=new BriarControls(new Control() as unknown as HTMLElement,{
   printed:()=>printed,walk:target=>walks.push(target),
   view:()=>current,active:()=>active,now:()=>current.serverAt,cue:id=>sounds.push(id),canAct:()=>available,
   run:async intent=>{assert.equal(intent.action,'strike');requests++;return {ok:true,message:'Counter landed.'};}
  });
  controls.paint();buttons[0].onclick!();
  assert.equal(buttons[0].disabled,true);
  buttons[0].onclick!();
  assert.equal(requests,0);
  available=false;controls.paint();available=true;current=open;controls.paint();
  assert.equal(requests,0);
  current=warning;controls.paint();buttons[0].onclick!();buttons[0].onclick!();
  current=open;controls.paint();controls.paint();
  await Promise.resolve();controls.paint();
  assert.equal(requests,1);
  const announcement=elements.find(e=>e.className==='visually-hidden')!;
  assert.equal(announcement.textContent,'Counter landed.');
  current={...warning,encounter:'next bout'};
  controls.paint();
  assert.equal(announcement.textContent,'');
  current={...warning,serverAt:500,field:{...warning.field,rematch:true}};
  controls.paint();assert.equal(buttons[0].disabled,true);
  current={...current,serverAt:900};
  controls.paint();assert.equal(buttons[0].disabled,false);
  current={...open,field:{...open.field,rematch:true,readyAt:1480}};
  controls.paint();assert.equal(buttons[0].disabled,true);
  current={...current,serverAt:1480};
  controls.paint();assert.equal(buttons[0].disabled,false);
  current={...current,serverAt:current.field.foe.until};
  controls.paint();assert.equal(buttons[0].disabled,true);
  assert.deepEqual(walks,[]);
  current={...open,field:{...open.field,foe:{...open.field.foe,phase:'cleared',health:0}}};
  controls.paint();
  buttons[0].onclick!();buttons[2].onclick!();
  assert.deepEqual(walks,[],'A second strike tap must not start a walk');
  timers.splice(0).forEach(timer=>timer());
  available=false;buttons[2].onclick!();available=true;
  assert.deepEqual(walks,[],'An open menu blocks a walk');
  buttons[2].onclick!();
  assert.deepEqual(walks,['post']);
  printed=true;controls.paint();buttons[3].onclick!();
  assert.deepEqual(walks,['post'],'An old print shortcut cannot act after collection');
  timers.splice(0).forEach(timer=>timer());
  buttons[5].onclick!();
  assert.deepEqual(walks,['post','drill']);
  current={...warning,encounter:'new'};controls.paint();buttons[5].onclick!();
  assert.deepEqual(walks,['post','drill'],'A previous victory cannot move a new character');
  assert.equal(requests,1);
  for(const stop of ['blur','menu','none']){
   current={...open,encounter:'recovery-'+stop,serverAt:1390,field:{...open.field,readyAt:1480}};
   controls.paint();
   assert.equal(buttons[0].disabled,false);
   controls.press('strike');controls.press('strike');
   assert.equal(buttons[0].disabled,true);
   assert.equal(requests,1);
   if(stop==='blur')controls.cancelSwing();
   if(stop==='menu'){available=false;controls.paint();available=true;}
   current={...current,serverAt:1479};
   controls.paint();
   assert.equal(requests,1);
   current={...current,serverAt:1480};
   controls.paint();controls.paint();
   await Promise.resolve();
   assert.equal(requests,stop==='none'?2:1);
  }
  for(const [delay,hp,expected] of [[0,6,['pair-step']],[190,6,[]],[0,4,['thud']]] as const){
   current={...warning,encounter:'pair-'+delay+'-'+hp,field:{...warning.field,pairStep:1}};
   controls.paint();sounds.length=0;
   current={...current,sequence:2,serverAt:1000+delay,field:{...current.field,health:hp,pairStep:hp===6?2:1,
    foe:{...current.field.foe,phase:'chase',warning:null,until:1310}}};
   controls.paint();controls.paint();
   assert.deepEqual(sounds,expected);
  }
  for(const variant of [undefined,'mossward'] as const){
   active=true;
   current={...open,encounter:variant??'first'};
   controls.paint();
   sounds.length=0;
   current={...current,sequence:3,field:{...open.field,foe:{...open.field.foe,health:3,variant}}};
   controls.paint();controls.paint();
   assert.deepEqual(sounds,['swing','counter']);
   sounds.length=0;
   current={...current,sequence:4,field:{...open.field,foe:{...open.field.foe,phase:'cleared',health:0,variant}}};
   active=false;
   controls.paint();controls.paint();
   assert.deepEqual(sounds,['swing',variant?'seedpod':'stamp']);
  }
 }finally{
  if(oldWindow)Object.defineProperty(globalThis,'window',oldWindow);else Reflect.deleteProperty(globalThis,'window');
  if(old)Object.defineProperty(globalThis,'document',old);else Reflect.deleteProperty(globalThis,'document');
 }
});

test('finishing a bout replaces attacks with deliberate next walks and respects a collected print',()=>{
 const cleared:BriarPracticeView={...open,field:{...open.field,foe:{...open.field.foe,phase:'cleared',health:0}}};
 const drill:BriarPracticeView={...cleared,field:{...cleared.field,foe:{...cleared.field.foe,variant:'mossward'}}};
 assert.deepEqual(boutWalks(open,false),[]);
 assert.deepEqual(boutWalks(cleared,false),['post','press']);
 assert.deepEqual(boutWalks(cleared,true),['post','drill']);
 assert.deepEqual(boutWalks(drill,true),['post','exit']);
 assert.deepEqual(boutWalks({...open,field:{...open.field,health:0}},false),['post','exit']);
 assert.deepEqual(boutWalks({...drill,field:{...drill.field,health:0}},true),['drill','exit']);
});

test('warning underline follows both real attack durations and clamps stale or invalid clocks',async()=>{
 const {warningPercent,briarWindupMs}=await import('../src/game/briar-hollow.ts');
 for(const sweep of [false,true]){
  const total=briarWindupMs(sweep);
  assert.equal(warningPercent(total+50,sweep),100);
  assert.equal(warningPercent(total/2,sweep),50);
  assert.equal(warningPercent(1,sweep),5);
  assert.equal(warningPercent(0,sweep),0);
  assert.equal(warningPercent(-1,sweep),0);
  assert.equal(warningPercent(NaN,sweep),0);
 }
});

import {pollCounter} from '../src/game/briar-counter.ts';
test('Only live observation carries a pending tap through late delivery of an early opening',()=>{
 const continuous=()=>{
  const queued=queueCounter(warning,950)!;
  for(let t=950;t<=1350;t+=50)assert.equal(pollCounter(queued,warning,t),'wait');
  return queued;
 };
 assert.equal(pollCounter(continuous(),open,1420),'swing');
 assert.equal(pollCounter(continuous(),open,1421),'cancel');
 assert.equal(pollCounter(continuous(),{...open,serverAt:1261},1400),'cancel');
 assert.equal(pollCounter(continuous(),{...open,encounter:'fresh'},1400),'cancel');
 assert.equal(pollCounter(continuous(),{...open,field:{...open.field,health:4}},1400),'cancel');
 assert.equal(pollCounter(continuous(),{...open,field:{...open.field,readyAt:1410}},1400),'cancel');
 assert.equal(pollCounter(continuous(),{...open,field:{...open.field,player:{x:17,y:10}}},1400),'cancel');
 assert.equal(pollCounter(continuous(),null,1400),'cancel');
 assert.equal(pollCounter(queueCounter(warning,950)!,open,1270),'cancel');
 const stopped=queueCounter(warning,950)!;
 assert.equal(pollCounter(stopped,warning,1200),'wait');
 assert.equal(pollCounter(stopped,open,1301),'cancel');
});

import {queueFollowUp} from '../src/game/briar-counter.ts';

test('one late second press waits for recovery and never extends the opening',()=>{
 const recovering={...open,field:{...open.field,readyAt:1470}};
 assert.equal(queueFollowUp(recovering,1329),null);
 assert.equal(queueFollowUp(recovering,1470),null);
 assert.equal(queueFollowUp(recovering,NaN),null);
 assert.equal(queueFollowUp(warning,940),null);
 const queued=queueFollowUp(recovering,1330)!;
 for(const t of [1330,1375.5,1469.99])assert.equal(pollCounter(queued,recovering,t),'wait');
 for(const t of [1470,1486,1570])assert.equal(pollCounter(queued,recovering,t),'swing');
 for(const t of [1329,1571,NaN])assert.equal(pollCounter(queued,recovering,t),'cancel');
 const refreshed={...open,sequence:3,serverAt:1470};
 assert.equal(pollCounter(queued,refreshed,1470),'swing');
 for(const next of [null,open,{...refreshed,sequence:1},{...refreshed,encounter:'other'},
  ...[{health:4},{readyAt:1930},{player:{x:19,y:10}},{rematch:true},{pairStep:1 as const},
   {foe:{...open.field.foe,until:2670}},{foe:{...open.field.foe,health:2}}]
   .map(change=>({...refreshed,field:{...refreshed.field,...change}}))]){
  assert.equal(pollCounter(queued,next,1470),'cancel');
 }
 for(const change of [{readyAt:2650},{health:0},{rematch:true},{pairStep:2 as const},{player:{x:18,y:8}}]){
  const state={...recovering,field:{...recovering.field,...change}};
  assert.equal(queueFollowUp(state,state.field.readyAt-50),null);
 }
});

import {hollowAnswer} from '../src/art/hollow-count.ts';
test('the paw marks show a viable follow-up, distinguish buffered and ready, and leave with the opening',()=>{
 const recovery={...open,field:{...open.field,readyAt:1470}};
 assert.equal(hollowAnswer(recovery,1010,false),'rest');
 assert.equal(hollowAnswer(recovery,1329,false),'lift');
 assert.equal(hollowAnswer(recovery,1329,true),'rest');
 for(const reduced of [false,true]){
  for(let at=1010;at<1470;at+=5){
   assert.equal(hollowAnswer(recovery,at,reduced)==='queue',!!queueFollowUp(recovery,at));
  }
  assert.equal(hollowAnswer(recovery,1470,reduced),'ready');
  assert.equal(hollowAnswer(recovery,2650,reduced),'none');
  assert.equal(hollowAnswer(warning,970,reduced),'none');
  for(const change of [{rematch:true as const},{readyAt:2650},{health:0},{player:{x:18,y:10}}]){
   assert.equal(hollowAnswer({...recovery,field:{...recovery.field,...change}},1420,reduced),'none');
  }
 }
});

import {hollowHint,ringHint,safeTrailHint} from '../src/ui/footwork-guide.ts';
test('the orientation line follows the counter without replacing earned results or a walk',()=>{
 const start=hollowHint(safeTrailHint,true,warning,920);
 assert.equal(start,ringHint);
 const first=hollowHint(start,true,open,1010);
 assert.match(first,/Hit now/);
 const second={...open,field:{...open.field,readyAt:1470,foe:{...open.field.foe,health:3}}};
 const follow=hollowHint(first,true,second,1210);
 assert.match(follow,/gold notch/);
 assert.match(hollowHint(follow,true,{...open,field:{...open.field,rematch:true}},1310),/one counter/);
 assert.match(hollowHint(follow,true,{...open,field:{...open.field,player:{x:16,y:11}}},1310),/closer/);
 assert.match(hollowHint(first,true,{...open,field:{...open.field,readyAt:2680}},2410),/Guard returning/);
 assert.equal(hollowHint(follow,true,second,2650),ringHint);
 assert.equal(hollowHint(follow,false,second,1110),safeTrailHint);
 assert.match(hollowHint(follow,true,{...open,field:{...open.field,health:0}},1310),/practice post/);
 for(const note of ['Print hung','Walk to the press','Victory!'])assert.equal(hollowHint(note,true,open,1010),note);
});

test('removing chalk changes the prompt without hiding injuries or rewards',()=>{
 const close=hollowHint(safeTrailHint,true,warning,900,false);
 assert.match(close,/paws/);
 assert.doesNotMatch(hollowHint(close,true,warning,20,false),/footprints/);
 assert.equal(hollowHint(close,true,warning,900,true),ringHint);
 assert.match(hollowHint(close,true,{...warning,field:{...warning.field,health:0}},900,false),/practice post/);
 assert.equal(hollowHint('Print hung',true,warning,900,false),'Print hung');
});
