import {pantry} from './hollow-preserves.ts';
import {postmarked} from './return-post.ts';
import {travelLens,lampwright} from './lampwright.ts';
import {WORKSHOP_PRINT_KEY} from './workshop-print.ts';
import {capState,pearlEarned,qualified} from './counterclerk.ts';
import {readSketches,type Animal} from './inkwood-wildlife.ts';
import {postMoth} from './moonpool.ts';
import {readRound} from './tiny-tea.ts';
import {readParcel} from './unclaimed-parcel.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export type NewsStop='clerk'|'caretaker'|'lookout'|'cafe'|'post-boat'|'bridge'|'wax'|'hollow';
type News={visit?:NewsStop;picture:Animal|'stamp'|'nest'|'pearl'|'postcard'|'honey';line:string};

// Read the same milestones as the Journal. Nobody needs a second save or
// an interaction counter to remember a story the player already finished.
export function townNews(id:string,name:string|undefined,store:Store,die?:Animal):News|null{
 const parcel=readParcel(store);
 if(!parcel?.has('receipt'))return null;
 const who=name??'Neighbor';
 if(id==='courier'){
  const moth=postMoth(store);
  // A worn lens is a reason to take the scenic way home. Keep the
  // active tea delivery and the deputy’s business ahead of a diversion.
  if(travelLens(store)&&!readRound(store)?.active&&capState(store)!=='worn'){
   if(!postmarked(store)){
    return {visit:'bridge',picture:'postcard',line:who+', the captain saw your belt light. Stand by his boat west of the bridge. He’s been trying to reach you by semaphore. In cursive.'};
   }
   let displayed=false;
   try{displayed=store.getItem(WORKSHOP_PRINT_KEY)==='post-boat';}catch{return null;}
   if(!displayed)return {visit:'post-boat',picture:'postcard',line:who+', the captain sent you a sunset. Sorry about the crease. I had to get it through the letterbox.'};
   return {picture:'postcard',line:who+', I saw the sunset on your stand. The captain wants it back by dawn. You’re the '+lampwright(store).title+'. Can you stall him?'};
  }
  if(moth==='following'){
   if(capState(store)==='worn')return {picture:'stamp',line:who+', your deputy just fined the porch light for loitering. I paid it in crumbs.'};
   if(readRound(store)?.served.length===3)return {picture:'stamp',line:who+', all three teas arrived hot. Stamp has been promoted to kettle. Please break it to him gently.'};
   return {visit:'cafe',picture:'stamp',line:who+', Stamp has sorted my entire outbox by smell. Would you take him to the café before he files the jam?'};
  }
  if(moth==='resting')return {picture:'stamp',line:who+', I’ve put a little “do not disturb” sign by Stamp. He’s working the night shift in his sleep.'};
  return {visit:'clerk',picture:'nest',line:who+', a thank-you note from the wren. Two tiny footprints and a worm. I’ve forwarded the worm to Accounts.'};
 }
 if(id==='caretaker'){
  const pages=readSketches(store)?.pages;
  if(die&&pages?.includes(die)){
   const brass={
    fox:'that brass paw on your vest is an exact match. Would you mind standing by the henhouse? I need to take a rubbing.',
    owl:'the owl saw that brass feather on your vest. She’s put in for a matching pair. Size small. Very small.',
    snail:'your brass spiral made it back before its model. I’ll leave the gate open another week.',
   };
   return {picture:die,line:who+', '+brass[die]};
  }
  const {candle,berry,plum}=pantry(store);
  if(candle==='comb')return {picture:'honey',visit:'wax',line:who+', that’s wild comb. Roll it round a wick at your bench. Mind the little fellow in the third cell. He’s on his lunch break.'};
  if(candle==='cool')return {picture:'honey',visit:'wax',line:who+', the moths are outside with tiny placards. Would you relight that candle? They’ve only spelled “WHY” so far.'};
  if(candle==='lit'&&(!berry||!plum)){
   const fruit=berry?'gold plums on the right':plum?'blackberries on the left':'fruit on both paths';
   return {picture:'honey',visit:'hollow',line:who+', your candle drew the honey moths. Follow the gold wings at the Hollow gate for '+fruit+'. They accept tips in pollen.'};
  }
  const last=pages?.at(-1);
  if(last){
   const gossip={
    fox:'the fox from your sketch came by for a copy. He wants it for his missing hens poster.',
    owl:'your owl has taken over the lamps. She turns them off at dawn by sitting on the switch.',
    snail:'your snail is halfway across my path. I’ve issued a detour through Thursday.',
   };
   return {picture:last,line:who+', '+gossip[last]};
  }
  return {visit:'lookout',picture:'nest',line:who+', the wren has moved in. If you’re taking your pencil out again, try the birdwatching sign. Something’s left tracks.'};
 }
 if(id==='clerk'){
  if(capState(store))return {picture:'stamp',line:who+', a moth now outranks me. I’ve asked for a transfer to a darker office.'};
  if(pearlEarned(store))return {picture:'pearl',line:who+', I heard you won a pearl on appeal. The Counterclerk sent us the bill for four broken seals.'};
  if(qualified(store))return {picture:'stamp',line:who+', a summons from Moonpool. When a claw covers the moon, rest on a safe stone. The crab is very literal.'};
  return {visit:'caretaker',picture:'nest',line:who+', Pip sent me a worm. It has already cleared twice as much paperwork as I have.'};
 }
 return null;
}
