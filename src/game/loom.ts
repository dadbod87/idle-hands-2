export const weaves=[
 {id:'shuttle',name:'Flying shuttle',bands:[1,-1,1],story:'Nell swears it flies. The window agrees.'},
 {id:'orchard',name:'Windfall',bands:[-2,1,2,-1],story:'One apple a day. No need to duck.'},
 {id:'burrow',name:'Buried light',bands:[2,-1,-2,1,2],story:'The Toll Mole calls it a ceiling.'},
] as const;
export type Pattern=typeof weaves[number];
export type Weave=Pattern['id'];
export type ThreadStore=Pick<Storage,'getItem'|'setItem'>;
export type LoomAccess={planter:boolean;rootglass:boolean;packedApples?:boolean};
export type Quality=0|1|2;
export type Work={offsets:number[];moves:number};
export const weavingTitles=['New hand','Shuttle hand','Orchard weaver','Rootglass weaver','Master of Loose Ends'];

const mark=(id:Weave,quality:1|2)=>'ih2:solo:loom:v1:'+id+':'+quality;
export function threadQuality(store:ThreadStore,id:Weave):Quality{
 try{
  if(store.getItem(mark(id,2))==='1')return 2;
  if(store.getItem(mark(id,1))==='1')return 1;
 }catch{/* A blocked store must not grant a design. */}
 return 0;
}
export function weaving(store:ThreadStore){
 const samples=weaves.map(w=>threadQuality(store,w.id));
 const rank=samples.filter(Boolean).length;
 return {rank,perfect:samples.filter(q=>q===2).length,title:weavingTitles[samples.every(q=>q===2)?4:rank]};
}
export function lessonLock(store:ThreadStore,id:Weave,access:LoomAccess){
 if(threadQuality(store,id))return '';
 if(id==='orchard'){
  if(!threadQuality(store,'shuttle'))return 'Weave Flying shuttle first.';
  if(!access.planter&&!access.packedApples)return 'Make a planter or pack two apples at Orchard walk to learn Windfall.';
 }
 if(id==='burrow'){
  if(!threadQuality(store,'orchard'))return 'Weave Windfall first.';
  if(!access.rootglass)return 'After signing Pip’s receipt, dig for Rootglass at the Inspection stump.';
 }
 return '';
}
// Lead with a new skill. Offer a better cut of a known pattern if the
// next lesson needs fieldwork. Never send a master into a repeat puzzle.
export function nextWeave(store:ThreadStore,access:LoomAccess){
 return weaves.find(w=>!threadQuality(store,w.id)&&!lessonLock(store,w.id,access))
   ??weaves.find(w=>threadQuality(store,w.id)===1);
}
export function startWeave(recipe:Pattern):Work{return {offsets:[...recipe.bands],moves:0};}
export function shiftBand(work:Work,band:number,direction:-1|1):Work{
 if(!Number.isInteger(band)||band<0||band>=work.offsets.length||Math.abs(direction)!==1)return work;
 return {offsets:work.offsets.map((v,i)=>i===band?((v+direction+7)%5)-2:v),moves:work.moves+1};
}
export const bestMoves=(recipe:Pattern)=>recipe.bands.reduce<number>((n,v)=>n+Math.abs(v),0);
export const solved=(work:Work)=>work.offsets.every(v=>v===0);

// Replay the signed, one-based band numbers. Independent, append-only marks
// keep another tab or a slower repeat from downgrading a fine weave.
export function finishWeave(store:ThreadStore,id:Weave,access:LoomAccess,route:readonly number[]):Quality{
 const recipe=weaves.find(w=>w.id===id);
 if(!recipe||lessonLock(store,id,access)||route.length>128)return 0;
 let work=startWeave(recipe);
 for(const n of route){
  if(!Number.isInteger(n)||!n||Math.abs(n)>recipe.bands.length||solved(work))return 0;
  work=shiftBand(work,Math.abs(n)-1,n<0?-1:1);
 }
 if(!solved(work))return 0;
 const quality=work.moves===bestMoves(recipe)?2:1;
 try{
  const key=mark(id,quality),raw=store.getItem(key);
  if(raw!==null&&raw!=='1')return 0;
  if(raw===null)store.setItem(key,'1');
  return store.getItem(key)==='1'?quality:0;
 }catch{return 0;}
}
