import {MOSSWALK_BOOTS,MOSSWALK_ICON} from '../game/mosswalk-boots.ts';
import {showEquippedGear} from './bag-equipment-tray.ts';
import type {TownClient} from './town-client.ts';

export function mosswalkBootsCard(town:TownClient){
 const owner=town.snapshot?.playerId;
 const card=document.createElement('li');card.className='bag-slot';card.dataset.mosswalkGear=owner??'';card.dataset.bagEquipSlot='feet';
 const art=document.createElement('div');art.className='bag-slot-art';
 const icon=document.createElement('img');icon.src=MOSSWALK_ICON;icon.alt='';art.append(icon);
 const title=document.createElement('h4');title.textContent=MOSSWALK_BOOTS;
 const detail=document.createElement('p');detail.className='bag-slot-detail';
 const status=document.createElement('p');status.className='bag-equip-notice';status.role='status';
 const toggle=document.createElement('button');toggle.className='bag-equip-action';toggle.type='button';toggle.dataset.bagEquipToggle='';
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
 card.append(art,title,detail,toggle,status);paint();
 return card;
}
