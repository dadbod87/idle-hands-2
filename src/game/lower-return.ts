import {collectorSalvageRemaining,type LowerView} from './lower-pumpworks.ts';
import {LOWER_ROOMS} from './lower-pumpworks-room.ts';
import {lowerRecoverySite,recoveryName} from './lower-recovery.ts';

type ReturnView=Pick<LowerView,'progress'|'collectorChallenge'|'collectorDialPending'|'collectorDial'>;
const minutes=(ms:number)=>Math.ceil(ms/60000)+' min';

// Read only the confirmed personal record. A pending win is not a saved reward.
export function lowerReturn(view:ReturnView,now:number){
 const {progress:p,collectorChallenge:challenge,collectorDial:dial}=view;
 const lost=lowerRecoverySite(p.recovery,now);
 const notes:string[]=[];
 if(view.collectorDialPending||challenge?.salvagePending)
  notes.push('Before leaving · Confirm your rematch at the salvage tray. The reward is still pending.');
 if(lost){
  const item=recoveryName(lost.item);
  const floor=lost.room===LOWER_ROOMS[0]?'upper landing level':'lower sluice';
  notes.push(lost.expired?'Your '+item+' is in the first-aid parcel beside the lamplit bench.':
   'Recover your '+item+' on the '+floor+' or collect it at the lamplit bench in '+minutes(lost.expiresAt-now)+'.');
 }
 if(p.collectorCleared&&!p.collectorClaim)
  notes.push('The Collector’s chest is unlocked in the lower sluice. Take the Overdue Gauge to unlock rematches.');
 if(p.miteCleared&&!p.miteKeyClaim)notes.push('Pick up the Spare Key at the Mite cache in the Valve gallery.');
 if(p.crawlerCleared&&!p.archiveClaim)notes.push('The Waterline Chart is waiting in the Flooded archive.');
 if(p.collectorClaim){
  if(dial?.status==='recovery-ready')notes.push('Recover the dial at the salvage tray.');
  if(p.rematchSalvage?.ready)notes.push('1 Scrap is waiting at the lower sluice salvage tray.');
  if(challenge?.status==='armed'||challenge?.status==='fighting')
   notes.push('Rematch active · Meet the Collector in the northeast chamber.');
  else if(!challenge?.salvagePending&&!view.collectorDialPending&&!p.rematchSalvage?.ready){
   const wait=collectorSalvageRemaining(p,now);
   notes.push(wait?'Rematch for practice now. The next Scrap can be earned in '+minutes(wait)+'.':
     'Ring the Collector bell in the lower sluice. Win a rematch to stock the salvage tray.');
  }
 }else if(!p.collectorCleared&&!notes.length){
  if(!p.toolClaim)notes.push('Start in Stores. The unguarded chest holds 2 Scrap.');
  else if(!p.liftOpen)notes.push('Follow Sluice bend downstairs. Open the freight lift from below for a shortcut back.');
  else if(!p.kilnClaim)notes.push('Visit the Silt kiln for the Patchwork Screen pattern.');
  else notes.push('Find the Collector in the northeast chamber of the lower sluice.');
 }
 return notes;
}
