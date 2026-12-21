import {chooseCompany,shepherd} from '../game/bell-companion.ts';
import {secondCup,type CupHost} from './second-cup.ts';
import {cupState} from '../game/second-cup.ts';
import {ramMark} from '../game/hydraulic-ram.ts';
import {balanced,craftOptions,lead,restoreSpring,spokes,SPRING,springKey,springState,type Peg,type Style} from '../game/willow-spring.ts';
import {pantry} from '../game/hollow-preserves.ts';
import {knowsGlaze,learnGlaze,type Pour} from '../game/willow-spring.ts';
import {readParcel} from '../game/unclaimed-parcel.ts';
import './willow-spring.css';

type Host=CupHost&{
 fieldSide:()=>'fighting'|'east'|'west'|'crossing'|'away';
 body:HTMLElement;storage:Pick<Storage,'getItem'|'setItem'>;
 open:(title:string)=>void;close:()=>void;here:()=>boolean;
 walk:(room:'square'|'pumpworks'|'trail'|'moonpool'|'workshop',id:string|null)=>void;
 post:()=>void;recover:()=>void;loom:()=>void;wax:()=>void;
 sound:(cue:'gear-mesh'|'gear-click'|'river-dip'|'jar-lid')=>void;
 changed:(text:string)=>void;
};
function button(title:string,run:()=>void){
 const b=document.createElement('button');
 b.type='button';b.className='destination';b.textContent=title;
 b.onclick=()=>{if(b.isConnected)run();};
 return b;
}
const lines={
 pip:['A letter with no street','Pip has a parcel for a tree and a letter addressed to “The sound of running water.” Only one of them has a postcode.'],
 post:['Two tiny signatures','The wren knows the road to Willow spring. Follow the parcel, then take her signed slip back to Pip.'],
 kit:['The silent pump','Pip turns the slip over. “Miri, Willow spring. Please ring twice when the water returns.” A Hopper has moved into the pumps. Borrow a kit on the dry bank.'],
 hopper:['The rent is in arrears','The Hopper lives across the bridge. Step off its line when it crouches. Hit it as it comes to a stop. Bring the survey to the far desk.'],
 recover:['A stop for lost property','The letter is safe. Get up and collect your satchel before going back. The lower walk skirts the Hopper.'],
 seal:['A quiet bank','The Hopper has moved out. Take the field seal at the far desk to restart the pumps.'],
 wheel:['The last dry yard','The pump is turning. Outside, four loose paddles lie beside an empty trough. Miri left a carpenter’s note under the smallest cup.'],
 roof:['An address for Miri','Water at last. A note floats out of the pipe. “Would come back. Need shade by day or a light to work by night. Also, who posted this in a pipe?”'],
 return:['The first delivery','Miri opens the letter. It’s a water bill, eighteen years overdue. She dips it in the spring. “Paid in full.” The post has an address again.'],
 unknown:['A damp envelope','Some records can’t be read. They’ve been left untouched.'],
} as const;

export function storyBookmark(h:Host){
 const entry=button('Story · The dry address',()=>openSpring(h));
 entry.setAttribute('aria-label',entry.textContent!);entry.className='spring-bookmark';
 entry.dataset.storyBookmark='';
 const tools=h.body.querySelector('.personal-tool-switch');
 if(!tools)return;
 // A packed snack ready to collect needs the first row. Keep it first
 // when readers use large type, with the story immediately below it.
 const ready=h.body.querySelector(':scope > [data-orchard-parcel].journal-ready-return');
 if(ready){
  ready.after(entry);return;
 }
 const bar=document.createElement('div');
 bar.className='spring-tools';
 tools.replaceWith(bar);
 bar.append(tools,entry);
}
export function openSpring(h:Host){
 const {body,storage:s}=h;
 const chapter=lead(s),[title,text]=lines[chapter];
 h.open(h.here()?'Willow spring':'The dry address');
 const card=document.createElement('section');
 card.className='spring-letter';card.dataset.spring=chapter;
 const heading=document.createElement('h3');heading.textContent=title;
 const note=document.createElement('p');note.textContent=text;
 card.append(heading,note);body.append(card);
 const add=(label:string,fn:()=>void)=>card.append(button(label,fn));
 const go=(label:string,room:Parameters<Host['walk']>[0],id:string)=>add(label,()=>h.walk(room,id));
 if(chapter==='pip')add('Walk to Pip for the parcel',h.post);
 if(chapter==='post'){
  const marks=readParcel(s)!;
  if(marks.has('delivered'))add('Show Pip the signatures',h.post);
  else if(!marks.has('trailhead'))go('Follow the cart to the stump','trail','trailhead');
  else if(!marks.has('lookout'))go('Look for the wren at the bird sign','trail','lookout');
  else go('Deliver to the retired post','trail','old-sign');
 }
 if(chapter==='recover')add('Find my satchel',h.recover);
 if(chapter==='kit')go('Walk to the survey locker','pumpworks','pumpworks-locker');
 if(chapter==='hopper'){
  const where=h.fieldSide();
  if(where==='fighting'){
   heading.textContent='The Hopper has noticed you';
   note.textContent='The fight is paused. Step across its rush, then close in while the fins fall. A short step toward an open side lets you strike early. Brace if you’re cornered.';
   add('Resume the fight',h.close);
   return;
  }
  if(where==='east'||where==='crossing'){
   heading.textContent='The far bank';
   note.textContent=where==='crossing'?'Keep going right across the boards. The Hopper patrols just above the far end.':
    'You’re across. The Hopper patrols above the lost property shelf. Step off its line when it crouches, then get close to counter. The lower walk is safe.';
  }else go('Walk to the practice bell','pumpworks','pumpworks-bell');
 }
 if(chapter==='seal')go('Walk to the inspection desk','pumpworks','pumpworks-report');
 if(chapter==='roof'||chapter==='wheel'||chapter==='return'){
  const cup=chapter==='return'?cupState(s):null;
  if(cup?.call){
   heading.textContent='Two cups at Willow spring';
   const status=shepherd(s);
   note.textContent='Miri’s serving tea. Ivo’s tuning bells. The water bill is still floating downriver.';
   if(status==='walk'||status==='pasture'){
    note.textContent+=status==='walk'?' Hydraulic follows your footsteps around town.':' Hydraulic is grazing at Willow spring.';
    add(status==='walk'?'Let Hydraulic graze':'Invite Hydraulic on town walks',()=>{
     // Trust is earned under the spring lock. This is a reversible preference
     // on its own key. Read it back before leaving the tap handler, even if
     // the player reloads immediately or another tab holds the repair lock.
     if(document.hidden||!chooseCompany(s,status)){
      note.textContent='Could not save. Reopen the story to check his whereabouts.';return;
     }
     h.changed(status==='walk'?'Hydraulic returns to pasture.':'Hydraulic will join your next walk.');
     openSpring(h);
    });
   }else if(status==='ready'){
    note.textContent+=' Hydraulic pricked up both ears at your door chime. Play it at the picnic pavilion to win his trust.';
    go('Call Hydraulic at the picnic pavilion','square','picnic-pavilion');
   }else if(!cup.bells)note.textContent+=' Two brass burrs are caught in Hydraulic’s fleece. Help him at the spring and he might join you on your travels.';
   else if(!cup.tune)note.textContent+=' Make a door chime with Ivo. Hydraulic loves music.';
  }
  if(cup)add(cup.call?'The second cup · Ivo’s chimes':'Next story · The second cup',()=>secondCup(h));
  if(!h.here())go(chapter==='return'?'Visit Miri at the spring':'Walk to Willow spring','square',SPRING.id);
  else if(chapter==='return'){
   const thanks=document.createElement('p');
   thanks.textContent=springState(s)==='sail'?'“Your sail keeps my tea cool. Unfortunately it also keeps my soup cool.”':'“I can work all night by your lantern. I won’t, obviously.”';
   card.append(thanks);
   const fleece=ramMark(s);
   if(fleece){
    const wool=document.createElement('p');
    wool.textContent=fleece==='free'?'“We named him Hydraulic. He’s a very good ram, but a terrible plumber.” His two brass burrs now ring over the stall.':
     'Two brass burrs in one furious fleece. Grab when they glow or sidestep and catch him resting. Move sideways to pull one free. Three bumps end the bout. Walk away any time.';
    card.append(wool);
    add(fleece==='free'?'Play with Hydraulic again':'Untangle the Hydraulic Ram',h.ram);
   }
   service(h,card);
   go('Visit the dry-side forge','pumpworks','pumpworks-forge');
  }else repair(h,card,chapter);
 }
 add('Keep exploring',h.close);
}
function repair(h:Host,card:HTMLElement,step:'wheel'|'roof'){
 const status=document.createElement('p');status.role='status';
 const pegs:Peg[]=[];
 let busy=false;
 async function finish(action:'flow'|Style){
  if(busy||!card.isConnected||!h.here())return;
  busy=true;
  let ok=false;
  try{
   ok=await navigator.locks.request(springKey,()=>card.isConnected&&!document.hidden&&h.here()&&restoreSpring(h.storage,action,pegs));
  }catch{/* Retain the original records. */}
  busy=false;
  if(!card.isConnected)return;
  if(!ok){status.textContent='Check the spring again. Nothing was spent.';return;}
  h.sound(action==='flow'?'river-dip':'jar-lid');
  h.close();h.changed(action==='flow'?'Water! Inspect the spring to bring Miri home.':'Miri is back. Inspect the spring to deliver the letter.');
 }
 if(step==='wheel'){
  const instruction=document.createElement('p');
  instruction.textContent='Seat each paddle opposite the last to balance the wheel. Start anywhere.';
  const wheel=document.createElement('div');wheel.className='spring-wheel';
  const fit=button('Open the sluice',()=>void finish('flow'));fit.hidden=true;
  const buttons=spokes.map(side=>button('Fit '+side,()=>{
   if(busy||pegs.includes(side))return;
   if(pegs.length%2&&spokes[spokes.indexOf(pegs.at(-1)!)^1]!==side){
    status.textContent='That tips the axle. Try the opposite side.';return;
   }
   pegs.push(side);
   const b=buttons[spokes.indexOf(side)]!;
   b.disabled=true;b.textContent='✓ '+side;
   fit.hidden=!balanced(pegs);h.sound(fit.hidden?'gear-click':'gear-mesh');
   status.textContent=fit.hidden?pegs.length+' of 4 paddles seated.':'Balanced. Let the water through.';
  }));
  wheel.append(...buttons);card.append(instruction,wheel,status,fit);
 }else{
  const options=craftOptions(h.storage);
  status.textContent='Choose one permanent finish. Your equipment and supplies stay yours.';
  card.append(status,
   options.sail?button('Stretch a woven sun sail',()=>void finish('sail')):button('Learn Flying shuttle at Nell’s loom',h.loom),
   options.lantern?button('Hang a beeswax lantern',()=>void finish('lantern')):button('Look for wax in Briar Hollow',h.wax));
 }
}

function service(h:Host,card:HTMLElement){
 const shop=document.createElement('section');card.append(shop);
 const copy=document.createElement('p');
 shop.append(copy);
 if(knowsGlaze(h.storage)){
  copy.textContent='Spring glaze learned · Throw your jam oatcake at a Hollow basket during a charge. A miss sticks the Bailiff for an extra 0.45 seconds. You can still eat it instead.';
  shop.append(button('Take the glaze to Briar Hollow',()=>h.walk('trail','inkwood-briar-path')));
  return;
 }
 if(!pantry(h.storage).rank){
  copy.textContent='“Bring a preserve recipe and I’ll teach you spring glaze. Pick fruit in the Hollow and cook it at home.”';
  shop.append(button('Walk to the Hollow for fruit',()=>h.walk('trail','inkwood-briar-path')));
  return;
 }
 copy.textContent='Miri’s spring glaze · Give a thrown jam oatcake an extra 0.45 seconds of stick. “Two spoons of preserves, one of spring water. Any more and it’s soup.”';
 const bowl=document.createElement('div');bowl.className='glaze-bowl';
 const status=document.createElement('p');status.role='status';
 const pours:Pour[]=[];
 let busy=false;
 const jam=button('Spoon preserves',()=>pour('jam')),water=button('Pour spring water',()=>pour('water'));
 const reset=button('Start the mixture over',()=>{
  if(busy)return;
  pours.length=0;bowl.replaceChildren();jam.disabled=water.disabled=false;
  status.textContent='';finish.hidden=true;reset.hidden=true;
 });
 function pour(kind:Pour){
  if(busy||pours.length>=3)return;
  pours.push(kind);
  const scoop=document.createElement('span');scoop.dataset.pour=kind;
  scoop.textContent=kind==='jam'?'Jam':'Water';bowl.append(scoop);
  h.sound(kind==='water'?'river-dip':'gear-click');
  reset.hidden=false;
  status.textContent=pours.length+' of 3 spoons.';
  if(pours.length===3){
   jam.disabled=water.disabled=true;
   if(pours.filter(p=>p==='water').length===1){finish.hidden=false;finish.focus();}
   else status.textContent='“That’s either soup or a doorstop.” Try two jam and one water.';
  }
 }
 const finish=button('Set the glaze',async()=>{
  if(busy||!h.here())return;
  busy=true;
  let ok=false;
  try{ok=await navigator.locks.request(springKey,()=>card.isConnected&&h.here()&&!document.hidden&&learnGlaze(h.storage,pours));}
  catch{/* Do not announce an uncommitted recipe. */}
  busy=false;
  if(!card.isConnected)return;
  if(!ok){status.textContent='Check the spring again. No supplies were spent.';return;}
  h.sound('jar-lid');shop.remove();service(h,card);
 });
 finish.hidden=reset.hidden=true;
 shop.append(bowl,status,jam,water,finish,reset);
}
