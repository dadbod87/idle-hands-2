import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
import {DIAL_INTERVAL_MS,dialProgress,observeDialWin,readDialLedger,recoverDial} from '../src/design/collector-award-contract.ts';

const fight=(at:number)=>({encounter:randomUUID(),kind:'rematch' as const,won:true,at});
const noDraw=()=>{throw Error('This outcome needs no roll.');};

test('A first clear, defeat and ineligible repeat do not roll or consume a rare opportunity',()=>{
 const fresh=readDialLedger(undefined)!;
 const first=fight(10);
 assert.equal(observeDialWin(fresh,{...first,kind:'first-clear'},noDraw).status,'ineligible');
 assert.equal(observeDialWin(fresh,{...first,won:false},noDraw).status,'ineligible');
 const earned=observeDialWin(fresh,first,()=>.5);
 assert.equal(earned.status,'recorded');
 const same=observeDialWin(earned.state,first,noDraw);
 assert.equal(same.status,'recorded');
 assert.equal(same.replayed,true);
 assert.equal(same.state,earned.state);
 assert.equal(same.receipt,earned.receipt);
 const nextAt=first.at+DIAL_INTERVAL_MS;
 assert.equal(observeDialWin(earned.state,fight(first.at-1),noDraw).status,'waiting');
 assert.equal(observeDialWin(earned.state,fight(nextAt-1),noDraw).status,'waiting');
 assert.equal(observeDialWin(earned.state,fight(nextAt),()=>.75).status,'recorded');
});

test('A stored drop survives serialization, follows its original route and has no second roll',()=>{
 const first=fight(100);
 const result=observeDialWin(readDialLedger(undefined)!,first,()=>0);
 assert.equal(result.status,'recorded');
 const restored=readDialLedger(JSON.parse(JSON.stringify(result.state)))!;
 assert.deepEqual(dialProgress(restored),{status:'owned',route:'drop'});
 assert.equal(observeDialWin(restored,fight(first.at+DIAL_INTERVAL_MS),noDraw).status,'owned');
 assert.equal(observeDialWin(restored,first,noDraw).status,'recorded');
 assert.equal(recoverDial(restored,{request:randomUUID(),at:100,atRecoveryDesk:true}).status,'unavailable');
});

test('Five confirmed misses allow a separate claim with no old, remote or repeated grant',()=>{
 let state=readDialLedger(undefined)!;
 for(let n=0;n<5;n++)state=observeDialWin(state,fight(50+n*DIAL_INTERVAL_MS),()=>.99).state;
 assert.deepEqual(dialProgress(state),{status:'recovery-ready'});
 const last=state.wins.at(-1)!;
 assert.equal(observeDialWin(state,fight(last.at+DIAL_INTERVAL_MS),noDraw).status,'recovery-ready');
 const intent={request:randomUUID(),at:last.at,atRecoveryDesk:true};
 assert.equal(recoverDial(state,{...intent,at:last.at-1}).status,'unavailable');
 assert.equal(recoverDial(state,{...intent,request:last.encounter}).status,'unavailable');
 assert.equal(recoverDial(state,{...intent,atRecoveryDesk:false}).status,'unavailable');
 const claimed=recoverDial(state,intent);
 assert.equal(claimed.status,'claimed');
 assert.equal(claimed.replayed,false);
 const afterRestart=readDialLedger(JSON.parse(JSON.stringify(claimed.state)))!;
 assert.deepEqual(dialProgress(afterRestart),{status:'owned',route:'recovery'});
 assert.deepEqual(recoverDial(afterRestart,{...intent,atRecoveryDesk:false}),{
  state:afterRestart,status:'claimed',replayed:true,
 });
 assert.equal(recoverDial(afterRestart,{...intent,request:randomUUID()}).status,'unavailable');
});

test('Malformed saved records refuse to issue a replacement account or progress',()=>{
 const earlier={encounter:randomUUID(),at:100,outcome:'note'};
 const later={encounter:randomUUID(),at:100+DIAL_INTERVAL_MS-1,outcome:'drop'};
 assert.equal(readDialLedger({version:1,wins:[earlier,later]}),null);
 assert.equal(readDialLedger({version:1,wins:[earlier,{...later,encounter:earlier.encounter,at:later.at+1}]}),null);
 assert.equal(readDialLedger({version:1,wins:[earlier],recovery:{request:randomUUID(),at:101}}),null);
 assert.equal(readDialLedger({version:2,wins:[]}),null);
 assert.equal(readDialLedger(null),null);
});
