import type {WickGarden,WickPlace} from './wick-garden.ts';
import {MARKET_SHELTER} from './market-shelter.ts';
import {COMMONS_STOPS} from './town-expansion.ts';

export const REQUESTS=[
 {id:'commons-orchard',name:'The pear keeper',source:'commons-west',finish:'Willow leaf rubbing',note:'Press the petals flat. My father still opens every book looking for spring.'},
 {id:'commons-pond',name:'The stonecutters',source:'commons-riverwalk',finish:'River clay border',note:'One for every name we found under the water. Please leave the backs blank.'},
 {id:'commons-riverwalk',name:'The night crossing',source:'commons-pond',finish:'Water lily watermark',note:'The children have learned to read. We need a card for each bunk.'},
 {id:'commons-green',name:'The fair committee',source:'commons-orchard',finish:'Pear blossom ink',note:'Make them bright. We are inviting the whole street this year.'}
] as const;
export type PostOrder={large:boolean;filled:number;embossed:boolean;finished?:boolean};
export type PostBook={
 signature?:number;
 proofs?:string[];
 receipt?:{customer:string;signature?:string;finish?:string;seals:number;marks:number};stamp?:boolean;moonPattern?:boolean;moonlit?:boolean;order?:PostOrder;completed?:number;passed?:number;marks?:number;spire?:boolean;cards:number;seals:number;letters:number;albums:number;garland:boolean};
export const POST_ACTIONS=['press-card','send-pair','send-album','buy-garland','warm-soil','take-small','take-large','pass-order','fill-order','emboss-order','deliver-order','buy-spire','buy-stamp','buy-pattern','switch-pattern','finish-order','sign-apprentice','sign-binder','sign-master','sign-keeper','sign-auto'] as const;
export type PostAction=typeof POST_ACTIONS[number];
export const postBook=(g:WickGarden):PostBook=>g.post??{cards:0,seals:0,letters:0,albums:0,garland:false};
const willow=COMMONS_STOPS.find(s=>s.id==='commons-west')!;
const bench={id:'bench',name:'Work bench',point:{x:5,y:5}};
export const albumSeals=(level:number)=>level>=3?10:level>=1?9:8;
export function postRequest(b:PostBook){
 const request=REQUESTS[((b.completed??0)+(b.passed??0))%REQUESTS.length];
 const goal=b.order?.large?8:3,filled=b.order?.filled??0;
 const deposit=Math.min(b.cards,goal-filled);
 const destination=COMMONS_STOPS.find(stop=>stop.id===request.id)!;
 const source=COMMONS_STOPS.find(stop=>stop.id===request.source)!;
 const premium=Number(!!b.order?.finished);
 const bonus=Number(!!b.order?.embossed);
 return {source,request,goal,filled,deposit,destination,seals:(goal===8?15:5)+bonus*(b.stamp?3:2)+premium*3,marks:(goal===8?3:1)+bonus+premium};
}
export function postTitle(marks:number){
 return marks>=30?'Keeper of the night post':marks>=12?'Master printer':marks>=4?'Letterbinder':'Apprentice printer';
}
const signatures=[
 [0,'sign-apprentice'],[4,'sign-binder'],[12,'sign-master'],[30,'sign-keeper']
] as const;
export const postSignature=(b:PostBook)=>postTitle(Math.min(b.signature??Infinity,b.marks??0));
export function postOptions(g:WickGarden,p:WickPlace,level=0){
 if(!g.lantern||g.memories<3)return [];
 const b=postBook(g);
 function offer(action:PostAction,label:string,stop:typeof bench,enabled:boolean){
  const room=stop===bench?'workshop' as const:'square' as const;
  const near=p.room===room&&Math.hypot(stop.point.x-p.position.x,stop.point.y-p.position.y)<=2;
  return {action,label,stop,room,enabled,near};
 }
 const jobs:ReturnType<typeof offer>[]=[];
 if(b.letters||b.albums){
  const {source,request,goal,filled,deposit,destination,seals,marks}=postRequest(b);
  if(!b.order){
   jobs.push(offer('take-small','Accept 3 cards · 5 seals and 1 mark',MARKET_SHELTER,true),
    offer('take-large','Accept 8 cards · 15 seals and 3 marks',MARKET_SHELTER,true),
    offer('pass-order','Next customer · spend 1 seal',MARKET_SHELTER,b.seals>=1));
  }else{
   if(filled<goal)jobs.push(offer('fill-order',deposit?'Bind '+deposit+(deposit===1?' card':' cards')+' into this order':'Press more cards to fill the order',bench,deposit>0));
   if(!b.order.embossed)jobs.push(offer('emboss-order','Emboss · 1 extra bloom for '+(b.stamp?3:2)+' seals and 1 mark',bench,g.flowers>0));
   if((b.completed??0)>0&&filled===goal&&!b.order.finished)
    jobs.push(offer('finish-order',request.finish+' · +3 seals and 1 mark on delivery',source,true));
   if(filled===goal)jobs.push(offer('deliver-order','Deliver to '+destination.name+' · '+seals+' seals and '+marks+(marks===1?' mark':' marks'),destination,true));
  }
  const marksEarned=b.marks??0;
  if(marksEarned>=4){
   for(const [rank,action] of signatures)if(marksEarned>=rank&&b.signature!==rank)
    jobs.push(offer(action,'Sign as '+postTitle(rank),MARKET_SHELTER,true));
   if(b.signature!==undefined)jobs.push(offer('sign-auto','Use highest earned title',MARKET_SHELTER,true));
  }
  if(!b.stamp)jobs.push(offer('buy-stamp','Copper stamp · 24 seals · requires 12 marks · +1 seal per embossed order',MARKET_SHELTER,b.seals>=24&&marksEarned>=12));
  if(b.moonPattern)jobs.push(offer('switch-pattern',b.moonlit?'Hang the original lights':'Hang the moon moth lights',willow,true));
  else jobs.push(offer('buy-pattern','Moon moth pattern · 36 seals · requires garland and 30 marks',MARKET_SHELTER,b.garland&&b.seals>=36&&marksEarned>=30));
  if(!b.spire)jobs.push(offer('buy-spire','Willow dovecote · 12 seals · requires 4 marks',MARKET_SHELTER,b.seals>=12&&(b.marks??0)>=4));
 }
 return [
  offer('press-card','Press a keepsake · 1 bloom',bench,g.flowers>0&&b.cards<6),
  offer('send-pair','Two letters · 2 cards for 2 seals',MARKET_SHELTER,b.cards>=2),
  offer('send-album','Family album · 6 cards for '+albumSeals(level)+' seals',MARKET_SHELTER,b.cards>=6),
  offer('buy-garland','Willow lantern garland · 6 seals',MARKET_SHELTER,!b.garland&&b.seals>=6),
  offer('warm-soil','Warm the next planting · 1 seal',willow,!g.warmSoil&&b.seals>=1),...jobs
 ];
}
export function nightPost(g:WickGarden,p:WickPlace,action:PostAction,level=0):WickGarden|null{
 if(!postOptions(g,p,level).some(o=>o.action===action&&o.enabled&&o.near))return null;
 const b={...postBook(g)};
 const next={...g,revision:g.revision+1,post:b};
 switch(action){
  case 'sign-apprentice':case 'sign-binder':case 'sign-master':case 'sign-keeper':
   b.signature=signatures.find(([,key])=>key===action)![0];break;
  case 'sign-auto':delete b.signature;break;
  case 'finish-order':b.order={...b.order!,finished:true};break;
  case 'take-small':case 'take-large':
   b.order={large:action==='take-large',filled:0,embossed:false};break;
  case 'pass-order':b.passed=(b.passed??0)+1;b.seals--;break;
  case 'fill-order':{
   const {deposit}=postRequest(b);
   b.cards-=deposit;b.order={...b.order!,filled:b.order!.filled+deposit};break;
  }
  case 'emboss-order':next.flowers--;b.order={...b.order!,embossed:true};break;
  case 'deliver-order':{
   const {seals,marks,request}=postRequest(b);
   b.receipt={customer:request.name,seals,marks,signature:postSignature(b)};
   if(b.order!.finished){
    b.receipt.finish=request.finish;
    b.proofs=[...new Set([...(b.proofs??[]),request.id])];
   }
   b.seals+=seals;b.marks=(b.marks??0)+marks;b.completed=(b.completed??0)+1;
   delete b.order;break;
  }
  case 'buy-stamp':b.seals-=24;b.stamp=true;break;
  case 'buy-pattern':b.seals-=36;b.moonPattern=true;b.moonlit=true;break;
  case 'switch-pattern':b.moonlit=!b.moonlit;break;
  case 'buy-spire':b.seals-=12;b.spire=true;break;
  case 'press-card':next.flowers--;b.cards++;break;
  case 'send-pair':b.cards-=2;b.seals+=2;b.letters+=2;break;
  case 'send-album':b.cards-=6;b.seals+=albumSeals(level);b.albums++;break;
  case 'buy-garland':b.seals-=6;b.garland=true;break;
  case 'warm-soil':b.seals--;next.warmSoil=true;break;
 }
 return next;
}
