import {cases} from './casebook.ts';
import type {SoloBout} from './session.ts';

type File=NonNullable<SoloBout['file']>;
type Finish={win:boolean;hits:number;acorns:number};

// An appeal replays the latest case. Keep one complete result. Combining
// a clean retry with the first run's acorns would award an unearned seal.
export class CourtDay {
 private scores:number[]=[];
 private current?:File;
 private pending=false;
 private appealed=false;
 private comment='';
 get total(){return this.scores.reduce((sum,n)=>sum+n,0);}
 get complete(){return !this.pending&&this.scores.length===cases.length;}
 get canAppeal(){return !this.pending&&!this.appealed&&this.scores.length>0&&this.scores.at(-1)!<3;}
 get index(){return this.scores.length;}
 owns(file?:File){return !!file&&file===this.current;}
 begin(bout:SoloBout,appeal=false){
  if(this.pending||(appeal?!this.canAppeal:this.complete))return false;
  if(appeal)this.appealed=true;
  const index=this.index-Number(appeal);
  bout.startCase(index);
  this.current=bout.file;
  this.pending=true;
  this.comment='';
  return true;
 }
 record(file:File,{win,hits,acorns}:Finish){
  if(!this.pending||!this.owns(file))return;
  this.pending=false;
  const points=win?1+Number(hits===0)+Number(acorns===4):0;
  const old=this.scores[file.index];
  this.scores[file.index]=Math.max(old??0,points);
  this.comment=old===undefined?'':points>old?'Appeal upheld.':'Original score stands. The clerk has already used ink.';
 }
 get marks(){return cases.map((_,i)=>this.pending&&i===this.current?.index?'…':String(this.scores[i]??'–'));}
 get report(){
  const verdict=this.total===18?'The court adjourns in stunned silence.':this.total>=12?'The jury demands an encore.':
   this.total>=6?'The clerk has stamped your hand.':'The clerk has stamped the wrong hand.';
  const note=this.complete?verdict:'Next · '+cases[this.index]?.[0];
  return [this.comment,note,this.canAppeal?'One appeal left. Keep the higher score.':''].filter(Boolean).join(' ');
 }
}
