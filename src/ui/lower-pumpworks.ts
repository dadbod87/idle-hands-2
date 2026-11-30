import {WARD_WINDOW_MS} from '../game/adventurer-attributes.ts';
import {fieldConditionReadout,fieldConditionWarning} from '../game/armor-condition.ts';
import {LOWER_ENEMIES, type LowerClaim, type LowerInput, type LowerReply, type LowerView} from '../game/lower-pumpworks.ts';
import {FIELD_HEALTH, OATCAKE_HEAL} from '../game/pumpworks.ts';
import {allowSecondaryTouch} from './secondary-touch.ts';

type DepthsUI={
  root:HTMLElement;
  view:()=>LowerView|null;
  canAct:()=>boolean;
  send:(input:LowerInput)=>Promise<LowerReply>;
  message:(message:string)=>void;
};

const openingGuidance:Partial<Record<NonNullable<LowerView['strikeCue']>,string>>={
  ready:'In reach · strike now',
  'out-of-range':'Opening · get closer',
  blocked:'Opening · move around',
  resetting:'Weapon resetting',
  unarmed:'Equip a field weapon',
};

export function setupDepths({root,view,canAct,send,message}:DepthsUI){
  root.innerHTML=`
    <div class="pump-readout">
      <strong class="pump-control-status" role="status"></strong>
      <div class="pump-health">
        <label><span></span><progress max="${FIELD_HEALTH}" value="${FIELD_HEALTH}"></progress></label>
      </div>
      <span class="pump-condition"></span>
      <span class="pump-condition-alert" role="status"></span>
      <span class="pump-mana" hidden></span>
      <progress class="pump-enemy-meter" hidden></progress>
    </div>
    <div class="pump-action-row">
      <button type="button" aria-keyshortcuts="Space">Strike<kbd aria-hidden="true">Space</kbd></button>
      <button type="button" aria-keyshortcuts="Shift">Brace<kbd aria-hidden="true">Shift</kbd></button>
      <button type="button" aria-keyshortcuts="G" hidden>Ward<kbd aria-hidden="true">G</kbd></button>
      <button type="button" aria-label="Eat oatcake" aria-keyshortcuts="F">Eat<kbd aria-hidden="true">F</kbd></button>
    </div>`;
  const status=root.querySelector<HTMLElement>('.pump-control-status')!;
  const health=root.querySelector<HTMLElement>('.pump-health span')!;
  const meter=root.querySelector<HTMLProgressElement>('.pump-health progress')!;
  const conditionLabel=root.querySelector<HTMLElement>('.pump-condition')!;
  const conditionAlert=root.querySelector<HTMLElement>('.pump-condition-alert')!;
  const manaLabel=root.querySelector<HTMLElement>('.pump-mana')!;
  const enemyMeter=root.querySelector<HTMLProgressElement>('.pump-enemy-meter')!;
  const [strike,brace,ward,oatcake]=root.querySelectorAll<HTMLButtonElement>('button');
  for(const action of [strike,brace,ward,oatcake])allowSecondaryTouch(action);
  let working=false;
  let painted:LowerView|null|undefined;
  let previousArmorStage='none';
  let paintedPending=false,paintedAllowed=false;
  const say=(part:HTMLElement,text:string)=>{if(part.textContent!==text)part.textContent=text;};
  async function perform(input:LowerInput){
    if(working||!canAct())return;
    working=true;paint(!root.hidden);
    try{
      const reply=await send(input);
      message(reply.view.drawResult?.id===input.id?reply.view.drawResult.message:reply.message);
    }
    catch(error){message(error instanceof Error?error.message:'The action was interrupted.');}
    finally{working=false;paint(!root.hidden);}
  }
  function attack(action:'strike'|'brace'|'ward'){
    const active=view();
    if(!active?.encounter||action==='strike'&&!active.weapon)return;
    if(action==='ward'&&(active.weapon!=='staff'||ward.disabled))return;
    return perform({id:crypto.randomUUID(),kind:'combat',encounter:active.encounter,turn:active.turn,action});
  }
  function eat(){
    const active=view();
    if(!active?.oatcake||active.progress.health>=(active.maxHealth??FIELD_HEALTH))return;
    return perform({id:crypto.randomUUID(),kind:'eat'});
  }
  function paint(show:boolean){
    if(root.hidden===show)root.hidden=!show;
    if(!show){painted=undefined;previousArmorStage='none';say(conditionAlert,'');return;}
    const active=view(),allowed=canAct(),phase=active?.enemy?.phase;
    if(painted===active&&paintedPending===working&&paintedAllowed===allowed)return;
    painted=active;paintedPending=working;paintedAllowed=allowed;
    const current=active?.progress.health,maxHealth=active?.maxHealth??FIELD_HEALTH;
    say(health,current==null?'Health —':'Health '+current+' / '+maxHealth);
    if(meter.max!==maxHealth)meter.max=maxHealth;
    const condition=fieldConditionReadout(active?.armorCondition,active?.armor??0);
    if(conditionLabel.title!==condition.label)conditionLabel.title=condition.label;
    if(conditionLabel.dataset.stage!==condition.stage)conditionLabel.dataset.stage=condition.stage;
    const warning=fieldConditionWarning(previousArmorStage,condition.stage);
    if(warning||condition.stage==='none'||condition.stage==='Serviceable')say(conditionAlert,warning);
    previousArmorStage=condition.stage;
    const staff=active?.weapon==='staff',mana=staff?active.progress.mana??active.maxMana??0:0;
    const protectedNow=!!active?.wardUntil&&active.wardUntil>active.serverAt;
    ward.hidden=manaLabel.hidden=!staff;
    root.toggleAttribute('data-ward-equipped',staff);
    if(staff)say(manaLabel,'Mana '+mana+'/'+active.maxMana+(protectedNow?' · Ward active':''));
    ward.disabled=working||!allowed||!phase||!mana||protectedNow;
    const wardHelp=protectedNow?'Ward active for the next hit.':!mana?'Restore Mana at the lamplit bench.':'Use 1 Mana. Absorb 1 damage from a hit within '+WARD_WINDOW_MS/1000+' seconds.';
    if(ward.title!==wardHelp)ward.title=wardHelp;
    say(conditionLabel,condition.text);
    if(current==null)meter.removeAttribute('value');else if(meter.value!==current)meter.value=current;
    if(root.dataset.phase!==(phase??'safe'))root.dataset.phase=phase??'safe';
    const enemy=active?.enemy;
    enemyMeter.hidden=!enemy;
    if(enemy){
      if(enemyMeter.max!==enemy.maxHealth)enemyMeter.max=enemy.maxHealth;
      if(enemyMeter.value!==enemy.health)enemyMeter.value=enemy.health;
      const label=LOWER_ENEMIES[enemy.id].name+' health';
      if(enemyMeter.getAttribute('aria-label')!==label)enemyMeter.setAttribute('aria-label',label);
    }
    const challenge=active?.collectorChallenge?.status;
    const strikeCue=active?.strikeCue;
    const inReach=phase==='opening'&&strikeCue==='ready';
    root.toggleAttribute('data-opening-in-reach',inReach);
    const ready=active?.room==='pumpworks-sluice'?active.progress.collectorCleared:active?.progress.miteCleared;
    say(status,!active?'Checking the passage…':phase==='windup'?
      (enemy?.warning?.kind==='pressure'?'Pressure burst · step out':
        enemy?.warning?.kind==='sweep'?'Sweep · move out of the fan':'Lunge · move aside'):
      active.drawUntil?'Drawing bow · hold still':
      phase==='opening'?(active.collectorCounterUsed?'Shell recovering':
        (strikeCue&&openingGuidance[strikeCue])||'Open to strike'):
      strikeCue==='unarmed'?'Equip a field weapon':
      enemy?LOWER_ENEMIES[enemy.id].name+' chasing':
      challenge==='armed'?'Enter the chamber':
      challenge==='won'?'Rematch won':
      challenge==='ended'?'Rematch ended':
      ready?(active.room==='pumpworks-sluice'?'Collector defeated':'Filter mite down'):'Explore the passage');
    const label=active?.weapon==='bow'?'Shoot':active?.weapon==='staff'?'Cast':'Strike';
    if(strike.firstChild?.textContent!==label&&strike.firstChild)strike.firstChild.textContent=label;
    strike.disabled=working||!allowed||!phase||!active?.weapon||!!active.drawUntil;
    brace.disabled=working||!allowed||!phase;
    oatcake.disabled=working||!allowed||!active?.oatcake||active.progress.health>=(active.maxHealth??FIELD_HEALTH);
    const note=!active?.oatcake?'No oatcake in the field satchel':active.progress.health>=(active.maxHealth??FIELD_HEALTH)?
      'Available when injured':'Restore up to '+OATCAKE_HEAL+' health';
    if(oatcake.title!==note)oatcake.title=note;
  }
  strike.onclick=()=>{void attack('strike');};
  brace.onclick=()=>{void attack('brace');};
  ward.onclick=()=>{void attack('ward');};
  oatcake.onclick=()=>{void eat();};
  function ringCollector(){
    const active=view(),challenge=active?.collectorChallenge;
    if(!challenge){message('Collect the trophy before ringing for a rematch.');return;}
    if(challenge.status==='armed'||challenge.status==='fighting'){message('The Collector is already waiting.');return;}
    return perform({id:crypto.randomUUID(),kind:'ring-collector-bell',token:challenge.token});
  }
  return {paint,attack,eat,ringCollector,rest:()=>perform({id:crypto.randomUUID(),kind:'rest'}),openChest:(kind:LowerClaim)=>perform({id:crypto.randomUUID(),kind})};
}
