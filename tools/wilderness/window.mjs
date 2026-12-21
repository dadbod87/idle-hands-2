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
 // A missing visible cell behind the player wins over a speculative
 // forward request. Keep the original direction ordering for equal costs.
 return list.filter(k=>k>=-1&&k<=Math.floor(end/side)+1)
  .sort((a,b)=>Number(visible(b,x,radius))-Number(visible(a,x,radius)));
}
const visible=(k,x,radius)=>k*side<=x+radius&&(k+1)*side>=x-radius;
export class TerrainWindow{
 // A soft cap includes pending decodes. Never discard the last good view
 // just to fit a smaller budget while its replacement is still loading.
 budget=Infinity;
 displayed=[];
 peakReserved=0;
 cells=new Map();
 builds=0;
 releases=0;
 peak=0;
 retryAt=new Map();
 failures=0;
 pending=new Map();
 canceled=0;
 discarded=0;
 cancel(key,request){
  this.pending.delete(key);
  request.controller.abort();
  if(request.value!=null){request.release(request.value);this.discarded++;}
  this.canceled++;
 }
 clear(release){
  for(const [key,request] of this.pending)this.cancel(key,request);
  for(const cell of this.cells.values()){release(cell.value);this.releases++;}
  this.cells.clear();this.retryAt.clear();this.displayed=[];
 }
 update(x,v,radius,now,build,release){
  const wanted=windowFor(x,v,radius);
  const viewport=wanted.filter(k=>visible(k,x,radius));
  const protectedKeys=new Set([...viewport,...this.displayed]);
  const limit=Math.max(protectedKeys.size,this.budget);
  const priority=new Set(protectedKeys);
  for(const k of wanted)if(priority.size<limit)priority.add(k);
  const need=wanted.filter(k=>priority.has(k));
  for(const k of need){
   const cell=this.cells.get(k);
   if(cell)cell.until=now+2400;
  }
  for(const [key,cell] of this.cells)if(now>cell.until&&!protectedKeys.has(key)){
   this.cells.delete(key);release(cell.value);this.releases++;
  }
  // Only one new terrain surface per frame. Active cells remain pinned.
  for(const key of this.retryAt.keys())if(!need.includes(key))this.retryAt.delete(key);
  // Accept at most one decoded surface per frame, in current view order.
  // Identity protects a second visit to the same key from old completions.
  for(const [key,request] of this.pending){
   if(!need.includes(key)){this.cancel(key,request);continue;}
   if(request.failed||(!request.done&&now>=request.deadline)){
    this.cancel(key,request);
    this.retryAt.set(key,now+1000);this.failures++;
   }
  }
  // Evict oldest off-screen surfaces before reserving more decoded memory.
  // Keep the return path warm whenever there is space.
  if(Number.isFinite(limit)){
   const cold=[...this.cells].filter(([key])=>!priority.has(key))
    .sort((a,b)=>a[1].until-b[1].until);
   const excess=Math.max(0,priority.size+cold.length-limit);
   for(const [key,cell] of cold.slice(0,excess)){
    this.cells.delete(key);release(cell.value);this.releases++;
   }
  }
  const install=(key,value)=>{
   this.retryAt.delete(key);
   this.cells.set(key,{value,until:now+2400});this.builds++;
  };
  const ready=need.find(k=>this.pending.get(k)?.done);
  const next=need.find(k=>!this.cells.has(k)&&!this.pending.has(k)&&(this.retryAt.get(k)??0)<=now);
  if(ready!==undefined){
   install(ready,this.pending.get(ready).value);
   this.pending.delete(ready);
  }else if(next!==undefined&&this.pending.size<3){
   const controller=new AbortController();
   try{
    const value=build(next,controller.signal);
    if(typeof value?.then==='function'){
     const request={controller,release,deadline:now+3000};
     this.pending.set(next,request);
     Promise.resolve(value).then(surface=>{
      if(this.pending.get(next)!==request){
       if(surface!=null){release(surface);this.discarded++;}
       return;
      }
      if(surface==null){request.failed=true;return;}
      request.value=surface;request.done=true;
     },()=>{request.failed=true;});
    }else if(value!=null)install(next,value);
    else this.retryAt.set(next,now+125);
   }catch{
    this.failures++;
    this.retryAt.set(next,now+1000);
   }
  }
  this.peak=Math.max(this.peak,this.cells.size);
  this.peakReserved=Math.max(this.peakReserved,this.cells.size+this.pending.size);
  if(viewport.some(k=>!this.cells.has(k)))return false;
  // The replacement is complete. An expired former viewport can now retire.
  for(const key of this.displayed){
   const old=this.cells.get(key);
   if(old&&now>old.until&&!viewport.includes(key)){
    this.cells.delete(key);release(old.value);this.releases++;
   }
  }
  this.displayed=viewport;
  return true;
 }
}

// Terrain and tree roots live in road coordinates, independent of surface lifetime.
// Neighboring surfaces paint the same overlapping crowns, in the same order.
const grass={
 Ledgerwick:[124,146,90], 'Pear orchards':[137,156,90], Inkwood:[64,101,83],
 'Toll fort':[110,124,93], 'Ferry fields':[161,153,88], Brackenford:[108,143,96],
};
export function vergeColor(x){
 const a=grass[region(x-6)],b=grass[region(x+6)];
 if(a===b)return a;
 const t=(x+6)%side/12,fade=t*t*(3-2*t);
 return a.map((value,i)=>Math.round(value+(b[i]-value)*fade));
}
export function vergeTrees(left,right){
 const trees=[];
 for(let n=Math.floor((left-48)/62);n<=Math.floor((right+48)/62);n++){
  let seed=Math.imul(n+1234,7919);
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const bank of [0,1]){
   const x=Math.floor((n+roll()*.54)*62);
   const y=Math.floor(bank?287+roll()*102:roll()*114);
   const size=.74+roll()*.42;
   if(x+48>=left&&x-48<=right)trees.push({x,y,size});
  }
 }
 return trees.sort((a,b)=>a.y-b.y||a.x-b.x);
}
