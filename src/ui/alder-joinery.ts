import {ALDER_RACK,BIRD_BOX,BIRD_BOX_SUPPLIES,alderDryAt,alderOffcuts,birdBoxReadyAt,emptyAlder,readyAlderTitle,type AlderAction} from '../game/alder-joinery.ts';
import {mossbankFromAwards} from '../game/mossbank.ts';
import type {TownClient} from './town-client.ts';

const offcutArt='/art/mossbank/alder-offcut.svg';
const duration=(ms:number)=>{
 const minutes=Math.max(1,Math.ceil(ms/60_000));
 return minutes>=60?Math.floor(minutes/60)+'h '+minutes%60+'m':minutes+'m';
};
type Host={
 open:(title:string)=>void;
 body:HTMLElement;
 atRack:()=>boolean;
 wren:()=>void;
 supplies:()=>void;
 pending:()=>void;
};

function button(text:string,activate:()=>void){
 const control=document.createElement('button');
 control.type='button';control.textContent=text;control.className='destination';control.onclick=activate;
 return control;
}
function p(text:string){
 const note=document.createElement('p');note.textContent=text;return note;
}

export function makeAlderCard(town:TownClient,walk:()=>void,display?:()=>void){
 const state=town.snapshot?.alderJoinery;
 if(!state)return null;
 const built=state.collected!==null;
 const count=alderOffcuts(state);
 const panel=document.createElement('section');
 panel.className='alder-card';
 const icon=document.createElement('img');
 icon.src=built?BIRD_BOX.art:offcutArt;icon.width=54;icon.height=54;icon.alt='';
 const heading=document.createElement('h3');
 heading.textContent=readyAlderTitle(state,town.serverNow())??(built?BIRD_BOX.name:state.started!==null?'Alder bird box order':'Alder offcuts ×'+count);
 const now=town.serverNow();
 const ready=birdBoxReadyAt(state),dry=alderDryAt(state);
 const message=built?BIRD_BOX.story:ready!==null?(ready<=now?'Ready to collect.':'Ready in '+duration(ready-now)+'.'):
  count===2?'Bring one Supply to Wren’s rack.':dry!==null&&dry>now?'Next offcut in '+duration(dry-now)+'.':'Another offcut is dry.';
 panel.append(icon,heading,p(message));
 if(!built)panel.append(button('Walk to the alder drying rack',walk));
 if(built&&display)panel.append(button('Arrange your bird box',display));
 return panel;
}

export function showAlderJoinery(host:Host,town:TownClient){
 const owner=town.snapshot?.playerId;
 if(!owner||!host.atRack())return;
 host.open(ALDER_RACK.name);
 const panel=document.createElement('section');panel.className='alder-rack-panel';
 host.body.append(panel);
 const status=p('');
 status.setAttribute('role','status');status.tabIndex=-1;
 const present=()=>panel.isConnected&&town.snapshot?.playerId===owner&&host.atRack();
 let busy=false,timer:number|undefined;
 function render(focus=false){
  window.clearTimeout(timer);
  const snapshot=town.snapshot;
  if(!present()||!snapshot)return;
  const state=snapshot.alderJoinery??emptyAlder;
  const now=town.serverNow(),dry=alderDryAt(state),ready=birdBoxReadyAt(state);
  const count=alderOffcuts(state);
  const header=document.createElement('div');header.className='alder-card';
  const art=document.createElement('img');art.src=BIRD_BOX.art;art.alt='';art.width=62;art.height=64;
  const title=document.createElement('h3');title.textContent=BIRD_BOX.name;
  header.append(art,title,p(BIRD_BOX.story));
  panel.replaceChildren(header);

  if(!mossbankFromAwards(snapshot.quest.awarded)?.finished){
   panel.append(p('Finish Wren’s sawmill survey before taking alder.'),button('Walk to Wren',host.wren),status);
   return;
  }
  if(state.collected!==null){
   panel.append(p('Your bird box is packed in Bag.'),status);
  }else{
   let control:HTMLButtonElement;
   if(ready!==null){
    const due=ready<=now;
    panel.append(p(due?'Wren has finished your box.':'Wren is building your box. Ready in '+duration(ready-now)+'.'));
    control=button('Collect the alder bird box',()=>void confirm('collect-bird-box'));
    control.disabled=!due;
   }else if(count===2){
    panel.append(p('Order for 2 alder offcuts and '+BIRD_BOX_SUPPLIES+' Supply. Wren will need 45 minutes.'));
    control=button('Order the alder bird box',()=>void confirm('start-bird-box'));
    control.disabled=snapshot.workshop.inventory.supplies<BIRD_BOX_SUPPLIES;
    if(control.disabled)panel.append(button('Walk to the Supplies depot',host.supplies));
   }else{
    panel.append(p(count+'/2 alder offcuts packed.'));
    if(dry!==null&&dry>now)panel.append(p('Next offcut in '+duration(dry-now)+'.'));
    else if(count===0)panel.append(p('The second offcut needs one day to dry.'));
    control=button('Pack one alder offcut',()=>void confirm('take-offcut'));
    control.disabled=dry!==null&&dry>now;
   }
   control.disabled ||= busy||town.isSaving||town.retryAvailable;
   panel.append(control);
   if(town.retryAvailable)panel.append(button('Confirm previous request',host.pending));
   panel.append(status);
   const due=ready??dry;
   if(due!==null&&due>now)timer=window.setTimeout(()=>render(),Math.min(60_000,Math.max(50,due-now+5)));
  }
  if(focus){status.focus({preventScroll:true});status.scrollIntoView({block:'nearest'});}
 }
 async function confirm(action:AlderAction){
  if(!present()||busy||town.isSaving||town.retryAvailable)return;
  busy=true;
  status.textContent='Checking the drying rack…';
  render();
  try{
   await town.command({kind:'mossbank-alder',action,expectedPlayerId:owner},present);
   if(present())status.textContent=town.lastMessage;
  }catch(error){
   if(present())status.textContent=(error as Error).message;
  }finally{
   busy=false;
   if(present())render(true);
  }
 }
 render();
}

export function showBirdBoxPlacement(host:{
 open:(title:string)=>void;body:HTMLElement;atDisplay:()=>boolean;pending:()=>void;
},town:TownClient){
 const snapshot=town.snapshot,plotId=snapshot?.plot?.id,owner=snapshot?.playerId;
 if(!host.atDisplay()||!owner||!plotId||snapshot.alderJoinery?.collected==null)return;
 host.open(BIRD_BOX.name);
 const panel=document.createElement('section');panel.className='alder-rack-panel';
 host.body.append(panel);
 const status=p('');
 status.setAttribute('role','status');status.tabIndex=-1;
 const present=()=>panel.isConnected&&town.snapshot?.playerId===owner&&town.snapshot.plot?.id===plotId&&host.atDisplay();
 let busy=false;
 function render(focus=false){
  if(!present())return;
  const mounted=town.snapshot?.plot?.birdBox===true;
  const art=document.createElement('img');
  art.src=BIRD_BOX.art;art.width=78;art.height=84;art.alt='A handmade alder box on a short post';
  const change=button(mounted?'Take down the bird box':'Mount outside your home',()=>void place(!mounted));
  change.disabled=busy||town.isSaving||town.retryAvailable;
  panel.replaceChildren(art,p(mounted?'Neighbors can see the bird box beside your door.':'The bird box is in Bag. Mount it beside your front door to show it to your neighbors.'),change,status);
  if(town.retryAvailable)panel.append(button('Confirm previous request',host.pending));
  if(focus){status.focus({preventScroll:true});status.scrollIntoView({block:'nearest'});}
 }
 async function place(mount:boolean){
  if(!present()||busy||town.isSaving||town.retryAvailable)return;
  busy=true;
  status.textContent='Saving your bird box arrangement…';
  render();
  try{
   await town.command({kind:'mount-alder-bird-box',expectedPlayerId:owner,plotId,mount},present);
   if(present())status.textContent=town.lastMessage;
  }catch(error){
   if(present())status.textContent=(error as Error).message;
  }finally{
   busy=false;
   if(present())render(true);
  }
 }
 render();
}
