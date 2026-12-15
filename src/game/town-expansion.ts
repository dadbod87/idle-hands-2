import {stallWalls} from './walk-in.ts';
import {MARKET_SHELTER} from './market-shelter.ts';

/** Additive first-town geography. Existing saved coordinates/doors never move. */
export const TOWN_SIZE={width:128,height:96} as const;
export const COMMONS_STOPS=[
 MARKET_SHELTER,
 {id:'commons-riverwalk',name:'Riverwalk',point:{x:70,y:17},doorArea:[69,15.5,2,2],text:'Borrow a rod and survey the bank. The fish have requested anonymity.'},
 {id:'commons-green',name:'East Commons',point:{x:65,y:30},doorArea:[64,28.5,2,2],text:'No donations here yet. The town voted to leave the green empty. The plaque arrives Thursday.'},
 {id:'commons-orchard',name:'Orchard walk',point:{x:104,y:45},doorArea:[103,43.5,2,2],text:'Take the east path through the commons. If an apple hits you, Jun counts it as picked.'},
 {id:'commons-pond',name:'Founders’ pond',point:{x:69,y:68},doorArea:[68,66.5,2,2],text:'A quiet spot on the southern loop. The founders commissioned a pond because a second committee would have cost more.'},
 {id:'commons-west',name:'Willow meadow',point:{x:27,y:62},doorArea:[26,60.5,2,2],text:'The quiet western end of the southern loop. Officially designated a thinking space. Thinking remains optional.'},
 {id:'commons-meadow',name:'South meadow',point:{x:101,y:80},doorArea:[100,78.5,2,2],text:'Stormhart hunts here. Step out of your ring between casts. The last scarecrow is now a pencil.'}
] as const;
export const COMMONS_PATHS=[
 [24,44,3,38], [24,79,87,3], [36,26,82,3], [68,16,3,66], [46,44,71,3], [46,44,3,38], [46,79,65,3], [109,27,3,55], [68,16,43,3]
] as const;
export const COMMONS_PONDS=[[78,34,12,6],[52,60,11,8]] as const;
// Deterministic irregular tree groups. Open lanes and destination approaches
// remain clear; colliders and rendered trunks use the same foot coordinates.
const easternTrees=Array.from({length:56},(_,i)=>{
 const x=53+(i%10)*7+(Math.floor(i/10)%2)*2,y=22+Math.floor(i/10)*12+(i%3)*2;
 return {x:x+(i%3)*.4,y:y+(i%2)*.6,kind:x>92&&y>35&&y<58?'fruit':(['oak','birch','fruit'] as const)[i%3]};
}).filter(p=>!COMMONS_PATHS.some(([x,y,w,h])=>p.x>x-3&&p.x<x+w+3&&p.y>y-2&&p.y<y+h+3)&&!COMMONS_PONDS.some(([x,y,w,h])=>p.x>x-2&&p.x<x+w+2&&p.y>y-1&&p.y<y+h+3));
export const COMMONS_TREES=[...easternTrees,...Array.from({length:18},(_,i)=>({x:8+(i%3)*12,y:55+Math.floor(i/3)*6,kind:(['oak','birch','fruit'] as const)[i%3]}))];
export const COMMONS_SHELTERS=[{x:85,y:23,width:9,height:4,opening:3,kind:'market'},{x:61,y:57,width:6,height:4,kind:'pavilion'}] as const;
export const COMMONS_BLOCKED=[...COMMONS_SHELTERS.flatMap(s=>s.kind==='market'?stallWalls(s):[[s.x,s.y,s.width,s.height] as [number,number,number,number]]),...COMMONS_PONDS.map(p=>[...p] as [number,number,number,number]),...COMMONS_TREES.map(p=>[p.x-.35,p.y-.7,.7,.7] as [number,number,number,number])];
/** Outdoor camera always looks into authored ground, including beyond 4K. */
export function outdoorZoom(width:number,height:number,worldWidth:number,worldHeight:number){return Math.max(1,width/worldWidth,height/worldHeight);}
export function townDistrict(p:{x:number;y:number}){
 if(p.x<48&&p.y<48)return{name:'Town square',hint:'Under new mismanagement.'};
 if(p.y<22)return{name:'Riverwalk',hint:'Old square southwest · orchard southeast.'};
 if(Math.abs(p.x-MARKET_SHELTER.point.x)<5&&Math.abs(p.y-MARKET_SHELTER.point.y)<2.5)
  return{name:MARKET_SHELTER.name,hint:'Old square west · orchard east.'};
 if(p.y>=55)return{name:p.x<45?'Willow meadow':p.x<83?'Founders’ pond':'South meadow',hint:'Follow the loop north for the old square. Places can guide you.'};
 return{name:p.x<80?'East Commons':'Orchard walk',hint:'Old square west · riverwalk north · meadow south.'};
}
