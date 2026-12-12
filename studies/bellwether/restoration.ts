import {crops,type Market} from './market.ts';
export const hour=3600000;
export const shiftGap=6*hour;
const sites=[
 {name:'Old Tide Mill',steps:['Clear the millrace','Rebuild the timber frame','Fit the wheel and grindstones'],
  story:'The last miller left her apron on the hook. The river took everything else.',
  craft:'Pack a trail ration',needs:[3,2,1],reward:'1 cargo'},
 {name:'Saltglass Conservatory',steps:['Drain the potting floor','Raise the iron ribs','Glaze the winter garden'],
  story:'Wild pears still ripen under the broken panes. The keeper saved the rootstock.',
  craft:'Press orchard syrup',needs:[1,3,3],reward:'38 crowns'}
] as const;
export type Shift={site:number;worker:0|1;at:number};
export type Restoration={log:Shift[];made:[number,number]};
export type Repair={type:'repair';site:number;ticket:number}|{type:'produce';site:number;quote:number};
export const freshTown=():Restoration=>({log:[],made:[0,0]});
const phases=[{work:4,cost:8,wait:12},{work:6,cost:16,wait:24},{work:8,cost:24,wait:36}];
const validSite=(id:number)=>id===0||id===1;
export function building(t:Restoration,site:number,now:number){
 const history=t.log.filter(r=>r.site===site);
 let paid=history.length,stage=0,until=0;
 for(const phase of phases){
  if(paid<phase.work)break;
  if(paid===phase.work){
   until=history.at(-1)!.at+phase.wait*hour;
   if(now<until)break;
  }
  paid-=phase.work;stage++;until=0;
 }
 const spec=sites[site],plan=phases[stage],crop=(site+stage)%3;
 return {...spec,stage,paid,until,step:spec.steps[stage]??'Open',made:t.made[site],
  cost:plan?.cost??0,work:plan?.work??0,wait:plan?.wait??0,crop,ingredient:crops[crop].name,quantity:stage+1};
}
function nextShift(t:Restoration,worker:0|1){
 const last=t.log.filter(r=>r.worker===worker).at(-1);
 return last?last.at+shiftGap:0;
}
export function district(t:Restoration,worker:0|1,now:number){
 const properties=sites.map((_,site)=>building(t,site,now));
 const rank=properties.reduce((n,p)=>n+p.stage,0);
 return {properties,rank,title:['Abandoned bank','Working camp','Riverside works','Rising ward','Mill district','Lantern ward','Flourishing bank'][rank],
  ticket:t.log.length,personal:t.log.filter(r=>r.worker===worker).length,
  minutes:Math.ceil(Math.max(0,nextShift(t,worker)-now)/60000)};
}
function enter(t:Restoration,site:number,worker:0|1,at:number){
 if(!validSite(site)||!Number.isSafeInteger(at)||at<0||at>8640000000000000-36*hour||
    (worker!==0&&worker!==1)||at<(t.log.at(-1)?.at??0)||at<nextShift(t,worker))return false;
 const b=building(t,site,at);
 if(b.stage===3||b.until)return false;
 t.log.push({site,worker,at});return true;
}
export function validTown(t:Restoration,actions:[number,number]){
 if(!t||!Array.isArray(t.log)||t.log.length>36||!Array.isArray(t.made)||t.made.length!==2)return false;
 const shadow=freshTown();
 for(const row of t.log)if(!row||!enter(shadow,row.site,row.worker,row.at))return false;
 return actions.every((n,i)=>t.log.filter(r=>r.worker===i).length<=n)&&
  t.made.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!n||t.log.filter(r=>r.site===i).length===18))&&
  t.made[0]+t.made[1]+t.log.length<=actions[0]+actions[1];
}
export function restore(t:Restoration,m:Market,worker:0|1,a:Repair,now:number){
 if(!validSite(a.site))return false;
 const b=building(t,a.site,now);
 if(a.type==='repair'){
  if(a.ticket!==t.log.length||m.coins<b.cost||m.stock[b.crop]<b.quantity||!enter(t,a.site,worker,now))return false;
  m.coins-=b.cost;m.stock[b.crop]-=b.quantity;
  m.receipt=b.name+' · shift recorded · −'+b.cost+' crowns';
 }else{
  if(a.type!=='produce'||a.quote!==m.serial||b.stage!==3||b.needs.some((n,i)=>m.stock[i]<n))return false;
  b.needs.forEach((n,i)=>m.stock[i]-=n);t.made[a.site]++;
  if(a.site===1){m.coins+=38;m.earned+=38}
  m.receipt=b.name+' · +'+b.reward;
 }
 m.serial++;return true;
}
