import type {BoutScore} from './briar-scorecard.ts';
// A private side story for this visit. No town messages or saved rewards.
export const statements=[
 {
  answer:'The bear started it.',
  challenge:{kind:'mossward',clean:true,goal:'Clear Mossward untouched. Jun needs a witness with roots.',
   ending:'Jun · The hedge saw the whole thing. It’s been sworn in and watered.'},
  verdict:'Case dismissed. The bear ate the original complaint. He’s now facing charges of consuming evidence.',
  courier:'“The bear started it.” Good. Short enough to fit on the part he didn’t eat.',
  clerk:'I interviewed the bear. He says you crossed a fence marked “Bear.” I’m afraid he’s got a point.',
  caretaker:'I put up a second sign for him. It says “People.” He’s been standing behind it all morning.',
 },
 {
  answer:'We were dancing.',
  challenge:{kind:'final',clean:false,goal:'Win Final appeal. Show Marlow the two-step.',
   ending:'Marlow · I’ve corrected the report. It now says “assault with a very good sense of rhythm.”'},
  verdict:'The council has ruled it a waltz. The bear owes you two steps and half a shoe.',
  courier:'Dancing. Right. How many partners normally leave a dance in a wheelbarrow?',
  clerk:'You listed the bear as your dance partner. He’s listed you as a percussion instrument.',
  caretaker:'Your dance lesson left two holes in the lawn. I planted turnips in the deep one.',
 },
 {
  answer:'I’d like a lawyer.',
  challenge:{kind:'rematch',clean:true,goal:'Win Appeal untouched. Negotiate the legal fee.',
   ending:'Pip · Your lawyer waived his fee. He’s keeping the trout for emotional support.'},
  verdict:'Your lawyer won. The bear lost. They’re splitting the trout in the parking lot.',
  courier:'All right. I know a very good one. Can you pay in trout?',
  clerk:'Your lawyer is here. Before we start, did Pip mention he’s also the bear?',
  caretaker:'The bear keeps changing hats and arguing with himself. First time I’ve seen him lose.',
 },
] as const;
export type Witness=typeof statements[number];
export class BriarStatement{
 private owner?:string;
 private choice?:Witness;
 private signatures=new Set<'clerk'|'caretaker'>();
 private closed=false;
 private proved=false;
 select(owner?:string){
  if(owner!==this.owner){this.owner=owner;this.choice=undefined;this.signatures.clear();this.closed=false;this.proved=false;}
 }
 read(owner?:string){return owner&&owner===this.owner?this.choice:undefined;}
 visit(owner:string,person:string){
  if(!this.read(owner)||this.closed)return;
  if(person==='clerk'||person==='caretaker')this.signatures.add(person);
  if(person==='courier'&&this.signatures.size===2)this.closed=true;
 }
 followUp(owner:string){
  const choice=this.read(owner);
  if(!choice||!this.closed)return;
  const {kind,goal,ending}=choice.challenge;
  return {kind,done:this.proved,line:this.proved?ending:goal};
 }
 record(owner:string,score:BoutScore){
  const challenge=this.read(owner)?.challenge;
  if(!this.closed||this.proved||!challenge||score.kind!==challenge.kind||score.result==='lost')return false;
  if(challenge.clean&&score.result!=='clean')return false;
  this.proved=true;
  return true;
 }
 caseFile(owner:string){
  if(!owner||owner!==this.owner)return;
  const missing=(['clerk','caretaker'] as const).filter(id=>!this.signatures.has(id));
  if(this.closed)return {line:this.choice!.verdict,done:true,stops:[]};
  if(!this.choice)return {line:'Tell Pip what happened at the fence.',done:false,stops:['courier']};
  const stops=missing.length?missing:['courier'];
  const line=missing.length?'Witnesses · '+this.signatures.size+'/2. Ask '+missing.map(id=>id==='clerk'?'Marlow':'Jun').join(' and ')+' to sign.':
   'Both signatures collected. Ask Pip for the verdict.';
  return {line,done:false,stops};
 }
 answer(owner:string,choice:Witness){
  if(!owner||owner!==this.owner||this.choice||!statements.includes(choice))return false;
  this.choice=choice;
  return true;
 }
}
