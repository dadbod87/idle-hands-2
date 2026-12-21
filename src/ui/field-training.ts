import {stepRecovery,previewTraining,planName,trainingPlans,trainingRoute} from '../game/training-preview.ts';
import {TRAINING_TIER_CAP,allocatedPoints,attackRecoveryReduction,trainingHealth,trainingMana,trainingPoints,untrained,type TrainingAllocation,type TrainingAction} from '../game/adventurer-attributes.ts';
import {soloTrainingPoints,type PumpworksState} from '../game/pumpworks.ts';

type TrainingHost={
  body:HTMLElement;
  solo?:boolean;
  read:()=>PumpworksState|undefined;
  load:()=>Promise<unknown>;
  pipCompleted:()=>boolean;
  gaugeClaimed:()=>boolean;
  atBench:()=>boolean;
  walkLabel:string;
  walk:()=>void;
  change:(action:TrainingAction,revision:number)=>Promise<{message:string}>;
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
  const planner=document.createElement('details');
  planner.className='training-planner';
  const heading=document.createElement('summary');
  heading.textContent='Compare builds';
  const select=document.createElement('select');
  select.setAttribute('aria-label','Training build');
  const explanation=document.createElement('p');
  explanation.textContent='Try your points on paper. Ink washes off. Mostly.';
  const changes=document.createElement('ul');
  const instruction=document.createElement('p');
  instruction.setAttribute('role','status');
  const locate=button('Show next move',()=>target?.focus());
  let target:HTMLButtonElement|undefined;
  let choices=trainingPlans(0),budget=-1;
  planner.append(heading,explanation,select,changes,instruction,locate);
  section.append(title,points,planner,stats,nextPoint,walk,status);
  select.onchange=()=>{previewKey='';paint();};
  planner.ontoggle=()=>{previewKey='';paint();};

  let previewKey='';
  function paint(){
    const state=host.read();
    if(!state)return;
    const allocation=state.training??untrained;
    const pipCompleted=host.pipCompleted();
    const gaugeClaimed=host.gaugeClaimed();
    const earned=host.solo?soloTrainingPoints(state):trainingPoints(state.reported,pipCompleted,gaugeClaimed);
    const free=Math.max(0,earned-allocatedPoints(allocation));
    if(!earned&&!state.training){section.remove();return;}
    if(!section.isConnected)marker.before(section);
    points.textContent=free===1?'1 training point available':free+' training points available';
    const effects={
      strength:trainingHealth(allocation)+' max Health · +1 per point',
      dexterity:attackRecoveryReduction(allocation)+'% shorter attack recovery · 5% per point',
      intelligence:host.solo?stepRecovery(allocation)+' ms Step recovery · 100 ms faster per point':trainingMana(allocation)+' max Mana for staff Ward · +1 per point',
    };
    const next=!state.reported?'File the Pumpworks survey to earn a point.':
      host.solo?!state.drySocks?.length?'Earn a Dry Socks stamp with a clean rematch.':
       !state.shiftAward?'Finish Overtime for a bell and a point.':'':
      !pipCompleted?'Finish Pip’s deliveries to earn a point.':
      !gaugeClaimed?'Recover the Collector’s Overdue Gauge in Lower Pumpworks to earn a point.':'';
    nextPoint.hidden=!next;
    nextPoint.textContent=next;
    const atBench=host.atBench();
    walk.hidden=atBench;
    const key=[state.revision,earned,atBench,!!state.fight,state.recovering].join(':');
    for(const {attribute,actions,tier,effect,action,refund,gain,cost} of rows){
      if(key!==previewKey){
        const up=atBench&&previewTraining(state,earned,`train-${attribute}`,host.solo);
        const down=atBench&&previewTraining(state,earned,`untrain-${attribute}`,host.solo);
        gain.hidden=!up;cost.hidden=!down;
        gain.textContent=up?'Train · '+up:'';
        cost.textContent=down?'Return · '+down:'';
      }
      const allocated=allocation[attribute]??0;
      tier.textContent='Tier '+allocated+' of '+TRAINING_TIER_CAP;
      effect.textContent=effects[attribute];
      actions.hidden=!atBench;
      refund.hidden=!allocated;
      refund.disabled=pending||!!cost.hidden;
      action.disabled=pending||!!gain.hidden||free<=0||allocated>=TRAINING_TIER_CAP;
    }
    if(key!==previewKey&&planner.open){
      if(earned!==budget){
        budget=earned;
        choices=trainingPlans(earned);
        select.replaceChildren(new Option('Choose a build',''),...choices.map(plan=>new Option(planName(plan))));
      }
      const choice=choices[select.selectedIndex-1];
      const route=choice&&trainingRoute(state,earned,choice,host.solo);
      changes.replaceChildren(...(route?.effects??[]).map(text=>{
        const item=document.createElement('li');
        item.textContent=text;
        return item;
      }));
      const nextAction=route?.actions[0];
      const row=rows.find(({attribute})=>nextAction?.endsWith('-'+attribute));
      target=row&&nextAction?.startsWith('train-')?row?.action:row?.refund;
      instruction.textContent=!choice?'':!route?'Compare again when safe.':!target?'Already wearing this build.':
        (atBench?'Next move':'At the training bench')+' · '+target.getAttribute('aria-label')+' ('+route.actions.length+' left)';
      changes.hidden=!route;
      instruction.hidden=!choice;
    }
    locate.hidden=!target||!atBench;
    locate.disabled=pending||!!target?.disabled;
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
  function compare(goal:TrainingAllocation){
    if(!marker.isConnected)return false;
    planner.open=true;previewKey='';paint();
    if(!planner.isConnected)return false;
    const index=choices.findIndex(choice=>planName(choice)===planName(goal));
    if(index<0){
      // A set may predate another point. Show the saved allocation,
      // without silently spending the point the player earned later.
      explanation.textContent='Saved · '+planName(goal)+'. Choose a build for your current points.';
      select.selectedIndex=0;
    }else select.selectedIndex=index+1;
    previewKey='';paint();select.focus();
    return true;
  }
  return Object.assign(refresh,{compare});
}
