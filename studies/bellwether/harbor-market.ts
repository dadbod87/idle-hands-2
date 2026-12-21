import {newMarket,commission,trade,crops,upgrades,ripe,rank,type Market,type Trade} from './market.ts';
export type StallAction=Omit<Trade,'time'>;
export function starter(){
 const m=newMarket();
 m.stock=[2,1,1];
 m.receipt='Welcome crate · 2 berries, 1 mint and 1 pear';
 return m;
}
export function inspectMarket(m:Market,now:number,wins:number){
 return {order:commission(m),crops,rank:rank(m.orders),upgrade:upgrades[m.level]??null,
  beds:m.beds.map(p=>p?{ready:ripe(p,wins,now),minutes:Math.max(0,Math.ceil((p.ready-now)/60000)),wins:Math.max(0,p.trip-wins)}:null)};
}
export function validMarket(m:Market,actions:number,wins:number){
 const nat=(n:number)=>Number.isSafeInteger(n)&&n>=0;
 return !!m&&[m.level,m.earned,m.coins,m.orders,m.serial].every(nat)&&
  m.serial<=actions&&m.orders<=m.serial&&m.level<=upgrades.length&&m.level<=m.serial&&
  m.coins+upgrades.slice(0,m.level).reduce((a,b)=>a+b[1],0)<=m.earned&&
  m.earned<=m.serial*160&&typeof m.receipt==='string'&&m.receipt.length<160&&
  Array.isArray(m.stock)&&m.stock.length===3&&m.stock.every(n=>nat(n)&&n<=2+9*m.serial)&&
  Array.isArray(m.beds)&&m.beds.length===1+Math.min(2,m.level)&&m.beds.every(p=>p===null||
    nat(p.crop)&&p.crop<crops.length&&nat(p.ready)&&p.ready<=8640000000000000&&
    p.ready>=crops[p.crop].minutes*60000&&nat(p.trip)&&p.trip>=crops[p.crop].trips&&p.trip<=wins+crops[p.crop].trips);
}
// Use only the server clock and confirmed shared victories. The client supplies no balances.
export function visitMarket(m:Market,other:Market,action:StallAction,now:number,wins:number){
 const before=Math.min(m.orders,other.orders);
 if(!trade(m,{...action,time:now},wins))return false;
 if(action.job==='bundle')m.receipt='Pier exchange · 1 cargo for 18 crowns';
 if(Math.min(m.orders,other.orders)>before){
  for(const account of [m,other]){
   account.coins+=6;account.earned+=6;
   account.receipt='Paired order '+(before+1)+' · +6 bonus crowns';
  }
 }
 return true;
}
