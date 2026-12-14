// Independent local milestones. Two tabs can record different clues without
// overwriting each other. No workshop inventory, bridge or town writes.
export const parcelMarks=['pass','trailhead','lookout','delivered','receipt'] as const;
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
