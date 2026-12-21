import {gripLabel} from '../game/bank-run.ts';
import {MOSSWALK_BOOTS,MOSSWALK_ICON} from '../game/mosswalk-boots.ts';
import {showEquippedGear} from './bag-equipment-tray.ts';
import type {TownClient} from './town-client.ts';

function bootCard(owner:string|undefined){
 const card=document.createElement('li');card.className='bag-slot';card.dataset.mosswalkGear=owner??'';card.dataset.bagEquipSlot='feet';
 const art=document.createElement('div');art.className='bag-slot-art';
 const icon=document.createElement('img');icon.src=MOSSWALK_ICON;icon.alt='';art.append(icon);
 const title=document.createElement('h4');title.textContent=MOSSWALK_BOOTS;
 const detail=document.createElement('p');detail.className='bag-slot-detail';
 const status=document.createElement('p');status.className='bag-equip-notice';status.role='status';
 const toggle=document.createElement('button');toggle.className='bag-equip-action';toggle.type='button';toggle.dataset.bagEquipToggle='';
 card.append(art,title,detail,toggle,status);
 return {card,detail,toggle,status};
}

export function soloBootsCard(state:()=>{receipt:string|null;worn:boolean},change:(receipt:string,wear:boolean)=>boolean){
 const {card,detail,toggle,status}=bootCard('solo');
 const initial=state().receipt;
 function paint(){
  const {receipt,worn}=state();
  card.hidden=!receipt||receipt!==initial;
  if(card.hidden)return;
  showEquippedGear(card,worn);
  detail.textContent=(worn?'Equipped':'Packed')+' · Woodland certificate · Moonpool Bank run. '+(worn?gripLabel+' per claw.':'Equip for '+gripLabel+' per claw.');
  toggle.textContent=(worn?'Pack ':'Equip ')+MOSSWALK_BOOTS;
 }
 toggle.onclick=()=>{
  const {receipt,worn}=state();
  if(!card.isConnected||!receipt||receipt!==initial)return;
  if(!change(receipt,!worn)){
   status.textContent='The change could not be saved. Your woodland certificate is safe.';
   return;
  }
  paint();
  status.textContent=worn?'Boots packed.':'Boots equipped. The moss is optional.';
 };
 card.addEventListener('confirmed-boots',paint);
 paint();
 return card;
}

export function mosswalkBootsCard(town:TownClient){
 const owner=town.snapshot?.playerId;
 const {card,detail,toggle,status}=bootCard(owner);
 let busy=false;
 function paint(){
  const snapshot=town.snapshot,boots=snapshot?.mosswalkBoots;
  card.hidden=!boots?.owned||snapshot?.playerId!==owner;
  if(card.hidden||!boots)return;
  showEquippedGear(card,boots.worn);
  detail.textContent=(boots.worn?'Equipped':'Packed')+' · Trail reward. Cosmetic footwear.';
  toggle.textContent=town.bootsRetryAvailable?'Retry footwear request':(boots.worn?'Pack ':'Equip ')+MOSSWALK_BOOTS;
  toggle.disabled=busy||town.isSaving||town.retryAvailable&&!town.bootsRetryAvailable;
 }
 toggle.onclick=async()=>{
  const snapshot=town.snapshot,boots=snapshot?.mosswalkBoots;
  const present=()=>card.isConnected&&town.snapshot?.playerId===owner;
  if(toggle.disabled||!present()||!snapshot||!boots?.owned)return;
  busy=true;paint();
  try{
   const result=await town.saveMosswalkBoots(town.bootsRetryAvailable?null:!boots.worn,snapshot.workshop.revision,present);
   if(present())status.textContent=result.message;
  }catch(error){if(present())status.textContent=error instanceof Error?error.message:'The footwear request is pending.';}
  finally{busy=false;paint();}
 };
 card.addEventListener('confirmed-boots',paint);
 paint();
 return card;
}
