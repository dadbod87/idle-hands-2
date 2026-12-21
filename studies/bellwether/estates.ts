export const lots=[
 {name:'Pearwater Croft',town:'quay',note:'A quiet pear grove beside a spring-fed trough.'},
 {name:'Heron Lodge',town:'quay',note:'A timber lodge between tall pines and a lily pond.'},
 {name:'Beacon House',town:'quay',note:'A lantern tower looking down on the harbor lights.'},
 {name:'Saltglass Retreat',town:'isle',note:'A stone arcade, seawall garden and private swimming cove.'},
 {name:'Mistwater Hall',town:'isle',note:'Two steep gables on a redwood bluff above the falls.'}
] as const;
export type Town='quay'|'isle';
export type Estate={lot:number|null;rooms:Town[];trees:boolean;lights:boolean};
export type Deal={type:'settle';lot:number;release:number|null}|{type:'room';town:Town}|{type:'landscape';feature:'trees'|'lights'};
export const vacant=():Estate=>({lot:null,rooms:[],trees:false,lights:false});
export function consistent(home:Estate){
 return !!home&&(home.lot===null||Number.isInteger(home.lot)&&lots[home.lot]!==undefined)&&
  typeof home.trees==='boolean'&&typeof home.lights==='boolean'&&Array.isArray(home.rooms)&&home.rooms.length<=2&&
  home.rooms.every(t=>t==='quay'||t==='isle')&&new Set(home.rooms).size===home.rooms.length;
}
export function transact(mine:Estate,theirs:Estate,request:Deal,town:Town,cargo:number){
 const next=structuredClone(mine);
 let price=0;
 if(request.type==='settle'){
  const id=request.lot;
  if(!Number.isInteger(id)||lots[id]?.town!==town||mine.lot!==request.release||id===mine.lot||theirs.lot===id)return;
  price=mine.lot===null?6:0;
  next.lot=id;
 }else if(request.type==='room'){
  if(town!==request.town||mine.rooms.includes(town)||mine.rooms.length>=2)return;
  next.rooms.push(town);
 }else{
  if(mine.lot===null||lots[mine.lot].town!==town||!['trees','lights'].includes(request.feature)||next[request.feature])return;
  price=3;
  next[request.feature]=true;
 }
 if(cargo<price)return;
 return {home:next,cargo:cargo-price};
}
