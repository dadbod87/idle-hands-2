// Local Mossbank only. Quotes and payouts are recomputed from the accepted action log.
export const crops=[
 {name:'Brambleberry',minutes:5,trips:1,yield:3,price:2},
 {name:'River mint',minutes:30,trips:3,yield:6,price:3},
 {name:'Gold pear',minutes:240,trips:6,yield:9,price:4}
] as const;
export const patches=[-1,0,2,1,1,2,0,1,2,0,1,-1];
export const contracts=[
 ['Mira’s jam stall',[2,1,0]],['Otto’s tea room',[0,2,1]],['Linn’s cider mill',[1,0,2]],
 ['Ferry picnic',[3,2,1]],['Night market',[2,1,3]],['Harvest supper',[2,3,2]]
] as const;
export const upgrades=[
 ['Second bed',14],['Third bed',38],['Market awning',58],['Gilded bell',110]
] as const;
type Plot={crop:number;ready:number;trip:number};
export type Market={coins:number;earned:number;orders:number;serial:number;stock:number[];beds:(Plot|null)[];level:number;receipt:string};
export function newMarket():Market{
 return {coins:0,earned:0,orders:0,serial:0,stock:[0,0,0],beds:[null],level:0,receipt:''};
}
export type Trade={type:'market';job:'bundle'|'sow'|'harvest'|'sell'|'order'|'buy';id:number;quote:number;time:number};
export function forage(path:number[]){
 const found=[0,0,0];
 for(const i of new Set(path))if(patches[i]>=0)found[patches[i]]++;
 return found;
}
function pay(m:Market,n:number){
 m.earned+=n;m.coins+=n;
}
export function deliverProduce(m:Market,path:number[]){
 const haul=forage(path);
 haul.forEach((n,i)=>m.stock[i]+=n);
 pay(m,2);m.serial++;
 m.receipt='Nursery fee · +2 crowns and '+haul.reduce((a,b)=>a+b)+' wild picks';
}
export const ripe=(p:Plot,trips:number,now:number)=>now>=p.ready||trips>=p.trip;
export const rank=(n:number)=>n>=30?'Market keeper':n>=12?'Provisioner':n>=4?'Greengrocer':'Forager';
export function commission(m:Market){
 const [name,recipe]=contracts[m.orders%contracts.length];
 const scale=1+Math.min(2,Math.floor(m.orders/6));
 const need=recipe.map(q=>q*scale);
 const base=need.reduce((n,q,i)=>n+q*crops[i].price,0);
 const bonus=(m.orders+1)%5===0?10:0;
 return {name,need,bonus,price:base+Math.ceil(base/2)+bonus,ready:need.every((n,i)=>n<=m.stock[i])};
}
export function trade(m:Market,t:Trade,trips:number){
 const {id,job,time}=t;
 if(t.quote!==m.serial||!Number.isInteger(id)||id<0||!Number.isSafeInteger(time)||time<0||time>8640000000000000-14400000)return false;
 switch(job){
  case 'sow':{
   const bed=m.beds.indexOf(null),c=crops[id];
   if(!c||bed<0)return false;
   m.beds[bed]={crop:id,ready:time+c.minutes*60000,trip:trips+c.trips};
   m.receipt='Bed '+(bed+1)+' planted · '+c.name;break;
  }
  case 'harvest':{
   const p=m.beds[id];
   if(!p||!ripe(p,trips,time))return false;
   const c=crops[p.crop];
   m.beds[id]=null;m.stock[p.crop]+=c.yield;
   m.receipt='Harvest · +'+c.yield+' '+c.name;break;
  }
  case 'sell':{
   const c=crops[id];
   if(!c||m.stock[id]<1)return false;
   m.stock[id]--;pay(m,c.price);
   m.receipt='Sold 1 '+c.name+' · +'+c.price+' crowns';break;
  }
  case 'order':{
   const order=commission(m);
   if(id!==m.orders||!order.ready)return false;
   order.need.forEach((q,i)=>m.stock[i]-=q);
   m.orders++;pay(m,order.price);
   m.receipt=order.name+' · +'+order.price+' crowns';break;
  }
  case 'bundle':
   if(id!==0||m.coins<18)return false;
   m.coins-=18;m.receipt='Glass, brass and flax · −18 crowns';break;
  case 'buy':{
   if(id!==m.level||!upgrades[id]||m.coins<upgrades[id][1])return false;
   const [name,price]=upgrades[id];
   m.coins-=price;m.level++;
   if(id<2)m.beds.push(null);
   m.receipt=name+' · −'+price+' crowns';break;
  }
  default:return false;
 }
 m.serial++;return true;
}
