import type {Point} from '../game/world.ts';
type Box=Point&{halfWidth:number;halfHeight:number};
export function chartLabels(player?:Point,sector?:number){
 const used:Box[]=[];
 if(player)used.push({...player,halfWidth:4.6,halfHeight:4.6});
 if(sector!==undefined)used.push({x:sector%16*8+4,y:Math.floor(sector/16)*8+4,halfWidth:4,halfHeight:4});
 return (stop:Point,width:number)=>{
  const halfWidth=Math.min(width/2+1,62);
  const x=Math.max(halfWidth,Math.min(128-halfWidth,stop.x));
  for(const offset of [-4.5,4.5,-7.5,7.5,-10.5,10.5]){
   const y=stop.y+offset;
   if(y<2.5||y>93.5)continue;
   if(used.some(b=>Math.abs(b.x-x)<halfWidth+b.halfWidth&&Math.abs(b.y-y)<2.4+b.halfHeight))continue;
   used.push({x,y,halfWidth,halfHeight:2.4});
   return {x,y};
  }
  // Crowded landmarks remain selectable via the gold pin and destination list.
  return undefined;
 };
}
