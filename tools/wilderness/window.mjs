// Isolated route study. No Phaser scene, network calls or game save keys.
export const side=32,end=900;
export function region(x){
 return x<32?'Ledgerwick':x<192?'Pear orchards':x<416?'Inkwood':x<576?'Toll fort':x<864?'Ferry fields':'Brackenford';
}
export function windowFor(x,velocity,radius){
 const center=Math.floor(x/side),sign=velocity<0?-1:1;
 const ahead=radius+Math.abs(velocity)*2;
 const list=[];
 for(let d=0;d<=Math.ceil(ahead/side);d++){
  list.push(center+sign*d);
  if(d&&d<=Math.ceil(radius/side))list.push(center-sign*d);
 }
 return list.filter(k=>k>=-1&&k<=Math.floor(end/side)+1);
}
export class TerrainWindow{
 cells=new Map();
 builds=0;
 releases=0;
 peak=0;
 update(x,v,radius,now,build,release){
  const need=windowFor(x,v,radius);
  for(const k of need){
   const cell=this.cells.get(k);
   if(cell)cell.until=now+2400;
  }
  for(const [key,cell] of this.cells)if(now>cell.until){
   this.cells.delete(key);release(cell.value);this.releases++;
  }
  // Only one new terrain surface per frame. Active cells remain pinned.
  const next=need.find(k=>!this.cells.has(k));
  if(next!==undefined){
   const value=build(next);
   if(value!=null){this.cells.set(next,{value,until:now+2400});this.builds++;}
  }
  this.peak=Math.max(this.peak,this.cells.size);
  return need.every(k=>this.cells.has(k)||k*side>x+radius||(k+1)*side<x-radius);
 }
}
