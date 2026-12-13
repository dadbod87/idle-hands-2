// All coordinates are world pixels. Placements use the interpolated actors
// the traveler actually sees, including travelers on the same tile.
export type LabelBounds={left:number;right:number;top:number;bottom:number};
type Feet={x:number;y:number;clearance?:number};
type Resident=Feet&{id:string;width:number;height:number;wave:boolean;priority?:number;hidden?:boolean};
function clear(a:LabelBounds,b:LabelBounds){
 return a.left>=b.right+3||a.right<=b.left-3||a.top>=b.bottom+3||a.bottom<=b.top-3;
}
export function residentLabels(camera:LabelBounds,local:Feet,residents:Resident[],speech:LabelBounds[]){
 const targets=new Map<string,Feet>();
 const occupied=[...speech];
 for(const actor of [local,...residents]){
  occupied.push({left:actor.x-18,right:actor.x+18,top:actor.y-(actor.clearance??57),bottom:actor.y+4});
 }
 // Waves take priority. Stable identity order keeps titles from swapping
 // every frame as two neighbors pass one another.
 const ordered=residents.slice().sort((a,b)=>(b.priority??0)-(a.priority??0)||Number(b.wave)-Number(a.wave)||a.id.localeCompare(b.id));
 for(const {id,x,y,width,height,hidden,clearance=57} of ordered){
  if(hidden||x<camera.left||x>camera.right||y<camera.top||y-52>camera.bottom)continue;
  const half=width/2;
  const cx=Math.max(camera.left+half+5,Math.min(camera.right-half-5,x));
  if(Math.abs(cx-x)>half||cx+half>camera.right-5)continue;
  const top=y-clearance;
  for(const bottom of [top-6,y+height+8,top-9-height,top-12-2*height,y+2*height+11]){
   const bounds={left:cx-half,right:cx+half,top:bottom-height,bottom};
   if(bounds.top<camera.top+5||bounds.bottom>camera.bottom-5||occupied.some(other=>!clear(bounds,other)))continue;
   occupied.push(bounds);
   targets.set(id,{x:cx,y:bottom});
   break;
  }
 }
 return targets;
}

// Only signal nearby neighbors in the same room. A group along one edge
// shares a marker, without exposing anyone outside the presence stream.
export function neighborMarkers(view:LabelBounds,peers:Feet[]){
 const marks:Array<Feet&{dx:number;dy:number;count:number}>=[];
 const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
 for(const peer of peers){
  const px=peer.x,py=peer.y-26;
  const ax=px-clamp(px,view.left,view.right),ay=py-clamp(py,view.top,view.bottom);
  const gap=Math.hypot(ax,ay);
  if(gap<25||gap>112)continue;
  const x=clamp(px,view.left+18,view.right-18),y=clamp(py,view.top+29,view.bottom-29);
  // A second traveler between the arrow and the edge is already a
  // visible landmark. Never cover a person to point at another one.
  if(peers.some(p=>p!==peer&&Math.abs(p.x-x)<34&&y>=p.y-73&&y<=p.y+19))continue;
  const near=marks.find(m=>Math.hypot(m.x-x,m.y-y)<36);
  if(near)near.count++;
  else marks.push({x,y,dx:ax/gap,dy:ay/gap,count:1});
 }
 return marks;
}
