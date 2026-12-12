// Only a cosmetic Journal readout. Never apply island actions to workshop state.
export function chartMarks(raw:string|null):number|null{
 if(raw===null)return 0;
 try{
  const log:unknown=JSON.parse(raw);
  if(!Array.isArray(log))return null;
  const marks=new Set<number>();
  for(const move of log){
   if(!move||typeof move.type!=='string')return null;
   if(move.type!=='survey')continue;
   if(!Number.isInteger(move.id)||move.id<0||move.id>2||marks.has(move.id))return null;
   marks.add(move.id);
  }
  return marks.size;
 }catch{return null}
}
