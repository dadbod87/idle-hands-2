import {outingRestartProof} from './outing-restart-proof.ts';
import{TownStore}from'../server/live-store.ts';
import {housingRestartProof} from './housing-restart-proof.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const runFile=promisify(execFile);
import {database} from '../server/db.ts';
import {dirname,join} from 'node:path';
import {isDisposableNative,verifyDisposableNative} from '../tests/helpers/native-sql-scope.ts';
import {createTownServer} from '../server/http.ts';
const url=new URL(process.env.IH2_HTTP_TEST_DATABASE_URL??'postgres://ih2:local-synthetic-only@127.0.0.1:55432/ih2_http_test');if(url.pathname!=='/ih2_http_test')throw new Error('Restart proof requires the dedicated HTTP fixture cluster.');url.pathname='/ih2_restore';
const native=isDisposableNative(url);
const nativeBin=process.env.IH2_NATIVE_PG_BIN;
const nativeData=process.env.IH2_GLASSHOUSE_TEMP_DATA;
const container=process.env.IH2_PG_CONTAINER??'idle-hands-2-pg';
if(url.port==='56371'){
 if(!native||!nativeBin||!nativeData)throw new Error('Restart requires a verified native disposable database.');
 const guard=database(url.href);
 try{await verifyDisposableNative(guard,url.href,'ih2_restore');}
 finally{await guard.end();}
}else{
 if(!/^[a-zA-Z0-9_-]+$/.test(container))throw new Error('Invalid fixture container.');
 if(!process.env.IH2_PG_CONTAINER){
  const info=JSON.parse(execFileSync('docker',['inspect',container],{encoding:'utf8'}))[0];
  if(info.Config?.Labels?.app!=='idle-hands-2-synthetic')throw new Error('Refusing to restart an unrelated container.');
 }
}
const housing=await housingRestartProof(url.toString());const outing=await outingRestartProof(url.toString());
const recoveryClock=Date.now(),pool=database(url.toString()),app=createTownServer({pool,secret:'isolated-database-restart-synthetic-proof',port:0,now:()=>recoveryClock});let livePool:ReturnType<typeof database>|undefined;let interrupted=false;pool.on('error',()=>interrupted=true);
try{const originalStoredWorkshop=(await pool.query("select workshop from ih2.players where id='aster'")).rows[0].workshop;const originalCollection=(await pool.query("select result->'collection' as grant from ih2.command_receipts where player_id='aster' and command_id='restore-collection-grant'")).rows[0]?.grant;assert.ok(originalCollection?.quantity>0);const before=await app.store.snapshot('aster');assert.equal(before.workshop.owned.letterbox,1);assert.equal(before.workshop.commission.madeCount,1);assert.equal(before.workshop.carpentry.commissionPine,2);assert.equal(before.workshop.garden.consumed.commission.radish,1);assert.equal(before.workshop.commission.order.length,3);assert.equal(before.plot?.workroomPlacements['workroom-north'],'letterbox');assert.equal(before.plot?.letterboxMotif,'moth');assert.equal(before.commissionTown.styles[0].motif,'moth');assert.equal(before.noticeboard.credits,1);assert.equal(before.workshop.owned.easel,1);assert.equal(before.workshop.carpentry.recorded,1);assert.equal(before.workshop.carpentry.hampers,1);assert.ok(before.workshop.carpentry.job);assert.equal(before.plot?.workroomPlacements['workroom-south'],'easel');assert.equal(before.gardenTown.credits,1);assert.equal(before.workshop.garden.requests,1);assert.equal(before.workshop.garden.selectedMarker,'sunburst');assert.ok(before.workshop.garden.beds[1]);assert.equal(before.plot?.level,2);assert.equal(before.plot?.placements['north-west'],'planter');assert.equal(before.workshop.job?.recipe,'bridge-kit');assert.equal(before.bridge.phase,'open');assert.ok(before.trail.pennantOwned);assert.equal(before.projectJournal.length,1);const base='http://127.0.0.1:'+await app.listen();const response=await fetch(base+'/api/town/login',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json'},body:JSON.stringify({fixtureId:'aster'})});const cookie=response.headers.get('set-cookie')!.split(';')[0];await response.json();
 const liveUrl=new URL(url);liveUrl.pathname='/ih2_housing_live_restore';livePool=database(liveUrl.href);const liveStore=new TownStore(livePool,{now:()=>recoveryClock});const liveBefore=await liveStore.snapshot('aster');assert.ok(liveBefore.housing.build);assert.ok(liveBefore.workshop.job);const housingRows=async()=> (await livePool!.query("select (select jsonb_agg(to_jsonb(b) order by id) from ih2.housing_builds b) as builds,(select jsonb_agg(to_jsonb(q) order by id) from ih2.housing_quotes q) as quotes,(select jsonb_agg(to_jsonb(r) order by player_id,command_id) from ih2.command_receipts r) as receipts,(select jsonb_agg(to_jsonb(m) order by version) from ih2_meta.migrations m) as migrations")).rows[0];const currentHousingBefore=await housingRows();
 const {rows:[databaseBefore]}=await pool.query("select pg_postmaster_start_time()::text as started,current_setting('server_version') as version");
 const checkedOut=await pool.connect();assert.ok(checkedOut.listenerCount('error')>0,'Checked-out connections must handle disconnect events');let checkedOutInterrupted=false;checkedOut.once('error',()=>checkedOutInterrupted=true);
 try{
  if(native){
   await runFile(join(nativeBin!,'pg_ctl'),['-D',nativeData!,'-l',join(dirname(nativeData!),'postgres.log'),'-m','fast','-w','restart'],{timeout:30000});
   await verifyDisposableNative(pool,url.href,'ih2_restore');
  }else{
   await runFile('docker',['restart',container],{timeout:30000});
   let ready=false;
   for(let i=0;i<60;i++){
    try{execFileSync('docker',['exec',container,'pg_isready','-U','ih2','-d','ih2_restore'],{stdio:'pipe',timeout:3000});ready=true;break;}
    catch{await new Promise(resolve=>setTimeout(resolve,250));}
   }
   assert.equal(ready,true);
  }
  assert.equal(checkedOutInterrupted,true);
 }finally{checkedOut.release(new Error('Interrupted fixture connection'));}
 const {rows:[databaseAfter]}=await pool.query('select pg_postmaster_start_time()::text as started');
 assert.notEqual(databaseAfter.started,databaseBefore.started);

 assert.deepEqual((await pool.query("select workshop from ih2.players where id='aster'")).rows[0].workshop,originalStoredWorkshop);const restoredCollection=(await pool.query("select result->'collection' as grant from ih2.command_receipts where player_id='aster' and command_id='restore-collection-grant'")).rows[0]?.grant;assert.deepEqual(restoredCollection,originalCollection);const after=await app.store.snapshot('aster');assert.deepEqual(after.workshop,before.workshop);assert.deepEqual(after.commissionTown,before.commissionTown);assert.deepEqual(after.gardenTown,before.gardenTown);assert.deepEqual(after.noticeboard,before.noticeboard);assert.deepEqual(after.plot,before.plot);assert.deepEqual(after.bridge,before.bridge);assert.deepEqual(after.trail,before.trail);assert.deepEqual(after.projectJournal,before.projectJournal);assert.deepEqual(after.lesson,before.lesson);assert.deepEqual(after.position,before.position);const resumed=await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie}});assert.equal(resumed.status,200);assert.equal((await resumed.json()).snapshot.playerId,'aster');
 assert.deepEqual(await liveStore.snapshot('aster'),liveBefore);assert.deepEqual(await housingRows(),currentHousingBefore);await livePool.end();livePool=undefined;
 await housing.verify();await outing.verify();
 mkdirSync('test-results/server',{recursive:true});writeFileSync('test-results/server/database-restart.json',JSON.stringify({fixtureOnly:true,postgres:databaseBefore.version,actualContainerRestart:!native,actualDatabaseProcessRestart:true,currentHousingActiveBuildQueuedJobQuotesAndReceiptsPreserved:true,originalCollectionGrantPreserved:true,persistedWorkshopExactlyPreserved:true,snapshotComparisonClock:{fixtureOnly:true,at:recoveryClock,reason:"Compare every virtual workshop field at the same declared observation time; database restart is real."},serviceSurvived:true,checkedOutConnectionInterruptionHandled:checkedOutInterrupted,sameSignedSession:true,expandedWorkroomUniqueLetterboxAndEaselPreserved:true,decoratedUpgradeAndQueuedJobPreserved:true,openedProjectJournalAndTrailCosmeticPreserved:true,gardenCropMarkerAndSharedWelcomePreserved:true,commissionPrivateRouteCardPaidLedgersUniquePlacedBoxAndPublicStylePreserved:true,carpentryToolWoodHamperQueuedEaselAndKeptPlacedRecordedEaselPreserved:true,gardenFixtureScope:'Restored real isolatedHTTPgardencommands with declared clock advance; existing donated house/material fixtures are not ordinary starting progress.',idleConnectionInterruptionObserved:interrupted,limits:'Local application and isolated PostgreSQL recovery. Hosted availability and real-player recovery are separate checks.'},null,2)+'\n');console.log('PASS: isolated PostgreSQL restart preserved decorated property/job and the live service reconnected.');
}finally{if(livePool)await livePool.end();await app.close();await pool.end();await housing.close();await outing.close();}
