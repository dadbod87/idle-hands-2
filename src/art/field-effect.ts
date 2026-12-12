/** One monotonic playback deadline per stream. The same confirmed effect
 * can occur in several snapshots as the server clock estimate changes. */
export class FieldEffect<T extends {until:number}>{
 private owner='';
 private seen=-Infinity;
 private deadline=0;
 sample(owner:string,value:T|null,serverNow:number,now:number,duration:number){
  if(owner!==this.owner){
   this.owner=owner;
   this.seen=-Infinity;
  }
  if(!value||value.until<this.seen)return {effect:null,fresh:false};
  const first=value.until>this.seen;
  if(first){
   this.seen=value.until;
   this.deadline=now+Math.max(0,Math.min(duration,value.until-serverNow));
  }
  if(now>=this.deadline)return {effect:null,fresh:false};
  return {effect:{...value,until:this.deadline},fresh:first};
 }
}
