import type {SoloBout} from './session.ts';

export const cases=[
 ['The missing breakfast','A bowl, a spoon and a witness who is still chewing.','The spoon has identified the suspect.'],
 ['Illegal parking','A cart has been left in a tree. The owner insists it was a hill.','The hill has been released without charge.'],
 ['A forged paw','Six signatures, five toes. Something smells of jam.','The sixth toe was a thumbprint in the preserves.'],
 ['The noisy neighbor','A woodpecker is renovating at dawn. Again.','He has agreed to drill after lunch. He eats at dawn.'],
 ['Contempt of porridge','The cook has been accused of watering the evidence.','The court has eaten the whole case.'],
 ['The people v. lunch','The jury wants a recess. The recess wants a lawyer.','By unanimous vote, lunch will last until dinner.'],
] as const;

const key='ih2:briar:casebook:v1';
export class Casebook{
 private marks=cases.map(()=>0);
 private last?:object;
 private keeping=false;
 private warning='';
 get count(){return this.marks.reduce((sum,n)=>sum+(n&1)+((n>>1)&1)+(n>>2),0);}
 get rank(){
  if(this.count===18)return 'Chief Justice of Snacks';
  if(this.marks.every(n=>n&1))return 'Counsel for the Hungry';
  return this.count>=3?'Deputy Crumb Inspector':'Clerk in training';
 }
 get saveNote(){return this.warning||(this.keeping?'Seals saved on this browser.':'Seals last this visit unless you save them.');}
 get saved(){return this.keeping;}
 earned(i:number,slot:number){return !!(this.marks[i]!&(1<<slot));}
 stamps(i:number){
  return ['Win','Untouched','4 acorns'].map((label,k)=>label+(this.earned(i,k)?' earned':' pending')).join(' · ');
 }
 get next(){
  for(const bit of [1,2,4]){
   const index=this.marks.findIndex(n=>!(n&bit));
   if(index>=0)return index;
  }
  return 0;
 }
 // Merge each case independently. Never use the game save or write over
 // an unreadable record. A failed write leaves this visit's seals intact.
 sync(save=false){
  try{
   const raw=localStorage.getItem(key);
   if(raw!==null){
    if(!/^[01357]{6}$/.test(raw))throw Error();
    this.marks=this.marks.map((n,i)=>n|Number(raw[i]));
    this.keeping=true;
   }
   if(save){
    const value=this.marks.join('');
    localStorage.setItem(key,value);
    if(localStorage.getItem(key)!==value)throw Error();
    this.keeping=true;
   }
   this.warning='';
  }catch{
   this.keeping=false;
   this.warning='Casebook storage unavailable. Your seals still count this visit.';
  }
 }
 record(bout:SoloBout){
  const file=bout.file;
  const result=bout.courtResult;
  if(!file||!result||this.last===file)return;
  this.last=file;
  const i=file.index;
  if(!result.win)return 'Case adjourned. Your previous seals are safe.';
  const before=this.count;
  this.marks[i]=this.marks[i]!|1|(result.hits===0?2:0)|(bout.acorns===4?4:0);
  if(this.keeping)this.sync(true);
  const gain=this.count-before;
  return cases[i]![2]+' '+(gain?'New seals · '+gain:'Case upheld on appeal.');
 }
}
