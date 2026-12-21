import {holdBrace,braceIntent} from '../game/lower-brace.ts';
import {REPEATER_CAPACITY} from '../game/hedgerow-repeater.ts';
import {BIND_MANA} from '../game/breeze-spells.ts';
import {defensiveCast} from '../game/stormglass-caster.ts';
import {fieldConditionReadout,fieldConditionWarning} from '../game/armor-condition.ts';
import {LOWER_ENEMIES,orchardSnackRemaining,ORCHARD_SNACK_HEAL, type LowerClaim, type LowerInput, type LowerReply, type LowerView} from '../game/lower-pumpworks.ts';
import {FIELD_HEALTH, OATCAKE_HEAL} from '../game/pumpworks.ts';
import {allowSecondaryTouch} from './secondary-touch.ts';

type DepthsUI={
  root:HTMLElement;
  view:()=>LowerView|null;
  canAct:()=>boolean;
  orchardFirst:()=>boolean;
  send:(input:LowerInput)=>Promise<LowerReply>;
  message:(message:string)=>void;
};

const openingGuidance:Partial<Record<NonNullable<LowerView['strikeCue']>,string>>={
  ready:'In reach · strike now',
  'out-of-range':'Opening · get closer',
  'too-close':'Pike too close · step back',
  blocked:'Opening · move around',
  resetting:'Weapon resetting',
  unarmed:'Equip a field weapon',
};

const braceHints={
  early:'Tap to brace as soon as it can cover this attack. Move clear to cancel.',
  ready:'Brace now to cover the incoming attack.',
  covered:'Braced through contact.',
  recovering:'Brace is recovering. Move clear.',
  pressure:'Move out of the pressure ring. Brace cannot stop it.',
} as const;

function quietGuidance(view:LowerView,area:string|null){
  const {progress}=view;
  switch(area){
    case 'Lamplit landing':
      if(progress.health<(view.maxHealth??FIELD_HEALTH)||
        (progress.mana??view.maxMana??0)<(view.maxMana??0))return 'Rest at the lamplit bench';
      return 'Follow the marked stairs trail';
    case 'Valve gallery':
      return progress.miteCleared?(progress.miteKeyClaim?'Filter mite down':'Check the Mite cache'):'Watch for the filter mite';
    case 'Stores':
      if(!progress.toolClaim)return 'Stores chest · optional salvage';
      break;
    case 'Flooded archive':
      return progress.crawlerCleared&&!progress.archiveClaim?
        'Archive chest unlocked':'West passage leads to the stairs';
    case 'Sluice bend':
      return 'Stairs to the lower sluice';
    case 'Silt kiln':
      if(!progress.kilnClaim)return 'Kiln chest · optional salvage';
      break;
    case 'Collector chamber':
      return progress.collectorClaim?'Collector defeated':
        progress.collectorCleared?'Collector’s chest unlocked':'Watch for the Collector';
  }
  return 'Explore the passage';
}

export function selectedFieldRation(view:Pick<LowerView,'oatcake'|'orchardSnacks'>|null,orchardFirst:boolean){
  if(!view)return null;
  const snacks=(view.orchardSnacks??0)>0;
  if(view.oatcake&&(!orchardFirst||!snacks))return 'oatcake';
  return snacks?'orchard':null;
}

export function setupDepths({root,view,canAct,orchardFirst,send,message}:DepthsUI){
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
      <button type="button" aria-keyshortcuts="Shift" aria-pressed="false" title="Brace against lunges and sweeps. Step out of pressure bursts.">Brace<kbd aria-hidden="true">Shift</kbd></button>
      <button type="button" aria-keyshortcuts="G" hidden>Ward<kbd aria-hidden="true">G</kbd></button>
      <button type="button" aria-keyshortcuts="R" hidden>Reload<kbd aria-hidden="true">R</kbd></button>
      <button type="button" aria-label="Field rations" aria-keyshortcuts="F"><span class="pump-food-face">Eat <small data-food-stock aria-hidden="true">–</small></span><kbd aria-hidden="true">F</kbd><small class="pump-food-clock" aria-hidden="true" hidden></small></button>
    </div>`;
  const status=root.querySelector<HTMLElement>('.pump-control-status')!;
  const health=root.querySelector<HTMLElement>('.pump-health span')!;
  const meter=root.querySelector<HTMLProgressElement>('.pump-health progress')!;
  const conditionLabel=root.querySelector<HTMLElement>('.pump-condition')!;
  const conditionAlert=root.querySelector<HTMLElement>('.pump-condition-alert')!;
  const manaLabel=root.querySelector<HTMLElement>('.pump-mana')!;
  const enemyMeter=root.querySelector<HTMLProgressElement>('.pump-enemy-meter')!;
  const [strike,brace,ward,reloadButton,ration]=root.querySelectorAll<HTMLButtonElement>('button');
  const foodClock=ration.querySelector<HTMLElement>('.pump-food-clock')!;
  const foodStock=ration.querySelector<HTMLElement>('[data-food-stock]')!;
  for(const action of [strike,brace,ward,reloadButton,ration])allowSecondaryTouch(action);
  let working=false;
  let queued:ReturnType<typeof holdBrace>=null;
  let paintedQueue=false;
  let painted:LowerView|null|undefined;
  let previousArmorStage='none';
  let paintedArea:string|null=null;
  let paintedPending=false,paintedAllowed=false,paintedPreference=false;
  const say=(part:HTMLElement,text:string)=>{if(part.textContent!==text)part.textContent=text;};
  async function perform(input:LowerInput){
    if(working||!canAct())return;
    queued=null;working=true;root.setAttribute('aria-busy','true');paint(!root.hidden);
    try{
      const reply=await send(input);
      message(reply.view.drawResult?.id===input.id?reply.view.drawResult.message:reply.message);
    }
    catch(error){message(error instanceof Error?error.message:'The action was interrupted.');}
    finally{working=false;root.setAttribute('aria-busy','false');paint(!root.hidden);}
  }
  function attack(action:'strike'|'brace'|'ward'){
    const active=view();
    if(!active?.encounter||action==='strike'&&(!active.weapon||strike.disabled))return;
    if(action==='brace'){
      if(brace.disabled||working||!canAct()||queued)return;
      queued=holdBrace(active,performance.now());
      if(queued){paint(!root.hidden);return;}
    }
    if(action==='ward'&&(!defensiveCast(active.weapon)||ward.disabled))return;
    return perform({id:crypto.randomUUID(),kind:'combat',encounter:active.encounter,turn:active.turn,
      action:action==='ward'&&active.preparedSpell==='bind'?'bind':action});
  }
  function reload(){
    const active=view();
    if(!active||reloadButton.disabled||reloadButton.hidden)return;
    return perform({id:crypto.randomUUID(),kind:'reload-repeater',expectedPlayerId:active.playerId});
  }
  function eat(){
    const active=view();
    if(!active||ration.disabled)return;
    const id=crypto.randomUUID();
    const selected=selectedFieldRation(active,orchardFirst());
    if(selected==='oatcake')return perform({id,kind:'eat'});
    if(selected==='orchard')return perform({id,kind:'eat-orchard-snack',expectedPlayerId:active.playerId,
      expectedRevision:active.progress.revision,...(active.oatcake?{chooseOrchard:true as const}:{})});
  }
  function applyDressing(){
    const active=view();
    if(!active?.fieldDressing||active.enemy||active.progress.health>=(active.maxHealth??FIELD_HEALTH))return;
    return perform({id:crypto.randomUUID(),kind:'use-field-dressing',expectedPlayerId:active.playerId,
      expectedRevision:active.progress.revision});
  }
  function paint(show:boolean,area=paintedArea){
    if(root.hidden===show)root.hidden=!show;
    if(!show){queued=null;painted=undefined;previousArmorStage='none';say(conditionAlert,'');return;}
    const active=view(),allowed=canAct(),phase=active?.enemy?.phase;
    if(queued){
      const intent=allowed&&!working?braceIntent(queued,active,performance.now()):'cancel';
      if(intent!=='wait')queued=null;
      if(intent==='brace'&&active?.encounter){
        void perform({id:crypto.randomUUID(),kind:'combat',encounter:active.encounter,turn:active.turn,action:'brace'});
        return;
      }
    }
    const preference=orchardFirst();
    if(paintedQueue===!!queued&&painted===active&&paintedPending===working&&paintedAllowed===allowed&&paintedArea===area&&paintedPreference===preference)return;
    if(painted?.magazine?.reloadAt&&active?.magazine?.rounds===REPEATER_CAPACITY&&
      active.serverInstance===painted.serverInstance&&active.playerId===painted.playerId&&active.room===painted.room)
      message('Repeater loaded.');
    const hit=active?.impact?.kind;
    if(active&&painted&&painted.enemy?.phase==='windup'&&phase==='opening'&&
      (hit==='damage'||hit==='ward')&&painted.encounter===active.encounter&&
      painted.serverInstance===active.serverInstance&&painted.playerId===active.playerId&&painted.room===active.room){
      const healthLost=painted.progress.health-active.progress.health;
      const before=painted.armorCondition,after=active.armorCondition;
      const wear=before&&after&&before.ceiling===after.ceiling?before.current-after.current:0;
      if(healthLost>0||wear>0){
        const details=[];
        if(healthLost>0)details.push('−'+healthLost+' Health');
        if(wear>0)details.push(fieldConditionReadout(after,active.armor).item+' −'+wear+' Condition');
        message(details.join(' · '));
      }
    }
    paintedQueue=!!queued;painted=active;paintedPending=working;paintedAllowed=allowed;paintedArea=area;paintedPreference=preference;
    const current=active?.progress.health,maxHealth=active?.maxHealth??FIELD_HEALTH;
    say(health,current==null?'Health —':'Health '+current+' / '+maxHealth);
    if(meter.max!==maxHealth)meter.max=maxHealth;
    const condition=fieldConditionReadout(active?.armorCondition,active?.armor??0);
    if(conditionLabel.title!==condition.label)conditionLabel.title=condition.label;
    if(conditionLabel.dataset.stage!==condition.stage)conditionLabel.dataset.stage=condition.stage;
    const warning=fieldConditionWarning(previousArmorStage,condition.stage,condition.item);
    if(warning||condition.stage==='none'||condition.stage==='Serviceable')say(conditionAlert,warning);
    previousArmorStage=condition.stage;
    const defense=defensiveCast(active?.weapon);
    const binding=active?.preparedSpell==='bind';
    const spell=binding?{name:'Bind',mana:BIND_MANA}:defense;
    const mana=spell?active?.progress.mana??active?.maxMana??0:0;
    const protectedNow=!!active?.wardUntil&&active.wardUntil>active.serverAt;
    const magazine=active?.magazine;
    const loading=magazine?.reloadAt!=null;
    ward.hidden=!spell;
    if(spell&&ward.firstChild?.textContent!==spell.name&&ward.firstChild)ward.firstChild.textContent=spell.name;
    reloadButton.hidden=!magazine;
    reloadButton.disabled=!magazine||loading||magazine.rounds===REPEATER_CAPACITY||working||!allowed;
    if(reloadButton.firstChild&&reloadButton.firstChild.textContent!==(loading?'Load…':'Reload'))
      reloadButton.firstChild.textContent=loading?'Load…':'Reload';
    reloadButton.setAttribute('aria-label',loading?'Reloading':'Reload');
    reloadButton.title='Reload while moving. Taking a hit or bracing interrupts it.';
    manaLabel.hidden=!(spell||magazine);
    root.toggleAttribute('data-repeater-equipped',!!magazine);
    if(magazine)say(manaLabel,magazine.rounds+'/'+REPEATER_CAPACITY+' bolts');
    root.toggleAttribute('data-ward-equipped',!!spell);
    if(spell)say(manaLabel,'Mana '+mana+'/'+active?.maxMana+(protectedNow?' · '+spell.name+' active':''));
    ward.disabled=working||!allowed||!phase||!spell||mana<spell.mana||protectedNow||binding&&!active?.bindReady;
    const wardHelp=!spell?'':protectedNow?spell.name+' active.':(active?.maxMana??0)<spell.mana?
      'Train Intelligence at the workshop to hold '+spell.mana+' Mana.':mana<spell.mana?
      'Need '+spell.mana+' Mana. Rest at the lamplit bench.':
      binding?'Use 2 Mana to interrupt a mite or crawler winding up within staff reach.':
      defense?'Use '+defense.mana+' Mana. Absorb '+defense.prevention+' damage from the next '+
       (defense.target==='pressure'?'pressure burst':'hit')+' within '+defense.duration/1000+' seconds.':'';
    if(ward.title!==wardHelp){
      ward.title=wardHelp;
      if(wardHelp)ward.setAttribute('aria-description',wardHelp);
      else ward.removeAttribute('aria-description');
    }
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
    say(status,!active?'Checking the passage…':phase==='windup'?
      (queued?'Brace queued · dodge to cancel':active.clearOfWarning?'Clear · wait for the opening':active.braceCue==='covered'?'Braced · wait for impact':binding&&active.bindReady&&mana>=BIND_MANA?'Windup · Bind now':enemy?.warning?.kind==='pressure'?'Pressure burst · step out':
        enemy?.warning?.kind==='sweep'?'Sweep · move out of the fan':'Lunge · move aside'):
      active.drawUntil?'Drawing bow · hold still':
      phase==='opening'?(active.collectorCounterUsed?'Shell recovering':
        (strikeCue&&openingGuidance[strikeCue])||'Open to strike'):
      strikeCue==='unarmed'?'Equip a field weapon':
      enemy?LOWER_ENEMIES[enemy.id].name+' chasing':
      challenge==='armed'?'Enter the chamber':
      challenge==='won'?'Rematch won':
      challenge==='ended'?'Rematch ended':
      quietGuidance(active,area));
    const label=active?.weapon==='bow'||active?.weapon==='repeater'?'Shoot':defensiveCast(active?.weapon)?'Cast':active?.weapon==='pike'?'Thrust':'Strike';
    if(strike.firstChild?.textContent!==label&&strike.firstChild)strike.firstChild.textContent=label;
    const resetting=strikeCue==='resetting';
    strike.toggleAttribute('data-weapon-resetting',resetting);
    if(resetting)strike.setAttribute('aria-description','Weapon recovering');
    else strike.removeAttribute('aria-description');
    strike.disabled=working||!allowed||!phase||!active?.weapon||!!active.drawUntil||resetting||loading||magazine?.rounds===0;
    const braced=String(active?.braced===true);
    if(brace.getAttribute('aria-pressed')!==braced)brace.setAttribute('aria-pressed',braced);
    const braceCue=active?.braceCue;
    const help=braceCue?braceHints[braceCue]:'Brace against lunges and sweeps. Step out of pressure bursts.';
    if(brace.title!==help){brace.title=help;brace.setAttribute('aria-description',help);}
    brace.toggleAttribute('data-brace-now',braceCue==='ready'&&!active?.clearOfWarning);
    brace.toggleAttribute('data-weapon-resetting',braceCue==='recovering');
    brace.disabled=!!queued||working||!allowed||!phase||braceCue==='covered'||braceCue==='recovering'||braceCue==='pressure';
    const selected=selectedFieldRation(active,preference);
    const wait=active&&selected==='orchard'?orchardSnackRemaining(active.progress,active.serverAt):0;
    const unit=wait>=60_000?'minute':'second';
    const remaining=Math.ceil(wait/(unit==='minute'?60_000:1000));
    const count=selected==='oatcake'?1:active?.orchardSnacks??0;
    foodClock.hidden=!wait;
    ration.toggleAttribute('data-snack-wait',wait>0);
    if(wait)say(foodClock,remaining+(unit==='minute'?'m':'s'));
    foodStock.hidden=wait>0;
    say(foodStock,active?String(count):'–');
    const accessible=selected==='orchard'?(wait?'Orchard snack ready in '+remaining+' '+unit+(remaining===1?'':'s'):'Eat orchard snack'):
      selected==='oatcake'?'Eat oatcake':active?'No field food':'Field rations';
    if(ration.getAttribute('aria-label')!==accessible)ration.setAttribute('aria-label',accessible);
    ration.disabled=working||!allowed||!selected||wait>0||(current??maxHealth)>=maxHealth;
    const note=wait?accessible+' · '+active?.orchardSnacks+' in Bag':
      selected==='orchard'?'Orchard snack · restores up to '+ORCHARD_SNACK_HEAL+' Health · '+active?.orchardSnacks+' in Bag':
      selected==='oatcake'?'Oatcake · restores up to '+OATCAKE_HEAL+' Health · 1 carried':
      active?'Pack an orchard snack at Orchard walk.':'Checking field rations.';
    if(ration.title!==note){
      ration.title=note;
      ration.setAttribute('aria-description',note);
    }
  }
  strike.onclick=()=>{void attack('strike');};
  brace.onclick=()=>{void attack('brace');};
  ward.onclick=()=>{void attack('ward');};
  reloadButton.onclick=()=>{void reload();};
  ration.onclick=()=>{void eat();};
  function ringCollector(){
    const active=view(),challenge=active?.collectorChallenge;
    if(!challenge){message('Collect the trophy before ringing for a rematch.');return;}
    if(challenge.status==='armed'||challenge.status==='fighting'){message('The Collector is already waiting.');return;}
    return perform({id:crypto.randomUUID(),kind:'ring-collector-bell',token:challenge.token});
  }
  function collectSalvage(){
    const active=view();
    if(!active||!active.progress.rematchSalvage?.ready&&!active.collectorChallenge?.salvagePending)return;
    return perform({id:crypto.randomUUID(),kind:'collect-rematch-salvage',
      expectedPlayerId:active.playerId,expectedRevision:active.progress.revision});
  }
  function collectDial(){
    const active=view();
    if(!active||!active.collectorDialPending&&active.collectorDial?.status!=='recovery-ready')return;
    return perform({id:crypto.randomUUID(),kind:'collect-collector-dial',
      expectedPlayerId:active.playerId,expectedRevision:active.progress.revision});
  }
  function recoverPack(){
    const active=view(),drop=active?.progress.recovery;
    if(!active||!drop||drop.receipt)return;
    return perform({id:crypto.randomUUID(),kind:drop.item==='field-dressing'?'recover-field-dressing':'recover-oatcake',dropId:drop.id,
      expectedPlayerId:active.playerId,expectedRevision:active.progress.revision});
  }
  return {paint,attack,eat,applyDressing,reload,ringCollector,collectSalvage,collectDial,recoverPack,rest:()=>perform({id:crypto.randomUUID(),kind:'rest'}),openChest:(kind:LowerClaim)=>perform({id:crypto.randomUUID(),kind})};
}
