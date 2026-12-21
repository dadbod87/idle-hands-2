import {showMarketExhibition} from './market-exhibition.ts';
import {MARKET_FAIR_MAKERS,marketFairOpen} from '../game/market-fair.ts';
import {MAKERS_RIBBON,MARKET_PROOFS_REQUIRED,MARKET_SHELTER,marketProofs,ownsMakersRibbon,type MarketProof} from '../game/market-shelter.ts';
import type {TownClient} from './town-client.ts';

type Host={
 open:(title:string)=>void;
 body:HTMLElement;
 atMarket:()=>boolean;
 quay:()=>void;
 walk:(proof:MarketProof)=>void;
 journal:()=>void;
 pending:()=>void;
 returnToBench?:()=>void;
};

export function showMarketShelter(host:Host,town:TownClient){
 const owner=town.snapshot?.playerId;
 if(!owner||!host.atMarket())return;
 host.open(MARKET_SHELTER.name);
 const panel=document.createElement('section');
 panel.className='market-makers';
 host.body.append(panel);
 const status=document.createElement('p');
 status.role='status';
 let busy=false;
 const present=()=>panel.isConnected&&town.snapshot?.playerId===owner&&host.atMarket();
 const button=(label:string,act:()=>void)=>{
  const control=document.createElement('button');
  control.type='button';control.className='destination';control.textContent=label;control.onclick=act;
  return control;
 };
 const fairNotice=document.createElement('p');
 fairNotice.className='market-fair-notice';
 let fairTimer:number|undefined;
 function updateFair(){
  window.clearTimeout(fairTimer);
  if(!present())return;
  const fair=town.snapshot?.marketFair;
  fairNotice.hidden=!fair;
  if(!fair)return;
  const now=town.serverNow();
  const minutes=fair.readyAt===null?null:Math.ceil((fair.readyAt-now)/60_000);
  const message=marketFairOpen(fair,now)?'Makers’ Fair is open. The decorations are up!':
   minutes!==null?'Makers’ Fair opens in '+(minutes===1?'less than a minute':minutes+' minutes')+'.':
   'Makers’ Fair · '+fair.makers+'/'+MARKET_FAIR_MAKERS+' makers. Every new ribbon brings the fair closer.';
  if(fairNotice.textContent!==message)fairNotice.textContent=message;
  exhibits.hidden=!town.snapshot?.marketExhibition;
  if(!exhibits.hidden)return;
  fairTimer=window.setTimeout(updateFair,1000);
 }
 const exhibits=document.createElement('button');
 exhibits.type='button';exhibits.className='destination';exhibits.textContent='Browse the fair exhibits';exhibits.hidden=true;
 exhibits.onclick=()=>showMarketExhibition({open:host.open,body:host.body,atMarket:host.atMarket,
  quay:host.quay,back:()=>showMarketShelter(host,town)},town);
 const walkLabels:Record<MarketProof,string>={make:'Walk to the work bench',grow:'Walk to the allotment',study:'Walk to the next tree'};
 function render(focus=false){
  const snapshot=town.snapshot;
  if(!snapshot||!present())return;
  const earned=ownsMakersRibbon(snapshot.quest.awarded);
  const summary=document.createElement('h3');
  summary.textContent=earned?MAKERS_RIBBON.name:'Makers’ board';
  summary.tabIndex=-1;
  const art=document.createElement('img');
  art.src=MAKERS_RIBBON.art;art.alt='';art.width=76;art.height=56;
  const intro=document.createElement('p');
  intro.textContent=earned?MAKERS_RIBBON.story:'Finish any two kinds of work to earn the '+MAKERS_RIBBON.name+'.';
  const header=document.createElement('div');header.className='market-makers-preview';
  header.append(art,summary,intro);
  panel.replaceChildren(header,fairNotice,exhibits);
  updateFair();
  if(earned){
   panel.append(button('Open the Journal',host.journal),status);
   if(host.returnToBench)panel.append(button('Return to your work bench',host.returnToBench));
   if(focus)summary.focus({preventScroll:true});
   return;
  }
  const proofs=marketProofs(snapshot.workshop);
  const list=document.createElement('ul');list.className='market-proofs';
  for(const proof of proofs){
   const row=document.createElement('li');
   const label=document.createElement('strong');label.textContent=proof.title;
   const state=document.createElement('span');state.textContent=proof.done?'Complete':'Available';
   row.append(label,state);
   if(!proof.done)row.append(button(walkLabels[proof.id],()=>host.walk(proof.id)));
   list.append(row);
  }
  const claim=button('Claim the Done Something ribbon',()=>{void take();});
  claim.disabled=busy||town.isSaving||town.retryAvailable||proofs.filter(proof=>proof.done).length<MARKET_PROOFS_REQUIRED;
  panel.append(list,claim,status);
  if(host.returnToBench)panel.append(button('Return to your work bench',host.returnToBench));
  if(town.retryAvailable)panel.append(button('Confirm previous request',host.pending));
 }
 async function take(){
  if(!present()||busy||town.isSaving||town.retryAvailable)return;
  busy=true;
  status.textContent='Recording your ribbon…';
  render();
  try{
   const snapshot=await town.command({kind:'claim-makers-ribbon',expectedPlayerId:owner},present);
   if(!present())return;
   status.textContent=town.lastMessage;
   busy=false;
   render(ownsMakersRibbon(snapshot.quest.awarded));
  }catch(error){
   if(present()){
    status.textContent=(error as Error).message;
    busy=false;
    render();
   }
  }
 }
 render();
}
