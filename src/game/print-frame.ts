export const FRAME_KEY='ih2:solo:print-frame:v1';
export const frames={
 walnut:{name:'Walnut',hint:'The original brass corners.'},
 briar:{name:'Laurel court',hint:'Pull the Bailiff’s woodland print.'},
 midnight:{name:'Midnight post',hint:'Print the bat’s night post at the bench.'},
 post:{name:'Return postage',hint:'Pause beside the post boat west of the bridge with a belt light.'},
 guild:{name:'Honeycomb',hint:'Reach Making level 2 by completing bench jobs.'},
} as const;
export type Frame=keyof typeof frames;
type Rights={postmark?:boolean;bailiff?:boolean;nightShift?:boolean;making:number};
type Store=Pick<Storage,'getItem'|'setItem'>;
export function frameAvailable(id:Frame,r:Rights){
 return id==='post'&&r.postmark===true||id==='walnut'||id==='briar'&&r.bailiff===true||id==='midnight'&&r.nightShift===true||id==='guild'&&r.making>=2;
}
function known(id:string):id is Frame{return Object.hasOwn(frames,id);}
export function currentFrame(store:Store,r:Rights):Frame{
 try{
  const id=store.getItem(FRAME_KEY);
  if(id&&known(id)&&frameAvailable(id,r))return id;
 }catch{/* The default stand still works without local storage. */}
 return 'walnut';
}
export function fitFrame(store:Store,r:Rights,id:Frame){
 if(!frameAvailable(id,r))return false;
 try{
  const old=store.getItem(FRAME_KEY);
  if(old!==null&&!known(old))return false;
  store.setItem(FRAME_KEY,id);
  return store.getItem(FRAME_KEY)===id;
 }catch{return false;}
}
