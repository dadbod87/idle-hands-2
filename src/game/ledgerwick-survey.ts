import type {Point} from './world.ts';

// Twelve sheets of 4 by 4 sectors. Discoveries are the only source of
// ownership, so earlier walks count and no second save can diverge.
export const PRINTS=[
 ['The cracked cup','The first café served tea in a cup with a split lip. Every guest learned to drink from the same side.'],
 ['Three nails','The workshop keeps three nails above the door. Two hold the sign up. The third is for luck.'],
 ['Wheel song','Before dawn, flour dust settles on the river. You can follow it downstream to the mill.'],
 ['Wind vane','A brass rooster points inland even in a gale. The ferryman swears it knows a shorter way.'],
 ['The little key','The boarding house cut spare keys for every room. Nobody remembers who owns the little blue one.'],
 ['Folded note','Someone folded a grocery list into a boat. The last line reads “pears for Mara.”'],
 ['A brass bell','Each spring the orchard keeper rings a bell for the first blossom. Last year the bees arrived early.'],
 ['Last pear','The last pear on the east bough is always left for the road home.'],
 ['Willow lamp','A light under the willow shines through the rain. No one has bought oil for it in years.'],
 ['Moth wing','A moth has slept between these pages. Its wings left a second map in silver dust.'],
 ['The deep reed','A reed whistle from the pond plays one note too many when the ferry passes.'],
 ['Forked sky','After a storm, children trace the scorch marks in the grass and argue about which ones are antlers.']
] as const;
export function surveySheets(marks:ReadonlySet<string>){
 return PRINTS.map(([name,story],index)=>{
  const left=index%4*4,top=Math.floor(index/4)*4;
  const missing:number[]=[];
  for(let y=top;y<top+4;y++)for(let x=left;x<left+4;x++){
   const id=y*16+x;
   if(!marks.has(String(id)))missing.push(id);
  }
  return {index,left,top,missing,count:16-missing.length,print:missing.length?undefined:{name,story}};
 });
}
export function surveyBearing(missing:readonly number[],from:Point){
 let closest=Infinity,sector=-1,dx=0,dy=0;
 for(const i of missing){
  const a=i%16*8+4-from.x,b=Math.floor(i/16)*8+4-from.y;
  const gap=Math.hypot(a,b);
  if(gap<closest){closest=gap;sector=i;dx=a;dy=b;}
 }
 if(sector<0)return;
 const index=(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8;
 const direction=['east','southeast','south','southwest','west','northwest','north','northeast'][index];
 return {sector,direction,grid:String.fromCharCode(65+sector%16)+(1+Math.floor(sector/16))};
}

// A bearing points at the sector center. The player only needs to reach its
// discovery radius, even if the center lies underwater or inside a building.
export function withinSurvey(sector:number,p:Point){
 return Number.isInteger(sector)&&sector>=0&&sector<192&&
  Math.hypot(sector%16*8+4-p.x,Math.floor(sector/16)*8+4-p.y)<12;
}
const arrows:Record<string,string>={east:'→',southeast:'↘',south:'↓',southwest:'↙',west:'←',northwest:'↖',north:'↑',northeast:'↗'};
export function surveyCompass(sector:number,p:Point){
 const bearing=surveyBearing([sector],p)!;
 return withinSurvey(sector,p)?bearing.grid+' · In reach':
  arrows[bearing.direction]+' '+bearing.grid+' · '+bearing.direction;
}
