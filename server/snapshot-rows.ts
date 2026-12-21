import type {BorderFinish} from '../src/game/garden-fence.ts';
import {CIDER_SERVINGS} from '../src/game/cider-court-batch.ts';
import {TIDE_AWARDS} from '../src/game/quay.ts';
import {RIVER_CREW_AWARD,RIVER_CREW_WINDOW} from '../src/game/river-crew.ts';
import {PAPER_DUCK_COOLDOWN,PAPER_DUCK_MS} from '../src/game/paper-duck.ts';
import {MARKET_EXHIBIT_LIMIT} from '../src/game/market-exhibition.ts';
import {MAKERS_RIBBON_AWARD} from '../src/game/market-shelter.ts';
import {BRIAR_PRINT_AWARD,MOSSWARD_WIN_AWARD} from '../src/game/briar-print.ts';
import {VALLEY_PRESS_AWARD} from '../src/game/valley-print.ts';
import type {tailoringFromRow} from './tailoring.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
/** One statement, with the caller's transaction and clock. No cache or writes. */
import type {PoolClient} from 'pg';
import type {TownPosition,TownSnapshot} from './live-store.ts';
import type {privateHousing} from './housing.ts';
import type {WorkshopState} from '../src/game/live-workshop.ts';
import type {HomeKeepsake} from '../src/game/home-keepsake.ts';
import type {HomeLayout} from '../src/game/live-home-layout.ts';
import type {emptyYard} from '../src/design/housing-contract.ts';

type StoredTime=number|string|null;
type PlotRow={
 id:string;owner_id:string;name:string;level:1|2;
 placements:WorkshopState['placements'];workroom_placements:HomeLayout['workroomPlacements'];
 mounted_bird_box:boolean;
 fence_finish:BorderFinish|null;plan_id:string|null;yard:ReturnType<typeof emptyYard>;housing_revision:number;
 pennant_owned:boolean;letterbox_motif:unknown;keepsake:HomeKeepsake|null;workroom_keepsake:HomeKeepsake|null;windowsill_plant:unknown;
};
type BridgeRow={
 contributed:number;target:number;phase:TownSnapshot['bridge']['phase'];grandfathered:boolean;
 started_at:StoredTime;ready_at:StoredTime;opened_at:StoredTime;welcome_credits:number;
 notice_credits:number;notice_phase:TownSnapshot['noticeboard']['phase'];
 notice_started:StoredTime;notice_ready:StoredTime;notice_opened:StoredTime;
};
export type SnapshotRows={
 player:{id:string;name:string;workshop:WorkshopState;position:TownPosition;quest_content_version:number;orchard:unknown;river_survey:unknown;pond_watch:unknown;worn_headwear:unknown;worn_mosswalk_boots:boolean;valley_graft:unknown};
 plots:PlotRow[];bridge:BridgeRow;
 display_rows:Array<{id:string;name:string;marker:unknown;motif:unknown}>;
 awards:Array<{quest_id:string}>;
 collector_gauge_owned:boolean;
 archive_chart_owned:boolean;
 kiln_screen_pattern:boolean;
 filter_mite_key_owned:boolean;
 lower_recovery:unknown;
 collector_dial:unknown;
 incoming_favor_until:StoredTime;
 valley_court:unknown;
 cider_batch:unknown;
 market_fair:unknown;
 river_crew:unknown;
 survey_annex:unknown;
 alder_joinery:unknown;
 market_exhibition:unknown;
 home_guestbook:unknown;
 lesson:{started_at:StoredTime;ready_at:StoredTime;completed:boolean;redeemed:boolean;route:'construction'|'upkeep'|null;legacy_satisfied:boolean}|null;
 stamps:Array<{landmark_id:string}>;
 project_events:Array<{id:string;kind:'opened'|'grandfathered';effective_at:StoredTime;recorded_at:number|string}>;
 scores:Array<{player_id:string;name:string;points:number}>;
 cafe:Record<string,unknown>;housing_sites:TownSnapshot['housingSites'];
 housing:Awaited<ReturnType<typeof privateHousing>>;
 outing:{state:unknown}|null;
 glasshouse:unknown;
 glasshouse_review:unknown;
 glasshouse_plant:unknown;
 inkmint:unknown;
 tailoring:Parameters<typeof tailoringFromRow>[0];
};

// Explicit public projections keep other residents' private JSON out of the result.
// Numeric ordering is retained before emitting text plot IDs. JSON timestamps still
// pass through the original Number conversions and domain validation in TownStore.
const query = `select /* coherent-town-snapshot */
 jsonb_build_object('id',resident.id,'name',resident.name,'workshop',resident.workshop,
   'position',resident.position,'quest_content_version',resident.quest_content_version,'orchard',resident.orchard,'river_survey',resident.river_survey,'pond_watch',resident.pond_watch,'worn_headwear',resident.worn_headwear,'worn_mosswalk_boots',resident.worn_mosswalk_boots,'valley_graft',resident.valley_graft) as player,
 coalesce((select jsonb_agg(to_jsonb(v)-'plot_order' order by v.plot_order) from (
   select p.id as plot_order,p.id::text as id,p.owner_id,p.level,p.placements,p.workroom_placements,
     p.fence_finish,p.plan_id,p.yard,p.housing_revision,u.name,
     display.keepsake,display.workroom_keepsake,
     case when p.glasshouse_plant_visible and resident.position->>'homePlotId'=p.id::text
       and resident.position->>'room' in ('home','home-expanded')
       then (select jsonb_build_object('plant',plant,'striped',inkmint_phase='applied')
         from ih2.glasshouse_plants where player_id=p.owner_id and project_revision=1)
       else null end as windowsill_plant,
     exists(select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id='trail-pennant-v1') as pennant_owned,
     exists(select 1 from ih2.alder_joinery a where a.player_id=p.owner_id and a.collected is not null and a.mounted) as mounted_bird_box,
     case when u.workshop->'owned'->'letterbox'='1'::jsonb and u.workshop->'commission'->'madeCount'='1'::jsonb and
       (exists(select 1 from jsonb_each_text(p.placements) s where s.value='letterbox') or
        exists(select 1 from jsonb_each_text(p.workroom_placements) s where s.value='letterbox') or
        exists(select 1 from jsonb_each_text(p.yard) s where s.value='letterbox'))
       then u.workshop->'commission'->>'motif' else null end as letterbox_motif
   from ih2.plots p join ih2.players u on u.id=p.owner_id
   left join lateral (
     select max(item.id) filter(where item.slot='entry') as keepsake,
       max(item.id) filter(where item.slot='workroom') as workroom_keepsake
     from (values ('entry',p.keepsake),('workroom',p.workroom_keepsake)) as item(slot,id)
     where resident.position->>'homePlotId'=p.id::text
       and resident.position->>'room' in ('home','home-expanded')
       and (item.slot='entry' or p.level=2)
       and case item.id
         when 'naturalist' then (u.workshop->'sketches') ?& array['oak','birch','fruit']
         when 'woodland-certificate' then exists(
           select 1 from ih2.outings o where o.player_id=p.owner_id
             and o.state @> '{"journal":[{"variant":"wind"},{"variant":"soft-bank"}]}'::jsonb)
         when 'alder-swatch' then exists(
           select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id=$4)
         when 'pond-print' then u.pond_watch @> '{"version":1,"recorded":["pond-reeds","pond-water","pond-bank"]}'::jsonb
         when 'cider-print' then exists(
           select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id=$5)
         when 'drainage-permit' then exists(
           select 1 from ih2.survey_annex a where a.player_id=p.owner_id and a.permit)
         when 'makers-ribbon' then exists(
           select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id=$7)
         when 'briar-print' then exists(
           select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id=$6)
         when 'quay-print' then (
           select count(distinct q.quest_id)=cardinality($10::text[]) from ih2.quest_awards q
           where q.player_id=p.owner_id and q.quest_id=any($10::text[]))
         when 'river-crew-card' then exists(
           select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id=$8)
         when 'mossward-plaque' then exists(
           select 1 from ih2.quest_awards q where q.player_id=p.owner_id and q.quest_id=$9)
         when 'notice-hanging' then exists(
           select 1 from ih2.tailored_kerchiefs t where t.player_id=p.owner_id and t.hanging_collected_at is not null)
         when 'collector-gauge' then exists(
           select 1 from ih2.lower_pumpworks_outings d where d.player_id=p.owner_id and d.progress->>'collectorClaim' is not null)
         when 'collector-dial' then exists(
           select 1 from ih2.lower_pumpworks_outings d where d.player_id=p.owner_id
             and d.progress->>'collectorClaim' is not null
             and (d.progress->'collectorDial'->'recovery'->>'request' is not null
               or d.progress->'collectorDial'->'wins'->(-1)->>'outcome'='drop'))
         when 'filter-mite-key' then exists(
           select 1 from ih2.lower_pumpworks_outings d where d.player_id=p.owner_id and d.progress->>'miteKeyClaim' is not null)
         when 'archive-chart' then exists(
           select 1 from ih2.lower_pumpworks_outings d where d.player_id=p.owner_id and d.progress->>'archiveClaim' is not null)
         else false end
   ) display on true
 ) v),'[]'::jsonb) as plots,
 (select to_jsonb(v) from (
   select b.*,g.credits as welcome_credits,n.credits as notice_credits,n.phase as notice_phase,
     n.started_at as notice_started,n.ready_at as notice_ready,n.opened_at as notice_opened
   from ih2.bridge b cross join ih2.garden_welcome g cross join ih2.noticeboard n
   where b.id=1 and g.id=1 and n.id=1
 ) v) as bridge,
 coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from (
   select id,name,
     case when workshop->'garden'->'markers' ? (workshop->'garden'->>'selectedMarker') then workshop->'garden'->>'selectedMarker' else null end as marker,
     case when workshop->'owned'->'letterbox'='1'::jsonb and workshop->'commission'->'madeCount'='1'::jsonb and workshop->'commission'->'published'='true'::jsonb then workshop->'commission'->>'motif' else null end as motif
   from ih2.players where workshop->'garden'->'markers' ? (workshop->'garden'->>'selectedMarker')
     or (workshop->'owned'->'letterbox'='1'::jsonb and workshop->'commission'->'madeCount'='1'::jsonb and workshop->'commission'->'published'='true'::jsonb)
 ) v),'[]'::jsonb) as display_rows,
 coalesce((select jsonb_agg(to_jsonb(v) order by v.quest_id) from (
   select quest_id from ih2.quest_awards where player_id=$1
 ) v),'[]'::jsonb) as awards,
 (expedition.progress->>'collectorClaim') is not null as collector_gauge_owned,
 (expedition.progress->>'archiveClaim') is not null as archive_chart_owned,
 (expedition.progress->>'kilnClaim') is not null as kiln_screen_pattern,
 (expedition.progress->>'miteKeyClaim') is not null as filter_mite_key_owned,
 expedition.progress->'recovery' as lower_recovery,
 expedition.progress->'collectorDial' as collector_dial,
 (select max(f.expires_at) from ih2.supply_favors f
   where f.recipient_id=resident.id and f.state='waiting' and f.expires_at>$2) as incoming_favor_until,
 case when resident.position->>'room'='hidden-valley' then (
   select jsonb_build_object('credits',v.credits,'startedAt',v.started_at,'readyAt',v.ready_at)
   from ih2.valley_court v where v.id=1
 ) end as valley_court,
 case when resident.position->>'room'='hidden-valley' then (
   select jsonb_build_object('id',b.batch_id,'startedAt',b.started_at,
    'remaining',${CIDER_SERVINGS}-cardinality(b.collectors),'mine',$1=any(b.collectors))
   from ih2.cider_court_batch b where b.id=1 and b.batch_id is not null
 ) end as cider_batch,
 (select jsonb_build_object('makers',f.makers,'startedAt',f.started_at,'readyAt',f.ready_at)
  from ih2.market_fair f where f.id=1) as market_fair,
 jsonb_build_object(
   'own',case when exists(select 1 from ih2.quest_awards q where q.player_id=$1 and q.quest_id=$8) then 'earned'
       when exists(select 1 from ih2.river_crew_readings d where d.completed_at is not null
         and (d.first_resident=$1 or d.partner_resident=$1)) then 'ready' else 'unrecorded' end,
   'hold',case when resident.position->>'room'='square' then (
     select jsonb_build_object('side',d.first_side,'until',d.started_at+${RIVER_CREW_WINDOW},'mine',d.first_resident=$1)
     from ih2.river_crew_readings d where d.completed_at is null and d.started_at+${RIVER_CREW_WINDOW}>$2
   ) else null end
  ) as river_crew,
 (select jsonb_build_object('intake',a.intake,'drain',a.drain,'permit',a.permit)
  from ih2.survey_annex a where a.player_id=$1) as survey_annex,
 (select jsonb_build_object('first',a.first,'second',a.second,'started',a.started,'collected',a.collected)
  from ih2.alder_joinery a where a.player_id=$1) as alder_joinery,
 case when exists (select 1 from ih2.market_fair f where f.id=1 and f.ready_at<=$2)
   then jsonb_build_object(
    'own',(select e.keepsake from ih2.market_exhibits e where e.player_id=$1),
    'display',coalesce((select jsonb_agg(
     jsonb_build_object('name',v.name,'keepsake',v.keepsake)
     order by v.posted_at desc,v.player_id) from (
        select r.name,e.keepsake,e.posted_at,e.player_id
        from ih2.market_exhibits e join ih2.players r on r.id=e.player_id
        order by e.posted_at desc,e.player_id limit ${MARKET_EXHIBIT_LIMIT}
      ) v),'[]'::jsonb)
   ) end as market_exhibition,
 case when resident.position->>'room' in ('home','home-expanded') then (
   select jsonb_build_object('plotId',g.id::text,'open',g.guestbook_open,
     'mine',g.guestbook_notes @> jsonb_build_array(jsonb_build_object('guestId',resident.id)),
     'notes',case when g.guestbook_open or g.owner_id=resident.id then coalesce((
       select jsonb_agg(stamp.note||jsonb_build_object('name',u.name) order by stamp.ordinal)
       from jsonb_array_elements(g.guestbook_notes) with ordinality as stamp(note,ordinal)
       join ih2.players u on u.id=stamp.note->>'guestId'
     ),'[]'::jsonb) else '[]'::jsonb end) ||
     case when g.guestbook_ducks and (g.guestbook_open or g.owner_id=resident.id) then
       jsonb_build_object('duck',jsonb_build_object('readyAt',coalesce(g.guestbook_duck_at+${PAPER_DUCK_COOLDOWN},0)) ||
        case when g.guestbook_duck_name is not null and g.guestbook_duck_at+${PAPER_DUCK_MS}>$2 then
         jsonb_build_object('active',jsonb_build_object('name',g.guestbook_duck_name,
          'until',g.guestbook_duck_at+${PAPER_DUCK_MS}))
        else '{}'::jsonb end)
      else '{}'::jsonb end
   from ih2.plots g where g.id=case when resident.position->>'homePlotId' ~ '^[1-9][0-9]{0,17}$'
     then (resident.position->>'homePlotId')::bigint end
 ) end as home_guestbook,
 (select to_jsonb(v) from ih2.maintenance_lessons v where v.player_id=$1) as lesson,
 coalesce((select jsonb_agg(to_jsonb(v) order by v.landmark_id) from (
   select landmark_id from ih2.trail_stamps where player_id=$1
 ) v),'[]'::jsonb) as stamps,
 coalesce((select jsonb_agg(to_jsonb(v) order by v.recorded_at,v.id) from ih2.project_events v),'[]'::jsonb) as project_events,
 coalesce((select jsonb_agg(to_jsonb(v) order by v.points desc,v.player_id) from (
   select s.player_id,u.name,s.points from ih2.season_scores s join ih2.players u on u.id=s.player_id where s.season_key=$3
 ) v),'[]'::jsonb) as scores,
 (select to_jsonb(v) from ih2.cafe_project v where v.id=1) as cafe,
 coalesce((select jsonb_agg(to_jsonb(v)-'plot_order' order by v.plot_order) from (
   select b.plot_id as plot_order,b.plot_id::text as "plotId",b.owner_id as "ownerId",p.name as "ownerName",
     case when (b.build->>'readyAt')::bigint<=$2 then 'ready' else 'building' end as phase
   from ih2.housing_builds b join ih2.players p on p.id=b.owner_id where b.completed_at is null
 ) v),'[]'::jsonb) as housing_sites,
 jsonb_build_object(
   'build',(select build from ih2.housing_builds where owner_id=$1 and completed_at is null),
   'quote',(select quote from ih2.housing_quotes where owner_id=$1 order by ordinal desc limit 1),
   'nextPlotId',(select (greatest(coalesce((select max(id) from ih2.plots),0),coalesce((select max(plot_id) from ih2.housing_builds),0))+1)::text)
 ) as housing,
 (select jsonb_build_object('state',v.state) from ih2.outings v where v.player_id=$1) as outing,
 (select v.state from ih2.glasshouse_project v where v.id=1) as glasshouse,
 (select v.review from ih2.glasshouse_reviews v where v.player_id=$1) as glasshouse_review,
 (select v.plant from ih2.glasshouse_plants v where v.player_id=$1 and v.project_revision=1) as glasshouse_plant,
 (select jsonb_build_object('phase',v.inkmint_phase,'readyAt',v.inkmint_ready_at)
    from ih2.glasshouse_plants v where v.player_id=$1 and v.project_revision=1) as inkmint,
 (select jsonb_build_object('started_at',t.started_at,'ready_at',t.ready_at,'collected_at',t.collected_at,'worn',t.worn,'dye',t.dye,'tie',t.tie,
     'edging_started_at',t.edging_started_at,'edging_ready_at',t.edging_ready_at,
     'edging_collected_at',t.edging_collected_at,'gold_edge',t.gold_edge,'hanging_started_at',t.hanging_started_at,
     'hanging_ready_at',t.hanging_ready_at,'hanging_collected_at',t.hanging_collected_at,'workshop_coat',t.workshop_coat,'rain_cape',t.rain_cape,'market_shirt',t.market_shirt,'work_trousers',t.work_trousers,'copperwork_gloves',t.copperwork_gloves,'catalog_apron',t.catalog_apron,'practice_marks',t.practice_marks)
    from ih2.tailored_kerchiefs t where t.player_id=$1) as tailoring
 from ih2.players resident
 left join ih2.lower_pumpworks_outings expedition on expedition.player_id=resident.id
 where resident.id=$1`;

export async function readSnapshotRows(client:PoolClient,id:string,now:number,key:string):Promise<SnapshotRows|undefined>{
 const {rows}=await client.query<SnapshotRows>(query,[id,now,key,MOSSBANK_AWARDS.finish,VALLEY_PRESS_AWARD,BRIAR_PRINT_AWARD,MAKERS_RIBBON_AWARD,RIVER_CREW_AWARD,MOSSWARD_WIN_AWARD,Object.values(TIDE_AWARDS)]);
 return rows[0];
}
