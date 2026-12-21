// Keep the tag over its own bin, within the gap to its neighbors. Yield
// the lettering and gold pointer when a traveler crosses behind them.
export function binTag(x:number,width:number,left:number,right:number){
 const inset=width/2+4;
 const fit=Math.round(Math.max(left+inset,Math.min(x,right-inset)));
 return Math.abs(fit-x)<=8?fit:null;
}
export function binClarity(dx:number,dy:number,half:number){
 // Feet relative to the centre of the tag. The pointer sits 14 px above it.
 const edge=Math.max(Math.abs(dx)-half-13,-22-dy,dy-66);
 return .18+.82*Math.min(1,Math.max(0,edge/10));
}
