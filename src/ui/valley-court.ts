import {CANOPY_BUILD_MS,CANOPY_KITS,CANOPY_KIT_COST,valleyCourtPhase,type ValleyCourtState} from '../game/valley-court.ts';

type CourtHost={
 read:()=>{state:ValleyCourtState|undefined;timber:number;supplies:number};
 now:()=>number;
 lend:(present:()=>boolean)=>Promise<string>;
};

export function showValleyCourt(body:HTMLElement,host:CourtHost){
 const area=document.createElement('section');area.className='valley-court';
 const heading=document.createElement('h3');heading.textContent='Cider court canopy';
 const progress=document.createElement('progress');progress.max=CANOPY_KITS;
 progress.setAttribute('aria-label','Canopy kits funded');
 const detail=document.createElement('p');
 const materials=document.createElement('p');materials.className='valley-kit-materials';
 const contribute=document.createElement('button');
 contribute.type='button';contribute.className='destination';
 const price=CANOPY_KIT_COST;
 contribute.textContent='Contribute '+price.timber+' Timber + '+price.supplies+' supply';
 const status=document.createElement('p');status.role='status';status.hidden=true;status.tabIndex=-1;
 area.append(heading,progress,detail,materials,contribute,status);
 body.append(area);
 let active=false,timer:number|undefined;
 const present=()=>area.isConnected;
 const paint=()=>{
  if(timer!==undefined)window.clearTimeout(timer);
  if(!present())return;
  const {state,timber,supplies}=host.read(),now=host.now();
  const phase=state&&valleyCourtPhase(state,now);
  let text='Checking the shared project…';
  progress.hidden=!state;
  contribute.hidden=materials.hidden=phase!=='collecting';
  const enough=timber>=price.timber&&supplies>=price.supplies;
  contribute.disabled=active||!enough;
  if(state){
   progress.value=state.credits;
   if(phase==='collecting'){
    text=state.credits+' / '+CANOPY_KITS+' kits · '+CANOPY_BUILD_MS/60_000+' minutes to install once funded.';
    const stock='In your bag · '+timber+' Timber, '+supplies+' '+(supplies===1?'supply':'Supplies')+
     (enough?'.':' · Each kit needs 1 of each.');
    if(materials.textContent!==stock)materials.textContent=stock;
   }else if(phase==='installing'){
    const minutes=Math.max(1,Math.ceil((state.readyAt!-now)/60_000));
    text='Installing · '+minutes+' min left.';
    timer=window.setTimeout(paint,Math.min(60_000,Math.max(50,state.readyAt!-now+5)));
   }else text='The canopy is ready. The shade has passed inspection.';
  }
  if(detail.textContent!==text)detail.textContent=text;
 };
 contribute.onclick=async()=>{
  if(active||!present())return;
  const hadFocus=document.activeElement===contribute;
  active=true;paint();
  try{status.textContent=await host.lend(present);}
  catch{status.textContent='The project could not confirm this contribution.';}
  finally{
   active=false;status.hidden=!status.textContent;paint();
   if(hadFocus&&present()&&(document.activeElement===document.body||document.activeElement===contribute))
    (contribute.hidden||contribute.disabled?status:contribute).focus({preventScroll:true});
  }
 };
 paint();
 return paint;
}
