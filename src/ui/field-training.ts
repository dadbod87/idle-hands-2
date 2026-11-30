import {TRAINING_TIER_CAP,allocatedPoints,attackRecoveryReduction,trainingAttribute,trainingHealth,trainingMana,trainingPoints,untrained,type TrainingAction} from '../game/adventurer-attributes.ts';
import type {PumpworksState} from '../game/pumpworks.ts';

type TrainingHost={
  body:HTMLElement;
  read:()=>PumpworksState|undefined;
  load:()=>Promise<unknown>;
  pipCompleted:()=>boolean;
  gaugeClaimed:()=>boolean;
  atBench:()=>boolean;
  walkLabel:string;
  walk:()=>void;
  change:(action:TrainingAction,revision:number)=>Promise<{ok:boolean;message:string}>;
};

export function mountFieldTraining(host:TrainingHost){
  const marker=document.createComment('Training');
  host.body.append(marker);
  const section=document.createElement('section');
  section.className='journal-ready-return';
  section.dataset.fieldTraining='';
  const title=document.createElement('h3');
  title.textContent='Training';
  title.tabIndex=-1;
  const points=document.createElement('p');
  const stats=document.createElement('p');
  const nextPoint=document.createElement('p');
  const status=document.createElement('p');
  status.setAttribute('role','status');
  const button=(label:string,activate:()=>void)=>{
    const control=document.createElement('button');
    control.type='button';
    control.className='destination';
    control.textContent=label;
    control.onclick=activate;
    return control;
  };
  let pending=false;
  const controls=([
    ['Train Strength','train-strength'],
    ['Train Dexterity','train-dexterity'],
    ['Train Intelligence','train-intelligence'],
    ['Return Strength point','untrain-strength'],
    ['Return Dexterity point','untrain-dexterity'],
    ['Return Intelligence point','untrain-intelligence'],
  ] as const).map(([label,action])=>({action,control:button(label,()=>void change(action))}));
  const walk=button(host.walkLabel,host.walk);
  section.append(title,points,stats,nextPoint,walk,...controls.map(({control})=>control),status);

  function paint(){
    const state=host.read();
    if(!state)return;
    const allocation=state.training??untrained;
    const pipCompleted=host.pipCompleted();
    const gaugeClaimed=host.gaugeClaimed();
    const earned=trainingPoints(state.reported,pipCompleted,gaugeClaimed);
    const free=Math.max(0,earned-allocatedPoints(allocation));
    if(!earned&&!state.training){section.remove();return;}
    if(!section.isConnected)marker.before(section);
    points.textContent=free===1?'1 training point available':free+' training points available';
    stats.textContent='STR '+allocation.strength+' · '+trainingHealth(allocation)+' max Health. DEX '+allocation.dexterity+' · '+attackRecoveryReduction(allocation)+'% shorter attack recovery. INT '+(allocation.intelligence??0)+' · '+trainingMana(allocation)+' max Mana for staff Ward in Lower Pumpworks.';
    const next=!state.reported?'File the Pumpworks survey to earn a point.':
      !pipCompleted?'Finish Pip’s deliveries to earn a point.':
      !gaugeClaimed?'Recover the Collector’s Overdue Gauge in Lower Pumpworks to earn a point.':'';
    nextPoint.hidden=!next;
    nextPoint.textContent=next;
    const atBench=host.atBench();
    walk.hidden=atBench;
    for(const {action,control} of controls){
      const removing=action.startsWith('untrain-');
      const attribute=trainingAttribute(action);
      control.hidden=!atBench||removing&&!allocation[attribute];
      const maxed=!removing&&(allocation[attribute]??0)>=TRAINING_TIER_CAP;
      control.disabled=pending||!removing&&(free<=0||maxed);
      control.title=maxed?'This attribute is at tier '+TRAINING_TIER_CAP+'.':'';
    }
    status.hidden=!status.textContent;
  }

  async function change(action:TrainingAction){
    const state=host.read();
    if(pending||!state||!host.atBench())return;
    const focused=(document.activeElement as HTMLElement|null);
    pending=true;
    status.textContent='Saving training…';
    paint();
    try{
      const reply=await host.change(action,state.revision);
      status.textContent=reply.message;
    }catch{
      status.textContent='Training could not be confirmed. Reopen the Journal and try again.';
    }finally{
      pending=false;
      if(section.isConnected){
        paint();
        if(focused&&section.contains(focused)&&
          (document.activeElement===focused||document.activeElement===document.body)&&
          (focused.hidden||focused.matches(':disabled'))){
          (controls.find(({control})=>!control.hidden&&!control.disabled)?.control??title).focus();
        }
      }
    }
  }

  const refresh=()=>{if(marker.isConnected)paint();};
  const known=host.read();
  if(known)refresh();
  if(!known||known.training||known.reported||host.pipCompleted()||host.gaugeClaimed())void host.load().then(refresh).catch(()=>{});
  return refresh;
}
