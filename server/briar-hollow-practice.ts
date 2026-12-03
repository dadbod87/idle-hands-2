import {randomUUID} from 'node:crypto';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,BRIAR_PRINT_STOP,HOLLOW_WORLD} from '../src/game/briar-hollow-room.ts';
import {briarIntentSchema,type BriarIntent,type BriarPracticeReply,type BriarPracticeView} from '../src/game/briar-practice-protocol.ts';
import {canStand,clearSegment,type Point} from '../src/game/world.ts';
import {briarBoutFinished,snackHollow,startHollow,stepHollowAt,strikeHollow,type BriarState} from '../src/game/briar-hollow.ts';

type Receipt={action:BriarIntent['action'];ok:boolean;message:string};
type Attempt={id:string;state:BriarState;receipts:Map<string,Receipt>;sentAt:number;sentPhase:BriarState['foe']['phase'];restartedFrom?:{id:string;encounter:string}};
type ConfirmedFeet={room:string;position:Point};

const anotherRound='Another round is ready. Cross the posts when you’re ready.';
const newAttempt=(now:number,position:Point):Attempt=>({
 id:randomUUID(),state:stepHollowAt(startHollow(now),now,position),
 receipts:new Map(),sentAt:-Infinity,sentPhase:'patrol',
});

export class BriarHollowPractice {
 private readonly attempts=new Map<string,Attempt>();
 private sequence=0;

 leave(resident:string){this.attempts.delete(resident);}
 pause(resident:string){
  const attempt=this.attempts.get(resident);
  if(!attempt||attempt.state.foe.phase==='cleared')return;
  attempt.state={...attempt.state,foe:{
   ...startHollow().foe,health:attempt.state.foe.health,
  },message:'The Bailiff backed away during the interruption.'};
 }

 private advance(resident:string,feet:ConfirmedFeet,now:number){
  if(feet.room!==BRIAR_HOLLOW||!canStand('trail',feet.position,HOLLOW_WORLD)||!Number.isFinite(now))return null;
  let attempt=this.attempts.get(resident);
  if(!attempt){
   attempt=newAttempt(now,feet.position);
   this.attempts.set(resident,attempt);
   return attempt;
  }
  if(now<attempt.state.at)return null;
  attempt.state=stepHollowAt(attempt.state,now,feet.position);
  return attempt;
 }

 private details(attempt:Attempt):BriarPracticeView{
  const {player,health,snack,foe,effectUntil,at,message}=attempt.state;
  const {position,health:foeHealth,phase,until,warning}=foe;
  attempt.sentAt=at;
  attempt.sentPhase=phase;
  return {encounter:attempt.id,sequence:++this.sequence,serverAt:at,
   field:{player,health,snack,foe:{position,health:foeHealth,phase,until,warning},effectUntil,message}};
 }

 snapshot(resident:string,feet:ConfirmedFeet,now:number){
  const attempt=this.advance(resident,feet,now);
  return attempt?this.details(attempt):null;
 }

 tick(resident:string,feet:ConfirmedFeet,now:number){
  const attempt=this.advance(resident,feet,now);
  if(!attempt)return null;
  const {phase}=attempt.state.foe;
  const interval=phase==='cleared'||!attempt.state.health?1500:100;
  return phase!==attempt.sentPhase||now-attempt.sentAt>=interval?this.details(attempt):null;
 }

 atPrintPress(resident:string,feet:ConfirmedFeet,now:number,encounter:string){
  const attempt=this.advance(resident,feet,now),press=BRIAR_PRINT_STOP.point;
  return attempt?.id===encounter&&
   Math.hypot(feet.position.x-press.x,feet.position.y-press.y)<=1.4&&
   clearSegment(BRIAR_HOLLOW,feet.position,press,HOLLOW_WORLD);
 }
 async submit(resident:string,feet:ConfirmedFeet,now:number,raw:unknown,confirmWin:()=>Promise<void>):Promise<BriarPracticeReply>{
  const parsed=briarIntentSchema.safeParse(raw);
  if(!parsed.success||parsed.data.action==='press-print')return {ok:false,message:'Choose a valid practice action.',view:null};
  const attempt=this.advance(resident,feet,now);
  if(!attempt)return {ok:false,message:'Enter Briar Hollow before using its practice actions.',view:null};
  const intent=parsed.data;
  const prior=attempt.restartedFrom;
  if(intent.action==='restart'&&prior?.id===intent.id&&prior.encounter===intent.encounter)
   return {ok:true,message:anotherRound,view:this.details(attempt),replayed:true};
  if(attempt.id!==intent.encounter)return {
   ok:false,message:'That practice attempt ended. Try again in the current clearing.',view:this.details(attempt),
  };
  const replay=attempt.receipts.get(intent.id);
  if(replay)return replay.action===intent.action?
   {ok:replay.ok,message:replay.message,view:this.details(attempt),replayed:true}:
   {ok:false,message:'That request belongs to a different practice action.',view:this.details(attempt)};
  if(intent.action==='restart'){
   const post=BRIAR_PRACTICE_POST.point;
   if(!briarBoutFinished(attempt.state)||Math.hypot(feet.position.x-post.x,feet.position.y-post.y)>1.4||
      !clearSegment(BRIAR_HOLLOW,feet.position,post,HOLLOW_WORLD)){
    const message='Finish the bout and walk to the practice post on the safe path.';
    if(attempt.receipts.size<96)attempt.receipts.set(intent.id,{action:intent.action,ok:false,message});
    return {ok:false,message,view:this.details(attempt)};
   }
   const next=newAttempt(now,feet.position);
   next.state.message=anotherRound;
   next.restartedFrom={id:intent.id,encounter:attempt.id};
   this.attempts.set(resident,next);
   return {ok:true,message:anotherRound,view:this.details(next)};
  }
  if(attempt.receipts.size>=96)return {
   ok:false,message:'Exit to Inkwood to start a fresh practice attempt.',view:this.details(attempt),
  };

  const before=attempt.state;
  const next=intent.action==='strike'?strikeHollow(before):snackHollow(before);
  if(before.foe.phase!=='cleared'&&next.foe.phase==='cleared'){
   // The actor mailbox keeps the bout and its feet stable while the receipt
   // commits. A failed write never publishes a cleared round or spends a swing.
   await confirmWin();
  }
  attempt.state=next;
  const ok=intent.action==='strike'?next.attackAt!==before.attackAt:next.snack!==before.snack;
  const message=next===before?(intent.action==='strike'?'No swing is ready.':'You can eat once when hurt.'):next.message;
  attempt.receipts.set(intent.id,{action:intent.action,ok,message});
  return {ok,message,view:this.details(attempt)};
 }
}
