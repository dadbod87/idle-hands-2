import {animals,readSketches,sightings,type Animal} from './inkwood-wildlife.ts';
import {readParcel} from './unclaimed-parcel.ts';
import {postMoth} from './moonpool.ts';
import {qualified,pearlEarned,capState} from './counterclerk.ts';
import {readRound,teaStops} from './tiny-tea.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export type Creature=Animal|'wren'|'stamp'|'clerk';
export type Leaf={id:Creature;title:string;habitat:string;note:string;use:string;seen:boolean};
const trails={
 fox:['Four ink marks','In daylight, follow the small black paw prints. Stop writing when the ears go flat.'],
 owl:['A gold feather','Try dusk or night. Shield the lantern so the reader can finish both signs.'],
 snail:['A silver ribbon','Look during drizzle. A wet leaf makes a fine bridge across gravel.'],
};

// Reconstruct from earned milestones. Reading the book never rolls a sighting,
// starts a job or writes a second copy of progress to an older save.
export function bestiary(store:Store){
 const mail=readParcel(store);
 if(!mail?.has('receipt'))return null;
 const book=readSketches(store);
 if(!book)return null;
 const stamp=mail.has('plate')&&postMoth(store)!=='waiting';
 const clerk=stamp&&qualified(store);
 const worn=stamp&&capState(store)==='worn';
 const leaves:Leaf[]=[{
  id:'wren',seen:true,title:'Waypost wren',habitat:'Inkwood · Retired post',
  note:'Wool keeps three eggs warm. A borrowed ink pad keeps two tiny feet busy.',
  use:'The signed receipt carries a clue for the bells at Echo Cleft.',
 }];
 for(const id of animals){
  const seen=book.pages.includes(id),animal=sightings[id];
  leaves.push({id,seen,title:seen?animal.name:trails[id][0],
   habitat:'Inkwood · '+teaStops[animal.site],
   note:seen?animal.note:trails[id][1],
   use:seen?'Carve this sketch on the workshop clock. Three sketches or Making 2 unlock inlay.':
    book.active===id?'You have these tracks. Follow them from the trail map.':'Start a trail at the birdwatching sign.'});
 }
 leaves.push({
  id:'stamp',seen:stamp,title:stamp?'Stamp the post moth':'Dust on an envelope',
  habitat:'Moonpool · Dead letter office',
  note:stamp?'Eleven winters in the post. Still carries the bag on the correct side.':'A letter is moving on its own. Send light through the mirrors at Echo Cleft.',
  use:stamp?'Deliver tea for the café to earn new mailbag colors.':'Open the office to meet its smallest employee.',
 },{
  id:'clerk',seen:clerk,title:clerk?'The Counterclerk':'Two red wax seals',
  habitat:'Moonpool · North bank',
  note:clerk?'A raised claw marks danger. A moon under a claw is still dangerous.':'Read the lost letter and find the flake on the north bank. Someone keeps filing objections.',
  use:!clerk?'Both mirror discoveries open a hearing.':capState(store)?'Night court settled. Stamp can wear the deputy cap.':
   pearlEarned(store)?'A pearl for your lamp. Night court offers a deputy cap.':'Reflect four safe moons for a pearl lamp finish. Rest on an unlit safe stone to recover a leap.',
 });
 return {leaves,count:leaves.filter(l=>l.seen).length,worn,bag:stamp?readRound(store)?.bag??null:null};
}
