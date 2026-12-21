import {quoteSurplus,sellSurplus} from './surplus.ts';
import {district,freshTown,restore,validTown,type Restoration,type Repair} from './restoration.ts';
import {fairPlan,sponsor,type Fair,type Pledge} from './fair.ts';
import {starter,inspectMarket,validMarket,visitMarket,type StallAction} from './harbor-market.ts';
import type {Market} from './market.ts';
import {contribution,score,goals,fresh,validHonors,type Honors} from './honors.ts';
import {consistent,vacant,lots,transact,type Estate,type Deal} from './estates.ts';
import {boardFerry,contribute,newPier,phase,type Project} from './ferry.ts';
import {settle,chances,type Contribution} from './policy.ts';

export const crew=['Mara','Finn'] as const;
export type Name=typeof crew[number];
export const moves=['strike','guard','aid','tune'] as const;
type Move=typeof moves[number];
export const fittings={
 wind:{title:'Gullwing sail',perk:'Strike for 5 when the shell opens.'},
 oak:{title:'Oak strakes',perk:'Block up to 7 on a guard turn.'},
 chime:{title:'Brass chime',perk:'Tuning an armored shell also restores 1 hull.'},
 kit:{title:'Shipwright’s kit',perk:'Repair up to 4 hull instead of 3.'},
};
type Fitting=keyof typeof fittings;
export const dyes=['#de7352','#6df2c9','#ed99de','#fed865'] as const;
export const cues=['Crushing wave','Open shell','Barnacle shell','Rising tide'] as const;
export type Shore='steps'|'landing'|'pier'|'reef';
type Resident={market?:Market;home?:Estate;braced:boolean;actions:number;owned:Fitting[];fitting:Fitting|null;colors:number[];sail:number;site:Shore;cargo:number;pearls:number;charts:number;haul:{run:number;pearl:boolean}[]};
type Pair<T>=Record<Name,T>;
export type Watch={
 town?:Restoration;fair?:Fair;honors?:Honors;version:1;rev:number;project:Project;players:Pair<Resident>;run:number;victories:number;round:number;
 moves:Pair<Move|null>;credits:Contribution[];hull:number;boss:number;message:string;
};
const seat=():Resident=>({braced:false,actions:0,owned:[],fitting:null,colors:[0],sail:0,site:'steps',cargo:0,pearls:0,charts:0,haul:[]});
const blank=()=>({Mara:null,Finn:null});
export function launch():Watch{
 return {version:1,rev:0,project:newPier({Mara:{timber:4,brass:2},Finn:{timber:4,brass:2}}),
 players:{Mara:seat(),Finn:seat()},run:1,victories:0,round:0,moves:blank(),credits:[],hull:10,boss:14,
 message:'Meet at the reef. The bell crab has taken the buoy.'};
}
const level=(wins:number)=>Math.min(2,Math.floor(wins/2));
export const tier=(s:Watch)=>level(s.victories-Number(s.boss===0));
const patterns=[
 [0,1,2,3,1,0,2,1],
 [2,1,0,1,3,2,0,1],
 [3,2,1,0,1,3,2,1],
 [1,0,3,1,2,0,1,2],
 [0,2,1,3,1,2,0,1],
 [3,1,2,0,1,3,1,2]
];
export const cue=(s:Watch)=>patterns[(s.run-1+Math.floor(s.round/8))%patterns.length][s.round%8];
const strength=(p:Resident)=>p.braced?2:p.fitting==='oak'?7:6;
export const ended=(s:Watch)=>s.hull===0||s.boss===0;
export const other=(who:Name)=>who==='Finn'?'Mara':'Finn';
export function view(s:Watch,who:Name,now:number){
 const peer=other(who);
 const mine=s.players[who].home??vacant(),theirs=s.players[peer].home??vacant();
 const market=s.players[who].market??starter(),peerMarket=s.players[peer].market;
 return {surplus:quoteSurplus(market,s.town??freshTown(),now),town:district(s.town??freshTown(),who==='Mara'?0:1,now),serverTime:now,fair:fairPlan(s.fair?.lights??0),market,board:inspectMarket(market,now,s.victories),peerOrders:peerMarket?.orders??0,peerStall:peerMarket?.level??0,rev:s.rev,who,lots,goals,honors:s.honors??fresh(),
  roles:contribution(s.credits,who),peerRoles:contribution(s.credits,peer),mineHome:mine,neighbor:{lot:theirs.lot,trees:theirs.trees,lights:theirs.lights},fittings,dyes,peerFitting:s.players[peer].fitting,
  peerSail:s.players[peer].sail,block:strength(s.players[who]),peerBlock:strength(s.players[peer]),me:{...s.players[who],market:undefined},peer,site:s.players[peer].site,
  waiting:s.moves[peer]!==null,mine:s.moves[who],run:s.run,round:s.round,tier:tier(s),
  chance:chances[tier(s)],hull:s.hull,boss:s.boss,cue:cue(s),message:s.message,
  bank:s.project.stock[who],funded:s.project.funded,phase:phase(s.project,now),
  remaining:s.project.deadline===null?null:Math.max(0,s.project.deadline-now)};
}
export type Action=Deal|StallAction|Pledge|Repair
 |{type:'surplus';key:string}
 |{type:'fit';item:Fitting}
 |{type:'dye';id:number;payment:'cargo'|'pearl'|'free'}
 |{type:'walk';to:'pier'|'steps'|'reef'}
 |{type:'fund';material:'timber'|'brass';count:number}
 |{type:'board'|'survey'|'collect'|'again'|'withdraw'}
 |{type:'play';move:Move;round?:number;run?:number;actions?:number};
function clash(s:Watch,percent:()=>number){
 const difficulty=tier(s);
 const signal=cue(s),both=crew.map(n=>s.moves[n]);
 const guard=both.includes('guard'),tune=both.includes('tune');
 const hit=[6,1,2,4][signal]+tier(s);
 let damage=0,block=0;
 const mark=(resident:Name,credit:Contribution['credit'])=>s.credits.push({resident,credit,active:true});
 for(const who of crew){
  const move=s.moves[who],gear=s.players[who].fitting;
  if(move==='strike'){
   const amount=signal===2&&!tune?0:signal===1?(gear==='wind'?5:4):2;
   damage+=amount;
   if(amount)mark(who,'damage');
  }
  if(move==='guard')block=Math.max(block,strength(s.players[who]));
  s.players[who].braced=move==='guard';
  if(move==='tune'&&signal===2){damage+=3;if(gear==='chime')s.hull=Math.min(10,s.hull+1);mark(who,'objective')}
  if(move==='aid'&&s.hull<10){s.hull=Math.min(10,s.hull+(gear==='kit'?4:3));mark(who,'aid')}
 }
 s.boss=Math.max(0,s.boss-damage);
 if(s.boss>0)for(const n of crew)if(s.moves[n]==='guard')mark(n,'guard');
 const loss=s.boss===0?0:guard?Math.max(0,hit-block):hit;
 s.hull=Math.max(0,s.hull-loss);
 s.message=crew.map(n=>n+' chose '+s.moves[n]).join(' · ')+'. Crab −'+damage+' · Hull −'+loss+'.';
 s.moves=blank();s.round++;
 if(s.boss===0){
  const receipts=settle(new Map(),String(s.run),difficulty,s.credits,percent).get(String(s.run))!;
  for(const receipt of receipts){
   const p=s.players[receipt.resident as Name];
   p.haul.push({run:s.run,pearl:receipt.pearl});
  }
  const prior=s.honors??fresh();
  s.honors=score(prior,crew,s.credits,s.round,s.hull,difficulty+1);
  const improved=goals.filter((_,i)=>s.honors![i]>prior[i]);
  s.victories++;
  s.message+=' The buoy is free!';
  if(improved.length)s.message+=' Crew best · '+improved.map(g=>g[0]).join(' · ');
 }
 if(s.hull===0)s.message+=' The crab keeps the bell. No stored cargo was lost.';
}
export function apply(s:Watch,who:Name,rev:number,move:Action,now:number,percent:()=>number){
 if(!crew.includes(who)||!move||!Number.isSafeInteger(rev)||rev<0||rev>s.rev)return s;
 // Both players may lock a choice from the same snapshot. Never reuse it
 // after withdrawing, moving, changing equipment or advancing a round.
 if(rev!==s.rev&&!(move.type==='play'&&move.round===s.round&&move.run===s.run&&move.actions===s.players[who].actions))return s;
 const next=structuredClone(s),p=next.players[who];
 switch(move.type){
  case 'surplus':
   if(p.site!=='steps'||!sellSurplus(p.market??=starter(),next.town??freshTown(),now,move.key))return s;
   break;
  case 'repair':case 'produce':{
   if(p.site!=='steps'||!p.market||!restore(next.town??=freshTown(),p.market,who==='Mara'?0:1,move,now))return s;
   if(move.type==='produce'&&move.site===0)p.cargo++;
   break;
  }
  case 'pledge':{
   if(p.site!=='steps'||!p.market||!sponsor(p.market,next.fair??={lights:0},move))return s;
   break;
  }
  case 'market':{
   if(p.site!=='steps')return s;
   const partner=next.players[other(who)];
   if(!visitMarket(p.market??=starter(),partner.market??=starter(),move,now,s.victories))return s;
   if(move.job==='bundle')p.cargo++;
   break;
  }
  case 'settle':
  case 'room':
  case 'landscape':{
   if(p.site!=='steps'&&p.site!=='landing')return s;
   if(p.site==='landing'&&!p.charts)return s;
   const result=transact(p.home??vacant(),next.players[other(who)].home??vacant(),move,p.site==='steps'?'quay':'isle',p.cargo);
   if(!result)return s;
   p.home=result.home;p.cargo=result.cargo;break;
  }
  case 'fit':
   if(p.site!=='pier'||typeof move.item!=='string'||!Object.hasOwn(fittings,move.item)||p.fitting===move.item)return s;
   if(!p.owned.includes(move.item)){
    if(p.cargo<3)return s;
    p.cargo-=3;p.owned.push(move.item);
   }
   p.fitting=move.item;break;
  case 'dye':
   if(p.site!=='pier'||!Number.isInteger(move.id)||move.id<0||move.id>=dyes.length||p.sail===move.id)return s;
   if(!p.colors.includes(move.id)){
    if(move.payment==='cargo'&&p.cargo>=15)p.cargo-=15;
    else if(move.payment==='pearl'&&p.pearls>=1)p.pearls--;
    else return s;
    p.colors.push(move.id);
   }else if(move.payment!=='free')return s;
   p.sail=move.id;break;
  case 'walk':
   if(s.moves[who]||p.site==='landing'||!['pier','steps','reef'].includes(move.to)||move.to===p.site)return s;
   p.site=move.to;break;
  case 'fund':{
   const result=contribute(s.project,{owner:who,request:String(rev),material:move.material,count:move.count},p.site==='pier',now);
   if(result.status!=='paid')return s;
   next.project=result.project;break;
  }
  case 'board':{
   const to=boardFerry(s.project,now,p.site==='steps'||p.site==='landing'?p.site:'away',true);
   if(!to)return s;
   p.site=to;break;
  }
  case 'survey':
   if(p.site!=='landing'||p.charts)return s;
   p.charts=1;break;
  case 'play':
   if(p.site!=='reef'||s.moves[who]||ended(s)||!moves.includes(move.move)||s.round>=20)return s;
   next.moves[who]=move.move;
   if(next.moves[other(who)]){
    clash(next,percent);
    if(next.round===20&&!ended(next)){next.hull=0;next.message='The tide swept the buoy away. Your cargo is safe.'}
   }
   break;
  case 'withdraw':
   if(!next.moves[who])return s;
   next.moves[who]=null;break;
  case 'collect':
   if(!p.haul.length||p.site!=='reef')return s;
   p.cargo+=3;if(p.haul.shift()!.pearl)p.pearls++;break;
  case 'again':
   if(p.site!=='reef'||!ended(s))return s;
   next.run++;next.hull=10;next.boss=14+2*level(s.victories);next.credits=[];next.round=0;
   for(const name of crew)next.players[name].braced=false;
   next.message='Another buoy has gone missing.';break;
  default:return s;
 }
 p.actions++;next.rev++;return next;
}

// Reject inconsistent local saves before opening either seat or writing a new revision.
export function validSave(s:Watch):boolean{
 const nat=(n:number)=>Number.isSafeInteger(n)&&n>=0;
 try{
  if(s.version!==1||!nat(s.rev)||!nat(s.round)||s.round>20||!nat(s.run)||s.run<1||
   !nat(s.victories)||s.victories>s.run||!nat(s.hull)||s.hull>10||!nat(s.boss)||s.boss>18||
   typeof s.message!=='string'||!Array.isArray(s.credits)||s.credits.length>40||
   !Array.isArray(s.project.receipts)||s.project.receipts.length>10)return false;
  if(s.town!==undefined&&!validTown(s.town,[s.players.Mara.actions,s.players.Finn.actions]))return false;
  if(s.fair!==undefined&&(!nat(s.fair.lights)||s.fair.lights>s.rev*5))return false;
  if(s.honors!==undefined&&!validHonors(s.honors,s.victories))return false;
  if(s.credits.some(e=>!crew.includes(e.resident as Name)||e.active!==true||!['damage','guard','aid','objective'].includes(e.credit)))return false;
  let project=launch().project;
  for(const receipt of s.project.receipts){
   if(!crew.includes(receipt.owner as Name))return false;
   const result=contribute(project,receipt,true,receipt.at);
   if(result.status!=='paid')return false;
   project=result.project;
  }
  if(JSON.stringify(project)!==JSON.stringify(s.project))return false;
  if(s.players.Mara.actions+s.players.Finn.actions!==s.rev)return false;
  const a=s.players.Mara.home?.lot;
  if(a!=null&&a===s.players.Finn.home?.lot)return false;
  return crew.every(name=>{
   const p=s.players[name];
   if(p.market!==undefined&&!validMarket(p.market,p.actions,s.victories))return false;
   if(p.home!==undefined&&(!consistent(p.home)||!p.charts&&(p.home.rooms.includes('isle')||
      p.home.lot!==null&&lots[p.home.lot].town==='isle')))return false;
   if(!['pier','landing','steps','reef'].includes(p.site)||typeof p.braced!=='boolean'||!nat(p.actions)||
      !nat(p.cargo)||!nat(p.pearls)||!nat(p.charts)||p.charts>1||
      !Array.isArray(p.owned)||p.owned.some(id=>!Object.hasOwn(fittings,id))||
      (p.fitting!==null&&!p.owned.includes(p.fitting))||!Array.isArray(p.colors)||
      !p.colors.includes(p.sail)||p.colors.some(i=>!nat(i)||i>=dyes.length)||
      s.moves[name]!==null&&(!moves.includes(s.moves[name]!)||p.site!=='reef'))return false;
   return Array.isArray(p.haul)&&p.haul.every((item,i)=>nat(item.run)&&item.run<=s.run&&
    item.run>(p.haul[i-1]?.run??0)&&typeof item.pearl==='boolean');
  });
 }catch{return false}
}
