import {WORKSHOP_PRINTS,type WorkshopPrint} from '../game/workshop-print.ts';

const exhibits=[
 {name:'Lost and damp',items:['reeds','bridge','riffle'],note:'The perch identified the boot in a lineup. The pondweed has asked for a lawyer.'},
 {name:'Out of office',items:['marigold','pond','woodland-certificate','mossbank-swatch'],note:'Jun has certified this room as outdoors. The roof has lodged a formal objection.'},
 {name:'Industrial accidents',items:['pumpworks-seal','dry-socks','cider-press-print'],note:'Marlow found a sock in the cider press. Nobody has asked which vintage.'},
 {name:'Court records',items:['bailiff-leaf'],note:'The verdict is pressed flat. The Bailiff is still appealing.'},
 {name:'After dark',items:['night-shift'],note:'Our newest member sleeps through every meeting. Attendance has never been better.'},
 {name:'By water',items:['post-boat'],note:'The captain has agreed to deliver inland mail, subject to flooding.'},
] as const;
const clues:Record<WorkshopPrint,string>={
 'post-boat':'Make a travel lens from a fitted Moonpool lamp. Pause beside the post boat west of the town bridge.',
 'bailiff-leaf':'Follow the Inkwood trail to Briar Hollow. Win a bout and pull a leaf at the press below the posts.',
 'night-shift':'Deliver the wren’s parcel in Inkwood. Follow the receipt to Echo Cleft and pull a print at the workshop bench.',
 reeds:'Cast at the Reed bank on the Riverwalk. Come back to check the line.',
 bridge:'Try the Bridge shadow on the Riverwalk. Something down there has laces.',
 riffle:'Cast at the Shallow riffle and check the line when it’s ready.',
 marigold:'Plant and harvest a marigold in your allotment.',
 pond:'Record all three observations on Pond Watch.',
 'woodland-certificate':'Make two different woodland repairs with borrowed tools.',
 'mossbank-swatch':'Finish the survey at Mossbank.',
 'pumpworks-seal':'Beat the Silt Hopper and report the inspection.',
 'dry-socks':'Earn a Dry Socks stamp. Win a rematch with only counters and no hits taken.',
 'cider-press-print':'Finish the Mossbank survey, then pull a print in Hidden Valley.',
};

export function fieldAlbum(recorded:readonly WorkshopPrint[]){
 const owned=new Set(recorded);
 return exhibits.map(group=>{
  const items=group.items.map(id=>({id,earned:owned.has(id),clue:clues[id]}));
  const count=items.filter(item=>item.earned).length;
  return {name:group.name,items,count,note:count===items.length?group.note:''};
 });
}

export function albumPages(recorded:readonly WorkshopPrint[],preview:(id:WorkshopPrint)=>void){
 const fragment=document.createDocumentFragment();
 const groups=fieldAlbum(recorded);
 const line=document.createElement('p');
 const count=groups.reduce((sum,g)=>sum+g.count,0);
 line.textContent=count>=10?'Honorary curator. You may now shush people in your own home.':
  'Find the missing prints. Finish each collection to read the curator’s report.';
 fragment.append(line);
 for(const group of groups){
  const heading=document.createElement('h5');
  heading.textContent=group.name+' · '+group.count+'/'+group.items.length;
  const shelf=document.createElement('div');
  shelf.className='album-shelf';
  const info=document.createElement('p');
  info.role='status';
  const examine=document.createElement('button');
  examine.type='button';
  examine.hidden=true;
  examine.textContent='Preview on the stand';
  for(const item of group.items){
   const tile=document.createElement('button');
   tile.type='button';
   tile.setAttribute('aria-pressed','false');
   if(item.earned){
    const print=WORKSHOP_PRINTS[item.id];
    const art=document.createElement('img');
    art.width=68;art.height=56;art.loading='lazy';art.src=print.art;art.alt='';
    tile.append(art);
    tile.setAttribute('aria-label','Read about '+print.name);
   }else{
    tile.textContent='?';
    tile.setAttribute('aria-label','Clue '+(shelf.childElementCount+1)+' · '+group.name);
   }
   tile.onclick=()=>{
    for(const other of shelf.children)other.setAttribute('aria-pressed',String(other===tile));
    const print=WORKSHOP_PRINTS[item.id];
    info.textContent=item.earned?print.name+' · '+print.story:item.clue;
    examine.hidden=!item.earned;
    examine.onclick=item.earned?()=>preview(item.id):null;
   };
   shelf.append(tile);
  }
  fragment.append(heading,shelf,info,examine);
  if(group.note){
   const note=document.createElement('blockquote');
   note.textContent=group.note;fragment.append(note);
  }
 }
 return fragment;
}
