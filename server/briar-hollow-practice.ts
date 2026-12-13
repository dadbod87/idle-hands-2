import {randomUUID} from 'node:crypto';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,BRIAR_PRINT_STOP,HOLLOW_WORLD,MOSSWARD_POST} from '../src/game/briar-hollow-room.ts';
import {briarIntentSchema,type BriarIntent,type BriarPracticeReply,type BriarPracticeView} from '../src/game/briar-practice-protocol.ts';
import {canStand,clearSegment,type Point} from '../src/game/world.ts';
import {briarBoutFinished,snackHollow,startHollow,stepHollowAt,strikeHollow,type BriarState,type BriarVariant} from '../src/game/briar-hollow.ts';

type Receipt={action:BriarIntent['action'];ok:boolean;message:string};
type Attempt={resumeAt?:number|null;id:string;state:BriarState;receipts:Map<string,Receipt>;sentAt:number;sentPhase:BriarState['foe']['phase'];restartedFrom?:{id:string;encounter:string;action:BriarIntent['action'];message:string}};
type ConfirmedFeet={room:string;position:Point};

const anotherRound='Another round is ready. Cross the posts when you’re ready.';
const newAttempt=(now:number,position:Point,variant?:BriarVariant):Attempt=>({
 id:randomUUID(),state:stepHollowAt(startHollow(now,variant),now,position),
 receipts:new Map(),sentAt:-Infinity,sentPhase:'patrol',
});

export class BriarHollowPractice {
 private readonly attempts=new Map<string,Attempt>();
 private sequence=0;

 leave(resident:string){this.attempts.delete(resident);}
 pause(resident:string){
  const attempt=this.attempts.get(resident);
  if(!attempt||attempt.state.foe.phase==='cleared'||attempt.state.foe.phase==='patrol')return;
  attempt.resumeAt=null;
  if(attempt.state.pairStep)attempt.state.pairStep=1;
  attempt.state={...attempt.state,effectUntil:0,foe:{
   ...startHollow(0,attempt.state.foe.variant).foe,health:attempt.state.foe.health,
  },message:'The practice creature backed away during the interruption.'};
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
  // Measure grace from the first confirmed feet after reconnect, not from disconnect.
  if(attempt.resumeAt===null)attempt.resumeAt=now+900;
  if(attempt.resumeAt!==undefined&&now<attempt.resumeAt){
   attempt.state={...attempt.state,at:now,player:feet.position,message:'Back in the clearing. Find your footing before the next attack.'};
   return attempt;
  }
  attempt.resumeAt=undefined;
  attempt.state=stepHollowAt(attempt.state,now,feet.position);
  return attempt;
 }

 private details(attempt:Attempt):BriarPracticeView{
  const {player,health,snack,foe,effectUntil,at,message}=attempt.state;
  const {position,health:foeHealth,phase,until,warning,variant}=foe;
  attempt.sentAt=at;
  attempt.sentPhase=phase;
  return {encounter:attempt.id,sequence:++this.sequence,serverAt:at,
   field:{player,health,snack,...(attempt.state.pairStep?{pairStep:attempt.state.pairStep}:{}),...(attempt.state.rematch?{rematch:true as const}:{}),
    ...(attempt.state.attackAt>at?{readyAt:attempt.state.attackAt}:{}),
    foe:{position,health:foeHealth,phase,until,warning,...(variant?{variant}:{})},effectUntil,message}};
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
 async submit(resident:string,feet:ConfirmedFeet,now:number,raw:unknown,confirmWin:(variant?:BriarVariant)=>Promise<void>,allowsMossward=false):Promise<BriarPracticeReply>{
  const parsed=briarIntentSchema.safeParse(raw);
  if(!parsed.success||parsed.data.action==='press-print')return {ok:false,message:'Choose a valid practice action.',view:null};
  const attempt=this.advance(resident,feet,now);
  if(!attempt)return {ok:false,message:'Enter Briar Hollow before using its practice actions.',view:null};
  const intent=parsed.data;
  const prior=attempt.restartedFrom;
  if(prior?.id===intent.id&&prior.encounter===intent.encounter)return prior.action===intent.action?
   {ok:true,message:prior.message,view:this.details(attempt),replayed:true}:
   {ok:false,message:'That request belongs to a different practice action.',view:this.details(attempt)};
  if(attempt.id!==intent.encounter)return {
   ok:false,message:'That practice attempt ended. Try again in the current clearing.',view:this.details(attempt),
  };
  const replay=attempt.receipts.get(intent.id);
  if(replay)return replay.action===intent.action?
   {ok:replay.ok,message:replay.message,view:this.details(attempt),replayed:true}:
   {ok:false,message:'That request belongs to a different practice action.',view:this.details(attempt)};
  if(intent.action==='restart'||intent.action==='practice-mossward'){
   const mossward=intent.action==='practice-mossward';
   const post=(mossward?MOSSWARD_POST:BRIAR_PRACTICE_POST).point;
   const available=briarBoutFinished(attempt.state)||mossward&&attempt.state.foe.phase==='patrol';
   if(!available||mossward&&!allowsMossward||Math.hypot(feet.position.x-post.x,feet.position.y-post.y)>1.4||
      !clearSegment(BRIAR_HOLLOW,feet.position,post,HOLLOW_WORLD)){
    const message=mossward&&!allowsMossward?'Win a Bailiff bout before practicing with the Mossward.':
     mossward?'Leave the clearing and walk to the wide-sweep post.':'Finish the bout and walk to the practice post on the safe path.';
    if(attempt.receipts.size<96)attempt.receipts.set(intent.id,{action:intent.action,ok:false,message});
    return {ok:false,message,view:this.details(attempt)};
   }
   const next=newAttempt(now,feet.position,mossward?'mossward':undefined);
   const advanced=!mossward&&attempt.state.foe.phase==='cleared'&&!attempt.state.foe.variant;
   if(advanced)next.state.rematch='sweep';
   if(advanced&&attempt.state.rematch){next.state.rematch='lunge';next.state.pairStep=1;}
   const message=next.state.pairStep?'Final appeal. Dodge the rush and sweep before each counter. The second pair reverses.':advanced?'Another round is ready. Dodge the paw sweep, then the rush. One counter per dodge.':
    mossward?'Mossward ready. Dodge the amber fan to open the shell. Aim for the chalk footprints.':anotherRound;
   next.state.message=message;
   next.restartedFrom={id:intent.id,encounter:attempt.id,action:intent.action,message};
   this.attempts.set(resident,next);
   return {ok:true,message,view:this.details(next)};
  }
  if(attempt.receipts.size>=96)return {
   ok:false,message:'Exit to Inkwood to start a fresh practice attempt.',view:this.details(attempt),
  };

  const before=attempt.state;
  const next=intent.action==='strike'?strikeHollow(before):snackHollow(before);
  if(before.foe.phase!=='cleared'&&next.foe.phase==='cleared'){
   // The actor mailbox keeps the bout and its feet stable while the receipt
   // commits. A failed write never publishes a cleared round or spends a swing.
   await confirmWin(next.foe.variant);
  }
  attempt.state=next;
  const ok=intent.action==='strike'?next.attackAt!==before.attackAt:next.snack!==before.snack;
  const message=next===before?(intent.action==='strike'?'No swing is ready.':'You can eat once when hurt.'):next.message;
  attempt.receipts.set(intent.id,{action:intent.action,ok,message});
  return {ok,message,view:this.details(attempt)};
 }
}
