import {LOWER_ENEMIES,PRESSURE_RADIUS,distance,insideTerritory,warningHits,type LowerWarning} from '../game/lower-pumpworks.ts';
import {LOWER_WORLDS} from '../game/lower-pumpworks-room.ts';
import {clearSegment,type Point} from '../game/world.ts';

const boss=LOWER_ENEMIES.collector;
// Suggestions only. Use the authoritative warning geometry, leave a thumb's
// margin, and never point through a wall or toward an encounter reset.
export function collectorSteps(warning:LowerWarning,feet:Point){
 const steps:Point[]=[];
 if(warning.kind==='sweep'||!warningHits(feet,warning,boss.radius))return steps;
 const center=warning.kind==='lunge'?warning.target:warning.from;
 const axis=warning.kind==='lunge'?warning.target:feet;
 const angle=distance(axis,warning.from)<.01?0:Math.atan2(axis.y-warning.from.y,axis.x-warning.from.x);
 const radius=(warning.kind==='pressure'?PRESSURE_RADIUS:boss.radius)+.64;
 const add=(a:number)=>{
  const step={x:center.x+Math.cos(a)*radius,y:center.y+Math.sin(a)*radius};
  if(!insideTerritory('collector',step)||warningHits(step,warning,boss.radius)||
     !clearSegment(boss.room,feet,step,LOWER_WORLDS[boss.room]))return;
  steps.push(step);
 };
 if(warning.kind==='lunge'){
  add(angle+Math.PI/2);add(angle-Math.PI/2);
  if(!steps.length)add(angle);
 }else{
  for(let i=0;i<16&&!steps.length;i++)add(angle+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/8);
 }
 return steps;
}
