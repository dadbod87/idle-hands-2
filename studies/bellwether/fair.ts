import {crops,type Market} from './market.ts';

const stages=[
 ['String the pier lanterns',6,10,0],
 ['Raise the kite pavilion',8,15,1],
 ['Launch the flower barges',10,20,2],
 ['Light the night sky',12,25,0]
] as const;
export type Fair={lights:number};
export type Pledge={type:'pledge';light:number;quantity:number};
export function fairPlan(lights:number){
 const season=Math.floor(lights/36);
 let n=lights%36;
 for(const [i,[title,goal,price,crop]] of stages.entries()){
  if(n<goal){
   const supply=(crop+season)%3;
   return {lights,season,stage:i,title,done:n,goal,remaining:goal-n,price,supply,fruit:crops[supply].name};
  }
  n-=goal;
 }
 throw Error('Invalid lantern count');
}
export function sponsor(m:Market,f:Fair,request:Pledge){
 const q=request.quantity;
 if(!Number.isSafeInteger(q)||q<1||q>5||request.light!==f.lights)return false;
 const plan=fairPlan(f.lights);
 if(q>plan.remaining||m.coins<q*plan.price||m.stock[plan.supply]<q)return false;
 m.coins-=q*plan.price;m.stock[plan.supply]-=q;
 m.serial++;f.lights+=q;
 m.receipt='Night fair · '+q+' '+plan.fruit+' and '+q*plan.price+' crowns contributed';
 return true;
}
