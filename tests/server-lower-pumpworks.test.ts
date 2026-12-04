import {lowerRecoverySite,RECOVERY_WINDOW_MS} from '../src/game/lower-recovery.ts';
import {BIND_OPENING_MS} from '../src/game/breeze-spells.ts';
import {PUMPWORKS_DOOR,PUMPWORKS_SAFE_BENCH} from '../src/game/pumpworks-room.ts';
import {STORMGLASS_ORDER_MS} from '../src/game/stormglass-caster.ts';
import {REPEATER_ORDER_MS,REPEATER_RELOAD_MS} from '../src/game/hedgerow-repeater.ts';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {test} from 'node:test';
import {setTimeout as delay} from 'node:timers/promises';
import {database, migrate} from '../server/db.ts';
import {createTownServer} from '../server/http.ts';
import {TownStore, type TownPosition} from '../server/live-store.ts';
import {FieldStore} from '../server/field-store.ts';
import {LowerWorksStore} from '../server/lower-pumpworks-store.ts';
import {CollectorDialStore} from '../server/collector-dial-store.ts';
import {DIAL_DROP_CHANCE,DIAL_INTERVAL_MS} from '../src/game/collector-dial.ts';
import {COLLECTOR_BELL, COLLECTOR_SALVAGE_TRAY, DEPTHS_HATCH, LANDING_BENCH, LOWER_ROOMS, LOWER_START, START, LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {COLLECTOR_SALVAGE, collectorSalvageRemaining, freshLowerProgress, LOWER_ENEMIES, LOWER_LOOT, ORCHARD_SNACK_RECOVERY_MS, PRESSURE_RADIUS, TOOL_LOOT, distance, type LowerInput, type LowerReply, type LowerView} from '../src/game/lower-pumpworks.ts';
import {freshPumpworks, MAX_FIELD_REVISION} from '../src/game/pumpworks.ts';
import {FIRST_AID_CHECKPOINT,type SharedFieldView} from '../src/game/shared-field.ts';
import {newOrchard} from '../src/game/orchard.ts';
import type {SnackAction} from '../src/game/snack-shelf.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {STORAGE_LIMIT} from '../src/game/live-workshop.ts';
import {routeTo, SHARED_FIRST_AID_STOPS, worlds, type Point} from '../src/game/world.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const nativeData=process.env.IH2_GLASSHOUSE_TEMP_DATA;
if(target){
  const url=new URL(target);
  const ci=process.env.CI==='true'&&url.port==='5432'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
  const local=url.port==='55434'&&process.env.IH2_PG_CONTAINER==='idle-hands-2-cafe-candidate-pg';
  const native=url.port==='56371'&&nativeData&&/^\/(?:private\/)?tmp\/ih2-new-db\.[a-zA-Z0-9]+\/data$/.test(nativeData);
  assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||local||native),
    'Dungeon checks require the dedicated disposable town database.');
}

test('Lower Pumpworks verifies room, contact, ownership, inventory capacity and a recoverable lift', {skip:!target,timeout:50000},async()=>{
  const pool=database(target);
  let now=Date.UTC(2026,10,25,22),transportAt=1;
  const residents=[{id:'lower-hazel',name:'Hazel'},{id:'lower-birch',name:'Birch'}];
  const launch=()=>createTownServer({pool,secret:'isolated-lower-pumpworks-fixture-key',now:()=>now,transportNow:()=>transportAt,port:0,fixtureResidents:residents});
  let app=launch(),base='';
  const store=new TownStore(pool,{now:()=>now});
  const fieldStore=new FieldStore(pool);
  const streams:AbortController[]=[];
  const cookies=new Map<string,string>();
  const firstAidFrames=new Map<string,SharedFieldView[]>();
  const positions=new Map<string,TownPosition>();
  const hazel=residents[0]!.id,birch=residents[1]!.id;

  async function send(id:string,path:string,data?:unknown){
    transportAt+=155;
    return fetch(base+'/api/town/'+path,{method:data===undefined?'GET':'POST',headers:{
      'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookies.get(id)??'',
      ...(data===undefined?{}:{Origin:base,'Content-Type':'application/json'}),
    },body:data===undefined?undefined:JSON.stringify(data)});
  }
  async function connect(id:string){
    const logged=await send(id,'login',{fixtureId:id});
    assert.equal(logged.status,200);
    cookies.set(id,logged.headers.get('set-cookie')!.split(';')[0]!);
    const stream=new AbortController();
    streams.push(stream);
    const response=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookies.get(id)!},signal:stream.signal});
    assert.equal(response.status,200);
    const inbox:LowerView[]=[];
    const fieldInbox:SharedFieldView[]=[];
    firstAidFrames.set(id,fieldInbox);
    void (async()=>{
      const decoder=new TextDecoder();
      let pending='';
      for await(const chunk of response.body!){
        pending+=decoder.decode(chunk,{stream:true});
        let edge:number;
        while((edge=pending.indexOf('\n\n'))>=0){
          const frame=pending.slice(0,edge);
          pending=pending.slice(edge+2);
          if(frame.startsWith('event: depths\n'))inbox.push(JSON.parse(frame.split('\ndata: ')[1]!));
          if(frame.startsWith('event: field\n'))fieldInbox.push(JSON.parse(frame.split('\ndata: ')[1]!));
        }
      }
    })().catch(()=>{});
    return inbox;
  }
  async function view(id:string):Promise<LowerView>{
    const response=await send(id,'depths');
    assert.equal(response.status,200);
    return (await response.json()).view;
  }
  async function act(id:string,input:LowerInput):Promise<LowerReply>{
    const response=await send(id,'depths',input);
    assert.equal(response.status,200,await response.clone().text());
    return response.json();
  }
  async function waitFor(id:string,predicate:(value:LowerView)=>boolean){
    let current=await view(id);
    for(let tries=0;tries<65&&!predicate(current);tries++){
      now+=100;
      current=await view(id);
    }
    assert.ok(predicate(current),'Expected an observable phase in the real dungeon server');
    return current;
  }
  async function move(id:string,next:TownPosition){
    now+=160;
    const response=await send(id,'movement',next);
    const body=await response.json();
    if(response.ok)positions.set(id,body.position);
    return {ok:response.ok,status:response.status,body};
  }
  async function walk(id:string,to:Point){
    const current=positions.get(id)!;
    const path=routeTo(current.room,current.position,to,worlds[current.room]);
    assert.ok(path.length,'Destination reachable by collision-safe paths');
    let from=current.position;
    for(const point of path){
      const steps=Math.max(1,Math.ceil(Math.hypot(point.x-from.x,point.y-from.y)/.74));
      for(let index=1;index<=steps;index++){
        const placed=await move(id,{room:current.room,position:{x:from.x+(point.x-from.x)*index/steps,y:from.y+(point.y-from.y)*index/steps}});
        assert.equal(placed.status,200,JSON.stringify(placed.body));
      }
      from=point;
    }
  }
  const portal=(room:typeof LOWER_ROOMS[number],id:string)=>LOWER_WORLDS[room].stops.find(stop=>stop.id===id)!;
  const claim=():LowerInput=>({kind:'tool-chest',id:randomUUID()});
  const strike=(active:LowerView):LowerInput=>({kind:'combat',id:randomUUID(),encounter:active.encounter!,turn:active.turn,action:'strike'});

  try{
    if(nativeData){
      const actual=(await pool.query('show data_directory')).rows[0].data_directory;
      assert.equal(realpathSync(actual),realpathSync(nativeData));
    }
    await migrate(pool);
    await pool.query('delete from ih2.players where id=any($1)',[residents.map(player=>player.id)]);
    for(const resident of residents){
      const initial=await store.ensurePlayer(resident.id,resident.name);
      await store.savePosition(resident.id,{room:'pumpworks',position:DEPTHS_HATCH.point});
      positions.set(resident.id,{room:'pumpworks',position:DEPTHS_HATCH.point});
      const state={...freshPumpworks(),rod:'equipped',oatcake:'packed',satchel:'carried'};
      await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[resident.id,state]);
      if(resident.id===birch){
        initial.workshop.inventory.scrap=STORAGE_LIMIT;
        await pool.query('update ih2.players set workshop=$2 where id=$1',[birch,initial.workshop]);
      }
    }
    base='http://127.0.0.1:'+await app.listen();
    const hazelFrames=await connect(hazel);
    const birchFrames=await connect(birch);
    const [upper,lower]=LOWER_ROOMS;
    await Promise.all([hazel,birch].map(async id=>assert.equal((await move(id,{room:upper,position:START})).status,200)));
    const ration:LowerInput={id:randomUUID(),kind:'eat'};
    assert.equal((await act(hazel,ration)).ok,false);
    assert.equal((await fieldStore.read(hazel)).state.oatcake,'packed');
    assert.equal((await act(hazel,claim())).ok,false,'Door-level presence alone cannot claim the chest');
    assert.equal((await move(hazel,{room:upper,position:{x:33,y:28}})).status,409,'Movement credit forbids a remote teleport');
    await walk(hazel,portal(upper,'depths-lift-top').point);
    assert.equal((await move(hazel,{room:lower,position:portal(upper,'depths-lift-top').arrival!})).status,409);

    await walk(hazel,{x:14,y:10});
    let active=await view(hazel);
    assert.ok(active.encounter,'The mite reacts to confirmed nearby movement');
    const other=await view(birch);
    assert.equal(other.enemy,null);
    assert.equal(other.strikeCue,undefined);
    const wrong={...strike(active),encounter:randomUUID()} as LowerInput;
    assert.equal((await act(hazel,wrong)).ok,false);
    for(let attempt=0;attempt<42&&active.enemy?.phase!=='windup';attempt++){
      now+=110;
      active=await view(hazel);
    }
    assert.equal(active.enemy?.phase,'windup');
    now+=100;
    const ward=await act(hazel,{kind:'combat',action:'brace',id:randomUUID(),encounter:active.encounter!,turn:active.turn});
    assert.equal(ward.ok,true);
    now=active.enemy!.until+1;
    active=await view(hazel);
    assert.equal(active.progress.health,8);
    assert.equal(active.enemy?.phase,'opening');
    assert.equal(active.strikeCue,'ready');
    const proper=strike(active);
    const practiceBefore=(await fieldStore.read(hazel)).state;
    const hit=await act(hazel,proper);
    assert.equal(hit.ok,true,hit.message);
    assert.equal(hit.view.enemy?.health,1);
    assert.equal(hit.view.strikeCue,'resetting');
    assert.equal((await act(hazel,proper)).replayed,true);
    assert.deepEqual((await fieldStore.read(hazel)).state,practiceBefore,'A landed hit and its replay do not each write the field record.');
    now+=520;
    const miteClear=await act(hazel,strike(await view(hazel)));
    assert.equal(miteClear.view.progress.miteCleared,true);
    assert.match(miteClear.message,/Rodwork \+4 · Rank 1/);
    const learned=(await fieldStore.read(hazel)).state;
    assert.equal(learned.weaponPractice?.rod,4);
    assert.equal(learned.revision,practiceBefore.revision+1);
    // The stale clear attempts a practice write first. Losing the dungeon
    // revision must roll that field change back within the same transaction.
    await assert.rejects(new LowerWorksStore(pool).advance(hazel,active.progress,{miteCleared:true},{
      training:{weapon:'rod',earned:4},
    }),/dungeon progress changed/);
    assert.deepEqual((await fieldStore.read(hazel)).state,learned);

    const keyCache=portal(upper,'depths-mite-cache');
    const keyClaim:LowerInput={kind:'mite-cache',id:randomUUID()};
    assert.match((await act(hazel,keyClaim)).message,/Walk to the chest/);
    assert.equal((await store.snapshot(hazel)).filterMiteKeyOwned,undefined);
    await walk(hazel,keyCache.point);
    const inventoryBeforeKey=(await store.snapshot(hazel)).workshop.inventory;
    const keyReplies=await Promise.all([act(hazel,keyClaim),act(hazel,keyClaim)]);
    assert.ok(keyReplies.every(reply=>reply.ok));
    assert.equal(keyReplies.filter(reply=>reply.replayed).length,1);
    assert.equal((await act(hazel,{...keyClaim,id:randomUUID()})).ok,false);
    assert.equal((await store.snapshot(hazel)).filterMiteKeyOwned,true);
    assert.equal((await store.snapshot(birch)).filterMiteKeyOwned,undefined);
    assert.deepEqual((await store.snapshot(hazel)).workshop.inventory,inventoryBeforeKey);

    const chest=portal(upper,'depths-tool-chest');
    await walk(hazel,chest.point);
    const replyId=claim();
    const duplicate=await Promise.all([act(hazel,replyId),act(hazel,replyId)]);
    assert.ok(duplicate.every(result=>result.ok));
    assert.equal(duplicate.filter(result=>result.replayed).length,1);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,TOOL_LOOT.scrap);
    assert.equal((await act(hazel,claim())).ok,false);

    await walk(birch,chest.point);
    assert.match((await act(birch,claim())).message,/Make room/);
    assert.equal((await view(birch)).progress.toolClaim,null);
    assert.equal((await store.snapshot(birch)).workshop.inventory.scrap,STORAGE_LIMIT);

    const archive=portal(upper,'depths-archive-chest'), archiveClaim:LowerInput={kind:'archive-chest',id:randomUUID()};
    await walk(hazel,archive.point);
    assert.match((await act(hazel,archiveClaim)).message,/crawler is guarding/);
    assert.equal((await store.snapshot(hazel)).archiveChartOwned,undefined);
    await walk(hazel,{x:46.4,y:24.1});
    const clearedApproach=await view(hazel);
    assert.equal(clearedApproach.enemy,null,'The west passage bypasses the crawler');
    await walk(hazel,{x:47.55,y:24.1});
    const firstSweep=await waitFor(hazel,current=>current.enemy?.warning?.kind==='sweep');
    now=firstSweep.enemy!.until+1;
    const hitBySweep=await view(hazel);
    assert.equal(hitBySweep.progress.health,clearedApproach.progress.health-2);
    const snacks=await Promise.all([act(hazel,ration),act(hazel,ration)]);
    assert.equal(snacks.filter(reply=>reply.replayed).length,1);
    assert.ok(snacks.every(reply=>reply.ok&&reply.view.progress.health===clearedApproach.progress.health));
    assert.equal((await fieldStore.read(hazel)).state.oatcake,'used');
    assert.equal((await fieldStore.read(birch)).state.oatcake,'packed');
    const sweep=await waitFor(hazel,current=>current.enemy?.warning?.kind==='sweep');
    assert.equal(sweep.enemy?.id,'crawler');
    assert.equal((await view(birch)).progress.crawlerCleared,false);
    await walk(hazel,{x:49.1,y:22.55});
    now=sweep.enemy!.until+1;
    const dodged=await view(hazel);
    assert.equal(dodged.progress.health,clearedApproach.progress.health);
    assert.equal(dodged.enemy?.phase,'opening');
    assert.equal((await act(hazel,strike(dodged))).view.enemy?.health,4);
    now+=520;
    const finishingStrike=strike(await view(hazel));
    const studied=await act(hazel,finishingStrike);
    assert.ok(studied.view.progress.crawlerCleared);
    assert.match(studied.message,/Rodwork \+4/);
    assert.equal((await act(hazel,finishingStrike)).replayed,true);
    assert.equal((await fieldStore.read(hazel)).state.weaponPractice?.rod,8);
    assert.equal((await (await send(hazel,'field')).json()).view.state.weaponPractice.rod,8);
    assert.equal((await fieldStore.read(birch)).state.weaponPractice,undefined);
    await walk(hazel,archive.point);
    const openedArchive=await act(hazel,archiveClaim);
    assert.equal(openedArchive.stockChanged,true);
    assert.match(openedArchive.message,/Archive Waterline Chart/);
    assert.equal((await store.snapshot(hazel)).archiveChartOwned,true);
    assert.equal((await store.snapshot(birch)).archiveChartOwned,undefined);
    assert.equal((await act(hazel,archiveClaim)).replayed,true);
    assert.equal((await act(hazel,{...archiveClaim,id:randomUUID()})).ok,false);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.supplies,1);

    const stair=portal(upper,'depths-stairs-down');
    await walk(hazel,stair.point);
    assert.equal((await move(hazel,{room:lower,position:LOWER_START})).status,200);
    const freight=portal(lower,'depths-lift-bottom');
    await walk(hazel,freight.point);
    assert.equal((await move(hazel,{room:upper,position:freight.arrival!})).status,200);
    assert.equal((await view(hazel)).progress.liftOpen,true);
    assert.equal((await view(birch)).progress.liftOpen,false);
    const liftTop=portal(upper,'depths-lift-top');
    await walk(hazel,liftTop.point);
    assert.equal((await move(hazel,{room:lower,position:liftTop.arrival!})).status,200);
    const kiln=portal(lower,'depths-kiln-chest');
    await walk(hazel,kiln.point);
    assert.equal((await view(hazel)).enemy,null,'The kiln route bypasses the boss');
    assert.equal((await act(hazel,{kind:'kiln-chest',id:replyId.id})).ok,false,'A request ID cannot claim another chest');
    const kilnReward=await act(hazel,{kind:'kiln-chest',id:randomUUID()});
    assert.ok(kilnReward.ok);
    assert.match(kilnReward.message,/Patchwork Screen pattern learned/);
    const artisan=await store.snapshot(hazel);
    assert.equal(artisan.workshop.inventory.timber,1);
    assert.equal(artisan.kilnScreenPattern,true);
    assert.equal((await store.snapshot(birch)).kilnScreenPattern,undefined);

    const catwalk=[
      {x:35.15,y:24.5},{x:35.2,y:22.1},{x:30.1,y:22.1},{x:30.1,y:15.5},{x:25.5,y:14.5},
    ];
    for(const point of [...catwalk,...catwalk.slice(0,-1).reverse()]){
      await walk(hazel,point);
      assert.ok(distance(positions.get(hazel)!.position,point)<.001);
      assert.equal((await view(hazel)).enemy,null,'The wheelhouse stays outside the boss encounter.');
    }

    const boss=LOWER_ENEMIES.collector;
    const bossChest=portal(lower,'depths-collector-chest');
    await walk(hazel,bossChest.point);
    const prize={kind:'collector-reward',id:randomUUID()} as const;
    assert.match((await act(hazel,prize)).message,/guarding/);
    assert.equal((await store.snapshot(hazel)).collectorGaugeOwned,undefined);
    async function openCollector(){
      let noticedPressure=false;
      const windup=await waitFor(hazel,value=>value.enemy?.phase==='windup');
      const attack=windup.enemy!.warning!;
      if(attack.kind==='pressure'){
        noticedPressure=true;
        const away={x:attack.from.x>42?attack.from.x-3.55:attack.from.x+3.55,y:attack.from.y};
        assert.ok(distance(away,attack.from)>PRESSURE_RADIUS);
        await walk(hazel,away);
      }else{
        now=Math.max(now,windup.enemy!.until-1000);
        const braced=await act(hazel,{kind:'combat',action:'brace',id:randomUUID(),encounter:windup.encounter!,turn:windup.turn});
        assert.equal(braced.ok,true,braced.message);
      }
      now=Math.max(now,windup.enemy!.until+1);
      const opening=await waitFor(hazel,value=>value.enemy?.phase==='opening');
      await walk(hazel,opening.enemy!.position);
      return noticedPressure;
    }
    let sawPressure=false;
    for(let openingIndex=0;openingIndex<4;openingIndex++){
      sawPressure=(await openCollector())||sawPressure;
      const counter=await act(hazel,strike(await view(hazel)));
      assert.equal(counter.ok,true,counter.message);
      if(openingIndex===0){
        now+=475;
        const second=await act(hazel,strike(await view(hazel)));
        assert.equal(second.ok,false,'Only one Collector counter is credited per opening');
        assert.equal(second.view.enemy?.health,boss.health-4);
      }
    }
    assert.equal(sawPressure,true);
    assert.equal((await view(hazel)).progress.collectorCleared,true);
    assert.equal((await view(birch)).progress.collectorCleared,false);
    assert.equal((await view(hazel)).collectorChallenge,undefined,'The first clear alone does not award a rematch');
    assert.equal((await view(hazel)).collectorDial,undefined);
    await walk(hazel,COLLECTOR_BELL.point);
    assert.match((await act(hazel,{kind:'ring-collector-bell',id:randomUUID(),token:randomUUID()})).message,/Collect the trophy/);
    await walk(hazel,bossChest.point);
    const beforePrize=(await store.snapshot(hazel)).workshop;
    const full={...beforePrize,inventory:{scrap:STORAGE_LIMIT,timber:0,supplies:0}};
    await pool.query('update ih2.players set workshop=$2 where id=$1',[hazel,full]);
    const fullPrize=await act(hazel,prize);
    assert.equal(fullPrize.ok,false);
    assert.match(fullPrize.message,/Free 5 material spaces/);
    assert.equal(fullPrize.view.progress.collectorClaim,null);
    assert.equal((await store.snapshot(hazel)).collectorGaugeOwned,undefined);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,STORAGE_LIMIT);
    await pool.query('update ih2.players set workshop=$2 where id=$1',[hazel,beforePrize]);
    // Force the claim write to fail after the stock update. Both writes must roll back.
    await pool.query(`create function ih2.depths_qa_fail_receipt() returns trigger language plpgsql as
      $$begin raise exception 'isolated dungeon receipt failure';end$$;
      create trigger depths_qa_fail_receipt before update on ih2.lower_pumpworks_outings
      for each row when (new.progress->>'collectorClaim' is not null)
      execute function ih2.depths_qa_fail_receipt()`);
    try{
      const failed=await send(hazel,'depths',prize);
      assert.equal(failed.status,500);
      await failed.text();
      assert.deepEqual((await store.snapshot(hazel)).workshop,beforePrize);
      assert.equal((await view(hazel)).progress.collectorClaim,null);
    }finally{
      await pool.query('drop trigger depths_qa_fail_receipt on ih2.lower_pumpworks_outings; drop function ih2.depths_qa_fail_receipt()');
    }
    const award=await act(hazel,prize);
    assert.equal(award.ok,true,award.message);
    assert.match(award.message,/Training point earned/);
    const awardReplay=await act(hazel,prize);
    assert.equal(awardReplay.replayed,true);
    assert.doesNotMatch(awardReplay.message,/Training point earned/);
    const afterPrize=await store.snapshot(hazel);
    assert.equal(afterPrize.collectorGaugeOwned,true);
    assert.equal(afterPrize.workshop.inventory.scrap,beforePrize.inventory.scrap+LOWER_LOOT['collector-reward'].stock.scrap);
    assert.equal(afterPrize.workshop.inventory.supplies,beforePrize.inventory.supplies+LOWER_LOOT['collector-reward'].stock.supplies);
    assert.equal((await store.snapshot(birch)).collectorGaugeOwned,undefined);

    const originalPractice=(await fieldStore.read(hazel)).state.weaponPractice;
    assert.equal(originalPractice?.rod,16);
    const bell={kind:'ring-collector-bell',id:randomUUID(),token:(await view(hazel)).collectorChallenge!.token} as const;
    assert.equal((await act(hazel,bell)).ok,false,'A remote bell input cannot arm a fight');
    await walk(hazel,COLLECTOR_BELL.point);
    assert.equal((await act(hazel,bell)).view.collectorChallenge?.status,'armed');
    assert.equal((await act(hazel,bell)).replayed,true,'Repeating the same accepted ring retains its attempt');
    await walk(hazel,bossChest.point);
    const firstMatch=await view(hazel);
    assert.equal(firstMatch.collectorChallenge?.status,'fighting');
    await walk(hazel,COLLECTOR_BELL.point);
    const retired=await view(hazel);
    assert.equal(retired.collectorChallenge?.status,'ended');
    assert.equal(retired.enemy,null);
    assert.equal((await act(hazel,strike(firstMatch))).ok,false,'A strike from the retired encounter is refused');
    assert.equal((await act(hazel,bell)).replayed,true);
    assert.equal((await view(hazel)).collectorChallenge?.status,'ended','Replaying a ring does not start a new encounter');
    const nextBell={kind:'ring-collector-bell',id:randomUUID(),token:retired.collectorChallenge!.token} as const;
    assert.equal((await act(hazel,nextBell)).view.collectorChallenge?.status,'armed');
    await walk(hazel,bossChest.point);
    const rematch=await view(hazel);
    assert.notEqual(rematch.encounter,firstMatch.encounter);
    for(let openingIndex=0;openingIndex<4;openingIndex++){
      await openCollector();
      const attack=strike(await view(hazel));
      const result=await act(hazel,attack);
      assert.equal(result.ok,true,result.message);
      if(openingIndex===3){
        assert.match(result.message,/Rematch won · 1 Scrap is ready/);
        const replay=await act(hazel,attack);
        assert.equal(replay.replayed,true);
        assert.deepEqual(replay.view.collectorDial,result.view.collectorDial);
      }
    }
    const won=await view(hazel);
    assert.equal(won.collectorChallenge?.status,'won');
    assert.equal(won.progress.collectorClaim,prize.id);
    assert.equal(won.progress.collectorCleared,true);
    assert.ok(won.collectorDial?.status==='hunting'||won.collectorDial?.status==='owned');
    if(won.collectorDial.status==='hunting')assert.equal(won.collectorDial.notes,1);
    else assert.equal(won.collectorDial.route,'drop');
    assert.equal('collectorDial' in won.progress,false,'Only the private summary crosses HTTP');
    assert.deepEqual((await store.snapshot(hazel)).collectorDial,won.collectorDial);
    assert.equal((await store.snapshot(birch)).collectorDial,undefined);
    assert.deepEqual((await fieldStore.read(hazel)).state.weaponPractice,originalPractice);
    assert.deepEqual((await store.snapshot(hazel)).workshop.inventory,afterPrize.workshop.inventory);
    assert.equal((await store.snapshot(hazel)).collectorGaugeOwned,true);
    assert.deepEqual(won.progress.rematchSalvage,{ready:true,lastClaim:null});
    assert.equal((await view(birch)).progress.rematchSalvage,undefined);
    const stockAfterWin=(await store.snapshot(hazel)).workshop;
    const collect={kind:'collect-rematch-salvage',id:randomUUID(),expectedPlayerId:hazel,expectedRevision:won.progress.revision} as const;
    assert.match((await act(hazel,collect)).message,/Walk to the salvage tray/);
    const mismatched=await send(hazel,'depths',{...collect,expectedPlayerId:birch});
    assert.equal(mismatched.status,409);
    await mismatched.text();
    await walk(hazel,COLLECTOR_SALVAGE_TRAY.point);
    await pool.query('update ih2.players set workshop=$2 where id=$1',[hazel,{...stockAfterWin,inventory:{scrap:STORAGE_LIMIT,timber:0,supplies:0}}]);
    const trayFull=await act(hazel,collect);
    assert.equal(trayFull.ok,false);
    assert.match(trayFull.message,/Free one material space/);
    assert.equal(trayFull.view.progress.rematchSalvage?.ready,true);
    await pool.query('update ih2.players set workshop=$2 where id=$1',[hazel,{...stockAfterWin,revision:1_000_000,
      inventory:{scrap:0,timber:0,supplies:0}}]);
    const cappedBag=await act(hazel,collect);
    assert.equal(cappedBag.ok,false);
    assert.match(cappedBag.message,/cannot add to this Bag/);
    assert.equal(cappedBag.view.progress.rematchSalvage?.ready,true);
    await pool.query('update ih2.players set workshop=$2 where id=$1',[hazel,stockAfterWin]);
    await pool.query(`create function ih2.test_salvage_receipt_failure() returns trigger language plpgsql as
      $$begin raise exception 'isolated salvage receipt failure';end$$;
      create trigger test_salvage_receipt_failure before update on ih2.lower_pumpworks_outings
      for each row when(new.progress->'rematchSalvage'->'lastClaim'->>'id' is not null)
      execute function ih2.test_salvage_receipt_failure()`);
    try{
      const failed=await send(hazel,'depths',collect);
      assert.equal(failed.status,500);
      await failed.text();
      assert.deepEqual((await store.snapshot(hazel)).workshop,stockAfterWin);
      assert.equal((await view(hazel)).progress.rematchSalvage?.ready,true);
    }finally{
      await pool.query('drop function ih2.test_salvage_receipt_failure() cascade');
    }
    const [salvage,salvageReplay]=await Promise.all([act(hazel,collect),act(hazel,collect)]);
    assert.ok(salvage.ok&&salvageReplay.ok);
    assert.equal([salvage,salvageReplay].filter(result=>result.replayed).length,1);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,stockAfterWin.inventory.scrap+1);
    assert.equal((await view(hazel)).progress.rematchSalvage?.ready,false);
    const firstSalvageAt=salvage.view.progress.rematchSalvage!.lastClaim!.at;
    assert.equal(collectorSalvageRemaining(salvage.view.progress,firstSalvageAt+COLLECTOR_SALVAGE.recovery-1),1);
    assert.equal(collectorSalvageRemaining(salvage.view.progress,firstSalvageAt+COLLECTOR_SALVAGE.recovery),0);
    await walk(hazel,freight.point);
    assert.equal((await move(hazel,{room:upper,position:freight.arrival!})).status,200);
    await walk(hazel,LANDING_BENCH.point);
    assert.equal((await act(hazel,{kind:'rest',id:randomUUID()})).ok,true);
    await walk(hazel,liftTop.point);
    assert.equal((await move(hazel,{room:lower,position:liftTop.arrival!})).status,200);
    await walk(hazel,COLLECTOR_BELL.point);
    assert.equal((await act(hazel,{...nextBell,id:randomUUID(),token:(await view(hazel)).collectorChallenge!.token})).ok,true);
    await walk(hazel,bossChest.point);
    for(let openingIndex=0;openingIndex<4;openingIndex++){
      await openCollector();
      const result=await act(hazel,strike(await view(hazel)));
      assert.equal(result.ok,true,result.message);
      if(openingIndex===3)assert.equal(result.message,'Rematch won.');
    }
    assert.equal((await view(hazel)).progress.rematchSalvage?.ready,false);
    assert.deepEqual((await view(hazel)).collectorDial,won.collectorDial);
    assert.deepEqual((await fieldStore.read(hazel)).state.weaponPractice,originalPractice);
    await walk(hazel,COLLECTOR_SALVAGE_TRAY.point);

    await walk(birch,stair.point);
    assert.equal((await move(birch,{room:lower,position:LOWER_START})).status,200);
    await walk(birch,bossChest.point);
    assert.equal((await act(birch,{kind:'rest',id:randomUUID()})).ok,false,'The resting action requires the landing bench');
    let knockedOut=await view(birch);
    for(let attempt=0;attempt<360&&knockedOut.room!==null;attempt++){
      now+=125;
      knockedOut=await view(birch);
    }
    assert.equal(knockedOut.room,null,JSON.stringify(knockedOut));
    assert.equal(knockedOut.progress.health,8);
    assert.equal(knockedOut.progress.collectorCleared,false);
    assert.deepEqual((await store.snapshot(birch)).position,FIRST_AID_CHECKPOINT);
    const fieldRecovery:SharedFieldView=(await (await send(birch,'field')).json()).view;
    assert.deepEqual(fieldRecovery.returnTo,FIRST_AID_CHECKPOINT);
    assert.equal(fieldRecovery.state.health,0);
    assert.equal(fieldRecovery.state.oatcake,'used');
    const recoveryDrop=knockedOut.progress.recovery!;
    assert.equal(recoveryDrop.room,lower);
    assert.deepEqual(recoveryDrop.point,bossChest.point);
    assert.deepEqual((await store.snapshot(birch)).lowerRecovery,recoveryDrop);
    assert.equal((await store.snapshot(hazel)).lowerRecovery,undefined);
    const recoveryInput={kind:'recover-oatcake',id:randomUUID(),dropId:recoveryDrop.id,
      expectedPlayerId:birch,expectedRevision:knockedOut.progress.revision} as const;
    assert.equal((await send(hazel,'depths',recoveryInput)).status,409);
    assert.match((await act(birch,recoveryInput)).message,/dropped ration/);
    assert.equal(fieldRecovery.state.satchel,'carried');
    assert.ok(firstAidFrames.get(birch)!.some(frame=>frame.playerId===birch&&frame.returnTo?.room==='lodging'));
    assert.ok(firstAidFrames.get(hazel)!.every(frame=>frame.playerId===hazel));
    const getUp={id:randomUUID(),kind:'station',action:'wake',revision:fieldRecovery.state.revision,expectedPlayerId:birch};
    assert.equal((await send(hazel,'field',getUp)).status,409);
    assert.equal((await move(birch,{room:'lodging',position:FIRST_AID_CHECKPOINT.position})).status,409);
    assert.deepEqual((await store.snapshot(birch)).position,FIRST_AID_CHECKPOINT);

    assert.ok(hazelFrames.length>0&&hazelFrames.every(frame=>frame.playerId===hazel));
    assert.ok(birchFrames.length>0&&birchFrames.every(frame=>frame.playerId===birch));

    for(const stream of streams)stream.abort();
    await delay(150);
    const quiet=app.metrics.depthsUpdates;
    await delay(130);
    assert.equal(app.metrics.depthsUpdates,quiet,'Disconnected residents get no background fight updates');
    await app.close();app=launch();base='http://127.0.0.1:'+await app.listen();
    await connect(hazel);
    await connect(birch);
    const resumedRecovery:SharedFieldView=(await (await send(birch,'field')).json()).view;
    assert.notEqual(resumedRecovery.serverInstance,fieldRecovery.serverInstance);
    assert.deepEqual(resumedRecovery.returnTo,FIRST_AID_CHECKPOINT);
    assert.equal(resumedRecovery.state.recovering,true);
    const wake=await send(birch,'field',getUp);
    assert.equal(wake.status,200);
    assert.equal((await wake.json()).view.state.recovering,false);
    const replay=await send(birch,'field',getUp);
    assert.equal(replay.status,200);
    assert.equal((await replay.json()).replayed,true);
    const exit=SHARED_FIRST_AID_STOPS.find(stop=>stop.id==='lodging-exit')!;
    positions.set(birch,FIRST_AID_CHECKPOINT);
    await walk(birch,exit.point);
    const outside={room:'square',position:exit.arrival!} as const;
    assert.equal((await move(birch,outside)).status,200);
    assert.deepEqual((await store.snapshot(birch)).position,outside);
    assert.equal((await store.snapshot(birch)).workshop.inventory.scrap,STORAGE_LIMIT);
    assert.deepEqual((await store.snapshot(birch)).lowerRecovery,recoveryDrop);
    now=recoveryDrop.fellAt+RECOVERY_WINDOW_MS;
    const replacement=lowerRecoverySite(recoveryDrop,now)!;
    assert.equal(replacement.expired,true);
    assert.equal(replacement.room,upper);
    await walk(birch,PUMPWORKS_DOOR.point);
    assert.equal((await move(birch,{room:'pumpworks',position:PUMPWORKS_DOOR.arrival!})).status,200);
    await walk(birch,DEPTHS_HATCH.point);
    assert.equal((await move(birch,{room:upper,position:START})).status,200);
    assert.match((await act(birch,recoveryInput)).message,/lamplit bench/);
    await walk(birch,replacement.stop.point);
    await pool.query(`create function ih2.fail_ration_recovery() returns trigger language plpgsql as $$
     begin raise exception 'isolated ration recovery interruption'; end $$;
     create trigger fail_ration_recovery before update on ih2.lower_pumpworks_outings
     for each row when (new.player_id='lower-birch' and new.progress->'recovery'->>'receipt' is not null)
     execute function ih2.fail_ration_recovery()`);
    try{
     assert.equal((await send(birch,'depths',recoveryInput)).status,500);
     assert.equal((await fieldStore.read(birch)).state.oatcake,'used');
     assert.deepEqual((await store.snapshot(birch)).lowerRecovery,recoveryDrop);
    }finally{
     await pool.query('drop trigger fail_ration_recovery on ih2.lower_pumpworks_outings;drop function ih2.fail_ration_recovery()');
    }
    const restored=await act(birch,recoveryInput);
    assert.ok(restored.ok,restored.message);
    assert.equal(restored.view.oatcake,true);
    assert.equal((await act(birch,recoveryInput)).replayed,true);
    assert.equal((await store.snapshot(birch)).lowerRecovery,undefined);
    assert.equal((await fieldStore.read(birch)).state.oatcake,'packed');
    assert.equal((await store.snapshot(birch)).workshop.inventory.scrap,STORAGE_LIMIT);
    const reloaded=await view(hazel);
    assert.equal(reloaded.progress.toolClaim,replyId.id);
    assert.equal(reloaded.progress.miteCleared,true);
    assert.equal(reloaded.progress.crawlerCleared,true);
    assert.equal(reloaded.progress.archiveClaim,archiveClaim.id);
    assert.equal(reloaded.progress.oatcakeReceipt,ration.id);
    assert.equal((await act(hazel,ration)).replayed,true);
    assert.equal((await fieldStore.read(hazel)).state.weaponPractice?.rod,16);
    assert.equal(reloaded.progress.liftOpen,true);
    assert.equal((await act(hazel,replyId)).replayed,true);
    assert.equal(reloaded.progress.collectorClaim,prize.id);
    assert.equal(reloaded.collectorChallenge?.status,'available');
    assert.equal(reloaded.enemy,null);
    assert.equal((await act(hazel,prize)).replayed,true);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,TOOL_LOOT.scrap+LOWER_LOOT['collector-reward'].stock.scrap+1);
    assert.equal(reloaded.progress.rematchSalvage?.lastClaim?.id,collect.id);
    assert.equal((await act(hazel,collect)).replayed,true);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,stockAfterWin.inventory.scrap+1);
    assert.equal(app.metrics.depthsErrors,1,'Only the injected rollback interrupts a dungeon request');

    now=firstSalvageAt+COLLECTOR_SALVAGE.recovery;
    await connect(hazel);
    positions.set(hazel,(await store.snapshot(hazel)).position);
    await walk(hazel,freight.point);
    assert.equal((await move(hazel,{room:upper,position:freight.arrival!})).status,200);
    await walk(hazel,LANDING_BENCH.point);
    assert.equal((await act(hazel,{kind:'rest',id:randomUUID()})).ok,true);
    await walk(hazel,liftTop.point);
    assert.equal((await move(hazel,{room:lower,position:liftTop.arrival!})).status,200);
    await walk(hazel,COLLECTOR_BELL.point);
    const afterCooling=(await view(hazel)).collectorChallenge!;
    assert.ok((await act(hazel,{...nextBell,id:randomUUID(),token:afterCooling.token})).ok);
    await walk(hazel,bossChest.point);
    await pool.query(`create function ih2.test_salvage_stage_failure() returns trigger language plpgsql as
      $$begin raise exception 'isolated salvage stage failure';end$$;
      create trigger test_salvage_stage_failure before update on ih2.lower_pumpworks_outings
      for each row when(new.progress->'rematchSalvage' is distinct from old.progress->'rematchSalvage')
      execute function ih2.test_salvage_stage_failure()`);
    const tryPickup={...collect,id:randomUUID(),expectedRevision:0};
    try{
      for(let openingIndex=0;openingIndex<4;openingIndex++){
        await openCollector();
        const hit=strike(await view(hazel));
        const result=await act(hazel,hit);
        assert.ok(result.ok,result.message);
        if(openingIndex===3){
          assert.match(result.message,/Rematch won · confirm salvage/);
          assert.equal(result.view.collectorChallenge?.salvagePending,true);
          assert.equal(result.view.collectorChallenge?.status,'won');
          assert.equal((await act(hazel,hit)).replayed,true);
        }
      }
      await walk(hazel,COLLECTOR_SALVAGE_TRAY.point);
      tryPickup.expectedRevision=(await view(hazel)).progress.revision;
      const failedPickup=await act(hazel,tryPickup);
      assert.equal(failedPickup.ok,false);
      assert.match(failedPickup.message,/Try the tray again/);
      assert.equal(failedPickup.view.collectorChallenge?.salvagePending,true);
      assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,stockAfterWin.inventory.scrap+1);
    }finally{
      await pool.query('drop function ih2.test_salvage_stage_failure() cascade');
    }
    const recovered=await act(hazel,tryPickup);
    assert.ok(recovered.ok,recovered.message);
    assert.equal(recovered.view.collectorChallenge?.salvagePending,undefined);
    assert.equal((await store.snapshot(hazel)).workshop.inventory.scrap,stockAfterWin.inventory.scrap+2);
    assert.equal((await act(hazel,tryPickup)).replayed,true);

    const plotId=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
      [hazel,(await store.snapshot(hazel)).workshop.placements])).rows[0].id;
    const inside:TownPosition={room:'home',homePlotId:plotId,position:{x:9,y:11}};
    const hang={kind:'display-home-keepsake',plotId,keepsake:'collector-gauge'};
    await store.savePosition(hazel,inside);
    const owner=await store.snapshot(hazel);
    const hung=await store.execute(hazel,{...hang,id:'hang-gauge',expectedRevision:owner.workshop.revision},inside);
    assert.equal(hung.ok,true,hung.message);
    assert.equal((await store.snapshot(birch)).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
    await store.savePosition(birch,inside);
    const visitor=await store.snapshot(birch);
    assert.equal(visitor.plots.find(plot=>plot.id===plotId)?.wallDisplay,'collector-gauge');
    assert.equal(visitor.collectorGaugeOwned,undefined);
    const cannotRemove=await store.execute(birch,{...hang,keepsake:null,id:'guest-cannot-remove',expectedRevision:visitor.workshop.revision},inside);
    assert.equal(cannotRemove.ok,false);
    assert.equal((await store.snapshot(birch)).plots.find(plot=>plot.id===plotId)?.wallDisplay,'collector-gauge');

    const displayChart={...hang,keepsake:'archive-chart',id:'hang-waterline-chart',expectedRevision:hung.revision};
    const chart=await store.execute(hazel,displayChart,inside);
    assert.equal(chart.ok,true,chart.message);
    assert.equal((await store.execute(hazel,displayChart,inside)).replayed,true);
    const chartVisitor=await store.snapshot(birch);
    assert.equal(chartVisitor.plots.find(plot=>plot.id===plotId)?.wallDisplay,'archive-chart');
    assert.equal(chartVisitor.archiveChartOwned,undefined);
    assert.equal(chartVisitor.collectorGaugeOwned,undefined);
    await store.savePosition(birch,{room:'square',position:{x:21,y:24}});
    assert.equal((await store.snapshot(birch)).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
    const beforeRemoval=await store.snapshot(hazel);
    const removed=await store.execute(hazel,{...displayChart,keepsake:null,id:'remove-chart',expectedRevision:beforeRemoval.workshop.revision},inside);
    assert.equal(removed.ok,true,removed.message);
    assert.equal((await store.snapshot(hazel)).archiveChartOwned,true);
  }finally{
    for(const stream of streams)stream.abort();
    await app.close();
    await pool.end();
  }
});

test('A Lower Pumpworks hit commits Health, armor condition and a defeat checkpoint together',
 {skip:!target,timeout:10000},async()=>{
 const pool=database(target);
 const id='lower-armor-lark';
 const now=Date.UTC(2026,10,30,20);
 const town=new TownStore(pool,{now:()=>now});
 const field=new FieldStore(pool);
 const dungeon=new LowerWorksStore(pool);
 const upper={room:LOWER_ROOMS[0],position:START} as const;
 const lower={room:LOWER_ROOMS[1],position:LOWER_START} as const;
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[id]);
  await town.ensurePlayer(id,'Lark');
  await town.savePosition(id,lower);
  const condition={padded:{current:2,ceiling:24}};
  const gear={...freshPumpworks(),revision:1,vest:'equipped',rod:'equipped',satchel:'carried',armorCondition:condition};
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,gear]);
  const before={...freshLowerProgress(),revision:1,health:3};
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[id,before]);
  await pool.query(`create function ih2.qa_armor_contact_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated armor contact fixture failure';end$$;
   create trigger qa_armor_contact_failure before update on ih2.lower_pumpworks_outings
   for each row when (old.player_id='lower-armor-lark') execute function ih2.qa_armor_contact_failure()`);
  try{
   await assert.rejects(dungeon.takeDamage(id,before,3,8,lower,upper),/isolated armor contact fixture failure/);
   assert.deepEqual(await dungeon.load(id),before);
   assert.deepEqual((await field.read(id)).state.armorCondition,condition);
   assert.deepEqual((await town.snapshot(id)).position,lower);
  }finally{
   await pool.query('drop trigger qa_armor_contact_failure on ih2.lower_pumpworks_outings; drop function ih2.qa_armor_contact_failure()');
  }
  const finalProtection=await dungeon.takeDamage(id,before,3,8,lower,upper);
  assert.equal(finalProtection.damage,2);
  assert.equal(finalProtection.progress.health,1);
  assert.equal(finalProtection.condition?.current,0);
  assert.equal(finalProtection.armor,0);
  assert.equal(finalProtection.defeated,false);
  assert.deepEqual((await town.snapshot(id)).position,lower);
  const defeated=await dungeon.takeDamage(id,finalProtection.progress,3,8,lower,upper);
  assert.equal(defeated.damage,3);
  assert.equal(defeated.firstAid,true);
  assert.equal(defeated.changed,true);
  assert.equal(defeated.progress.health,8);
  assert.equal(defeated.defeated,true);
  assert.deepEqual((await town.snapshot(id)).position,FIRST_AID_CHECKPOINT);
  const recovery=await field.read(id);
  assert.equal(recovery.state.revision,3);
  assert.equal(recovery.state.health,0);
  assert.equal(recovery.state.recovering,true);
  assert.equal(recovery.state.satchel,'carried');

  const lethal={...before,revision:defeated.progress.revision,health:2};
  await town.savePosition(id,lower);
  await pool.query('update ih2.field_outings set state=$2 where player_id=$1',[id,{...gear,revision:3}]);
  await pool.query('update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1',[id,lethal]);
  await pool.query(`create function ih2.qa_armor_wake_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated armor checkpoint fixture failure';end$$;
   create trigger qa_armor_wake_failure before update of position on ih2.players
   for each row when (old.id='lower-armor-lark') execute function ih2.qa_armor_wake_failure()`);
  try{
   await assert.rejects(dungeon.takeDamage(id,lethal,3,8,lower,upper),/isolated armor checkpoint fixture failure/);
   assert.deepEqual(await dungeon.load(id),lethal);
   const unchanged=await field.read(id);
   assert.deepEqual(unchanged.state.armorCondition,condition);
   assert.equal(unchanged.state.recovering,false);
   assert.equal(unchanged.state.health,8);
   assert.deepEqual((await town.snapshot(id)).position,lower);
  }finally{
   await pool.query('drop trigger qa_armor_wake_failure on ih2.players; drop function ih2.qa_armor_wake_failure()');
  }
  const recovered=await dungeon.takeDamage(id,lethal,3,8,lower,upper);
  assert.equal(recovered.damage,2);
  assert.equal(recovered.condition?.current,0);
  assert.equal(recovered.defeated,true);
  assert.equal(recovered.progress.health,8);
  assert.deepEqual((await town.snapshot(id)).position,FIRST_AID_CHECKPOINT);

  await town.savePosition(id,lower);
  await pool.query('update ih2.field_outings set state=$2 where player_id=$1',[id,{...gear,revision:MAX_FIELD_REVISION}]);
  const capped=await dungeon.takeDamage(id,recovered.progress,3,8,lower,upper);
  assert.equal(capped.damage,2);
  assert.equal(capped.progress.health,6);
  assert.equal(capped.changed,false);
  assert.equal((await field.read(id)).state.revision,MAX_FIELD_REVISION);
  const cappedHealth={...capped.progress,health:1};
  await pool.query('update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1',[id,cappedHealth]);
  const cappedDefeat=await dungeon.takeDamage(id,cappedHealth,3,8,lower,upper);
  assert.equal(cappedDefeat.defeated,true);
  assert.equal(cappedDefeat.firstAid,false);
  assert.equal((await field.read(id)).state.recovering,false);
  assert.deepEqual((await town.snapshot(id)).position,upper);
 }finally{await pool.end();}
});

test('Breeze Ward and Bind spend Mana once, with separate preparation and combat effects',
 {skip:!target,timeout:17000},async()=>{
 const pool=database(target);
 const resident={id:'staff-ward-lark',name:'Lark'};
 const upper=LOWER_ROOMS[0];
 let now=Date.UTC(2026,10,30,20),transportAt=0;
 const town=new TownStore(pool,{now:()=>now});
 let app:ReturnType<typeof createTownServer>|undefined,base='',cookie='',stream:AbortController|undefined;
 const send=(path:string,body?:unknown)=>fetch(base+'/api/town/'+path,{method:body===undefined?'GET':'POST',
  headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie,...(body===undefined?{}:{Origin:base,'Content-Type':'application/json'})},
  body:body===undefined?undefined:JSON.stringify(body)});
 async function stop(){
  stream?.abort();
  stream=undefined;
  const current=app;
  app=undefined;
  await current?.close();
 }
 async function start(position:Point,room:TownPosition['room']=upper){
  await stop();
  await town.savePosition(resident.id,{room,position});
  app=createTownServer({pool,secret:randomUUID()+randomUUID(),now:()=>now,transportNow:()=>transportAt+=150,port:0,
   fixtureResidents:[resident]});
  base='http://127.0.0.1:'+await app.listen();
  const login=await send('login',{fixtureId:resident.id});
  assert.equal(login.status,200);
  cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  stream=new AbortController();
  const response=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:stream.signal});
  assert.equal(response.status,200);
  void response.body?.pipeTo(new WritableStream()).catch(()=>{});
 }
 async function advance(check:(view:LowerView)=>boolean){
  for(let i=0;i<160;i++){
   now+=72;
   const response=await send('depths');
   assert.equal(response.status,200);
   const {view}=await response.json() as {view:LowerView};
   if(check(view))return view;
  }
  throw Error('Expected dungeon condition was not reached.');
 }
 async function submit(input:LowerInput){
  const response=await send('depths',input);
  assert.equal(response.status,200,await response.clone().text());
  return await response.json() as LowerReply;
 }
 const ward=(state:LowerView):Extract<LowerInput,{kind:'combat'}>=>({kind:'combat',id:randomUUID(),encounter:state.encounter!,turn:state.turn,action:'ward'});
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  await town.ensurePlayer(resident.id,resident.name);
  const gear={
   ...freshPumpworks(),revision:1,rod:'packed',staff:'equipped',satchel:'carried',reported:true,cleared:true,
   training:{strength:0,dexterity:0,intelligence:1},
  };
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[resident.id,gear]);
  const center=LOWER_ENEMIES.mite.origin;
  await start({x:center.x-1.5,y:center.y});
  const warning=await advance(view=>view.enemy?.phase==='windup');
  assert.equal(warning.maxMana,2);
  assert.equal(warning.progress.mana,undefined);
  const first=ward(warning);
  const cast=await submit(first);
  assert.equal(cast.ok,true);
  assert.equal(cast.view.progress.mana,1);
  assert.ok(cast.view.wardUntil);
  const repeated=await submit(first);
  assert.equal(repeated.replayed,true);
  assert.equal(repeated.view.progress.mana,1);
  assert.equal((await submit(ward(repeated.view))).ok,false);
  assert.ok(warning.enemy!.until<cast.view.wardUntil);
  // Settle a scheduled hit after a stall passes the Ward's visible duration.
  now=cast.view.wardUntil+50;
  const guarded=await advance(view=>view.enemy?.phase==='opening'&&view.progress.health<8);
  assert.equal(guarded.progress.health,7);
  assert.equal(guarded.impact?.kind,'ward');
  assert.equal(guarded.wardUntil,undefined);
  const second=ward(guarded);
  const early=await submit(second);
  assert.equal(early.ok,true);
  assert.equal(early.view.progress.mana,0);
  assert.equal((await submit({kind:'rest',id:randomUUID()})).ok,false);
  const expired=await advance(view=>view.progress.health<7);
  assert.equal(expired.progress.health,5);
  assert.equal(expired.impact?.kind,'damage');
  assert.equal(expired.wardUntil,undefined);

  await start(LANDING_BENCH.point);
  const settled=await advance(()=>true);
  assert.equal(settled.progress.mana,0);
  assert.equal(settled.wardUntil,undefined);
  assert.equal((await submit(second)).replayed,true);
  const rest=await submit({kind:'rest',id:randomUUID()});
  assert.equal(rest.ok,true);
  assert.equal(rest.view.progress.health,8);
  assert.equal(rest.view.progress.mana,2);
  assert.equal((await submit(second)).view.progress.mana,2);

  const prepare=async(expectedPlayerId:string)=>{
   const current=await send('field');
   assert.equal(current.status,200);
   const {view}=await current.json() as {view:SharedFieldView};
   return send('field',{
    kind:'station',id:randomUUID(),revision:view.state.revision,action:'prepare-bind',expectedPlayerId,
   });
  };
  assert.equal((await prepare(resident.id)).status,409);
  await start(PUMPWORKS_SAFE_BENCH,'pumpworks');
  assert.equal((await prepare('another-resident')).status,409);
  const prepared=await prepare(resident.id);
  assert.equal(prepared.status,200);
  assert.equal((await prepared.json()).view.state.staffSpell,'bind');

  await start({x:center.x-1.5,y:center.y});
  const current=await advance(view=>view.bindReady===true);
  assert.equal(current.preparedSpell,'bind');
  assert.equal(current.progress.mana,2);
  assert.equal(current.enemy?.phase,'windup');
  const unchanged=await submit(ward(current));
  assert.equal(unchanged.ok,false);
  assert.equal(unchanged.view.progress.mana,2);
  const bind:LowerInput={...ward(unchanged.view),action:'bind'};
  const interrupted=await submit(bind);
  assert.ok(interrupted.ok,interrupted.message);
  assert.equal(interrupted.view.progress.mana,0);
  assert.equal(interrupted.view.progress.health,current.progress.health);
  assert.equal(interrupted.view.enemy?.health,current.enemy?.health);
  assert.equal(interrupted.view.enemy?.phase,'opening');
  assert.equal(interrupted.view.enemy?.warning,null);
  assert.equal(interrupted.view.enemy?.until,now+BIND_OPENING_MS);
  assert.equal(interrupted.view.impact?.kind,'bind');
  assert.equal(interrupted.view.wardUntil,undefined);

  assert.equal((await submit(bind)).replayed,true);
  assert.equal((await submit({...bind,action:'ward'})).ok,false);
  const strike=await submit({...ward(interrupted.view),action:'strike'});
  assert.ok(strike.ok,strike.message);
  assert.match(strike.message,/Counter landed/);

  await start(LANDING_BENCH.point);
  assert.equal((await advance(()=>true)).progress.mana,0);
  assert.equal((await submit(bind)).replayed,true);
  assert.equal((await submit({kind:'rest',id:randomUUID()})).view.progress.mana,2);
  assert.equal((await submit(bind)).view.progress.mana,2);
 }finally{await stop();await pool.end();}
});

test('An orchard snack heals once, conserves the pouch, and keeps its cooldown through restart',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target);
 const traveler={id:'lower-snack-ash',name:'Ash'};
 const visitor={id:'lower-snack-lime',name:'Lime'};
 let now=Date.UTC(2026,10,30,20),transportAt=1;
 const launch=()=>createTownServer({pool,secret:randomUUID()+randomUUID(),now:()=>now,transportNow:()=>transportAt,
  port:0,fixtureResidents:[traveler,visitor]});
 let app=launch(),base='';
 const cookies=new Map<string,string>(),streams:AbortController[]=[];
 async function send(id:string,path:string,payload?:unknown){
  transportAt+=200;
  return fetch(base+'/api/town/'+path,{method:payload===undefined?'GET':'POST',
   headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookies.get(id)??'',
    ...(payload===undefined?{}:{Origin:base,'Content-Type':'application/json'})},
   body:payload===undefined?undefined:JSON.stringify(payload)});
 }
 async function connect(id:string){
  const logged=await send(id,'login',{fixtureId:id});
  assert.equal(logged.status,200);
  cookies.set(id,logged.headers.get('set-cookie')!.split(';')[0]!);
  const stream=new AbortController();streams.push(stream);
  const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookies.get(id)!},signal:stream.signal});
  assert.equal(events.status,200);
  void events.body?.pipeTo(new WritableStream()).catch(()=>{});
 }
 const dungeon=new LowerWorksStore(pool),town=new TownStore(pool,{now:()=>now});
 const progress={...freshLowerProgress(),revision:1,health:5};
 const order=(expectedRevision:number,expectedPlayerId=traveler.id)=>({
  kind:'eat-orchard-snack' as const,id:randomUUID(),expectedRevision,expectedPlayerId,chooseOrchard:true as const,
 });
 async function act(id:string,input:LowerInput):Promise<LowerReply>{
  const response=await send(id,'depths',input);
  assert.equal(response.status,200);
  return response.json();
 }
 async function peek(id:string):Promise<LowerView>{return (await(await send(id,'depths')).json()).view;}
 const portion={...newOrchard(),picked:4,packed:2,snacks:2};
 const readPantry=async(id:string)=>(await pool.query('select orchard from ih2.players where id=$1',[id])).rows[0].orchard;
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=any($1)',[[traveler.id,visitor.id]]);
  const atCafe={room:'square',position:{x:30,y:22}} as const;
  for(const resident of [traveler,visitor]){
   await town.ensurePlayer(resident.id,resident.name);
   await town.savePosition(resident.id,atCafe);
   const pantry=resident===traveler?{...portion,picked:2,packed:1,snacks:1}:portion;
   await pool.query('update ih2.players set orchard=$2 where id=$1',[resident.id,pantry]);
  }
  const cabinParcel=(id:string,action:SnackAction)=>town.execute(id,{
   id:randomUUID(),expectedPlayerId:id,expectedRevision:0,kind:'snack-parcel',action,
  },atCafe);
  const gift=await cabinParcel(visitor.id,{kind:'leave',recipientId:traveler.id});
  assert.ok(gift.ok,gift.message);
  const parcel=(await town.snackShelf(traveler.id)).incoming[0];
  assert.ok(parcel);
  const collected=await cabinParcel(traveler.id,{kind:'accept',parcelId:parcel.id});
  assert.ok(collected.ok,collected.message);
  const donated=await readPantry(visitor.id);
  const packed=await readPantry(traveler.id);
  assert.equal(donated.snacks+packed.snacks,3);
  assert.equal(packed.gifts.received,1);
  await town.savePosition(traveler.id,{room:LOWER_ROOMS[0],position:LANDING_BENCH.point});
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[traveler.id,progress]);
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[
   traveler.id,{...freshPumpworks(),rod:'equipped',satchel:'carried',oatcake:'packed',cleared:true,reported:true},
  ]);
  base='http://127.0.0.1:'+await app.listen();
  await Promise.all([connect(traveler.id),connect(visitor.id)]);
  assert.equal((await peek(traveler.id)).orchardSnacks,2);
  assert.equal((await peek(visitor.id)).orchardSnacks,undefined);
  assert.equal((await act(visitor.id,order(0,visitor.id))).ok,false);
  assert.deepEqual(await readPantry(visitor.id),donated);
  assert.equal((await send(traveler.id,'depths',order(progress.revision,visitor.id))).status,409);
  assert.deepEqual(await readPantry(traveler.id),packed);
  assert.deepEqual(await dungeon.load(traveler.id),progress);
  assert.match((await act(traveler.id,order(0))).message,/Health changed/);
  const {chooseOrchard,...ordinary}=order(progress.revision);
  assert.match((await act(traveler.id,ordinary)).message,/Use the oatcake/);
  assert.deepEqual(await readPantry(traveler.id),packed);
  const request=order(progress.revision);
  await pool.query(`create function ih2.qa_snack_receipt_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated orchard snack receipt failure';end$$;
   create trigger qa_snack_receipt_failure before update on ih2.lower_pumpworks_outings
   for each row when (old.player_id='lower-snack-ash') execute function ih2.qa_snack_receipt_failure()`);
  try{
   const failed=await send(traveler.id,'depths',request);
   assert.equal(failed.status,500);
   await failed.text();
   assert.deepEqual(await readPantry(traveler.id),packed);
   assert.deepEqual(await dungeon.load(traveler.id),progress);
  }finally{await pool.query('drop trigger qa_snack_receipt_failure on ih2.lower_pumpworks_outings; drop function ih2.qa_snack_receipt_failure()');}
  const [first,second]=await Promise.all([act(traveler.id,request),act(traveler.id,request)]);
  for(const result of [first,second]){
   assert.equal(result.ok,true,result.message);
   assert.match(result.message,/2 Health restored/);
   assert.equal(result.view.progress.health,7);
   assert.equal(result.view.oatcake,true);
  }
  assert.equal([first,second].filter(result=>result.replayed).length,1);
  assert.equal((await readPantry(traveler.id)).snacks,1);
  assert.equal((await readPantry(traveler.id)).tasted,1);
  const seen=await town.snapshot(traveler.id);
  assert.equal(seen.workshop.revision,2);
  assert.equal((await act(traveler.id,order(2))).ok,false);
  for(const stream of streams)stream.abort();
  await app.close();
  app=launch();base='http://127.0.0.1:'+await app.listen();
  await connect(traveler.id);
  assert.equal((await act(traveler.id,request)).replayed,true);
  now+=ORCHARD_SNACK_RECOVERY_MS-1;
  assert.match((await act(traveler.id,order(2))).message,/time to settle/);
  now++;
  const last=await act(traveler.id,order(2));
  assert.equal(last.ok,true,last.message);
  assert.match(last.message,/1 Health restored/);
  assert.equal(last.view.progress.health,8);
  assert.equal(last.view.oatcake,true);
  assert.deepEqual(await readPantry(traveler.id),{...packed,observedAt:now,snacks:0,tasted:2});
  assert.equal((await act(traveler.id,request)).ok,false);
  assert.equal((await act(traveler.id,order(3))).ok,false);
  assert.deepEqual(await readPantry(visitor.id),donated);
 }finally{
  for(const stream of streams)stream.abort();
  await app.close();
  await pool.end();
 }
});

test('Collector dial candidate stores one outcome and one independently recoverable award in PostgreSQL',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target);
 const otherConnection=database(target);
 const key='fictional-collector-qualification-key';
 const at=10_000;
 const ids=['dial-recovery-practice','dial-drop-practice','dial-peer-practice'];
 const [recoveryId,dropId,peer]=ids;
 const town=new TownStore(pool,{now:()=>at});
 const store=new LowerWorksStore(pool);
 const candidate=new CollectorDialStore(pool,key);
 const later=new CollectorDialStore(otherConnection,key);
 const proof=(id:string,at:number,drop:boolean)=>{
  let encounter:string;
  do{encounter=randomUUID();}
  while((createHmac('sha256',key).update(JSON.stringify(['collector-blue-enamel-dial-v1',id,encounter]))
   .digest()[0]/256<DIAL_DROP_CHANCE)!==drop);
  return {encounter,at,kind:'rematch' as const,won:true};
 };
 try{
  await migrate(pool);
  for(const id of ids)await town.ensurePlayer(id,'Trial resident');
  assert.equal((await candidate.record(peer,proof(peer,at,true))).status,'not-earned');
  for(const id of [recoveryId,dropId]){
   const chest={...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID()};
   await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[id,chest]);
  }
  const before=await store.load(dropId);
  const stock=(await town.snapshot(dropId)).workshop;
  const drop=proof(dropId,at,true);
  await pool.query(`create function ih2.test_collector_dial_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated dial write failure';end$$;
   create trigger test_collector_dial_failure before update on ih2.lower_pumpworks_outings
   for each row when(new.player_id='dial-drop-practice')
   execute function ih2.test_collector_dial_failure()`);
  try{
   await assert.rejects(candidate.record(dropId,drop),/isolated dial write failure/);
   assert.deepEqual(await store.load(dropId),before);
  }finally{
   await pool.query('drop function ih2.test_collector_dial_failure() cascade');
  }
  const outcomes=await Promise.all([candidate.record(dropId,drop),later.record(dropId,drop)]);
  for(const result of outcomes){
   assert.equal(result.status,'recorded');
   assert.equal(result.receipt?.outcome,'drop');
  }
  assert.deepEqual(outcomes.map(result=>result.status==='recorded'&&result.replayed).sort(),[false,true]);
  const settled=await store.load(dropId);
  assert.equal(settled.revision,before.revision+1);
  assert.equal(settled.collectorDial?.wins.length,1);
  assert.deepEqual((await town.snapshot(dropId)).workshop,stock);

  for(let n=0;n<5;n++){
   const now=at+n*DIAL_INTERVAL_MS;
   const victory=proof(recoveryId,now,false);
   const result=await candidate.record(recoveryId,victory);
   assert.equal(result.status,'recorded');
   if(n<4){
    assert.equal((await later.record(recoveryId,proof(recoveryId,now+DIAL_INTERVAL_MS-1,true))).status,'waiting');
   }
  }
  const last=at+4*DIAL_INTERVAL_MS;
  assert.equal((await candidate.recover(recoveryId,randomUUID(),last)).status,'unavailable');
  await pool.query('update ih2.players set position=$2 where id=$1',[
   recoveryId,{room:LOWER_ROOMS[1],position:COLLECTOR_SALVAGE_TRAY.point},
  ]);
  const first=randomUUID(),second=randomUUID();
  const attempts=await Promise.all([
   candidate.recover(recoveryId,first,last),later.recover(recoveryId,second,last),
  ]);
  assert.deepEqual(attempts.map(result=>result.status).sort(),['claimed','unavailable']);
  const acceptedId=attempts[0].status==='claimed'?first:second;
  const confirmed=await later.recover(recoveryId,acceptedId,last);
  assert.equal(confirmed.status,'claimed');
  assert.equal(confirmed.replayed,true);
  assert.deepEqual(confirmed.progress,{status:'owned',route:'recovery'});
  assert.equal((await store.load(peer)).collectorDial,undefined);
  assert.equal((await store.load(recoveryId)).rematchSalvage,undefined);
 }finally{
  await pool.query('delete from ih2.players where id=any($1)',[ids]);
  await Promise.all([pool.end(),otherConnection.end()]);
 }
});

test('Lower repeater counts real shots and interrupts a reload on confirmed contact',
 {skip:!target,timeout:17000},async()=>{
 const pool=database(target),resident={id:'depths-repeater-sedge',name:'Sedge'};
 let now=Date.UTC(2026,11,3,20),transportAt=0;
 const town=new TownStore(pool,{now:()=>now});
 const app=createTownServer({pool,secret:'isolated-lower-repeater-contact-key',now:()=>now,
  transportNow:()=>transportAt+=200,port:0,fixtureResidents:[resident]});
 const stream=new AbortController();
 let base='',cookie='';
 const send=(path:string,body?:unknown)=>fetch(base+'/api/town/'+path,{method:body===undefined?'GET':'POST',
  headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie,...(body===undefined?{}:{Origin:base,'Content-Type':'application/json'})},
  body:body===undefined?undefined:JSON.stringify(body)});
 const read=async():Promise<LowerView>=>{
  const response=await send('depths');assert.equal(response.status,200,await response.clone().text());
  return (await response.json()).view;
 };
 const act=async(input:LowerInput):Promise<LowerReply>=>{
  const response=await send('depths',input);assert.equal(response.status,200,await response.clone().text());
  return response.json();
 };
 const shot=(view:LowerView):LowerInput=>({
  kind:'combat',action:'strike',id:randomUUID(),encounter:view.encounter!,turn:view.turn,
 });
 const reload=():LowerInput=>({kind:'reload-repeater',id:randomUUID(),expectedPlayerId:resident.id});
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  const {id,name}=resident;
  await town.ensurePlayer(id,name);
  const startedAt=now-REPEATER_ORDER_MS-1000;
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:1,rod:'packed',satchel:'carried',reported:true,cleared:true,repeater:'equipped',
   repeaterOrder:{startedAt,readyAt:startedAt+REPEATER_ORDER_MS},
  }]);
  const center=LOWER_ENEMIES.mite.origin;
  await town.savePosition(id,{room:LOWER_ROOMS[0],position:{x:center.x-1.5,y:center.y}});
  base='http://127.0.0.1:'+await app.listen();
  const login=await send('login',{fixtureId:id});assert.equal(login.status,200);
  cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:stream.signal});
  assert.equal(events.status,200);
  void events.body?.pipeTo(new WritableStream()).catch(()=>{});
  let view=await read();
  for(let attempt=0;!view.enemy?.warning&&attempt<30;attempt++){now+=80;view=await read();}
  assert.equal(view.enemy?.phase,'windup');
  assert.equal(view.weapon,'repeater');
  assert.deepEqual(view.magazine,{rounds:3,reloadAt:null});
  assert.equal((await act(reload())).ok,false);
  for(let rounds=2;rounds>=0;rounds--){
   const intent=shot(view),strike=await act(intent);
   assert.equal(strike.ok,true,strike.message);
   assert.equal(strike.view.magazine?.rounds,rounds);
   assert.equal(strike.view.enemy?.health,rounds+2);
   assert.equal(strike.view.drawUntil,null);
   assert.equal((await act(intent)).replayed,true);
   now+=320;
   view=await read();
  }
  assert.equal((await act(shot(view))).ok,false);
  const own=reload();
  assert.equal((await act({...own,expectedPlayerId:'somebody-else'} as LowerInput)).ok,false);
  const loading=await act(own);
  assert.equal(loading.ok,true,loading.message);
  assert.equal(loading.view.magazine?.reloadAt,now+REPEATER_RELOAD_MS);
  assert.ok(view.enemy!.until<loading.view.magazine!.reloadAt!);
  now=view.enemy!.until;
  const struck=await read();
  assert.equal(struck.impact?.kind,'damage');
  assert.equal(struck.progress.health,6);
  assert.deepEqual(struck.magazine,{rounds:0,reloadAt:null});
  assert.equal((await act(own)).replayed,true);
  assert.equal((await read()).magazine?.reloadAt,null);
  const second=await act(reload());
  assert.equal(second.ok,true);
  now=second.view.magazine!.reloadAt!-1;
  assert.equal((await read()).magazine?.rounds,0);
  now++;
  const ready=await read();
  assert.deepEqual(ready.magazine,{rounds:3,reloadAt:null});
  assert.equal(ready.progress.health,6);
 }finally{
  stream.abort();
  await app.close();
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  await pool.end();
 }
});

test('Stormglass Ground uses two Mana to take a real Collector pressure hit in place',
 {skip:!target,timeout:17_000},async()=>{
 const pool=database(target),resident={id:'stormglass-pressure-probe',name:'Marshlight'};
 let now=Date.UTC(2026,11,3,22),transportAt=0;
 const town=new TownStore(pool,{now:()=>now});
 const app=createTownServer({pool,secret:'isolated-stormglass-pressure-check-key',now:()=>now,
  transportNow:()=>transportAt+=200,port:0,fixtureResidents:[resident]});
 const stream=new AbortController();
 let base='',cookie='';
 const send=(path:string,body?:unknown)=>fetch(base+'/api/town/'+path,{method:body===undefined?'GET':'POST',
  headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie,...(body===undefined?{}:{Origin:base,'Content-Type':'application/json'})},
  body:body===undefined?undefined:JSON.stringify(body)});
 const read=async():Promise<LowerView>=>{
  const response=await send('depths');assert.equal(response.status,200,await response.clone().text());
  return (await response.json()).view;
 };
 const act=async(input:LowerInput):Promise<LowerReply>=>{
  const response=await send('depths',input);assert.equal(response.status,200,await response.clone().text());
  return response.json();
 };
 const intent=(view:LowerView,action:'brace'|'ward'):LowerInput=>({
  kind:'combat',action,id:randomUUID(),encounter:view.encounter!,turn:view.turn,
 });
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  const {id,name}=resident;
  await town.ensurePlayer(id,name);
  const startedAt=now-STORMGLASS_ORDER_MS-1000;
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:1,rod:'packed',satchel:'carried',reported:true,cleared:true,
   stormglass:'equipped',stormglassOrder:{startedAt,readyAt:startedAt+STORMGLASS_ORDER_MS},
   training:{strength:0,dexterity:0,intelligence:1},
  }]);
  const center=LOWER_ENEMIES.collector.origin;
  await town.savePosition(id,{room:LOWER_ROOMS[1],position:{x:center.x-1.5,y:center.y}});
  base='http://127.0.0.1:'+await app.listen();
  const login=await send('login',{fixtureId:id});assert.equal(login.status,200);
  cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:stream.signal});
  assert.equal(events.status,200);
  void events.body?.pipeTo(new WritableStream()).catch(()=>{});
  let current=await read();
  for(let attempt=0;!current.enemy?.warning&&attempt<25;attempt++){now+=80;current=await read();}
  assert.equal(current.enemy?.warning?.kind,'lunge');
  assert.equal(current.weapon,'stormglass');
  assert.equal(current.maxMana,2);
  const lungeAt=current.enemy!.until;
  now=lungeAt-700;
  assert.equal((await act(intent(current,'brace'))).ok,true);
  now=lungeAt;
  const blocked=await read();
  assert.equal(blocked.progress.health,8);
  assert.equal(blocked.impact?.kind,'blocked');

  now=blocked.enemy!.until+1;
  const pressure=await read();
  assert.equal(pressure.enemy?.warning?.kind,'pressure');
  now=pressure.enemy!.until-700;
  const cast=intent(pressure,'ward');
  const grounded=await act(cast);
  assert.equal(grounded.ok,true,grounded.message);
  assert.match(grounded.message,/Ground active.*next pressure burst/);
  assert.equal(grounded.view.progress.mana,0);
  assert.equal(grounded.view.wardUntil,now+1100);
  assert.equal((await act(cast)).replayed,true);
  now=pressure.enemy!.until;
  const landed=await read();
  assert.equal(landed.impact?.kind,'ward');
  assert.equal(landed.progress.health,7);
  assert.equal(landed.wardUntil,undefined);
  assert.equal((await act(intent(landed,'ward'))).ok,false);
  assert.equal((await new LowerWorksStore(pool).load(id)).mana,0);
 }finally{
  stream.abort();
  await app.close();
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  await pool.end();
 }
});

test('a carried dressing can fall once and is recovered through the same atomic field-pack path',
 {skip:!target,timeout:12_000},async()=>{
 const pool=database(target);
 const owner='lower-dropped-dressing',peer='lower-packed-ration';
 const now=Date.UTC(2026,11,4,20);
 const town=new TownStore(pool,{now:()=>now});
 const field=new FieldStore(pool);
 const dungeon=new LowerWorksStore(pool);
 const here:TownPosition={room:LOWER_ROOMS[1],position:LOWER_START};
 const landing:TownPosition={room:LOWER_ROOMS[0],position:START};
 const initial={...freshLowerProgress(),revision:1,health:1};
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  for(const id of [owner,peer]){
   await town.ensurePlayer(id);
   await town.savePosition(id,here);
   await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
    ...freshPumpworks(),revision:1,cleared:true,reported:true,satchel:'carried',rod:'equipped',
    oatcake:id===owner?'used':'packed',fieldDressing:{phase:'packed'},
   }]);
   await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[id,initial]);
  }
  const fallen=await dungeon.takeDamage(owner,initial,3,8,here,landing,0,now);
  const other=await dungeon.takeDamage(peer,initial,3,8,here,landing,0,now);
  assert.equal(fallen.firstAid,true);
  assert.equal(fallen.dropped,'field-dressing');
  assert.equal(other.dropped,'oatcake');
  assert.equal(other.progress.recovery?.item,undefined);
  assert.deepEqual((await field.read(peer)).state.fieldDressing,{phase:'packed'});
  const drop=fallen.progress.recovery!;
  assert.equal(drop.item,'field-dressing');
  assert.equal(lowerRecoverySite(drop,now)?.stop.name,'Dropped field dressing');
  assert.deepEqual((await town.snapshot(owner)).lowerRecovery,drop);
  assert.equal((await town.snapshot(peer)).lowerRecovery?.item,undefined);
  assert.deepEqual((await field.read(owner)).state.fieldDressing,{phase:'dropped',dropId:drop.id});
  assert.deepEqual((await town.snapshot(owner)).position,FIRST_AID_CHECKPOINT);
  assert.equal(await dungeon.recoverPack(owner,fallen.progress,LOWER_ROOMS[1],randomUUID()),null);

  const recovery=await field.read(owner);
  await field.apply(owner,recovery,'wake','bed',now+1000);
  assert.equal((await field.read(owner)).state.recovering,false);
  const fallback=lowerRecoverySite(drop,now+RECOVERY_WINDOW_MS)!;
  assert.equal(fallback.expired,true);
  assert.equal(fallback.room,LOWER_ROOMS[0]);
  await town.savePosition(owner,{room:fallback.room,position:fallback.stop.point});
  const receipt=randomUUID();
  await assert.rejects(dungeon.recoverPack(owner,{...fallen.progress,revision:fallen.progress.revision+30},
   fallback.room,receipt),/saved dungeon progress changed/);
  assert.deepEqual((await field.read(owner)).state.fieldDressing,{phase:'dropped',dropId:drop.id});
  assert.deepEqual((await dungeon.load(owner)).recovery,drop);
  const saved=await dungeon.recoverPack(owner,fallen.progress,fallback.room,receipt);
  assert.equal(saved?.recovery?.receipt,receipt);
  assert.deepEqual((await field.read(owner)).state.fieldDressing,{phase:'packed'});
  assert.equal((await town.snapshot(owner)).lowerRecovery,undefined);
  assert.equal(await dungeon.recoverPack(owner,saved!,fallback.room,randomUUID()),null);
  assert.deepEqual((await field.read(peer)).state.fieldDressing,{phase:'packed'});
 }finally{
  await pool.query('delete from ih2.players where id in ($1,$2)',[owner,peer]);
  await pool.end();
 }
});
