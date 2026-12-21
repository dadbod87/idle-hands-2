import {lowerRecoverySchema} from './lower-recovery.ts';
import {FIELD_DRESSING_HEAL} from './field-dressing.ts';
import {repeaterMagazineSchema} from './hedgerow-repeater.ts';
import {z} from 'zod';
import {dialLedger} from './collector-dial.ts';
import {SNACK_CAP} from './orchard.ts';
import {armorConditionSchema} from './armor-condition.ts';
import {MAX_FIELD_HEALTH,MAX_FIELD_MANA} from './adventurer-attributes.ts';
import {FIELD_HEALTH} from './pumpworks.ts';
import {FIELD_WEAPON_IDS, fieldReach, FIELD_WEAPONS, BOW_STILL_RADIUS} from './field-weapons.ts';
import {LOWER_ROOMS, lowerMarker, LOWER_WORLDS, type LowerRoom} from './lower-pumpworks-room.ts';
import {learnedCounter} from './weapon-practice.ts';
import {clearSegment, type Point} from './world.ts';

const point=z.object({x:z.number().finite(),y:z.number().finite()}).strict();
const claimId=z.uuid().nullable();
export const ORCHARD_SNACK_HEAL=2;
export const ORCHARD_SNACK_RECOVERY_MS=5*60_000;
export const COLLECTOR_SALVAGE={
  name:'Salvage tray',reward:'1 Scrap',stock:{scrap:1,timber:0,supplies:0},recovery:24*60*60_000,
} as const;
const lowerProgressFields=z.object({
  version:z.literal(1),
  revision:z.number().int().min(0).max(1_000_000),
  health:z.number().int().min(1).max(MAX_FIELD_HEALTH),
  mana:z.number().int().min(0).max(MAX_FIELD_MANA).optional(),
  wardReceipt:z.object({spell:z.literal('bind').optional(),id:z.uuid(),encounter:z.uuid(),turn:z.number().int().positive().max(1_000_000)}).strict().optional(),
  miteCleared:z.boolean(),
  miteKeyClaim:claimId.optional(),
  toolClaim:claimId,
  liftOpen:z.boolean(),
  crawlerCleared:z.boolean().default(false),
  archiveClaim:claimId.default(null),
  oatcakeReceipt:claimId.default(null),
  recovery:lowerRecoverySchema.optional(),
  orchardSnackReceipt:z.object({
    id:z.uuid(),at:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER-ORCHARD_SNACK_RECOVERY_MS),
    healed:z.number().int().min(1).max(ORCHARD_SNACK_HEAL),
  }).strict().optional(),
  dressingReceipt:z.object({id:z.uuid(),healed:z.number().int().min(1).max(FIELD_DRESSING_HEAL)}).strict().optional(),
  kilnClaim:claimId.default(null),
  collectorCleared:z.boolean().default(false),
  collectorClaim:claimId.default(null),
  collectorDial:dialLedger.optional(),
  rematchSalvage:z.object({
    ready:z.boolean(),
    lastClaim:z.object({
      id:z.uuid(),at:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER-COLLECTOR_SALVAGE.recovery),
    }).strict().nullable(),
  }).strict().optional(),
}).strict();
const coherentClaims=(progress:z.infer<typeof lowerProgressFields>)=>{
  const claims=[progress.toolClaim,progress.miteKeyClaim,progress.archiveClaim,progress.kilnClaim,progress.collectorClaim,progress.oatcakeReceipt,progress.wardReceipt?.id,progress.orchardSnackReceipt?.id,progress.dressingReceipt?.id,progress.rematchSalvage?.lastClaim?.id,progress.recovery?.receipt].filter(Boolean);
  return (!progress.collectorClaim||progress.collectorCleared)&&(!progress.archiveClaim||progress.crawlerCleared)&&(!progress.miteKeyClaim||progress.miteCleared)
    &&(!progress.collectorDial||!!progress.collectorClaim)
    &&(!progress.rematchSalvage||!!progress.collectorClaim&&(progress.rematchSalvage.ready||!!progress.rematchSalvage.lastClaim))
    &&new Set(claims).size===claims.length;
};
export const lowerProgressSchema=lowerProgressFields.refine(coherentClaims);
const lowerViewProgress=lowerProgressFields.omit({collectorDial:true}).refine(coherentClaims);
export type LowerProgress=z.infer<typeof lowerProgressSchema>;
export function orchardSnackRemaining(progress:LowerProgress,now:number){
  const receipt=progress.orchardSnackReceipt;
  return receipt?Math.max(0,receipt.at+ORCHARD_SNACK_RECOVERY_MS-now):0;
}
export function collectorSalvageRemaining(progress:LowerProgress,now:number){
  const at=progress.rematchSalvage?.lastClaim?.at;
  return at===undefined?0:Math.max(0,at+COLLECTOR_SALVAGE.recovery-now);
}
export const freshLowerProgress=():LowerProgress=>({
  version:1,revision:0,health:FIELD_HEALTH,miteCleared:false,toolClaim:null,liftOpen:false,
  crawlerCleared:false,archiveClaim:null,oatcakeReceipt:null,kilnClaim:null,collectorCleared:false,collectorClaim:null,
});

export const LOWER_LOOT={
  'tool-chest':{field:'toolClaim',room:LOWER_ROOMS[0],stop:'depths-tool-chest',name:'Stores chest',
    stock:{scrap:2,timber:0,supplies:0},reward:'2 Scrap',guard:null},
  'mite-cache':{field:'miteKeyClaim',room:LOWER_ROOMS[0],stop:'depths-mite-cache',name:'Mite cache',
    stock:{scrap:0,timber:0,supplies:0},reward:'Filter Mite’s Spare Key',guard:'miteCleared'},
  'archive-chest':{field:'archiveClaim',room:LOWER_ROOMS[0],stop:'depths-archive-chest',name:'Archive chest',
    stock:{scrap:0,timber:0,supplies:1},reward:'1 Supplies and the Archive Waterline Chart',guard:'crawlerCleared'},
  'kiln-chest':{field:'kilnClaim',room:LOWER_ROOMS[1],stop:'depths-kiln-chest',name:'Kiln chest',
    stock:{scrap:0,timber:1,supplies:1},reward:'1 Timber and 1 Supplies',guard:null},
  'collector-reward':{field:'collectorClaim',room:LOWER_ROOMS[1],stop:'depths-collector-chest',name:'Collector’s chest',
    stock:{scrap:3,timber:0,supplies:2},reward:'3 Scrap, 2 Supplies and the Overdue Gauge',guard:'collectorCleared'},
} as const;
export type LowerClaim=keyof typeof LOWER_LOOT;
export const TOOL_LOOT=LOWER_LOOT['tool-chest'].stock;

const enemyId=z.enum(['mite','crawler','collector']);
export type LowerEnemyId=z.infer<typeof enemyId>;
export const LOWER_ENEMIES={
  mite:{
    name:'Filter mite',room:LOWER_ROOMS[0],origin:lowerMarker(LOWER_ROOMS[0],'mite')!.point,
    health:5,damage:2,windup:1300,opening:1450,chaseSpeed:2.35,notice:5.2,trigger:2.65,radius:.82,
    territory:{left:7,right:25,top:4,bottom:12.8},
  },
  crawler:{
    name:'Valve crawler',room:LOWER_ROOMS[0],origin:lowerMarker(LOWER_ROOMS[0],'crawler')!.point,
    health:8,damage:2,windup:1750,opening:1850,chaseSpeed:1.7,notice:5,trigger:2.9,radius:.88,
    territory:{left:47.1,right:51.65,top:19.1,bottom:28.6},
  },
  collector:{
    name:'The Collector',room:LOWER_ROOMS[1],origin:lowerMarker(LOWER_ROOMS[1],'collector')!.point,
    health:16,damage:3,windup:1600,opening:2250,chaseSpeed:1.85,notice:8.1,trigger:2.9,radius:1.05,
    territory:{left:34,right:51,top:6,bottom:18.5},
  },
} as const;
export const PRESSURE_RADIUS=3.05;
export const SWEEP_RADIUS=3.2;
export const SWEEP_HALF_ANGLE=Math.PI/3;
export const miteOrigin=LOWER_ENEMIES.mite.origin;
const COLLECTOR_HEALTH=LOWER_ENEMIES.collector.health;

const frameBase={id:z.uuid()};
export const lowerInputSchema=z.discriminatedUnion('kind',[
  z.object({...frameBase,kind:z.enum(['tool-chest','mite-cache','archive-chest','kiln-chest','collector-reward'])}).strict(),
  z.object({...frameBase,kind:z.literal('rest')}).strict(),
  z.object({...frameBase,kind:z.literal('reload-repeater'),expectedPlayerId:z.string().min(1).max(32)}).strict(),
  z.object({...frameBase,kind:z.literal('ring-collector-bell'),token:z.uuid()}).strict(),
  z.object({...frameBase,kind:z.enum(['collect-rematch-salvage','collect-collector-dial']),expectedPlayerId:z.string().min(1).max(32),
    expectedRevision:z.number().int().min(0).max(1_000_000)}).strict(),
  z.object({...frameBase,kind:z.literal('eat')}).strict(),
  z.object({...frameBase,kind:z.enum(['recover-oatcake','recover-field-dressing']),dropId:z.uuid(),expectedPlayerId:z.string().min(1).max(32),
    expectedRevision:z.number().int().min(0).max(1_000_000)}).strict(),
  z.object({...frameBase,kind:z.literal('eat-orchard-snack'),expectedPlayerId:z.string().min(1).max(32),chooseOrchard:z.literal(true).optional(),
    expectedRevision:z.number().int().min(0).max(1_000_000)}).strict(),
  z.object({...frameBase,kind:z.literal('use-field-dressing'),expectedPlayerId:z.string().min(1).max(32),
    expectedRevision:z.number().int().min(0).max(1_000_000)}).strict(),
  z.object({...frameBase,kind:z.literal('combat'),encounter:z.uuid(),turn:z.number().int().min(1).max(1_000_000),
    action:z.enum(['strike','brace','ward','bind'])}).strict(),
]);
export type LowerInput=z.infer<typeof lowerInputSchema>;
const warning=z.discriminatedUnion('kind',[
  z.object({kind:z.literal('lunge'),from:point,target:point}).strict(),
  z.object({kind:z.literal('pressure'),from:point}).strict(),
  z.object({kind:z.literal('sweep'),from:point,target:point}).strict(),
]);
export const lowerViewSchema=z.object({
  playerId:z.string(),serverInstance:z.uuid(),sequence:z.number().int().positive(),serverAt:z.number().int().nonnegative(),
  room:z.enum(LOWER_ROOMS).nullable(),encounter:z.uuid().nullable(),turn:z.number().int().positive(),
  progress:lowerViewProgress,collectorDial:z.discriminatedUnion('status',[
    z.object({status:z.literal('hunting'),notes:z.number().int().min(0).max(4),nextAt:z.number().int().nonnegative().nullable()}).strict(),
    z.object({status:z.literal('recovery-ready')}).strict(),
    z.object({status:z.literal('owned'),route:z.enum(['drop','recovery'])}).strict(),
  ]).optional(),
  collectorDialPending:z.literal(true).optional(),maxHealth:z.number().int().min(FIELD_HEALTH).max(MAX_FIELD_HEALTH).optional(),weapon:z.enum(FIELD_WEAPON_IDS).nullable(),armor:z.number().int().min(0).max(8),
  oatcake:z.boolean(),
  fieldDressing:z.literal(true).optional(),
  magazine:repeaterMagazineSchema.optional(),
  orchardSnacks:z.number().int().min(0).max(SNACK_CAP).optional(),
  maxMana:z.number().int().min(1).max(MAX_FIELD_MANA).optional(),
  preparedSpell:z.literal('bind').optional(),
  bindReady:z.literal(true).optional(),
  wardUntil:z.number().int().nonnegative().optional(),
  armorCondition:armorConditionSchema.shape.padded.unwrap().or(armorConditionSchema.shape.riveted.unwrap()).or(armorConditionSchema.shape.jerkin.unwrap()).or(armorConditionSchema.shape.plate.unwrap()).optional(),
  enemy:z.object({
    id:enemyId,position:point,phase:z.enum(['chase','windup','opening']),
    health:z.number().int().min(1).max(COLLECTOR_HEALTH),maxHealth:z.number().int().min(1).max(COLLECTOR_HEALTH),
    until:z.number().int().nonnegative(),warning:warning.nullable(),
  }).strict().nullable(),
  strikeCue:z.enum(['ready','out-of-range','too-close','blocked','closed','resetting','unarmed']).optional(),
  braceCue:z.enum(['early','ready','covered','recovering','pressure']).optional(),
  clearOfWarning:z.literal(true).optional(),
  collectorCounterUsed:z.boolean(),
  collectorChallenge:z.object({
    token:z.uuid(),status:z.enum(['available','armed','fighting','won','ended']),salvagePending:z.literal(true).optional(),
  }).strict().optional(),
  drawUntil:z.number().int().nonnegative().nullable(),braced:z.boolean(),
  drawResult:z.object({id:z.uuid(),message:z.string().max(300)}).strict().nullable(),
  impact:z.discriminatedUnion('kind',[
    z.object({kind:z.enum(['strike','clear']),point,from:point,weapon:z.enum(FIELD_WEAPON_IDS),until:z.number().int().nonnegative()}).strict(),
    z.object({kind:z.enum(['damage','blocked','heal','ward','bind']),point,until:z.number().int().nonnegative()}).strict(),
  ]).nullable(),
  returnTo:point.nullable(),
}).strict().refine(view=>view.progress.health<=(view.maxHealth??FIELD_HEALTH)&&
  (view.maxMana===undefined||view.progress.mana===undefined||view.progress.mana<=view.maxMana)&&
  (!view.preparedSpell||view.weapon==='staff')&&(!view.bindReady||view.preparedSpell==='bind'));
export type LowerView=z.infer<typeof lowerViewSchema>;
export type LowerEnemy=NonNullable<LowerView['enemy']>;
export type LowerWarning=NonNullable<LowerEnemy['warning']>;
export type LowerReply={ok:boolean;message:string;view:LowerView;replayed?:true;stockChanged?:true};

export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const occupants={
  [LOWER_ROOMS[0]]:['mite','crawler'],
  [LOWER_ROOMS[1]]:['collector'],
} as const satisfies Record<LowerRoom,readonly LowerEnemyId[]>;
export const enemiesIn=(room:LowerRoom):readonly LowerEnemyId[]=>occupants[room];
export const clearedField=(id:LowerEnemyId)=>({mite:'miteCleared',crawler:'crawlerCleared',collector:'collectorCleared'} as const)[id];
export function insideTerritory(id:LowerEnemyId,point:Point){
  const {left,right,top,bottom}=LOWER_ENEMIES[id].territory;
  return point.x>=left&&point.x<=right&&point.y>=top&&point.y<=bottom;
}

export function warningHits(feet:Point,warning:LowerWarning,radius:number){
  if(warning.kind==='pressure')return distance(feet,warning.from)<=PRESSURE_RADIUS;
  const {from,target}=warning;
  if(warning.kind==='sweep'){
    const reach=distance(feet,from);
    if(reach>SWEEP_RADIUS)return false;
    if(reach===0)return true;
    const aim=sweepHeading(from,target);
    return ((feet.x-from.x)*Math.cos(aim)+(feet.y-from.y)*Math.sin(aim))/reach>=Math.cos(SWEEP_HALF_ANGLE);
  }
  const dx=target.x-from.x,dy=target.y-from.y;
  const fraction=Math.max(0,Math.min(1,((feet.x-from.x)*dx+(feet.y-from.y)*dy)/Math.max(.0001,dx*dx+dy*dy)));
  return Math.hypot(feet.x-from.x-dx*fraction,feet.y-from.y-dy*fraction)<=radius;
}

// Use the same locked geometry and occlusion for the warning and impact.
export function lowerThreat(room:LowerRoom,feet:Point,warning:LowerWarning,id:LowerEnemyId){
  return warningHits(feet,warning,LOWER_ENEMIES[id].radius)&&
    clearSegment(room,warning.from,feet,LOWER_WORLDS[room]);
}

export function sweepHeading(from:Point,target:Point){
  return from.x===target.x&&from.y===target.y?Math.PI:Math.atan2(target.y-from.y,target.x-from.x);
}

// During pursuit the Collector can cut across a strafe. Only use observed
// lateral motion. A sudden reversal can wrong-foot it, and a direct retreat
// never grants it more speed or reach. Windups still lock to real feet.
function intercept(from:Point,feet:Point,prior:Point,dt:number,reach:number){
 const dx=feet.x-prior.x,dy=feet.y-prior.y;
 if(dt<=0||dt>.15||Math.hypot(dx,dy)>.95)return feet;
 const nx=(from.y-feet.y)/reach,ny=(feet.x-from.x)/reach;
 const lead=Math.max(-.85,Math.min(.85,(dx*nx+dy*ny)*.22/dt));
 const aim={x:feet.x+lead*nx,y:feet.y+lead*ny};
 return insideTerritory('collector',aim)&&clearSegment(LOWER_ROOMS[1],from,aim,LOWER_WORLDS[LOWER_ROOMS[1]])?aim:feet;
}
export function advanceLowerEnemy(enemy:LowerEnemy,feet:Point,now:number,dt:number,beat:number,prior?:Point):LowerEnemy{
  const config=LOWER_ENEMIES[enemy.id],room=config.room;
  if(enemy.phase==='windup'||enemy.phase==='opening'&&now<enemy.until)return enemy;
  const reach=distance(enemy.position,feet),clear=clearSegment(room,enemy.position,feet,LOWER_WORLDS[room]);
  const pressure=enemy.id==='collector'&&beat%2===1;
  if(reach<=(pressure?3.4:config.trigger)&&clear){
    const warning:LowerWarning=pressure?{kind:'pressure',from:enemy.position}:
      {kind:enemy.id==='crawler'?'sweep':'lunge',from:enemy.position,target:feet};
    return {...enemy,phase:'windup',until:now+config.windup,warning};
  }
  if(!clear||!reach)return {...enemy,phase:'chase',until:0,warning:null};
  const aim=enemy.id==='collector'&&prior?intercept(enemy.position,feet,prior,dt,reach):feet;
  const step=Math.min(config.chaseSpeed*dt,Math.max(0,reach-1.2))/distance(enemy.position,aim);
  const position={x:enemy.position.x+(aim.x-enemy.position.x)*step,y:enemy.position.y+(aim.y-enemy.position.y)*step};
  return {...enemy,position,phase:'chase',until:0,warning:null};
}

export function lowerStrikeContact(room:LowerRoom,enemy:LowerEnemy,feet:Point,weapon:NonNullable<LowerView['weapon']>,marks:number){
  const reach=fieldReach(weapon,distance(feet,enemy.position),marks);
  if(reach!=='ready')return reach;
  return clearSegment(room,feet,enemy.position,LOWER_WORLDS[room])?'ready':'blocked';
}

export function resolveLowerStrike(room:LowerRoom,enemy:LowerEnemy,feet:Point,weapon:NonNullable<LowerView['weapon']>,marks:number){
  if(lowerStrikeContact(room,enemy,feet,weapon,marks)!=='ready')return 0;
  const equipped=FIELD_WEAPONS[weapon];
  return enemy.phase==='opening'?equipped.counter+learnedCounter(marks):enemy.id==='collector'?0:equipped.damage;
}
export const validDraw=(from:Point,feet:Point)=>distance(from,feet)<=BOW_STILL_RADIUS;
