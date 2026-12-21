import {checkGlass,GLASS_ID,GLASS_READY,GLASS_STOP,glassProgress} from '../src/game/salt-glass.ts';
import {MARKS,TIDE_AWARDS,TIDE_MARKS} from '../src/game/quay.ts';
import type {BorderFinish} from '../src/game/garden-fence.ts';
import {lowerRecoverySchema,type LowerRecovery} from '../src/game/lower-recovery.ts';
import type {BriarVariant} from '../src/game/briar-hollow.ts';
import {KILN_SCREEN_ID,KILN_SCREEN_UNLOCK} from '../src/game/kiln-screen.ts';
import {ciderBatchSchema,type CiderBatch} from '../src/game/cider-court-batch.ts';
import {writeCiderBatch} from './cider-court-batch.ts';
import {applyCrewReading} from './river-crew.ts';
import {CREW_CARD,CREW_SIDES,RIVER_CREW_AWARD,canReadCrewGauge,riverCrewSchema,type RiverCrew} from '../src/game/river-crew.ts';
import {ALDER_ACTIONS,ALDER_RACK,alderJoinerySchema,emptyAlder,workAlder,type AlderJoinery} from '../src/game/alder-joinery.ts';
import {ANNEX_ACTIONS,ANNEX_STOPS,emptyAnnex,surveyAnnexSchema,workSurveyAnnex,type SurveyAnnex} from '../src/game/survey-annex.ts';
import {availableMarketExhibits,marketExhibitId,marketExhibitionSchema,type MarketExhibition} from '../src/game/market-exhibition.ts';
import {addMarketMaker,marketFairOpen,marketFairSchema,type MarketFair} from '../src/game/market-fair.ts';
import {MAKERS_RIBBON,MAKERS_RIBBON_AWARD,MARKET_PROOFS_REQUIRED,MARKET_SHELTER,marketProofs} from '../src/game/market-shelter.ts';
import {catalogApronProgress} from '../src/game/catalog-apron.ts';
import {BRIAR_PRINT_AWARD,BRIAR_WIN_AWARD,MOSSWARD_WIN_AWARD} from '../src/game/briar-print.ts';
import {BRIAR_HOLLOW} from '../src/game/briar-hollow-room.ts';
import {MOSSWALK_BOOTS,townMosswalkBoots} from '../src/game/mosswalk-boots.ts';
import {dialLedger,dialProgress,type CollectorDialSummary} from '../src/game/collector-dial.ts';
import {HOME_GUESTBOOK_STOP,homeGuestbookActionSchema,homeGuestbookSchema,type HomeGuestbook} from '../src/game/home-guestbook.ts';
import {updateHomeGuestbook} from './home-guestbook.ts';
import {supplyFavorCommandSchema} from '../src/game/supply-favors.ts';
import {applySupplyFavor,lockFavor,readFavorSender,readSupplyFavors} from './supply-favors.ts';
import {CANOPY_KIT_COST,addCourtKit,valleyCourtStateSchema,type ValleyCourtState} from '../src/game/valley-court.ts';
import {RIVER_RUNNER_ID,RIVER_RUNNER_UNLOCK} from '../src/game/river-reed-runner.ts';
import {TRELLIS_ID,TRELLIS_UNLOCK,POND_CHIME_ID,POND_CHIME_UNLOCK} from '../src/game/bench-furnishings.ts';
import {VALLEY_PRESS_AWARD,VALLEY_PRINT_STOP_ID} from '../src/game/valley-print.ts';
import {GRAFT_IDS,VALLEY_GRAFT_STOP_ID,VALLEY_GRAFTS,newValleyGraft,graftReady,valleyGraftSchema,type ValleyGraft} from '../src/game/valley-graft.ts';
import {isFieldRoute} from '../src/game/lower-pumpworks-room.ts';
import {SEWING_TABLE,type Tailoring} from '../src/game/tailoring.ts';
import {tailoringFromRow,writeTailoring} from './tailoring.ts';
import {MOSSBANK_AWARDS,SURVEY_ACTIONS,mossbankFromAwards,surveyMossbank,type SurveyAction,type SurveyPlace} from '../src/game/mossbank.ts';
import {INKMINT_STATIONS,inkmintSchema,type Inkmint} from '../src/game/nursery-inkmint.ts';
import {writeInkmint} from './nursery-inkmint.ts';
import {headwearName} from '../src/art/headwear.ts';
import {INKWOOD_HOOD,BRASS_VISOR,VALVE_HELMET,EARNED_HEADWEAR,ownsHeadwear,townHeadwear,type TownHeadwear} from '../src/game/earned-headwear.ts';
import {WINDOWSILL_STOP} from '../src/game/home-windowsill.ts';
import {glasshousePlantSchema,type GlasshousePlant} from '../src/game/glasshouse-plants.ts';
import {displayGlasshousePlant,keepGlasshousePlant} from './glasshouse-plants.ts';
import {fundGlasshouse} from './glasshouse.ts';
import {glasshouseView,glasshouseSnapshot,type GlasshouseSnapshot} from '../src/game/glasshouse.ts';
import { earnedNaturalist, HOME_DISPLAY_SLOTS, HOME_KEEPSAKES, HOME_KEEPSAKE_IDS, type HomeKeepsakeProjection } from '../src/game/home-keepsake.ts';
import { earnedFieldCertificate } from '../src/game/outing.ts';
import { privateOuting } from './outing.ts';
import {atParcelShelf,lockSnackParcel,readSnackShelf,snackCommandSchema,snackSlotHeld,writeSnackParcel} from './snack-shelf.ts';
import {completePondWatch,POND_WATCH,POND_WATCH_IDS,pondSubjects,recordPondWatch,sharedPondWatch,type PondWatch,type SharedPondWatch} from '../src/game/pond-watch.ts';
import {waterlinePin} from '../src/game/waterline-pin.ts';
import {applyRiverSurvey,riverActionSchema,RIVER_SPOTS,sharedRiverSurvey,type RiverSurvey,type SharedRiverSurvey} from '../src/game/river-survey.ts';
import {confirmOrchardAction,orchardSnapshot} from './orchard-command.ts';
import {orchardActionSchema,type OrchardPantry} from '../src/game/orchard.ts';
import{readSnapshotRows,type SnapshotRows}from'./snapshot-rows.ts';
import{outingAction}from'./outing.ts';
import{outingSchema,createOuting,type OutingState}from'../src/game/outing.ts';
import{validPublicHouse,liveHousingAccount}from'../src/game/live-housing.ts';
import{housingWorld}from'../src/game/housing-world.ts';
import{housingAction,privateHousing}from'./housing.ts';
import{type Occupant,emptyYard}from'../src/design/housing-contract.ts';
import {cafePublic,type CafePublicState} from '../src/game/cafe-public.ts';
import {cafeProjectSchema,createCafeProject,serveCafeCandidate,type CafeProject} from '../src/game/cafe-candidate.ts';
/** Current shared store. server/store.ts remains the frozen v5 compatibility reference. */
import{addressForPlot,frontForPlot,districtExists,positionContextValid,TOWN_GATE,HOME_SITE_PREFIX}from'../src/game/neighborhood.ts';
import {HOME_SLOTS,homeAllocation,homeAllocationValid,isCurrentHomeLayout,applyHomeArrangement,type HomeLayout} from '../src/game/live-home-layout.ts';
import {collectionGrant,type CollectionGrant} from '../src/game/collection-receipt.ts';
import {commissionActionSchema,commissionLocation,MOTIFS,type LetterboxMotif} from '../src/game/commission.ts';
import {carpentryActionSchema,carpentryActionLocations,CARPENTRY_RULES,type NoticeboardState} from '../src/game/carpentry.ts';
import {surveyId} from '../src/game/fieldwork.ts';
import {gardenActionSchema,gardenActionLocations,MARKER_IDS,type MarkerId} from '../src/game/garden.ts';
import { createHash } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { z } from 'zod';
import { applyWorkshop, createWorkshop, loadWorkshop, questStep, PROP_IDS, PLACEMENT_SLOTS, type WorkshopState } from '../src/game/live-workshop.ts';
import {clearSegment, canStand, worlds, INKWOOD_GLASSHOUSE, TRAIL_LANDMARK_IDS, type Point, type Room } from '../src/game/world.ts';
import { PLOT_CLAIM_KITS, PLOT_UPGRADE_KITS, MAINTENANCE_MS, MAINTENANCE_COST, BRIDGE_BUILD_MS, TRAIL_PENNANT_AWARD } from '../src/game/town-rules.ts';

export type TownPosition = { room: Room; position: Point; homePlotId?: string; districtId?:string };
export type TownPlot = { fenceFinish?:BorderFinish; birdBox?:true; id: string; ownerId: string; ownerName: string; level: 1 | 2; placements: WorkshopState['placements'];workroomPlacements:HomeLayout['workroomPlacements']; pennantOwned:boolean;letterboxMotif:LetterboxMotif|null;planId?:string|null;yard?:ReturnType<typeof emptyYard>;construction?:string|null;housingRevision?:number;keepsake?:HomeKeepsakeProjection['keepsake'];wallDisplay?:HomeKeepsakeProjection['wallDisplay'];workroomDisplay?:HomeKeepsakeProjection['workroomDisplay'];windowsillPlant?:GlasshousePlant;windowsillStriped?:true };
export type MaintenanceLesson={startedAt:number|null;readyAt:number|null;completed:boolean;redeemed:boolean;route:'construction'|'upkeep'|null;legacySatisfied:boolean};
export type TownSnapshot = {
  collectorGaugeOwned?:true;
  archiveChartOwned?:true;
  kilnScreenPattern?:true;
  filterMiteKeyOwned?:true;
  incomingFavorUntil?:number;
  collectorDial?:CollectorDialSummary;
  valleyGraft?:ValleyGraft;
  valleyCourt?:ValleyCourtState;
  ciderBatch?:CiderBatch;
  marketFair?:MarketFair;
  riverCrew?:RiverCrew;
  surveyAnnex?:SurveyAnnex;
  alderJoinery?:AlderJoinery;
  marketExhibition?:MarketExhibition;
  homeGuestbook?:HomeGuestbook;
  glasshouse?:GlasshouseSnapshot;
  glasshousePlant?:GlasshousePlant;
  inkmint?:Inkmint;
  plantWindowsill?:true;
  outing:OutingState;
  orchard?: OrchardPantry | 'unavailable' | null;
  riverSurvey?: SharedRiverSurvey;
  pondWatch?: SharedPondWatch;
  lowerRecovery?:LowerRecovery;
  housingSites:Array<{plotId:string;ownerId:string;ownerName:string;phase:'building'|'ready'}>;housing:Awaited<ReturnType<typeof privateHousing>>;cafe:CafePublicState;
  playerId: string; name: string; workshop: WorkshopState; position: TownPosition;
  quest: { contentVersion: 1; awarded: string[] };
  bridge: { contributed: number; target: number; restored: boolean;phase:'collecting'|'building'|'open';startedAt:number|null;readyAt:number|null;openedAt:number|null;grandfathered:boolean };
  projectJournal:Array<{id:string;kind:'opened'|'grandfathered';effectiveAt:number|null;recordedAt:number}>;
  trail:{stamps:string[];pennantOwned:boolean};
  headwear?:TownHeadwear;
  mosswalkBoots?:ReturnType<typeof townMosswalkBoots>;
  tailoring?:Tailoring|null;
  plot: TownPlot | null; plots: TownPlot[];
  noticeboard:NoticeboardState;
  commissionTown:{styles:Array<{ownerId:string;ownerName:string;motif:LetterboxMotif}>};
  gardenTown:{credits:number;target:6;markers:Array<{ownerId:string;ownerName:string;marker:MarkerId}>};
  lesson:MaintenanceLesson; lessonQuote:{route:'construction'|'upkeep';expectedBridgeContributed:number};
  seasonKey: string; scores: { playerId: string; name: string; points: number }[]; serverTime: number;
};
export type TownResult = { ok: boolean; message: string; replayed: boolean; revision: number; snapshot: TownSnapshot; publicChanged?:boolean;favorPeerId?:string;favorStockChanged?:true;collection?:CollectionGrant;teapotAwarded?:boolean };
type Receipt = Omit<TownResult, 'snapshot' | 'replayed'>;
type PlayerRow = { id: string; name: string; workshop: WorkshopState; position: TownPosition; quest_content_version: number; orchard:unknown; river_survey:unknown; pond_watch:unknown; worn_headwear:unknown;worn_mosswalk_boots:boolean;valley_graft:unknown };
const idSchema = z.string().regex(/^[a-zA-Z0-9:_-]{1,80}$/);
const base = { id: idSchema, expectedRevision: z.number().int().min(0).max(1_000_000) };
const slotSchema = z.enum(HOME_SLOTS.map(s => s.id) as [string, ...string[]]);
const valleyCourtCommandSchema=z.object({...base,kind:z.literal('valley-court')}).strict();
const ciderCommandSchema=z.discriminatedUnion('kind',[
 z.object({...base,kind:z.literal('cider-press'),expectedPlayerId:idSchema,expectedBatchId:z.uuid().nullable()}).strict(),
 z.object({...base,kind:z.literal('cider-collect'),expectedPlayerId:idSchema,expectedBatchId:z.uuid()}).strict(),
]);
const valleyPressCommandSchema=z.object({...base,kind:z.literal('valley-press')}).strict();
const marketRibbonCommandSchema=z.object({
 ...base,kind:z.literal('claim-makers-ribbon'),expectedPlayerId:z.string().min(1).max(32),
}).strict();
const valleyGraftCommandSchema=z.object({...base,kind:z.literal('valley-graft'),variety:z.enum(GRAFT_IDS)}).strict();
const glassBase={...base,kind:z.literal('salt-glass'),expectedPlayerId:idSchema};
const glassCommandSchema=z.union([
 z.object({...glassBase,step:z.enum(['amber','sea'])}).strict(),
 z.object({...glassBase,step:z.literal('shade'),turns:z.array(z.number().int().min(0).max(3)).length(4)}).strict()
]);
const quayCommandSchema=z.object({
 ...base,kind:z.literal('quay-mark'),mark:z.enum(MARKS),expectedPlayerId:idSchema,
}).strict();
const mossbankCommandSchema=z.object({
 ...base,
 kind:z.literal('mossbank-survey'),action:z.enum(SURVEY_ACTIONS),
}).strict();
const mossbankStation:Record<SurveyAction,SurveyPlace>={
 join:'mossbank-mill',windrow:'mossbank-windrow',flume:'mossbank-flume',finish:'mossbank-mill',
};
const specialSchema = z.discriminatedUnion('kind', [
  z.object({ ...base, kind: z.literal('contribute') }).strict(),
  z.object({...base,kind:z.literal('stamp-trail'),landmarkId:z.enum(TRAIL_LANDMARK_IDS)}).strict(),
  z.object({...base,kind:z.literal('wear-mosswalk-boots'),wear:z.boolean(),expectedPlayerId:z.string().min(1).max(32)}).strict(),
  z.object({...base,kind:z.literal('wear-headwear'),item:z.enum(EARNED_HEADWEAR).nullable()}).strict(),
  z.object({...base,kind:z.literal('enter-neighborhood'),districtId:z.string().regex(/^[1-9][0-9]{0,17}$/)}).strict(),
  z.object({ ...base, kind: z.literal('enter-home'), plotId:z.string().regex(/^[1-9][0-9]{0,17}$/) }).strict(),
  z.object({ ...base, kind:z.literal('start-lesson'), route:z.enum(['construction','upkeep']),expectedBridgeContributed:z.number().int().min(0).max(3) }).strict(),
  z.object({ ...base, kind:z.literal('complete-lesson') }).strict(),
  z.object({ ...base, kind:z.literal('redeem-lesson'),route:z.enum(['construction','upkeep']),expectedBridgeContributed:z.number().int().min(0).max(3) }).strict(),
  z.object({ ...base, kind: z.literal('claim-plot') }).strict(),
  z.object({ ...base, kind: z.literal('upgrade-plot'), plotId: z.string().regex(/^[1-9][0-9]{0,17}$/) }).strict(),
  z.object({...base,kind:z.literal('display-home-keepsake'),plotId:z.string().regex(/^[1-9][0-9]{0,17}$/),keepsake:z.enum(HOME_KEEPSAKE_IDS).nullable(),slot:z.enum(HOME_DISPLAY_SLOTS).optional()}).strict(),
  z.object({ ...base, kind: z.literal('edit-plot'), plotId: z.string().regex(/^[1-9][0-9]{0,17}$/), action: z.enum(['place', 'remove']), slot: slotSchema, prop: z.enum(PROP_IDS).optional(), fromSlot: slotSchema.optional() }).strict()
]);
const pondWatchCommandSchema=z.object({...base,kind:z.literal('pond-watch'),expectedPlayerId:idSchema,
 observation:z.enum(POND_WATCH_IDS),choice:z.enum(pondSubjects)}).strict();
const wearWaterlinePinSchema=z.object({...base,kind:z.literal('wear-waterline-pin'),expectedPlayerId:idSchema,wear:z.boolean()}).strict();
const riverCommandSchema=z.object({...base,kind:z.literal('river-survey'),expectedPlayerId:idSchema,action:riverActionSchema}).strict();
const orchardCommandSchema = z.object({...base,kind:z.literal('orchard'),expectedPlayerId:idSchema,action:orchardActionSchema}).strict();
const homeGuestbookCommandSchema=z.object({
 ...base,kind:z.literal('home-guestbook'),plotId:z.string().regex(/^[1-9][0-9]{0,17}$/),
 expectedPlayerId:z.string().regex(/^[A-Za-z0-9_-]{1,32}$/),action:homeGuestbookActionSchema,
}).strict();
const envelopeSchema = z.object({ ...base, kind: z.string().max(30) }).passthrough();
async function ownsCollectorDial(client:PoolClient,playerId:string){
 const {rows}=await client.query<{dial:unknown}>(
  "select progress->'collectorDial' as dial from ih2.lower_pumpworks_outings where player_id=$1 and progress->>'collectorClaim' is not null",[playerId],
 );
 const ledger=dialLedger.safeParse(rows[0]?.dial);
 return ledger.success&&dialProgress(ledger.data).status==='owned';
}

const initialPosition: TownPosition = { room: 'square', position: { x: 24, y: 25 } };
function emptyPlacements(): WorkshopState['placements'] { return Object.fromEntries(PLACEMENT_SLOTS.map(s => [s.id, null])) as WorkshopState['placements']; }
function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => JSON.stringify(k) + ':' + canonical(v)).join(',') + '}';
  return JSON.stringify(value);
}
function hash(value: unknown): string { return createHash('sha256').update(canonical(value)).digest('hex'); }
export function isHome(room:Room):boolean{return room==='home'||room==='home-expanded';}
function validPosition(value:TownPosition):boolean{return !!worlds[value.room]&&canStand(value.room,value.position,(isFieldRoute(value.room)||value.room==='lodging'||value.room==='hidden-valley')?worlds[value.room]:undefined)&&positionContextValid(value);}
export function canonicalHomePosition(value:TownPosition,plots:TownPlot[],options?:{allowFirstAidRoom:boolean}):TownPosition{
 if(!positionContextValid(value)||value.room==='lodging'&&!options?.allowFirstAidRoom||
   (value.room==='lodging'||value.room==='hidden-valley')&&!validPosition(value))throw new Error('Invalid durable room context.');
 if(value.room==='neighborhood'&&!districtExists(value.districtId!,plots))throw new Error('Unknown durable neighborhood.');
 if(!isHome(value.room))return value;
 const plot=plots.find(p=>p.id===value.homePlotId);
 if(!plot)return {room:'square',position:{x:30,y:35.5}};
 const room=plot.level===2?'home-expanded':'home';return {room,homePlotId:plot.id,...(value.districtId?{districtId:addressForPlot(plot.id).block}:{}),position:canStand(room,value.position)?value.position:{x:9,y:11}};
}
function near(p: TownPosition, room: Room, stopId: string): boolean {
  const stop = worlds[room].stops.find(s => s.id === stopId);
  return !!stop && p.room === room && Math.hypot(p.position.x - stop.point.x, p.position.y - stop.point.y) <= 1.4;
}
// A UTC date identifying the Friday 16:00 America/Los_Angeles season. No DB session timezone dependency.
export function seasonKey(now: number): string {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)!.value;
  const day = Date.UTC(Number(get('year')), Number(get('month')) - 1, Number(get('day')));
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  let back = (weekday - 5 + 7) % 7;
  if (back === 0 && Number(get('hour')) < 16) back = 7;
  return new Date(day - back * 86400_000).toISOString().slice(0, 10);
}

/** Trusted server boundary only. Caller authenticates synthetic identity and validates movement/rate before execute. */
export class GlasshouseClosed extends Error {}
export class MossbankClosed extends Error {}
export class HiddenValleyClosed extends Error {}

export class TownStore {
  readonly pool: Pool;
  private now: () => number;private occupants:()=>readonly Occupant[];private roster?:ReadonlySet<string>;private crewPosition?:(id:string)=>TownPosition|null;
  constructor(pool: Pool, options: { now?: () => number;occupants?:()=>readonly Occupant[]; roster?:readonly string[];crewPosition?:(id:string)=>TownPosition|null } = {}) { this.crewPosition=options.crewPosition;this.roster=options.roster?new Set(options.roster):undefined;this.pool = pool; this.now = options.now ?? Date.now;this.occupants=options.occupants??(()=>[]); }
  private clock(): number {
    const now = this.now();
    if (!Number.isSafeInteger(now) || now < 0 || now > Number.MAX_SAFE_INTEGER - 86400_000) throw new Error('Invalid server clock.');
    return now;
  }
  async ensurePlayer(id: string, name = id, confirmedPosition?: () => TownPosition | undefined, arrival:TownPosition=initialPosition): Promise<TownSnapshot> {
    idSchema.parse(id); if (!name || name.length > 40) throw new Error('Invalid synthetic player name.');
    const now = this.clock();
    await this.pool.query('insert into ih2.players(id,name,workshop,position) values($1,$2,$3,$4) on conflict(id) do nothing', [id, name, createWorkshop(now), arrival]);
    await this.pool.query('insert into ih2.maintenance_lessons(player_id) values($1) on conflict do nothing',[id]);
    return this.snapshot(id,confirmedPosition);
  }
  private readState(row: PlayerRow, now: number): WorkshopState {
    const parsed = loadWorkshop(row.workshop, now);
    if (parsed.recovered) throw new Error('Stored workshop failed validation. Progress was not replaced.');
    return parsed.state;
  }
  async hasBriarWin(id:string){
    const result=await this.pool.query('select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',
      [id,BRIAR_WIN_AWARD]);
    return result.rowCount===1;
  }
  async recordBriarWin(id:string,variant?:BriarVariant){
    const result=await this.pool.query(
      'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing returning quest_id',
      [id,variant==='mossward'?MOSSWARD_WIN_AWARD:BRIAR_WIN_AWARD],
    );
    return result.rowCount===1;
  }
  async saveBriarPrint(id:string){
    const result=await this.pool.query<{eligible:boolean;first_print:boolean}>(`
      with eligible as (
        select 1 from ih2.quest_awards where player_id=$1 and quest_id in ($2,$3)
      ), printed as (
        insert into ih2.quest_awards(player_id,quest_id,content_version)
          select $1,$3,1 where exists(select 1 from eligible)
        on conflict do nothing returning quest_id
      )
      select exists(select 1 from eligible) as eligible,exists(select 1 from printed) as first_print
    `,[id,BRIAR_WIN_AWARD,BRIAR_PRINT_AWARD]);
    return {eligible:result.rows[0]!.eligible,firstPrint:result.rows[0]!.first_print};
  }
  async savePosition(id: string, position: TownPosition): Promise<void> {
    // The only durable first-aid arrival is the field transaction that settles defeat.
    if (position.room==='lodging'||!(positionContextValid(position)&&(position.room==='neighborhood'?canStand(position.room,position.position,housingWorld((await this.pool.query('select id::text,plan_id as "planId" from ih2.plots')).rows,position.districtId!)):validPosition(position)))) throw new Error('Invalid server-validated position.');
    if((position.room==='trail'||position.room==='mossbank'||position.room==='quay'||position.room===BRIAR_HOLLOW)&&(await this.snapshot(id)).bridge.phase!=='open'){
      if(position.room==='mossbank'||position.room==='quay')throw new MossbankClosed('The restored Inkwood bridge leads to Mossbank.');
      throw new Error('The trail is not open.');
    }
    if(position.room==='hidden-valley'){
      const {rows}=await this.pool.query(`select phase='open' and exists(
        select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2
      ) as allowed from ih2.bridge where id=1`,[id,MOSSBANK_AWARDS.finish]);
      if(rows[0]?.allowed!==true)throw new HiddenValleyClosed('Finish Wren’s Mossbank survey before taking the ridge road.');
    }
    if(position.room==='glasshouse'&&!(await this.glasshouseOpen()))throw new GlasshouseClosed('The Glasshouse is still closed.');
    if(isHome(position.room)){const plot=(await this.pool.query('select level from ih2.plots where id=$1',[position.homePlotId])).rows[0];if(!plot||(plot.level===2?'home-expanded':'home')!==position.room)throw new Error('Home instance is not valid.');}
    await this.pool.query('update ih2.players set position=$2,updated_at=now() where id=$1', [id, position]);
  }
  private async glasshouseOpen():Promise<boolean>{
    const row=(await this.pool.query('select state from ih2.glasshouse_project where id=1')).rows[0];
    return glasshouseView(row?.state,this.clock())?.phase==='open';
  }
  private async settleBridge(client:PoolClient,now:number,includeCafe=true){
    const opened=await client.query("update ih2.bridge set phase='open',opened_at=ready_at where id=1 and phase='building' and ready_at<=$1 returning ready_at",[now]);
    await client.query("update ih2.noticeboard set phase='open',opened_at=ready_at where id=1 and phase='installing' and ready_at<=$1",[now]);
    if(opened.rows.length)await client.query("insert into ih2.project_events(id,kind,effective_at,recorded_at) values('bridge-opened-v2','opened',$1,$2) on conflict do nothing",[opened.rows[0].ready_at,now]);
    if(includeCafe)await client.query("update ih2.cafe_project set opened_at=ready_at,observed_at=greatest(observed_at,$1) where id=1 and ready_at<=$1 and opened_at is null",[now]);
  }
  private async fundBridge(client:PoolClient,now:number){
    await client.query("update ih2.bridge set contributed=contributed+1,phase=case when contributed+1=target then 'building' else phase end,started_at=case when contributed+1=target then $1 else started_at end,ready_at=case when contributed+1=target then $1+$2 else ready_at end where id=1",[now,BRIDGE_BUILD_MS]);
  }
  private async readSnapshot(client: PoolClient, id: string, now: number, confirmedPosition?: () => TownPosition | undefined): Promise<TownSnapshot> {
    const data=await readSnapshotRows(client,id,now,seasonKey(now));
    if(!data)throw new Error('Unknown synthetic player.');
    return this.snapshotFromRows(data,now,confirmedPosition);
  }
  private snapshotFromRows(data:SnapshotRows,now:number,confirmedPosition?:()=>TownPosition|undefined):TownSnapshot {
    const player=data.player,id=player.id,key=seasonKey(now);
    const plots:TownPlot[] = data.plots.map(p => ({ ...(p.fence_finish?{fenceFinish:p.fence_finish}:{}), ...(p.mounted_bird_box?{birdBox:true as const}:{}),id:p.id,ownerId:p.owner_id,ownerName:p.name,level:p.level as 1|2,placements:p.placements,workroomPlacements:p.workroom_placements,pennantOwned:p.pennant_owned,planId:p.plan_id,yard:p.yard,housingRevision:p.housing_revision,letterboxMotif:(MOTIFS as readonly unknown[]).includes(p.letterbox_motif)?p.letterbox_motif as LetterboxMotif:null }));
    const position=canonicalHomePosition(confirmedPosition?.()??player.position,plots,{allowFirstAidRoom:true});
    const visited=isHome(position.room)?plots.find(p=>p.id===position.homePlotId):undefined;
    const projection=data.plots.find(p=>p.id===visited?.id);
    const displayed=projection?.keepsake;
    if(visited&&displayed==='naturalist')visited.keepsake=displayed;
    if(visited&&displayed&&displayed!=='naturalist')visited.wallDisplay=displayed;
    if(visited?.level===2&&projection?.workroom_keepsake)visited.workroomDisplay=projection.workroom_keepsake;

    const visiblePlant=z.object({plant:glasshousePlantSchema,striped:z.boolean()}).safeParse(projection?.windowsill_plant);
    if(visited&&visiblePlant.success){
      visited.windowsillPlant=visiblePlant.data.plant;
      if(visiblePlant.data.striped)visited.windowsillStriped=true;
    }
    if(plots.some(p=>!validPublicHouse(p)))throw new Error('Stored home layout failed validation. Progress was not replaced.');
    const guestbook=homeGuestbookSchema.safeParse(data.home_guestbook);
    const homeGuestbook=guestbook.success&&guestbook.data.plotId===visited?.id?guestbook.data:undefined;
    const bridgeRow = data.bridge;
    // Explicit projection only: never select other residents' private garden JSON.
    const displayRows=data.display_rows;
    const gardenTown:TownSnapshot['gardenTown']={credits:bridgeRow.welcome_credits,target:6,markers:displayRows.filter(row=>(MARKER_IDS as readonly unknown[]).includes(row.marker)).map(row=>({ownerId:row.id,ownerName:row.name,marker:row.marker as MarkerId}))};
    const commissionTown:TownSnapshot['commissionTown']={styles:displayRows.filter(row=>(MOTIFS as readonly unknown[]).includes(row.motif)).map(row=>({ownerId:row.id,ownerName:row.name,motif:row.motif as LetterboxMotif}))};
    const awarded = data.awards.map(r => r.quest_id);
    const valleyGraft=player.valley_graft==null?null:valleyGraftSchema.parse(player.valley_graft);
    const valleyCourt=data.valley_court==null?null:valleyCourtStateSchema.parse(data.valley_court);
    const marketFair=marketFairSchema.parse(data.market_fair);
    const ciderBatch=position.room==='hidden-valley'&&data.cider_batch!=null?ciderBatchSchema.parse(data.cider_batch):undefined;
    const riverCrewRead=riverCrewSchema.parse(data.river_crew);
    const riverCrew=riverCrewRead.own==='unrecorded'&&riverCrewRead.hold===null?undefined:riverCrewRead;
    const alderJoinery=data.alder_joinery==null?undefined:alderJoinerySchema.parse(data.alder_joinery);
    const surveyAnnex=data.survey_annex==null?undefined:surveyAnnexSchema.parse(data.survey_annex);
    const marketExhibition=data.market_exhibition==null?undefined:marketExhibitionSchema.parse(data.market_exhibition);
    const lessonRow=data.lesson;
    const lesson:MaintenanceLesson={startedAt:lessonRow?.started_at===null||!lessonRow?null:Number(lessonRow.started_at),readyAt:lessonRow?.ready_at===null||!lessonRow?null:Number(lessonRow.ready_at),completed:!!lessonRow?.completed,redeemed:!!lessonRow?.redeemed,route:lessonRow?.route??null,legacySatisfied:!!lessonRow?.legacy_satisfied};
    const stamps=data.stamps.map(row=>row.landmark_id);
    const projectJournal=data.project_events.map(row=>({id:row.id,kind:row.kind as 'opened'|'grandfathered',effectiveAt:row.effective_at===null?null:Number(row.effective_at),recordedAt:Number(row.recorded_at)}));
    const scores = data.scores.map(r => ({ playerId: r.player_id, name: r.name, points: r.points }));
    const noticeboard:NoticeboardState={credits:bridgeRow.notice_credits,phase:bridgeRow.notice_phase,startedAt:bridgeRow.notice_started===null?null:Number(bridgeRow.notice_started),readyAt:bridgeRow.notice_ready===null?null:Number(bridgeRow.notice_ready),openedAt:bridgeRow.notice_opened===null?null:Number(bridgeRow.notice_opened)};
    const workshop=this.readState(player,now),own=plots.find(p=>p.ownerId===id);if(own&&!homeAllocationValid(workshop,own))throw new Error('Stored furniture allocation failed validation. Nothing was replaced.');
    const cafeRow=data.cafe;const cafe=cafePublic(this.readCafe(cafeRow));
    const keptPlant=glasshousePlantSchema.safeParse(data.glasshouse_plant);
    const inkmint=inkmintSchema.safeParse(data.inkmint);
    const glasshouse=glasshouseSnapshot(data.glasshouse,near(position,'trail',INKWOOD_GLASSHOUSE.id)?data.glasshouse_review:null,id,now);
    const collectorDial=dialLedger.safeParse(data.collector_dial);
    const lowerRecovery=lowerRecoverySchema.safeParse(data.lower_recovery);
    const outing=data.outing?outingSchema.parse(data.outing.state):createOuting();
    const mosswalkBoots=townMosswalkBoots(outing,player.worn_mosswalk_boots);
    const housingSites=data.housing_sites,housing=data.housing;liveHousingAccount(id,workshop,own??null,housing.build);return {marketFair,...(lowerRecovery.success&&!lowerRecovery.data.receipt?{lowerRecovery:lowerRecovery.data}:{}),...(ciderBatch?{ciderBatch}:{}),...(riverCrew?{riverCrew}:{}),...(alderJoinery?{alderJoinery}:{}),...(marketExhibition?{marketExhibition}:{}),...(surveyAnnex?{surveyAnnex}:{}),...(homeGuestbook?{homeGuestbook}:{}),...(data.collector_gauge_owned?{collectorGaugeOwned:true as const}:{}),...(data.archive_chart_owned?{archiveChartOwned:true as const}:{}),...(data.kiln_screen_pattern?{kilnScreenPattern:true as const}:{}),...(data.filter_mite_key_owned?{filterMiteKeyOwned:true as const}:{}),...(data.incoming_favor_until!=null?{incomingFavorUntil:Number(data.incoming_favor_until)}:{}),...(data.collector_gauge_owned&&collectorDial.success?{collectorDial:dialProgress(collectorDial.data)}:{}),...(valleyGraft?{valleyGraft}:{}),...(valleyCourt?{valleyCourt}:{}),plantWindowsill:true,tailoring:tailoringFromRow(data.tailoring),...(glasshouse?{glasshouse}:{}),...(keptPlant.success?{glasshousePlant:keptPlant.data,...(inkmint.success?{inkmint:inkmint.data}:{})}:{}),orchard:orchardSnapshot(player.orchard),...(player.river_survey==null?{}:{riverSurvey:sharedRiverSurvey(player.river_survey)}),...(player.pond_watch==null?{}:{pondWatch:sharedPondWatch(player.pond_watch)}),outing,...(mosswalkBoots.owned?{mosswalkBoots}:{}),housingSites,housing,cafe,commissionTown,noticeboard,gardenTown, playerId: id, name: player.name, workshop, position, lesson:lesson,lessonQuote:{route:bridgeRow.contributed<bridgeRow.target?'construction':'upkeep',expectedBridgeContributed:bridgeRow.contributed}, quest: { contentVersion: 1, awarded }, projectJournal,trail:{stamps,pennantOwned:awarded.includes(TRAIL_PENNANT_AWARD)},headwear:townHeadwear(awarded.includes(TRAIL_PENNANT_AWARD),player.worn_headwear,workshop.carpentry.recorded>0,!!data.collector_gauge_owned&&!!data.archive_chart_owned,!!data.filter_mite_key_owned),bridge: { contributed: bridgeRow.contributed, target: bridgeRow.target, restored: bridgeRow.phase==='open',phase:bridgeRow.phase,startedAt:bridgeRow.started_at===null?null:Number(bridgeRow.started_at),readyAt:bridgeRow.ready_at===null?null:Number(bridgeRow.ready_at),openedAt:bridgeRow.opened_at===null?null:Number(bridgeRow.opened_at),grandfathered:bridgeRow.grandfathered }, plot: plots.find(p => p.ownerId === id) ?? null, plots, seasonKey: key, scores, serverTime: now };
  }
  async snapshot(id: string, confirmedPosition?: () => TownPosition | undefined): Promise<TownSnapshot> {
    const client=await this.pool.connect();
    try {
      const now=this.clock();
      // This single statement already reads one coherent database snapshot.
      const data=await readSnapshotRows(client,id,now,seasonKey(now));
      if(!data)throw new Error('Unknown synthetic player.');
      const {bridge,cafe}=data;
      const due=(deadline:unknown)=>deadline!=null&&Number(deadline)<=now;
      const openingDue=(bridge.phase==='building'&&due(bridge.ready_at))||
        (bridge.notice_phase==='installing'&&due(bridge.notice_ready))||
        (cafe.opened_at==null&&due(cafe.ready_at));
      if(!openingDue)return this.snapshotFromRows(data,now,confirmedPosition);

      // At a deadline, keep the established lock order and atomic opening.
      // Read the committed result so every resident sees the same history.
      await client.query('begin');
      try {
        await this.settleBridge(client,now);
        await client.query('commit');
      }catch(error){
        await client.query('rollback');
        throw error;
      }
      return await this.readSnapshot(client,id,this.clock(),confirmedPosition);
    }finally{client.release();}
  }
  snackShelf(id:string) { return readSnackShelf(this.pool,id,this.clock(),this.roster?[...this.roster]:undefined); }
  supplyFavors(id:string) { return readSupplyFavors(this.pool,id,this.clock(),this.roster?[...this.roster]:undefined); }
  private readCafe(row:Record<string,unknown>):CafeProject{return cafeProjectSchema.parse({version:1,credits:row.credits,observedAt:Number(row.observed_at),fundedAt:row.funded_at===null?null:Number(row.funded_at),readyAt:row.ready_at===null?null:Number(row.ready_at),openedAt:row.opened_at===null?null:Number(row.opened_at)});}
  async execute(id: string, raw: unknown, position: TownPosition): Promise<TownResult> {
    const envelope = envelopeSchema.safeParse(raw);
    if (!envelope.success) return { ok: false, message: 'Invalid command. Nothing changed.', replayed: false, revision: -1, snapshot: await this.snapshot(id) };
    const cmd = envelope.data;
    const client = await this.pool.connect();
    try {
      await client.query('begin');
      await client.query("set local lock_timeout='3s'");
      const request=cmd.kind==='snack-parcel'?snackCommandSchema.safeParse(raw):null;
      const snack=request?.success && request.data.expectedPlayerId===id && atParcelShelf(position)?request.data.action:null;
      const recipient=snack?.kind==='leave' && snack.recipientId!==id && (!this.roster||this.roster.has(snack.recipientId))?snack.recipientId:null;
      const favorRequest=cmd.kind==='supply-favor'?supplyFavorCommandSchema.safeParse(raw):null;
      const favor=favorRequest?.success&&favorRequest.data.expectedPlayerId===id&&atParcelShelf(position)?
       favorRequest.data.action:null;
      const namedPeer=favor?.kind==='offer'?favor.recipientId:
       favor?.kind==='accept'?await readFavorSender(client,id,favor.offerId):null;
      const favorPeer=namedPeer&&namedPeer!==id&&(!this.roster||this.roster.has(namedPeer))?namedPeer:null;
      // Resource acceptance updates both Bags. Match the same lock order as
      // crossed parcel sends, then lock the exact offer from the actor's side.
      const partner=recipient??favorPeer;
      const lockedPlayers=partner===null
       ?await client.query<PlayerRow>('select * from ih2.players where id=$1 for update',[id])
       :await client.query<PlayerRow>('select * from ih2.players where id in ($1,$2) order by id for update',[id,partner]);

      const player=lockedPlayers.rows.find(row=>row.id===id);
      if (!player) throw new Error('Unknown synthetic player.');
      const parcel=snack && 'parcelId' in snack?await lockSnackParcel(client,id,snack):null;
      const offer=favor&&'offerId' in favor?await lockFavor(client,id,favor):null;
      let now = this.clock();
      let cafeRow:Record<string,unknown>|undefined,clockWentBack=false;
      if(cmd.kind==='cafe-serve'){
        // Keep the shared bridge -> noticeboard -> cafe lock order. Sample
        // after all three so a queued serve also settles openings at the
        // same observation time, rather than returning an overdue closed door.
        await client.query('select id from ih2.bridge where id=1 for update');
        await client.query('select id from ih2.noticeboard where id=1 for update');
        cafeRow=(await client.query('select * from ih2.cafe_project where id=1 for update')).rows[0];
        const afterLock=this.clock();clockWentBack=afterLock<now;
        if(!clockWentBack)now=afterLock;
      }
      await this.settleBridge(client,now,false);
      let state = this.readState(player, now);let authoritativePosition=position;
      let orchardUpdate:OrchardPantry|undefined;
      let riverUpdate:RiverSurvey|undefined;
      let pondUpdate:PondWatch|undefined;
      const prior = (await client.query('select payload_hash,result from ih2.command_receipts where player_id=$1 and command_id=$2', [id, cmd.id])).rows[0];
      if (prior) {
        const result: Receipt = prior.payload_hash === hash(raw) ? prior.result : { ok: false, message: 'That command ID was already used for a different request.', revision: state.revision };
        const snapshot = await this.readSnapshot(client, id, now); await client.query('commit');
        return { ...result, replayed: prior.payload_hash === hash(raw), snapshot };
      }
      let result: Receipt = { ok: false, message: '', revision: state.revision };
      const plotColumn = cmd.kind==='display-home-keepsake'?',keepsake,workroom_keepsake':cmd.kind==='glasshouse-inkmint'?',glasshouse_plant_visible':'';
      // Guestbook updates lock the visited plot only, even when both visitors are homeowners.
      const plotLock=cmd.kind==='home-guestbook'?'':' for update';
      const ownPlot = (await client.query('select id::text,owner_id,level,placements,workroom_placements,plan_id,yard'+plotColumn+' from ih2.plots where owner_id=$1'+plotLock, [id])).rows[0];
      const ownLayout:(HomeLayout&{yard?:ReturnType<typeof emptyYard>})|null=ownPlot?{level:ownPlot.level,placements:ownPlot.placements,workroomPlacements:ownPlot.workroom_placements,yard:ownPlot.yard}:null;
      if(ownLayout&&(!isCurrentHomeLayout(ownLayout)||!homeAllocationValid(state,ownLayout)))throw new Error('Stored home layout failed validation. Nothing was replaced.');
      const special = specialSchema.safeParse(raw);
      const specialKinds = ['contribute', 'claim-plot', 'upgrade-plot', 'edit-plot','display-home-keepsake','enter-home','enter-neighborhood','start-lesson','complete-lesson','redeem-lesson','stamp-trail','wear-headwear','wear-mosswalk-boots'];
      const contextPlot=isHome(position.room)?(await client.query('select id::text,owner_id,level from ih2.plots where id=$1',[position.homePlotId])).rows[0]:null;
      const validContext=(!isHome(position.room)||!!contextPlot&&position.room===(contextPlot.level===2?'home-expanded':'home'))&&(position.room!=='neighborhood'||districtExists(position.districtId!, (await client.query('select id::text from ih2.plots')).rows))&&(position.room!=='trail'||(await client.query('select phase from ih2.bridge where id=1')).rows[0].phase==='open');
      const reject = (message: string) => { result = { ok: false, message, revision: state.revision }; };
      if (cmd.expectedRevision !== state.revision) reject(cmd.kind==='river-survey'?
        'Your town state changed. Check the refreshed river notebook and try again.':
        'Your town state changed. Review the refreshed bag and try again.');
      else if (!(position.room==='neighborhood'?canStand(position.room,position.position,housingWorld((await client.query('select id::text,plan_id as "planId" from ih2.plots')).rows,position.districtId!)):validPosition(position))||!validContext) reject('A valid server position is required.');
      else if (clockWentBack || now < state.observedAt) reject('The server clock moved backwards. Your progress is unchanged.');
      else if (state.revision >= 1_000_000) reject('Prototype command limit reached. Your progress is unchanged.');
      else if(cmd.kind==='home-guestbook'){
        const request=homeGuestbookCommandSchema.safeParse(raw);
        if(!request.success)reject('Choose a preset guestbook note.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed.');
        else if(!contextPlot||position.homePlotId!==request.data.plotId)reject('Enter that home before using its guestbook.');
        else if(request.data.action.kind==='leave-duck'&&
          (Math.hypot(position.position.x-HOME_GUESTBOOK_STOP.point.x,position.position.y-HOME_GUESTBOOK_STOP.point.y)>1.4||
            !clearSegment(position.room,position.position,HOME_GUESTBOOK_STOP.point,worlds[position.room])))
          reject('Walk to the physical guestbook before leaving a paper duck.');
        else{
          const decision=await updateHomeGuestbook(client,request.data.plotId,id,request.data.action,now);
          if(!decision.ok)reject(decision.message);
          else{
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:decision.message};
            result={ok:true,message:decision.message,revision:state.revision,publicChanged:true};
          }
        }
      }
      else if(cmd.kind==='tailoring'){
        const decision=await writeTailoring(client,id,raw,near(position,'workshop',SEWING_TABLE.id),
          state.inventory.supplies,now,catalogApronProgress(state.owned));
        if(!decision.ok)reject(decision.message);
        else{
          state={...state,inventory:{...state.inventory,supplies:state.inventory.supplies-decision.cost},
            revision:state.revision+1,observedAt:now,lastMessage:decision.message};
          result={ok:true,message:decision.message,revision:state.revision};
        }
      }
      else if(cmd.kind==='cider-press'||cmd.kind==='cider-collect'){
        const request=ciderCommandSchema.safeParse(raw);
        const court=worlds['hidden-valley'].stops.find(site=>site.id===VALLEY_PRINT_STOP_ID)!;
        if(!request.success)reject('That cider request was not recognized.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed. Nothing was pressed or packed.');
        else if(!near(position,'hidden-valley',court.id)||
          !clearSegment('hidden-valley',position.position,court.point,worlds['hidden-valley']))
          reject('Walk to the Cider court first.');
        else if(!(await client.query('select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',
          [id,MOSSBANK_AWARDS.finish])).rowCount)reject('Complete Wren’s survey before using the cider press.');
        else{
          const outcome=await writeCiderBatch(client,id,orchardSnapshot(player.orchard),request.data,()=>this.clock());
          if(!outcome.ok)reject(outcome.message);
          else{
            now=outcome.at;
            orchardUpdate=outcome.pantry;
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:outcome.message};
            result={ok:true,message:outcome.message,revision:state.revision,publicChanged:true};
          }
        }
      }
      else if(cmd.kind==='valley-court'){
        const submitted=valleyCourtCommandSchema.safeParse(raw);
        const stop=worlds['hidden-valley'].stops.find(site=>site.id===VALLEY_PRINT_STOP_ID)!;
        if(!submitted.success)reject('That canopy contribution was not recognized.');
        else if(!near(position,'hidden-valley',stop.id)||
          !clearSegment('hidden-valley',position.position,stop.point,worlds['hidden-valley']))reject('Walk to the Cider court before contributing.');
        else if(!(await client.query('select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',
          [id,MOSSBANK_AWARDS.finish])).rowCount)reject('Complete Wren’s survey before contributing at the Cider court.');
        else{
          const {rows}=await client.query('select credits,started_at,ready_at from ih2.valley_court where id=1 for update');
          const row=rows[0];
          const court=valleyCourtStateSchema.parse({
            credits:row.credits,startedAt:row.started_at===null?null:Number(row.started_at),
            readyAt:row.ready_at===null?null:Number(row.ready_at),
          });
          const afterLock=this.clock();
          if(afterLock<now)reject('The server clock moved backwards. Your materials are safe.');
          else{
            now=afterLock;
            const next=addCourtKit(court,now);
            if(!next)reject('The canopy is fully funded. Keep your materials.');
            else if(state.inventory.timber<CANOPY_KIT_COST.timber||state.inventory.supplies<CANOPY_KIT_COST.supplies)
              reject('Bring one Timber and one supply for a canopy kit.');
            else{
              await client.query('update ih2.valley_court set credits=$1,started_at=$2,ready_at=$3 where id=1',
                [next.credits,next.startedAt,next.readyAt]);
              const message=next.readyAt===null?'Canopy kit contributed. The ropes have been promoted.':'The last kit is in. Canopy installation has begun.';
              state={...state,inventory:{...state.inventory,
                timber:state.inventory.timber-CANOPY_KIT_COST.timber,
                supplies:state.inventory.supplies-CANOPY_KIT_COST.supplies},
                revision:state.revision+1,observedAt:now,lastMessage:message};
              result={ok:true,message,revision:state.revision,publicChanged:true};
            }
          }
        }
      }
      else if(cmd.kind==='riverwalk-crew'){
        const submitted=z.object({...base,kind:z.literal('riverwalk-crew'),
          expectedPlayerId:idSchema,action:z.enum(['read','cancel','claim']),side:z.enum(CREW_SIDES)}).strict().safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('The active resident changed or the reading request was invalid.');
        else if(submitted.data.action==='read'&&!canReadCrewGauge(sharedRiverSurvey(player.river_survey)))
          reject('Make a Riverwalk survey observation before joining the reading crew.');
        else{
          const worked=await applyCrewReading(client,{id,side:submitted.data.side,action:submitted.data.action,
            position,now:()=>this.clock(),priorClock:now,confirmed:this.crewPosition});
          if(!worked.ok)reject(worked.message);
          else{
            now=worked.at;
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:worked.message};
            result={ok:true,message:worked.message,revision:state.revision,publicChanged:worked.publicChanged};
          }
        }
      }
      else if(cmd.kind==='mount-alder-bird-box'){
        const submitted=z.object({...base,kind:z.literal('mount-alder-bird-box'),
          expectedPlayerId:idSchema,plotId:z.string().regex(/^[1-9][0-9]{0,17}$/),mount:z.boolean()}).strict().safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('The active resident changed or the bird box request was invalid.');
        else if(!ownPlot||ownPlot.id!==submitted.data.plotId||
          !(near(position,'square','plot')||isHome(position.room)&&position.homePlotId===ownPlot.id))
          reject('Arrange your own bird box from your home or the Housing Registry.');
        else{
          const enabled=submitted.data.mount;
          const saved=await client.query(
            'update ih2.alder_joinery set mounted=$2 where player_id=$1 and collected is not null and mounted<>$2 returning mounted',
            [id,enabled],
          );
          if(!saved.rowCount)reject('Collect your bird box first or open its current arrangement.');
          else{
            const message=enabled?'Bird box mounted for neighbors.':'Bird box packed in Bag.';
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
            result={ok:true,message,revision:state.revision,publicChanged:true};
          }
        }
      }
      else if(cmd.kind==='mossbank-alder'){
        const submitted=z.object({...base,kind:z.literal('mossbank-alder'),
          expectedPlayerId:idSchema,action:z.enum(ALDER_ACTIONS)}).strict().safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('The active resident changed or the alder request was invalid.');
        else if(!near(position,'mossbank',ALDER_RACK.id)||
          !clearSegment('mossbank',position.position,ALDER_RACK.point,worlds.mossbank))
          reject('Walk to Wren’s drying rack before working on the alder.');
        else if(!(await client.query(
          'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,MOSSBANK_AWARDS.finish],
        )).rowCount)reject('Finish Wren’s Mossbank survey before taking alder.');
        else{
          const {rows:[row]}=await client.query(
            `select jsonb_build_object('first',a.first,'second',a.second,'started',a.started,'collected',a.collected) as value
             from ih2.alder_joinery a where a.player_id=$1`,[id],
          );
          const before=row?alderJoinerySchema.parse(row.value):emptyAlder;
          const worked=workAlder(before,submitted.data.action,now,state.inventory.supplies);
          if(!('next' in worked))reject(worked.message);
          else{
            const next=alderJoinerySchema.parse(worked.next);
            await client.query(
              `insert into ih2.alder_joinery(player_id,first,second,started,collected) values($1,$2,$3,$4,$5)
                on conflict(player_id) do update set second=excluded.second,started=excluded.started,collected=excluded.collected`,
              [id,next.first,next.second,next.started,next.collected],
            );
            state={...state,inventory:{...state.inventory,supplies:state.inventory.supplies-worked.supplies},
              revision:state.revision+1,observedAt:now,lastMessage:worked.message};
            result={ok:true,message:worked.message,revision:state.revision};
          }
        }
      }
      else if(cmd.kind==='survey-annex'){
        const submitted=z.object({...base,kind:z.literal('survey-annex'),
          expectedPlayerId:idSchema,action:z.enum(ANNEX_ACTIONS)}).strict().safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('The active resident changed or the annex request was invalid.');
        else{
          const action=submitted.data.action,stop=ANNEX_STOPS[action];
          if(!near(position,'pumpworks-depths',stop.id)||
            !clearSegment('pumpworks-depths',position.position,stop.point,worlds['pumpworks-depths']))
            reject('Walk to the '+stop.name.toLowerCase()+' before working on it.');
          else{
            const {rows:[entry]}=await client.query(
              `select a.intake,a.drain,a.permit,p.progress->>'archiveClaim' is not null as chart
               from ih2.players u left join ih2.survey_annex a on a.player_id=u.id
               left join ih2.lower_pumpworks_outings p on p.player_id=u.id where u.id=$1`,[id],
            );
            const before=entry.intake===null?emptyAnnex:surveyAnnexSchema.parse({
              intake:entry.intake,drain:entry.drain,permit:entry.permit,
            });
            const worked=workSurveyAnnex(before,action,entry.chart);
            if(!('next' in worked))reject(worked.message);
            else{
              const next=worked.next;
              await client.query(
                `insert into ih2.survey_annex(player_id,intake,drain,permit) values($1,$2,$3,$4)
                  on conflict(player_id) do update set intake=excluded.intake,drain=excluded.drain,permit=excluded.permit`,
                [id,next.intake,next.drain,next.permit],
              );
              state={...state,revision:state.revision+1,observedAt:now,lastMessage:worked.message};
              result={ok:true,message:worked.message,revision:state.revision};
            }
          }
        }
      }
      else if(cmd.kind==='display-market-exhibit'){
        const submitted=z.object({...base,kind:z.literal('display-market-exhibit'),
          expectedPlayerId:idSchema,keepsake:marketExhibitId.nullable()}).strict().safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('The active resident changed or the exhibit request was invalid.');
        else if(!near(position,'square',MARKET_SHELTER.id)||
          !clearSegment('square',position.position,MARKET_SHELTER.point,worlds.square))
          reject('Walk to the Market Shelter before changing an exhibit.');
        else{
          const {rows:[row]}=await client.query('select makers,started_at,ready_at from ih2.market_fair where id=1');
          const fair=marketFairSchema.parse({makers:row.makers,
            startedAt:row.started_at===null?null:Number(row.started_at),readyAt:row.ready_at===null?null:Number(row.ready_at)});
          if(!marketFairOpen(fair,now))reject('The Makers’ Fair has to open before you can display anything.');
          else{
            const item=submitted.data.keepsake;
            const {rows:[current]}=await client.query(
              'select keepsake from ih2.market_exhibits where player_id=$1',[id],
            );
            if((current?.keepsake??null)===item)reject(item?'That keepsake is already on display.':'You do not have an exhibit on display.');
            else{
              if(item){
                const {rows:[proof]}=await client.query(
                  `select exists(select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2) as ribbon,
                    exists(select 1 from ih2.quest_awards where player_id=$1 and quest_id=any($3::text[])
                      having count(distinct quest_id)=cardinality($3::text[])) as quay,
                    p.progress->>'miteKeyClaim' is not null as key,
                    p.progress->>'archiveClaim' is not null as chart,
                    p.progress->>'collectorClaim' is not null as gauge
                  from ih2.players u left join ih2.lower_pumpworks_outings p on p.player_id=u.id where u.id=$1`,
                  [id,MAKERS_RIBBON_AWARD,Object.values(TIDE_AWARDS)],
                );
                if(!availableMarketExhibits({...proof,sketches:state.sketches}).includes(item)){
                  reject('Earn this keepsake before displaying it.');
                }else await client.query(
                  `insert into ih2.market_exhibits(player_id,keepsake,posted_at) values($1,$2,$3)
                    on conflict(player_id) do update set keepsake=excluded.keepsake,posted_at=excluded.posted_at`,
                  [id,item,now],
                );
              }else await client.query('delete from ih2.market_exhibits where player_id=$1',[id]);
              if(!result.message){
                const message=item?HOME_KEEPSAKES[item].name+' is on display.': 'Exhibit taken down. You keep your keepsake.';
                state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
                result={ok:true,message,revision:state.revision,publicChanged:true};
              }
            }
          }
        }
      }
      else if(cmd.kind==='claim-makers-ribbon'){
        const submitted=marketRibbonCommandSchema.safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('The active resident changed or the market request was invalid.');
        else if(!near(position,'square',MARKET_SHELTER.id)||
          !clearSegment('square',position.position,MARKET_SHELTER.point,worlds.square))
          reject('Walk to the Market Shelter before claiming the ribbon.');
        else if(marketProofs(state).filter(proof=>proof.done).length<MARKET_PROOFS_REQUIRED)
          reject('Finish two kinds of work before claiming the ribbon.');
        else{
          // The resident is already locked. Every maker takes the fair row in this order.
          const {rows}=await client.query('select makers,started_at,ready_at from ih2.market_fair where id=1 for update');
          const row=rows[0];
          const fair=marketFairSchema.parse({makers:row.makers,
            startedAt:row.started_at===null?null:Number(row.started_at),readyAt:row.ready_at===null?null:Number(row.ready_at)});
          const afterLock=this.clock();
          if(afterLock<now)reject('The server clock moved backwards. Your work is saved.');
          else{
            now=afterLock;
            const earned=await client.query(
              'insert into ih2.quest_awards(player_id,quest_id,content_version,awarded_at) values($1,$2,1,to_timestamp($3::double precision/1000)) on conflict do nothing returning quest_id',
              [id,MAKERS_RIBBON_AWARD,now],
            );
            if(!earned.rowCount)reject('Your ribbon is already in the Journal.');
            else{
              const next=addMarketMaker(fair,now);
              if(next)await client.query('update ih2.market_fair set makers=$1,started_at=$2,ready_at=$3 where id=1',
                [next.makers,next.startedAt,next.readyAt]);
              const message=MAKERS_RIBBON.name+' added to your Journal.';
              state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
              result={ok:true,message,revision:state.revision,...(next?{publicChanged:true}:{})};
            }
          }
        }
      }
      else if(cmd.kind==='valley-press'){
        const submitted=valleyPressCommandSchema.safeParse(raw);
        const stop=worlds['hidden-valley'].stops.find(site=>site.id===VALLEY_PRINT_STOP_ID)!;
        const graft=valleyGraftSchema.safeParse(player.valley_graft);
        if(!submitted.success)reject('That pressing request was not recognized.');
        else if(!near(position,'hidden-valley',stop.id)||
          !clearSegment('hidden-valley',position.position,stop.point,worlds['hidden-valley']))reject('Walk to the Cider court first.');
        else if(!graft.success)reject('Set your first graft at Mabel’s nursery.');
        else if(!graftReady(graft.data,now))reject('Let your graft establish before pulling a print.');
        else{
          const recorded=await client.query(
            'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing returning quest_id',
            [id,VALLEY_PRESS_AWARD],
          );
          if(!recorded.rowCount)reject('Your First Pressing print is already in the Journal.');
          else{
            const message='First Pressing print saved. The ink is still marginally fresher than the permit.';
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
            result={ok:true,message,revision:state.revision};
          }
        }
      }
      else if(cmd.kind==='valley-graft'){
        const submitted=valleyGraftCommandSchema.safeParse(raw);
        const stop=worlds['hidden-valley'].stops.find(site=>site.id===VALLEY_GRAFT_STOP_ID)!;
        if(!submitted.success)reject('Choose one of Mabel’s grafts.');
        else if(!near(position,'hidden-valley',stop.id)||
          !clearSegment('hidden-valley',position.position,stop.point,worlds['hidden-valley']))reject('Walk to the grafting house first.');
        else if(player.valley_graft!==null)reject('Mabel is already looking after your graft.');
        else if(!(await client.query('select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',
          [id,MOSSBANK_AWARDS.finish])).rowCount)reject('Finish Wren’s Mossbank survey before visiting the grafting house.');
        else{
          const order=newValleyGraft(submitted.data.variety,now);
          if(!order.success)reject('The orchard clock needs to settle.');
          else{
            await client.query('update ih2.players set valley_graft=$2 where id=$1',[id,order.data]);
            const message=VALLEY_GRAFTS[order.data.variety].name+' graft saved. Mabel has optimistically filed the inspection.';
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
            result={ok:true,message,revision:state.revision};
          }
        }
      }
      else if(cmd.kind==='salt-glass'){
        const submitted=glassCommandSchema.safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('Check the current resident and the glass pieces.');
        else{
          const data=submitted.data,step=data.step,stop=TIDE_MARKS[GLASS_STOP[step]];
          if(!near(position,'quay',stop.id)||!clearSegment('quay',position.position,stop.point))
            reject('Walk up to '+stop.name+' first.');
          else{
            const {rows}=await client.query<{quest_id:string}>(
              'select quest_id from ih2.quest_awards where player_id=$1 and quest_id=any($2::text[])',
              [id,[...Object.values(TIDE_AWARDS),...Object.values(GLASS_ID)]],
            );
            const reason=checkGlass(glassProgress(rows.map(r=>r.quest_id)),step,data.step==='shade'?data.turns:undefined);
            if(reason)reject(reason);
            else{
              const saved=await client.query(
                'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing returning quest_id',
                [id,GLASS_ID[step]],
              );
              if(!saved.rowCount)reject('That glass is already accounted for.');
              else{
                const message=step==='shade'?GLASS_READY:step==='amber'?'Amber glass saved.':'Sea glass saved.';
                state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
                result={ok:true,message,revision:state.revision,publicChanged:false};
              }
            }
          }
        }
      }
      else if(cmd.kind==='quay-mark'){
        const submitted=quayCommandSchema.safeParse(raw);
        if(!submitted.success||submitted.data.expectedPlayerId!==id)reject('Reopen this tide mark for the current resident.');
        else{
          const {mark}=submitted.data,stop=TIDE_MARKS[mark];
          if(!near(position,'quay',stop.id)||!clearSegment('quay',position.position,stop.point))
            reject('Walk up to the tide mark first.');
          else{
            // The resident row and revision are locked by the surrounding
            // command. A repeat must never move the workshop clock or pay out.
            const saved=await client.query(
              'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing returning quest_id',
              [id,TIDE_AWARDS[mark]],
            );
            if(!saved.rowCount)reject('That tide mark is already in your Journal.');
            else{
              const message=stop.name+' recorded in your Journal.';
              state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
              result={ok:true,message,revision:state.revision,publicChanged:false};
            }
          }
        }
      }
      else if(cmd.kind==='mossbank-survey'){
        const submitted=mossbankCommandSchema.safeParse(raw);
        if(!submitted.success)reject('That route card request is invalid.');
        else{
          const action=submitted.data.action,station=mossbankStation[action];
          if(!near(position,'mossbank',station))reject('Walk to the right Mossbank station first.');
          else{
            const rows=await client.query<{quest_id:string}>(
              'select quest_id from ih2.quest_awards where player_id=$1 and quest_id=any($2::text[])',
              [id,Object.values(MOSSBANK_AWARDS)],
            );
            const survey=mossbankFromAwards(rows.rows.map(row=>row.quest_id));
            if(!survey)reject('The route card could not be read. It was kept unchanged.');
            else{
              const applied=surveyMossbank(survey,action,station);
              if(!applied.ok)reject(applied.message);
              else{
                const recorded=await client.query(
                  'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing returning quest_id',
                  [id,MOSSBANK_AWARDS[action]],
                );
                if(!recorded.rowCount)reject('That observation is already saved.');
                else{
                  state={...state,revision:state.revision+1,observedAt:now,lastMessage:applied.message};
                  result={ok:true,message:applied.message,revision:state.revision,publicChanged:false};
                }
              }
            }
          }
        }
      }
      else if(cmd.kind==='glasshouse-inkmint'){
        const ownSill=isHome(position.room)&&!!ownPlot&&position.homePlotId===ownPlot.id&&
          Math.hypot(position.position.x-WINDOWSILL_STOP.point.x,position.position.y-WINDOWSILL_STOP.point.y)<=1.9;
        const decision=await writeInkmint(client,id,raw,{
          tray:near(position,'glasshouse',INKMINT_STATIONS.tray),
          pottery:near(position,'glasshouse',INKMINT_STATIONS.pottery),
          ownSill,
          shown:ownPlot?.glasshouse_plant_visible===true,
        },now);
        if(!decision.ok)reject(decision.message);
        else{
          state={...state,revision:state.revision+1,observedAt:now,lastMessage:decision.message};
          result={ok:true,message:decision.message,revision:state.revision,publicChanged:decision.publicChanged};
        }
      }
      else if(cmd.kind==='glasshouse-display-plant'){
        const atSill=isHome(position.room)&&Math.hypot(position.position.x-WINDOWSILL_STOP.point.x,position.position.y-WINDOWSILL_STOP.point.y)<=1.9;
        const decision=await displayGlasshousePlant(client,id,raw,position.homePlotId===ownPlot?.id?ownPlot?.id:undefined,atSill);
        if(!decision.ok)reject(decision.message);
        else{
          state={...state,revision:state.revision+1,observedAt:now,lastMessage:decision.message};
          result={ok:true,message:decision.message,revision:state.revision,publicChanged:true};
        }
      }
      else if(cmd.kind==='glasshouse-keep-plant'){
        const decision=await keepGlasshousePlant(client,id,raw,near(position,'glasshouse','glasshouse-keeper'),now);
        if(!decision.ok)reject(decision.message);
        else{
          state={...state,revision:state.revision+1,observedAt:now,lastMessage:decision.message};
          result={ok:true,message:decision.message,revision:state.revision,publicChanged:false};
        }
      }
      else if(cmd.kind==='glasshouse-review'||cmd.kind==='glasshouse-confirm'){
        const earliest=now;
        const action=await fundGlasshouse(client,id,raw,state,near(position,'trail',INKWOOD_GLASSHOUSE.id),()=>{
          const current=this.clock();
          return current<earliest?NaN:current;
        });
        if(!action.ok)reject(action.message);
        else{
          now=action.now;
          state=action.state;
          result={ok:true,message:action.message,revision:state.revision,publicChanged:action.publicChanged};
        }
      }
      else if(cmd.kind==='supply-favor'){
        if(!favorRequest?.success)reject('That supply favor request is invalid.');
        else if(favorRequest.data.expectedPlayerId!==id)reject('The active resident changed. No material was moved.');
        else if(!favor)reject('Walk to the café shelf first.');
        else{
          const peer=lockedPlayers.rows.find(row=>row.id===favorPeer);
          const outcome=await applySupplyFavor(client,id,state,favor,offer,peer?
            {id:peer.id,...(favor.kind==='accept'?{workshop:this.readState(peer,now)}:{})}:null,now);
          if(!outcome.ok)reject(outcome.message);
          else{
            if(outcome.senderUpdate)await client.query('update ih2.players set workshop=$2,updated_at=now() where id=$1',
              [outcome.peerId,outcome.senderUpdate]);
            state={...state,inventory:outcome.inventory??state.inventory,revision:state.revision+1,
              observedAt:now,lastMessage:outcome.message};
            result={ok:true,message:outcome.message,revision:state.revision,favorPeerId:outcome.peerId,
              ...(outcome.senderUpdate?{favorStockChanged:true}:{})};
          }
        }
      }
      else if(cmd.kind==='snack-parcel') {
        if(!request?.success)reject('That parcel request is invalid.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed. No parcel was moved.');
        else if(!snack)reject('Walk to the café parcel shelf first.');
        else{
          const outcome=await writeSnackParcel(client,id,snack,orchardSnapshot(player.orchard),parcel,
            recipient!==null&&lockedPlayers.rows.some(row=>row.id===recipient),now);
          if(!outcome.ok)reject(outcome.message);
          else{
            orchardUpdate=outcome.pantry;
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:outcome.message};
            result={ok:true,message:outcome.message,revision:state.revision};
          }
        }
      }
      else if(cmd.kind==='pond-watch'){
        const request=pondWatchCommandSchema.safeParse(raw);
        if(!request.success)reject('Choose an observation from the field notes.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed. Review the current notes.');
        else {
          const {observation,choice}=request.data,at=POND_WATCH[observation].point;
          const stateNow=sharedPondWatch(player.pond_watch);
          if(position.room!=='square'||Math.hypot(at.x-position.position.x,at.y-position.position.y)>1.4||
             !clearSegment('square',position.position,at,worlds.square))reject('Walk to that shore before recording the clue.');
          else if(stateNow==='unavailable')reject('The saved field notes could not be read. They were kept.');
          else{
            const recorded=recordPondWatch(stateNow,observation,choice);
            if(!recorded.changed)reject(recorded.message);
            else{
              pondUpdate=recorded.state;
              const message=completePondWatch(pondUpdate)?'Pond Watch complete. Your print and chime pattern are ready.':recorded.message;
              state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
              result={ok:true,message,revision:state.revision};
            }
          }
        }
      }
      else if(cmd.kind==='wear-waterline-pin'){
        const request=wearWaterlinePinSchema.safeParse(raw),survey=sharedRiverSurvey(player.river_survey);
        const pin=waterlinePin(survey);
        if(!request.success)reject('Choose whether to wear or pack your pin.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed. Review your outfit again.');
        else if(!pin.owned||survey==='unavailable')reject('Record all three Riverwalk spots to earn this pin.');
        else if(request.data.wear===pin.worn)reject('The pin is already '+(pin.worn?'worn.':'packed.'));
        else{
          const {pinWorn,...notebook}=survey;
          riverUpdate=request.data.wear?{...notebook,pinWorn:true}:notebook;
          const message=request.data.wear?'Riverwalk Waterline Pin worn.':'Riverwalk Waterline Pin packed.';
          state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
          result={ok:true,message,revision:state.revision};
        }
      }
      else if(cmd.kind==='river-survey'){
        const request=riverCommandSchema.safeParse(raw);
        const landing=worlds.square.stops.find(stop=>stop.id==='commons-riverwalk')!;
        if(!request.success)reject('Choose a valid Riverwalk action.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed. Your line was kept.');
        else if(!near(position,'square',landing.id)||!clearSegment('square',position.position,landing.point,worlds.square))
          reject('Walk to the Riverwalk before using its rod.');
        else {
          const current=sharedRiverSurvey(player.river_survey),action=request.data.action;
          if(current==='unavailable')reject('Your river notebook could not be read. The saved entry was kept.');
          else try{
            riverUpdate=applyRiverSurvey(current,action,now);
            const message=action.kind==='cast'?'Line out at '+RIVER_SPOTS[action.spot].name+'.':'Recorded in your Journal.';
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
            result={ok:true,message,revision:state.revision};
          }catch(error){reject(error instanceof Error?error.message:'The river action could not be confirmed.');}
        }
      }
      else if(cmd.kind==='orchard'){
        const request=orchardCommandSchema.safeParse(raw);
        if(!request.success)reject('That orchard request is invalid.');
        else if(request.data.expectedPlayerId!==id)reject('The active resident changed. Nothing was picked or packed.');
        else {
          const pantry=orchardSnapshot(player.orchard);
          const needSlot=pantry && pantry!=='unavailable' && pantry.version===2 &&
            pantry.gifts.offered>pantry.gifts.returned && ['pack','collect'].includes(request.data.action.kind);
          const reservedSlot=!!needSlot && await snackSlotHeld(client,id);
          const applied=confirmOrchardAction(player.orchard,request.data.action,position,now,reservedSlot);
          if(!applied.ok)reject(applied.message);
          else {
            orchardUpdate=applied.state;
            state={...state,revision:state.revision+1,observedAt:now,lastMessage:applied.message};
            result={ok:true,message:applied.message,revision:state.revision};
          }
        }
      }
      else if(cmd.kind==='outing'){
        const shape=z.object({...base,kind:z.literal('outing'),outingAction:z.unknown()}).strict().safeParse(raw);
        if(!shape.success)reject('Invalid outing request. Nothing changed.');
        else try{const applied=await outingAction(client,id,shape.data.outingAction,now,position);if(!applied.ok)reject(applied.message);else{state={...state,revision:state.revision+1,observedAt:now,lastMessage:applied.message};result={ok:true,message:applied.message,revision:state.revision};}}catch(error){if(error instanceof z.ZodError)reject('Invalid outing choice. Nothing changed.');else throw error;}
      }
      else if(cmd.kind.startsWith('housing-')){
        const atHome=!!ownPlot&&isHome(position.room)&&position.homePlotId===ownPlot.id;
        const atYard=!!ownPlot&&position.room==='neighborhood'&&position.districtId===addressForPlot(ownPlot.id).block&&near(position,'neighborhood',HOME_SITE_PREFIX+addressForPlot(ownPlot.id).slot);
        if(!near(position,'square','plot')&&!atHome&&!atYard)reject('Visit the housing registry or your own home to manage housing.');
        else{try{const applied=await housingAction(client,id,state,ownPlot??null,raw,now,this.occupants());state=applied.state;result={ok:applied.ok,message:applied.message,revision:state.revision,publicChanged:applied.publicChanged};}catch(error){if(error instanceof z.ZodError)reject('This housing choice could not be confirmed. Refresh before continuing.');else if(error instanceof Error&&(/quote|plan|builders|address|space|clock|belongings/i).test(error.message))reject(error.message);else throw error;}}
      }
      else if(cmd.kind==='cafe-serve'){
        const action=z.object({...base,kind:z.literal('cafe-serve'),presentation:z.enum(['slices','soup','formal'])}).strict().safeParse(raw);
        if(!action.success)reject('Invalid tasting request. Nothing changed.');
        else if(!near(position,'square','cafe'))reject('Walk to the café counter before serving.');
        else{
          const project=this.readCafe(cafeRow!);
          const applied=serveCafeCandidate(state,project,{expectedRevision:action.data.expectedRevision,presentation:action.data.presentation},now);
          if(!applied.ok)reject(applied.message);
          else{state=applied.state;const p=applied.project;await client.query('update ih2.cafe_project set credits=$1,observed_at=$2,funded_at=$3,ready_at=$4,opened_at=$5 where id=1',[p.credits,p.observedAt,p.fundedAt,p.readyAt,p.openedAt]);result={ok:true,message:applied.message,revision:state.revision,teapotAwarded:applied.teapotAwarded,publicChanged:applied.publicChanged};}
        }
      }
      else if (specialKinds.includes(cmd.kind)) {
        if (!special.success) reject('Invalid town request. Nothing changed.');
        else {
          const action = special.data;
          if(action.kind==='stamp-trail'){
            const bridge=(await client.query('select phase from ih2.bridge where id=1')).rows[0];
            if(bridge.phase!=='open'||!near(position,'trail',action.landmarkId))reject('Walk to this landmark on the open trail before stamping your journal.');
            else{
              const stamp=await client.query('insert into ih2.trail_stamps(player_id,landmark_id,command_id,stamped_at) values($1,$2,$3,$4) on conflict do nothing returning landmark_id',[id,action.landmarkId,action.id,now]);
              if(!stamp.rows.length)reject('This landmark is already in your permanent trail journal.');
              else{const count=(await client.query('select count(*)::int as n from ih2.trail_stamps where player_id=$1',[id])).rows[0].n;if(count===TRAIL_LANDMARK_IDS.length)await client.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing',[id,TRAIL_PENNANT_AWARD]);state.revision++;state.observedAt=now;state.lastMessage=count===TRAIL_LANDMARK_IDS.length?'All three landmarks recorded. Your permanent clipboard pennant is earned.':'Landmark recorded in your permanent trail journal.';result={ok:true,message:state.lastMessage,revision:state.revision};}
            }
          }else if(action.kind==='wear-mosswalk-boots'){
            const boots=townMosswalkBoots(await privateOuting(client,id),player.worn_mosswalk_boots);
            if(action.expectedPlayerId!==id)reject('The active resident changed. Reopen Gear.');
            else if(!boots.owned)reject('Record both woodland repairs to earn Mosswalk Boots.');
            else if(boots.worn===action.wear)reject('This footwear choice is already saved.');
            else{
              await client.query('update ih2.players set worn_mosswalk_boots=$2 where id=$1',[id,action.wear]);
              const message=MOSSWALK_BOOTS+(action.wear?' equipped.':' packed.');
              state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
              result={ok:true,message,revision:state.revision};
            }
          }else if(action.kind==='wear-headwear'){
            const earned=await client.query('select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,TRAIL_PENNANT_AWARD]);
            const brassRequested=action.item===BRASS_VISOR||player.worn_headwear===BRASS_VISOR;
            const valveRequested=action.item===VALVE_HELMET||player.worn_headwear===VALVE_HELMET;
            const expedition=brassRequested||valveRequested?(await client.query<{brass:boolean;valve:boolean}>(
              `select progress->>'collectorClaim' is not null and progress->>'archiveClaim' is not null as brass,
                progress->>'miteKeyClaim' is not null as valve
                from ih2.lower_pumpworks_outings where player_id=$1`,[id],
            )).rows[0]:undefined;
            const current=townHeadwear(earned.rows.length>0,player.worn_headwear,state.carpentry.recorded>0,
              expedition?.brass,expedition?.valve);
            if(action.item!==null&&!ownsHeadwear(current,action.item)){
              const requirement=action.item===VALVE_HELMET?'Open the Mite cache in the Valve gallery to earn the Valve-runner Helmet.':
                action.item===BRASS_VISOR?'Collect the Collector’s Gauge and the Archive Chart to earn the Brass Visor.':
                action.item===INKWOOD_HOOD?'Record all three Inkwood discoveries to earn the hood.':'Record your first completed easel with Nella to earn the cap.';
              reject(requirement);
            }
            else if(current.worn===action.item)reject('That headwear choice is already saved.');
            else{
              await client.query('update ih2.players set worn_headwear=$2 where id=$1',[id,action.item]);
              const message=action.item?headwearName[action.item]+' equipped.':'Headwear put away.';
              state={...state,revision:state.revision+1,observedAt:now,lastMessage:message};
              result={ok:true,message,revision:state.revision};
            }
          }else if(action.kind==='enter-neighborhood'){
            const plots=(await client.query('select id::text from ih2.plots')).rows;
            if(!near(position,'square','residential-gate')&&!near(position,'neighborhood','neighborhood-exit')&&!near(position,'neighborhood','neighborhood-directory'))reject('Walk to the neighborhood gate before choosing a street.');
            else if(!districtExists(action.districtId,plots))reject('That neighborhood has no homes yet.');
            else{authoritativePosition={room:'neighborhood',districtId:action.districtId,position:{...TOWN_GATE}};state.revision++;state.observedAt=now;state.lastMessage='Entered neighborhood '+action.districtId+'. Your neighbors have been advised to look busy.';result={ok:true,message:state.lastMessage,revision:state.revision};}
          }else if(action.kind==='enter-home'){
            const target=(await client.query('select id::text,level from ih2.plots where id=$1',[action.plotId])).rows[0];
            const address=addressForPlot(action.plotId),streetDoor=position.room==='neighborhood'&&position.districtId===address.block&&near(position,'neighborhood',HOME_SITE_PREFIX+address.slot);
            if(!streetDoor&&!near(position,'square','plot')&&!near(position,'square','home-front'))reject('Walk to the home entrance before entering.');
            else if(!target)reject('That home does not exist.');
            else{authoritativePosition={room:target.level===2?'home-expanded':'home',homePlotId:target.id,...(streetDoor?{districtId:address.block}:{}),position:{x:9,y:11}};state.revision++;state.observedAt=now;state.lastMessage='Entered home '+target.id+'. Visitors may look; only the owner may arrange it.';result={ok:true,message:state.lastMessage,revision:state.revision};}
          }else if(action.kind==='display-home-keepsake'){
            const workroom=action.slot==='workroom';
            const current=workroom?ownPlot?.workroom_keepsake:ownPlot?.keepsake;
            if(!ownPlot||ownPlot.id!==action.plotId||!isHome(position.room)||position.homePlotId!==ownPlot.id)
              reject('Only the owner can change the keepsake from inside this home.');
            else if(workroom&&ownPlot.level!==2)reject('Expand this home to open the workroom display.');
            else if(action.keepsake==='naturalist'&&!earnedNaturalist(state.sketches))
              reject('Record all three tree studies to earn the certificate.');
            else if(action.keepsake==='woodland-certificate'&&!earnedFieldCertificate((await privateOuting(client,id)).journal))
              reject('Record both woodland conditions to earn the field certificate.');
            else if(action.keepsake==='alder-swatch'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,MOSSBANK_AWARDS.finish],
            )).rowCount)reject('Finish Wren’s survey to earn the alder swatch.');
            else if(action.keepsake==='pond-print'&&!completePondWatch(sharedPondWatch(player.pond_watch)))
              reject('Record all three Pond Watch observations to earn the print.');
            else if(action.keepsake==='drainage-permit'&&!(await client.query(
              'select 1 from ih2.survey_annex where player_id=$1 and permit',[id],
            )).rowCount)reject('Take the permit from the Survey Annex desk first.');
            else if(action.keepsake==='makers-ribbon'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,MAKERS_RIBBON_AWARD],
            )).rowCount)reject('Claim your ribbon at the Market Shelter first.');
            else if(action.keepsake==='briar-print'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,BRIAR_PRINT_AWARD],
            )).rowCount)reject('Pull the pressed-leaf print after a Briar Hollow win.');
            else if(action.keepsake==='quay-print'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=any($2::text[]) having count(distinct quest_id)=cardinality($2::text[])',
              [id,Object.values(TIDE_AWARDS)],
            )).rowCount)reject('Record all three tide marks at Bellwether Quay first.');
            else if(action.keepsake==='river-crew-card'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,RIVER_CREW_AWARD],
            )).rowCount)reject('Stamp your Riverwalk crew card at a gauge first.');
            else if(action.keepsake==='mossward-plaque'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,MOSSWARD_WIN_AWARD],
            )).rowCount)reject('Pass the Mossward drill before displaying its plaque.');
            else if(action.keepsake==='cider-print'&&!(await client.query(
              'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,VALLEY_PRESS_AWARD],
            )).rowCount)reject('Pull your First Pressing print at the Cider court first.');
            else if(action.keepsake==='notice-hanging'&&!(await client.query(
              'select 1 from ih2.tailored_kerchiefs where player_id=$1 and hanging_collected_at is not null',[id],
            )).rowCount)reject('Collect the wall hanging at the sewing table first.');
            else if((action.keepsake==='collector-gauge'||action.keepsake==='archive-chart')&&!(await client.query(
              "select 1 from ih2.lower_pumpworks_outings where player_id=$1 and (progress->>($2::text)) is not null",
              [id,action.keepsake==='collector-gauge'?'collectorClaim':'archiveClaim'],
            )).rowCount)reject(action.keepsake==='collector-gauge'?'Collect the Overdue Gauge in Lower Pumpworks first.':
              'Open the Flooded Archive chest to earn the Waterline Chart.');
            else if(action.keepsake==='filter-mite-key'&&!(await client.query(
              "select 1 from ih2.lower_pumpworks_outings where player_id=$1 and progress->>'miteKeyClaim' is not null",[id],
            )).rowCount)reject('Check the Mite cache in the Valve gallery before displaying its key.');
            else if(action.keepsake==='collector-dial'&&!(await ownsCollectorDial(client,id)))
              reject('Earn the Blue Enamel Dial in a Collector rematch or recover it at the salvage tray first.');
            else if(action.keepsake===current)
              reject(action.keepsake==='quay-print'?'Three bells at dusk is already displayed.':
                action.keepsake==='river-crew-card'?CREW_CARD.name+' is already displayed.':action.keepsake==='mossward-plaque'?'Mind the Sweep is already displayed.':action.keepsake==='filter-mite-key'?'The Spare Key is already displayed.':action.keepsake==='briar-print'?'The pressed-leaf print is already displayed.':action.keepsake==='pond-print'?'The Pond Watch print is already displayed.':action.keepsake==='notice-hanging'?'The wall hanging is already displayed.':action.keepsake==='cider-print'?'The First Pressing print is already displayed.':action.keepsake==='collector-gauge'?'The Overdue Gauge is already displayed.':action.keepsake==='archive-chart'?'The Waterline Chart is already displayed.':action.keepsake==='collector-dial'?'The Blue Enamel Dial is already displayed.':action.keepsake==='alder-swatch'?'The alder swatch is already displayed.':action.keepsake?'This certificate is already displayed.':'The display is already empty.');
            else {
              const other=workroom?ownPlot.keepsake:ownPlot.workroom_keepsake;
              const moved=action.keepsake!==null&&action.keepsake===other;
              const remaining=moved?null:other;
              const entry=workroom?remaining:action.keepsake,second=workroom?action.keepsake:remaining;
              await client.query('update ih2.plots set keepsake=$2,workroom_keepsake=$3 where owner_id=$1',[id,entry,second]);
              state.revision++;
              state.observedAt=now;
              state.lastMessage=action.keepsake==='quay-print'?'Three bells at dusk displayed for visitors.':
                action.keepsake==='river-crew-card'?'Crew card displayed for visitors.':action.keepsake==='mossward-plaque'?'Mind the Sweep displayed for visitors.':action.keepsake==='drainage-permit'?'Drainage permit displayed for visitors.':action.keepsake==='makers-ribbon'?'Makers’ ribbon displayed for visitors.':action.keepsake==='filter-mite-key'?'Spare Key displayed for visitors.':action.keepsake==='briar-print'?'Officially Outdoors is on display.':action.keepsake==='pond-print'?'Pond Watch print displayed for visitors.':action.keepsake==='notice-hanging'?'Wall hanging displayed for visitors.':action.keepsake==='cider-print'?'First Pressing print displayed for visitors.':action.keepsake==='collector-gauge'?'Overdue Gauge displayed for visitors.':action.keepsake==='archive-chart'?'Waterline Chart displayed for visitors.':action.keepsake==='collector-dial'?'Blue Enamel Dial displayed for visitors.':action.keepsake==='alder-swatch'?'Alder swatch displayed for visitors.':
                action.keepsake?'Certificate displayed for visitors.':
                current==='quay-print'?'Print taken down. It stays in your Journal.':
                current==='river-crew-card'?'Crew card taken down. It stays in your Journal.':current==='mossward-plaque'?'Plaque taken down. It stays in your Journal.':current==='drainage-permit'?'Permit taken down. It stays in your Journal.':current==='makers-ribbon'?'Ribbon taken down. It stays in your Journal.':current==='filter-mite-key'?'Spare Key taken down. It stays in Journal.':current==='briar-print'?'Print taken down. It stays in your Journal.':
                current==='pond-print'?'Pond Watch print taken down. It stays in your Journal.':current==='notice-hanging'?'Wall hanging taken down. You still own it.':current==='cider-print'?'Print taken down. It stays in your Journal.':current==='collector-gauge'?'Gauge taken down. It stays in your Journal.':current==='archive-chart'?'Chart taken down. It stays in your Journal.':current==='collector-dial'?'Dial taken down. It stays in your Journal.':current==='alder-swatch'?'Frame taken down. The swatch stays in Journal.':'Frame taken down. The certificate stays in Journal.';
              if(moved&&action.keepsake)state.lastMessage=HOME_KEEPSAKES[action.keepsake].name+
                ' moved to the '+(workroom?'workroom':'entry')+' display.';
              result={ok:true,message:state.lastMessage,revision:state.revision,publicChanged:true};
            }
          }else if(action.kind==='start-lesson'||action.kind==='complete-lesson'||action.kind==='redeem-lesson'){
            await client.query('insert into ih2.maintenance_lessons(player_id) values($1) on conflict do nothing',[id]);
            const lesson=(await client.query('select * from ih2.maintenance_lessons where player_id=$1 for update',[id])).rows[0];
            if(lesson.legacy_satisfied)reject('Your earlier bridge participation is already recorded. No new lesson or charge is needed.');
            else if(action.kind==='start-lesson'){
              const bridge=(await client.query('select * from ih2.bridge where id=1 for update')).rows[0],route=bridge.contributed<bridge.target?'construction':'upkeep';
              if(!near(position,'workshop','bench'))reject('Walk to your work bench to start the lesson.');
              else if(lesson.started_at!==null)reject('This lesson has already started. Its materials are paid once.');
              else if(!state.stats.planterPlacedAfterCraft)reject('Make and place your first planter before starting maintenance.');
              else if(action.route!==route||action.expectedBridgeContributed!==bridge.contributed)reject('The project changed. Review the new lesson route; no materials were spent.');
              else if(Object.keys(MAINTENANCE_COST).some(key=>state.inventory[key as keyof typeof MAINTENANCE_COST]<1))reject('The lesson needs one scrap, one timber and one supplies. Nothing was spent.');
              else{for(const key of Object.keys(MAINTENANCE_COST) as Array<keyof typeof MAINTENANCE_COST>)state.inventory[key]-=MAINTENANCE_COST[key];await client.query('update ih2.maintenance_lessons set started_at=$2,ready_at=$3 where player_id=$1',[id,now,now+MAINTENANCE_MS]);state.revision++;state.observedAt=now;state.lastMessage='Maintenance lesson started: one of each material paid once. Ready in one minute; ordinary bench work keeps its own timer.';result={ok:true,message:state.lastMessage,revision:state.revision};}
            }else if(action.kind==='complete-lesson'){
              if(!near(position,'workshop','bench'))reject('Collect the lesson credit at your work bench.');
              else if(lesson.started_at===null||now<Number(lesson.ready_at))reject('The lesson is not ready yet.');
              else if(lesson.completed)reject('The lesson credit has already been collected.');
              else{await client.query('update ih2.maintenance_lessons set completed=true where player_id=$1',[id]);state.revision++;state.observedAt=now;state.lastMessage='Lesson complete. One paid maintenance credit is ready for the bridge committee; it is not a kit or currency.';result={ok:true,message:state.lastMessage,revision:state.revision};}
            }else{
              const bridge=(await client.query('select * from ih2.bridge where id=1 for update')).rows[0],route=bridge.contributed<bridge.target?'construction':'upkeep';
              if(!near(position,'square','bridge'))reject('Walk to the bridge committee to record your maintenance.');
              else if(!lesson.completed||lesson.redeemed)reject('You do not have an unused maintenance credit.');
              else if(action.route!==route||action.expectedBridgeContributed!==bridge.contributed)reject('The project changed. Your paid credit is safe; review its new route before recording it.');
              else{if(route==='construction')await this.fundBridge(client,now);await client.query('insert into ih2.maintenance_events(player_id,command_id,route,recorded_at) values($1,$2,$3,$4)',[id,action.id,route,now]);await client.query('update ih2.maintenance_lessons set redeemed=true,route=$2 where player_id=$1',[id,route]);await client.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing',[id,'maintenance-v1']);state.revision++;state.observedAt=now;state.lastMessage=route==='construction'?'Maintenance recorded toward the bridge. No kit or currency was created.':'Your upkeep inspection is recorded. No extra materials were charged.';result={ok:true,message:state.lastMessage,revision:state.revision};}
            }
          }else if (action.kind === 'contribute') {
            if (!near(position, 'square', 'bridge')) reject('Walk to the bridge committee before contributing.');
            else {
              const bridge = (await client.query('select * from ih2.bridge where id=1 for update')).rows[0];
              if (bridge.contributed >= bridge.target) reject('The bridge is fully funded. Keep your kit; construction or opening needs no extra payment.');
              else if (state.bridgeKits < 1) reject('You need one completed bridge kit. Nothing was spent.');
              else {
                state.bridgeKits--; state.revision++; state.observedAt = now;
                state.lastMessage = 'Contributed one bridge kit. The committee has recorded actual progress.';
                await this.fundBridge(client,now);
                await client.query('insert into ih2.bridge_contributions(player_id,command_id) values($1,$2)', [id, cmd.id]);
                await client.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing', [id, 'bridge-contributor-v1']);
                // Participation satisfies an unpaid lesson, but never consumes or cancels an already-paid credit.
                await client.query('insert into ih2.maintenance_lessons(player_id,legacy_satisfied) values($1,true) on conflict(player_id) do update set legacy_satisfied=true where ih2.maintenance_lessons.started_at is null',[id]);
                await client.query('insert into ih2.season_scores(player_id,season_key,points) values($1,$2,1) on conflict(player_id,season_key) do update set points=ih2.season_scores.points+1', [id, seasonKey(now)]);
                result = { ok: true, message: state.lastMessage, revision: state.revision };
              }
            }
          } else if(action.kind==='claim-plot'||action.kind==='upgrade-plot'){reject('Choose a home and review a construction quote. No immediate purchase was made.');
          } else {
            if (!ownPlot || ownPlot.id !== action.plotId) reject('Only the owner can arrange this plot.');
            else if (!near(position, 'square', 'plot')&&!(isHome(position.room)&&position.homePlotId===ownPlot.id)) reject('Walk to the housing notice or your own home to arrange furniture.');
            else if (action.action === 'place' && !action.prop) reject('Choose an owned furnishing to place.');
            else {
              const placement={id:action.id,expectedRevision:action.expectedRevision,action:action.action,slot:action.slot,...(action.prop?{prop:action.prop}:{}),...(action.fromSlot?{fromSlot:action.fromSlot}:{})};
              const applied=applyHomeArrangement(state,ownLayout!,placement,now);
              if (!applied.ok) reject(applied.message);
              else {
                await client.query('update ih2.plots set placements=$2,workroom_placements=$3 where owner_id=$1',[id,applied.layout.placements,applied.layout.workroomPlacements]);
                state=applied.state;
                result = { ok: true, message: applied.message, revision: state.revision };
              }
            }
          }
        }
      } else {
        let allowed = false;
        if(cmd.kind==='commission'){
          const action=commissionActionSchema.safeParse(cmd.commissionAction);
          allowed=action.success&&near(position,commissionLocation(action.data).room,commissionLocation(action.data).stopId);
        }else if(cmd.kind==='carpentry'){
          const action=carpentryActionSchema.safeParse(cmd.carpentryAction);
          // Equipping an owned tool is portable; earning and using it still require their stations.
          allowed=action.success&&(action.data.action==='equip-saw'||carpentryActionLocations(action.data).some(location=>near(position,location.room,location.stopId)));
        }else if(cmd.kind==='garden'){
          const action=gardenActionSchema.safeParse(cmd.gardenAction);
          allowed=action.success&&gardenActionLocations(action.data).some(location=>near(position,location.room,location.stopId));
        }else if(cmd.kind==='survey')allowed=typeof cmd.station==='string'&&!!surveyId(cmd.station)&&near(position,'square','survey-'+cmd.station);
        else if (cmd.kind === 'gather') allowed = typeof cmd.resource === 'string' && near(position, 'square', cmd.resource);
        else if (cmd.kind === 'craft' || cmd.kind === 'claim') allowed = near(position, 'workshop', 'bench');
        else if (cmd.kind === 'place' || cmd.kind === 'remove') allowed = position.room === 'workshop';
        if (!allowed) reject('Walk to the right place before using that action.');
        else if(cmd.kind==='craft'&&cmd.recipe===TRELLIS_ID&&!(await client.query(
          'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,VALLEY_PRESS_AWARD],
        )).rowCount)reject(TRELLIS_UNLOCK);
        else if(cmd.kind==='craft'&&cmd.recipe===POND_CHIME_ID&&!completePondWatch(sharedPondWatch(player.pond_watch)))
          reject(POND_CHIME_UNLOCK);
        else if(cmd.kind==='craft'&&cmd.recipe===RIVER_RUNNER_ID&&!waterlinePin(sharedRiverSurvey(player.river_survey)).owned)
          reject(RIVER_RUNNER_UNLOCK);
        else if(cmd.kind==='craft'&&cmd.recipe===KILN_SCREEN_ID&&!(await client.query(
          "select 1 from ih2.lower_pumpworks_outings where player_id=$1 and progress->>'kilnClaim' is not null",[id],
        )).rowCount)reject(KILN_SCREEN_UNLOCK);
        else {
          const virtual = structuredClone(state);
          const allocations=cmd.kind==='place'&&ownPlot?Object.fromEntries(PROP_IDS.map(prop=>[prop,homeAllocation(ownLayout!,prop)])):{};
          const applied = applyWorkshop(virtual, raw, now,allocations);
          if (!applied.ok) reject(applied.message);
          else {
            const owned = state.owned; state = applied.state;
            if (cmd.kind === 'place') state.owned = owned;
            if(cmd.kind==='commission'){
              const before=virtual.commission,after=state.commission;
              const visibleBefore=before.published||!!ownPlot&&homeAllocation(ownLayout!,'letterbox')>0;
              result.publicChanged=before.published!==after.published||before.motif!==after.motif&&(visibleBefore||after.published);
            }
            if(cmd.kind==='garden'){
              let publicChanged=state.garden.selectedMarker!==virtual.garden.selectedMarker;
              if((cmd.gardenAction as {action?:unknown})?.action==='submit-request'){
                const welcome=await client.query('update ih2.garden_welcome set credits=credits+1 where id=1 and credits<6 returning credits');
                publicChanged=welcome.rows.length>0;
                if(!publicChanged){applied.message='The welcome bed is already complete. Your personal request is recorded; no further public credit was needed.';state.lastMessage=applied.message;}
              }
              result.publicChanged=publicChanged;
            }
            if(cmd.kind==='carpentry'){
              result.publicChanged=false;
              if((cmd.carpentryAction as {action?:unknown})?.action==='record-easel'){
                const record=await client.query("update ih2.noticeboard set credits=credits+1,phase=case when credits+1=6 then 'installing' else phase end,started_at=case when credits+1=6 then $1 else started_at end,ready_at=case when credits+1=6 then $1+$2 else ready_at end where id=1 and credits<6 returning credits",[now,CARPENTRY_RULES.noticeMs]);
                result.publicChanged=record.rows.length>0;
                applied.message=result.publicChanged?'Craft recorded for the noticeboard. You keep your easel. Six records fund one twenty-four-hour installation.':'The noticeboard is already funded. Your personal craft record is kept; you retain the easel. No additional public credit was needed.';
                state.lastMessage=applied.message;
                const receipt=state.receipts.find(r=>r.id===cmd.id);if(receipt)receipt.message=applied.message;
              }
            }
            result = { ok: true, message: applied.message, revision: state.revision,...(cmd.kind==='gather'?{collection:collectionGrant(cmd.id,id,cmd.resource,virtual,state)}:{}),...(['garden','carpentry','commission'].includes(cmd.kind)?{publicChanged:result.publicChanged}: {}) };
          }
        }
      }
      const receipt = [cmd.id, hash(raw), result];
      if (result.ok) {
        const extra = orchardUpdate ? {column:'orchard',state:orchardUpdate}
          : pondUpdate ? {column:'pond_watch',state:pondUpdate}
          : riverUpdate ? {column:'river_survey',state:riverUpdate}
          : null;
        // The resident is already locked. Write the outcome and its receipts
        // together, then validate the complete snapshot before committing.
        await client.query(`
          with saved as (
            update ih2.players
            set workshop=$2,position=$3,quest_content_version=1,updated_at=now()${extra?', '+extra.column+'=$8':''}
            where id=$1 returning id
          ), orientation as (
            insert into ih2.quest_awards(player_id,quest_id,content_version)
              select id,'orientation-v1',1 from saved where $7::boolean
            on conflict do nothing
          )
          insert into ih2.command_receipts(player_id,command_id,payload_hash,result)
            select id,$4,$5,$6 from saved
        `, [id,state,authoritativePosition,...receipt,questStep(state).complete,...(extra?[extra.state]:[])]);
      } else {
        if (player.quest_content_version === 0) {
          // Content migration changes metadata only; stable award IDs survive and no reward is reissued.
          await client.query('update ih2.players set quest_content_version=1 where id=$1', [id]);
        }
        await client.query('insert into ih2.command_receipts(player_id,command_id,payload_hash,result) values($1,$2,$3,$4)', [id,...receipt]);
      }
      // The response validates the persisted workshop, home and active build
      // inside this transaction. A validation failure rolls back the receipt too.
      const snapshot = await this.readSnapshot(client, id, now);
      await client.query('commit'); return { ...result, replayed: false, snapshot };
    } catch (error) { await client.query('rollback'); throw error; }
    finally { client.release(); }
  }
}
