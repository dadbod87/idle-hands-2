// Exercise real event-loop scheduling around the private 50 ms server tick,
// 100 ms confirmation cadence and short counter window. No HTTP, DB or saves.
import {randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {BriarHollowPractice} from '../../server/briar-hollow-practice.ts';
import {BRIAR_HOLLOW,HOLLOW_START,BRIAR_PRACTICE_POST,MOSSWARD_POST} from '../../src/game/briar-hollow-room.ts';
import {counterSteps} from '../../src/game/briar-hollow.ts';
import {checkCounter,pollCounter,queueCounter} from '../../src/game/briar-counter.ts';
import {advanceTowards} from '../../src/game/pursuit.ts';
import {briarPracticeViewSchema} from '../../src/game/briar-practice-protocol.ts';

const decide=process.argv.includes('--continuous')?pollCounter:checkCounter;
const seconds=Number(process.argv[2]??15);
assert.ok(seconds>=5&&seconds<=3600);
// Opt-in deterministic time lets two counter policies face exactly the same
// tick sequence. Keep those results separate from elapsed wall-clock checks.
const clockFlag=process.argv.find(arg=>arg.startsWith('--ticks='));
const schedule=clockFlag?.slice(8).split(',').map(Number);
if(schedule)assert.ok(schedule.length<=64&&schedule.every(ms=>Number.isInteger(ms)&&ms>=20&&ms<=250));
let simulated=1000;
const time=schedule?()=>simulated:()=>performance.now();
const start=time(),deadline=start+seconds*1000;
const practice=new BriarHollowPractice();
// Longer checks exercise each post. Short smoke checks can isolate the first rush.
const circuit=process.argv.includes('--circuit')||seconds>=60&&!process.argv.includes('--bear-only');
const modes=['bear','appeal','final','moss'];
const cleared={bear:0,appeal:0,final:0,moss:0};
// Optional stress profile. Delay snapshots only, never actions. Deterministic
// jitter can reorder two packets, so discard stale sequences before display.
const jitter=process.argv.includes('--jitter');
const high=process.argv.includes('--late');
// Losing a snapshot must not grant an opening. The client may need to
// give up the queued input and submit an ordinary later strike instead.
const loss=process.argv.includes('--loss');
let dropped=0,delivered=0,stale=0;
function delivery(c,sequence){
 const noise=jitter?((sequence*127+c.lag*31)%151)-75:0;
 return Math.max(0,c.lag+noise);
}
// Record the first failing delivery guard without weakening the actual poll.
const cancellations={ordinaryDeadline:0,observationGap:0,oldInput:0,lateSnapshot:0,other:0};
function classify(pending,view,now){
 if(now<=pending.contact+260)return 'other';
 if(decide===checkCounter)return 'ordinaryDeadline';
 if(pending.lastPoll===undefined||now<pending.lastPoll||now-pending.lastPoll>100)return 'observationGap';
 if(view.serverAt>pending.contact+260)return 'lateSnapshot';
 return now>pending.contact+420?'oldInput':'other';
}
const clients=Array.from({length:10},(_,i)=>({id:'local-'+i,lag:high?150+i*15:i*20,wins:0,expired:0,fired:0,
 canceled:0,queued:0,receipts:0,round:0,mail:[]}));
function reset(c,now){
 practice.leave(c.id);
 c.round++;c.mode=0;c.began=now;
 c.feet={room:BRIAR_HOLLOW,position:HOLLOW_START};
 c.target={x:12.5,y:10.15};
 c.last=now;c.pending=null;c.next=0;c.answered=0;c.mail=[];
 c.view=practice.snapshot(c.id,c.feet,now);
}
async function post(c,now){
 const moss=c.mode===2;
 const target=(moss?MOSSWARD_POST:BRIAR_PRACTICE_POST).point;
 c.feet.position=advanceTowards(c.feet.position,target,Math.min(50,now-c.last)*.00425);
 c.last=now;
 if(Math.hypot(c.feet.position.x-target.x,c.feet.position.y-target.y)>.05)return;
 const request={id:randomUUID(),encounter:c.view.encounter,action:moss?'practice-mossward':'restart'};
 const submit=()=>practice.submit(c.id,c.feet,now,request,async()=>assert.fail('post granted a win'),true);
 const result=await submit();
 assert.equal(result.ok,true,result.message);
 const replay=await submit();
 assert.equal(replay.replayed,true);
 assert.equal(replay.view.encounter,result.view.encounter);
 c.view=briarPracticeViewSchema.parse(result.view);
 c.mode++;c.began=now;
 assert.equal(c.view.field.pairStep,c.mode===2?1:undefined);
 assert.equal(c.view.field.foe.variant,moss?'mossward':undefined);
 c.target={x:12.5,y:10.15};c.answered=0;c.pending=null;c.mail=[];
}
async function tick(c,now){
 if(!c.view||c.next&&now>=c.next)reset(c,now);
 if(c.next)return;
 if(circuit&&now-c.began>25000)throw Error(JSON.stringify({lag:c.lag,mode:c.mode,field:c.view.field}));
 if(circuit&&c.view.field.foe.phase==='cleared'&&c.mode<3)return post(c,now);
 c.feet.position=advanceTowards(c.feet.position,c.target,Math.min(50,now-c.last)*.00425);
 c.last=now;
 const sent=practice.tick(c.id,c.feet,now);
 if(sent&&loss&&(sent.sequence+c.lag)%7===0)dropped++;
 else if(sent){
  c.mail.push({sent,due:now+delivery(c,sent.sequence)});
  if(jitter)c.mail.sort((a,b)=>a.due-b.due);
 }
 while(c.mail.length&&c.mail[0].due<=now){
  const update=c.mail.shift().sent;
  if(update.sequence>c.view.sequence){
   delivered++;
   c.view=briarPracticeViewSchema.parse(update);
  }else stale++;
 }
 const {foe,health}=c.view.field;
 if(!health||foe.phase==='cleared'){c.next=now+150;return;}
 if(foe.warning&&c.answered!==foe.until){
  c.answered=foe.until;
  const steps=counterSteps(foe.warning);
  c.target=steps[c.round%steps.length];
  assert.ok(c.target);
  if(c.round%9===0){
   practice.pause(c.id);
   c.mail=[];c.view=practice.snapshot(c.id,c.feet,now);
   assert.equal(c.view.field.foe.warning,null);
   c.canceled++;c.next=now+100;return;
  }
 }
 if(!c.pending&&foe.phase==='warning'&&foe.until-now>=0){
  c.pending=queueCounter(c.view,now);
  if(c.pending)c.queued++;
 }
 const decision=c.pending?decide(c.pending,c.view,now):null;
 if(decision==='cancel'){cancellations[classify(c.pending,c.view,now)]++;c.pending=null;c.expired++;}
 if(decision==='swing'){c.fired++;c.pending=null;}
 if(decision==='swing'||foe.phase==='opening'&&now>=(c.view.field.readyAt??0)&&!c.pending){
  const intent={id:randomUUID(),encounter:c.view.encounter,action:'strike'};
  const confirm=async()=>{c.receipts++;};
  const response=await practice.submit(c.id,c.feet,now,intent,confirm);
  const duplicate=await practice.submit(c.id,c.feet,now,intent,confirm);
  assert.equal(duplicate.replayed,true);
  assert.equal(response.ok,duplicate.ok);
  c.view=briarPracticeViewSchema.parse(duplicate.view);
  if(c.view.field.foe.phase==='cleared'){
   c.wins++;cleared[modes[c.mode]]++;
   if(!circuit||c.mode===3)c.next=now+120;
   assert.equal(c.wins,c.receipts);
  }
 }
}
let ticks=0,last=start,maxGap=0,reportAt=start+60000;
function report(){
 console.log(JSON.stringify({cleared,...(loss?{dropped}:{}),...(jitter||high?{jitter,high,delivered,stale}:{}),...(schedule?{virtual:true,schedule,cancellations}:{}),elapsed:Math.round((time()-start)/1000),ticks,maxGap:Math.round(maxGap),
  clients:clients.map(({lag,wins,fired,expired,canceled,queued,receipts})=>({lag,wins,fired,expired,canceled,queued,receipts}))}));
}
while(time()<deadline&&(!process.env.IH2_STOP_AT||Date.now()<Number(process.env.IH2_STOP_AT))){
 const now=time();ticks++;maxGap=Math.max(maxGap,now-last);last=now;
 for(const client of clients)await tick(client,Math.round(now));
 if(now>=reportAt){report();reportAt=now+60000;}
 if(schedule)simulated+=schedule[(ticks-1)%schedule.length];
 else await delay(Math.max(1,50-(performance.now()-now)));
}
report();
if(circuit&&ticks>1000)for(const mode of modes)assert.ok(cleared[mode]>0,mode);
for(const c of clients){
 assert.equal(c.wins,c.receipts);
 assert.ok(c.fired+c.expired<=c.queued);
 if(ticks>100)assert.ok(c.wins>0);
 practice.leave(c.id);
}
