import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshLowerProgress,COLLECTOR_SALVAGE} from '../src/game/lower-pumpworks.ts';
import {RECOVERY_WINDOW_MS} from '../src/game/lower-recovery.ts';
import {lowerReturn} from '../src/game/lower-return.ts';

const id='00000000-0000-4000-8000-000000000001';
const won={...freshLowerProgress(),collectorCleared:true,collectorClaim:id};

test('the Journal routes a lost parcel back to the bench exactly at expiry and stops after recovery',()=>{
 const recovery={id,room:'pumpworks-sluice' as const,point:{x:18,y:29},fellAt:100,receipt:null};
 const progress={...freshLowerProgress(),recovery};
 const due=100+RECOVERY_WINDOW_MS;
 assert.match(lowerReturn({progress},due-1)[0],/oatcake.*lower sluice.*1 min/);
 assert.match(lowerReturn({progress},due)[0],/first-aid parcel/);
 assert.match(lowerReturn({progress:{...progress,recovery:{...recovery,receipt:id}}},due)[0],/Stores/);
});
test('cleared guards point to the private chests left behind',()=>{
 const progress={...won,collectorClaim:null,miteCleared:true,crawlerCleared:true};
 const lines=lowerReturn({progress},10);
 assert.equal(lines.length,3);
 assert.match(lines[0],/Overdue Gauge/);
 assert.match(lines[1],/Spare Key/);
 assert.match(lines[2],/Waterline Chart/);
});
test('pending rematches never promise salvage and the next earning window respects town time',()=>{
 const progress={...won,rematchSalvage:{ready:false,lastClaim:{id,at:50}}};
 const due=50+COLLECTOR_SALVAGE.recovery;
 assert.match(lowerReturn({progress},due-1)[0],/practice.*1 min/);
 assert.match(lowerReturn({progress},due)[0],/Ring/);
 const pending=lowerReturn({progress,collectorChallenge:{token:id,status:'won',salvagePending:true}},due);
 assert.equal(pending.length,1);
 assert.match(pending[0],/pending/);
 assert.match(lowerReturn({progress,collectorChallenge:{token:id,status:'armed'}},due)[0],/Rematch active/);
 assert.match(lowerReturn({progress:{...won,rematchSalvage:{ready:true,lastClaim:null}}},due)[0],/1 Scrap/);
});
