import {rushLanding} from '../src/game/pursuit.ts';
import {lowerRecoverySite,recoveryItem,recoveryName} from '../src/game/lower-recovery.ts';
import {BIND_MANA,BIND_OPENING_MS} from '../src/game/breeze-spells.ts';
import {FIELD_DRESSING_HEAL} from '../src/game/field-dressing.ts';
import {defenseAgainst,defensiveCast} from '../src/game/stormglass-caster.ts';
import {interruptRepeater,readyRepeater,reloadRepeater,settleRepeater,spendRepeaterRound,type RepeaterMagazine} from '../src/game/hedgerow-repeater.ts';
import {braceCoversCharge,braceWindowMs,BRACE_RECOVERY_MS} from '../src/game/wicket-buckler.ts';
import {dialProgress,type ObservedFight} from '../src/game/collector-dial.ts';
import type {CollectorDialStore} from './collector-dial-store.ts';
import {armorCondition,type ArmorCondition} from '../src/game/armor-condition.ts';
import {trainingHealth,trainingMana,weaponRecovery,type TrainingAllocation} from '../src/game/adventurer-attributes.ts';
import {randomUUID} from 'node:crypto';
import {equippedArmor, fieldArmor, OATCAKE_HEAL} from '../src/game/pumpworks.ts';
import {BOW_DRAW_SECONDS, equippedFieldWeapon, FIELD_WEAPONS, type FieldWeapon} from '../src/game/field-weapons.ts';
import {COLLECTOR_BELL, COLLECTOR_SALVAGE_TRAY, DEPTHS_HATCH, LANDING_BENCH, START, LOWER_ROOMS, LOWER_WORLDS, LIFT_BOTTOM_ID, LIFT_TOP_ID, isLowerRoom, type LowerRoom} from '../src/game/lower-pumpworks-room.ts';
import {advanceLowerEnemy, collectorSalvageRemaining, clearedField, distance, enemiesIn, insideTerritory, LOWER_ENEMIES, LOWER_LOOT,
  lowerStrikeContact, resolveLowerStrike, orchardSnackRemaining, ORCHARD_SNACK_HEAL, validDraw, lowerThreat, type LowerClaim, type LowerEnemy, type LowerEnemyId,
  type LowerInput, type LowerProgress, type LowerReply, type LowerView} from '../src/game/lower-pumpworks.ts';
import {clearSegment, type Point, type Stop} from '../src/game/world.ts';
import {practiceReport,lowerContactPractice, WEAPON_SKILL_NAMES, weaponRank} from '../src/game/weapon-practice.ts';
import type {TownPosition} from './live-store.ts';
import type {FieldStore} from './field-store.ts';
import {LowerSalvageBlocked,type LowerWorksStore} from './lower-pumpworks-store.ts';

const QUIET_VIEW_INTERVAL_MS=900;

type Attempt={id:string; request:string; ok:boolean; message:string};
type Outing = {
  progress:LowerProgress; room:LowerRoom|null; at:number; sentAt:number; idleFeet?:Point; chaseFeet?:Point;
  weapon:FieldWeapon|null; buckler:boolean; armor:number; marks:number; fightPractice:number; oatcake:boolean; dressing:boolean; orchardSnacks:number; armorCondition?:ArmorCondition; training?:TrainingAllocation; preparedSpell?:'bind';
  enemy:LowerEnemy|null; encounter:string|null; turn:number; beat:number; counterUsed:boolean; strikeAt:number; braceUntil:number; braceAt:number; wardUntil:number;
  magazine:RepeaterMagazine; reloadReceipt?:string;
  draw:{id:string;from:Point;until:number}|null; drawResult:LowerView['drawResult'];
  impact:LowerView['impact']; returnTo:Point|null; firstAid?:true; last?:Attempt;
  challenge:NonNullable<LowerView['collectorChallenge']>;
  bellReceipt?:{id:string;token:string};
  salvagePending?:true;
  dialPending?:ObservedFight;
};
export class LowerWorksDenied extends Error {}

export class LowerWorksOuting {
  private readonly outings=new Map<string,Outing>();
  private sequence=0;
  private readonly store:LowerWorksStore;
  private readonly gear:FieldStore;
  private readonly instance:string;
  private readonly fieldChanged:(playerId:string)=>void;
  private readonly dial:CollectorDialStore;
  private readonly awardChanged:(playerId:string)=>void;
  constructor(store:LowerWorksStore,gear:FieldStore,instance:string,fieldChanged:(playerId:string)=>void,
    dial:CollectorDialStore,awardChanged:(playerId:string)=>void){
    this.store=store;this.gear=gear;this.instance=instance;this.fieldChanged=fieldChanged;
    this.dial=dial;this.awardChanged=awardChanged;
  }
  leave(playerId:string){this.outings.delete(playerId);}
  confirmLanding(playerId:string){
    const outing=this.outings.get(playerId);
    if(outing)outing.returnTo=null;
  }
  async get(playerId:string,position:TownPosition,now:number):Promise<Outing>{
    const room=isLowerRoom(position.room)?position.room:null;
    const previous=this.outings.get(playerId);
    if(previous?.room===room)return previous;
    const gear=(await this.gear.read(playerId)).state;
    const weapon=equippedFieldWeapon(gear),armor=equippedArmor(gear);
    const saved=previous??(room?await this.store.loadOuting(playerId):{progress:await this.store.load(playerId),orchardSnacks:0});
    const outing:Outing={
      progress:saved.progress,orchardSnacks:saved.orchardSnacks,room,at:now,sentAt:-Infinity,
      weapon,buckler:gear.buckler?.phase==='equipped',armor:fieldArmor(gear),armorCondition:armor?armorCondition(gear.armorCondition,armor):undefined,marks:weapon?gear.weaponPractice?.[weapon]??0:0,training:gear.training,
      ...(weapon==='staff'&&gear.staffSpell?{preparedSpell:gear.staffSpell}:{}),
      fightPractice:0,magazine:previous?.magazine??readyRepeater(),reloadReceipt:previous?.reloadReceipt,
      oatcake:gear.oatcake==='packed'&&gear.satchel==='carried',dressing:gear.fieldDressing?.phase==='packed',
      enemy:null,encounter:null,turn:1,beat:0,counterUsed:false,strikeAt:0,braceUntil:0,braceAt:0,wardUntil:0,draw:null,drawResult:null,impact:null,returnTo:null,
      challenge:{token:randomUUID(),status:'available'},
    };
    if(outing.progress.health>trainingHealth(outing.training))throw Error('Saved dungeon Health exceeds the confirmed allocation.');
    if(room)this.outings.set(playerId,outing);
    return outing;
  }
  view(playerId:string,outing:Outing,feet:Point,now:number):LowerView{
    const strikeCue=this.strikeCue(outing,feet,now);
    const {enemy,room}=outing;
    const clear=room&&enemy?.phase==='windup'&&enemy.warning&&now<enemy.until&&
      !lowerThreat(room,feet,enemy.warning,enemy.id);
    const braceCue=enemy?.phase==='windup'&&enemy.warning&&now<enemy.until
      ?enemy.warning.kind==='pressure'?'pressure'
       :braceCoversCharge(outing.braceAt-BRACE_RECOVERY_MS,outing.braceUntil,enemy.until,false)?'covered'
       :now<outing.braceAt?'recovering'
       :braceCoversCharge(now,now+braceWindowMs(outing.buckler),enemy.until,false)?'ready':'early'
      :enemy&&now<outing.braceAt?'recovering':undefined;
    const {collectorDial,...progress}=outing.progress;
    return {
      playerId,serverInstance:this.instance,sequence:++this.sequence,serverAt:now,
      room:outing.room,progress,maxHealth:trainingHealth(outing.training),weapon:outing.weapon,armor:outing.armor,oatcake:outing.oatcake,enemy:outing.enemy,
      ...(collectorDial?{collectorDial:dialProgress(collectorDial)}:{}),
      ...(outing.dialPending?{collectorDialPending:true as const}:{}),
      ...(outing.orchardSnacks>0?{orchardSnacks:outing.orchardSnacks}:{}),
      ...(outing.dressing?{fieldDressing:true as const}:{}),
      ...(outing.weapon==='repeater'?{magazine:settleRepeater(outing.magazine,now)}:{}),
      ...(defensiveCast(outing.weapon)?{maxMana:trainingMana(outing.training)}:{}),
      ...(outing.preparedSpell?{preparedSpell:outing.preparedSpell}:{}),
      ...(this.bindTarget(outing,feet,now)?{bindReady:true as const}:{}),
      ...(outing.wardUntil>now?{wardUntil:outing.wardUntil}:{}),
      ...(outing.armorCondition?{armorCondition:outing.armorCondition}:{}),
      ...(braceCue?{braceCue}:{}),
      ...(clear?{clearOfWarning:true as const}:{}),
      ...(strikeCue?{strikeCue}:{}),
      ...(outing.room===LOWER_ROOMS[1]&&outing.progress.collectorClaim?{collectorChallenge:{...outing.challenge,...(outing.salvagePending?{salvagePending:true as const}:{})}}:{}),
      encounter:outing.encounter,turn:outing.turn,collectorCounterUsed:outing.enemy?.id==='collector'&&outing.counterUsed,drawUntil:outing.draw?.until??null,
      drawResult:outing.drawResult,braced:outing.braceUntil>now,impact:outing.impact&&outing.impact.until>now?outing.impact:null,returnTo:outing.returnTo,
    };
  }
  private bindTarget(outing:Outing,feet:Point,now:number){
    const {room,enemy}=outing;
    if(outing.preparedSpell!=='bind'||!room||!enemy||enemy.id==='collector'||enemy.phase!=='windup'||now>=enemy.until)return;
    if(!insideTerritory(enemy.id,feet)||lowerStrikeContact(room,enemy,feet,'staff',outing.marks)!=='ready')return;
    return enemy;
  }
  private strikeCue(outing:Outing,feet:Point,now:number):LowerView['strikeCue']{
    const {room,enemy,weapon}=outing;
    if(!room||!enemy||outing.draw)return;
    if(!weapon)return 'unarmed';
    if(now<outing.strikeAt)return 'resetting';
    if(enemy.id==='collector'&&(enemy.phase!=='opening'||outing.counterUsed))return 'closed';
    return lowerStrikeContact(room,enemy,feet,weapon,outing.marks);
  }
  tickDue(playerId:string,position:TownPosition,now:number){
    const outing=this.outings.get(playerId);
    if(!outing||outing.room!==position.room||outing.enemy||outing.returnTo||outing.firstAid)return true;
    const last=outing.idleFeet,feet=position.position;
    if(!last||last.x!==feet.x||last.y!==feet.y)return true;
    if(outing.magazine.reloadAt!==null&&now>=outing.magazine.reloadAt||
      outing.impact&&outing.impact.until>now||now-outing.sentAt>=QUIET_VIEW_INTERVAL_MS)return true;
    // Keep the movement clock current so a newly engaged foe takes the same first step.
    outing.at=Math.max(outing.at,now);
    return false;
  }
  due(outing:Outing,now:number){
    const magazine=settleRepeater(outing.magazine,now);
    const reloaded=magazine!==outing.magazine;
    outing.magazine=magazine;
    if(!reloaded&&now-outing.sentAt<(outing.enemy || outing.impact && outing.impact.until>now?100:QUIET_VIEW_INTERVAL_MS))return false;
    outing.sentAt=now;
    return true;
  }
  async cross(playerId:string,position:TownPosition,next:TownPosition,portal:Stop,now:number){
    if(portal.id===DEPTHS_HATCH.id)return false;
    if(!isLowerRoom(position.room))return false;
    const outing=await this.get(playerId,position,now);
    if(portal.id===LIFT_TOP_ID&&!outing.progress.liftOpen)
      throw new LowerWorksDenied('The freight lift latch opens from below.');
    if(portal.id!==LIFT_BOTTOM_ID||outing.progress.liftOpen)return false;
    outing.progress=(await this.store.advance(playerId,outing.progress,{liftOpen:true},{position:next}))!.progress;
    return true;
  }
  private start(outing:Outing,id:LowerEnemyId){
    const config=LOWER_ENEMIES[id];
    outing.enemy={id,position:config.origin,phase:'chase',health:config.health,maxHealth:config.health,until:0,warning:null};
    outing.encounter=randomUUID();outing.turn=1;outing.beat=0;outing.counterUsed=false;
    outing.fightPractice=0;
    outing.strikeAt=0;outing.braceAt=0;outing.braceUntil=0;outing.wardUntil=0;outing.last=undefined;
    if(id==='collector'&&outing.challenge.status==='armed')outing.challenge.status='fighting';
  }
  private end(outing:Outing){
    outing.chaseFeet=undefined;
    outing.enemy=null;outing.encounter=null;outing.draw=null;outing.fightPractice=0;outing.braceUntil=0;outing.wardUntil=0;
    if(outing.challenge.status==='fighting')outing.challenge.status='ended';
  }
  private async recordDial(playerId:string,outing:Outing,fight:ObservedFight){
    const settled=await this.dial.record(playerId,fight);
    if(settled.status!=='recorded'||!settled.receipt)return '';
    outing.progress=settled.saved;
    outing.dialPending=undefined;
    this.awardChanged(playerId);
    if(settled.receipt.outcome==='drop'){
      return ' · Rare find: Blue Enamel Dial.';
    }
    if(settled.progress.status==='recovery-ready')return ' · Dial recovery is ready at the tray.';
    return ' · Collector recovery note recorded.';
  }
  private async strike(playerId:string,outing:Outing,feet:Point,weapon:FieldWeapon,now:number){
    const enemy=outing.enemy,room=outing.room;
    if(!enemy||!room)return {ok:false,message:'There is no enemy within reach.'};
    const damage=resolveLowerStrike(room,enemy,feet,weapon,outing.marks);
    if(enemy.id==='collector'&&(enemy.phase!=='opening'||outing.counterUsed))
      return {ok:false,message:'The Collector’s shell is closed. Wait for its next opening.'};
    if(!damage){
      const contact=lowerStrikeContact(room,enemy,feet,weapon,outing.marks);
      return {ok:false,message:contact==='too-close'?'Too close for the pike. Step back.':contact==='blocked'?'Something blocks the attack.':'Out of reach. Let it get closer.'};
    }
    const action=enemy.phase==='opening'?'counter':'strike';
    const earned=lowerContactPractice(outing.fightPractice,action);
    if(damage>=enemy.health){
      if(outing.challenge.status==='fighting'){
        let dialMessage='';
        const dial=outing.progress.collectorDial?dialProgress(outing.progress.collectorDial):undefined;
        const eligible=!dial||dial.status==='hunting'&&(dial.nextAt===null||now>=dial.nextAt);
        if(!outing.dialPending&&outing.encounter&&eligible){
          const fight={encounter:outing.encounter,at:now,kind:'rematch',won:true} as const;
          try{dialMessage=await this.recordDial(playerId,outing,fight);}
          catch{outing.dialPending=fight;dialMessage=' · Confirm your dial record at the tray before leaving.';}
        }
        const stocked=outing.progress.rematchSalvage?.ready===true;
        if(!stocked&&!outing.salvagePending&&collectorSalvageRemaining(outing.progress,now)===0){
          const rematchSalvage={ready:true,lastClaim:outing.progress.rematchSalvage?.lastClaim??null};
          try{
            outing.progress=(await this.store.advance(playerId,outing.progress,{rematchSalvage}))!.progress;
          }catch{
            // Keep the win on this floor if storage is interrupted. The tray can settle it directly.
            outing.salvagePending=true;
          }
        }
        outing.challenge.status='won';
        this.end(outing);
        outing.impact={kind:'clear',point:enemy.position,from:feet,weapon,until:now+570};
        const message=outing.salvagePending?'Rematch won · confirm salvage at the tray before leaving.':
          outing.progress.rematchSalvage?.ready?'Rematch won · 1 Scrap is ready at the salvage tray.':'Rematch won.';
        return {ok:true,message:message+dialMessage};
      }
      const saved=(await this.store.advance(playerId,outing.progress,{[clearedField(enemy.id)]:true},{training:{weapon,earned}}))!;
      outing.progress=saved.progress;
      const skill=saved.practice;
      const advance=skill&&skill.gained?(' '+WEAPON_SKILL_NAMES[weapon]+' +'+skill.gained+
        (weaponRank(skill.marks)>weaponRank(outing.marks)?' · Rank '+weaponRank(skill.marks)+'.':'.')):'';
      if(skill)outing.marks=skill.marks;
      if(skill?.gained)this.fieldChanged(playerId);
      this.end(outing);
      outing.impact={kind:'clear',point:enemy.position,from:feet,weapon,until:now+570};
      const cleared=enemy.id==='collector'?'The Collector is quiet. Its chest is unlocked.':
        enemy.id==='crawler'?'Valve crawler down. The Archive chest is unlocked.':'Filter mite down.';
      return {ok:true,message:practiceReport(cleared+advance,skill?.rewards??[])};
    }
    if(enemy.id==='collector')outing.counterUsed=true;
    if(outing.challenge.status!=='fighting')outing.fightPractice=earned;
    outing.enemy={...enemy,health:enemy.health-damage};
    outing.impact={kind:'strike',point:enemy.position,from:feet,weapon,until:now+360};
    return {ok:true,message:enemy.phase==='opening'?'Counter landed.':'Strike landed.'};
  }
  async tick(playerId:string,position:TownPosition,now:number){
    const outing=await this.get(playerId,position,now),room=outing.room;
    const elapsed=(now-outing.at)/1000;
    const dt=Math.min(.15,Math.max(0,elapsed));
    outing.at=Math.max(outing.at,now);
    if(!room)return outing;
    const feet=position.position;
    if(outing.enemy&&!insideTerritory(outing.enemy.id,feet))this.end(outing);
    if(!outing.enemy){
      const id=enemiesIn(room).find(candidate=>{
        const {origin,notice}=LOWER_ENEMIES[candidate];
        const eligible=!outing.progress[clearedField(candidate)]||candidate==='collector'&&outing.challenge.status==='armed';
        return eligible&&insideTerritory(candidate,feet)&&
          distance(feet,origin)<=notice&&clearSegment(room,feet,origin,LOWER_WORLDS[room]);
      });
      if(!id){
        outing.idleFeet={...feet};
        return outing;
      }
      outing.idleFeet=undefined;
      this.start(outing,id);
    }
    const enemy=outing.enemy!;
    const config=LOWER_ENEMIES[enemy.id];
    if(enemy.phase==='windup'&&now>=enemy.until){
      const warning=enemy.warning!;
      const hit=lowerThreat(room,feet,warning,enemy.id);
      // A brace absorbs a charge. The pressure ring rewards actually leaving its radius.
      const guarded=braceCoversCharge(outing.braceAt-BRACE_RECOVERY_MS,outing.braceUntil,enemy.until,warning.kind==='pressure');
      if(hit&&!guarded){
        const wake={room:LOWER_ROOMS[0],position:START};
        const prevention=defenseAgainst(outing.weapon,outing.wardUntil,enemy.until,warning.kind);
        const hit=await this.store.takeDamage(playerId,outing.progress,config.damage,trainingHealth(outing.training),position,wake,prevention,now);
        if(prevention)outing.wardUntil=0;
        outing.draw=null;
        outing.magazine=interruptRepeater(outing.magazine,enemy.until);
        outing.progress=hit.progress;
        outing.armor=hit.armor;
        outing.armorCondition=hit.condition??undefined;
        if(hit.changed)this.fieldChanged(playerId);
        if(hit.defeated){
          this.end(outing);
          outing.sentAt=-Infinity;
          if(hit.firstAid){
            outing.room=null;outing.firstAid=true;
            if(hit.dropped)this.awardChanged(playerId);
          }
          else{outing.room=LOWER_ROOMS[0];outing.returnTo=START;}
          return outing;
        }
        outing.impact={kind:prevention?'ward':'damage',point:feet,until:now+430};
      }else if(hit){
        outing.impact={kind:'blocked',point:feet,until:now+430};
      }
      // The brace has already absorbed the locked hit. Deflect the
      // charge to a clear shoulder so the defender can actually see the
      // opening. A long haft holds it further out than a short blade.
      let rest=enemy.position;
      if(warning.kind==='lunge'){
        rest=warning.target;
        if(hit&&guarded){
          const spacing=outing.weapon==='pike'?1.74:outing.weapon==='blade'?1.31:1.54;
          rest=rushLanding(warning.from,warning.target,feet,p=>
            insideTerritory(enemy.id,p)&&clearSegment(room,warning.from,p,LOWER_WORLDS[room])&&
            clearSegment(room,feet,p,LOWER_WORLDS[room]),spacing);
        }
      }
      outing.enemy={...enemy,position:rest,phase:'opening',until:now+config.opening,warning:null};
      outing.beat++;outing.counterUsed=false;outing.braceUntil=0;
    }else{
      const previous=elapsed>0&&elapsed<=.15?outing.chaseFeet:undefined;
      outing.enemy=advanceLowerEnemy(enemy,feet,now,dt,outing.beat,previous);
      outing.chaseFeet=enemy.id==='collector'&&outing.enemy.phase==='chase'?{...feet}:undefined;
    }
    if(outing.draw){
      const draw=outing.draw;
      const still=validDraw(draw.from,feet);
      if(!still||now>=draw.until){
        outing.draw=null;
        const result=still?await this.strike(playerId,outing,feet,'bow',now):
          {ok:false,message:'Bow draw canceled · stand still to shoot.'};
        outing.drawResult={id:draw.id,message:result.message};
        if(outing.last?.id===draw.id)outing.last={...outing.last,...result};
      }
    }
    return outing;
  }
  async input(playerId:string,position:TownPosition,input:LowerInput,now:number,connected:boolean):Promise<LowerReply>{
    const outing=await this.get(playerId,position,now);
    const reply=(ok:boolean,message:string,details:Pick<LowerReply,'replayed'|'stockChanged'>={}):LowerReply=>
      ({ok,message,view:this.view(playerId,outing,position.position,now),...details});
    const snackReceipt=outing.progress.orchardSnackReceipt;
    const salvage=outing.progress.rematchSalvage;
    const dressing=outing.progress.dressingReceipt;
    const recovery=outing.progress.recovery;
    if(input.kind==='recover-oatcake'||input.kind==='recover-field-dressing'){
      if(input.expectedPlayerId!==playerId)return reply(false,'The active resident changed. No supply was recovered.');
      const item=input.kind==='recover-field-dressing'?'field-dressing':'oatcake';
      const name=recoveryName(item);
      const destination=item==='oatcake'?'satchel':'Bag';
      if(item!==recoveryItem(recovery))return reply(false,'That supply is not in the field pack.');
      if(recovery?.id===input.dropId&&recovery.receipt===input.id)
        return reply(true,'Your '+name+' is already back in your '+destination+'.',{replayed:true});
      if(input.expectedRevision!==outing.progress.revision||recovery?.id!==input.dropId)
        return reply(false,'Your field report changed. Check it again.');
      if([snackReceipt?.id,salvage?.lastClaim?.id,dressing?.id,outing.progress.wardReceipt?.id,outing.progress.oatcakeReceipt,
        ...Object.values(LOWER_LOOT).map(chest=>outing.progress[chest.field])].includes(input.id))
        return reply(false,'That request belongs to another action.');
      const site=lowerRecoverySite(recovery,now);
      if(!site)return reply(false,'There is no field pack waiting for pickup.');
      if(!connected||position.room!==site.room||distance(site.stop.point,position.position)>1.4||
         !clearSegment(site.room,position.position,site.stop.point,LOWER_WORLDS[site.room]))
        return reply(false,site.expired?'Pick up your field pack at the lamplit bench.':
          item==='oatcake'?'Walk up to your dropped ration first.':'Walk up to your dropped field dressing first.');
      const saved=await this.store.recoverPack(playerId,outing.progress,site.room,input.id);
      if(!saved)return reply(false,item==='oatcake'?'Bring your field satchel before collecting the ration.':'The dressing could not be confirmed. Check your Journal.');
      outing.progress=saved;
      if(item==='oatcake')outing.oatcake=true;
      else outing.dressing=true;
      this.fieldChanged(playerId);
      this.awardChanged(playerId);
      return reply(true,'Your '+name+' is back in your '+destination+'. Still structurally sound.');
    }
    if(recovery?.receipt===input.id)return reply(false,'That request belongs to field pack recovery.');
    if(input.kind==='use-field-dressing'){
      if(input.expectedPlayerId!==playerId)return reply(false,'The active resident changed. No dressing was used.');
      const restored=(points:number)=>'Field dressing used · '+points+' Health restored.';
      if(dressing?.id===input.id)return reply(true,restored(dressing.healed),{replayed:true});
      if(!connected||!outing.room)return reply(false,'Use the dressing in a quiet Lower Pumpworks passage.');
      if(outing.enemy)return reply(false,'Leave the fight before applying a dressing.');
      if(input.expectedRevision!==outing.progress.revision)return reply(false,'Your Health changed. Check before applying the dressing.');
      if([snackReceipt?.id,salvage?.lastClaim?.id,outing.progress.wardReceipt?.id,outing.progress.oatcakeReceipt,
        ...Object.values(LOWER_LOOT).map(chest=>outing.progress[chest.field])].includes(input.id))
        return reply(false,'That request belongs to another action.');
      const before=outing.progress.health,health=Math.min(trainingHealth(outing.training),before+FIELD_DRESSING_HEAL);
      if(health===before)return reply(false,'Your Health is full. Keep the dressing.');
      if(!outing.dressing)return reply(false,'There is no field dressing in your Bag.');
      const saved=await this.store.useDressing(playerId,outing.progress,outing.room,health,{id:input.id,healed:health-before});
      if(!saved)return reply(false,'The dressing could not be confirmed. Check your Bag.');
      outing.progress=saved;
      outing.dressing=false;
      outing.impact={kind:'heal',point:position.position,until:now+520};
      this.fieldChanged(playerId);
      return reply(true,restored(health-before));
    }
    if(dressing?.id===input.id)return reply(false,'That request belongs to the field dressing.');

    if(input.kind==='collect-collector-dial'){
      const room=LOWER_ROOMS[1],tray=COLLECTOR_SALVAGE_TRAY.point;
      if(input.expectedPlayerId!==playerId)return reply(false,'The active resident changed.');
      if(outing.progress.collectorDial?.recovery?.request===input.id)return reply(true,'Dial already collected.',{replayed:true});
      if(!connected||position.room!==room||distance(position.position,tray)>1.4||
        !clearSegment(room,position.position,tray,LOWER_WORLDS[room]))
        return reply(false,'Walk to the salvage tray to recover the dial.');
      if(outing.enemy)return reply(false,'Step away from the fight before checking the dial.');
      if(input.expectedRevision!==outing.progress.revision)return reply(false,'The tray changed. Check it again.');
      if(outing.dialPending){
        try{
          const message=await this.recordDial(playerId,outing,outing.dialPending);
          outing.dialPending=undefined;
          return reply(true,message.replace(/^ · /,'')||'The dial record is current.');
        }catch{return reply(false,'The dial record was interrupted. Try again at the tray.');}
      }
      try{
        const result=await this.dial.recover(playerId,input.id,now,position);
        if(result.status!=='claimed')return reply(false,'There is no dial waiting to be recovered.');
        outing.progress=result.saved;
        if(!result.replayed)this.awardChanged(playerId);
        return reply(true,'Blue Enamel Dial collected from your recovery notes.',result.replayed?{replayed:true}:{});
      }catch{return reply(false,'The dial pickup was interrupted. Try again at the tray.');}
    }
    if(input.kind==='collect-rematch-salvage'){
      const room=LOWER_ROOMS[1],tray=COLLECTOR_SALVAGE_TRAY.point;
      if(input.expectedPlayerId!==playerId)return reply(false,'The active resident changed.');
      if(salvage?.lastClaim?.id===input.id)return reply(true,'Salvage already collected.',{replayed:true,stockChanged:true});
      if(!connected||position.room!==room||distance(position.position,tray)>1.4||
         !clearSegment(room,position.position,tray,LOWER_WORLDS[room]))
        return reply(false,'Walk to the salvage tray before collecting.');
      if(snackReceipt?.id===input.id||outing.progress.oatcakeReceipt===input.id||outing.progress.wardReceipt?.id===input.id||
        Object.values(LOWER_LOOT).some(award=>outing.progress[award.field]===input.id))
        return reply(false,'That request belongs to another action.');
      if(input.expectedRevision!==outing.progress.revision)return reply(false,'The salvage tray changed. Check it again.');
      if(!salvage?.ready&&!outing.salvagePending)return reply(false,'There is no Scrap waiting in the tray.');
      if(collectorSalvageRemaining(outing.progress,now)>0)return reply(false,'The town clock could not confirm this salvage yet.');
      if(outing.enemy)return reply(false,'Step away from the fight before collecting.');
      try{
        const saved=await this.store.advance(playerId,outing.progress,{
          rematchSalvage:{ready:false,lastClaim:{id:input.id,at:now}},
        },{salvage:{at:now}});
        if(!saved)return reply(false,'Free one material space in your Bag. The Scrap will wait.');
        outing.progress=saved.progress;
      }catch(error){
        if(error instanceof LowerSalvageBlocked)return reply(false,error.message);
        if(!outing.salvagePending)throw error;
        const recovered=await this.store.load(playerId).catch(()=>null);
        if(recovered&&recovered.revision>=outing.progress.revision){
          outing.progress=recovered;
          const current=recovered.rematchSalvage;
          if(current?.ready||collectorSalvageRemaining(recovered,now)>0)outing.salvagePending=undefined;
          if(current?.lastClaim?.id===input.id)return reply(true,'Salvage already collected.',{replayed:true,stockChanged:true});
        }
        return reply(false,'Salvage pickup was interrupted. Try the tray again before leaving.');
      }
      outing.salvagePending=undefined;
      return reply(true,'Salvage collected · 1 Scrap in your Bag.',{stockChanged:true});
    }
    if(salvage?.lastClaim?.id===input.id)return reply(false,'That request belongs to the salvage tray.');
    if(input.kind==='eat-orchard-snack'){
      if(!connected||!outing.room)return reply(false,'Enter the lower works to eat your orchard snack.');
      const restored=(points:number)=>'Orchard snack eaten · '+points+' Health restored.';
      if(snackReceipt?.id===input.id)return reply(true,restored(snackReceipt.healed),{replayed:true,stockChanged:true});
      if(outing.progress.oatcakeReceipt===input.id||outing.progress.wardReceipt?.id===input.id||
          Object.values(LOWER_LOOT).some(chest=>outing.progress[chest.field]===input.id)){
        return reply(false,'That request belongs to another action.');
      }
      if(input.expectedRevision!==outing.progress.revision)return reply(false,'Your Health changed. Check before eating.');
      if(outing.oatcake&&!input.chooseOrchard)return reply(false,'Use the oatcake in your satchel first.');
      if(orchardSnackRemaining(outing.progress,now)>0)return reply(false,'Give the last snack time to settle.');
      const before=outing.progress.health;
      const health=Math.min(trainingHealth(outing.training),before+ORCHARD_SNACK_HEAL);
      if(health===before)return reply(false,'Your Health is already full. Save the snack.');
      if(!outing.orchardSnacks)return reply(false,'There is no packed orchard snack in your Bag.');
      const saved=await this.store.eatOrchardSnack(playerId,outing.progress,outing.room,health,
        {id:input.id,at:now,healed:health-before});
      if(!saved)return reply(false,'The orchard snack could not be confirmed. Your Bag is unchanged.');
      outing.progress=saved.progress;
      outing.orchardSnacks=saved.orchardSnacks;
      outing.draw=null;
      outing.impact={kind:'heal',point:position.position,until:now+520};
      return reply(true,restored(health-before),{stockChanged:true});
    }
    if(snackReceipt?.id===input.id)return reply(false,'That request belongs to the orchard snack.');
    if(input.kind==='reload-repeater'){
      if(!connected||!outing.room||outing.weapon!=='repeater'||input.expectedPlayerId!==playerId)
        return reply(false,'Equip the repeater in the lower works before reloading.');
      if(outing.reloadReceipt===input.id)return reply(true,'That reload already started.',{replayed:true});
      const magazine=settleRepeater(outing.magazine,now);
      const loading=reloadRepeater(magazine,now);
      if(loading===magazine)return reply(false,magazine.reloadAt===null?'All three slots are loaded.':'Reloading.');
      outing.magazine=loading;
      outing.reloadReceipt=input.id;
      return reply(true,'Reloading · keep moving.');
    }
    if(input.kind==='rest'){
      if(position.room!==LOWER_ROOMS[0]||distance(position.position,LANDING_BENCH.point)>1.4||
        !clearSegment(LOWER_ROOMS[0],position.position,LANDING_BENCH.point,LOWER_WORLDS[LOWER_ROOMS[0]]))
        return reply(false,'Walk to the lamplit bench before resting.');
      const health=trainingHealth(outing.training),mana=trainingMana(outing.training);
      const needsMana=outing.progress.mana!==undefined&&outing.progress.mana<mana;
      if(outing.progress.health===health&&!needsMana)return reply(true,'Your health is already full.');
      outing.progress=(await this.store.advance(playerId,outing.progress,{health,...(needsMana?{mana}:{})}))!.progress;
      return reply(true,needsMana?'Rested · Health and Mana restored.':'Rested · health restored.');
    }
    if(input.kind==='ring-collector-bell'){
      const room=LOWER_ROOMS[1],bell=COLLECTOR_BELL.point;
      if(!connected||position.room!==room||distance(position.position,bell)>1.4||
        !clearSegment(room,position.position,bell,LOWER_WORLDS[room]))
        return reply(false,'Walk to the Collector bell before ringing.');
      if(!outing.progress.collectorClaim)return reply(false,'Collect the trophy before ringing for a rematch.');
      if(outing.bellReceipt?.id===input.id&&outing.bellReceipt.token===input.token)
        return reply(true,'That ring already counted.',{replayed:true});
      if(outing.challenge.token!==input.token||outing.bellReceipt?.id===input.id)
        return reply(false,'That bell request has expired. Inspect the bell again.');
      if(outing.challenge.status==='armed'||outing.challenge.status==='fighting'||outing.enemy)
        return reply(false,'The Collector is already waiting.');
      if(!outing.weapon)return reply(false,'Equip a field weapon before calling the Collector.');
      outing.challenge={token:randomUUID(),status:'armed'};
      outing.idleFeet=undefined;
      outing.bellReceipt={id:input.id,token:input.token};
      return reply(true,'The Collector is awake. Enter the chamber when ready.');
    }
    if(input.kind==='eat'){
      if(outing.progress.oatcakeReceipt===input.id)return reply(true,'Oatcake already eaten.',{replayed:true});
      if(outing.progress.wardReceipt?.id===input.id||Object.values(LOWER_LOOT).some(chest=>outing.progress[chest.field]===input.id))
        return reply(false,'That request belongs to a chest.');
      if(!connected||!outing.room)return reply(false,'Enter the lower works to use this field ration.');
      const before=outing.progress.health;
      if(before===trainingHealth(outing.training))return reply(false,'Your health is already full.');
      if(!outing.oatcake)return reply(false,'There is no oatcake in your field satchel.');
      const health=Math.min(trainingHealth(outing.training),before+OATCAKE_HEAL);
      const saved=await this.store.advance(playerId,outing.progress,{health,oatcakeReceipt:input.id},{eat:true});
      if(!saved)return reply(false,'There is no oatcake left in your field satchel.');
      outing.progress=saved.progress;
      outing.oatcake=false;
      outing.draw=null;
      outing.impact={kind:'heal',point:position.position,until:now+520};
      this.fieldChanged(playerId);
      return reply(true,'Oatcake eaten · '+(health-before)+' health restored.');
    }
    if(input.kind!=='combat')return this.claim(playerId,position,outing,input.kind,input.id,now,reply);
    const wardReceipt=outing.progress.wardReceipt;
    if(wardReceipt?.id===input.id){
      const spell=wardReceipt.spell??'ward';
      if(input.action===spell&&input.encounter===wardReceipt.encounter&&input.turn===wardReceipt.turn)
        return reply(true,spell==='bind'?'That Bind already counted.':'That Ward already counted.',{replayed:true});
      return reply(false,'That request belongs to another action.');
    }
    const request=JSON.stringify(input),last=outing.last;
    if(last?.id===input.id){
      if(last.request!==request)return reply(false,'That request belongs to another action.');
      return reply(last.ok,last.message,{replayed:true});
    }
    if(!connected||!outing.room||!outing.enemy||outing.encounter!==input.encounter||outing.turn!==input.turn)
      return reply(false,'That encounter has moved on. Try again from the current view.');
    outing.turn++;
    const finish=(ok:boolean,message:string)=>{
      outing.last={id:input.id,request,ok,message};
      return reply(ok,message);
    };
    if(input.action==='bind'){
      const target=this.bindTarget(outing,position.position,now);
      if(!target)return finish(false,'Bind needs a nearby mite or crawler that is winding up.');
      const mana=outing.progress.mana??trainingMana(outing.training);
      if(mana<BIND_MANA)return finish(false,'Need 2 Mana to Bind. Rest at the lamplit bench.');
      if(outing.progress.oatcakeReceipt===input.id||Object.values(LOWER_LOOT).some(chest=>outing.progress[chest.field]===input.id))
        return finish(false,'That request belongs to another action.');
      outing.progress=(await this.store.advance(playerId,outing.progress,{
        mana:mana-BIND_MANA,wardReceipt:{id:input.id,encounter:input.encounter,turn:input.turn,spell:'bind'},
      }))!.progress;
      outing.enemy={...target,phase:'opening',until:now+BIND_OPENING_MS,warning:null};
      outing.impact={kind:'bind',point:target.position,until:now+520};
      return finish(true,'Bind landed. Counter now.');
    }
    if(input.action==='ward'){
      if(outing.preparedSpell==='bind')return finish(false,'Bind is prepared. Prepare Ward at the dry bench.');
      const ability=defensiveCast(outing.weapon);
      if(!ability)return finish(false,'Equip a field staff to cast protection.');
      if(outing.wardUntil>now)return finish(false,'Your '+ability.name+' is already active.');
      const mana=outing.progress.mana??trainingMana(outing.training);
      if(mana<ability.mana)return finish(false,ability.mana===1?'Rest at the lamplit bench to restore Mana.':
        'Need 2 Mana to Ground. Rest at the lamplit bench or train Intelligence.');
      if(outing.progress.oatcakeReceipt===input.id||Object.values(LOWER_LOOT).some(chest=>outing.progress[chest.field]===input.id))
        return finish(false,'That request belongs to another action.');
      outing.progress=(await this.store.advance(playerId,outing.progress,{
        mana:mana-ability.mana,wardReceipt:{id:input.id,encounter:input.encounter,turn:input.turn},
      }))!.progress;
      outing.wardUntil=now+ability.duration;
      return finish(true,ability.name+' active for '+ability.duration/1000+' seconds · absorbs '+ability.prevention+' damage from the next '+
        (ability.target==='pressure'?'pressure burst.':'hit.'));
    }
    if(input.action==='brace'){
      if(now<outing.braceAt)return finish(false,'Brace is still recovering.');
      outing.braceUntil=now+braceWindowMs(outing.buckler);outing.braceAt=now+BRACE_RECOVERY_MS;outing.draw=null;
      outing.magazine=interruptRepeater(outing.magazine,now);
      return finish(true,outing.buckler?'Braced with your Wicket Buckler.':'Braced.');
    }
    const weapon=outing.weapon;
    if(!weapon)return finish(false,'Equip a field weapon at the survey locker before heading down.');
    if(now<outing.strikeAt||outing.draw)return finish(false,'Your weapon is still recovering.');
    const magazine=weapon==='repeater'?spendRepeaterRound(outing.magazine,now):outing.magazine;
    if(!magazine)return finish(false,outing.magazine.reloadAt!==null?'Reloading.':'Empty · reload the repeater.');
    outing.strikeAt=now+weaponRecovery(FIELD_WEAPONS[weapon].cooldown,outing.training);
    if(weapon==='bow'){
      outing.drawResult=null;
      outing.draw={id:input.id,from:position.position,until:now+Math.round(BOW_DRAW_SECONDS*1000)};
      return finish(true,'Hold still to draw your bow.');
    }
    const result=await this.strike(playerId,outing,position.position,weapon,now);
    outing.magazine=magazine;
    return finish(result.ok,result.message);
  }
  private async claim(playerId:string,position:TownPosition,outing:Outing,kind:LowerClaim,id:string,now:number,
    reply:(ok:boolean,message:string,details?:Pick<LowerReply,'replayed'|'stockChanged'>)=>LowerReply){
    const loot=LOWER_LOOT[kind],field=loot.field;
    if(outing.progress[field]===id)return reply(true,loot.name+' already collected.',{replayed:true,stockChanged:true});
    if(outing.progress[field])return reply(false,'You already collected this chest.');
    if(outing.progress.wardReceipt?.id===id||outing.progress.oatcakeReceipt===id||Object.values(LOWER_LOOT).some(award=>outing.progress[award.field]===id))
      return reply(false,'That request belongs to another action.');
    const world=LOWER_WORLDS[loot.room],chest=world.stops.find(stop=>stop.id===loot.stop)!;
    if(position.room!==loot.room||distance(position.position,chest.point)>1.4||!clearSegment(loot.room,position.position,chest.point,world))
      return reply(false,'Walk to the chest before opening it.');
    if(loot.guard&&!outing.progress[loot.guard])
      return reply(false,kind==='collector-reward'?'The Collector is guarding that chest.':
        kind==='mite-cache'?'Clear the Filter mite before checking its cache.':'The valve crawler is guarding that chest.');
    if(outing.enemy)return reply(false,'Step away from the fight before opening the chest.');
    const next=await this.store.advance(playerId,outing.progress,{[field]:id},{claim:{kind,at:now}});
    if(!next){
      const slots=Object.values(loot.stock).reduce<number>((total,each)=>total+each,0);
      if(kind==='mite-cache')return reply(false,'The key will wait until the town can save your collection.');
      return reply(false,kind==='tool-chest'?'Make room for 2 Scrap in your Bag. The chest will wait.':
        'Free '+slots+' material spaces in your Bag. The chest will wait.');
    }
    outing.progress=next.progress;
    const message=kind==='mite-cache'?'Filter Mite’s Spare Key added to your Journal. Valve-runner Helmet added to Gear.':kind==='tool-chest'?'Stores chest opened · 2 Scrap added to Bag.':loot.name+' opened · '+loot.reward+' collected.';
    const learned=kind==='collector-reward'?' Plate pattern learned. Training point earned. Open your Journal for Training.':
      kind==='archive-chest'?' Repeater pattern learned.':kind==='kiln-chest'?' Kiln Patchwork Screen pattern learned.':'';
    return reply(true,message+learned,{stockChanged:true});
  }

}
