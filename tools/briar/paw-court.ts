import {SoloBout} from './session.ts';

type Result={win:boolean;counters:number;hits:number;snack:boolean};
const line=(row:Result)=>[row.win?'Won':'Down',row.counters+' counters',row.hits+' hits taken',row.snack?'cake kept':'cake eaten'].join(' · ');
export function verdict(a:Result,b:Result){
 const margin=Number(a.win)-Number(b.win)||a.counters-b.counters||b.hits-a.hits||Number(a.snack)-Number(b.snack);
 if(!margin)return 'Draw. The court awards both of you half a chair.';
 const reason=a.win!==b.win?'a clear':a.counters!==b.counters?'more counters':a.hits!==b.hits?'fewer hits taken':'keeping the oatcake';
 return 'Player '+(margin>0?1:2)+' wins on '+reason+'. The bear intends to appeal.';
}

// The original solo session stays parked, including any pending circuit.
// Each seat gets a fresh book and identical starting conditions.
export class PawCourt{
 private first?:Result;
 private active:SoloBout;
 readonly deal:number;
 readonly slow:boolean;
 constructor(deal:number,slow:boolean){
  this.deal=deal;this.slow=slow;
  if(!Number.isInteger(deal)||deal<0||deal>=6)throw Error('No such deal');
  this.active=this.begin();
 }
 private begin(){
  const bout=new SoloBout();
  bout.startShuffle(this.deal);
  bout.setSlow(this.slow);
  return bout;
 }
 get bout(){return this.active;}
 get seat(){return this.first?2:1;}
 get finished(){return !!this.first&&this.active.done;}
 get board(){
  const result=this.active.courtResult;
  const rows=this.first?['Player 1 · '+line(this.first)]:[];
  if(result)rows.push('Player '+this.seat+' · '+line(result));
  if(this.first&&result)rows.unshift(verdict(this.first,result));
  return rows.join('\n');
 }
 handOver(){
  const result=this.active.courtResult;
  if(this.first||!result)return false;
  this.first=result;
  this.active=this.begin();
  return true;
 }
}
