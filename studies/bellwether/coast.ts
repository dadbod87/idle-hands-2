import {readCast,shoals} from './angling.ts';
import {forest,woodland,type Forest,type WoodlandMove} from './moss.ts';
import {kits,kitAccess,contents,airAt} from './dive-kit.ts';
import {guildJobs,permits,seals,type Livery} from './guild.ts';
import {companion} from './companions.ts';
import {fleet,launch,boats,type Fleet} from './procession.ts';
import {freshGlass,fire,type Glass} from './glass.ts';
import {achieved,offer} from './charter.ts';
import {chances} from './policy.ts';
export const pearls=['Seafoam','Sunset','Moonrise'] as const;
export const colors=['#79f1cf','#ff946d','#c6a3ff'] as const;
// Standalone design study. No player, currency, land or time from the live town.
export const houses=['Pearwater Croft','Heron Lodge','Beacon House'] as const;
export const goods=['Lenses','Hinges','Wicks'] as const;
export const materials=['Glass','Brass','Flax'] as const;
export const prizes=['Harbor pennant','Tide lanterns','Pear tree','Reed fountain','Signal arch','Heron weather vane'] as const;
export const marks=['Breakwater','Old mooring','Beacon'] as const;
export const tides=['Slack water','Spring surge','King tide'] as const;
export const artisans=['Iona','Bram','Sorrel'] as const;
export type Trio=[number,number,number];
export type Dive={kit:number;charter:number;seed:number;depth:number;room:number;air:number;visited:number[];haul:Trio;keys:number;relic:boolean};
export type State={released:number;moss:Forest;kit:number;guild:Trio;livery:Livery|null;friend:number|null;fleet:Fleet;glass:Glass;medals:Trio;pearls:Trio;glow:number|null;rev:number;survey:number[];home:number|null;stock:Trio;packed:Trio;book:number;shipped:number[];
 goods:Trio;choice:boolean;designs:number[];display:number[];dives:number;wins:Trio;relics:number;restored:number;gathers:number;dive:Dive|null};
export type Move=WoodlandMove
 |{type:'cast';round:number;id:number}
 |{type:'survey'|'home'|'make'|'ship'|'choose'|'display'|'dive'|'step'|'light'|'exchange';id:number}
 |{type:'fire';job:number;bits:string;finish:number}
 |{type:'launch';round:number;cells:number[];bonus:number}
 |{type:'kit';id:number}
 |{type:'sign';id:number;order:number;bonus:number}
 |{type:'fly';style:Livery|null}
 |{type:'companion';id:number}
 |{type:'moor';id:number}
 |{type:'hang';id:number}
 |{type:'weave';path:number[]}
 |{type:'leave';roll:number}
 |{type:'restore'|'bind'|'abort'};
export function empty():State{
 return {released:0,moss:forest(),kit:0,guild:[0,0,0],livery:null,friend:null,fleet:fleet(),glass:freshGlass(),medals:[0,0,0],pearls:[0,0,0],glow:null,rev:0,survey:[],home:null,stock:[0,0,0],packed:[0,0,0],book:0,shipped:[],goods:[0,0,0],choice:false,designs:[],display:[],dives:0,wins:[0,0,0],relics:0,restored:0,gathers:0,dive:null};
}
export function rand(seed:number){
 let x=seed>>>0;
 return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};
}
export function shuffle<T>(values:T[],roll:()=>number){
 const out=[...values];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(roll()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
export const quantity=(book:number,id:number)=>2+Number(book>0&&book%3===id);
export const waiting=(s:State)=>[0,1,2].filter(i=>!s.shipped.includes(i));
export const depthOpen=(s:State,id:number)=>id===0||s.wins[id-1]>=2;
export const titles=['Apprentice','Lamplighter','Tidewright','Harbor master','Keeper of the Sound'];
export const rank=(s:State)=>[1,3,6,12].filter(b=>s.book>=b).length;
export type Room='entry'|'exit'|'seal'|'air'|'cache'|'surge'|'relic'|'channel';
const cells=Array.from({length:16},(_,i)=>i);
export const adjacent=(from:number,to:number)=>Math.abs(from%4-to%4)+Math.abs(Math.floor(from/4)-Math.floor(to/4))===1;
export function board(seed:number,depth:number):Room[]{
 const roll=rand(seed);
 const result:Room[]=cells.map(()=> 'channel');
 result[12]='entry';result[3]='exit';
 // Two seals on a shuffled six-step spine always give a possible route.
 let at=12;
 const path=shuffle([-4,-4,-4,1,1,1],roll).map(n=>at+=n);
 result[path[1]]=result[path[3]]='seal';
 result[path[2]]='cache';
 const off=shuffle(cells.filter(i=>i!==12&&!path.includes(i)),roll);
 result[off[0]]='air';result[off[1]]='relic';result[off[2]]='cache';result[off[3]]='cache';
 for(let i=0;i<depth+1;i++)result[off[4+i]]='surge';
 if(depth===2)result[path[0]]='surge';
 return result;
}
export function cost(d:Dive,id:number){
 return board(d.seed,d.depth)[id]==='surge'?kits[d.kit].wave:1;
}
export function canStep(d:Dive,id:number){
 if(d.room===3||!Number.isInteger(id)||!adjacent(d.room,id)||id<0||id>15)return false;
 if(id===3&&d.keys!==2)return false;
 return cost(d,id)<=d.air;
}
const trio=(a:number[]):Trio=>[a[0],a[1],a[2]];
const add=(a:Trio,b:Trio)=>trio(a.map((v,i)=>v+b[i]));
const valid=(i:number,n:number)=>Number.isInteger(i)&&i>=0&&i<n;
// The maker route is a continuous, non-repeating line through a 3×3 rack.
export function loom(round:number){
 const rng=rand((Math.imul(round+53,2246822519))>>>0);
 const line=shuffle([[0,1,2,5,4,3,6,7,8],[0,3,6,7,4,1,2,5,8],[4,1,0,3,6,7,8,5,2],[2,1,4,5,8,7,6,3,0]],rng)[0];
 const slots=Array.from({length:9},()=>Math.floor(rng()*3));
 const start=Math.floor(rng()*4);
 const order=line.slice(start,start+5).map(i=>slots[i]);
 return {order,slots};
}
export function fits(round:number,path:number[]){
 const {slots,order}=loom(round);
 return path.length<=5&&new Set(path).size===path.length&&path.every((n,k)=>{
  if(!valid(n,9)||slots[n]!==order[k])return false;
  const a=path[k-1];
  return !k||Math.abs(a%3-n%3)+Math.abs(Math.floor(a/3)-Math.floor(n/3))===1;
 });
}
export const works=['The ferry pier','The harbor lights','The tide garden'] as const;
export const price=[2,4,6];
export function act(before:State,move:Move,revision=before.rev):State{
 if(before.rev!==revision)return before;
 const s=structuredClone(before),i='id' in move?move.id:-1;
 const d=s.dive;
 if(d){
  if(move.type==="abort"&&d.room!==3){s.dive=null;}
  else if(move.type==='leave'&&valid(move.roll,100)&&d.room===3&&d.keys===2){
   s.stock=add(s.stock,add(d.haul,[1,1,1]));s.wins[d.depth]++;
   if(d.relic)s.relics++;
   if(achieved(d,board(d.seed,d.depth))){
    s.medals[d.depth]++;s.relics++;
   }
   if(move.roll<chances[d.depth]){
    if(s.pearls[d.depth]++)s.relics+=2;
    else s.glow=d.depth;
   }
   s.dive=null;
  }else if(move.type==='step'&&valid(i,16)&&d.room!==3&&canStep(d,i)){
   const kind=board(d.seed,d.depth)[i];
   d.air-=cost(d,i);d.room=i;
   if(!d.visited.includes(i)){
    d.visited.push(i);
    if(kind==='seal')d.keys++;
    if(kind==='air')d.air+=kits[d.kit].vent;
    if(kind==='cache')d.haul[(i+d.seed)%3]+=contents(d.kit,d.depth,!d.haul.some(Boolean));
    if(kind==='relic')d.relic=true;
   }
  }else return before;
 }else switch(move.type){
  case 'cast':
   if(!s.survey.includes(1)||move.round!==s.released||!readCast(s.released,i)?.caught)return before;
   if(++s.released===shoals.length)s.relics++;
   break;
  case 'fire':{
   if(s.stock[0]<2||s.stock[1]<1)return before;
   const result=fire(s.glass,s.book,move.job,move);
   if(result===s.glass)return before;
   s.glass=result;s.stock[0]-=2;s.stock[1]--;
   s.relics++;
   break;
  }
  case 'hang':{
   if(!valid(i,s.glass.gallery.length))return before;
   const piece=s.glass.gallery[i];
   if(piece===s.glass.front)return before;
   s.glass.front=piece;break;
  }
  case 'market':case 'owl':case 'trail':case 'plant':case 'rewind':case 'restart':case 'deliver':
   if(s.survey.length!==3||!s.book||!woodland(s.moss,move))return before;
   if(move.type==='market'&&move.job==='bundle')s.stock=add(s.stock,[1,1,1]);
   if(move.type==='deliver')s.stock[move.round%3]++;
   break;
  case 'survey':
   if(!valid(i,3)||s.survey.includes(i))return before;
   s.survey.push(i);s.stock[i]+=2;
   break;
  case 'weave':
   if(!Array.isArray(move.path)||move.path.length!==5||!fits(s.gathers,move.path)||s.survey.length!==3)return before;
   s.stock=add(s.stock,[1,1,1]);s.stock[s.gathers%3]++;s.gathers++;break;
  case 'restore':
   if(s.restored>=works.length||s.relics<price[s.restored])return before;
   s.relics-=price[s.restored];s.restored++;break;
  case 'exchange':
   if(!valid(i,3)||s.pearls[i]||s.relics<5)return before;
   s.relics-=5;s.pearls[i]++;s.glow=i;break;
  case 'light':
   if(!valid(i,3)||!s.pearls[i])return before;
   s.glow=s.glow===i?null:i;break;
  case 'home':
   if(!valid(i,3)||s.survey.length!==3||s.home===i)return before;
   s.home=i;break;
  case 'kit':
   if(!valid(i,kits.length)||s.survey.length!==3||s.kit===i||!kitAccess(s)[i])return before;
   s.kit=i;break;
  case 'dive':
   if(!valid(i,3)||!depthOpen(s,i)||s.survey.length!==3)return before;
   s.dives++;
   const seed=(Math.imul(s.dives,2654435761)+i*12347)>>>0;
   const air=airAt(s.kit,i);
   s.dive={kit:s.kit,seed,charter:offer(board(seed,i),air,seed,s.kit),room:12,depth:i,air,keys:0,visited:[12],haul:[0,0,0],relic:false};
   break;
  case 'launch':{
   if(!valid(move.bonus,3))return before;
   const next=launch(s.fleet,s.book,move.round,move.cells);
   if(next===s.fleet)return before;
   s.fleet=next;
   s.stock[move.bonus]++;
   break;
  }
  case 'sign':
   if(!valid(i,3)||!valid(move.bonus,3)||s.guild[i]!==move.order||!guildJobs(s)[i].ready)return before;
   s.guild[i]++;s.stock[move.bonus]++;break;
  case 'fly':{
   const l=move.style;
   if(s.home===null)return before;
   if(l===null){if(!s.livery)return before;s.livery=null;break}
   if(!permits(l,seals(s)))return before;
   if(s.livery&&s.livery.cut===l.cut&&s.livery.mark===l.mark&&s.livery.dye===l.dye)return before;
   s.livery={mark:l.mark,cut:l.cut,dye:l.dye};break;
  }
  case 'companion':{
   const chosen=companion(s,i);
   if(chosen===s)return before;
   s.friend=chosen.friend;break;
  }
  case 'moor':
   if(i===-1&&s.fleet.moored!==null)s.fleet.moored=null;
   else if(valid(i,Math.min(boats,s.fleet.launched))&&i!==s.fleet.moored)s.fleet.moored=i;
   else return before;
   break;
  case 'make':{
   if(!valid(i,3)||s.survey.length!==3||s.shipped.includes(i)||s.choice)return before;
   const n=quantity(s.book,i)-s.packed[i];
   if(n<=0||s.stock[i]<n)return before;
   s.stock[i]-=n;s.packed[i]+=n;break;
  }
  case 'ship':{
   if(!valid(i,3)||s.shipped.includes(i)||s.packed[i]!==quantity(s.book,i))return before;
   s.shipped.push(i);s.goods[i]+=s.packed[i];s.packed[i]=0;break;
  }
  case 'bind':
   if(s.shipped.length!==3||s.choice)return before;
   s.book++;s.shipped=[];s.choice=s.designs.length<prizes.length;
   s.relics+=s.choice?1:2;
   break;
  case 'choose':
   if(!valid(i,prizes.length)||!s.choice||s.designs.includes(i))return before;
   s.designs.push(i);s.display.push(i);s.choice=false;break;
  case 'display':
   if(!s.designs.includes(i))return before;
   s.display=s.display.includes(i)?s.display.filter(k=>k!==i):[...s.display,i];break;
  default:return before;
 }
 s.rev++;
 return s;
}
