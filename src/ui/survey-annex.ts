import {ANNEX_STOPS,DRAINAGE_PERMIT,emptyAnnex,type AnnexAction} from '../game/survey-annex.ts';
import type {TownClient} from './town-client.ts';

export const annexActionLabel:Record<AnnexAction,string>={
 intake:'Set the intake wheel',drain:'Open the drain wheel',permit:'Take the drainage permit',
};

type Host={
 open:(title:string)=>void;
 body:HTMLElement;
 atStation:(action:AnnexAction)=>boolean;
 walk:(action:AnnexAction)=>void;
 pending:()=>void;
};

function button(label:string,activate:()=>void){
 const control=document.createElement('button');
 control.type='button';control.className='destination';control.textContent=label;control.onclick=activate;
 return control;
}
function paragraph(text:string){
 const note=document.createElement('p');note.textContent=text;return note;
}
function permitCard(){
 const card=document.createElement('div');
 card.className='annex-permit-card';
 const art=document.createElement('img');art.src=DRAINAGE_PERMIT.art;art.alt=DRAINAGE_PERMIT.alt;art.width=70;art.height=52;
 const name=document.createElement('strong');name.textContent=DRAINAGE_PERMIT.name;
 card.append(art,name,paragraph(DRAINAGE_PERMIT.story));
 return card;
}
export function surveyAnnexJournal(town:TownClient,route:()=>void){
 const snapshot=town.snapshot;
 if(!snapshot?.archiveChartOwned)return null;
 const state=snapshot.surveyAnnex??emptyAnnex;
 const panel=document.createElement('section');panel.className='journal-ready-return survey-annex';
 const title=document.createElement('h3');title.textContent='Survey Annex';
 panel.append(title);
 if(state.permit)panel.append(permitCard());
 else panel.append(
  paragraph(Number(state.intake)+Number(state.drain)+'/2 wheels set · Branch off the Stores in Lower Pumpworks.'),
  button('Find the Survey Annex',route),
 );
 return panel;
}

export function showSurveyAnnex(host:Host,town:TownClient,action:AnnexAction){
 const player=town.snapshot?.playerId;
 if(!player||!host.atStation(action))return;
 host.open(ANNEX_STOPS[action].name);
 const panel=document.createElement('section');
 panel.className='survey-annex';
 host.body.append(panel);
 const status=paragraph('');
 status.role='status';status.tabIndex=-1;
 const present=()=>panel.isConnected&&town.snapshot?.playerId===player&&host.atStation(action);
 let busy=false;
 function render(focus=false){
  const snapshot=town.snapshot;
  if(!snapshot||!present())return;
  const state=snapshot.surveyAnnex??emptyAnnex;
  const count=Number(state.intake)+Number(state.drain);
  const chart=!!snapshot.archiveChartOwned;
  panel.replaceChildren(
   paragraph('Survey Annex · '+count+'/2 wheels set'),
   ...(state.permit?[permitCard()]:[paragraph(ANNEX_STOPS[action].text)]),
  );
  if(!chart)panel.append(paragraph('Find the Archive Waterline Chart to identify the safe setting.'));
  else if(!state[action]){
   const ready=action!=='permit'||count===2;
   const use=button(annexActionLabel[action],()=>void confirm());
   use.disabled=busy||town.retryAvailable||town.isSaving||!ready;
   panel.append(use);
  }
  const next=!state.intake?'intake':!state.drain?'drain':!state.permit?'permit':null;
  if(chart&&next&&next!==action&&!busy)panel.append(button('Walk to the '+ANNEX_STOPS[next].name.toLowerCase(),()=>host.walk(next)));
  if(town.retryAvailable)panel.append(button('Confirm previous request',host.pending));
  panel.append(status);
  if(focus){status.focus({preventScroll:true});status.scrollIntoView({block:'nearest'});}
 }
 async function confirm(){
  if(!present()||busy||town.isSaving||town.retryAvailable)return;
  busy=true;
  status.textContent='Checking the annex…';
  render();
  try{
   await town.command({kind:'survey-annex',expectedPlayerId:player,action},present);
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
