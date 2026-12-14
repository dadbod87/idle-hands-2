// Independent local milestones. Two tabs can record different clues without
// overwriting each other. No workshop inventory, bridge or town writes.
export const parcelMarks=['pass','trailhead','lookout','delivered','receipt','plate','print'] as const;
export type ParcelMark=typeof parcelMarks[number];
type StoragePort=Pick<Storage,'getItem'|'setItem'>;
const key=(mark:ParcelMark)=>'ih2:solo:unclaimed:v1:'+mark;

export function readParcel(storage:StoragePort){
 const found=new Set<ParcelMark>();
 try{
  for(const mark of parcelMarks){
   const value=storage.getItem(key(mark));
   if(value!==null&&value!=='1')return null;
   if(value==='1'){
    if(!mayRecord(found,mark))return null;
    found.add(mark);
   }
  }
  return found;
 }catch{return null;}
}

function mayRecord(found:Set<ParcelMark>,mark:ParcelMark){
 switch(mark){
  case 'pass':return true;
  case 'trailhead':case 'lookout':return found.has('pass');
  case 'delivered':return found.has('trailhead')&&found.has('lookout');
  case 'receipt':return found.has('delivered');
  case 'plate':return found.has('receipt');
  case 'print':return found.has('plate');
 }
}

export function recordParcel(storage:StoragePort,mark:ParcelMark){
 const found=readParcel(storage);
 if(!found||!mayRecord(found,mark))return false;
 if(found.has(mark))return true;
 try{
  storage.setItem(key(mark),'1');
  return storage.getItem(key(mark))==='1';
 }catch{return false;}
}

// Solo only. The shared trail and its three discovery marks remain unchanged.
export const ECHO_CLEFT={
 id:'echo-cleft',name:'Echo Cleft',point:{x:4,y:14},
 doorArea:[2.3,11.8,3.4,2.9] as [number,number,number,number],
 text:'Three little bells among the roots. Something in the dark has excellent hearing.',
};
export const bellOrder=['Star','Root','Wing'] as const;
export type Bell=typeof bellOrder[number];

// Only a solved plate persists. A slip resets the phrase, keeping a correct
// first note if the player has already started the next attempt.
export function ringCleft(index:number,note:Bell){
 const matched=note===bellOrder[index];
 const next=matched?index+1:note===bellOrder[0]?1:0;
 return {matched,next,solved:next===bellOrder.length};
}
