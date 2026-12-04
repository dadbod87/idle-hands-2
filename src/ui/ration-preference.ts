const key=(owner:string)=>'ih2:orchard-first:v1:'+owner;

/** Browser-only preference. The server still chooses whether each food action is valid. */
export function orchardFirstPreference(owner:()=>string|undefined,storage:Pick<Storage,'getItem'|'setItem'>){
 let resident:string|undefined,first=false;
 const read=()=>{
  const id=owner();
  if(id===resident)return first;
  resident=id;
  first=false;
  if(id)try{first=storage.getItem(key(id))==='yes';}catch{/* Use the normal order. */}
  return first;
 };
 return {read,set(value:boolean){
  read();
  if(!resident)return false;
  first=value;
  try{storage.setItem(key(resident),value?'yes':'no');return true;}
  catch{return false;}
 }};
}
