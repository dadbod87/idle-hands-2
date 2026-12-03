import {WATERLINE_PIN_ART,WATERLINE_PIN_NAME,waterlinePin} from '../game/waterline-pin.ts';
import {showEquippedGear} from './bag-equipment-tray.ts';
import type {TownClient} from './town-client.ts';

export function waterlinePinCard(town:TownClient){
 const owner=town.snapshot?.playerId;
 const card=document.createElement('li');
 card.className='bag-slot';
 card.dataset.pumpBag='river-pin';
 card.dataset.waterlinePin='';
 card.dataset.bagEquipSlot='pin';
 const art=document.createElement('div');art.className='bag-slot-art';
 const icon=document.createElement('img');icon.src=WATERLINE_PIN_ART;icon.alt='';art.append(icon);
 const title=document.createElement('h4');title.textContent=WATERLINE_PIN_NAME;
 const detail=document.createElement('p');detail.className='bag-slot-detail';
 const status=document.createElement('p');status.className='bag-equip-notice';status.role='status';
 const toggle=document.createElement('button');toggle.className='bag-equip-action';toggle.type='button';toggle.dataset.bagEquipToggle='';
 let busy=false;
 function paint(){
  const snapshot=town.snapshot,pin=waterlinePin(snapshot?.riverSurvey);
  card.hidden=!pin.owned||snapshot?.playerId!==owner;
  if(card.hidden)return;
  showEquippedGear(card,pin.worn);
  detail.textContent=(pin.worn?'Worn':'Packed')+' · Cosmetic lapel pin.';
  toggle.textContent=town.pinRetryAvailable?'Confirm pin request':(pin.worn?'Pack ':'Wear ')+WATERLINE_PIN_NAME;
  toggle.disabled=busy||town.isSaving||town.retryAvailable&&!town.pinRetryAvailable;
 }
 toggle.onclick=async()=>{
  const snapshot=town.snapshot,pin=waterlinePin(snapshot?.riverSurvey);
  const present=()=>card.isConnected&&town.snapshot?.playerId===owner;
  if(toggle.disabled||!present()||!snapshot||!pin.owned)return;
  busy=true;paint();
  try{
   const result=await town.saveWaterlinePin(town.pinRetryAvailable?null:!pin.worn,snapshot.workshop.revision,present);
   if(present())status.textContent=result.message;
  }catch(error){
   if(present())status.textContent=error instanceof Error?error.message:'The outfit request is pending.';
  }finally{busy=false;paint();}
 };
 card.addEventListener('confirmed-waterline-pin',paint);
 card.append(art,title,detail,toggle,status);paint();
 return card;
}
