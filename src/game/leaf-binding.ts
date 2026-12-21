import {readParcel} from './unclaimed-parcel.ts';
import {animals,readSketches,type Animal} from './inkwood-wildlife.ts';

export const bindingKey='ih2:solo:leaf-binding:v1';
type Store=Pick<Storage,'getItem'|'setItem'>;
export type TrailInk=Animal|'leaf'|'stump'|'post'|'home';
// The press copies the leaf. Never spend the original or change the
// workshop display. One permanent mark per profile, independent of the bout.
export function binding(store:Store){
 try{
  const printed=store.getItem('ih2:solo:briar:v1:won')==='1'&&store.getItem('ih2:solo:briar:v1:print')==='1';
  if(!printed)return null;
  const mark=store.getItem(bindingKey);
  return mark===null?'loose':mark==='bound'?'bound':null;
 }catch{return null;}
}
export const stitches=[0,4,2,5,1,3] as const;
export function sewLeaf(store:Store,route:readonly number[]){
 if(route.length!==stitches.length||!stitches.every((hole,i)=>route[i]===hole)||binding(store)!=='loose')return false;
 try{
  store.setItem(bindingKey,'bound');
  return binding(store)==='bound';
 }catch{return false;}
}
export function trailInk(store:Store):TrailInk|null{
 if(binding(store)!=='bound')return null;
 const marks=readParcel(store);
 if(!marks)return null;
 if(!marks.has('pass')||marks.has('delivered')&&!marks.has('receipt'))return 'home';
 if(!marks.has('trailhead'))return 'stump';
 if(!marks.has('lookout'))return 'leaf';
 if(!marks.has('delivered'))return 'post';
 const book=readSketches(store);
 if(!book)return null;
 if(book.active)return book.active;
 return book.pages.length===animals.length?'home':'leaf';
}
export const inkHint={
 stump:'Follow the brass leaves to the inspection stump. Look for evidence of employment.',
 leaf:'Follow the leaves to the birdwatching sign. Inspect it for tracks or parcel clues.',
 post:'Follow the leaves to the old sign. Inspect the space between the arrows.',
 home:'Follow the leaves back to town. Pip handles the parcel paperwork.',
 fox:'Find the paw prints. Give the fox time to approve its portrait.',
 owl:'Follow the feathers. Bring a little shade.',
 snail:'Follow the silver trail. The snail has a very small head start.',
};
