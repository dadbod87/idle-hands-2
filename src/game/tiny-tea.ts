import {postMoth} from './moonpool.ts';
import type {Stop} from './world.ts';

export const teaKey='ih2:solo:tiny-tea:v1';
export const blends=['blueberry','quince','mint'] as const;
export type Blend=typeof blends[number];
export const teaMenu={
 blueberry:{name:'Blueberry fog',bag:'Midnight blue',color:'#4979cd',trim:'#b5eaff',
  from:'trailhead',x:10,y:18,direction:'Four steps east of the stump. Look for a blue lid.',
  label:'I used to give directions. Now I take minutes. We have been in the same meeting for ninety years.',
  to:'old-sign',
  intro:'The retired post creaks open a drawer. Ninety years of minutes. All of them say “Still here.”',
  wrong:'A small voice in the tin says, “They used to point the way.”'},
 quince:{name:'Quince cordial',bag:'Foxglove red',color:'#c84242',trim:'#ffd2a4',
  from:'old-sign',x:7,y:12,direction:'Five steps west of the retired post. Look for a red lid.',
  label:'For a night watchman with a swivel neck. No saucer. The last one is still circling the sign.',
  to:'lookout',
  intro:'An owl rotates almost all the way round to thank you. A saucer falls out of the tree.',
  wrong:'Two gold eyes wink from the birdwatching sign.'},
 mint:{name:'Moss mint',bag:'Lagoon green',color:'#178675',trim:'#b9ffdd',
  from:'lookout',x:7,y:7,direction:'One step north and three east of the birdwatching sign. Look for a green lid.',
  label:'For the small fellow with a magnificent tail. Leave at the inspection desk. I am absolutely licensed to inspect biscuits.',
  to:'trailhead',
  intro:'A fox stamps your receipt. By the time you turn it over, both biscuits have passed inspection.',
  wrong:'A line of tiny black paw prints leads to the inspection stump.'},
} as const;
export const teaStops={trailhead:'Inspection stump','old-sign':'Retired post',lookout:'Birdwatching sign'} as const;
export type Landmark=keyof typeof teaStops;
export type Round={active:Blend|null;carrying:boolean;served:Blend[];bag:Blend|null};
type Store=Pick<Storage,'getItem'|'setItem'>;
function blend(value:unknown):value is Blend{return blends.some(id=>id===value);}
export function readRound(store:Store):Round|null{
 try{
  if(postMoth(store)==='waiting')return null;
  const raw=store.getItem(teaKey);
  if(raw===null)return {active:null,carrying:false,served:[],bag:null};
  const data=JSON.parse(raw);
  if(!data||Object.keys(data).length!==4||!Array.isArray(data.served)||!data.served.every(blend)
   ||new Set(data.served).size!==data.served.length||typeof data.carrying!=='boolean'
   ||!(data.active===null?!data.carrying:blend(data.active)&&!data.served.includes(data.active))
   ||!(data.bag===null||blend(data.bag)&&data.served.includes(data.bag)))return null;
  return data;
 }catch{return null;}
}
export const tinId='tea-tin';
export function teaTin(round:Round|null):Stop|null{
 if(!round?.active||round.carrying)return null;
 const {x,y}=teaMenu[round.active];
 return {id:tinId,name:'Mossy tea tin',point:{x,y},doorArea:[x-.43,y-.86,1.86,1.76],
  text:'A brass handle pokes out of the moss.'};
}
// Each delivery ends where another search begins. A fitted mailbag
// can carry that customer's next ticket, but never the tea itself.
export function trailOrder(round:Round,at:(stop:string)=>boolean){
 if(round.active)return;
 return blends.find(id=>!round.served.includes(id)&&at(teaMenu[id].from)&&
  round.served.some(done=>teaMenu[done].to===teaMenu[id].from));
}
export type TeaAction={kind:'order';id:Blend}|{kind:'lift'}|{kind:'serve'}|{kind:'wear';id:Blend|null};
export function teaStep(store:Store,prior:Round,action:TeaAction,at:(stop:string)=>boolean){
 const state=readRound(store);
 if(!state||JSON.stringify(prior)!==JSON.stringify(state))return false;
 switch(action.kind){
  case 'order':
   if(state.active||!blend(action.id)||state.served.includes(action.id))return false;
   if(!at('cafe')&&(!state.bag||postMoth(store)!=='following'||trailOrder(state,at)!==action.id))return false;
   state.active=action.id;break;
  case 'lift':
   if(!teaTin(state)||!at(tinId))return false;
   state.carrying=true;break;
  case 'serve':
   if(!state.active||!state.carrying||!at(teaMenu[state.active].to))return false;
   state.served.push(state.active);
   state.carrying=false;state.active=null;break;
  case 'wear':
   if(action.id!==null&&!state.served.includes(action.id))return false;
   state.bag=action.id;break;
  default:return false;
 }
 try{
  const raw=JSON.stringify(state);
  store.setItem(teaKey,raw);
  return store.getItem(teaKey)===raw;
 }catch{return false;}
}
