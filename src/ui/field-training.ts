import {previewTraining} from '../game/training-preview.ts';
import {TRAINING_TIER_CAP,allocatedPoints,attackRecoveryReduction,trainingHealth,trainingMana,trainingPoints,untrained,type TrainingAction} from '../game/adventurer-attributes.ts';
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
  const stats=document.createElement('ul');
  stats.className='training-attributes';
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
  const rows=([
    ['strength','Strength'],
    ['dexterity','Dexterity'],
    ['intelligence','Intelligence'],
  ] as const).map(([attribute,label])=>{
    const row=document.createElement('li');
    row.dataset.attribute=attribute;
    const heading=document.createElement('h4');
    heading.textContent=label;
    const tier=document.createElement('small');
    const effect=document.createElement('p');
    const action=button('Train',()=>void change(`train-${attribute}`));
    const refund=button('Return point',()=>void change(`untrain-${attribute}`));
    action.setAttribute('aria-label','Train '+label);
    refund.setAttribute('aria-label','Return '+label+' point');
    const gain=document.createElement('p'),cost=document.createElement('p');
    gain.id='gain-'+attribute;cost.id='refund-'+attribute;
    action.setAttribute('aria-describedby',gain.id);refund.setAttribute('aria-describedby',cost.id);
    const actions=document.createElement('div');
    actions.className='training-actions';
    actions.append(action,refund);
    row.append(heading,tier,effect,gain,cost,actions);
    stats.append(row);
    return {attribute,actions,tier,effect,action,refund,gain,cost};
  });
  const walk=button(host.walkLabel,host.walk);
  section.append(title,points,stats,nextPoint,walk,status);

  let previewKey='';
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
    const effects={
      strength:trainingHealth(allocation)+' max Health · +1 per point',
      dexterity:attackRecoveryReduction(allocation)+'% shorter attack recovery · 5% per point',
      intelligence:trainingMana(allocation)+' max Mana for staff Ward · +1 per point',
    };
    const next=!state.reported?'File the Pumpworks survey to earn a point.':
      !pipCompleted?'Finish Pip’s deliveries to earn a point.':
      !gaugeClaimed?'Recover the Collector’s Overdue Gauge in Lower Pumpworks to earn a point.':'';
    nextPoint.hidden=!next;
    nextPoint.textContent=next;
    const atBench=host.atBench();
    walk.hidden=atBench;
    const key=[state.revision,earned,atBench,!!state.fight,state.recovering].join(':');
    for(const {attribute,actions,tier,effect,action,refund,gain,cost} of rows){
      if(key!==previewKey){
        const up=atBench&&previewTraining(state,earned,`train-${attribute}`);
        const down=atBench&&previewTraining(state,earned,`untrain-${attribute}`);
        gain.hidden=!up;cost.hidden=!down;
        gain.textContent=up?'Train · '+up:'';
        cost.textContent=down?'Return · '+down:'';
      }
      const allocated=allocation[attribute]??0;
      tier.textContent='Tier '+allocated+' of '+TRAINING_TIER_CAP;
      effect.textContent=effects[attribute];
      actions.hidden=!atBench;
      refund.hidden=!allocated;
      refund.disabled=pending;
      action.disabled=pending||free<=0||allocated>=TRAINING_TIER_CAP;
    }
    previewKey=key;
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
          const enabledButton='.training-actions:not([hidden]) button:not([hidden]):not(:disabled)';
          const alternate=focused.closest('li')?.querySelector<HTMLButtonElement>(enabledButton);
          (alternate??section.querySelector<HTMLButtonElement>(enabledButton)??title).focus();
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
