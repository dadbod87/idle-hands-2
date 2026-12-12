import {commission,crops,type Market} from './market.ts';
import {building,type Restoration} from './restoration.ts';

export function quoteSurplus(m:Market,t:Restoration,now:number){
 const reserved=commission(m).need;
 for(const site of [0,1]){
  const b=building(t,site,now);
  const upcoming=b.until?building(t,site,b.until):b;
  if(upcoming.stage<3)reserved[upcoming.crop]+=upcoming.quantity;
 }
 const items=m.stock.map((n,i)=>Math.max(0,n-reserved[i]));
 const total=items.reduce((amount,n,i)=>amount+n*crops[i].price,0);
 return {reserved,items,total,key:[m.serial,t.log.length,...items,total].join(':')};
}
export function sellSurplus(m:Market,t:Restoration,now:number,key:string){
 const quote=quoteSurplus(m,t,now);
 if(!quote.total||quote.key!==key)return false;
 quote.items.forEach((n,i)=>m.stock[i]-=n);
 m.coins+=quote.total;m.earned+=quote.total;m.serial++;
 m.receipt='Sold '+quote.items.reduce((a,b)=>a+b)+' surplus crops · +'+quote.total+' crowns';
 return true;
}
