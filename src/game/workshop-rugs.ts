export const RUG_KEY='ih2:workshop-rug:v1';
export const RUGS=[
 {id:'hearth',name:'Hearth star',art:'/art/interiors/rug-hearth.svg',story:'Came with the room. So did the crumb under the left corner.'},
 {id:'marigold',name:'Marigold field',art:'/art/interiors/rug-marigold.svg',story:'Flowers you can forget to water. Extensively tested.'},
 {id:'sluice',name:'Under the bridge',art:'/art/interiors/rug-sluice.svg',story:'The hopper has agreed to be walked on. Under protest.'},
] as const;
export type Rug=typeof RUGS[number]['id'];
export type RugRights={planter:boolean;stamp:boolean};
type Store=Pick<Storage,'getItem'|'setItem'>;
export function rugLock(id:Rug,rights:RugRights){
 if(id==='marigold'&&!rights.planter)return 'Finish your first planter at the work bench.';
 if(id==='sluice'&&!rights.stamp)return 'Earn a Dry Socks stamp in a Pumpworks rematch.';
 return '';
}
export function currentRug(store:Store,rights:RugRights):Rug{
 try{
  const raw=store.getItem(RUG_KEY);
  return RUGS.find(r=>r.id===raw&&!rugLock(r.id,rights))?.id??'hearth';
 }catch{return 'hearth';}
}
export function saveRug(store:Store,rights:RugRights,id:Rug){
 if(!RUGS.some(r=>r.id===id)||rugLock(id,rights))return false;
 try{
  store.setItem(RUG_KEY,id);
  return store.getItem(RUG_KEY)===id;
 }catch{return false;}
}
