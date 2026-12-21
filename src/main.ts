import {lunchBreak} from './ui/lunch-break.ts';
import {BEACH,markAt,onSignalBeach,ownsQuayPrint,QUAY_ROAD,STEPS,TIDE_MARKS,tideMarks,type Mark} from './game/quay.ts';
import {glassProgress,GLASS_STOP} from './game/salt-glass.ts';
import {showGlass,glassLabel} from './ui/salt-glass.ts';
import {inspectTide,tideEntry,quayRoad} from './ui/tide-walk.ts';
import {shepherd,befriend} from './game/bell-companion.ts';
import {cupState} from './game/second-cup.ts';
import {freeRam,inYard,ramMark,ramReady,ramStart,ramStep,snag} from './game/hydraulic-ram.ts';
import {SPRING,springState,springKey} from './game/willow-spring.ts';
import {openSpring,storyBookmark} from './ui/willow-spring.ts';
import {advanceRally,inReach,serve,swing,winner} from './game/orchard-volley.ts';
import {planterTenant} from './ui/mouse-hearing.ts';
import {roomSample} from './ui/workshop-plan.ts';
import {canPauseBank,sealPrompt,sealStride} from './game/bank-footwork.ts';
import {worldPad} from './ui/world-pad.ts';
import {picnicStop,boardNames,knowsChorus,rememberChorus,chorusKey} from './game/pond-pavilion.ts';
import {POND_NOTES} from './audio/pond-bells.ts';
import {foundDace,glints} from './game/lantern-dace.ts';
import {tidePresentation} from './ui/tide-pin.ts';
import {wildComb} from './game/hollow-hive.ts';
import {changeCuff,readCuff,type Cuff} from './game/waxed-cuff.ts';
import {readSash,wearSash,type Sash} from './game/rootglass-sash.ts';
import {bridgeCrossing} from './game/door-approach.ts';
import {ReturnPost,besideSkiff,postmarked,postmarkKey} from './game/return-post.ts';
import {travelLens,lampwright} from './game/lampwright.ts';
import {mothStop} from './game/lamp-trail.ts';
import {gardenNote,inkwoodNote} from './game/return-notes.ts';
import {advanceRun,canParry,parryStamp,awardSeal,awardStar,starEarned,bankHint,closeShave,stampFlightMs,onBank,sealState,startRun,wearSeal,type BankRun} from './game/bank-run.ts';
import {weavingDesk,play as weaveAtLoom,type LoomHost} from './ui/loom.ts';
import {threadQuality,weaving,weaves,nextWeave} from './game/loom.ts';
import {hasRootglass,rootglassKey} from './game/toll-mole.ts';
import {RUG_COUNTER} from './game/market-shelter.ts';
import {RUGS,rugLock} from './game/workshop-rugs.ts';
import {beginRun,fileRun,insideDig,lineUp,moleHint,stomp,tickMole,type MoleRun} from './game/mole-run.ts';
import {moleLink} from './ui/toll-mole.ts';
import {bestiaryLink} from './ui/inkwood-bestiary.ts';
import {calls as woodlandCalls} from './audio/inkwood-calls.ts';
import {plateDie} from './game/field-imprint.ts';
import {bindAtPress} from './ui/leaf-binding.ts';
import {binding,bindingKey,trailInk,inkHint} from './game/leaf-binding.ts';
import {sketchLink} from './ui/inkwood-wildlife.ts';
import {readSketches,wildlifeKey,sightings,type Site} from './game/inkwood-wildlife.ts';
import {patches,gatherFruit,fruitAt,pantry,preservesKey,type Patch} from './game/hollow-preserves.ts';
import {lightTaper,candleState} from './game/hive-candle.ts';
import {preserveLink} from './ui/preserves.ts';
import {lampLink} from './ui/moon-lamp.ts';
import {crossing,readLamp,hasMica,cuts as lampCuts} from './game/moon-mica.ts';
import {stampPortrait} from './art/tiny-tea.ts';
import {qualified,pearlEarned,capState,changeCap} from './game/counterclerk.ts';
import {lit,MOONPOOL,MICA_SEAM,CAVE_EXIT,postMoth,readMirrors,setPostMoth,lightKey} from './game/moonpool.ts';
import {guideLink} from './ui/inkwood-guide.ts';
import {visitMoonpool} from './ui/moonpool.ts';
import {EchoCleft} from './ui/echo-cleft.ts';
import {ECHO_CLEFT,readParcel} from './game/unclaimed-parcel.ts';
import {SOLO_WARDROBE,readSoloWardrobe} from './game/solo-wardrobe.ts';
import {currentRug,saveRug,type Rug,type RugRights} from './game/workshop-rugs.ts';
import {tradePracticeGuide,tradeTitles} from './ui/trade-lesson.ts';
import {BriarStatement} from './game/briar-statement.ts';
import {caseJournal,witnessSection} from './ui/briar-statement.ts';
import {BriarScorecard} from './game/briar-scorecard.ts';
import {lowerWarningSound} from './audio/lower-warning.ts';
import {wardrobe} from './ui/traveler-style.ts';
import {clockLink} from './ui/inkwood-clock.ts';
import {readClock,clockKey} from './game/inkwood-clock.ts';
import {outfitName,dressSet} from './game/traveler-style.ts';
import {surveyCompass,surveyBearing,withinSurvey} from './game/ledgerwick-survey.ts';
import {meadowHud} from './ui/meadow-hud.ts';
import {nearStorm} from './game/stormhart.ts';
import {meadowCue} from './art/storm-weather.ts';
import {companyBook,readWick} from './ui/company.ts';
import {LOWER_RECOVERY_STOP,lowerRecoverySite,recoveryName} from './game/lower-recovery.ts';
import {KILN_SCREEN_ID} from './game/kiln-screen.ts';
import {tradePracticeLabel} from './game/trade-practice.ts';
import {CIDER_PRESS_MS,CIDER_WINDOW_MS,ciderPhase,ciderJournalStatus} from './game/cider-court-batch.ts';
import {showCiderBatch,showCiderJournal} from './ui/cider-court-batch.ts';
import {browserCafePublic} from './game/cafe-public.ts';
import {CREW_SIDES,RIVER_GAUGES,ownsRiverCrewCard,type CrewSide} from './game/river-crew.ts';
import {crewJournal,showRiverCrew} from './ui/river-crew.ts';
import {ALDER_RACK,readyAlderTitle} from './game/alder-joinery.ts';
import {makeAlderCard,showAlderJoinery,showBirdBoxPlacement} from './ui/alder-joinery.ts';
import {ANNEX_ACTIONS,ANNEX_STOPS,DRAINAGE_PERMIT,emptyAnnex,type AnnexAction} from './game/survey-annex.ts';
import {showSurveyAnnex,surveyAnnexJournal} from './ui/survey-annex.ts';
import {marketFairOpen} from './game/market-fair.ts';
import {MAKERS_RIBBON,MARKET_PROOFS_REQUIRED,MARKET_SHELTER,marketProofs,ownsMakersRibbon,type MarketProof} from './game/market-shelter.ts';
import {showMarketExhibition} from './ui/market-exhibition.ts';
import {showMarketShelter} from './ui/market-shelter.ts';
import {wornGloves} from './game/copperwork-gloves.ts';
import {SoloHollow} from './game/solo-hollow.ts';
import {BRIAR_PRINT,ownsBriarPrint,wonBriarBout,wonMosswardDrill} from './game/briar-print.ts';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,BRIAR_PRINT_STOP,HOLLOW_EXIT,INKWOOD_BRIAR_PATH,MOSSWARD_POST} from './game/briar-hollow-room.ts';
import {briarBoutFinished,inHollow} from './game/briar-hollow.ts';
import {weaponRankNotes} from './game/weapon-practice.ts';
import {BriarControls} from './ui/briar-controls.ts';
import './ui/briar-controls.css';
import {wornTrousers} from './game/work-trousers.ts';
import {POND_CHIME_ID,TRELLIS_ID} from './game/bench-furnishings.ts';
import {wornMarketShirt} from './game/market-shirt.ts';
import {waterlinePin} from './game/waterline-pin.ts';
import {waterlinePinCard} from './ui/waterline-pin.ts';
import {bootReceipt,setSoloBoots,wearingSoloBoots} from './persistence/solo-boots.ts';
import {mosswalkBootsCard,soloBootsCard} from './ui/mosswalk-boots.ts';
import {wornRainCape} from './game/rain-cape.ts';
import {DIAL_INTERVAL_MS,DIAL_DROP_CHANCE,GUARANTEED_WIN,type CollectorDialSummary} from './game/collector-dial.ts';
import {itemOrigin,originLabel} from './ui/item-origin.ts';
import type {PaperDollView} from './ui/bag-paper-doll.ts';
import {equippedFieldWeapon,FIELD_WEAPONS} from './game/field-weapons.ts';
import {constructionPhaseLabel} from './ui/housing-construction-view.ts';
import {wornWorkshopOuterwear} from './game/tailoring.ts';
import {showSupplyFavors} from './ui/supply-favors.ts';
import {NearbyChatView} from './ui/nearby-chat.ts';
import './ui/nearby-chat.css';
import {valleyCourtPhase} from './game/valley-court.ts';
import {showValleyCourt} from './ui/valley-court.ts';
import {stepRecovery} from './game/training-preview.ts';
import {trainingHealth} from './game/adventurer-attributes.ts';
import {mountFieldTraining} from './ui/field-training.ts';
import {armorCondition} from './game/armor-condition.ts';
import {FILTER_MITE_KEY} from './game/filter-mite-key.ts';
import {collectorSalvageRemaining, LOWER_LOOT, type LowerClaim} from './game/lower-pumpworks.ts';
import {isFieldRoute, isLowerRoom, lowerAreaAt, lowerTransitionLabel, COLLECTOR_BELL, COLLECTOR_SALVAGE_TRAY, DEPTHS_HATCH, LANDING_BENCH, LIFT_BOTTOM_ID, LIFT_TOP_ID} from './game/lower-pumpworks-room.ts';
import {setupDepths} from './ui/lower-pumpworks.ts';
import {orchardFirstPreference} from './ui/ration-preference.ts';
import {graftReady,readValleyGraft,startValleyGraft,VALLEY_GRAFT_KEY,VALLEY_GRAFT_STOP_ID,type GraftId} from './game/valley-graft.ts';
import {showFirstPressing,showValleyGraft,valleyGraftJournal} from './ui/valley-graft.ts';
import {nearbyOutfits,residentOutfit} from './ui/nearby-outfits.ts';
import {ownsFirstPressing,earnedValleyPrint,takeValleyPrint,VALLEY_PRINT_KEY,VALLEY_PRINT_STOP_ID} from './game/valley-print.ts';
import {MOSSBANK_VALLEY_ROAD,VALLEY_STOPS} from './game/hidden-valley-room.ts';
import {SEWING_TABLE,sewingJob,sewingReady} from './game/tailoring.ts';
import {refreshSewingJournal,refreshSewnClothing,sewingJournal,showCape,showTailoring,showWorkshopCoat,tailoringBagCards,type DyeableGarment,type SewingOrderStart} from './ui/tailoring.ts';
import {INKWOOD_MOSSBANK_ROAD,MOSSBANK_ROAD} from './game/mossbank-room.ts';
import {MOSSBANK_KEY,mossbankFromAwards,readMossbank,type SurveyPlace} from './game/mossbank.ts';
import {createMossbank} from './ui/mossbank.ts';
import {FORGE_STOP,LOST_PROPERTY_SHELF,PUMPWORKS_DOOR} from './game/pumpworks-room.ts';
import {satchelShelfPath} from './game/pumpworks-satchel-route.ts';
import {routeToLowerSluice} from './game/lower-sluice-route.ts';
import {soloTrainingPoints,FIELD_HEALTH,fieldSewingOrder,equippedArmor,fieldArmor,readPumpworks,satchelExpired,type PumpworksPlace, fieldArmorFinish } from './game/pumpworks.ts';
import {LODGING_BEDSIDE} from './game/lodging.ts';
import {createPumpworks} from './ui/pumpworks.ts';
import {INKMINT_STATIONS} from './game/nursery-inkmint.ts';
import {showInkmint} from './ui/nursery-inkmint.ts';
import {freshGlasshouseOpening} from './game/glasshouse.ts';
import {WINDOWSILL_STOP} from './game/home-windowsill.ts';
import {HOME_GUESTBOOK_STOP} from './game/home-guestbook.ts';
import {showHomeWindowsill} from './ui/home-windowsill.ts';
import {showNurseryKeeper} from './ui/glasshouse-plants.ts';
import {GlasshouseBoard} from './ui/glasshouse.ts';
import {newPondWatch,POND_WATCH,POND_WATCH_IDS,POND_WATCH_KEY,POND_WATCH_STOPS,completePondWatch,pondWatchId,readPondWatch,recordPondWatch,type PondWatchId} from './game/pond-watch.ts';
import {mountPondWatch} from './ui/pond-watch.ts';
import {newRiverSurvey,readRiverSurvey,RIVER_SURVEY_KEY,type RiverSurvey,type RiverSpot} from './game/river-survey.ts';
import {earnedFieldCertificate} from './game/outing.ts';
import {showRiverSurvey,type SharedRiverPort} from './ui/river-survey.ts';
import {WORKSHOP_PRINT_KEY,WORKSHOP_PRINT_STOP,WORKSHOP_PRINTS,earnedWorkshopPrints,selectedWorkshopPrint,setWorkshopPrint,type WorkshopPrint} from './game/workshop-print.ts';
import {RecentFieldNotes} from './game/recent-field-notes.ts';
import {gesturePicker} from './ui/gesture-picker.ts';
import {gesturePreview} from './phaser/GesturePose.ts';
import {residentArt} from './art/variety.ts';
import {activeWave,waveRoom,greeting,gestureLabels,type Gesture,WAVE_VISIBLE_MS,WAVE_COOLDOWN_MS} from './game/town-wave.ts';
import {INKWOOD_HOOD,BRASS_VISOR,VALVE_HELMET,ownsHeadwear} from './game/earned-headwear.ts';
import {headwearName,isHeadwear} from './art/headwear.ts';
import { WORKSHOP_LODGE_BOARD } from './game/home-lodge.ts';
import { benchWork } from './game/crafting-view.ts';
import { SUNROOM_NOTEBOOK } from './game/home-sunroom.ts';
import { displayedHomeKeepsake, HOME_DISPLAY_STOP_IDS, type HomeDisplaySlot, HOME_KEEPSAKES, COLLECTOR_GAUGE, COLLECTOR_DIAL, ARCHIVE_CHART } from './game/home-keepsake.ts';
import {FIRST_MORNING_KEY,readFirstMorning,saveFirstMorning,type MorningRead} from './game/first-morning.ts';
import {mountDoorLight} from './ui/door-light.ts';
import {ARRIVAL_STORIES} from './game/arrival-stories.ts';
import type {BrowserResident} from './game/browser-resident.ts';
import {orchardGuide} from './game/orchard-guide.ts';
import './ui/jun-orchard.css';
import {SnackShelfUI} from './ui/snack-shelf.ts';
import {showCafeParcelNote} from './ui/cafe-parcel-note.ts';
import { rewardCue } from './audio/world-sounds.ts';
import { mountPlaceMusic } from './ui/place-music.ts';
import{OutingUI}from'./ui/outing.ts';
import{housingWorld}from'./game/housing-world.ts';
import {townDistrict} from './game/town-expansion.ts';
import {CafeUI} from './ui/cafe.ts';
import{addressForPlot,plotAtAddress,frontForPlot,exitForHome,HOME_SITE_PREFIX}from'./game/neighborhood.ts';
import {coastalJournal,coastalRoad,refreshCompanion,currentCompanion} from './ui/coastal-trip.ts';
import {renderPlaces} from './ui/places.ts';
import {lowerPumpworksJournal,readyGuardedChests} from './ui/lower-pumpworks-journal.ts';
import {freshBridgeOpening} from './game/bridge-ceremony.ts';
import {mountBrowserResident} from './ui/browser-resident.ts';
import {OrchardUI} from './ui/orchard.ts';
import {sharedOrchard} from './ui/town-orchard.ts';
import {ORCHARD_BRANCHES,ORCHARD_STOPS,orchardBranchFromStop,type BranchId} from './game/orchard.ts';
import {homeDisplay} from './game/live-home-layout.ts';
import {teaRound} from './ui/tiny-tea.ts';
import {readRound,teaKey,teaTin,tinId} from './game/tiny-tea.ts';
import {UnclaimedParcel} from './ui/unclaimed-parcel.ts';
import {CommissionUI} from './ui/commission.ts';
import {commissionLocation,type RecipientId} from './game/commission.ts';
import {CarpentryUI} from './ui/carpentry.ts';
import {carpentryActionLocations,PINE_STATIONS,createNoticeboard,settleNoticeboard,type NoticeboardState} from './game/carpentry.ts';
import {GardenUI} from './ui/garden.ts';
import {gardenActionLocations,STAKE_IDS,type CropId,type StakeId} from './game/garden.ts';
import {surveyId,SURVEYS,SURVEY_IDS,type SurveyId} from './game/fieldwork.ts';
import Phaser from 'phaser';
import { Session } from './game/session.ts';
import { worlds,INKWOOD_GLASSHOUSE,TRAIL_LANDMARK_IDS,type Point,type Stop,type Room } from './game/world.ts';
import { WorldScene } from './phaser/WorldScene.ts';
import './ui/style.css';
import {framePicker} from './ui/print-frame.ts';
import {FRAME_KEY,currentFrame,fitFrame} from './game/print-frame.ts';
import {orientationMaterials,tradeProgress} from './ui/workshop-progress.ts';
import {skillLevel,questStep,RECIPES,type PropId,type WorkshopState} from './game/live-workshop.ts';
import {sharedObjective} from './game/shared-guidance.ts';
import {PLOT_CLAIM_KITS,PLOT_UPGRADE_KITS} from './game/town-rules.ts';
import {climateFixture} from './game/town-climate.ts';
import {guestConversation} from './ui/biscuit-inquest.ts';
import {localGreeting,followNews} from './ui/town-news.ts';
import './ui/town-news.css';
import {dialogueFor,type DialogueContext} from './game/town-people.ts';
import {visitBaseline,parseVisit,type VisitBaseline} from './game/return-summary.ts';
import {TownClient,TownUI,type TownSnapshot} from './ui/town.ts';
import type { TownPlot } from './ui/town-client.ts';
import {WorkshopUI,duration} from './ui/workshop.ts';
import {contractPlan} from './design/housing-contract.ts';
import {footworkGuide,safeTrailHint,hollowHint} from './ui/footwork-guide.ts';
import {fieldGuideContents} from './ui/field-guide.ts';
import './ui/field-guide.css';
const launchParams=new URLSearchParams(location.search);
const varietyStudy=launchParams.has('variety-study');
if(varietyStudy||launchParams.has('art-study')){
  void import('./art/study.ts').then(study=>varietyStudy?study.renderVarietyStudy():study.renderStudy());
}else{

const townMode=launchParams.has('town');
const companyMode=townMode&&launchParams.has('company');
let surveyPin:{owner:string;sector:number}|undefined;
function currentSurvey(){
 return surveyPin&&surveyPin.owner===town?.snapshot?.playerId?surveyPin.sector:undefined;
}
function trackSurvey(sector?:number){
 const owner=town?.snapshot?.playerId;
 if(!owner)return;
 surveyPin=sector===undefined?undefined:{owner,sector};
 closePanel();focusWorld();
 feedback.textContent=sector===undefined?'Survey bearing cleared.':'Follow the compass on foot. Clear your bearing from the Atlas map.';
}
function confirmSurvey(room:Room,position:Point){
 const sector=currentSurvey();
 if(room!=='square'||sector===undefined||!withinSurvey(sector,position))return;
 surveyPin=undefined;
 feedback.textContent=surveyBearing([sector],position)!.grid+' charted · Check Cartographer’s prints in your Atlas.';
 music.cue('gather');
}
function practiceGuide(){
 return footworkGuide({
  room:session.room,shared:townMode,company:companyMode,bridge:scene.bridgeRestored,
  pumpworks:!townMode||town?.snapshot?.sharedPumpworks===true,won:localHollow?.victory??wonBriarBout(town?.snapshot?.quest.awarded),
 },walk=>goNamedDestination(walk.room,walk.id,()=>{feedback.textContent=walk.arrival;}),{
  on:scene.briarChalk,toggle:()=>{
   scene.briarChalk=!scene.briarChalk;
   try{localStorage.setItem(chalkKey,scene.briarChalk?'on':'off');}catch{/* Current session only. */}
   wakeRender();return scene.briarChalk;
  },
 });
}
function atlas(gardenFocus=false,millFocus=false,postFocus=false,letter=false){
 openPanel(letter?'Ledgerwick':'Atlas & adventures');
 void companyBook(body,(room,id,postRoute)=>goNamedDestination(room,id,async()=>{
  if(letter||room==='square')await flushMovement(true).catch(()=>{});
  if(letter&&id==='commons-west'&&!panel.open&&!needResync){atlas(true);return;}
  if(id==='commons-meadow'&&!needResync){feedback.textContent='Cast, then step clear of your ring. Shelter when the antlers flash gold.';return;}
  if(!panel.open&&!needResync){feedback.textContent=millFocus?'Arrived at the mill stop.':'Arrived. Check Atlas for the next clue.';atlas(gardenFocus,millFocus,postRoute,letter);}
 }),session.room==='square'?session.position:undefined,garden=>{scene.wick=garden;},
 town?.snapshot?{practiceGuide,pin:{sector:currentSurvey(),set:trackSurvey},heading:scene.mapFacing,work:town.snapshot.workshop,walk:goNamedDestination,open:personalTool,cue:music.cue,
 millWalk:id=>goNamedDestination('square',id,async()=>{
  await flushMovement(true).catch(()=>{});
  if(!panel.open&&!needResync)atlas(false,true);
 })}:undefined,gardenFocus,millFocus,postFocus,letter?()=>{
  closePanel();feedback.textContent='Open Atlas to follow the blue thread.';
 }:undefined);
}
const saveKey = 'ih2:pilot-position:v1';
let stored: unknown;
try { stored = townMode?null:JSON.parse(localStorage.getItem(saveKey) ?? 'null'); } catch { stored = null; }
const morningStorage={
  getItem:(key:string)=>localStorage.getItem(key),
  setItem:(key:string,value:string)=>localStorage.setItem(key,value),
};
let morning:MorningRead=townMode?{status:'unavailable',record:null}:readFirstMorning(morningStorage);
let morningWriting=false;
const resting=()=>morning.record?.phase==='bed';
const session = new Session(townMode?null:morning.record?.saved??stored,townMode?undefined:[...ORCHARD_STOPS,...POND_WATCH_STOPS,PUMPWORKS_DOOR,MOSSBANK_ROAD,SPRING],!townMode);
session.sharedPumpworks=townMode;
const fieldSave=townMode?null:readPumpworks(morningStorage);
if(fieldSave?.ok&&fieldSave.state.recovering)session.enter('lodging',LODGING_BEDSIDE);
if(resting())session.lock(true);
const FIRST_DEPOT_HINT='Tap a material depot to gather.';
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<main class="shell ${townMode?'town-mode':''}">
 <header><div class="brand-mark" aria-hidden="true">II</div><div class="brand"><p class="eyebrow">THE PATRON GROUP · A NEW CHAPTER</p><h1>Idle Hands <span>2</span></h1></div><div class="pilot-tag">${companyMode?'COMPANY OF TEN':townMode?'NEIGHBORHOOD STUDY':'<strong id="local-resident-badge" dir="auto">NEIGHBORHOOD STUDY</strong>'}<span>Local workshop · saved here</span></div><div class="header-actions">${townMode?'<button id="resident" type="button" aria-label="Choose practice resident">Resident</button><button id="nearby-chat-toggle" type="button" hidden>Chat</button>':''}<button id="field-guide" aria-label="Open field guide" title="Town field guide"><svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1ZM12 5v16" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div></header>
 <section class="world-wrap" aria-label="Neighborhood playfield"><div id="world"></div><div id="door-light" aria-hidden="true"></div><div class="location-tag" id="location">Town square<span>Under new mismanagement.</span></div><button id="place-sound" class="sound-icon" type="button" aria-label="Sound settings"></button><button id="quay-wave" type="button" hidden>Wave for a seal</button><button id="quay-steps" type="button" hidden>↑ Mossbank</button><button id="stop-assisted-walk" type="button" aria-keyshortcuts="Escape" hidden>Stop walking</button><button id="wake-resident" class="primary" type="button" hidden>Get up</button><aside class="pump-health" id="pump-health" aria-label="Field health" hidden></aside><p class="world-note" id="instructions">Tap the floor to walk.<span>WASD / arrows · E to interact</span></p><p class="boot" id="boot" role="status">Opening the town. Finding the keys.</p></section>
 <footer><div class="context"><span class="eyebrow">FIELD NOTES</span><p id="feedback" role="status" aria-live="polite" tabindex="0" data-ui-scroll="true" title="Scroll field notes to read longer messages.">${FIRST_DEPOT_HINT}</p>${townMode?'<button type="button" id="wave-back" aria-label="Wave back" title="Wave to everyone in this room" hidden><svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32"><path fill="#fff9db" stroke="#403927" stroke-width="1.8" stroke-linejoin="round" d="M12 25Q5 20 4 14Q4 11 7 13L10 16L7 7Q8 4 10 6L14 13L13 4Q15 1 17 4L18 13L20 5Q22 3 23 6L22 14L25 10Q29 9 28 13L24 23L22 25Z"/><path fill="#397164" stroke="#243c37" stroke-width="1.8" d="M10 24L24 22L25 28L11 30Z"/></svg><span>Wave back</span></button>':''}</div><nav class="game-controls" aria-label="Game controls"><section class="pump-controls" id="pump-controls" aria-label="Combat controls" hidden></section><section class="pump-controls" id="depths-controls" aria-label="Lower Pumpworks combat" hidden></section><section class="pump-controls" id="briar-controls" aria-label="Woodland practice controls" hidden></section><button id="places"><span aria-hidden="true">⌖</span> Places</button><button id="bag" title="Bag (B) · Gear (C)" aria-keyshortcuts="B C"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 7V5a4 4 0 0 1 8 0v2M5 7h14l1 14H4ZM8 12h8v5H8Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>Bag</button><button id="journal" title="Journal (J)" aria-keyshortcuts="J"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 3h14v18H5ZM3 7h4m-4 5h4m-4 5h4m3-10h6m-6 5h6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Journal<span class="journal-ready-mark" id="journal-ready-mark" aria-hidden="true" hidden></span></button><button id="interact" class="primary" data-size-label="Enter workshop" disabled><span id="interaction-label">Nothing nearby</span></button></nav><span id="journal-ready-description" hidden>Work is ready to check in the Journal.</span><span class="town-wave-announcement" role="status" aria-live="polite"></span>${townMode?'<span id="town-connection" class="visually-hidden" role="status" aria-label="Town connection"></span>':''}</footer>
</main>
<dialog id="panel" aria-labelledby="panel-title"><form method="dialog"><header class="dialog-head"><div><p class="eyebrow">TOWN INFORMATION SERVICES</p><h2 id="panel-title">Places to go</h2></div><div class="dialog-actions"><button id="quick-music" class="sound-icon" type="button" hidden></button><button aria-label="Close panel" value="close">×</button></div></header><div id="panel-body"></div></form></dialog>`;
const panel = document.querySelector<HTMLDialogElement>('#panel')!;
const title = document.querySelector<HTMLElement>('#panel-title')!;
const body = document.querySelector<HTMLDivElement>('#panel-body')!;
const journalButton=document.querySelector<HTMLButtonElement>('#journal')!;
const journalReadyMark=document.querySelector<HTMLElement>('#journal-ready-mark')!;
const journalReadyDescription=document.querySelector<HTMLElement>('#journal-ready-description')!;
const nearbyChatToggle=document.querySelector<HTMLButtonElement>('#nearby-chat-toggle');
let nearbyChat:NearbyChatView|undefined;
let ordinaryJournalReady=false,forgeJournalReady=false,valleyJournalReady=false,makerJournalReady=false;
function waitingSupplyFavor(){
 return !!town&&town.snapshot?.supplyFavors===true&&
  Number.isSafeInteger(town.snapshot.incomingFavorUntil)&&(town.snapshot.incomingFavorUntil??0)>town.serverNow();
}
function paintJournalReady(ready=ordinaryJournalReady){
 ordinaryJournalReady=ready;
 const fieldSewing=fieldSewingOrder(town?.fieldView?.state);
 const workReady=ready||forgeJournalReady||valleyJournalReady||!!town&&(sewingReady(town.snapshot?.tailoring,town.serverNow())||
  !!fieldSewing&&fieldSewing.readyAt<=town.serverNow());
 const field=town?.fieldView;
 const lost=field?.state.satchel==='at-pump'&&!field.state.recovering&&field.playerId===town?.snapshot?.playerId;
 const awards=town?.snapshot?.quest.awarded;
 const printReady=wonBriarBout(awards)&&!ownsBriarPrint(awards);
 const favorWaiting=waitingSupplyFavor();
 const marketReady=!!town?.snapshot&&makerJournalReady;
 const housingBuild=town?.snapshot?.housing?.build;
 const houseReady=!!town&&!!housingBuild&&housingBuild.readyAt<=town.serverNow();
 const crewReady=town?.snapshot?.riverCrew?.own==='ready';
 const ciderReady=ciderJournalState()==='ready';
 const alderTitle=town?readyAlderTitle(town.snapshot?.alderJoinery,town.serverNow()):null;
 const kind=lost?(satchelExpired(field.state,town?.serverNow()??Date.now())?'replacement':'satchel'):
  houseReady?'house':workReady?'work':printReady?'briar':marketReady?'market':crewReady?'crew':alderTitle?'alder':ciderReady?'cider':favorWaiting?'favor':'';
 const description=kind==='satchel'?'Lost property has your field satchel. Check its timer in the Journal.':
  kind==='replacement'?'Find a replacement satchel in the Journal.':
  kind==='house'?'Your home is ready to finish. Open the Journal.':
  kind==='briar'?'Woodland print ready to collect. Open the Journal.':
  kind==='market'?'Makers’ ribbon ready to collect. Open the Journal.':
  kind==='crew'?'Riverwalk crew card ready. Open the Journal.':
  kind==='alder'?alderTitle+'. Open the Journal.':
  kind==='cider'?'Cider ready at the court. Open the Journal.':
  kind==='favor'?'A supply favor is waiting at the café. Open the Journal.':'Work is ready to check in the Journal.';
 const accessible=description+((lost||kind==='house')&&workReady?' Work is also ready.':'')+
  (houseReady&&kind!=='house'?' Your home is ready to finish.':'')+
  (printReady&&kind!=='briar'?' Woodland print is also ready.':'')+
  (marketReady&&kind!=='market'?' Makers’ ribbon is also ready.':'')+
  (crewReady&&kind!=='crew'?' Riverwalk crew card is also ready.':'')+
  (alderTitle&&kind!=='alder'?' '+alderTitle+'.':'')+
  (ciderReady&&kind!=='cider'?' Cider is also ready.':'')+
  (favorWaiting&&kind!=='favor'?' A supply favor is waiting at the café.':'');
 if(journalReadyDescription.textContent!==accessible)journalReadyDescription.textContent=accessible;
 if((journalReadyMark.dataset.kind??'')===kind)return;
 journalReadyMark.dataset.kind=kind;
 journalReadyMark.hidden=!kind;
 if(kind)journalButton.setAttribute('aria-describedby','journal-ready-description');
 else journalButton.removeAttribute('aria-describedby');
}

const music = mountPlaceMusic({
  autoMusic:companyMode,
  room: session.room,
  position: session.position,
  settings: document.querySelector<HTMLButtonElement>('#place-sound')!,
  compactBefore: document.querySelector<HTMLButtonElement>('#field-guide')!,
  quick: document.querySelector<HTMLButtonElement>('#quick-music')!,
  body,
  open: () => openPanel('Sound settings'),
});

const doorLight = mountDoorLight(document.querySelector<HTMLElement>('#door-light')!);
function lampDirection(){
  if(townMode)return;
  const lamp=readLamp(morningStorage);
  if(lamp)return lampCuts[lamp.cut].name+' · Follow the moths to '+mothStop[lamp.cut].name+'.';
}
let lastLampCrossing=-Infinity;
function confirmedDoor(from='',to='') {
  if(bridgeCrossing(from,to)){
    const now=performance.now();
    if(to==='trail'&&now-lastLampCrossing>5000&&lampDirection()){
      lastLampCrossing=now;
      music.cue('lamp-crossing');
    }else music.cue(to==='trail'?'board-left':'board-right');
    return;
  }
  const roseGate=from==='square'&&to==='garden'||from==='garden'&&to==='square';
  const tune=!townMode&&to==='workshop'?cupState(morningStorage)?.tune:null;
  if(tune)scene.chimeAt=performance.now();
  if(!tune||!music.chime(tune,true))music.cue(roseGate?'rose-gate':'door');
  doorLight(roseGate);
}

const feedback = document.querySelector<HTMLElement>('#feedback')!;
const townConnection=document.querySelector<HTMLElement>('#town-connection');
const fieldNotes=new RecentFieldNotes();
const briarScores=new BriarScorecard();
const witnessBook=new BriarStatement();
let fieldNoteOwner:string|null=townMode?null:'local';
fieldNotes.record(fieldNoteOwner,feedback.textContent,Date.now());
const stopWalkButton = document.querySelector<HTMLButtonElement>('#stop-assisted-walk')!;
new MutationObserver(()=>{feedback.scrollTop=0;fieldNotes.record(fieldNoteOwner,feedback.textContent,Date.now());}).observe(feedback,{childList:true,characterData:true,subtree:true});
if(session.room==='lodging')feedback.textContent=resting()?'Your first morning in Ledgerwick. Get up when you’re ready.':'Read the note or meet Marlow outside.';
if(session.room==='hidden-valley')feedback.textContent='Follow the orchard path to the grafting house or the cider court.';
if(session.recoveredLodgingFootprint){
 feedback.textContent='You’re by the boarding house. The new front steps are just behind you.';
 save();
}
const wakeButton=document.querySelector<HTMLButtonElement>('#wake-resident')!;
const interactButton = document.querySelector<HTMLButtonElement>('#interact')!;
function showRestingControl(){
  const asleep=resting();
  wakeButton.hidden=!asleep;
  interactButton.hidden=asleep;
  app.querySelector('.shell')?.classList.toggle('first-morning-resting',asleep);
}
showRestingControl();
const interactLabel = document.querySelector<HTMLElement>('#interaction-label')!;
const location = document.querySelector<HTMLElement>('#location')!;
const townHeading = document.querySelector<HTMLElement>('.shell > header .brand')!;
const locationAnchor = document.createComment('playfield location');
location.before(locationAnchor);
const locationTitle = location.firstChild as Text;
const locationHint = location.querySelector('span')!;
const practiceLabel = townMode ? document.createElement('small') : null;
if (practiceLabel) {
  practiceLabel.className = 'fixture-label';
  location.append(practiceLabel);
}
const sky = document.createElement('small');
sky.id = 'town-sky';
sky.setAttribute('aria-label', 'Town time and weather');
const scene = new WorldScene(session);
const beachWave=document.querySelector<HTMLButtonElement>('#quay-wave')!;
beachWave.onclick=async()=>{
 if(!town||panel.open||beachWave.disabled||session.room!=='quay'||!onSignalBeach(session.position)||needResync)return;
 beachWave.disabled=true;
 try{
  await flushMovement(true);
  if(session.room==='quay'&&onSignalBeach(session.position)&&!needResync)await waveHere();
 }catch{feedback.textContent='Wait for a friend on Signal beach and wave again.';}
 finally{beachWave.disabled=false;}
};
scene.onShoreNote=i=>music.cue(i===0?'pond-low':i===1?'pond-mid':'pond-high');
const quaySteps=document.querySelector<HTMLButtonElement>('#quay-steps')!;
quaySteps.onclick=()=>{if(session.room==='quay')goNamedDestination('quay',STEPS.id);};
const localHollow=townMode?null:new SoloHollow(morningStorage);
function refreshJars(){scene.setPantry(pantry(morningStorage));}
function forage(patch:Patch){
 if(!localHollow||session.room!==BRIAR_HOLLOW||session.nearby()?.id!==patch.id||panel.open||session.locked)return;
 const fruit=fruitAt(patch);
 if(pantry(morningStorage)[fruit]){
  feedback.textContent='Already picked. The bees have reserved the flowers.';return;
 }
 if(!gatherFruit(morningStorage,fruit)){
  feedback.textContent='Could not confirm the fruit. Check your Journal.';return;
 }
 refreshJars();music.cue('pluck-fruit');wakeRender();
 feedback.textContent=(fruit==='berry'?'Blackberries':'Gold plums')+' picked! Open Journal to cook preserves back home.';
}
if(localHollow){
 refreshJars();
 let nextWick=0;
 scene.onWick=()=>{
  if(performance.now()<nextWick||session.room!=='workshop'||panel.open||session.locked)return;
  const seen=candleState(morningStorage);
  if(seen!=='cool'&&seen!=='lit')return;
  goNamedDestination('workshop','bench',()=>{
   if(!atWorkshopBench()||performance.now()<nextWick)return;
   nextWick=performance.now()+440;
   const changed=lightTaper(morningStorage,seen);
   refreshJars();wakeRender();
   if(!changed){feedback.textContent='Check the wick. The shelf may have changed.';return;}
   music.cue(seen==='lit'?'snuff':'strike-match');
   feedback.textContent=seen==='lit'?'Wick out. The moth clocks off.':'Wick lit. Honey moths will guide you to ripe fruit.';
  });
 };
 scene.onFruit=patch=>goNamedDestination(BRIAR_HOLLOW,patch.id,()=>forage(patch));
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(preservesKey)||e.key===wildComb){refreshJars();refreshSash();wakeRender();}});
}
function refreshTracks(){
 scene.moleAtStump=!!readParcel(morningStorage)?.has('receipt');
 scene.gardenVisitor=!townMode&&scene.moleAtStump;
 scene.setInkwoodClock(readClock(morningStorage));
 scene.guideInk=townMode?null:trailInk(morningStorage);
 scene.trackedAnimal=readSketches(morningStorage)?.active??null;
}
scene.onAnimalCall=id=>music.cue(woodlandCalls[id]);
scene.onAnimal=id=>{
 if(townMode||session.room!=='trail'||readSketches(morningStorage)?.active!==id)return false;
 const site=sightings[id].site;
 goNamedDestination('trail',site,()=>{
  // The traveler may steer away or complete a page in another tab.
  if(session.room==='trail'&&readSketches(morningStorage)?.active===id)showSketchLink(site,true);
 });
 return true;
};
function showSketchLink(place:Site|'journal',observeNow=false){
 if(townMode)return;
 sketchLink({body,storage:morningStorage,open:openPanel,sky:()=>scene.climateState(),
  pattern:id=>{
   const field=pumpworks.current();
   if(!field||field.recovering||field.fight||isLowerRoom(session.room))return;
   if(binding(morningStorage)!=='bound')return {
    tip:'Bind your sketches at the woodland press to stamp a brass vest.',
    label:'Walk to the Briar Hollow sign',go:()=>goNamedDestination('trail',INKWOOD_BRIAR_PATH.id),
   };
   const needKit=field.rod==='unissued',running=field.cleared&&field.reported;
   if(needKit||!field.cleared)return {
    tip:'Your sketch is a brass pattern. Get the pump running to stamp it on a riveted vest.',
    label:needKit?'Take the sketch to the survey locker':'Walk to the Pumpworks practice bell',
    go:()=>goNamedDestination('pumpworks',needKit?'pumpworks-locker':'pumpworks-bell'),
   };
   if(plateDie(field.stamp)===id&&field.armorFinishes?.riveted==='brass')return;
   return {
    tip:running?'Stamp your sketch on a riveted vest at the restored forge.':'Take the inspection seal to power the forge.',
    label:running?'Take the sketch to the forge':'Walk to the inspection desk',
    go:()=>goNamedDestination('pumpworks',running?FORGE_STOP.id:'pumpworks-report'),
   };
  },
  walk:(site,arrival)=>goNamedDestination('trail',site,()=>{
   const stop=session.stops.find(s=>s.id===site);
   if(stop)placeArrival(stop);
   arrival();
  }),
  at:site=>session.room==='trail'&&session.stops.some(stop=>stop.id===site&&session.canInspect(stop)),
  changed:()=>{refreshTracks();wakeRender();music.cue('gather');}},place,observeNow);
}
function refreshTea(){
 const round=readRound(morningStorage);
 session.setTeaTin(teaTin(round));scene.setTeaRound(round);
}
function adjustCuff(item:Cuff,action:'turn'|'wear'){
 if(townMode||!changeCuff(morningStorage,item,action))return false;
 refreshSash();wakeRender();music.cue('equip');
 return true;
}
function refreshSash(){
 scene.cuff=townMode?null:readCuff(morningStorage);
 scene.masterWeaver=!townMode&&weaving(morningStorage).perfect===3;
 const sash=townMode?null:readSash(morningStorage);
 scene.sash=sash?.state==='worn'?sash.quality:0;
}
function changeSash(sash:Sash){
 if(townMode||!wearSash(morningStorage,sash))return false;
 refreshSash();wakeRender();music.cue(scene.sash?'equip':'shuttle-pass');
 feedback.textContent=scene.sash?'Rootglass sash worn. Nell has hemmed the loose ends.':'Rootglass sash stored.';
 return true;
}
function moonpoolNote(){
 const mirrors=readMirrors(morningStorage);
 if(hasMica(morningStorage)&&!foundDace(morningStorage))return 'Lantern dace! Stand still on each gold spark by the south shore.';
 if(postMoth(morningStorage)==='waiting'){
  if(lit(mirrors))return 'The slot is glowing. Check the Dead letter office.';
  if(mirrors.west!=='east')return 'Follow the light to the west mirror. Aim across the water.';
  return 'Turn the east mirror toward the Dead letter office.';
 }
 if(!hasMica(morningStorage))return crossing(mirrors)?'Light on the north bank! Inspect Moon mica.':'Face the mirrors toward each other to light Moon mica.';
 if(!sealState(morningStorage))return 'The Counterclerk is in. Inspect Moon mica on the north bank.';
 if(!starEarned(morningStorage))return 'Two claws, one appeal. Try Double entry at Moon mica.';
 return 'The clerk has hired a third claw. It starts Monday.';
}
function refreshMoonpool(){
 refreshSash();
 refreshTea();
 scene.moonpool=readMirrors(morningStorage);
 scene.micaTaken=hasMica(morningStorage);
 if(foundDace(morningStorage))scene.dace.step=glints.length;
 else if(!scene.micaTaken||scene.dace.step===glints.length)scene.dace.reset();
 scene.deputyCap=capState(morningStorage)==='worn';
 scene.tidePin=sealState(morningStorage)==='worn';
 scene.starPin=scene.tidePin&&starEarned(morningStorage);
 scene.clerkStatus=!qualified(morningStorage)?'away':pearlEarned(morningStorage)?'approved':'waiting';
 localHollow?.refresh();
 scene.setMoonLamp(readLamp(morningStorage),!localHollow?.mossward?'none':lampwright(morningStorage).perfect>=3?'keeper':'briar');
 scene.travelLens=travelLens(morningStorage);
 scene.postmark=postmarked(morningStorage);
 scene.stampFollows=postMoth(morningStorage)==='following';
}
if(!townMode){
 refreshMoonpool();refreshTracks();
 window.addEventListener('storage',event=>{
  if(!event.key||event.key.startsWith('ih2:solo:loom:')||event.key===rootglassKey||event.key.startsWith('ih2:solo:unclaimed:')){refreshSash();wakeRender();}
  if(!event.key||event.key===clockKey||event.key===wildlifeKey||event.key===bindingKey||event.key.startsWith('ih2:solo:briar:')||event.key.startsWith('ih2:solo:unclaimed:')){refreshTracks();wakeRender();}
 });
 window.addEventListener('storage',event=>{if(!event.key||event.key===teaKey||(event.key.startsWith(lightKey)||event.key.startsWith('ih2:solo:briar:v1:'))){refreshMoonpool();wakeRender();}});
}
const cleft=townMode?null:new EchoCleft({
 descend:()=>{
  if(session.room!=='trail'||!session.canInspect(ECHO_CLEFT)||!readParcel(morningStorage)?.has('plate'))return;
  closePanel();session.enter(MOONPOOL);refreshMoonpool();
  music.setLocation(MOONPOOL,session.position);confirmedDoor();save();focusWorld();
  feedback.textContent=moonpoolNote();
 },
 storage:morningStorage,body,open:openPanel,walk:goNamedDestination,sound:cue=>music.cue(cue),
 earned:()=>refreshWorkshopPrint(),
 display:()=>{
  try{
   const saved=setWorkshopPrint(localStorage,'night-shift',printRights);
   refreshWorkshopPrint();
   return saved;
  }catch{return false;}
 },
});
const tea=townMode?null:teaRound({
 storage:morningStorage,body,open:openPanel,
 at:id=>session.room===(id==='cafe'?'square':'trail')&&session.stops.some(stop=>stop.id===id&&session.canInspect(stop)),
 walk:(id,arrive)=>goNamedDestination(id==='cafe'?'square':'trail',id,()=>{
  const stop=session.stops.find(s=>s.id===id);
  if(stop)placeArrival(stop);
  arrive();
 }),
 search:(message,scout)=>{
  closePanel();focusWorld();
  if(scout&&scene.scoutForTea()){
   feedback.textContent='Stamp marks the tin. '+message;music.cue('paper-wings');wakeRender();
  }else feedback.textContent=message;
 },
 changed:cue=>{refreshMoonpool();wakeRender();music.cue(cue);},
});
function offerTrailMap(back?:()=>void){
 if(!localHollow)return;
 localHollow.refresh();
 guideLink({body,storage:morningStorage,open:openPanel,walk:id=>goNamedDestination('trail',id),victory:localHollow.victory,back});
}
const parcel=townMode?null:new UnclaimedParcel({
 receipt:back=>{cleft?.receipt();offerTrailMap(back);},
 storage:morningStorage,body,open:openPanel,walk:goNamedDestination,chime:()=>music.cue('gather'),
 update:(pass,seals)=>{scene.bridgeRestored=pass;scene.setTrailStamps(seals);refreshTracks();},
});
if(!townMode&&document.querySelector('meta[name="ih2-coast"]')){
 refreshCompanion();scene.coastalFriend=currentCompanion;
}
const cameraKey='ih2:close-outdoors:v1';
try{scene.closeOutdoors=localStorage.getItem(cameraKey)==='1';}catch{/* Storage may be disabled. */}
scene.workshopPrintEnabled=!townMode;
scene.pondWatchEnabled=!townMode;
if(!townMode){
 scene.picnicLearned=knowsChorus(morningStorage);
 window.addEventListener('storage',event=>{
  if(event.key===null||event.key===chorusKey){scene.picnicLearned=knowsChorus(morningStorage);wakeRender();}
 });
}
scene.resting=resting();
const residentBadge=document.querySelector('#local-resident-badge');
let localResident:BrowserResident|null=null;
function soloOutfitLabel(){
 const dress=scene.dressFor(scene.residentId)??dressSet('plain');
 const usual=scene.headwear?headwearName[scene.headwear]:'Original look';
 if(outfitName(dress)==='Everyday')return usual;
 return outfitName(dress)+(dress.head==='plain'&&scene.headwear?' · '+usual:'');
}
function syncSoloClothes(){
 if(townMode)return;
 try{
  const {outfit}=readSoloWardrobe(localStorage);
  scene.outfits.set(scene.residentId,outfit);
 }catch{/* Keep the last readable outfit without writing to storage. */}
}
if(!townMode)window.addEventListener('storage',event=>{
 if(event.key===SOLO_WARDROBE||event.key===null)syncSoloClothes();
});
const showBrowserResident=townMode?null:mountBrowserResident({
 open:openPanel,body,
 firstMorning:{available:()=>morning.status==='ready'&&!morning.record&&!morningWriting,
  start:()=>changeMorning('start')},
 appearance:profile=>{
 localResident=profile;
 scene.residentId=profile?.look??'devon';
 scene.portrait=profile?.version===4?profile.portrait:null;
 syncSoloClothes();
 scene.headwear=profile&&profile.version!==1?profile.headwear:null;
 if(residentBadge)residentBadge.textContent=profile?.name??'NEIGHBORHOOD STUDY';
 if(scene.actor?.active)refreshMenuFrame(2);
}});

let skyOffset=0;scene.skyNow=()=>Date.now()+skyOffset;scene.skyFixture=climateFixture(new URLSearchParams(window.location.search));
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'world', backgroundColor: '#a3b090',
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
  // SVG textures keep LINEAR smoothing; skip costly multisampling of their rectangular quads.
  render: { antialias: true, antialiasGL: false, pixelArt: false }, audio: { noAudio: true },
  fps: { target: 60 }, scene: [scene]
});
// Still worlds need gentle scenery, not sixty full canvas redraws a second.
// Input and active travel/actions restore the normal loop; authority/DOM clocks
// remain independent. Defer loop replacement until the current RAF completes.
let requestedFrameLimit=0,wakeRenderUntil=performance.now()+750;
function frameLimit(limit:number){if(requestedFrameLimit===limit)return;requestedFrameLimit=limit;queueMicrotask(()=>{if(game.isBooted&&game.loop.fpsLimit!==requestedFrameLimit)game.loop.setFPSLimit(requestedFrameLimit);});}
function wakeRender(){wakeRenderUntil=performance.now()+750;frameLimit(0);}
window.addEventListener('pointerdown',wakeRender,{capture:true,passive:true});
window.addEventListener('keydown',wakeRender,{capture:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeRender();});
let presentedRoom:Room|null=null;
let renderedFrames=0;game.events.on(Phaser.Core.Events.POST_RENDER,()=>{
 presentedRoom=scene.roomReady?session.room:null;
 renderedFrames++;if(menuRenderPaused&&menuFrameBudget>0&&--menuFrameBudget===0)pauseMenuRender();});
scene.onWalkFailure=()=>{namedWalk=null;placeWalk=null;feedback.textContent='That spot cannot be reached. Try a clear patch of ground or tap a named prop.';};
const worldContainer=document.querySelector<HTMLElement>('#world')!;
const updateTextMode=()=>app.querySelector('.shell')?.classList.toggle('large-text',parseFloat(getComputedStyle(document.documentElement).fontSize)>20);
updateTextMode();
let worldResizePending=false;
game.events.on(Phaser.Core.Events.STEP,()=>{
 if(!worldResizePending)return;
 worldResizePending=false;
 // Apply text-mode changes outside ResizeObserver because they can resize the world.
 updateTextMode();
 // Measure after Phaser's own scale check. Apply any remaining change in the
 // game step so the cleared canvas is redrawn in that same frame.
 const {width,height}=worldContainer.getBoundingClientRect();
 if(width>0&&height>0&&(Math.abs(game.scale.width-width)>.5||Math.abs(game.scale.height-height)>.5)){
  game.scale.setParentSize(width,height);
 }
});
const worldResize=new ResizeObserver(entries=>{
 const {width,height}=entries[0].contentRect;
 if(!game.isBooted||width<=0||height<=0)return;
 worldResizePending=true;
 if(document.hidden)return;
 if(menuRenderPaused)refreshMenuFrame(2);
 else wakeRender();
});
worldResize.observe(worldContainer);
if(townMode){
 // Cache the HUD rectangles only on changes. Nearby labels move with the
 // camera, but they should never drift beneath the clock or sound button.
 const cards=[document.getElementById('location')!,document.getElementById('place-sound')!];
 const hudResize=new ResizeObserver(()=>{
  const world=worldContainer.getBoundingClientRect();
  if(!world.width||!world.height)return;
  scene.townHud=cards.map(card=>card.getBoundingClientRect()).filter(rect=>rect.width&&rect.height)
   .map(rect=>({left:(rect.left-world.left)/world.width,right:(rect.right-world.left)/world.width,
    top:(rect.top-world.top)/world.height,bottom:(rect.bottom-world.top)/world.height}));
 });
 for(const element of [worldContainer,...cards])hudResize.observe(element);
}
let glasshouseUI:GlasshouseBoard|undefined;
let cafeUI:CafeUI|undefined;let snackShelfUI:SnackShelfUI|undefined;let gardenUI:GardenUI|undefined;let carpentryUI:CarpentryUI|undefined;let commissionUI:CommissionUI|undefined;
let namedWalk:{room:Room;stopId:string|null;startedRoom:string;legName?:string;pearl?:boolean;owner:string;arrive?:()=>void}|null=null;
let placeWalk:{room:Room;stopId:string;owner:string;retryUntil?:number;retried?:boolean;interrupted?:boolean}|null=null;
let ready = false;
let riverSurvey:RiverSurvey|null=null;
let workshopPrint:WorkshopPrint|null=null;
function readLocalPondWatch(){
 if(townMode)return null;
 try{return readPondWatch(localStorage.getItem(POND_WATCH_KEY));}
 catch{return null;}
}
const readMossbankSurvey=()=>townMode?null:readMossbank(morningStorage)?.state??null;
let mossbankSurvey=readMossbankSurvey();
session.setHiddenValleyRoad(mossbankSurvey?.finished===true);
scene.mossbankSurvey=()=>mossbankSurvey;
const printRights={postmark:!townMode&&postmarked(morningStorage),bailiff:!!localHollow?.printed,nightShift:!townMode&&!!readParcel(morningStorage)?.has('print'),marigold:false,woodland:false,pond:completePondWatch(readLocalPondWatch()),alder:mossbankSurvey?.finished===true,pumpworks:!!(fieldSave?.ok&&fieldSave.state.reported),drySocks:!!(fieldSave?.ok&&fieldSave.state.drySocks?.length),valley:!townMode&&earnedValleyPrint(morningStorage)};
function refreshValleyPrint(){
 printRights.valley=earnedValleyPrint(morningStorage);
 refreshWorkshopPrint();
}
function canPullValleyPrint(stop:Stop|undefined){
 return !townMode&&session.room==='hidden-valley'&&stop?.id===VALLEY_PRINT_STOP_ID&&mossbankSurvey?.finished===true&&!printRights.valley;
}
let graftWake=0;
let refreshValleyPanel:(()=>void)|undefined;
let refreshValleyJournal:(()=>void)|undefined;
let refreshCiderJournal:(()=>void)|undefined;
let refreshFirstPressing:(()=>void)|undefined;
let refreshValleyCourt:(()=>void)|undefined;
let refreshCiderBatch:(()=>void)|undefined;
let canopyWake:number|undefined;
let marketFairWake:number|undefined;
let cafeFrontWake:number|undefined;
function paintCafeFront(){
 window.clearTimeout(cafeFrontWake);
 let phase=town?.snapshot?.cafe?.phase??'collecting';
 if(!townMode){
  const now=Date.now(),project=browserCafePublic(workshop.state,now);
  phase=project.phase;
  if(phase==='opening'&&project.readyAt!==null){
   cafeFrontWake=window.setTimeout(paintCafeFront,Math.max(50,project.readyAt-now+5));
  }
 }
 const nearby=session.room==='square'&&Math.hypot(session.position.x-30,session.position.y-22)<12;
 if(scene.setCafeFront(phase,nearby)&&ready&&session.room==='square')wakeRender();
}
const localGraft=()=>{const saved=readValleyGraft(morningStorage);return saved.ok?saved.order:null;};
function paintGraft(){
 window.clearTimeout(graftWake);
 refreshValleyJournal?.();
 refreshFirstPressing?.();
 const order=townMode?town?.snapshot?.valleyGraft??null:localGraft();
 const now=Math.floor(townMode?town?.serverNow()??Date.now():Date.now());
 const readyForPress=!!townMode&&!!order&&graftReady(order,now)&&!ownsFirstPressing(town?.snapshot?.quest.awarded);
 if(valleyJournalReady!==readyForPress){
  valleyJournalReady=readyForPress;
  paintJournalReady();
 }
 const art=order?(graftReady(order,now)?order.variety:'sapling'):null;
 if(scene.setValleyGraft(art)&&ready&&session.room==='hidden-valley')refreshMenuFrame(2);
 if(order&&art==='sapling'){
  graftWake=window.setTimeout(paintGraft,Math.min(2_147_483_647,Math.max(50,order.readyAt-now+5)));
 }
}
if(!townMode)paintGraft();
function paintMarketFair(){
 window.clearTimeout(marketFairWake);
 const fair=town?.snapshot?.marketFair;
 const now=town?.serverNow()??Date.now();
 const open=marketFairOpen(fair,now);
 const reveal=open&&fair?.readyAt!=null&&now-fair.readyAt<2000;
 if(scene.setMarketBunting(open,reveal)&&ready&&session.room==='square')wakeRender();
 if(fair?.readyAt!=null&&!open){
  marketFairWake=window.setTimeout(paintMarketFair,Math.max(50,fair.readyAt-now+5));
 }
}
function ciderJournalState(){
 if(!town||needResync||session.room!=='hidden-valley')return null;
 return ciderJournalStatus(town.snapshot?.ciderBatch,town.snapshot?.orchard,town.serverNow());
}
function paintValleyCanopy(){
 if(canopyWake!==undefined)window.clearTimeout(canopyWake);
 const court=session.room==='hidden-valley'?town?.snapshot?.valleyCourt:undefined;
 const now=town?.serverNow()??Date.now();
 const installed=!!court&&valleyCourtPhase(court,now)==='open';
 const timely=installed&&court?.readyAt!=null&&now-court.readyAt<2000;
 const batch=installed?town?.snapshot?.ciderBatch??null:null;
 const phase=ciderPhase(batch,now);
 const tray=batch&&phase!=='available'?{batchId:batch.id,pressing:phase==='pressing',
  servings:phase==='serving'?batch.remaining:0}:null;
 const visibleFinish=!!batch&&phase==='serving'&&!needResync&&!panel.open&&now-batch.startedAt-CIDER_PRESS_MS<2500;
 const trayChanged=scene.setCiderTray(tray,visibleFinish);
 const canopyChanged=scene.setValleyCanopy(installed,timely);
 if((canopyChanged||trayChanged)&&ready&&session.room==='hidden-valley')wakeRender();
 refreshValleyCourt?.();
 refreshCiderBatch?.();
 refreshCiderJournal?.();
 if(session.room==='hidden-valley')paintJournalReady();
 const deadlines=[court?.readyAt,batch&&batch.startedAt+CIDER_PRESS_MS,batch&&batch.startedAt+CIDER_WINDOW_MS];
 const next=Math.min(...deadlines.filter((at):at is number=>typeof at==='number'&&at>now));
 if(Number.isFinite(next))canopyWake=window.setTimeout(paintValleyCanopy,Math.max(50,next-now+5));
}
function refreshMossbankPrint(){
 mossbankSurvey=readMossbankSurvey();
 session.setHiddenValleyRoad(mossbankSurvey?.finished===true);
 printRights.alder=mossbankSurvey?.finished===true;
 scene.paintMossbankSurvey();
 refreshWorkshopPrint();
}
function refreshPondPrint(){
 printRights.pond=completePondWatch(readLocalPondWatch());
 refreshWorkshopPrint();
}
function refreshWorkshopPrint(){
 printRights.postmark=!townMode&&postmarked(morningStorage);
 if(localHollow){localHollow.refresh();printRights.bailiff=localHollow.printed;}
 if(!townMode)printRights.nightShift=!!readParcel(morningStorage)?.has('print');
 try{workshopPrint=selectedWorkshopPrint(localStorage.getItem(WORKSHOP_PRINT_KEY),riverSurvey,printRights);}
 catch{workshopPrint=null;}
 session.setWorkshopPrint(workshopPrint!==null);
 if(scene.setWorkshopPrint(workshopPrint)&&ready){refreshMenuFrame(2);wakeRender();}
}
function refreshRiverCast(){
 try{riverSurvey=readRiverSurvey(localStorage.getItem(RIVER_SURVEY_KEY));}
 catch{riverSurvey=null;}
 scene.riverCast=riverSurvey?.cast??null;
 refreshWorkshopPrint();
 if(ready)wakeRender();
}
if(!townMode){
 refreshRiverCast();
 window.addEventListener('storage',event=>{if(event.key===VALLEY_GRAFT_KEY||event.key===null)paintGraft();if(event.key===VALLEY_PRINT_KEY||event.key===null)refreshValleyPrint();if(event.key===POND_WATCH_KEY||event.key===null)refreshPondPrint();if(event.key===MOSSBANK_KEY||event.key===null)refreshMossbankPrint();if(event.key===RIVER_SURVEY_KEY||event.key===null)refreshRiverCast();else if(event.key===WORKSHOP_PRINT_KEY)refreshWorkshopPrint();});
 window.addEventListener('pageshow',event=>{if(event.persisted){refreshPondPrint();refreshMossbankPrint();refreshValleyPrint();paintGraft();refreshRiverCast();}});
}
let lastContext = '';
let lastDistrictHint='';
let harvestHint:{prior:string;shown:string}|undefined;
let portalIntent=0;
let menuRenderPaused=false,menuFrameBudget=0;
function pauseMenuRender(){if(!ready||!panel.open)return;menuRenderPaused=true;scene.resetPresentationFrame(false);game.pause();}
function resumeMenuRender(){wakeRender();if(!menuRenderPaused)return;menuRenderPaused=false;menuFrameBudget=0;scene.resetPresentationFrame();game.resume();}
scene.onHomeArtReady=()=>{
  if(!ready||document.hidden)return;
  refreshMenuFrame(2);
  wakeRender();
};
function refreshMenuFrame(frames=1){
  if(!menuRenderPaused||!panel.open||document.hidden)return;
  // Resize can recreate WebGL targets; allow its resize/update cycle plus complete
  // subsequent renders. Ordinary menu clock updates need only one frame.
  menuFrameBudget=Math.max(menuFrameBudget,frames);scene.resetPresentationFrame(false);game.resume();
}
// DOM clocks and authoritative requests keep running. Only the noninteractive
// backdrop redraws once a second while a modal covers the locked world.
window.setInterval(()=>refreshMenuFrame(),1000);
function save() {
  if(townMode)return;
  // A reload should never put a resident inside an active charge.
  const saved=session.room===MOONPOOL?{version:1 as const,room:'trail' as const,position:{...ECHO_CLEFT.point}}:session.room===BRIAR_HOLLOW?{version:1 as const,room:'trail' as const,position:{...HOLLOW_EXIT.arrival}}:session.save();
  if(morning.record){
    if(morning.status!=='ready'||morning.record.phase!=='finished')return;
    const result=saveFirstMorning(morningStorage,morning.raw,{kind:'position',saved});
    if(result.status==='saved')morning={status:'ready',raw:result.raw,record:result.record};
    else feedback.textContent='Your position could not be saved in this browser.';
    return;
  }
  try{localStorage.setItem(saveKey,JSON.stringify(saved));}
  catch{feedback.textContent='Position could not be saved in this browser. The pilot remains playable.';}
}
async function changeMorning(kind:'start'|'wake'|'leave'){
  if(townMode||morningWriting||morning.status!=='ready')return;
  const expected=morning.raw;
  const showError=(message:string)=>{
    feedback.textContent=message;
    if(kind==='start'&&panel.open){
      const status=body.querySelector<HTMLElement>('[data-morning-feedback]');
      if(status)status.textContent=message;
    }
  };
  morningWriting=true;
  wakeButton.disabled=true;
  session.lock(true);
  try{
    const write=()=>saveFirstMorning(morningStorage,expected,{kind});
    const result=navigator.locks?await navigator.locks.request(FIRST_MORNING_KEY,write):write();
    if(result.status!=='saved'){
      showError(result.status==='changed'?'This room changed in another tab. Reload to continue there.':'The room could not be saved. Try again.');
      return;
    }
    morning={status:'ready',raw:result.raw,record:result.record};
    if(kind!=='wake')session.enter(result.record.saved.room,result.record.saved.position);
    scene.resting=resting();
    showRestingControl();
    if(kind==='start'){
      namedWalk=null;
      placeWalk=null;
      if(panel.open)closePanel();
      feedback.textContent='Your first morning in Ledgerwick. Get up when you’re ready.';
    }else if(kind==='wake'){
      feedback.textContent='Read the note or meet Marlow outside.';
    }else{
      music.setLocation(session.room,session.position);
      confirmedDoor();
      feedback.textContent='Follow the path east to Marlow.';
    }
    if(resting()){wakeButton.disabled=false;wakeButton.focus();}else focusWorld();
  }catch{showError('The room could not be saved. Try again.');}
  finally{morningWriting=false;wakeButton.disabled=false;unlockWorld();}
}
function focusWorld() { document.querySelector('canvas')?.focus(); }
function sharedBedResting(){return session.room==='lodging'&&town?.fieldView?.state.recovering===true;}
function unlockWorld(){if(!resting()&&!sharedBedResting()&&!morningWriting&&session.locked&&!panel.open&&!transitionBusy&&!gardenUI?.isSaving&&!carpentryUI?.isSaving&&!commissionUI?.isSaving&&(!townMode||!!town?.snapshot&&!needResync&&!town.retryAvailable))session.lock(false);}
let pendingExplicitPanelCloses=0;
let cleanupRiverSurvey:(()=>void)|undefined;
let cleanupInkmint:(()=>void)|undefined;
let cleanupWindowsill:(()=>void)|undefined;
function closeGlasshouseDetail(){
 cleanupInkmint?.();cleanupInkmint=undefined;
 cleanupWindowsill?.();cleanupWindowsill=undefined;
}
function closeRiverSurvey(){cleanupRiverSurvey?.();cleanupRiverSurvey=undefined;}
function restorePanelFocus() {
  if (title.textContent === 'Nearby chat'&&nearbyChatToggle&&!nearbyChatToggle.hidden)nearbyChatToggle.focus();
  else if (title.textContent === 'Sound settings') document.querySelector<HTMLButtonElement>('#place-sound')?.focus();
  else focusWorld();
}
let refreshPlaces:ReturnType<typeof renderPlaces>|undefined;
let supplyFavorPanel:ReturnType<typeof showSupplyFavors>;
function closeSupplyFavorPanel(){supplyFavorPanel?.close();supplyFavorPanel=undefined;}
let refreshTraining:ReturnType<typeof mountFieldTraining>|undefined;
const waveAnnouncement=document.querySelector<HTMLElement>('.town-wave-announcement')!;
const heardWaves=new Map<string,number>();
const waveBack=document.querySelector<HTMLButtonElement>('#wave-back');
let replyToWave:{room:string;peer:string;until:number}|undefined;
let replyTimer:number|undefined;
function clearWaveReply(){
 replyToWave=undefined;
 window.clearTimeout(replyTimer);
 if(!waveBack)return;
 if(document.activeElement===waveBack&&!panel.open)focusWorld();
 waveBack.hidden=true;
}
function checkWaveReply(){
 const reply=replyToWave;
 if(!reply)return;
 if(reply.room!==session.room||needResync||nearbyChat?.isMuted(reply.peer)||
  !scene.residents.some(p=>p.id===reply.peer&&p.room===reply.room)||
  (performance.now()>=reply.until&&document.activeElement!==waveBack))clearWaveReply();
}
function offerWaveReply(peer:string){
 if(!waveBack||!town?.snapshot||needResync||transitionBusy||document.hidden||
    scene.localWaveUntil+WAVE_COOLDOWN_MS-WAVE_VISIBLE_MS>town.serverNow())return;
 replyToWave={room:session.room,peer,until:performance.now()+15000};
 waveBack.hidden=false;
 window.clearTimeout(replyTimer);
 replyTimer=window.setTimeout(checkWaveReply,15050);
}
if(waveBack){
 waveBack.onblur=checkWaveReply;
 waveBack.onclick=async()=>{
  checkWaveReply();
  if(!replyToWave||waveBack.disabled||panel.open||transitionBusy||session.locked||
     confirmedContext!==contextKey(session.room,homePlotId))return;
  const current=replyToWave;
  waveBack.disabled=true;
  try{await waveHere();}
  catch(error){
   if(current===replyToWave)feedback.textContent=error instanceof Error?error.message:'Your wave could not be confirmed.';
  }finally{waveBack.disabled=false;}
 };
}

function closePanel() { closeSupplyFavorPanel();refreshCiderJournal=undefined;refreshPlaces=undefined; refreshTraining=undefined; closeRiverSurvey(); closeGlasshouseDetail(); orchardUI?.closed();outingUI?.closed();cafeUI?.close();snackShelfUI?.close(); gardenUI?.closed();carpentryUI?.closed();commissionUI?.closed();workshop.closed(); if(panel.open)pendingExplicitPanelCloses++;panel.close();resumeMenuRender();unlockWorld(); restorePanelFocus(); }
panel.addEventListener('submit', event => { event.preventDefault(); closePanel(); });
panel.addEventListener('close', () => {const explicit=pendingExplicitPanelCloses>0;if(explicit)pendingExplicitPanelCloses--;if(panel.open)return;closeSupplyFavorPanel();refreshCiderJournal=undefined; refreshPlaces=undefined; refreshTraining=undefined; closeRiverSurvey(); closeGlasshouseDetail(); orchardUI?.closed();outingUI?.closed();cafeUI?.close();snackShelfUI?.close();gardenUI?.closed();carpentryUI?.closed();commissionUI?.closed();workshop.closed();resumeMenuRender();unlockWorld(); if(!explicit)restorePanelFocus(); });
panel.addEventListener('cancel', event => {event.preventDefault();closePanel();});
function openPanel(heading: string) { closeSupplyFavorPanel();refreshCiderJournal=undefined;refreshPlaces=undefined; refreshTraining=undefined; closeRiverSurvey(); closeGlasshouseDetail(); orchardUI?.closed();outingUI?.closed();cafeUI?.close();snackShelfUI?.close(); namedWalk=null;placeWalk=null;gardenUI?.closed();carpentryUI?.closed();commissionUI?.closed();workshop.closed();body.classList.remove('outing-panel','garden-panel','carpentry-panel','commission-panel','home-arrangement-panel');body.removeAttribute('aria-busy');pendingHomePlotId=undefined;pendingDistrictId=undefined;portalIntent++; session.lock(true); title.textContent = heading; body.replaceChildren(); panel.showModal();panel.scrollTop=0;pauseMenuRender(); }
function paragraph(text: string) { const p = document.createElement('p'); p.textContent = text; return p; }
let townUI:TownUI|undefined;
let pendingHomePlotId:string|undefined,pendingDistrictId:string|undefined;
let homePlotId:string|undefined,districtId:string|undefined,transitionBusy=false;
const contextKey=(room:string,plotId?:string,block=districtId)=>room+':'+(room.startsWith('home')?plotId??'':room==='neighborhood'?block??'':'');
function rememberVisit(){if(!town?.snapshot)return;try{localStorage.setItem('ih2:visit:'+town.snapshot.playerId,JSON.stringify(visitBaseline(town.snapshot)));}catch{/* Optional view hint only; progress is saved by the server. */}}
function previousVisit(id:string):VisitBaseline|null{try{return parseVisit(JSON.parse(localStorage.getItem('ih2:visit:'+id)??'null'),id);}catch{return null;}}
let residentId='',serverInstance='',needResync=true,lastSent='',lastMove=0,moveBackoff=0;
let movement:Promise<void>|null=null;
let walkedDistance=0,confirmedDistance=0,movementEpoch=0,confirmedContext=contextKey(session.room);
// Predict a short visible walk, then wait for confirmation without cancelling the route.
// Keep the existing server's two-tile burst limit and movement rate checks authoritative.
scene.movementBudget=()=>!townMode?Infinity:!town?.snapshot||town.retryAvailable||contextKey(session.room,homePlotId)!==confirmedContext?0:Math.max(0,1.5-(walkedDistance-confirmedDistance));
scene.showGuidedTrail=()=>(companyMode&&(!!namedWalk||placeWalk?.stopId==='commons-meadow'))||
 (isLowerRoom(session.room)&&!!placeWalk&&!scene.depthsView?.()?.enemy);
scene.onSteer=()=>{
 if(feedback.querySelector('[data-woodland-return]'))feedback.textContent='Woodland desk · west road, north of the bend.';
 if(feedback.querySelector('[data-resume-place]'))feedback.textContent='Walking freely.';
 const interrupted=namedWalk;
 namedWalk=null;placeWalk=null;pendingHomePlotId=undefined;pendingDistrictId=undefined;
 if(!companyMode||!interrupted?.legName||feedback.textContent!=='Walking to '+interrupted.legName+'.')return;
 const room=session.room;
 const destination=interrupted.legName;
 const resume=document.createElement('button');
 resume.type='button';resume.className='resume-thread';
 resume.textContent='Resume · '+destination;
 resume.onclick=()=>{
  if(!resume.isConnected||panel.open||needResync||session.locked)return;
  if(town?.snapshot?.playerId!==interrupted.owner||session.room!==room){
   feedback.textContent='Choose a fresh route in Atlas.';return;
  }
  goNamedDestination(interrupted.room,interrupted.stopId,interrupted.arrive);
 };
 feedback.replaceChildren(resume);
};
scene.onMovement=distance=>{if(townMode)walkedDistance+=distance;};
function adoptTownPosition(snapshot:TownSnapshot, throughDoor=false){
 // Continue one plain square walk after a short authoritative correction.
 // Never repeat an interaction, portal, scripted path or economic command.
 const interrupted=placeWalk;
 const offer=interrupted?.interrupted&&interrupted.owner===snapshot.playerId&&
  interrupted.room===snapshot.position.room&&serverInstance===snapshot.serverInstance&&
  contextKey(snapshot.position.room,snapshot.position.homePlotId,snapshot.position.districtId)===confirmedContext;
 const resume=!offer&&interrupted?.retryUntil&&performance.now()<=interrupted.retryUntil&&
  interrupted.room==='square'&&snapshot.position.room==='square'&&session.room==='square'&&
  interrupted.owner===snapshot.playerId&&serverInstance===snapshot.serverInstance&&
  !document.hidden&&!panel.open&&!transitionBusy&&!throughDoor;
 const choosingResident=residentId!==snapshot.playerId;
 const fromRoom=confirmedContext.split(':')[0];
 const entered=throughDoor&&contextKey(snapshot.position.room,snapshot.position.homePlotId,snapshot.position.districtId)!==confirmedContext;
 if (residentId !== snapshot.playerId) music.pause();
 music.setLocation(snapshot.position.room,snapshot.position.position);
 scene.resting=resting()||snapshot.position.room==='lodging'&&town?.fieldView?.state.recovering===true;
 namedWalk=null;placeWalk=null;
 portalIntent++;scene.residents=[];scene.localWaveUntil=0;heardWaves.clear();clearWaveReply();refreshPlaces?.(scene.residents);homePlotId=snapshot.position.homePlotId;districtId=snapshot.position.districtId;scene.districtId=districtId;session.geometry=housingWorld(snapshot.plots,snapshot.position.districtId??'1');session.enter(snapshot.position.room,snapshot.position.position);walkedDistance=0;confirmedDistance=0;confirmedContext=contextKey(snapshot.position.room,homePlotId);movementEpoch++;residentId=snapshot.playerId;lastContext='';serverInstance=snapshot.serverInstance??serverInstance;needResync=false;lastSent=JSON.stringify(snapshot.position);scene.homePlotId=homePlotId;scene.districtId=districtId;session.geometry=housingWorld(snapshot.plots,snapshot.position.districtId??districtId??'1');scene.neighborhoodPlots=snapshot.plots;scene.constructionSites=snapshot.housingSites??[];const visited=snapshot.plots.find(plot=>plot.id===homePlotId);scene.homeOwnerName=visited?.ownerName??'Resident';scene.homeLevel=Number(visited?.level??1);scene.homePennantOwned=!!visited?.pennantOwned;syncHomeStops(visited,snapshot);unlockWorld();
 if(resume&&interrupted&&!session.locked){
  const stop=session.stops.find(s=>s.id===interrupted.stopId);
  if(stop&&session.walk(stop.point)){
   placeWalk={room:'square',stopId:stop.id,owner:snapshot.playerId,retried:true};
   moveBackoff=0;
   feedback.textContent='Walking to '+stop.name+'.';
  }else feedback.textContent='The route changed. Choose a clear nearby stop.';
 }
 if(offer&&interrupted&&!session.locked){
  const stop=session.stops.find(s=>s.id===interrupted.stopId);
  if(stop)offerInterruptedWalk(stop);
 }
 if(choosingResident)feedback.textContent=openingFieldNote(snapshot.workshop,snapshot.serverTime);
 if(entered)confirmedDoor(fromRoom,snapshot.position.room);
}
let fieldRecoveryHandled='';
let depthsRecoveryHandled='';
let depthsDrawHandled='';
const lowerClaimByStop=new Map<string,LowerClaim>(Object.entries(LOWER_LOOT).map(([key,loot])=>[loot.stop,key as LowerClaim] as const));
function salvageWaitLabel(wait:number){
 const isHour=wait>=60*60_000;
 const count=Math.ceil(wait/(isHour?60*60_000:60_000));
 const unit=isHour?'hour':'minute';
 return {short:count+(isHour?'h':'m'),spoken:count+' '+unit+(count===1?'':'s')};
}
function salvageTrayText(){
 const view=town?.depthsView;
 if(view?.room!=='pumpworks-sluice')return 'Checking the salvage tray…';
 if(!view.progress.collectorClaim)return 'Collect the Collector’s trophy to unlock practice salvage.';
 if(view.collectorChallenge?.salvagePending)return '1 Scrap is waiting. Confirm pickup before leaving the floor.';
 if(view.progress.rematchSalvage?.ready)return '1 Scrap is ready in the salvage tray.';
 const wait=collectorSalvageRemaining(view.progress,view.serverAt);
 if(wait===0)return 'Win a Collector rematch to leave 1 Scrap in the tray.';
 return 'Next salvage in about '+salvageWaitLabel(wait).spoken+'. You can still ring the bell for practice.';
}
function currentLowerRecovery(){
 const snapshot=town?.snapshot;
 if(!snapshot||!town)return;
 const view=town.depthsView;
 const active=view?.room===session.room&&view.playerId===snapshot.playerId?view:null;
 return lowerRecoverySite(active?active.progress.recovery:snapshot.lowerRecovery,active?.serverAt??town.serverNow());
}
function collectorDialAction(view=town?.depthsView){
 if(view?.collectorDialPending)return 'Confirm dial record';
 if(view?.collectorDial?.status==='recovery-ready')return 'Recover Blue Enamel Dial';
}
function openSalvageChoices(dialAction:string){
 openPanel('Salvage tray');
 for(const [name,collect] of [['Collect 1 Scrap',depths.collectSalvage],[dialAction,depths.collectDial]] as const){
  const option=document.createElement('button');
  option.type='button';option.className='destination';option.textContent=name;
  option.onclick=()=>{closePanel();void collect();};
  body.append(option);
 }
}
const depthsAtControl=()=>isLowerRoom(session.room)&&!panel.open&&!session.locked&&scene.roomReady&&!document.hidden;
const orchardFirst=orchardFirstPreference(()=>town?.snapshot?.playerId,morningStorage);
const depths=setupDepths({
 root:document.querySelector<HTMLElement>('#depths-controls')!,
 view:()=>town?.depthsView?.room===session.room?town.depthsView:null,
 canAct:()=>depthsAtControl(),
 orchardFirst:orchardFirst.read,
 send:async input=>{
  if(!town)throw Error('Choose a resident first.');
  await flushMovement(true);
  const reply=await town.sendDepths(input);
  if(reply.ok&&!reply.replayed){
   if(input.kind==='ring-collector-bell')music.cue('bell');
   else if(input.kind==='recover-oatcake'||input.kind==='recover-field-dressing')music.cue('gather');
   else if(reply.stockChanged){
    music.cue('craft');
    if(reply.view.room===session.room&&reply.view.playerId===town.snapshot?.playerId&&!document.hidden&&scene.revealDepthsChest(input.kind))wakeRender();
   }
  }
  return reply;
 },
 message:message=>feedback.textContent=message,
});
const lowerWarning=lowerWarningSound();
let briarPrintBusy=false,briarRestartBusy=false,lastBriarNotice='';
const town=townMode?new TownClient({
 onGuestbookScope:()=>{townUI?.revokeGuestbook();scene.setPaperDuck();},
 onBriar:view=>{
  if(!view)lastBriarNotice='';
  else{
   const owner=town?.snapshot?.playerId;
   const scored=briarScores.observe(owner,view);
   if(owner&&scored)witnessBook.record(owner,scored);
  }
  if(session.room===BRIAR_HOLLOW){
   const foe=view?.field.foe;
   const message=foe?.phase==='cleared'&&!foe.variant&&!view?.field.rematch&&town&&ownsBriarPrint(town.snapshot?.quest.awarded)
    ?'Officially Outdoors is saved in your Journal.':view?.field.message;
   const notice=view&&message?view.encounter+':'+message:'';
   if(!briarPrintBusy&&message&&notice!==lastBriarNotice){
    lastBriarNotice=notice;
    if(feedback.textContent!==message)feedback.textContent=message;
   }
   wakeRender();
  }
 },
 onField:(view,previous)=>{
  pumpworks?.syncRemote();
  workshop?.refreshPaperDoll();
  refreshTraining?.();
  if(view.playerId!==town?.snapshot?.playerId)return;
  if(!previous||previous.playerId!==view.playerId||previous.state.revision!==view.state.revision)refreshSewingJournal(body,town);
  if(previous?.playerId===view.playerId&&previous.serverInstance===view.serverInstance&&
     view.state.revision>previous.state.revision){
   const promotions=weaponRankNotes(previous.state.weaponPractice,view.state.weaponPractice);
   if(promotions.length&&(session.room==='pumpworks'||isLowerRoom(session.room)))music.cue('field-rank');
   for(const note of promotions)
    fieldNotes.record(view.playerId,note,view.serverAt);
  }
  if(session.room==='pumpworks'&&view.state.fight&&panel.open){
   closePanel();
   feedback.textContent='The hopper is active. Step back across the footbridge to use menus.';
  }
  if(!view.returnTo){
   if(session.room==='lodging'){
    scene.resting=false;
    unlockWorld();
    refreshMenuFrame(2);
   }
   return;
  }
  const key=view.playerId+':'+view.serverInstance+':'+view.state.revision;
  if(key===fieldRecoveryHandled)return;
  fieldRecoveryHandled=key;
  if(panel.open)closePanel();
  adoptTownPosition(town.snapshot);
  if(view.returnTo.room==='lodging'){
   scene.resting=true;
   session.lock(true);
  }
  openRecovery=true;
 },
 onDepths:view=>{
  const warning=lowerWarning(view,town?.serverNow()??view.serverAt);
  if(warning&&view.room===session.room&&depthsAtControl()&&!needResync)music.cue(warning);
  workshop?.refreshPaperDoll();
  refreshTraining?.();
  if(!isLowerRoom(session.room))return;
  if(view.room===session.room&&panel.open)refreshPlaces?.(scene.residents,view.progress);
  if(view.room===session.room&&view.drawResult){
   const key=view.playerId+':'+view.serverInstance+':'+view.drawResult.id;
   if(key!==depthsDrawHandled){
    depthsDrawHandled=key;
    feedback.textContent=view.drawResult.message;
   }
  }
  if(view.room===session.room&&view.enemy&&panel.open){
   closePanel();feedback.textContent='Step away from the fight to use menus.';
  }
  if(view.returnTo&&view.room&&view.playerId===town?.snapshot?.playerId){
   const key=view.playerId+':'+view.serverInstance+':'+view.progress.revision;
   if(depthsRecoveryHandled===key)return;
   depthsRecoveryHandled=key;
   if(panel.open)closePanel();
   adoptTownPosition({...town.snapshot,position:{room:view.room,position:view.returnTo}});
   feedback.textContent='First aid brought you back to the lamplit landing.';
  }
 },
 onConfirmedCommand:(command,reward)=>{
  const cue=reward.teapot?'craft':command.kind==='gather'&&!reward.collection?undefined:rewardCue(command);
  if(cue)music.cue(cue);
 },
 onSnapshot:(snapshot,previous)=>{
  makerJournalReady=!ownsMakersRibbon(snapshot.quest.awarded)&&
   marketProofs(snapshot.workshop).filter(proof=>proof.done).length>=MARKET_PROOFS_REQUIRED;
 const survey=snapshot.riverSurvey;
 scene.riverCast=survey&&survey!=='unavailable'?survey.cast:null;
 const pin=waterlinePin(survey).worn;
 if(scene.waterlinePin!==pin){scene.waterlinePin=pin;refreshMenuFrame(2);}
 body.querySelector('[data-waterline-pin]')?.dispatchEvent(new Event('confirmed-waterline-pin'));
 scene.setTideMarks(tideMarks(snapshot.quest.awarded),glassProgress(snapshot.quest.awarded));
 mossbankSurvey=mossbankFromAwards(snapshot.quest.awarded);
 session.setHiddenValleyRoad(mossbankSurvey?.finished===true);
 scene.paintMossbankSurvey();
 const readyAt=snapshot.valleyGraft?.readyAt;
 if(previous?.valleyGraft?.startedAt!==snapshot.valleyGraft?.startedAt||previous?.playerId!==snapshot.playerId||
  readyAt!==undefined&&(previous?.serverTime??0)<readyAt&&snapshot.serverTime>=readyAt){
  paintGraft();
  refreshValleyPanel?.();
 }
 if(ownsFirstPressing(previous?.quest.awarded)!==ownsFirstPressing(snapshot.quest.awarded)){
  refreshFirstPressing?.();
  paintGraft();
 }
 const headwear=snapshot.headwear,worn=headwear?.worn;
 scene.headwear=headwear&&isHeadwear(worn)&&ownsHeadwear(headwear,worn)?worn:null;
 fieldNoteOwner=snapshot.playerId;fieldNotes.read(fieldNoteOwner);briarScores.select(snapshot.playerId);witnessBook.select(snapshot.playerId);
  scene.setTrailStamps(snapshot.trail?.stamps??[]);
  if(scene.setGlasshousePhase(snapshot.glasshouse?.project.phase??'overgrown'))refreshMenuFrame(2);
  if(!needResync&&!panel.open&&freshGlasshouseOpening(previous,snapshot)&&scene.playGlasshouseOpening())
   feedback.textContent='The Glasshouse is open. The vines have filed a complaint.';
  glasshouseUI?.refresh();
  if(town){refreshSewingJournal(body,town);refreshSewnClothing(body,town);}
  refreshTraining?.();
  const boots=snapshot.mosswalkBoots?.worn===true;
  if(scene.mosswalkBoots!==boots){scene.mosswalkBoots=boots;refreshMenuFrame(2);}
  body.querySelector('[data-mosswalk-gear]')?.dispatchEvent(new Event('confirmed-boots'));
  const cloth=snapshot.tailoring?.worn??'none',tie=cloth==='none'?'knot':snapshot.tailoring?.tie??'knot';
  const goldEdge=cloth!=='none'&&snapshot.tailoring?.goldEdge===true;
  const coat=wornWorkshopOuterwear(snapshot.tailoring);
  if(scene.workshopCoat!==coat){scene.workshopCoat=coat;refreshMenuFrame(2);}
  const shirt=wornMarketShirt(snapshot.tailoring?.shirt);
  if(scene.marketShirt!==shirt){scene.marketShirt=shirt;refreshMenuFrame(2);}
  const trousers=wornTrousers(snapshot.tailoring?.trousers);
  if(scene.workTrousers!==trousers){scene.workTrousers=trousers;refreshMenuFrame(2);}
  const gloves=wornGloves(snapshot.tailoring?.gloves);
  if(scene.copperworkGloves!==gloves){scene.copperworkGloves=gloves;refreshMenuFrame(2);}
  const cape=wornRainCape(snapshot.tailoring?.cape);
  if(scene.rainCape!==cape){scene.rainCape=cape;refreshMenuFrame(2);}

  if(scene.sharedKerchief!==cloth||scene.sharedKerchiefTie!==tie||scene.sharedKerchiefGoldEdge!==goldEdge){
   scene.sharedKerchief=cloth;
   scene.sharedKerchiefTie=tie;
   scene.sharedKerchiefGoldEdge=goldEdge;
   refreshMenuFrame(2);
  }
 session.setSquareStops([
  ...POND_WATCH_STOPS,
  ...(snapshot.orchard!==undefined?ORCHARD_STOPS:[]),
  ...(snapshot.sharedPumpworks?[PUMPWORKS_DOOR]:[]),
 ]);
 if(snapshot.sharedPumpworks&&!town?.fieldView)void town?.loadField().catch(()=>{});
 const celebrateBridge=!needResync&&freshBridgeOpening(previous??null,snapshot);
 skyOffset=snapshot.serverTime-Date.now();const identityChanged=residentId!==snapshot.playerId;const expandedInPlace=session.room==='home'&&snapshot.position.room==='home-expanded'&&snapshot.position.homePlotId===homePlotId;
 // Ordinary snapshots can race acknowledged movement. Only explicit entry/resume or an in-place forward expansion adopts feet.
 if(identityChanged||needResync||expandedInPlace||(snapshot.serverInstance&&snapshot.serverInstance!==serverInstance))adoptTownPosition(snapshot);
 workshop?.refreshPaperDoll();
 scene.homePlotId=homePlotId;scene.districtId=districtId;session.geometry=housingWorld(snapshot.plots,snapshot.position.districtId??districtId??'1');scene.neighborhoodPlots=snapshot.plots;scene.constructionSites=snapshot.housingSites??[];const visited=snapshot.plots.find(plot=>plot.id===homePlotId);scene.homeOwnerName=visited?.ownerName??'Resident';scene.homeLevel=Number(visited?.level??1);scene.homePennantOwned=!!visited?.pennantOwned;syncHomeStops(visited,snapshot);scene.setPaperDuck(snapshot.homeGuestbook?.plotId,snapshot.homeGuestbook?.duck?.active);scene.houseLevel=Number(snapshot.plot?.level??snapshot.plots[0]?.level??0);scene.residentId=snapshot.playerId;scene.bridgeRestored=snapshot.bridge.restored;scene.bridgePhase=snapshot.bridge.phase;scene.bridgeReadyAt=snapshot.bridge.readyAt??null;if(celebrateBridge&&!panel.open&&scene.playBridgeCeremony())feedback.textContent='Inkwood is open. The bridge has filed its paperwork.';scene.refreshDecorations();scene.refreshGarden();scene.refreshCarpentry();scene.refreshOuting();outingUI?.refresh();cafeUI?.refresh();gardenUI?.refresh();carpentryUI?.refresh();commissionUI?.refresh();paintGuideObjective();townUI?.refresh();paintValleyCanopy();paintMarketFair();paintCafeFront();scene.setSurveyAnnex(snapshot.surveyAnnex??emptyAnnex);scene.riverCrewHold=snapshot.riverCrew?.hold??null;paintJournalReady();if(snapshot.workshop.revision!==previous?.workshop.revision||snapshot.playerId!==previous.playerId||snapshot.serverInstance!==previous.serverInstance)supplyFavorPanel?.repaint();if(nearbyChatToggle)nearbyChatToggle.hidden=!nearbyChat?.enabled();const residentButton=document.querySelector('#resident');if(residentButton)residentButton.textContent=companyMode?'Atlas':snapshot.name;const tag=document.querySelector('.pilot-tag span');if(tag)tag.textContent=snapshot.name+(companyMode?' · Ledgerwick':' · practice town');},
 onNearbyChat:entry=>{nearbyChat?.receive(entry);if(nearbyChat?.liveSpeech().length)refreshMenuFrame(2);},
 onChatReconnect:()=>nearbyChat?.refresh(),
 onSupplyFavors:offered=>{
  supplyFavorPanel?.refresh();
  if(offered&&!supplyFavorPanel)feedback.textContent='A supply favor is waiting at the café. Check your Journal.';
 },
 onOutfits:looks=>{scene.outfits=looks;workshop?.refreshPaperDoll();if(panel.open)refreshPlaces?.(needResync?null:scene.residents);},
 onLights:looks=>{scene.peerLights=looks;},
 onPondCharms:ids=>{
  if(!companyMode)return;
  const previous=scene.pondCharms;
  scene.pondCharms=new Set(ids);
  const me=town?.snapshot?.playerId;
  if(me&&previous&&!previous.has(me)&&scene.pondCharms.has(me)){
   feedback.textContent='Two waters · Copper fish attached. Kingfisher dye unlocked in the Wardrobe.';
   music.cue('pond-high');
  }
 },
 onMill:phase=>{
  if(companyMode&&(!scene.mill||phase.version>=scene.mill.version))scene.mill=phase;
 },
 onQuayVisit:(peer,until)=>{
  if(session.room!=='quay'||needResync||nearbyChat?.isMuted(peer))return;
  scene.shoreVisitor(until);wakeRender();clearWaveReply();
  music.cue('river-dip');
  feedback.textContent='Two waves! The Secretary of Seals accepts the sandwich.';
 },
 onPresence:presence=>{
  scene.residents=Array.isArray(presence)?presence:[];
  refreshPlaces?.(scene.residents);
  const waved:string[]=[],at=town?.serverNow()??Date.now();
  if(waveRoom(session.room))for(const peer of scene.residents){
   if(peer.room===session.room&&activeWave(peer.waveUntil,at)&&heardWaves.get(peer.id)!==peer.waveUntil){
    heardWaves.set(peer.id,peer.waveUntil);
    if(nearbyChat?.isMuted(peer.id))continue;
    const gesture=greeting(peer.gesture);
    if(gesture==='wave')offerWaveReply(peer.id);
    waved.push(peer.name+' '+gestureLabels[gesture].spoken+'.');
   }
  }
  checkWaveReply();
  if(waved.length)waveAnnouncement.textContent=waved.join(' ');
 },
 onConnection:message=>{
  if(message==='Connected · practice town'){
   if(townConnection)townConnection.textContent=companyMode?'Connected · Ledgerwick':message;
   if(feedback.textContent?.startsWith('Connection interrupted.'))feedback.textContent='Connection restored.';
   return;
  }
  if(townConnection&&message.startsWith('Connection interrupted.'))townConnection.textContent='';
  feedback.textContent=message;
  if(message.startsWith('Connection interrupted.')&&placeWalk&&!placeWalk.retried&&
     session.snapshot().walking&&!transitionBusy&&!panel.open){
   placeWalk.interrupted=true;
  }
  if(message.includes('interrupted')){needResync=true;session.lock(true);scene.residents=[];scene.localWaveUntil=0;clearWaveReply();refreshPlaces?.(null);}
 },
 beforeCommand:()=>flushMovement(true)
}):null;
if(town){
 scene.waveTime=town.serverNow;
 scene.waveMuted=id=>nearbyChat?.isMuted(id)??false;
 scene.depthsView=()=>town.depthsView;
 const pickGesture=gesturePicker({
  panel,body,open:()=>openPanel('Gestures'),close:closePanel,perform:waveHere,
  cooldown:()=>scene.localWaveUntil?Math.max(0,scene.localWaveUntil+WAVE_COOLDOWN_MS-WAVE_VISIBLE_MS-town!.serverNow()):0,
  preview:gesture=>gesturePreview(scene,residentArt(scene.residentId),gesture),
  resident:()=>ready&&!transitionBusy&&!needResync&&waveRoom(session.room)&&
   (!session.locked||panel.open)&&contextKey(session.room,homePlotId)===confirmedContext?
   town?.snapshot?.playerId:undefined,
 });
 nearbyChat=new NearbyChatView(town,{body,pickGesture,muted:checkWaveReply,wave:waveHere,open:()=>openPanel('Nearby chat'),room:()=>session.room,
  walkToMeeting:id=>{
   const stop=session.stops.find(stop=>stop.id===id&&!stop.transition);
   if(!stop||!routeAvailable())return false;
   walkToPlace(stop);
   return true;
  },
  ready:()=>!needResync&&!transitionBusy&&contextKey(session.room,homePlotId)===confirmedContext,
  activity:()=>personalTool('journal'),
 });
 nearbyChatToggle?.addEventListener('click',()=>nearbyChat?.show());
 scene.nearbySpeech=()=>nearbyChat?.liveSpeech()??[];

}
document.addEventListener('keydown',event=>{
 if(!depthsAtControl()||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
 if(event.target instanceof HTMLElement&&event.target.closest('button,input,select,textarea'))return;
 if(event.code==='Space'){event.preventDefault();void depths.attack('strike');}
 if(event.key==='Shift')void depths.attack('brace');
 if(event.code==='KeyF')void depths.eat();
 if(event.code==='KeyG')void depths.attack('ward');
 if(event.code==='KeyR')void depths.reload();
});

async function flushMovement(force=false):Promise<void>{
 if(!town?.snapshot)return;if(movement){if(!force)return;await movement;}
 if(!town.snapshot)return;
 if(!force&&(Date.now()-lastMove<150||Date.now()<moveBackoff))return;
 const value={room:session.room,position:{...session.position},...(session.room.startsWith('home')&&homePlotId?{homePlotId}:{}),...(districtId?{districtId}:{})},hash=JSON.stringify(value);if(hash===lastSent){if(!movement&&!needResync&&contextKey(value.room,homePlotId)===confirmedContext)confirmedDistance=walkedDistance;return;}
 const sentWalk=placeWalk,sentGuide=namedWalk;
 const sentDistance=walkedDistance,epoch=movementEpoch,sentPlayerId=town.snapshot.playerId;
 lastMove=Date.now();
 const action=town.movement(value).then(()=>{if(epoch!==movementEpoch||town.snapshot?.playerId!==sentPlayerId)return;lastSent=hash;confirmedDistance=Math.max(confirmedDistance,sentDistance);const nextContext=contextKey(value.room,value.homePlotId,value.districtId);if(nextContext!==confirmedContext)confirmedDoor(confirmedContext.split(':')[0],value.room);confirmedContext=nextContext;music.setLocation(value.room,value.position);moveBackoff=0;confirmSurvey(value.room,value.position);}).catch(async error=>{if(epoch!==movementEpoch||town.snapshot?.playerId!==sentPlayerId)return;
  if(!force&&error?.movementCorrection&&session.room==='square'&&
     session.snapshot().walking&&!session.locked&&!document.hidden){
   const retryUntil=performance.now()+1500;
   if(placeWalk&&placeWalk===sentWalk&&!placeWalk.retried&&placeWalk.room==='square'){
    placeWalk.retryUntil=retryUntil;
   }else if(companyMode&&sentGuide&&namedWalk===sentGuide&&sentGuide.room==='square'&&
      sentGuide.startedRoom==='square'&&sentGuide.stopId==='commons-meadow'&&!placeWalk){
    // Recover only the walk, never an Atlas callback or queued combat move.
    // The ordinary Places path enforces owner, server, expiry and one retry.
    placeWalk={room:'square',stopId:'commons-meadow',owner:sentGuide.owner,retryUntil};
    namedWalk=null;
   }
  }
  moveBackoff=Date.now()+2000;needResync=true;session.lock(true);feedback.textContent='Movement could not be confirmed. Reconnecting to the local town…';try{const snapshot=await town.load();if(epoch!==movementEpoch||snapshot.playerId!==sentPlayerId||town.snapshot?.playerId!==sentPlayerId)return;adoptTownPosition(snapshot);}catch{/* SSE reconnect reloads the authoritative position. */}if(force)throw error;}).finally(()=>{if(movement===action)movement=null;});
 movement=action;await action;
}
if(town)glasshouseUI=new GlasshouseBoard({
 open:()=>openPanel(INKWOOD_GLASSHOUSE.name),body,
 atDoor:()=>session.room==='trail'&&session.nearby()?.id===INKWOOD_GLASSHOUSE.id,
 enter:()=>{closePanel();activate(INKWOOD_GLASSHOUSE);},
},town);
const remoteWorkshop=town?.workshopAdapter();
function soloFootwear(){
 const receipt=townMode?null:bootReceipt(outingUI.snapshot().journal);
 return {receipt,worn:scene.mosswalkBoots};
}
function changeSoloBoots(receipt:string,wear:boolean){
 if(townMode||receipt!==soloFootwear().receipt||!setSoloBoots(morningStorage,receipt,wear))return false;
 refreshWoodlandCertificate();
 if(wear)music.cue('equip');
 feedback.textContent=wear?'Mosswalk Boots equipped. The moss is optional.':'Mosswalk Boots packed.';
 return true;
}
function refreshWoodlandCertificate(){
 if(townMode)return;
 const {receipt}=soloFootwear();
 const worn=wearingSoloBoots(morningStorage,receipt);
 if(scene.mosswalkBoots!==worn){
  scene.mosswalkBoots=worn;
  if(ready)refreshMenuFrame(2);
 }
 body.querySelector('[data-mosswalk-gear="solo"]')?.dispatchEvent(new Event('confirmed-boots'));
 const earned=!!receipt;
 if(earned===printRights.woodland)return;
 printRights.woodland=earned;
 refreshWorkshopPrint();
}
function offerWoodlandReturn(){
 if(namedWalk||placeWalk||panel.open||session.locked||transitionBusy||townMode&&needResync||
    session.room!=='square'||session.snapshot().walking)return;
 const run=outingUI.returnTrip();
 if(!run)return;
 const owner=town?.snapshot?.playerId??'local';
 const route=document.createElement('button');
 route.type='button';route.className='resume-thread';route.dataset.woodlandReturn='';
 route.textContent='Repair done · Walk to the woodland desk';
 route.onclick=()=>{
  if(!route.isConnected||panel.open||session.locked||transitionBusy||townMode&&needResync)return;
  if(owner!==(town?.snapshot?.playerId??'local')||run!==outingUI.returnTrip()){
   feedback.textContent='Check the current woodland job in your Journal.';
   return;
  }
  goNamedDestination('square','outing-desk');
 };
 feedback.replaceChildren(route);
}
const outingUI=new OutingUI({
 openBoots:()=>workshop.showInventory(false,undefined,{boots:true}),
 offerReturn:offerWoodlandReturn,
 confirmed:outingAction=>{
  const cue=rewardCue({kind:'outing',outingAction});
  if(cue)music.cue(cue);
 },
 open:openPanel,body,position:()=>({room:session.room,position:session.position}),go:id=>goNamedDestination('square',id),changed:()=>{scene.refreshOuting();refreshWoodlandCertificate();refreshMenuFrame(2);},feedback:message=>feedback.textContent=message,previewCertificate:townMode?undefined:()=>workshop.showJournal('woodland-certificate'),openJerkin:town?()=>goNamedDestination('workshop',SEWING_TABLE.id,()=>pumpworks.show('sewing-table')):undefined},town);
scene.outingState=()=>outingUI.snapshot();
refreshWoodlandCertificate();
const orchardTable=worlds.square.stops.find(stop=>stop.id==='commons-orchard')!;
const emptyPondWatch=newPondWatch();
function readSharedPondWatch(){
 const snapshot=town?.snapshot;
 if(!snapshot||snapshot.pondWatch==='unavailable')return null;
 return snapshot.pondWatch??emptyPondWatch;
}
function resumePondWatchTrip(){
 const record=townMode?readSharedPondWatch():readLocalPondWatch();
 if(!record?.recorded.length)return;
 const next=POND_WATCH_IDS.find(id=>!record.recorded.includes(id));
 if(!next)return;
 return {
  text:'Pond Watch · '+record.recorded.length+' of 3 observations saved.',
  label:'Walk to '+POND_WATCH[next].name,
  walk:()=>goNamedDestination('square',next),
 };
}
function pondChimeRoute(){
 if(!town||isLowerRoom(session.room)||workshop.state.owned[POND_CHIME_ID]||workshop.state.job?.recipe===POND_CHIME_ID)return;
 const ready=workshop.state.stats.planterPlacedAfterCraft;
 return {
  label:ready?'Walk to the chime recipe':'Finish your first planter to make the chime',
  walk:()=>goNamedDestination('workshop','bench',()=>workshop.showBench(ready?POND_CHIME_ID:'planter')),
 };
}
function previewPondPrint(){
 if(!town){workshop.showJournal('pond');return;}
 previewFieldPrint('pond-print');
}
function previewFieldPrint(id:'pond-print'|'briar-print'|'mossward-plaque'|'river-crew-card'|'quay-print'){
 const snapshot=town?.snapshot,plot=snapshot?.plot;
 const earned=id==='pond-print'?completePondWatch(snapshot?.pondWatch):
  id==='mossward-plaque'?wonMosswardDrill(snapshot?.quest.awarded):
  id==='quay-print'?ownsQuayPrint(snapshot?.quest.awarded):
  id==='river-crew-card'?ownsRiverCrewCard(snapshot?.quest.awarded):ownsBriarPrint(snapshot?.quest.awarded);
 if(!snapshot||!earned)return;
 if(plot&&plot.ownerId===snapshot.playerId&&session.room.startsWith('home')&&homePlotId===plot.id){
  townUI?.previewOwnKeepsake(id);return;
 }
 const print=HOME_KEEPSAKES[id];
 openPanel(print.name);
 const art=document.createElement('img');
 art.className='workshop-print-preview';art.dataset.fieldPrintPreview='';art.src=print.art;art.alt=print.alt;
 art.width=180;art.height=120;
 const next=document.createElement('button');next.type='button';next.className='destination';
 if(id==='quay-print'&&plot&&snapshot.housing&&session.room==='quay'){
  next.textContent='Walk home with the print';
  next.onclick=()=>carryPrintHome(snapshot.playerId,plot.id);
 }else{
  next.textContent=plot?'Find my home':'Walk to Housing Registry';
  next.onclick=()=>plot?townUI?.showPlots(plot.id):goNamedDestination('square','plot');
 }
 body.append(art,paragraph(print.story));
 if(id==='quay-print'&&snapshot.marketExhibition&&session.room==='quay'){
  const fair=document.createElement('button');
  fair.type='button';fair.className='destination';fair.textContent='Walk to the fair exhibits';
  fair.onclick=()=>goNamedDestination('square',MARKET_SHELTER.id,()=>{
   if(!town||town.snapshot?.playerId!==snapshot.playerId)return;
   showMarketExhibition({open:openPanel,body,
    atMarket:()=>session.room==='square'&&session.nearby()?.id===MARKET_SHELTER.id,
    back:()=>openMarket(),quay:()=>goNamedDestination('quay',null),
   },town,'quay-print');
  });
  if(plot)body.append(next,fair);else body.append(fair,next);
 }else body.append(next);
}
// Keep the walk interruptible on both sides of the gate. Only show
// the private preview after the ordinary door confirms the same owner.
function carryPrintHome(owner:string,plotId:string){
 const mine=()=>town?.snapshot?.playerId===owner&&town.snapshot.plot?.id===plotId&&
  ownsQuayPrint(town.snapshot.quest.awarded)&&!needResync&&!panel.open&&!document.hidden;
 const {block,slot}=addressForPlot(plotId);
 goNamedDestination('square','residential-gate',async()=>{
  if(!mine()||session.room!=='square')return;
  await enterNeighborhood(block);
  if(!mine()||town?.snapshot?.position.room!=='neighborhood'||districtId!==block)return;
  goNamedDestination('neighborhood',HOME_SITE_PREFIX+slot,async()=>{
   if(!mine()||districtId!==block||session.room!=='neighborhood')return;
   await enterHome(plotId);
   if(mine()&&homePlotId===plotId&&session.room.startsWith('home')){
    previewFieldPrint('quay-print');
   }
  });
 });
}
const briarView=()=>localHollow?.view??town?.activeBriar??null;
const briarClock=()=>localHollow?.view?.serverAt??town?.serverNow()??Date.now();
const hasLeaf=()=>localHollow?.printed??ownsBriarPrint(town?.snapshot?.quest.awarded);
function briarPrintAvailable(){
 if(localHollow)return localHollow.victory;
 return town?.activeBriar?.field.foe.phase==='cleared'||wonBriarBout(town?.snapshot?.quest.awarded);
}
function localBriarPress(){
 if(!localHollow||session.room!==BRIAR_HOLLOW)return;
 openPanel('Woodland print press');
 localHollow.refresh();
 if(!localHollow.victory){
  body.append(paragraph('One win earns one official leaf. The Bailiff has already stamped his paw on the wrong side.'));
  return;
 }
 const firstPrint=!localHollow.printed;
 if(!localHollow.press()){
  body.append(paragraph('The press could not save your print. Check storage and try again.'));return;
 }
 if(firstPrint)music.cue('craft');
 refreshWorkshopPrint();
 const art=document.createElement('img');
 art.className='night-shift-art';art.src=BRIAR_PRINT.art;art.alt=BRIAR_PRINT.alt;
 const display=document.createElement('button');
 display.type='button';display.className='destination';display.textContent='Display Officially Outdoors';
 const status=paragraph('Saved in Workshop prints. Your current display stays put until you choose.');
 status.setAttribute('role','status');
 display.onclick=()=>{
  let saved=false;
  try{saved=setWorkshopPrint(localStorage,'bailiff-leaf',printRights);}catch{/* storage blocked */}
  if(!saved){status.textContent='Could not save that display. Your print is still in the Journal.';return;}
  refreshWorkshopPrint();music.cue('craft');
  status.textContent='On display at home. No leaves were harmed. One has been promoted.';
  display.textContent='Walk home to the print stand';
  display.onclick=()=>goNamedDestination('workshop','workshop-print');
 };
 body.append(art,paragraph(BRIAR_PRINT.story),status,display);
 bindAtPress({store:morningStorage,body,open:openPanel,
  atPress:()=>session.room===BRIAR_HOLLOW&&session.nearby()?.id===BRIAR_PRINT_STOP.id,
  stitch:()=>music.cue('shuttle-pass'),
  finish:()=>{refreshTracks();music.cue('trade-rank');wakeRender();},
  leave:()=>goNamedDestination(BRIAR_HOLLOW,HOLLOW_EXIT.id,()=>{feedback.textContent='Choose Return to Inkwood. Look for the trail on the ground.';}),
  hint:()=>scene.guideInk?inkHint[scene.guideInk]:'Check your parcel record in the Journal.'});
}
async function pullBriarPrint(){
 if(localHollow){localBriarPress();return;}
 const snapshot=town?.snapshot,view=town?.activeBriar;
 if(!town||!snapshot||!view||session.room!==BRIAR_HOLLOW||briarPrintBusy)return;
 if(ownsBriarPrint(snapshot.quest.awarded)){previewFieldPrint('briar-print');return;}
 if(!briarPrintAvailable()){
  openPanel(BRIAR_PRINT_STOP.name);body.append(paragraph(BRIAR_PRINT_STOP.text));return;
 }
 briarPrintBusy=true;
 feedback.textContent='Pressing the woodland print…';
 try{
  await flushMovement(true);
  if(session.room!==BRIAR_HOLLOW||needResync||transitionBusy||town.snapshot?.playerId!==snapshot.playerId)return;
  const result=await town.briarPractice({id:crypto.randomUUID(),encounter:view.encounter,action:'press-print'});
  if(!result.ok){feedback.textContent=result.message;return;}
  const confirmed=await town.load();
  if(confirmed.playerId!==snapshot.playerId||session.room!==BRIAR_HOLLOW)return;
  if(!ownsBriarPrint(confirmed.quest.awarded)){feedback.textContent='The print is being checked. Open Journal after the town updates.';return;}
  if(result.firstPrint)music.cue('craft');
  feedback.textContent=result.message;
  previewFieldPrint('briar-print');
 }catch(error){if(town.snapshot?.playerId===snapshot.playerId)feedback.textContent=(error as Error).message;}
 finally{briarPrintBusy=false;}
}
function briarPostAction(){
 const view=briarView();
 return view&&briarBoutFinished(view.field)?'Start another bout':'Check practice post';
}
async function useBriarPracticePost(mossward=false){
 if(localHollow){
  feedback.textContent=localHollow.restart(session.position,mossward);
  wakeRender();return;
 }
 const view=town?.activeBriar,owner=town?.snapshot?.playerId;
 if(!town||!view||!owner||briarRestartBusy||!routeAvailable())return;
 if(mossward&&!wonBriarBout(town.snapshot?.quest.awarded)){
  feedback.textContent=MOSSWARD_POST.text;
  return;
 }
 if(!briarBoutFinished(view.field)&&(!mossward||view.field.foe.phase!=='patrol')){
  feedback.textContent=BRIAR_PRACTICE_POST.text;
  return;
 }
 briarRestartBusy=true;
 try{
  await flushMovement(true);
  if(session.room!==BRIAR_HOLLOW||needResync||transitionBusy||town.snapshot?.playerId!==owner)return;
  const result=await town.briarPractice({id:crypto.randomUUID(),encounter:view.encounter,action:mossward?'practice-mossward':'restart'});
  // The post keeps a real button for keyboard access. Release that button
  // after acceptance so WASD and Space immediately return to the clearing.
  if(result.ok&&session.room===BRIAR_HOLLOW&&town.snapshot?.playerId===owner&&document.activeElement===interactButton)interactButton.blur();
  if(session.room===BRIAR_HOLLOW&&town.snapshot?.playerId===owner)feedback.textContent=result.message;
 }catch(error){
  if(session.room===BRIAR_HOLLOW&&town.snapshot?.playerId===owner)feedback.textContent=(error as Error).message;
 }finally{briarRestartBusy=false;}
}
const orchardAvailable=()=>!town||town.snapshot?.orchard!==undefined;
if(town)scene.riverNow=town.serverNow;
const emptyRiverSurvey=newRiverSurvey();
const readSharedRiver=()=>{
 const snapshot=town?.snapshot;
 if(!snapshot||snapshot.riverSurvey==='unavailable')return null;
 return snapshot.riverSurvey??emptyRiverSurvey;
};
const riverPort:SharedRiverPort|undefined=town?{
 read:readSharedRiver,
 now:town.serverNow,
 ready:()=>!!town.snapshot,
 canWrite:()=>!!town.snapshot&&!needResync&&!transitionBusy&&!town.isSaving&&!town.retryAvailable,
 retryAvailable:()=>town.riverRetryAvailable,
 save:(action,present)=>town.riverCommand(action,present),
 subscribe:listener=>town.subscribe(listener),
 openPin:()=>workshop.showFieldGear('river-pin'),
 walkToRunner:()=>goNamedDestination('workshop','bench'),
 canMakeRunner:()=>town.snapshot?.workshop.stats.planterPlacedAfterCraft===true,
}:undefined;
const orchardPort=town?sharedOrchard(town,()=>!needResync&&!transitionBusy&&contextKey(session.room,homePlotId)===confirmedContext):undefined;
let currentParcel='',lastServe=0;
const orchardUI=new OrchardUI({
 volley:townMode?undefined:raw=>{
  closePanel();session.stop();currentParcel=raw;
  scene.volley=serve(session.position);lastServe=performance.now();wakeRender();
 },
 open:openPanel,close:closePanel,body,feedback:message=>feedback.textContent=message,walk:walkToPlace,
 at:stop=>session.room==='square'&&session.nearby()?.id===stop.id,
 packed:save,
 lesson:townMode?undefined:()=>threadQuality(morningStorage,'orchard')?undefined:
  threadQuality(morningStorage,'shuttle')?'Walk to Nell · Weave Windfall':'Walk to Nell · Learn the shuttle',
 visitLoom:()=>scene.onMarketTap?.('loom'),
 pick:id=>{
  const branch=ORCHARD_BRANCHES.find(branch=>branch.id===id)!;
  scene.playOrchardPick(branch);
  music.cue('gather');
 },
},orchardTable,orchardPort);
scene.orchardState=()=>orchardAvailable()?orchardUI.state:undefined;
scene.orchardNow=orchardPort?.now??Date.now;
function nurseryPlantForBag(){
 const snapshot=town?.snapshot,plant=snapshot?.glasshousePlant;
 if(!plant)return;
 const ownerHere=snapshot.plantWindowsill===true&&session.room.startsWith('home')&&
  snapshot.plot?.id===homePlotId&&session.stops.some(stop=>stop.id===WINDOWSILL_STOP.id);
 return {plant,striped:snapshot.inkmint?.phase==='applied',...(ownerHere?{walk:()=>{
  if(town?.snapshot?.playerId!==snapshot.playerId||homePlotId!==snapshot.plot?.id||
     !session.stops.some(stop=>stop.id===WINDOWSILL_STOP.id))return;
  goNamedDestination(session.room,WINDOWSILL_STOP.id);
 }}:{})};
}
function inkmintForJournal(){
 const snapshot=town?.snapshot;
 if(!snapshot?.inkmint)return;
 const home=snapshot.plot;
 return {
  state:snapshot.inkmint,
  tray:()=>goNamedDestination('glasshouse',INKMINT_STATIONS.tray),
  pottery:()=>goNamedDestination('glasshouse',INKMINT_STATIONS.pottery),
  ...(home?{home:()=>{
   if(town?.snapshot?.plot?.id!==home.id)return;
   const atHome=nurseryPlantForBag()?.walk;
   if(atHome)atHome();
   else if(session.room==='neighborhood')void enterHome(home.id);
   else goNamedDestination('square','home-front');
  }}:{}),
 };
}
const fieldStations:Record<string,PumpworksPlace>={
 'pumpworks-locker':'locker','pumpworks-bench':'bench',[FORGE_STOP.id]:'forge',[SEWING_TABLE.id]:'sewing-table',
 'pumpworks-cache':'cache','pumpworks-report':'desk','lodging-note':'bed',
};
const atWorkshopBench=()=>{
  if(session.room!=='workshop')return false;
  const bench=worlds.workshop.stops.find(stop=>stop.id==='bench')!;
  return Math.hypot(session.position.x-bench.point.x,session.position.y-bench.point.y)<=1.4;
 };
const atTrainingBench=()=>session.room==='workshop'&&session.nearby()?.id==='bench'&&!needResync&&!transitionBusy;
const atFieldStation=(place:PumpworksPlace)=>place==='training'?atTrainingBench():session.stops.some(stop=>fieldStations[stop.id]===place&&session.canInspect(stop));
let openRecovery=!!(fieldSave?.ok&&fieldSave.state.recovering);
const pumpworks=createPumpworks({
 cuff:()=>scene.cuff,
 steering:()=>scene.travelDirection(),
 stepStarted:()=>{
  if(!placeWalk&&!namedWalk)return;
  placeWalk=null;namedWalk=null;stopWalkButton.hidden=true;
  feedback.textContent='Stepping clear. Watch where the water lands.';
 },
 body,hud:document.querySelector('#pump-health')!,controls:document.querySelector('#pump-controls')!,
 open:openPanel,atStation:atFieldStation,wakeFrame:wakeRender,cue:music.cue,
 findSatchel:findSoloSatchel,
 walkToBedExit:()=>{const exit=session.stops.find(stop=>stop.id==='lodging-exit');if(exit)walkToPlace(exit);},
 combat:()=>({
  inRoom:session.room==='pumpworks',
  able:session.room==='pumpworks'&&scene.roomReady&&!panel.open&&!session.locked&&!document.hidden,
  position:session.position,
 }),
 equipment:item=>workshop.showFieldGear(item),
 dressing:{
  inDepths:()=>isLowerRoom(session.room)&&town?.depthsView?.room===session.room?town.depthsView.fieldDressing===true:undefined,
  status:()=>{
   if(!isLowerRoom(session.room))return 'Use it in Lower Pumpworks.';
   const view=town?.depthsView;
   if(!view||view.room!==session.room)return 'Checking your Health…';
   if(view.enemy)return 'Step away from the fight first.';
   return view.progress.health>=(view.maxHealth??FIELD_HEALTH)?'Your Health is full.':'';
  },
  use:()=>{
   if(!routeAvailable())return;
   closePanel();
   void depths.applyDressing();
  },
 },
 garmentPractice:()=>town?.snapshot?.tailoring?.practiceMarks??0,
 platePattern:()=>town?.snapshot?.collectorGaugeOwned===true,
 repeaterPattern:()=>town?.snapshot?.archiveChartOwned===true,
 stormglassPattern:()=>mossbankFromAwards(town?.snapshot?.quest.awarded)?.finished===true,
 jerkinPattern:()=>({
  learned:earnedFieldCertificate(town?.snapshot?.outing?.journal??[]),
  sewingBusy:!!sewingJob(town?.snapshot?.tailoring),
 }),
 armorService:armor=>{
  const place=armor==='jerkin'?'sewing-table':armor==='padded'?'locker':'forge';
  if(isLowerRoom(session.room))return {label:'Open exit routes',open:showLowerExitRoutes};
  if(place==='sewing-table')return {
   label:atFieldStation(place)?'Open sewing table':'Walk to the sewing table',
   open:()=>atFieldStation(place)?pumpworks.show(place):goNamedDestination('workshop',SEWING_TABLE.id,()=>pumpworks.show(place)),
  };
  if(atFieldStation(place))return {
   label:place==='locker'?'Open survey locker':'Open Dry-side forge',
   open:()=>pumpworks.show(place),
  };
  return {
   label:place==='locker'?'Walk to the survey locker':'Walk to the Dry-side forge',
   open:()=>goNamedDestination('pumpworks',place==='locker'?'pumpworks-locker':FORGE_STOP.id),
  };
 },
 lowerArmorCondition:()=>isLowerRoom(session.room)&&town?.depthsView?.room===session.room?town.depthsView.armorCondition:undefined,
 look:()=>({rig:scene.residentId,headwear:scene.headwear}),
 reward:()=>music.cue('craft'),
 forgeReminder:ready=>{forgeJournalReady=ready;paintJournalReady();},
 feedback:message=>feedback.textContent=message,
 update:record=>{
  const earned=record.ok&&record.state.reported;
  const drySocks=!!(record.ok&&record.state.drySocks?.length);
  if(!townMode&&(earned!==printRights.pumpworks||drySocks!==printRights.drySocks)){
   printRights.drySocks=drySocks;
   printRights.pumpworks=earned;
   refreshWorkshopPrint();
  }
  scene.paintPumpworks();refreshMenuFrame(2);
 },
 moveToBed:()=>{
  closePanel();
  session.enter('lodging',LODGING_BEDSIDE);
  music.setLocation('lodging',LODGING_BEDSIDE);
  save();focusWorld();openRecovery=true;
 },
},morningStorage,town?{
 view:()=>town.fieldView,
 now:town.serverNow,
 materials:()=>{
  const workshop=town.snapshot?.workshop;
  return {scrap:workshop?.inventory.scrap??0,supplies:workshop?.inventory.supplies??0,pine:workshop?.carpentry.pine.carried??0};
 },
 downstairs:()=>isLowerRoom(session.room),
 ready:()=>!!town.snapshot?.sharedPumpworks&&!needResync&&!transitionBusy&&!town.retryAvailable&&!town.isSaving,
 beforeInput:async()=>{await flushMovement(true);},
 send:input=>town.sendField(input),
}:undefined);
if(!townMode)scene.consumeStep=pumpworks.consumeStep;
scene.pumpworksState=pumpworks.current;
function refreshSpring(){
 scene.spring=springState(morningStorage);
 scene.ramFree=ramMark(morningStorage)==='free';
 const cup=cupState(morningStorage);
 scene.ivo=cup?.call??null;scene.sheep=!!cup&&shepherd(morningStorage)==='walk';
 scene.homeSong=cup?.tune||'';wakeRender();
}
function springHost(){
 return {
  body,storage:morningStorage,open:openPanel,close:closePanel,
  here:()=>session.room==='square'&&session.nearby()?.id===SPRING.id,
  below:()=>session.room===MOONPOOL,
  fieldSide:()=>session.room!=='pumpworks'?'away' as const:pumpworks.current()?.fight?'fighting' as const:
   session.position.x>=12.35?'east' as const:session.position.x>=7.8?'crossing' as const:'west' as const,
  note:(i:number)=>music.cue(POND_NOTES[i]),
  preview:(notes:string)=>music.chime(notes),
  ram:()=>{
   if(townMode||scene.ram||session.room!=='square'||!ramMark(morningStorage)||session.nearby()?.id!==SPRING.id)return;
   closePanel();
   if(!inYard(session.position)){
    feedback.textContent='Stand on the path in front of Miri to call Hydraulic.';return;
   }
   scene.ram=ramStart();lastRam=performance.now();wakeRender();
  },
  walk:goNamedDestination,
  post:()=>goNamedDestination('square','courier',()=>parcel?.show('courier')),
  recover:()=>{
   if(pumpworks.current()?.recovering)pumpworks.show(session.room==='lodging'?'bed':'bench');
   else findSoloSatchel();
  },
  loom:()=>scene.onMarketTap?.('loom'),
  wax:()=>candleState(morningStorage)==='comb'?goNamedDestination('workshop','bench'):
    goNamedDestination('trail',INKWOOD_BRIAR_PATH.id),
  sound:music.cue,
  changed:(message:string)=>{
   refreshSpring();feedback.textContent=message;
  },
 };
}
if(!townMode){
 refreshSpring();
 window.addEventListener('storage',e=>{
  if(!e.key||e.key.startsWith(springKey)){refreshSpring();}
 });
}
scene.pumpworksEncounter=pumpworks.encounter;
scene.onHopperStrike=pumpworks.strike;
scene.onLowerStrike=()=>{
 if(depthsAtControl()&&!transitionBusy&&!needResync&&town?.depthsView?.room===session.room)
  void depths.attack('strike');
};
scene.onParry=returnToSeal;
scene.fieldArmorCondition=armor=>{
 if(!town)return;
 if(isLowerRoom(session.room))return town.depthsView?.room===session.room?town.depthsView.armorCondition:undefined;
 return town.fieldView?armorCondition(town.fieldView.state.armorCondition,armor):undefined;
};
window.addEventListener('keydown',event=>{
 if(!pumpworks||session.room!=='pumpworks'||!scene.roomReady||panel.open||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
 if(event.target instanceof HTMLElement&&event.target.closest('input,textarea,select,summary,[contenteditable]'))return;
 if(event.code==='Space'&&(!(event.target instanceof HTMLElement)||!event.target.closest('button'))){
  event.preventDefault();pumpworks.strike();
 }else if(event.key==='Shift')pumpworks.brace();
 else if(event.key.toLowerCase()==='f')pumpworks.eat();
 else if(event.code==='KeyR')pumpworks.reload();
 else if(event.code==='KeyQ'&&!townMode)pumpworks.step();
});
const mossbank=createMossbank({
 open:openPanel,body,place:()=>session.room==='mossbank'?session.nearby()?.id:undefined,
 feedback:message=>feedback.textContent=message,
 valley:()=>goNamedDestination('hidden-valley',VALLEY_STOPS[1].id),
 saved:()=>{if(!townMode)refreshMossbankPrint();},inMossbank:()=>session.room==='mossbank',observationCue:()=>music.cue('gather'),
 preview:townMode?undefined:()=>workshop.showJournal('mossbank-swatch'),
 walk:place=>{
  if(place==='mossbank-road'&&!townMode)goNamedDestination('square',place);
  else goNamedDestination('mossbank',place==='mossbank-road'?'mossbank-mill':place);
 },
},morningStorage,town?{
 read:()=>{
  const snapshot=town.snapshot,state=mossbankFromAwards(snapshot?.quest.awarded);
  return snapshot&&state?{state,raw:snapshot.playerId+':'+snapshot.workshop.revision}:null;
 },
 save:async(action,expected,present)=>{
  const snapshot=town.snapshot;
  if(!present()||!snapshot||expected!==snapshot.playerId+':'+snapshot.workshop.revision){
   return {ok:false,message:'The route card changed. Open the updated card and try again.'};
  }
  if(town.retryAvailable){showPendingRequest();return {ok:false,message:'Confirm the previous request first.'};}
  if(town.isSaving||needResync)return {ok:false,message:'Wait for the town to confirm your position.'};
  try{return await town.saveMossbankSurvey(action,snapshot.workshop.revision,present);}
  catch(error){
   if(town.snapshot?.playerId===snapshot.playerId&&town.retryAvailable)showPendingRequest();
   return {ok:false,message:error instanceof Error?error.message:'The route card could not be confirmed.'};
  }
 },
}:undefined);
function showLowerExitRoutes(){
 const stop=session.room==='pumpworks-sluice'
  ?town?.depthsView?.progress.liftOpen?LIFT_BOTTOM_ID:'depths-stairs-up'
  :'depths-exit';
 showPlaces(stop);
}
const sewingHost={open:openPanel,body,dyeTub:companyMode?()=>openWardrobe(true):undefined,look:()=>({rig:scene.residentId,headwear:scene.headwear,marketShirt:scene.marketShirt,workTrousers:scene.workTrousers,copperworkGloves:scene.copperworkGloves}),armor:()=>{
 const field=pumpworks.current(),armor=field?equippedArmor(field):null;
 return armor?{armor,finish:fieldArmorFinish(field,armor)}:null;
},walkToSupplies:(order:SewingOrderStart)=>goNamedDestination('square','supplies',()=>workshop.showResource('supplies',{
 label:'Walk back to the sewing table',
 walk:()=>goNamedDestination('workshop',SEWING_TABLE.id,()=>{if(town)showTailoring(sewingHost,town,false,{order});}),
})),openShirt:()=>workshop.showTailoringGear('shirt'),openTrousers:()=>workshop.showTailoringGear('trousers'),openGloves:()=>workshop.showTailoringGear('gloves'),openApron:()=>workshop.showTailoringGear('apron'),openJerkin:()=>pumpworks.show('sewing-table'),openDressing:()=>pumpworks.show('sewing-table',true),atTable:()=>session.room==='workshop'&&session.nearby()?.id===SEWING_TABLE.id&&!needResync,cue:()=>music.cue('craft')};
function gardenSeedRoute(crop:CropId){
 if(isLowerRoom(session.room))return {label:'Open exit routes',open:showLowerExitRoutes};
 const atBeds=()=>session.room==='garden'&&session.nearby()?.id==='garden-beds';
 return {
  label:atBeds()?'Plan planting':'Walk to the allotment beds',
  open:()=>{
   const plan=()=>gardenUI?.showBeds(undefined,crop,true);
   if(atBeds()){
    if(routeAvailable())plan();
   }else goNamedDestination('garden','garden-beds',plan);
  },
 };
}
function sewingDyeRoute(item:DyeableGarment){
 if(isLowerRoom(session.room))return {label:'Open exit routes',open:showLowerExitRoutes};
 const atTable=sewingHost.atTable();
 return {
  label:atTable?'Choose a color at the sewing table':'Walk to the sewing table to dye',
  open:()=>{
   if(!town)return;
   const openPicker=()=>showTailoring(sewingHost,town,false,{dye:item});
   if(sewingHost.atTable()){
    if(routeAvailable())openPicker();
   }else goNamedDestination('workshop',SEWING_TABLE.id,openPicker);
  },
 };
}
function paintHousingJournal(){
 const entry=body.querySelector<HTMLElement>('[data-journal-housing]');
 if(!entry||!town)return;
 const build=town.snapshot?.housing?.build;
 entry.hidden=!build;
 if(!build)return;
 const remaining=build.readyAt-town.serverNow();
 const heading=entry.querySelector('h3')!,detail=entry.querySelector('p')!,action=entry.querySelector('button')!;
 const name=contractPlan(build.target).name;
 const title=remaining>0?name+' · builders working':name+' · ready to finish';
 const status=remaining>0?'Ready in '+duration(remaining)+'.':'Finish at the Housing Registry whenever you’re ready.';
 const atHome=session.room.startsWith('home')&&homePlotId===town.snapshot?.plot?.id;
 const label=isLowerRoom(session.room)?'Open exit route':atHome?'Open your building plans':'Walk to Housing Registry';
 if(heading.textContent!==title)heading.textContent=title;
 if(detail.textContent!==status)detail.textContent=status;
 if(action.textContent!==label)action.textContent=label;
}
function mountHousingJournal(container:HTMLElement){
 if(!town?.snapshot?.housing?.build)return;
 const entry=document.createElement('section');
 entry.className='journal-ready-return';entry.dataset.journalHousing='';
 const action=document.createElement('button');
 action.type='button';action.className='destination';
 action.onclick=()=>{
  if(isLowerRoom(session.room)){showLowerExitRoutes();return;}
  const open=()=>townUI?.showHousingFinish();
  if(session.room.startsWith('home')&&homePlotId===town?.snapshot?.plot?.id){if(routeAvailable())open();return;}
  goNamedDestination('square','plot',open);
 };
 entry.append(document.createElement('h3'),document.createElement('p'),action);
 container.insertBefore(entry,container.querySelector('[data-journal-guidance]'));
 paintHousingJournal();
}
function readPaperDoll():PaperDollView{
 const state=town?town.fieldView?.state:pumpworks.current();
 const depths=town?.depthsView?.room===session.room?town.depthsView:undefined;
 const tide=!townMode?sealState(morningStorage):null;
 const sash=!townMode?readSash(morningStorage):null;
 const cuff=!townMode?readCuff(morningStorage):null;
 const vest=state?equippedArmor(state):null;
 const weapon=depths?depths.weapon:state?equippedFieldWeapon(state):null;
 const maxHealth=depths?.maxHealth??trainingHealth(state?.training);
 return {
  deeds:town?{
   reported:false,stamps:0,skills:Object.values(state?.weaponPractice??{}),
   townTrades:{smithing:state?.tradePractice?.smithing??0,
    tailoring:(state?.tradePractice?.tailoring??0)+(town.snapshot?.tailoring?.practiceMarks??0)},
  }:state?{reported:state.reported,stamps:state.drySocks?.length??0,bell:state.shiftAward,timeCard:state.timeCard,
   skills:Object.values(state.weaponPractice??{})}:undefined,
  outfit:scene.dressFor(scene.residentId),fieldOutfit:isFieldRoute(session.room)||session.room===BRIAR_HOLLOW,
  look:{rig:town?.snapshot?.playerId??scene.residentId,headwear:scene.headwear,marketShirt:scene.marketShirt,workTrousers:scene.workTrousers,copperworkGloves:scene.copperworkGloves},
  coat:scene.workshopCoat,
  cape:scene.rainCape,
  boots:scene.mosswalkBoots,bankGrip:!townMode&&scene.mosswalkBoots,
  pin:scene.waterlinePin,
  cuff:cuff?{...cuff,change:()=>adjustCuff(cuff,'wear'),turn:()=>adjustCuff(cuff,'turn')}:undefined,
  sash:sash?{...sash,change:()=>changeSash(sash)}:undefined,
  lens:scene.travelLens??undefined,
  tidePin:tide?{state:tide,star:starEarned(morningStorage),change:changeTidePin}:undefined,
  vest,weapon,lantern:state?.lantern?.phase==='equipped',buckler:state?.buckler?.phase==='equipped',
  nightLantern:state?.lantern?.finish==='night-shift',
  finish:vest?fieldArmorFinish(state,vest):undefined,
  die:!townMode&&vest==='riveted'&&fieldArmorFinish(state,vest)==='brass'?plateDie(state?.stamp):undefined,
  kerchief:town?scene.sharedKerchief:state?.kerchief,
  tie:town?scene.sharedKerchiefTie:state?.kerchiefTie,
  goldEdge:town?scene.sharedKerchiefGoldEdge:false,
  health:depths?depths.progress.health+'/'+maxHealth:state?state.health+'/'+maxHealth:undefined,
  mana:depths?.maxMana===undefined?undefined:(depths.progress.mana??depths.maxMana)+'/'+depths.maxMana,
  armor:depths?.armor??(state?fieldArmor(state):undefined),
  damage:weapon?FIELD_WEAPONS[weapon].damage:undefined,
  practiceMarks:state?.weaponPractice,
  marks:weapon&&state?state.weaponPractice?.[weapon]??0:undefined,
  training:state&&(town||soloTrainingPoints(state))?state.training??{strength:0,dexterity:0}:state?.training,
  stepMs:!townMode&&state&&soloTrainingPoints(state)?stepRecovery(state.training):undefined,
  fieldTraining:(town?.snapshot?.sharedPumpworks||!townMode&&state&&soloTrainingPoints(state))?goal=>{
   workshop.showJournal();
   if(goal&&refreshTraining?.compare(goal))return;
   body.querySelector<HTMLElement>('[data-field-training] h3')?.focus();
  }:undefined,
 };
}
const rugRights=():RugRights=>({planter:workshop.state.stats.plantersCrafted>0,stamp:printRights.drySocks,
 woven:townMode?undefined:Object.fromEntries(weaves.map(pattern=>[pattern.id,threadQuality(morningStorage,pattern.id)])),
 star:!townMode&&starEarned(morningStorage),
 fullBook:!townMode&&pumpworks.current()?.drySocks?.length===4});
const rugs={
 weaving:()=>weaving(morningStorage),
 visitNell:()=>goNamedDestination('square',RUG_COUNTER.id,rugCounter),
 rights:rugRights,
 read:():Rug=>currentRug(morningStorage,rugRights()),
 apply:(id:Rug):boolean=>{
  if(townMode||!saveRug(morningStorage,rugRights(),id))return false;
  scene.paintRug();wakeRender();music.cue('craft');
  return true;
 },
};
function showWorkshopDecor(journal:boolean){
 if(townMode)return;
 preserveLink({body,storage:morningStorage,open:openPanel,atBench:atWorkshopBench,
  nell:()=>goNamedDestination('square',RUG_COUNTER.id,rugCounter),
  outing:session.room==='workshop'?()=>goNamedDestination('trail',INKWOOD_BRIAR_PATH.id):undefined,
  home:()=>goNamedDestination('workshop','bench',()=>{
   if(atWorkshopBench()){feedback.textContent='The pan is warm.';openPanel('Preserving');showWorkshopDecor(false);}
  }),
  sound:cue=>music.cue(cue),changed:()=>{refreshJars();wakeRender();}});
 clockLink({body,storage:morningStorage,open:openPanel,atBench:atWorkshopBench,
  walk:()=>goNamedDestination('workshop','bench'),making:()=>workshop.state.skills.making,
  sound:cue=>music.cue(cue),minute:()=>scene.climateState()?.minute??0,changed:()=>{refreshTracks();wakeRender();music.cue('craft');}});
 lampLink({body,bloom:!!localHollow?.mossward,bank:walkToPostBank,tick:ring=>music.cue(ring===1?'glass-east':'glass-west'),storage:morningStorage,open:openPanel,atBench:atWorkshopBench,
  walk:()=>goNamedDestination('workshop','bench'),skills:()=>workshop.state.skills,
  changed:()=>{refreshMoonpool();wakeRender();music.cue('craft');}},journal);
}
function playLunch(atBeach:boolean){
 const resident=townMode?town?.snapshot?.playerId:'solo';
 if(!resident)return;
 lunchBreak({body,open:openPanel,owner:townMode?'town:'+resident:'solo',note:n=>scene.onShoreNote?.(n),
  returnLabel:atBeach?'Back to the beach':'Back to the bench',
  back:atBeach?closePanel:()=>workshop.showBench()});
}
const workshop=new WorkshopUI({lunch:()=>playLunch(false),seedRoute:gardenSeedRoute,rugs:townMode?undefined:rugs,
 alderBag:()=>town?.snapshot?.alderJoinery?{state:town.snapshot.alderJoinery,installed:town.snapshot.plot?.birdBox===true}:undefined,
 alderRack:walkToAlderRack,birdBox:arrangeAlderBirdBox,
 quayTrip:()=>town?.snapshot?.bridge.phase==='open'&&tideMarks(town.snapshot.quest.awarded).length<3?{
  text:'Light Iona’s lamp for a print · '+tideMarks(town.snapshot.quest.awarded).length+'/3 tide marks.',
  label:'Walk to Bellwether Quay',
  walk:()=>goNamedDestination('quay',null),
 }:undefined,
 marketTrip:recipe=>town?.snapshot&&makerJournalReady?{
  text:'Your makers’ ribbon is ready while this runs.',
  label:'Walk to claim your ribbon',
  walk:()=>walkToMarket(()=>goNamedDestination('workshop','bench',()=>workshop.showBench(recipe))),
 }:undefined,orchardFirst:town?orchardFirst:undefined,benchAccess:town?{
 at:atWorkshopBench,
 directReturn:()=>session.room==='quay'||session.room==='mossbank'||session.room==='square'||session.room==='garden'||session.room==='workshop',
 label:()=>isLowerRoom(session.room)?'Open the route card':'Walk to the work bench',
 walk:()=>isLowerRoom(session.room)?showPlaces():goNamedDestination('workshop','bench'),
}:undefined,paperDoll:readPaperDoll,supplyFavors:()=>town?.snapshot?.supplyFavors?{open:openSupplyFavorPanel,waiting:waitingSupplyFavor()}:undefined,nearbyChat:()=>nearbyChat?.enabled()?()=>nearbyChat?.show():undefined,fieldGear:()=>{
 const field=pumpworks.gear()??[];
 const clothing=town?tailoringBagCards(town,()=>showTailoring(sewingHost,town,true),()=>showWorkshopCoat(sewingHost,town),()=>showCape(sewingHost,town),sewingDyeRoute)??[]:[];
 return [...field,...clothing,...(town?[mosswalkBootsCard(town),waterlinePinCard(town)]:soloFootwear().receipt?[soloBootsCard(soloFootwear,changeSoloBoots)]:[])];
},parcelJournal:()=>{
 if(!townMode)storyBookmark(springHost());
 offerTrailMap();
 parcel?.link('journal');
 tea?.link('journal');
 showSketchLink('journal');
 if(!townMode)moleLink({body,storage:morningStorage,open:openPanel,walk:goNamedDestination,sound:cue=>music.cue(cue)},false);
 if(!townMode)bestiaryLink(body,morningStorage,openPanel);
 showWorkshopDecor(true);
 if(!localHollow)return;
 if(qualified(morningStorage)){
  tidePinControl();
  const hearing=document.createElement('button'),here=session.room===MOONPOOL;
  hearing.type='button';hearing.className='destination';
  hearing.textContent=here?'Walk to Moon mica for a hearing':'Walk to Echo Cleft for a hearing';
  hearing.onclick=()=>here?goNamedDestination(MOONPOOL,MICA_SEAM.id):goNamedDestination('trail',ECHO_CLEFT.id);
  body.append(paragraph(pearlEarned(morningStorage)?
   'Counterclerk · Appeal upheld. Fit the pearl at your bench or try a rematch.':
   'Counterclerk · A crab in Moonpool has put a lien on the moon. Inspect Moon mica to appeal.'),hearing);
 }
 if(postMoth(morningStorage)!=='waiting'){
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='destination';
  const label=()=>toggle.textContent=scene.stampFollows?'Let Stamp rest at the office':'Invite Stamp to follow';
  label();toggle.onclick=()=>{
   if(!setPostMoth(morningStorage,!scene.stampFollows)){toggle.textContent='Could not save. Try again.';return;}
   refreshMoonpool();wakeRender();label();music.cue(scene.stampFollows?'paper-wings':'glass-west');
  };
  body.append(paragraph('Stamp · postal moth. Available for quiet walks. Excused from combat.'),toggle);
  const cap=capState(morningStorage);
  if(cap){
   const portrait=document.createElement('canvas');
   portrait.width=600;portrait.height=308;portrait.setAttribute('role','img');
   portrait.style.cssText='display:block;width:min(100%,300px);height:auto;margin:8px auto';
   const wear=document.createElement('button');wear.type='button';wear.className='destination';
   let shown:'stored'|'worn'=cap;
   const paint=()=>{
    const on=shown==='worn';
    portrait.setAttribute('aria-label',on?'Deputy Stamp in uniform':'Stamp off duty');
    const ctx=portrait.getContext('2d');
    if(ctx)stampPortrait(ctx,readRound(morningStorage)?.bag??null,on);
    wear.textContent=on?'Remove the deputy cap':'Wear the deputy cap';
   };
   wear.onclick=()=>{
    if(!changeCap(morningStorage,shown)){wear.textContent='Reopen Journal to check the cap';wear.disabled=true;return;}
    shown=shown==='worn'?'stored':'worn';paint();refreshMoonpool();wakeRender();music.cue('paper-wings');
   };
   body.append(portrait,wear);paint();
  }
 }
 localHollow.refresh();
 if(session.room===BRIAR_HOLLOW){
  const stock=pantry(morningStorage);
  for(const patch of patches){
   if(stock[fruitAt(patch)])continue;
   const pick=document.createElement('button');pick.type='button';pick.className='destination';
   pick.textContent='Forage · '+patch.name;
   pick.onclick=()=>scene.onFruit?.(patch);body.append(pick);
  }
 }
 if(!localHollow.victory)return;
 const entry=document.createElement('section');
 const title=document.createElement('h3');title.textContent='Briar Hollow · Bailiff defeated';
 const next=document.createElement('button');
 next.type='button';next.className='destination';
 const inside=session.room===BRIAR_HOLLOW;
 const target=localHollow.printed?MOSSWARD_POST:BRIAR_PRINT_STOP;
 next.textContent=inside?(localHollow.printed?'Walk to the wide-sweep post':'Walk to the leaf press'):'Walk to the Briar Hollow sign';
 next.onclick=()=>inside?goNamedDestination(BRIAR_HOLLOW,target.id,()=>{
  feedback.textContent=target===MOSSWARD_POST?'Choose Start Mossward drill when ready.':'Choose Pull woodland print when ready.';
 }):goNamedDestination('trail',INKWOOD_BRIAR_PATH.id);
 entry.append(title,paragraph(localHollow.printed?'Officially Outdoors · filed in Workshop prints.':'A leaf awaits your stamp at the woodland print press. No second duel required.'),
  paragraph(localHollow.mossward?'Mossward drill passed. Your Moonpool lamp grows flowers. The hedge has applied for desk duty.':scene.travelLens?'Take your belt lens to the wide-sweep post. Circle the Mossward and flash the flower.':'Optional drill · dodge the Mossward’s fan or bring a travel lens to catch the light.'),next);
 if(inside&&!localHollow.printed&&scene.travelLens){
  const post=document.createElement('button');
  post.type='button';post.className='destination';post.textContent='Walk to the wide-sweep post';
  post.onclick=()=>goNamedDestination(BRIAR_HOLLOW,MOSSWARD_POST.id);
  entry.append(post);
 }
 if(scene.guideInk)entry.append(paragraph('Loose-leaf guide · '+inkHint[scene.guideInk]));
 if(binding(morningStorage)){
  if(!scene.guideInk)entry.append(paragraph('Bind a tracking guide at the woodland press. Your original print stays at home.'));
  if(inside){
   const press=document.createElement('button');press.type='button';press.className='destination';
   press.textContent='Walk to the leaf press';press.onclick=()=>goNamedDestination(BRIAR_HOLLOW,BRIAR_PRINT_STOP.id,localBriarPress);
   entry.append(press);
  }
 }
 body.append(entry);
},
 parcelBench:()=>{cleft?.bench(atWorkshopBench());showWorkshopDecor(false);},fieldJournal:body=>{
 mountHousingJournal(body);
 if(!townMode)coastalJournal(body);
 const briarAwards=town?.snapshot?.quest.awarded;
 const score=briarScores.report(town?.snapshot?.playerId);
 if(score){
  const record=document.createElement('section');record.className='journal-ready-return';
  const heading=document.createElement('h3');heading.textContent='Briar Hollow · This session';
  record.append(heading,paragraph(score.summary+' · '+score.detail),paragraph(score.streak),paragraph(score.goal));
  const owner=town?.snapshot?.playerId;
  if(owner)caseJournal(record,witnessBook,owner,['square','workshop','trail',BRIAR_HOLLOW].includes(session.room)?
   id=>goNamedDestination('square',id):undefined);
  body.append(record);
 }
 const printOwned=ownsBriarPrint(briarAwards);
 const canWalkToPress=['square','workshop','trail',BRIAR_HOLLOW].some(room=>room===session.room);
 if(printOwned||wonBriarBout(briarAwards)){
  const entry=document.createElement('section');entry.className='journal-ready-return';entry.dataset.briarPrintJournal='';
  const name=document.createElement('h3');name.textContent=printOwned?BRIAR_PRINT.name:'Woodland print ready';
  entry.append(name);
  if(printOwned||canWalkToPress){
   const action=document.createElement('button');action.type='button';action.className='destination';
   action.textContent=printOwned?'Preview woodland print':'Walk to the woodland print press';
   action.onclick=printOwned?()=>previewFieldPrint('briar-print'):()=>goNamedDestination(BRIAR_HOLLOW,BRIAR_PRINT_STOP.id,()=>{
    feedback.textContent='At the print press. Choose Pull woodland print.';
   });
   entry.append(action);
  }else entry.append(paragraph('The press is below the safe posts in Briar Hollow.'));
  if(printOwned)body.append(entry);
  else body.insertBefore(entry,body.querySelector('[data-journal-guidance]'));
 }
 if(wonBriarBout(briarAwards)){
  const drill=document.createElement('section');
  drill.className='journal-ready-return';
  drill.dataset.mosswardJournal='';
  const title=document.createElement('h3');
  const passed=wonMosswardDrill(briarAwards);
  title.textContent=passed?'Mossward drill passed':'Mossward drill unlocked';
  drill.append(title);
  if(passed){
   const preview=document.createElement('button');
   preview.type='button';preview.className='destination';
   preview.textContent='Preview Mind the Sweep';
   preview.onclick=()=>previewFieldPrint('mossward-plaque');
   drill.append(preview);
  }else if(canWalkToPress){
   const action=document.createElement('button');
   action.type='button';action.className='destination';
   action.textContent='Walk to Mossward practice';
   action.onclick=()=>goNamedDestination(BRIAR_HOLLOW,MOSSWARD_POST.id,()=>{
    feedback.textContent='At the wide-sweep post. Choose Start Mossward drill when ready.';
   });
   drill.append(action);
  }
  body.append(drill);
 }
 const pond=town?.snapshot?.pondWatch;
 if(pond&&pond!=='unavailable'&&pond.recorded.length){
  const next=POND_WATCH_IDS.find(id=>!pond.recorded.includes(id));
  const entry=document.createElement('section');
  entry.className='journal-ready-return';
  entry.dataset.pondWatchJournal='';
  const heading=document.createElement('h3');heading.textContent='Pond Watch';
  const button=document.createElement('button');button.type='button';button.className='destination';
  button.textContent=next?'Walk to '+POND_WATCH[next].name:'Preview your pond print';
  button.onclick=next?()=>goNamedDestination('square',next):previewPondPrint;
  entry.append(heading,paragraph(pond.recorded.length+' of 3 observations saved.'),button);
  const route=next?undefined:pondChimeRoute();
  if(route){
   const chime=document.createElement('button');chime.type='button';chime.className='destination';
   chime.textContent=route.label;chime.onclick=route.walk;entry.append(chime);
  }
  body.append(entry);
 }
 if(town?.snapshot?.sharedPumpworks||!townMode){
  const directTrainingRoute=session.room==='square'||session.room==='workshop';
  refreshTraining=mountFieldTraining({
   body,solo:!townMode,read:()=>townMode?town?.fieldView?.state:pumpworks.current()??undefined,
   load:async()=>town?.loadField(),
   pipCompleted:()=>town?.snapshot?.workshop.commission.completedAt!=null,
   gaugeClaimed:()=>town?.snapshot?.collectorGaugeOwned===true||town?.depthsView?.progress.collectorClaim!=null,
   atBench:atTrainingBench,
   walkLabel:directTrainingRoute?'Walk to the training bench':'Open Places',
   walk:()=>directTrainingRoute?goNamedDestination('workshop','bench',()=>{
    workshop.showJournal();
    body.querySelector<HTMLElement>('[data-field-training] h3')?.focus();
   }):showPlaces(),
   change:async(action,revision)=>{
    if(!townMode)return pumpworks.train(action,revision);
    if(!town)return {message:'Waiting for town.'};
    await flushMovement(true);
    return town.sendField({kind:'station',action,revision,id:crypto.randomUUID()});
   },
  });
 }
 if(town?.snapshot?.sharedPumpworks){
  const inside=isLowerRoom(session.room);
  const report=lowerPumpworksJournal({
   view:town.depthsView??null,now:()=>town.serverNow(),load:()=>town.loadDepths(),room:session.room,
   position:{...session.position},stops:session.stops,
   focusReward:stop=>{
    const progress=town.depthsView?.room===session.room?town.depthsView.progress:null;
    showPlaces(readyGuardedChests(session.room,progress).some(chest=>chest.stop===stop)?stop:undefined);
   },
   returnLabel:inside?'Open route card':'Walk to the lower hatch',
   go:()=>{
    if(inside){showPlaces();return;}
    if(session.room==='pumpworks'){walkToPlace(DEPTHS_HATCH);return;}
    goNamedDestination('pumpworks',DEPTHS_HATCH.id,()=>walkToPlace(DEPTHS_HATCH));
   },
  });
  body.prepend(report.ready);
  body.append(report.card);
  if(town.snapshot.kilnScreenPattern&&!workshop.state.owned[KILN_SCREEN_ID]&&workshop.state.job?.recipe!==KILN_SCREEN_ID){
   const screen=document.createElement('section');
   screen.className='journal-ready-return';
   const heading=document.createElement('h3');
   heading.textContent='Kiln Patchwork Screen pattern learned';
   const action=document.createElement('button');
   action.type='button';action.className='destination';
   action.textContent=inside?'Open exit route':'Walk to the screen recipe';
   action.onclick=()=>inside?showLowerExitRoutes():goNamedDestination('workshop','bench',()=>workshop.showBench(KILN_SCREEN_ID));
   screen.append(heading,action);body.append(screen);
  }
  const annex=surveyAnnexJournal(town,()=>{
   if(session.room==='pumpworks-depths')showPlaces(ANNEX_STOPS.intake.id);
   else if(session.room==='pumpworks-sluice')showLowerExitRoutes();
   else if(session.room==='pumpworks')walkToPlace(DEPTHS_HATCH);
   else goNamedDestination('pumpworks',DEPTHS_HATCH.id,()=>walkToPlace(DEPTHS_HATCH));
  });
  if(annex)body.append(annex);
  const ration=currentLowerRecovery();
  if(ration){
   const card=document.createElement('section');
   card.className='journal-ready-return';
   card.dataset.lowerRecovery='';
   const heading=document.createElement('h3');heading.textContent=ration.stop.name;
   const route=document.createElement('button');route.type='button';route.className='destination';
   route.textContent=isLowerRoom(session.room)?'Open the recovery route':'Walk to the Lower Pumpworks hatch';
   route.onclick=()=>isLowerRoom(session.room)?showPlaces(
    currentLowerRecovery()?.room===session.room?LOWER_RECOVERY_STOP:
      session.room==='pumpworks-depths'?'depths-stairs-down':'depths-stairs-up',
   ):goNamedDestination('pumpworks',DEPTHS_HATCH.id,()=>walkToPlace(DEPTHS_HATCH));
   const item=recoveryName(ration.item);
   const detail=paragraph(ration.expired?'First aid moved your '+item+' to the lamplit landing.':
    'One '+item+' · '+(ration.room==='pumpworks-depths'?'Lower Pumpworks':'Lower sluice')+' · floor pickup until '+
    new Date(ration.expiresAt).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})+
    '. After that, collect it at the lamplit landing.');
   card.append(heading,detail,route);
   body.firstElementChild?.after(card);
  }
  const crew=crewJournal(town,()=>walkToRiverGauge('upstream'),()=>previewFieldPrint('river-crew-card'));
  if(crew)body.insertBefore(crew,town.snapshot?.riverCrew?.own==='ready'?body.querySelector('[data-journal-guidance]'):null);
  const alder=makeAlderCard(town,walkToAlderRack,arrangeAlderBirdBox);
  if(alder){
   if(readyAlderTitle(town.snapshot?.alderJoinery,town.serverNow()))body.insertBefore(alder,body.querySelector('[data-journal-guidance]'));
   else body.append(alder);
  }
 }
 pumpworks.journal(body,()=>{
  const state=pumpworks.current();
  if(state?.recovering){
   pumpworks.show(session.room==='lodging'?'bed':'bench');
   return;
  }
  if(isLowerRoom(session.room)){showPlaces();return;}
  const lost=state?.satchel==='at-pump';
  const expired=lost&&satchelExpired(state,town?.serverNow()??Date.now());
  if(!town&&lost){findSoloSatchel();return;}
  if(town&&lost){
   if(expired){goNamedDestination('pumpworks','pumpworks-bench');return;}
   if(session.room==='pumpworks')walkToSatchelShelf();
   else goNamedDestination('pumpworks','pumpworks-exit',walkToSatchelShelf);
   return;
  }
  if(session.room==='pumpworks'){
   const station=lost?(expired?'pumpworks-bench':LOST_PROPERTY_SHELF.id):
    state?.cleared?'pumpworks-report':state?.rod==='unissued'?'pumpworks-locker':'pumpworks-hopper';
   goNamedDestination('pumpworks',station);
  }else goNamedDestination('square',PUMPWORKS_DOOR.id);
 },print=>workshop.showJournal(print),
  ()=>isLowerRoom(session.room)?showPlaces():goNamedDestination('pumpworks',FORGE_STOP.id),
  isLowerRoom(session.room));
 if(town?.snapshot?.bridge.phase==='open'&&!isLowerRoom(session.room)){
  tideEntry(body,tideMarks(town.snapshot.quest.awarded),walkToTide,walkToBeach,()=>previewFieldPrint('quay-print'),
    session.room==='quay'?()=>goNamedDestination('workshop','bench'):undefined,!!town.snapshot.workshop.job,glassAction());
 }
 mossbank.journal(body);
 const dialUnlocked=town?.snapshot?.collectorGaugeOwned===true||town?.depthsView?.progress.collectorClaim!=null;
 const dial:CollectorDialSummary|undefined=town?.depthsView?.collectorDial??town?.snapshot?.collectorDial??
  (dialUnlocked?{status:'hunting',notes:0,nextAt:null}:undefined);
 if(dial){
  const entry=document.createElement('section');
  entry.className='depths-journal';
  entry.dataset.collectorDial='';
  const title=document.createElement('h3');
  title.textContent=COLLECTOR_DIAL.name;
  const art=document.createElement('img');
  art.src=COLLECTOR_DIAL.art;
  art.alt=COLLECTOR_DIAL.alt;
  const wait=dial.status==='hunting'&&dial.nextAt!==null?Math.max(0,dial.nextAt-(town?.serverNow()??Date.now())):0;
  const detail=dial.status==='owned'?
   (dial.route==='drop'?'Found in a Collector rematch.':'Recovered from five Collector notes.'):
   dial.status==='recovery-ready'?'Recover your dial at the Lower Pumpworks salvage tray.':
   dial.notes+' of '+GUARANTEED_WIN+' recovery notes. '+(wait?'Next chance in about '+salvageWaitLabel(wait).spoken+'.':'A rematch can drop the dial or add a recovery note.');
  entry.append(art,title,paragraph(detail));
  const odds=document.createElement('details');
  const oddsTitle=document.createElement('summary');
  oddsTitle.textContent='Personal drop · '+(DIAL_DROP_CHANCE*100)+'% chance';
  odds.append(oddsTitle,paragraph(
   'Only your own Collector rematch wins count. Other residents cannot take your drop. '+
   'After each eligible win, wait '+(DIAL_INTERVAL_MS/3_600_000)+' hours for the next chance. '+
   'Each miss earns one note. Exchange '+GUARANTEED_WIN+' notes at the salvage tray for the dial. You can own one.'
  ));
  entry.append(odds);
  entry.append(originLabel({quality:'rare',source:dial.status==='owned'&&dial.route==='recovery'?'Collector recovery notes':'Collector rematch'}));
  if(dial.status==='recovery-ready'&&session.room==='pumpworks-sluice'){
   const route=document.createElement('button');
   route.type='button';route.className='destination';route.textContent='Walk to the salvage tray';
   route.onclick=()=>walkToPlace(COLLECTOR_SALVAGE_TRAY);
   entry.append(route);
  }
  const snapshot=town?.snapshot,plot=snapshot?.plot;
  if(dial.status==='owned'&&plot&&snapshot?.playerId===plot.ownerId&&
     snapshot.homeKeepsakes===true&&session.room.startsWith('home')&&homePlotId===plot.id){
   const preview=document.createElement('button');preview.type='button';preview.className='destination';
   preview.textContent='Preview on the wall';
   preview.setAttribute('aria-label','Preview '+COLLECTOR_DIAL.name+' on the wall');
   preview.onclick=()=>{
    if(town?.snapshot?.playerId!==snapshot.playerId||homePlotId!==plot.id||!session.room.startsWith('home'))return;
    if(town?.retryAvailable){showPendingRequest();return;}
    townUI?.previewOwnKeepsake('collector-dial');
   };
   entry.append(preview);
  }
  body.append(entry);
 }
 const awardOwner=town?.snapshot;
 for(const item of [VALVE_HELMET,BRASS_VISOR]){
  if(!awardOwner?.headwear||!ownsHeadwear(awardOwner.headwear,item))continue;
  const inspect=document.createElement('button');
  inspect.type='button';inspect.className='destination';inspect.textContent=headwearName[item]+' · Open in Gear';
  inspect.onclick=()=>{
   const current=town?.snapshot;
   if(!town||current?.playerId!==awardOwner.playerId||!current.headwear||!ownsHeadwear(current.headwear,item))return;
   if(town.retryAvailable){showPendingRequest();return;}
   workshop.showHeadwear(item);
  };
  body.append(inspect);
 }
 const atOwnDisplay=!!awardOwner?.plot&&awardOwner.plot.ownerId===awardOwner.playerId&&
  awardOwner.homeKeepsakes===true&&session.room.startsWith('home')&&homePlotId===awardOwner.plot.id;
 if(town?.snapshot&&makerJournalReady){
  const card=document.createElement('section');
  card.className='journal-ready-return';
  card.dataset.marketJournal='';
  const heading=document.createElement('h3');
  heading.textContent='Makers’ ribbon ready';
  const action=document.createElement('button');
  action.type='button';action.className='destination';
  const downstairs=isLowerRoom(session.room);
  action.textContent=downstairs?'Open exit routes':'Walk to the Market Shelter';
  action.onclick=downstairs?showLowerExitRoutes:()=>walkToMarket();
  card.append(heading,action);
  body.insertBefore(card,body.querySelector('[data-journal-guidance]'));
 }
 const rewardBefore=atOwnDisplay?body.querySelector('[data-journal-guidance]')?.nextSibling??null:null;
 for(const {id,owned,item,marker,note} of [
  {id:'drainage-permit',owned:awardOwner?.surveyAnnex?.permit,item:DRAINAGE_PERMIT,marker:'drainagePermit',note:'Restored the Survey Annex.'},
  {id:'makers-ribbon',owned:ownsMakersRibbon(awardOwner?.quest.awarded),item:MAKERS_RIBBON,marker:'makersRibbon',note:'Earned at the Market Shelter.'},
  {id:'collector-gauge',owned:awardOwner?.collectorGaugeOwned,item:COLLECTOR_GAUGE,marker:'collectorKeepsake',note:'Lower Pumpworks cleared.'},
  {id:'archive-chart',owned:awardOwner?.archiveChartOwned,item:ARCHIVE_CHART,marker:'archiveKeepsake',note:'Recovered from the Flooded Archive.'},
  {id:'filter-mite-key',owned:awardOwner?.filterMiteKeyOwned,item:FILTER_MITE_KEY,marker:'filterMiteKeepsake',note:'Found in the Valve gallery.'},
 ] as const){
  if(!owned)continue;
  const reward=document.createElement('section');
  reward.className='depths-journal';
  reward.dataset[marker]='';
  const heading=document.createElement('h3');heading.textContent=item.name;
  const art=document.createElement('img');art.src=item.art;art.alt=item.alt;
  reward.append(art,heading,paragraph(atOwnDisplay?note:note+' Display it from the Journal inside your own home.'));
  const origin=itemOrigin(id);
  if(origin)reward.append(originLabel(origin));
  if(atOwnDisplay){
   const preview=document.createElement('button');
   preview.type='button';
   preview.className='destination';
   preview.textContent='Preview on the wall';
   preview.setAttribute('aria-label','Preview '+item.name+' on the wall');
   preview.onclick=()=>{
    if(town?.snapshot?.playerId!==awardOwner.playerId||homePlotId!==awardOwner.plot?.id||!session.room.startsWith('home'))return;
    if(town?.retryAvailable){showPendingRequest();return;}
    townUI?.previewOwnKeepsake(id);
   };
   reward.append(preview);
  }
  body.insertBefore(reward,rewardBefore);
 }
 const inDepths=isLowerRoom(session.room);
 const practiced=town?.fieldView?.playerId===awardOwner?.playerId?town?.fieldView?.state:undefined;
 const garmentPractice=awardOwner?.tailoring?.practiceMarks;
 if((practiced&&practiced.rod!=='unissued')||garmentPractice){
  const notes=document.createElement('details');
  notes.className='journal-progress';
  const heading=document.createElement('summary');
  heading.textContent='Trade practice';
  notes.append(heading,paragraph(tradePracticeLabel('smithing',practiced?.tradePractice)),
   paragraph(tradePracticeLabel('tailoring',practiced?.tradePractice,garmentPractice)),
   tradePracticeGuide('smithing',practiced?.tradePractice),
   tradePracticeGuide('tailoring',practiced?.tradePractice,garmentPractice));
  if(practiced)notes.append(tradeTitles(body,practiced.tradePractice,garmentPractice));
  body.append(notes);
 }
 if(town&&session.room==='hidden-valley'){
  refreshCiderJournal=showCiderJournal(body,ciderJournalState,()=>goNamedDestination('hidden-valley',VALLEY_PRINT_STOP_ID));
 }
 if(town)sewingJournal(body,town,inDepths?showPlaces:()=>goNamedDestination('workshop',SEWING_TABLE.id,()=>{
  if(town.fieldView?.state.fieldDressing?.phase==='working')pumpworks.show('sewing-table',true);
  else activate(SEWING_TABLE);
 }),
  inDepths?'Open Places':'Walk to sewing table');
 refreshValleyJournal=valleyGraftJournal(body,()=>town?town.snapshot?.valleyGraft??null:localGraft(),
  inDepths?showPlaces:()=>goNamedDestination('hidden-valley',VALLEY_GRAFT_STOP_ID),
  town?.serverNow,inDepths?'Open Places':'Walk to the grafting house',
  ()=>ownsFirstPressing(town?.snapshot?.quest.awarded),
  town&&!inDepths?()=>goNamedDestination('hidden-valley',VALLEY_PRINT_STOP_ID):undefined);
},inkmint:inkmintForJournal,nurseryPlant:nurseryPlantForBag,townHeadwear:()=>town?.snapshot?.headwear,recentFieldNotes:()=>fieldNotes.read(townMode?town?.snapshot?.playerId??null:fieldNoteOwner),river:{read:()=>town?readSharedRiver():riverSurvey,walk:()=>goNamedDestination('square','commons-riverwalk')},
 savedMarigold:!town?(earned)=>{
  if(earned===printRights.marigold)return;
  printRights.marigold=earned;
  refreshWorkshopPrint();
 }:undefined,
 prints:!town?{visit:()=>goNamedDestination('workshop',WORKSHOP_PRINT_STOP.id,()=>{
  if(workshopPrint&&session.room==='workshop'&&session.canInspect(WORKSHOP_PRINT_STOP)){
   feedback.textContent=WORKSHOP_PRINTS[workshopPrint].name+' · Inspect the print to choose a frame.';
  }
 }),earned:()=>earnedWorkshopPrints(riverSurvey,printRights),selected:()=>workshopPrint,choose:print=>{
  try{
   const saved=setWorkshopPrint(localStorage,print,printRights);
   refreshWorkshopPrint();
   return saved;
  }catch{return false;}
 }}:undefined,wardrobe:companyMode?()=>({clothes:true,label:outfitName(scene.outfits.get(scene.residentId)??dressSet('plain')),open:()=>openWardrobe()}):showBrowserResident?()=>({clothes:true,label:soloOutfitLabel(),open:()=>openWardrobe(),editResident:showBrowserResident}):undefined,orchard:()=>orchardAvailable()?orchardUI.state:undefined,orchardWalk:()=>goNamedDestination('square',orchardTable.id),walkToOrchardBranch:(id:BranchId)=>{const stop=ORCHARD_STOPS.find(site=>orchardBranchFromStop(site.id)===id);if(stop)goNamedDestination('square',stop.id);},cue:music.cue,outings:()=>outingUI.show(),pondWatch:townMode?undefined:()=>goNamedDestination('square','commons-pond'),pondTrip:resumePondWatchTrip,woodlandTrip:()=>outingUI.benchTrip(),walkToWorkshop:()=>goNamedDestination('square','workshop'),readyWork:paintJournalReady,materialRoute:{depot:(id,arrive)=>goNamedDestination('square',id,arrive),bench:()=>goNamedDestination('workshop','bench'),
 furnishing:(target,recipe)=>{
  const back=()=>goNamedDestination('workshop','bench',()=>workshop.showBench(recipe));
  if(target==='cafe')goNamedDestination('square','cafe',()=>cafeUI?.show(back));
  else if(target==='nella'||target==='saw')goNamedDestination('square','carpentry-desk',()=>carpentryUI?.showDesk(back));
  else if(target==='pine')goNamedDestination('square','pine-crooked',()=>carpentryUI?.showPine('crooked',back));
  else goNamedDestination('garden','garden-beds',()=>gardenUI?.showBeds(back,'marigold'));
 }},
 atStation:id=>session.nearby()?.id===id,
 viewNook:spot=>{
  if(session.room!=='workshop'||!routeAvailable())return;
  const owner=town?.snapshot?.playerId;
  closePanel();
  // Leave room for the player to see the object and its neighbor.
  const target={x:spot.x+1.45,y:spot.y+.75};
  if(!session.walk(target)&&Math.hypot(session.position.x-target.x,session.position.y-target.y)>.3){
   feedback.textContent='Choose a clear spot next to the furniture.';return;
  }
  const back=document.createElement('button');
  back.type='button';back.className='resume-thread';back.dataset.planterWalk='bench';
  back.textContent='Back to the work bench';
  back.onclick=()=>{
   if(back.isConnected&&session.room==='workshop'&&owner===town?.snapshot?.playerId)
    goNamedDestination('workshop','bench');
  };
  feedback.replaceChildren(back);focusWorld();
 },
 walkToPlanter:arrive=>goNamedDestination('workshop','bench',arrive),
 walkToStarter:target=>target==='bench'?goNamedDestination('workshop','bench'):goNamedDestination('square',target),owner:()=>town?.snapshot?.playerId??'local',rig:()=>scene.residentId,commission:()=>commissionUI?.showPip(),finishing:()=>carpentryUI?.showRack(),carpentry:()=>carpentryUI?.showDesk(),garden:()=>gardenUI?.showBeds(),walkToStudy:(id:SurveyId)=>goNamedDestination('square','survey-'+id),walkToCafe:()=>goNamedDestination('square','cafe'),walkToAllotment:()=>goNamedDestination('garden','garden-beds'),open:openPanel,body,feedback:message=>feedback.textContent=message,inside:()=>session.room==='workshop',changed:()=>{scene.refreshDecorations();scene.refreshGarden();scene.refreshCarpentry();cafeUI?.refresh();paintCafeFront();gardenUI?.refresh();carpentryUI?.refresh();commissionUI?.refresh();},...(town?{cafeParcels:()=>showCafeParcelNote({open:openPanel,body,walk:()=>goNamedDestination('square','cafe')},town),objective:()=>currentObjective(),kitUse:()=>town.snapshot&&town.snapshot.bridge.contributed>=town.snapshot.bridge.target?'Bridge funding is complete. Save ordinary kits for housing: '+PLOT_CLAIM_KITS+' to claim, '+PLOT_UPGRADE_KITS+' more to expand.':'Bring a finished ordinary kit to the collecting bridge committee.',teaching:()=>townUI?.showLesson(),discoveries:()=>townUI?.showTrail(),returns:()=>town?.snapshot&&townUI?.showReturns(previousVisit(town.snapshot.playerId)),yard:yardBagAction,homeAvailable:()=>session.room.startsWith('home'),home:()=>{if(session.room.startsWith('home'))townUI?.showPlots(homePlotId);else feedback.textContent='Enter a house to arrange or inspect its furnishings.';}}:{})},remoteWorkshop);
const atCafe=()=>session.room==='square'&&Math.hypot(session.position.x-30,session.position.y-22)<=1.4;
function openSupplyFavorPanel(){
 if(!town)return;
 const at=atCafe(),inDepths=isLowerRoom(session.room);
 supplyFavorPanel=showSupplyFavors({
  open:openPanel,body,atShelf:atCafe,back:()=>at?snackShelfUI?.show():personalTool('journal'),
  backLabel:at?'Back to café parcel shelf':'Back to Journal',
  walk:()=>inDepths?showPlaces():goNamedDestination('square','cafe',openSupplyFavorPanel),
  walkLabel:inDepths?'Open Places':'Walk to café shelf',
 },town);
}
if(town)snackShelfUI=new SnackShelfUI({open:openPanel,body,canUse:atCafe,counter:()=>cafeUI?.show(),materials:openSupplyFavorPanel},town);
cafeUI=new CafeUI({open:openPanel,body,owner:()=>town?.snapshot?.playerId??'local',rig:()=>scene.residentId,headwear:()=>scene.headwear,canUse:atCafe,parcelShelf:snackShelfUI?()=>snackShelfUI?.show():undefined,project:()=>town?.snapshot?.cafe,shared:townMode,bag:received=>workshop.showInventory(false,received?'teapot':undefined),garden:()=>goNamedDestination('square','allotment'),feedback:message=>feedback.textContent=message},workshop);
const canMakeTrellis=()=>!!town&&ownsFirstPressing(town.snapshot?.quest.awarded);
gardenUI=new GardenUI({open:openPanel,body,canMakeTrellis,
 visitTrellis:()=>goNamedDestination('workshop','bench',()=>workshop.showBench(TRELLIS_ID)),
 wren:()=>scene.gardenVisitor,
 replacePlantReceipt:(previous,next)=>{
  if(session.room==='garden'&&!panel.open&&feedback.textContent===previous)feedback.textContent=next;
 },
 showFlowerPrint:townMode?undefined:()=>workshop.showJournal('marigold'),feedback:message=>feedback.textContent=message,shared:townMode,owner:()=>town?.snapshot?.playerId??'local',publicState:()=>town?.snapshot?.gardenTown,changed:()=>{scene.refreshGarden();refreshMenuFrame(2);unlockWorld();},canUse:action=>gardenActionLocations(action).some(location=>{const stop=worlds[location.room].stops.find(s=>s.id===location.stopId);return session.room===location.room&&!!stop&&Math.hypot(session.position.x-stop.point.x,session.position.y-stop.point.y)<=1.4;}),go:goNamedDestination,accepted:action=>{if(action.action==='plant')scene.playGardenAction('sow');else if(action.action==='harvest')scene.playGardenAction('harvest');else if(action.action==='observe'){
   scene.playGardenAction('inspect');
   if(scene.gardenVisitor)music.cue('garden-wren');
  }}},workshop);
scene.ordinaryJob=()=>workshop.confirmedBenchJob();
scene.benchState=()=>workshop.confirmedBenchState();
const BENCH_WAITING='Your bench is working. Check Journal.';
scene.workshopFinished=nearby=>{
 if(nearby)music.cue('gear-mesh');
 if(feedback.textContent===BENCH_WAITING)feedback.textContent='Work ready. Collect at the bench. The owl is on break.';
};
scene.sewingDeadline=()=>fieldSewingOrder(town?.fieldView?.state)?.readyAt??sewingJob(town?.snapshot?.tailoring)?.readyAt;
if(!townMode){
 scene.workshopRug=rugs.read;
 scene.fineRug=id=>(id==='shuttle'||id==='orchard'||id==='burrow')&&threadQuality(morningStorage,id)===2;
}
function frameRights(){
 return {postmark:postmarked(morningStorage),bailiff:printRights.bailiff,nightShift:printRights.nightShift,making:skillLevel(workshop.state.skills.making)};
}
function refreshFrame(){
 scene.setPrintTrim(currentFrame(morningStorage,frameRights()));
}
if(!townMode){
 refreshFrame();
 window.addEventListener('storage',event=>{
  if(event.key===FRAME_KEY||event.key===postmarkKey||event.key===null){refreshWorkshopPrint();refreshFrame();wakeRender();}
 });
}
scene.gardenState=()=>workshop.state.garden;scene.gardenNow=()=>workshop.gardenClock();scene.welcomeCredits=()=>townMode?(town?.snapshot?.gardenTown?.credits??0):Math.min(6,workshop.state.garden?.requests??0);
function currentNoticeboard():NoticeboardState|undefined{if(town)return town.snapshot?.noticeboard;const s=workshop.state.carpentry;return s.recorded<6?{...createNoticeboard(),credits:s.recorded}:settleNoticeboard({credits:6,phase:'installing',startedAt:s.sixthRecordAt,readyAt:s.sixthRecordAt!+24*3600_000,openedAt:null},Math.max(workshop.gardenClock(),s.sixthRecordAt!));}
carpentryUI=new CarpentryUI({open:openPanel,body,feedback:message=>feedback.textContent=message,shared:townMode,owner:()=>town?.snapshot?.playerId??'local',publicState:currentNoticeboard,changed:()=>{scene.refreshCarpentry();refreshMenuFrame(2);unlockWorld();},canUse:action=>carpentryActionLocations(action).some(location=>{const stop=worlds[location.room].stops.find(s=>s.id===location.stopId);return session.room===location.room&&!!stop&&Math.hypot(session.position.x-stop.point.x,session.position.y-stop.point.y)<=1.4;}),go:goNamedDestination,accepted:action=>{if(action.action==='gather-pine')scene.playCarpentryAction('saw');else if(action.action==='start-easel'||action.action==='claim-easel')scene.playCarpentryAction('finish');else if(action.action==='deliver-hamper')scene.playCarpentryAction('deliver');for(const ms of [250,500])window.setTimeout(()=>refreshMenuFrame(2),ms);}},workshop);
commissionUI=new CommissionUI({open:openPanel,body,feedback:message=>feedback.textContent=message,changed:()=>{scene.refreshDecorations();refreshMenuFrame(2);unlockWorld();},owner:()=>town?.snapshot?.playerId??'local',shared:townMode,styles:()=>town?town.snapshot?.commissionTown?.styles:workshop.state.commission.published?[{ownerId:'local',ownerName:'Your local resident',motif:workshop.state.commission.motif}]:[],canUse:action=>{const location=commissionLocation(action),stop=worlds[location.room].stops.find(s=>s.id===location.stopId);return session.room===location.room&&!!stop&&Math.hypot(session.position.x-stop.point.x,session.position.y-stop.point.y)<=1.4;},go:goNamedDestination},workshop);
scene.carpentryState=()=>workshop.state.carpentry;scene.noticeboardState=currentNoticeboard;
// Render only the same settled personal stock the collection panel can use.
scene.depotStock=resource=>(town?town.snapshot?.workshop:workshop.state)?.nodes[resource].stock;
scene.starterDepot=resource=>{
 const state=town?.snapshot?.workshop??(!town?workshop.state:null);
 return !!state&&!state.stats.plantersCrafted&&!state.job&&state.inventory[resource]<RECIPES.planter.cost[resource];
};

function routeAvailable(){
 if(resting()||sharedBedResting()||morningWriting){feedback.textContent=morningWriting?'Saving your room…':'Get up before walking.';return false;}
 if(town?.isSaving){feedback.textContent='Finish confirming the current change before walking.';return false;}
 if(town&&(town.retryAvailable||needResync||transitionBusy||!town.snapshot)){showPendingRequest('Confirm your current location or pending request before walking.');return false;}
 if(gardenUI?.isSaving||carpentryUI?.isSaving||commissionUI?.isSaving){feedback.textContent='Finish confirming the current change before walking.';return false;}
 return true;
}
function yardBagAction(){
 if(!town?.snapshot?.housing||isLowerRoom(session.room)||session.room==='lodging')return;
 const owner=town.snapshot.playerId;
 return (prop:PropId)=>{
  if(!town?.snapshot||town.snapshot.playerId!==owner)return;
  const open=()=>{if(town?.snapshot?.playerId===owner)townUI?.showYard(prop);};
  if(session.room.startsWith('home')&&homePlotId===town.snapshot.plot?.id){if(routeAvailable())open();return;}
  goNamedDestination('square','plot',open);
 };
}
function walkToPostBank(){
 goNamedDestination('square','trail-gate',()=>{
  feedback.textContent='Follow the bank left. Pause by the envelope on the boat.';
 });
}
function goNamedDestination(room:Room,stopId:string|null,arrive?:()=>void){
 if(!routeAvailable())return;closePanel();placeWalk=null;
 const pearl=!townMode&&session.room===MOONPOOL&&room==='workshop'&&stopId==='bench'&&pearlEarned(morningStorage)&&readLamp(morningStorage)?.cut!=='pearl';
 namedWalk={room,stopId,pearl,startedRoom:'',owner:town?.snapshot?.playerId??'local',arrive};followNamedWalk();
}
function followNamedWalk(){
 if(!namedWalk||!ready||!scene.roomReady||panel.open||session.locked||transitionBusy||townMode&&(!town?.snapshot||needResync||contextKey(session.room,homePlotId)!==confirmedContext))return;
 if(namedWalk.owner!==(town?.snapshot?.playerId??'local')){namedWalk=null;return;}
 if(namedWalk.startedRoom===session.room)return;
 const target=namedWalk;
 // A room itself can be the destination. Stop on the ordinary arrival
 // tile, without depending on optional furniture or opening another panel.
 if(target.room===session.room&&target.stopId===null){
  namedWalk=null;target.arrive?.();return;
 }
 const fromInkwoodSide=session.room===MOONPOOL||session.room==='glasshouse'||session.room===BRIAR_HOLLOW||(townMode&&session.room==='mossbank');
 const toNursery=target.room==='glasshouse',toMossbank=townMode&&(target.room==='mossbank'||target.room==='quay'),toBriar=townMode&&target.room===BRIAR_HOLLOW;
 const toPumpworks=target.room==='pumpworks'&&(!townMode||town?.snapshot?.sharedPumpworks===true);
 const toValley=target.room==='hidden-valley'&&mossbankSurvey?.finished===true;
 const squarePortal=toValley?(townMode?'trail-gate':MOSSBANK_ROAD.id):toPumpworks?PUMPWORKS_DOOR.id:target.room==='garden'?'allotment':target.room==='workshop'?'workshop':toNursery||toMossbank||toBriar||target.room==='trail'?'trail-gate':null;
 const stop=session.room===target.room?session.stops.find(s=>s.id===target.stopId)
  :session.room.startsWith('home')?session.stops.find(s=>s.id==='home-door')
  :session.room==='neighborhood'?session.stops.find(s=>s.id==='neighborhood-exit')
  :session.room==='square'?session.stops.find(s=>s.id===squarePortal)
  :session.room==='trail'&&toNursery?INKWOOD_GLASSHOUSE
  :session.room==='trail'&&toBriar?INKWOOD_BRIAR_PATH
  :session.room==='trail'&&(toMossbank||toValley)?INKWOOD_MOSSBANK_ROAD
  :session.room==='mossbank'&&target.room==='quay'?session.stops.find(stop=>stop.id===QUAY_ROAD.id)
  :session.room==='mossbank'&&toValley?session.stops.find(stop=>stop.id===MOSSBANK_VALLEY_ROAD.id)
  :session.stops.find(s=>s.transition===(fromInkwoodSide?'trail':session.room==='quay'||session.room==='hidden-valley'?'mossbank':'square'));
 if(!stop){namedWalk=null;feedback.textContent='That route could not be reached. Choose a clear nearby destination.';return;}
 if(Math.hypot(session.position.x-stop.point.x,session.position.y-stop.point.y)<=1.25){
  finishNamedArrival(stop);return;
 }
 if(!session.approach(stop.id)){namedWalk=null;feedback.textContent='That route could not be reached. Choose a clear nearby destination.';return;}
 target.startedRoom=session.room;target.legName=stop.name;
 if(target.pearl){
  const leg=session.room===MOONPOOL?'Out through Echo Cleft':session.room==='trail'?'South to the bridge':session.room==='square'?'Take the post road to the workshop':'Almost at the work bench';
  feedback.textContent='Clerk’s pearl · '+leg+'.';
 }else feedback.textContent='Walking to '+stop.name+'.';
}
// A short final stride can land between movement broadcasts. The panel
// must not promise a usable bench until the server also sees us in range.
async function confirmBenchArrival(stop:Stop,open:()=>void){
 const owner=town?.snapshot?.playerId,epoch=movementEpoch;
 if(!owner||needResync||transitionBusy)return;
 transitionBusy=true;
 session.lock(true);
 try{
  await flushMovement(true);
 }catch{
  // flushMovement owns the reconnect and any authoritative correction.
  return;
 }finally{
  transitionBusy=false;
  unlockWorld();
 }
 if(epoch!==movementEpoch||owner!==town?.snapshot?.playerId||needResync||panel.open||
    document.hidden||session.locked||session.room!=='workshop'||!session.canInspect(stop))return;
 open();
}
function finishNamedArrival(stop:Stop){
 const target=namedWalk?.room===session.room&&namedWalk.stopId===stop.id?namedWalk:null;
 if(target)namedWalk=null;
 const open=target?.arrive??(()=>activate(stop));
 if(town&&session.room==='workshop'&&stop.id==='bench'){
  void confirmBenchArrival(stop,open);
  return;
 }
 open();
}
const pumpworksExitLabel='Return to Willow meadow';
function homeReadingAction(stop?:Stop){
 return stop?.id===HOME_GUESTBOOK_STOP.id?'Open guestbook':
  stop?.id===SUNROOM_NOTEBOOK.id?'Read sunroom notebook':
  stop?.id===WORKSHOP_LODGE_BOARD.id?'Read drafting board':undefined;
}
function lowerChestAction(claim:LowerClaim,collected:boolean){
 const {name}=LOWER_LOOT[claim];
 return collected?name+' collected':'Open '+name;
}
// A stream loss can leave a player beside a hostile patrol. Never set off
// again until they choose to. Re-resolve the stop against the fresh room.
function offerInterruptedWalk(stop:Stop){
 const epoch=movementEpoch;
 const button=document.createElement('button');
 button.type='button';button.className='resume-thread';
 button.dataset.resumePlace=stop.id;
 button.textContent='Resume · '+stop.name;
 button.onclick=()=>{
  if(!button.isConnected||panel.open||needResync||session.locked)return;
  const current=session.stops.find(s=>s.id===stop.id);
  if(epoch!==movementEpoch||!current||session.snapshot().walking){
   feedback.textContent='Choose a fresh route in Places.';
   return;
  }
  walkToPlace(current);
 };
 feedback.replaceChildren(button);
}
function placeArrival(stop:Stop){
 if(!townMode&&stop.id===LOST_PROPERTY_SHELF.id&&pumpworks.current()?.satchel==='at-pump'){
  pumpworks.show('cache');return;
 }
 if(stop.id===LOWER_RECOVERY_STOP){feedback.textContent='At your pickup. Choose Recover '+recoveryName(currentLowerRecovery()?.item??'oatcake')+'.';return;}
 stop=resolvedStop(stop);if(stop.id==='home-door'&&stop.transition==='neighborhood'){feedback.textContent='At the front door. Choose Enter street.';return;}
 if(stop.id===BEACH.id&&session.room==='quay'){shoreWelcome();return;}
 if(stop.id==='lodging-door'){feedback.textContent='At the boarding house. Choose Enter lodging.';return;}
 if(stop.id==='lodging-exit'){feedback.textContent='At the door. Choose Step outside.';return;}
 if(stop.id==='depths-spillway'&&town?.depthsView&&!town.depthsView.progress.collectorCleared){
  feedback.textContent='Collector ahead. Brace lunges. Step out of pressure rings.';
  return;
 }
 if(stop.id==='pumpworks-exit'){feedback.textContent='You’re at the exit to Willow meadow.';return;}
 if(stop.id===BRIAR_PRACTICE_POST.id){
  feedback.textContent='At the practice post. Choose '+briarPostAction()+'.';
  return;
 }
 if(homeReadingAction(stop)){feedback.textContent='At the '+stop.name.toLowerCase()+'.';return;}
 const claim=lowerClaimByStop.get(stop.id);
 if(claim){
  const collected=!!town?.depthsView?.progress[LOWER_LOOT[claim].field];
  feedback.textContent=collected?lowerChestAction(claim,true)+'.':'At '+stop.name+'. Choose '+lowerChestAction(claim,false)+'.';
  return;
 }
 const depthsAction=lowerTransitionLabel(stop);
 if(stop.id===COLLECTOR_SALVAGE_TRAY.id){feedback.textContent=salvageTrayText();return;}
 if(stop.id===COLLECTOR_BELL.id||depthsAction){feedback.textContent=stop.text;return;}
 if(stop.id===picnicStop.id){feedback.textContent='Picnic orchestra · Stand on the gold board to play.';return;}
 const next=stop.id==='trail-gate'&&!scene.bridgeRestored?'Inspect the bridge committee':stop.transition?'Enter':'Inspect';
 feedback.textContent='At '+stop.name+'. Choose '+next+'.';
}
function findSoloSatchel(){
 const state=pumpworks.current();
 if(townMode||state?.recovering||state?.satchel!=='at-pump')return;
 if(satchelExpired(state,Date.now())){goNamedDestination('pumpworks','pumpworks-bench');return;}
 if(session.room==='pumpworks')walkToSatchelShelf();
 else goNamedDestination('pumpworks',null,walkToSatchelShelf);
}
function walkToSatchelShelf(){
 if(!routeAvailable())return;
 const state=pumpworks.current();
 if(state?.satchel!=='at-pump')return;
 if(satchelExpired(state,town?.serverNow()??Date.now())){goNamedDestination('pumpworks','pumpworks-bench');return;}
 const path=satchelShelfPath(session.position);
 if(!path){feedback.textContent='Move back to the footbridge or down to the lower walkway to reach the shelf.';closePanel();return;}
 walkToPlace(LOST_PROPERTY_SHELF,path);
}
function walkToPlace(stop:Stop,path?:readonly Point[]){
 if(!routeAvailable())return;
 if(stop.id===LOWER_RECOVERY_STOP){
  const site=currentLowerRecovery();
  if(!site||site.room!==session.room||Math.hypot(site.stop.point.x-stop.point.x,site.stop.point.y-stop.point.y)>.01){
   feedback.textContent='The pickup changed. Check your Journal.';
   closePanel();return;
  }
 }
 if(stop.id==='residential-gate'&&town){void enterNeighborhood(town.snapshot?.plot?addressForPlot(town.snapshot.plot.id).block:'1');return;}
 if(session.room==='neighborhood'&&districtId&&stop.id.startsWith(HOME_SITE_PREFIX)&&town){const id=plotAtAddress(districtId,Number(stop.id.slice(HOME_SITE_PREFIX.length)));if(town.snapshot?.plots.some(p=>p.id===id)){void enterHome(id);return;}}
 closePanel();namedWalk=null;
 const owner=town?.snapshot?.playerId??'local',room=session.room;
 // Interaction ranges overlap: arrival must agree with the Inspect target.
 if(session.nearby()?.id===stop.id&&Math.hypot(session.position.x-stop.point.x,session.position.y-stop.point.y)<=1.25){placeArrival(stop);return;}
 if(session.room==='pumpworks-depths'&&stop.id==='depths-stairs-down'){
  path=routeToLowerSluice(session.position,stop.point,town?.depthsView?.progress);
  if(!path.length){feedback.textContent='Move out of the chamber to find a clear route to the lower stairs.';return;}
 }
 if(!(path?session.walkPath(path):session.walk(stop.standAt??stop.point))){feedback.textContent='That route could not be reached. Choose a clear nearby destination.';return;}
 placeWalk={room,stopId:stop.id,owner,retried:!!path};feedback.textContent='Walking to '+stop.name+'.';
}
function canStopAssistedWalk() {
 return !!(namedWalk || placeWalk) && !session.locked && !panel.open && !transitionBusy && scene.roomReady;
}
function stopAssistedWalk() {
 if (!canStopAssistedWalk()) return false;
 namedWalk = null;
 placeWalk = null;
 session.stop();
 stopWalkButton.hidden = true;
 feedback.textContent = 'Walk stopped. Tap the ground or choose another place.';
 focusWorld();
 return true;
}
stopWalkButton.addEventListener('click', stopAssistedWalk);
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && !event.repeat && !event.defaultPrevented && stopAssistedWalk()) event.preventDefault();
});
function paintPlaceArrival(){
 if(!placeWalk||(townMode&&needResync))return;
 if(placeWalk.room!==session.room||placeWalk.owner!==(town?.snapshot?.playerId??'local')){placeWalk=null;return;}
 if(session.snapshot().walking)return;
 const stop=session.stops.find(s=>s.id===placeWalk!.stopId);placeWalk=null;
 if(stop&&session.nearby()?.id===stop.id&&Math.hypot(session.position.x-stop.point.x,session.position.y-stop.point.y)<=1.25)placeArrival(stop);
 else feedback.textContent='The walk stopped before the destination. Choose a clear nearby stop.';
}
let pendingHomeOpening:{playerId:string;plotId:string;instance:string|undefined}|undefined;
function paintHomeOpening(){
 const pending=pendingHomeOpening,snapshot=town?.snapshot;
 if(!pending)return;
 if(!snapshot||snapshot.playerId!==pending.playerId||snapshot.serverInstance!==pending.instance){
  pendingHomeOpening=undefined;return;
 }
 if(panel.open||needResync||transitionBusy||homePlotId!==pending.plotId||!session.room.startsWith('home'))return;
 if(scene.playHomeOpening()){
  pendingHomeOpening=undefined;
  feedback.textContent='The keys are yours. The committee left before cleanup.';
  music.cue('craft');
 }
}
if(town){townUI=new TownUI({room:()=>session.room,
 homeFinished:plotId=>{
  const snapshot=town.snapshot;
  if(snapshot)pendingHomeOpening={plotId,playerId:snapshot.playerId,instance:snapshot.serverInstance};
 },
 atGuestbook:()=>session.nearby()?.id===HOME_GUESTBOOK_STOP.id,
 walkGuestbook:()=>{
  const target=homePlotId;
  if(target&&session.room.startsWith('home'))goNamedDestination(session.room,HOME_GUESTBOOK_STOP.id,()=>townUI?.showGuestbook(target));
 },showEquipment:()=>workshop.showHeadwear(INKWOOD_HOOD),open:openPanel,body,feedback:message=>feedback.textContent=message,changed:()=>scene.refreshDecorations(),go:goNamedDestination,enterHome,enterNeighborhood,enterTrail:()=>{if(!town.snapshot?.bridge.restored){feedback.textContent='The bridge is still under inspection.';return;}if(session.room!=='square'){feedback.textContent='You are already beyond the town bridge. Use Places for the local landmarks.';return;}closePanel();const gate=worlds.square.stops.find(stop=>stop.id==='trail-gate')!;session.point(gate.point);feedback.textContent='Walking into Inkwood trail.';}},town);const residentButton=document.querySelector<HTMLButtonElement>('#resident')!;
 if(companyMode){
  residentButton.textContent='Atlas';
  residentButton.setAttribute('aria-label','Atlas & adventures');
  residentButton.addEventListener('click',()=>atlas());
 }else residentButton.addEventListener('click',()=>void townUI!.showLogin(()=>closePanel()));}
scene.letterboxMotif=()=>session.room.startsWith('home')?town?.snapshot?.plots.find(plot=>plot.id===homePlotId)?.letterboxMotif??null:workshop.state.commission.motif;
scene.tenantRuling=()=>planterTenant(town?.snapshot?.playerId??'local',workshop.state);
scene.tenantGreeting=()=>{
 const ruling=scene.tenantRuling?.();
 if(!ruling)return;
 feedback.textContent=ruling.story;
 music.cue('paper-wings');wakeRender();
};
scene.decorations=()=>{if(!session.room.startsWith('home'))return workshop.state.placements;const plot=town?.snapshot?.plots.find(plot=>plot.id===homePlotId);return plot?homeDisplay(plot):{};};
function openWardrobe(tub=false){
 const id=townMode?town?.snapshot?.playerId:scene.residentId;
 if((townMode&&!companyMode)||!id)return;
 openPanel('Wardrobe');
 void wardrobe(body,id,(dress,wornChanged)=>{
  if(townMode&&town?.snapshot?.playerId!==id)return;
  scene.outfits.set(townMode?id:scene.residentId,dress);
  closePanel();focusWorld();feedback.textContent=wornChanged?outfitName(dress)+' · Outfit saved.':'Private looks saved. Still wearing '+outfitName(dress)+'.';
 },tub,!townMode,scene.portrait);
}
function personalTool(tool:'bag'|'journal'|'equipment'){
 if(town?.retryAvailable){showPendingRequest();return;}
 if(tool==='bag')workshop.showInventory();
 else if(tool==='equipment')workshop.showEquipment();
 else workshop.showJournal();
}
document.querySelector('#bag')!.addEventListener('click',()=>personalTool('bag'));
journalButton.addEventListener('click',()=>personalTool('journal'));
window.addEventListener('keydown',event=>{if(event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||panel.open||transitionBusy||!!town&&needResync)return;const target=event.target;if(target instanceof HTMLElement&&target.closest('input,textarea,select,button,summary,[contenteditable]'))return;const key=event.key.toLowerCase();if(key==='b'||key==='j'||key==='c'){event.preventDefault();personalTool(key==='c'?'equipment':key==='b'?'bag':'journal');}});
const briarControls=new BriarControls(document.querySelector('#briar-controls')!,{
 printed:hasLeaf,
 walk:target=>{
  const stop={post:BRIAR_PRACTICE_POST,press:BRIAR_PRINT_STOP,drill:MOSSWARD_POST,exit:HOLLOW_EXIT}[target];
  goNamedDestination(BRIAR_HOLLOW,stop.id,()=>{
   if(target==='post')placeArrival(stop);
   else feedback.textContent=target==='drill'?'At the wide-sweep post. Choose Start Mossward drill when ready.':
    target==='press'?'At the print press. Choose Pull woodland print.':'Choose Return to Inkwood to leave the clearing.';
  });
 },
 view:briarView,
 active:()=>session.room===BRIAR_HOLLOW&&(townMode?!!town:!!localHollow?.view),
 now:briarClock,
 healing:()=>localHollow?.healing??2,
 focus:()=>!!localHollow?.focused,
 playFlash:until=>{
  if(!localHollow||localHollow.flashAt+320!==until)return false;
  music.cue('light-prism');
  return true;
 },
 cue:music.cue,
 canAct:()=>!panel.open&&!session.locked&&!transitionBusy&&(!townMode||!needResync)&&!document.hidden,
 run:async intent=>{
  if(localHollow){
   const result=localHollow.act(intent);
   if(localHollow.view?.field.foe.phase==='cleared'){
    feedback.textContent=result.message;
    if(localHollow.view.field.foe.variant==='mossward')refreshMoonpool();
   }
   return result;
  }
  if(!town)throw Error('Enter shared practice first.');
  await flushMovement(true);
  if(session.room!==BRIAR_HOLLOW||needResync||transitionBusy)throw Error('The clearing changed. Try again after arrival.');
  return town.briarPractice(intent);
 },
});
function tossCake(side:0|1){
 if(session.room!==BRIAR_HOLLOW||panel.open||session.locked||transitionBusy||document.hidden||
    !scene.roomReady||!localHollow?.toss(side))return false;
 music.cue('sling-cake');briarControls.paint();wakeRender();return true;
}
if(localHollow){
 scene.picnicRound=localHollow;scene.tossCake=tossCake;
 window.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     (event.code!=='Digit1'&&event.code!=='Digit2'))return;
  if(event.target instanceof HTMLElement&&event.target.closest('button,input,select,textarea,dialog,[contenteditable]'))return;
  if(tossCake(event.code==='Digit1'?0:1))event.preventDefault();
 });
}
const fieldPad=worldPad({
 allowed:()=>ready&&scene.roomReady&&!panel.open&&!transitionBusy&&(!townMode||!needResync),
 steer:()=>scene.onSteer?.(),
 hunt:button=>{
  if(session.room===BRIAR_HOLLOW&&(button===4||button===1))return tossCake(button===4?0:1);
  if(session.room!=='square'||!paintMeadow?.participating())return false;
  if(button===0||button===4||button===5){
   paintMeadow.contact(button===0?'spark':button===4?'shelter':'echo');
   return true;
  }
  return false;
 },
 use:()=>{
  if(scene.bankRun){interact();return;}
  if(session.room===BRIAR_HOLLOW&&inHollow(session.position)&&briarView()?.field.foe.phase!=='cleared'){
   briarControls.press('strike');return;
  }
  if(!interactButton.disabled)interact();
 },
});
scene.samplePad=fieldPad.direction;
scene.briarView=briarView;
if(localHollow)scene.mossLight=localHollow;
scene.briarWon=()=>localHollow?.victory??wonBriarBout(town?.snapshot?.quest.awarded);
const chalkKey='ih2:briar-chalk:v1';
try{scene.briarChalk=localStorage.getItem(chalkKey)!=='off';}catch{/* Keep the default. */}
scene.briarPrintReady=()=>briarPrintAvailable()&&!hasLeaf();
scene.briarNow=briarClock;
scene.onScoutFlight=()=>music.cue('scout-flight');
scene.onBailiffStrike=()=>briarControls.strikeBody();
window.addEventListener('keydown',event=>briarControls.keyPress(event));
function currentObjective(){return town?.snapshot?sharedObjective(town.snapshot,town.serverNow()):questStep(workshop.state);}
function workshopArrivalNote(state=workshop.state):string {
  const {job,stats}=state;
  if(job)return 'Your workshop. Open the bench to check your work.';
  if(stats.plantersCrafted){
   if(!stats.planterPlacedAfterCraft&&state.owned.planter)return 'First planter collected. Open Bag to give it a home.';
   const rank=tradeProgress('making',state.skills.making);
   return rank.title+' · Making '+rank.level+'. Open the bench for recipes.';
  }
  const lesson=orientationMaterials(state);
  if(lesson?.full&&!lesson.target)return 'Material bag full. Check Bag before gathering.';
  const missing=lesson?.needs.filter(n=>n.missing).map(n=>n.missing+' '+n.id);
  if(missing?.length)return 'Planter needs '+missing.join(', ')+'. Check the square.';
  return 'All five pieces ready. Tap the bench for your first planter.';
}
function offerPlanterWalk(){
 if(namedWalk||placeWalk||panel.open||feedback.textContent!==workshopArrivalNote())return;
 const state=workshop.confirmedBenchState();
 const guide=state&&orientationMaterials(state);
 if(!guide?.target||guide.target==='bench')return;
 const stop=guide.target,owner=town?.snapshot?.playerId??'local';
 const need=guide.needs.find(row=>row.id===stop)!;
 const button=document.createElement('button');
 button.type='button';button.className='resume-thread';button.dataset.planterWalk=stop;
 button.textContent='Planter · Walk to '+stop+' (need '+need.missing+')';
 button.onclick=()=>{
  if(!button.isConnected||session.room!=='workshop'||panel.open||townMode&&needResync||transitionBusy||
     owner!==(town?.snapshot?.playerId??'local'))return;
  const current=workshop.confirmedBenchState();
  if(!current||orientationMaterials(current)?.target!==stop){
   feedback.textContent=workshopArrivalNote();return;
  }
  goNamedDestination('square',stop);
 };
 feedback.replaceChildren(button);
}
function openingFieldNote(state:WorkshopState,now:number):string{
  const {room,position}=session;
  if(room==='garden'&&state.garden){
    const note=gardenNote(state.garden,now,state.commission.madeCount>0,!townMode?'print':canMakeTrellis()?'trellis':'locked');
    if(note.watch&&!townMode)gardenUI?.watchBed(note.watch.bed,note.watch.crop,note.watch.readyAt,note.text);
    return note.text;
  }
  if(!townMode&&room===MOONPOOL)return moonpoolNote();
  if(!townMode&&room==='trail'&&session.nearby()?.id===ECHO_CLEFT.id&&sealState(morningStorage)){
    if(!starEarned(morningStorage))return 'Tide pin earned. Descend here for Double entry at Moon mica.';
    return rugs.read()==='appeal'?'Echo Cleft · The clerk has lodged a complaint about your floor.':
      'Star enamel earned. Nell’s Floor of appeals is in Journal → Workshop rugs.';
  }
  if(!townMode&&room==='trail')return lampDirection()??inkwoodNote(readParcel(morningStorage),hasRootglass(morningStorage),readSash(morningStorage));
  if(room==='lodging')return scene.resting?'Get up when you’re ready.':'Read the note by the bed or step outside.';
  if(isLowerRoom(room))return 'Map in Places.';
  if(room===BRIAR_HOLLOW)return safeTrailHint;
  if(room==='pumpworks'){
    const outing=!townMode&&pumpworks.current();
    if(outing&&outing.cleared&&!outing.reported)return session.nearby()?.id==='pumpworks-report'?
      'Inspect the desk to take your field seal.':'Follow the turning wheel to the inspection desk for your field seal.';
    if(!outing||!outing.fight)return 'Check your field gear in Bag.';
    if(outing.overtime){
      const weapon=equippedFieldWeapon(outing);
      if(weapon==='blade'||weapon==='rod')return (outing.doubleTime?'Sidestep twice. ':'Sidestep. ')+'Strike the gold cheek or run clear, then counter.';
    }
    if(outing.doubleTime)return 'Dodge two rushes. Run clear of the splash, then counter.';
    if(outing.overtime)return 'Sidestep the rush. Run clear of the splash, then counter.';
    return 'Circle to strike the open fin. Run from puffed cheeks.';
  }
  if(room!=='square'&&room!=='workshop')return 'Open Places to find nearby stops.';
  if(state.job&&state.job.readyAt<=now)return 'Work ready. Open Journal.';
  if(room==='workshop'){
   const lamp=!townMode&&!state.job?readLamp(morningStorage):null;
   if(lamp)return lampCuts[lamp.cut].name+' lamp · '+(lamp.cut==='pearl'?'The court has approved your lighting.':'Lit beside the work bench.');
   return workshopArrivalNote(state);
  }
  const district=townDistrict(position);
  if(district.name!=='Town square')return district.hint;
  if(state.job)return BENCH_WAITING;
  const step=questStep(state);
  if(step.id==='gather')return FIRST_DEPOT_HINT;
  if(step.id==='craft')return 'Make a planter at the workshop bench.';
  if(step.id==='place')return 'Open Bag to place your planter.';
  return 'Check Journal for your next outing.';
}
function paintGuideObjective(){
  const title=body.querySelector<HTMLElement>('[data-guide-title]');
  const detail=body.querySelector<HTMLElement>('[data-guide-detail]');
  if(!title||!detail)return;
  const objective=currentObjective();
  if(title.textContent!==objective.title)title.textContent=objective.title;
  if(detail.textContent!==objective.detail)detail.textContent=objective.detail;
  const depots=body.querySelector<HTMLButtonElement>('#guide-places');
  if(depots)depots.hidden=objective.id!=='gather'||session.room!=='square';
}
function showMaterialDepots(){
  document.querySelector<HTMLButtonElement>('#places')?.click();
  body.querySelector<HTMLButtonElement>('.places-primary button')?.focus();
}
let guidanceSecond=-1;
document.querySelector('#field-guide')!.addEventListener('click',()=>{
  openPanel('Town field guide');
  body.innerHTML=fieldGuideContents(session.room==='workshop',townMode,session.room!=='square'&&session.room!=='workshop');
  paintGuideObjective();
  const viewButton=body.querySelector<HTMLButtonElement>('#guide-view')!;
  viewButton.before(practiceGuide());
  fieldPad.mount(body);
  const showView=()=>viewButton.setAttribute('aria-pressed',String(scene.closeOutdoors));
  showView();
  viewButton.addEventListener('click',()=>{
    scene.closeOutdoors=!scene.closeOutdoors;
    showView();
    try{localStorage.setItem(cameraKey,scene.closeOutdoors?'1':'0');}catch{/* Session only. */}
  });
  if(session.room===BRIAR_HOLLOW)body.prepend(paragraph('Tap or drag to dodge. Move with WASD or arrow keys, and swing with Space.'));
  body.querySelector('#guide-places')!.addEventListener('click',showMaterialDepots);
  const guideJournal=body.querySelector<HTMLButtonElement>('#guide-journal')!;
  guideJournal.addEventListener('click',()=>{
    personalTool('journal');
    panel.querySelector<HTMLButtonElement>('[aria-label="Close panel"]')?.focus({preventScroll:true});
  });
  const climate=scene.climateState();
  if(climate){
   const clock=paragraph('Town time · '+String(Math.floor(climate.minute/60)).padStart(2,'0')+':'+String(climate.minute%60).padStart(2,'0')+' · '+climate.label+(climate.fixture?' · Lighting study':''));
   clock.id='guide-sky';
   body.append(clock);
  }
  if(scene.skyFixture){
   const live=document.createElement('a');
   live.className='destination live-clock';
   live.href=townMode?'/?town=1':'/';
   live.textContent='Return to the live town clock';
   body.append(live);
  }
  const skyNotes=document.createElement('details'),skySummary=document.createElement('summary');skyNotes.className='sky-notes';skySummary.textContent='Weather & daylight';skyNotes.append(skySummary,paragraph('A town day lasts 48 real minutes. Weather can change every 12 minutes. Daylight, warm windows and passing drizzle are cosmetic; your work uses real time.'));const motionNote=paragraph(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'Your device requests reduced motion, so tree sway and animated rain are turned off.':'Trees sway outdoors, and drizzle moves when it is raining. Indoors stays sheltered.');skyNotes.append(motionNote);body.append(skyNotes);
  if(showBrowserResident){
   const appearance=document.createElement('button');
   appearance.type='button';
   appearance.className='destination';
   appearance.textContent='Edit your resident';
   appearance.onclick=showBrowserResident;
   body.append(appearance);
   if(localResident&&morning.status==='ready'&&!morning.record){
    const first=document.createElement('button');
    first.type='button';
    first.className='destination';
    first.textContent='Try a first morning';
    const firstStatus=paragraph('');
    firstStatus.setAttribute('role','status');
    firstStatus.dataset.morningFeedback='';
    first.onclick=()=>void changeMorning('start');
    body.append(first,firstStatus);
   }
   if(session.room==='square'){
    const lodging=document.createElement('button');
    lodging.type='button';
    lodging.className='destination';
    lodging.textContent='Visit the boarding house';
    lodging.onclick=()=>goNamedDestination('square','lodging-door');
    body.append(lodging);
   }

  }
  body.querySelector('#guide-workshop')!.addEventListener('click',()=>{
   if(session.room==='square'){goNamedDestination('square','workshop');return;}
   if(session.room==='workshop'){goNamedDestination('workshop','bench');return;}
   if(session.room==='quay'){goNamedDestination('workshop','bench');return;}
   if(session.room==='glasshouse'||session.room==='mossbank'){goNamedDestination('square','workshop');return;}
   const exit=worlds[session.room].stops.find(stop=>stop.transition==='square');if(exit)goNamedDestination(session.room,exit.id);
  });
});
async function waveHere(gesture:Gesture='wave'){
 const room=session.room,player=town?.snapshot?.playerId;
 if(!town||!player||needResync||!waveRoom(room))throw new Error('Wave from the square, Mossbank, Bellwether Quay or Hidden Valley.');
 const source=body.querySelector('.places-map,.mossbank-map,.nearby-chat,.gesture-picker');
 const until=await town.wave(gesture);
 if(session.room!==room||town.snapshot?.playerId!==player||needResync)return;
 scene.localGesture=gesture;scene.localWaveUntil=until;
 clearWaveReply();
 if(source?.isConnected)closePanel();
 wakeRender();
 if(room==='quay'&&gesture==='wave'&&onSignalBeach(session.position)){
  if(!feedback.textContent?.startsWith('Two waves!'))feedback.textContent='You waved! A friend has 15 seconds to wave back here.';
 }else feedback.textContent=gestureLabels[gesture].done;
}
function showPlaces(focusDestination?:string){
  openPanel(isLowerRoom(session.room)?'Route card':'Places to go');
  const lowerProgress=town?.depthsView?.room===session.room?town.depthsView.progress:undefined;
  refreshPlaces=renderPlaces(body,{
    coastalTrip:session.room!=='square'?undefined:!townMode?coastalRoad(scene.residentId,scene.headwear):
      town?.snapshot?.bridge.phase==='open'?quayRoad(tideMarks(town.snapshot.quest.awarded),()=>goNamedDestination('quay',null)):undefined,
    room:session.room,position:session.position,lowerProgress,focusDestination,favoriteOwner:townMode?town?.snapshot?.playerId:'local',wave:town?.snapshot&&waveRoom(session.room)?waveHere:undefined,peers:town?.snapshot?(needResync?null:scene.residents):undefined,stops:currentStops(),state:workshop.state,goal:currentObjective(),now:remoteWorkshop?.now()??Date.now(),neighborhood:districtId?{districtId,ownerPlotId:town?.snapshot?.plot?.id}:undefined,walk:walkToPlace,inspectOutfit:town?.snapshot?showPeerOutfit:undefined,outfitScope:inspectionScope()});
}
document.querySelector('#places')!.addEventListener('click',()=>showPlaces());
function inspectionScope(){
 return {homePlotId,districtId,field:isFieldRoute(session.room)||session.room===BRIAR_HOLLOW,
  dressFor:companyMode?(id:string)=>scene.dressFor(id):undefined};
}
function showPeerOutfit(id:string){
 const context=contextKey(session.room,homePlotId),owner=town?.snapshot?.playerId;
 if(!owner||needResync)return;
 const current=()=>contextKey(session.room,homePlotId)===context&&town?.snapshot?.playerId===owner&&!needResync
  ?nearbyOutfits(scene.residents,session.room,session.position,inspectionScope()).find(peer=>peer.id===id):undefined;
 const peer=current();
 if(!peer)return;
 openPanel(peer.name+'’s outfit');
 const display=residentOutfit(body,showPlaces,inspectionScope());
 refreshPlaces=()=>display(current());
 refreshPlaces(scene.residents);
}
function openSharedTownChoice(heading:string,intro='Homes live in shared practice. Your browser-only workshop stays saved here; shared town progress is separate.'){openPanel(heading);body.append(paragraph(intro));const enter=document.createElement('button');enter.type='button';enter.className='destination';enter.dataset.openTown='';enter.textContent='Open shared practice town';enter.onclick=()=>{const url=new URL(window.location.href);url.searchParams.set('town','1');window.location.assign(url);};body.append(enter);}
function resolvedStop(stop:Stop):Stop{
 if(stop.id===INKWOOD_MOSSBANK_ROAD.id&&!townMode)return{...stop,transition:undefined,arrival:undefined};
 if(stop.id===INKWOOD_BRIAR_PATH.id&&!townMode)return {...stop,transition:undefined,arrival:undefined};
 if(stop.id===INKWOOD_GLASSHOUSE.id&&town?.snapshot?.glasshouse?.project.phase!=='open')return{...stop,transition:undefined,arrival:undefined};
 if(stop.id==='home-door'&&districtId){const exit=exitForHome({homePlotId,districtId});return{...stop,name:'Front door',transition:exit.room,arrival:exit.position};}return stop;}
function currentStops():Stop[]{
 const snapshot=town?.snapshot;
 return session.stops.map(stop=>{
  if(session.room!=='neighborhood'||!districtId||!stop.id.startsWith(HOME_SITE_PREFIX))return resolvedStop(stop);
  const id=plotAtAddress(districtId,Number(stop.id.slice(HOME_SITE_PREFIX.length)));
  const plot=snapshot?.plots.find(p=>p.id===id);
  const site=snapshot?.housingSites?.find(p=>p.plotId===id);
  const owner=plot?.ownerName??site?.ownerName??(plot?'Resident':'Future home site');
  const phase=site?' · '+constructionPhaseLabel(site.phase):'';
  return {...stop,name:stop.name+' · '+owner+phase};
 });
}
async function enterNeighborhood(block:string,homeAfter?:string){
 if(!town?.snapshot||!routeAvailable())return;const source=worlds[session.room].stops.find(s=>s.id===(session.room==='square'?'residential-gate':'neighborhood-directory'));
 if(!source){feedback.textContent='Leave the building before choosing a neighborhood.';return;}
 if(Math.hypot(session.position.x-source.point.x,session.position.y-source.point.y)>1.25){closePanel();pendingDistrictId=block;pendingHomePlotId=homeAfter;if(!session.approach(source.id)){pendingDistrictId=undefined;pendingHomePlotId=undefined;feedback.textContent='The neighborhood gate could not be reached.';}return;}
 closePanel();pendingDistrictId=undefined;pendingHomePlotId=undefined;const intent=++portalIntent,epoch=movementEpoch,playerId=town.snapshot.playerId;transitionBusy=true;session.lock(true);feedback.textContent='Confirming the neighborhood gate…';
 try{await flushMovement(true);if(intent!==portalIntent||epoch!==movementEpoch||town.snapshot?.playerId!==playerId||needResync)return;const snapshot=await town.command({kind:'enter-neighborhood',districtId:block});if(snapshot.position.room==='neighborhood'&&snapshot.position.districtId===block){adoptTownPosition(snapshot,true);feedback.textContent='Neighborhood '+block+'. Each front door belongs to one home.';focusWorld();}else feedback.textContent=town.lastMessage;}
 catch(error){showPendingRequest((error as Error).message);}finally{transitionBusy=false;unlockWorld();}
 if(homeAfter&&town.snapshot?.playerId===playerId&&session.room==='neighborhood'&&districtId===block)await enterHome(homeAfter);
}
function showPendingRequest(message='Resolve the previous request before walking.'){
 if(!town)return;
 const mark=town.pendingTideMark;
 if(mark){
  const name=TIDE_MARKS[mark].name;
  openPanel('Check tide mark');
  feedback.textContent='Waiting for the town to confirm the tide mark.';
  body.append(paragraph(name+' · No reply from the town.'),
   paragraph('It may already be in your Journal. Retry to check without recording it twice.'));
 }else{
  openPanel('Confirm pending request');
  body.append(paragraph(message),paragraph('The change may already be saved. Retrying uses the same request and cannot spend or enter twice.'));
 }
 const retry=document.createElement('button');retry.type='button';retry.className='destination';
 retry.textContent=town.retryAvailable?'Retry the same request':'Refresh confirmed position';
 retry.onclick=()=>{
  retry.disabled=true;
  void(town.retryAvailable?town.retry():town.load()).then(snapshot=>{
   const resume=mark&&panel.open&&retry.isConnected;
   adoptTownPosition(snapshot);
   closePanel();
   feedback.textContent=town.lastMessage||'Confirmed position restored.';
   if(resume&&mark&&session.room==='quay'&&session.nearby()?.id===TIDE_MARKS[mark].id&&
    tideMarks(snapshot.quest.awarded).includes(mark))openTide(mark);
  }).catch(error=>{
   retry.disabled=false;
   feedback.textContent=mark?'Still waiting for the tide mark. Try again when connected.':error.message;
  });
 };
 body.append(retry);
}
async function enterHome(plotId:string){
 if(town?.isSaving){feedback.textContent='Finish confirming the current change before entering.';return;}
 if(!town?.snapshot||needResync||transitionBusy)return;if(!routeAvailable())return;if(town.retryAvailable){showPendingRequest();return;}
 if(session.room.startsWith('home')){
  if(homePlotId!==plotId)goNamedDestination('square','residential-gate',()=>void enterHome(plotId));
  return;
 }
 const a=addressForPlot(plotId);if(session.room==='square'&&town.snapshot.housing){await enterNeighborhood(a.block,plotId);return;}if(session.room==='neighborhood'&&districtId!==a.block){await enterNeighborhood(a.block,plotId);return;}const front=session.room==='neighborhood'?worlds.neighborhood.stops.find(stop=>stop.id===HOME_SITE_PREFIX+a.slot)!:worlds.square.stops.find(stop=>stop.id==='home-front')!;if((session.room==='square'||session.room==='neighborhood')&&Math.hypot(session.position.x-front.point.x,session.position.y-front.point.y)>1.25){closePanel();pendingHomePlotId=plotId;if(!session.approach(front.id)){pendingHomePlotId=undefined;feedback.textContent='The house door could not be reached.';}else feedback.textContent='Walking to the house door.';return;}closePanel();const intent=++portalIntent,playerId=town.snapshot.playerId,epoch=movementEpoch;transitionBusy=true;session.lock(true);feedback.textContent='Confirming the house door…';
 try{await flushMovement(true);if(intent!==portalIntent||epoch!==movementEpoch||town.snapshot?.playerId!==playerId||needResync)return;const snapshot=await town.command({kind:'enter-home',plotId});if(town.snapshot?.playerId===playerId&&snapshot.position.homePlotId===plotId){adoptTownPosition(snapshot,true);feedback.textContent=scene.homeOwnerName+'’s home. Owned work stays here through weekly scores.';focusWorld();}else feedback.textContent=town.lastMessage;}catch(error){
  feedback.textContent='House entry could not be confirmed. Resolve the same request before walking.';showPendingRequest((error as Error).message);
 }finally{transitionBusy=false;unlockWorld();}
}
async function enterRemotePortal(stop:Stop){
 if(!town?.snapshot||!stop.transition||needResync)return;
 if(stop.id===MOSSBANK_VALLEY_ROAD.id&&!mossbankSurvey?.finished){
  feedback.textContent='Finish Wren’s Mossbank survey before taking the ridge road.';return;
 }
 if(stop.id===LIFT_TOP_ID&&!town.depthsView?.progress.liftOpen){
  feedback.textContent='The freight lift latch opens from below.';return;
 }
 const intent=++portalIntent,epoch=movementEpoch,playerId=town.snapshot.playerId,sourceRoom=session.room,targetRoom=stop.transition;
 transitionBusy=true;session.lock(true);feedback.textContent='Confirming your arrival before entering…';
 try{
  // Confirm the final source-room approach before the separate portal request.
  await flushMovement(true);
  if(intent!==portalIntent||epoch!==movementEpoch||town.snapshot?.playerId!==playerId||session.room!==sourceRoom||panel.open||needResync)return;
  if(isFieldRoute(targetRoom)||isFieldRoute(sourceRoom)||sourceRoom==='lodging'||targetRoom==='mossbank'||sourceRoom==='mossbank'||targetRoom===BRIAR_HOLLOW||sourceRoom===BRIAR_HOLLOW){
   const destination={room:targetRoom,position:stop.arrival!};
   const receipt=await town.movement(destination);
   if(intent!==portalIntent||epoch!==movementEpoch||town.snapshot?.playerId!==playerId||session.room!==sourceRoom||panel.open||needResync)return;
   if(receipt.ok!==true||receipt.position?.room!==targetRoom)throw new Error('Road arrival was not confirmed.');
   session.enter(targetRoom,receipt.position.position);
   lastSent=JSON.stringify(destination);confirmedContext=contextKey(targetRoom);
   scene.residents=[];music.setLocation(targetRoom,receipt.position.position);confirmedDoor();focusWorld();
   if(targetRoom===BRIAR_HOLLOW||sourceRoom===BRIAR_HOLLOW){
    feedback.textContent=targetRoom===BRIAR_HOLLOW?safeTrailHint:'Back on the Inkwood trail.';
    return;
   }
   if(isLowerRoom(targetRoom)){
    feedback.textContent=targetRoom==='pumpworks-depths'?'Follow the floor trail to the stairs.':'Head toward the spillway or take the lift back up.';
    void town.loadDepths().catch(()=>{});
    return;
   }
   feedback.textContent=targetRoom==='quay'?'Tap a sign or Iona’s lamp. Find three marks to light it.':sourceRoom==='quay'?'Back in Mossbank. Follow the Inkwood road home.':isLowerRoom(sourceRoom)?'Back upstairs by the survey locker.':targetRoom==='pumpworks'?'Pick up a survey kit at the locker. Your hopper encounter is private.':sourceRoom==='pumpworks'?'Back in Willow meadow.':sourceRoom==='lodging'?'Back at the workshop doorstep.':targetRoom==='hidden-valley'?'Hidden Valley. Follow the ridge path to the terraces.':sourceRoom==='hidden-valley'?'Back above the Mossbank sawmill.':targetRoom==='mossbank'?'Mossbank outskirts. The sawmill is up the road.':'Back on the Inkwood trail.';
   if(targetRoom==='pumpworks')void town.loadField().then(()=>pumpworks.syncRemote()).catch(()=>{});
   if(targetRoom==='hidden-valley')town.refreshAfterRoomChange();
   else if(sourceRoom==='hidden-valley')paintValleyCanopy();
   return;
  }
  session.enter(targetRoom,stop.arrival);districtId=targetRoom==='neighborhood'?districtId:undefined;scene.districtId=districtId;if(!targetRoom.startsWith('home')){homePlotId=undefined;scene.homePlotId=undefined;}save();focusWorld();
  feedback.textContent=targetRoom==='neighborhood'?'Back in neighborhood '+districtId+'. Each door leads to its own home.':targetRoom==='glasshouse'?'The nursery is open. Walk up to a bench or meet the keeper.':sourceRoom==='glasshouse'?'Back on the Glasshouse front step.':targetRoom==='trail'?'Inkwood trail. Three landmarks, one extremely official field notebook.':targetRoom==='garden'?'Your allotment. Inspect the three beds or visit the attendant.':targetRoom==='workshop'?workshopArrivalNote():(scene.bridgeRestored?'Back in the square. The bridge is repaired; the committee has finally earned its name.':'Back in the square. The committee has made no measurable progress.');
  if(session.room==='workshop')offerPlanterWalk();
 }catch{
  if(intent===portalIntent&&epoch===movementEpoch&&town.snapshot?.playerId===playerId&&!needResync){
   if(isFieldRoute(targetRoom)||isFieldRoute(sourceRoom)||sourceRoom==='lodging'||targetRoom==='mossbank'||sourceRoom==='mossbank'||targetRoom===BRIAR_HOLLOW||sourceRoom===BRIAR_HOLLOW){
    needResync=true;
    try{
     const snapshot=await town.load();
     if(snapshot.playerId!==playerId)return;
     if(needResync)adoptTownPosition(snapshot);
     feedback.textContent=snapshot.position.room===targetRoom?'Road arrival recovered.':'Still at the road. Try entering again.';
    }catch{showPendingRequest('Refresh the last confirmed road position before walking.');}
   }else feedback.textContent='Entry could not be confirmed. Try the door again.';
  }
 }finally{
  transitionBusy=false;
  unlockWorld();
 }
}
function noteForHome(plot:TownPlot|undefined){
 if(plot?.level!==2)return null;
 if(plot.planId==='garden-studio-2')return SUNROOM_NOTEBOOK;
 if(plot.planId==='workshop-lodge-2')return WORKSHOP_LODGE_BOARD;
 return null;
}

function paintLodgeWork(target:HTMLElement,snapshot:TownSnapshot){
 const work=benchWork(snapshot.workshop,town?.serverNow()??snapshot.serverTime);
 let detail=work.phase==='idle'?'The work bench is free.':work.title+'. '+work.detail;
 if(work.phase==='running'){
  const due=new Date(work.readyAt).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'});
  detail=work.title+' · Scheduled to finish '+due+'.';
 }
 if(target.textContent!==detail)target.textContent=detail;
}

function syncHomeStops(plot:TownPlot|undefined,snapshot:TownSnapshot){
 const keepsake=displayedHomeKeepsake(plot);
 const workroom=displayedHomeKeepsake(plot,'workroom');
 const note=noteForHome(plot);
 const windowsill=snapshot.plantWindowsill===true&&!!plot&&(!!plot.windowsillPlant||plot.ownerId===snapshot.playerId&&!!snapshot.glasshousePlant);
 const guestbook=!!plot&&snapshot.position.homePlotId===plot.id;
 session.setHomeStops(keepsake,note,windowsill,workroom,guestbook);
 if(scene.setWindowsillPlant(windowsill?plot?.windowsillPlant:undefined,windowsill&&plot?.windowsillStriped===true))refreshMenuFrame(2);
 if(scene.setHomeKeepsake(keepsake,workroom))refreshMenuFrame(2);
 if(!panel.open)return;
 const notebook=body.querySelector<HTMLElement>('[data-home-plan-note]');
 const certificate=body.querySelector<HTMLElement>('[data-reading-keepsake]');
 const changedCertificate=certificate&&certificate.dataset.readingKeepsake!==(certificate.dataset.readingDisplay==='workroom'?workroom:keepsake);
 const changedNotebook=notebook&&(notebook.dataset.homePlanNote!==note?.id||notebook.dataset.plot!==plot?.id||notebook.dataset.owner!==String(plot?.ownerId===snapshot.playerId));
 const sillPanel=body.querySelector<HTMLElement>('[data-home-windowsill]');
 const changedSill=sillPanel&&(!windowsill||sillPanel.dataset.homeWindowsill!==plot?.id);
 if(changedCertificate||changedNotebook||changedSill){closePanel();return;}
 const board=notebook?.querySelector<HTMLElement>('[data-lodge-work]');
 if(board&&plot?.ownerId===snapshot.playerId)paintLodgeWork(board,snapshot);
}

function readHomePlanNote(note:Stop){
 const snapshot=town?.snapshot;
 const plot=snapshot?.plots.find(plot=>plot.id===homePlotId);
 if(!snapshot||!plot||noteForHome(plot)?.id!==note.id||!session.stops.some(stop=>stop.id===note.id))return;
 const garden=note.id===SUNROOM_NOTEBOOK.id;
 openPanel(note.name);
 const view=document.createElement('section');
 view.dataset.homePlanNote=note.id;
 if(garden)view.dataset.sunroomNotebook='';
 else view.dataset.lodgeBoard='';
 view.dataset.plot=plot.id;
 const owner=plot.ownerId===snapshot.playerId;
 view.dataset.owner=String(owner);
 view.append(paragraph(note.text));
 if(owner){
  if(!garden){
   const work=paragraph('');
   work.dataset.lodgeWork='';
   paintLodgeWork(work,snapshot);
   view.append(work);
  }
  const open=document.createElement('button');
  open.type='button';
  open.textContent=garden?'Open your allotment notes':'Walk to the work bench';
  open.className='destination primary';
  open.onclick=()=>{
   const current=town?.snapshot;
   const home=current?.plots.find(item=>item.id===homePlotId);
   if(!current||home?.id!==plot.id||home.ownerId!==current.playerId||!session.stops.some(stop=>stop.id===note.id))return;
   if(garden)gardenUI?.showBeds();
   else goNamedDestination('workshop','bench');
  };
  view.append(open);
 }else{
  view.append(paragraph(garden?'The household’s garden notes are private.':'The household’s work schedule is private.'));
 }
 body.append(view);
}

function readHomeKeepsake(slot:HomeDisplaySlot){
 const choice=displayedHomeKeepsake(town?.snapshot?.plots.find(plot=>plot.id===homePlotId),slot);
 if(!choice||!session.stops.some(stop=>stop.id===HOME_DISPLAY_STOP_IDS[slot]))return;
 const keepsake=HOME_KEEPSAKES[choice];
 openPanel(keepsake.name);
 const card=document.createElement('figure');
 card.className='reading-keepsake';
 card.dataset.readingKeepsake=choice;
 card.dataset.readingDisplay=slot;
 const art=document.createElement('img');
 art.src=keepsake.art;
 art.alt=keepsake.alt;
 art.width=300;art.height=200;
 const caption=document.createElement('figcaption');
 caption.textContent=keepsake.story;
 card.append(art,caption);
 body.append(card);
}
async function savePondObservation(id:PondWatchId,choice:string,active:()=>boolean){
 try{
  if(!navigator.locks)return 'This browser cannot coordinate field note saves.';
  return await navigator.locks.request(POND_WATCH_KEY,()=>{
   if(townMode||!active()||session.room!=='square'||session.nearby()?.id!==id)return 'Return to this shore to record the observation.';
   const current=readLocalPondWatch();
   if(!current)return 'The saved field notes could not be read. They were kept.';
   const result=recordPondWatch(current,id,choice);
   if(!result.changed)return result.message;
   const recorded=JSON.stringify(result.state);
   try{localStorage.setItem(POND_WATCH_KEY,recorded);}
   catch(error){if(localStorage.getItem(POND_WATCH_KEY)!==recorded)throw error;}
   refreshPondPrint();
   save();
   return result.message;
  });
 }catch{return 'The observation could not be saved. Your earlier notes are safe.';}
}
function walkToMarketProof(proof:MarketProof){
 if(proof==='make'){
  goNamedDestination('workshop','bench',()=>workshop.showBench('planter'));
 }else if(proof==='grow'){
  goNamedDestination('garden','garden-beds');
 }else{
  const next=SURVEY_IDS.find(id=>!workshop.state.sketches.includes(id));
  if(next)goNamedDestination('square','survey-'+next);
 }
}
function stallButton(label:string,act:VoidFunction){
 const b=document.createElement('button');
 b.type='button';b.className='destination';b.textContent=label;b.onclick=act;body.append(b);
 return b;
}
function loomHost():LoomHost{
 return {
   store:morningStorage,body,open:openPanel,back:rugCounter,wear:changeSash,refreshSash,
   access:()=>{
    // A paid parcel counts straight away. Collection and tasting keep
    // the packing tally, so the lesson never consumes the snack.
    const pantry=townMode?null:orchardUI.state;
    return {planter:workshop.state.stats.plantersCrafted>0,rootglass:hasRootglass(morningStorage),
      packedApples:!!pantry&&(!!pantry.parcel||pantry.packed>0)};
   },
   fit:rugs.apply,active:()=>session.room==='square'&&session.nearby()?.id===RUG_COUNTER.id,
   visit:()=>goNamedDestination('workshop','bench'),
   home:()=>goNamedDestination('workshop',null,()=>{
    const rug=weaves.find(w=>w.id===rugs.read());
    if(rug)feedback.textContent=rug.name+' · '+rug.story;
   }),
   cart:()=>goNamedDestination('square',orchardTable.id,()=>orchardUI.showTable()),
   stump:()=>goNamedDestination('trail','trailhead'),
   sound:cue=>music.cue(cue),
 };
}
scene.onFlock=()=>music.cue('gull-flight');
scene.onMarketTap=spot=>{
 goNamedDestination('square',RUG_COUNTER.id,()=>{
  if(!townMode&&spot==='loom'){
   const host=loomHost();
   const lesson=nextWeave(host.store,host.access());
   if(lesson&&host.active()){
    feedback.textContent='Nell’s loom · '+lesson.name;
    weaveAtLoom(host,lesson);
    return;
   }
  }
  rugCounter();
 });
};
function rugCounter(){
 feedback.textContent=townMode?'Nell’s counter · makers’ board outside.':'Tap the loom on the left to weave, or inspect Nell’s counter.';
 openPanel(RUG_COUNTER.name);
 const craft=townMode?null:weaving(morningStorage);
 const who=localResident?.name??'Neighbor';
 body.append(paragraph(craft?.perfect===3?'“'+who+', Master of Loose Ends! The guild sent a certificate. It’s fraying.”':
  craft?.rank?'“'+who+', my favorite '+craft.title.toLowerCase()+'. I saved you the good thread. Don’t tell the curtains.”':
  '“Every rug here has been walked all over. I insist on references.”'));
 if(!townMode){
  if(starEarned(morningStorage))body.append(paragraph('“The clerk sent a strongly worded letter about your star. I made it into a rug.”'));
  body.append(weavingDesk(loomHost()));
  const current=rugs.read(),rights=rugs.rights();
  body.append(paragraph('Nell fits unlocked patterns in your workshop for free. Choose another any time.'));
  for(const rug of RUGS){
   if(weaves.some(w=>w.id===rug.id))continue;
   const lock=rugLock(rug.id,rights);
   const sample=document.createElement('img');
   sample.src=rug.art;sample.width=112;sample.height=59;sample.alt=rug.name;
   body.append(sample);
   const choose=stallButton((current===rug.id?'Fitted · ':'Fit · ')+rug.name,()=>{
    if(!choose.isConnected||session.nearby()?.id!==RUG_COUNTER.id)return;
    if(rugs.apply(rug.id))rugCounter();
    else body.append(paragraph('The pattern could not be saved. Check the workshop before trying again.'));
   });
   choose.disabled=!!lock||current===rug.id;
   if(lock)body.append(paragraph(lock));
  }
 }else body.append(paragraph('“For a proper ribbon, show two different kinds of work to the makers’ board out front.”'));
 stallButton('Step outside to the makers’ board',()=>walkToMarket());
}
function openMarket(returnToBench?:VoidFunction){
 if(!town)openSharedTownChoice(MARKET_SHELTER.name,'The makers’ board records your shared-town work.');
 else showMarketShelter({open:openPanel,body,
  atMarket:()=>session.room==='square'&&session.nearby()?.id===MARKET_SHELTER.id,
  quay:()=>goNamedDestination('quay',null),walk:walkToMarketProof,journal:()=>workshop.showJournal(),pending:showPendingRequest,returnToBench,
 },town);
 if(!townMode)stallButton('Walk inside to Nell’s rug counter',()=>goNamedDestination('square',RUG_COUNTER.id,rugCounter));
}
function walkToMarket(returnToBench?:VoidFunction){
 goNamedDestination('square',MARKET_SHELTER.id,()=>openMarket(returnToBench));
}
function openAnnex(action:AnnexAction){
 if(!town){openSharedTownChoice('Survey Annex','Use the Archive Waterline Chart to set the two wheels in shared practice.');return;}
 showSurveyAnnex({
  open:openPanel,body,
  atStation:target=>session.room==='pumpworks-depths'&&session.nearby()?.id===ANNEX_STOPS[target].id,
  walk:target=>goNamedDestination('pumpworks-depths',ANNEX_STOPS[target].id,()=>openAnnex(target)),
  pending:showPendingRequest,
 },town,action);
}
function openAlderRack(){
 if(!town){openSharedTownChoice(ALDER_RACK.name,'Wren’s alder is available in shared practice.');return;}
 showAlderJoinery({
  open:openPanel,body,atRack:()=>session.room==='mossbank'&&session.nearby()?.id===ALDER_RACK.id,
  wren:()=>goNamedDestination('mossbank','mossbank-mill'),
  supplies:()=>goNamedDestination('square','supplies',()=>workshop.showResource('supplies',{
   label:'Walk back to Wren’s rack',walk:walkToAlderRack,
  })),pending:showPendingRequest,
 },town);
}
function walkToAlderRack(){
 if(isLowerRoom(session.room)){showLowerExitRoutes();return;}
 goNamedDestination('mossbank',ALDER_RACK.id,openAlderRack);
}
function arrangeAlderBirdBox(){
 if(town?.snapshot?.alderJoinery?.collected==null)return;
 if(isLowerRoom(session.room)){showLowerExitRoutes();return;}
 const owner=town.snapshot.playerId;
 const atDisplay=()=>town.snapshot?.playerId===owner&&(session.room.startsWith('home')&&homePlotId===town.snapshot.plot?.id||
  session.room==='square'&&session.nearby()?.id==='plot');
 const open=()=>{
  if(town.snapshot?.playerId!==owner)return;
  if(!town.snapshot.plot){townUI?.showPlots();return;}
  showBirdBoxPlacement({open:openPanel,body,atDisplay,pending:showPendingRequest},town);
 };
 if(atDisplay()&&routeAvailable())open();
 else goNamedDestination('square','plot',open);
}
function walkToRiverGauge(side:CrewSide){
 if(isLowerRoom(session.room)){showLowerExitRoutes();return;}
 goNamedDestination('square',RIVER_GAUGES[side].id,()=>openRiverGauge(side));
}
function openRiverGauge(side:CrewSide){
 if(!town){openSharedTownChoice(RIVER_GAUGES[side].name,'A paired reading takes two residents in shared practice.');return;}
 showRiverCrew({
  open:openPanel,body,at:target=>session.room==='square'&&session.nearby()?.id===RIVER_GAUGES[target].id,
  walk:walkToRiverGauge,survey:()=>goNamedDestination('square','commons-riverwalk'),pending:showPendingRequest,
 },town,side);
}
function picnicLesson(){
 openPanel(picnicStop.name);
 const rehearsed=scene.picnicLearned;
 body.append(paragraph(rehearsed?'“The chair recognizes your feet.” The chair is a moorhen.':
  'A moorhen conducts the picnic orchestra. You have been cast as the floor.'));
 const song=scene.picnicSong;
 if(!townMode&&shepherd(morningStorage)==='ready'){
  body.append(paragraph('Hydraulic knows your door chime. Play it with your feet to invite him on town walks. For a repeated note, step back onto the rug between taps.'));
  stallButton('Play my door chime for Hydraulic',()=>{
   if(session.room!=='square'||session.nearby()?.id!==picnicStop.id)return;
   song.tick(session.position,0);
   if(!song.call(scene.homeSong))return;
   closePanel();focusWorld();wakeRender();
   feedback.textContent='Hydraulic is listening · Stand on the '+boardNames[song.next!]+' board.';
  });
 }
 if(song.custom){
  body.append(paragraph(song.next===undefined?'The moorhen offers Hydraulic a seat on the board.':'Follow the gold for your own four notes. Step off between repeats.'));
  stallButton('Back to the pond song',()=>{song.leave();closePanel();focusWorld();});
  return;
 }
 if(song.next!==undefined){
  body.append(paragraph('Walk onto each lit board and pause. Follow the gold outline. No time limit. Leaving starts a new rehearsal.'));
  stallButton('Play on the floor · '+boardNames[song.next]+' next',()=>{closePanel();focusWorld();});
 }else body.append(paragraph('All five notes! The audience has requested crumbs.'));
 const watch=townMode?readSharedPondWatch():readLocalPondWatch();
 if(townMode)body.append(paragraph('Invite a friend inside. Their notes glow blue and ring alongside yours. Follow gold for your own tune.'));
 else body.append(paragraph('Learn the tune and display the Pond Watch print at home. The conductor will visit.'));
 if(completePondWatch(watch)){
  stallButton('Preview your pond print',previewPondPrint);
  const chime=pondChimeRoute();
  if(chime)stallButton(chime.label,chime.walk);
 }else{
  const next=POND_WATCH_IDS.find(id=>!watch?.recorded.includes(id));
  if(next)stallButton('Walk to '+POND_WATCH[next].name,()=>goNamedDestination('square',next));
 }
}
let lastPicnicTime=0;
function tickPicnic(now:number){
 const song=scene.picnicSong,p=session.position;
 const dt=now-lastPicnicTime;lastPicnicTime=now;
 if(session.room!=='square'||p.x<60||p.x>67||p.y<56||p.y>62){
  if(song.active){song.leave();scene.harmony.reset();}
  return;
 }
 if(panel.open||session.locked||!scene.roomReady||document.hidden)return;
 const prior=song.active;
 const note=song.tick(p,dt);
 if(townMode){
  if(!song.active)scene.harmony.reset();
  else{
   const strikes=scene.harmony.tick(scene.residents,scene.waveMuted,dt);
   for(const [i,cue] of POND_NOTES.entries())if((strikes&(1<<i))&&note?.pad!==i)music.cue(cue);
  }
 }
 if(!prior&&song.active)feedback.textContent='Picnic orchestra · Stand on the gold board to play.';
 if(prior&&!song.active)feedback.textContent='The conductor bows. The benches remain seated.';
 if(!note)return;
 music.cue(POND_NOTES[note.pad]!);
 if(!townMode&&song.custom){
  const melody=song.custom,played=song.played;
  if(note.finished){
   feedback.textContent='A woolly head appears…';
   const answer=(ok:boolean)=>{
    refreshSpring();
    if(!panel.open&&session.room==='square'&&song.custom===melody)
     feedback.textContent=ok?'Hydraulic joins your town walks. Change plans in Journal.':'Check your tune and try again at the pavilion.';
   };
   if(navigator.locks)void navigator.locks.request(springKey,()=>befriend(morningStorage,melody,played)).then(answer,()=>answer(false));
   else answer(false);
  }else{
   const repeat=note.pad===song.next;
   feedback.textContent=(note.hit?played+' / 4':'Try again')+' · '+(repeat?'Step off, then back on '+boardNames[song.next!]:'Stand on '+boardNames[song.next!])+'.';
  }
  return;
 }
 if(note.finished){
  if(!townMode)scene.picnicLearned=rememberChorus(morningStorage);
  feedback.textContent=townMode?'Encore! Inspect the pavilion for Pond Watch.':
   scene.picnicLearned?'Encore! Display the pond print for a workshop visitor.':'Tune played. Check storage and try again to save it.';
 }else if(song.next!==undefined){
  feedback.textContent=(note.hit?song.played+' / 5':'A bold solo!')+' · Stand on the '+boardNames[song.next]+' board.';
 }
}
// Capture only what was ready when tapped. Walking away, a new cast or
// another tab collecting the find must not spend a future bite.
scene.onFloat=(cast,ready)=>{
 const post=session.stops.find(stop=>stop.id==='commons-riverwalk');
 if(!post||!routeAvailable())return;
 const open=()=>{
  if(session.room!=='square'||!session.canInspect(post))return;
  session.stop();
  activate(post,ready?cast:undefined);
 };
 goNamedDestination('square',post.id,open);
};
function walkToBeach(){goNamedDestination('quay',BEACH.id,shoreWelcome);}
function walkToTide(mark:Mark){goNamedDestination('quay',TIDE_MARKS[mark].id);}
function glassAction(){
 const owner=town?.snapshot?.playerId;
 return {title:()=>glassLabel(glassProgress(town?.snapshot?.quest.awarded)),
  open:()=>{if(owner&&owner===town?.snapshot?.playerId)openGlass();}};
}
function openGlass(){
 if(!town?.snapshot)return;
 const client=town,owner=town.snapshot.playerId;
 const progress=()=>glassProgress(client.snapshot?.quest.awarded);
 if(!progress().lit)return;
 const here=()=>session.room==='quay'?markAt(session.nearby()?.id??''):undefined;
 openPanel('Salt-glass shade');
 showGlass({body,progress,here,
  walk:mark=>goNamedDestination('quay',TIDE_MARKS[mark].id,()=>{
   if(here()===mark&&client.snapshot?.playerId===owner)openGlass();
  }),
  home:()=>goNamedDestination('workshop','bench',()=>{
   if(client.snapshot?.playerId===owner&&progress().made)feedback.textContent='Sunrise at your bench. Iona says this counts as a window.';
  }),
  save:async(step,turns,visible)=>{
   const present=()=>visible()&&client.snapshot?.playerId===owner&&!needResync&&here()===GLASS_STOP[step];
   if(!client.snapshot||!present())return {ok:false,message:'Walk back to the glass first.'};
   if(client.retryAvailable){showPendingRequest();return {ok:false,message:'Check the last request.'};}
   if(client.isSaving)return {ok:false,message:'Wait for your last change.'};
   try{
    const result=await client.saveGlass(step,turns,owner,client.snapshot.workshop.revision,present);
    if(result.ok&&present()){
     feedback.textContent=result.message;
     music.cue(step==='shade'?'craft':'gather');
    }
    return result;
   }catch(error){
    if(client.retryAvailable&&visible())showPendingRequest();
    throw error;
   }
  },
 });
}
function openTide(mark:Mark){
 if(!town?.snapshot)return;
 const client=town,owner=town.snapshot.playerId;
 openPanel(TIDE_MARKS[mark].name);
 inspectTide(mark,{
  body,glass:glassAction(),marks:()=>tideMarks(client.snapshot?.quest.awarded),walk:walkToTide,
  home:()=>goNamedDestination('workshop','bench'),beach:walkToBeach,print:()=>previewFieldPrint('quay-print'),
  record:async visible=>{
   const present=()=>visible()&&client.snapshot?.playerId===owner&&!needResync&&
    session.room==='quay'&&session.nearby()?.id===TIDE_MARKS[mark].id;
   if(!client.snapshot||!present())return {ok:false,message:'Walk to this tide mark to check it.'};
   if(client.retryAvailable){showPendingRequest();return {ok:false,message:'Confirm your last request first.'};}
   if(client.isSaving)return {ok:false,message:'Wait for your last change to save.'};
   try{
    const receipt=await client.recordTideMark(mark,owner,client.snapshot.workshop.revision,present);
    if(receipt.ok&&present()){
     const done=tideMarks(client.snapshot.quest.awarded).length===3;
     music.cue(done?'craft':'gather');
     feedback.textContent=done?'Lamp lit · Listen at Signal beach.':'Tide mark saved in your Journal.';
    }
    return receipt;
   }catch(error){
    if(client.retryAvailable&&visible())showPendingRequest();
    throw error;
   }
  },
 });
}
function shoreWelcome(){
 const lit=ownsQuayPrint(town?.snapshot?.quest.awarded);
 if(lit)scene.ringShore();
 const together=scene.residents.some(p=>p.room==='quay'&&onSignalBeach(p.position)&&!nearbyChat?.isMuted(p.id));
 feedback.textContent=(lit?'Three bells! ':'')+(together?'Trade waves here to call a seal.':
  lit?'Wave appears when a friend joins you here.':'Bring a friend here to wave. Light the lamp for bells.');
}
function activate(stop: Stop,hook?:NonNullable<RiverSurvey['cast']>) {
 if(session.room==='quay'&&stop.id===BEACH.id){
  if(ownsQuayPrint(town?.snapshot?.quest.awarded))playLunch(true);
  else shoreWelcome();
  return;
 }
 if(session.room==='quay'){const mark=markAt(stop.id);if(mark){openTide(mark);return;}}
 if(!townMode&&stop.id===SPRING.id){openSpring(springHost());return;}
 if(companyMode&&stop.id==='commons-meadow'){
  feedback.textContent='Spark strikes. Echo adds four to the next hit. Shelter counters lightning.';
  return;
 }
 if(companyMode&&stop.id==='commons-west'){
  void flushMovement(true).then(()=>{if(!needResync&&!panel.open)atlas(true);}).catch(()=>{});
  return;
 }
 const gauge=CREW_SIDES.find(side=>RIVER_GAUGES[side].id===stop.id);
 if(gauge){openRiverGauge(gauge);return;}
 if(stop.id===ALDER_RACK.id){openAlderRack();return;}
 const annexAction=ANNEX_ACTIONS.find(action=>ANNEX_STOPS[action].id===stop.id);
 if(annexAction){openAnnex(annexAction);return;}
  if(stop.id===picnicStop.id){picnicLesson();return;}
  if(stop.id===RUG_COUNTER.id){rugCounter();return;}
  if(stop.id===MARKET_SHELTER.id){openMarket();return;}
  if(stop.id===BRIAR_PRACTICE_POST.id||stop.id===MOSSWARD_POST.id){void useBriarPracticePost(stop.id===MOSSWARD_POST.id);return;}
  if(session.room===BRIAR_HOLLOW&&localHollow){
   const patch=patches.find(p=>p.id===stop.id);
   if(patch){forage(patch);return;}
  }
  if(stop.id===BRIAR_PRINT_STOP.id){void pullBriarPrint();return;}
  if(stop.id===INKWOOD_BRIAR_PATH.id&&!town){
    openPanel('Briar Hollow');
    body.append(paragraph('A bear with a brass badge has issued a summons. Attendance is entirely optional. Follow the outside path for blackberries west and gold plums east.'),
     paragraph('Dodge to the chalk and counter twice. Or step into his crouch, hit at the green clasps and follow him in. A win earns a pressed leaf for your workshop.'));
    const enter=document.createElement('button');
    enter.type='button';enter.className='destination';enter.textContent='Enter the safe clearing';
    enter.onclick=()=>{
     if(!localHollow||session.room!=='trail'||!session.canInspect(INKWOOD_BRIAR_PATH))return;
     closePanel();session.enter(BRIAR_HOLLOW,INKWOOD_BRIAR_PATH.arrival);
     localHollow.enter(session.position);
     // Reserve the controls before the clearing's first camera layout.
     // Otherwise a short phone recenters one frame after the bear appears.
     briarControls.paint();worldResizePending=true;
     music.setLocation(BRIAR_HOLLOW,session.position);confirmedDoor();save();focusWorld();
     feedback.textContent=safeTrailHint;
    };
    body.append(enter,paragraph('Solo sparring uses a practice snack. Leave or reload to end the bout. Wins and prints stay in this browser.'));
    return;
  }
  if(session.room==='hidden-valley'&&!stop.transition){
    if(stop.id===VALLEY_GRAFT_STOP_ID){
      const eligible=()=>session.room==='hidden-valley'&&session.nearby()?.id===VALLEY_GRAFT_STOP_ID&&mossbankSurvey?.finished===true;
      if(!eligible())return;
      openPanel('Grafting house');
      if(town){
       const resident=town.snapshot?.playerId;
       refreshValleyPanel=showValleyGraft(body,{read:()=>({ok:true,order:town.snapshot?.valleyGraft??null}),now:town.serverNow,
        start:async(variety,present)=>{
         if(!present()||!eligible()||!resident||town.snapshot?.playerId!==resident)
          return {ok:false,message:'Return to Mabel before setting the graft.'};
         if(town.retryAvailable){
          showPendingRequest();
          return {ok:false,message:'Confirm the previous request before setting a graft.'};
         }
         try{
          const confirmed=await town.valleyCommand({kind:'valley-graft',variety},present);
          const order=confirmed.snapshot.valleyGraft;
          if(confirmed.ok&&order&&confirmed.playerId===resident&&order.variety===variety){
           if(!confirmed.replayed)music.cue('craft');
           return {ok:true,order};
          }
          return {ok:false,message:confirmed.message||'This graft could not be confirmed.'};
         }catch(error){
          if(town.snapshot?.playerId===resident&&town.retryAvailable)showPendingRequest();
          return {ok:false,message:(error as Error).message};
         }
        }});
       return;
      }
      showValleyGraft(body,{read:()=>readValleyGraft(morningStorage),start:async(id:GraftId,present)=>{
        if(!navigator.locks)return {ok:false,message:'This browser cannot safely save the graft across tabs.'};
        return navigator.locks.request(VALLEY_GRAFT_KEY,()=>{
          const result=startValleyGraft(morningStorage,id,present()&&eligible(),Date.now());
          if(result.ok){paintGraft();music.cue('craft');}
          return result;
        });
      }});
      return;
    }
    if(town&&stop.id===VALLEY_PRINT_STOP_ID){
      const owner=town.snapshot?.playerId;
      openPanel(stop.name);
      refreshFirstPressing=showFirstPressing(body,{
       read:()=>({order:town.snapshot?.valleyGraft??null,owned:ownsFirstPressing(town.snapshot?.quest.awarded)}),
       now:town.serverNow,walk:()=>goNamedDestination('hidden-valley',VALLEY_GRAFT_STOP_ID),
       pull:async present=>{
        if(!present()||!owner||town.snapshot?.playerId!==owner||session.room!=='hidden-valley'||session.nearby()?.id!==stop.id)
         return {ok:false,message:'Walk to the Cider court first.'};
        if(town.retryAvailable){
         showPendingRequest();
         return {ok:false,message:'Confirm the previous request before using the press.'};
        }
        try{
         const result=await town.valleyCommand({kind:'valley-press'},present);
         if(result.ok&&!result.replayed&&ownsFirstPressing(result.snapshot.quest.awarded))music.cue('craft');
         return {ok:result.ok,message:result.message};
        }catch(error){
         if(town.snapshot?.playerId===owner&&town.retryAvailable)showPendingRequest();
         return {ok:false,message:(error as Error).message};
        }
       },
      });
      refreshValleyCourt=showValleyCourt(body,{
       read:()=>({state:town.snapshot?.valleyCourt,timber:town.snapshot?.workshop.inventory.timber??0,
        supplies:town.snapshot?.workshop.inventory.supplies??0}),
       now:town.serverNow,
       lend:async present=>{
        if(!present()||town.snapshot?.playerId!==owner||session.room!=='hidden-valley'||session.nearby()?.id!==stop.id)
         return 'Walk to the Cider court first.';
        if(town.retryAvailable){
         showPendingRequest();
         return 'Confirm the previous request before contributing.';
        }
        try{
         const result=await town.valleyCommand({kind:'valley-court'},present);
         if(result.ok&&!result.replayed)music.cue('craft');
         return result.message;
        }catch(error){
         if(town.snapshot?.playerId===owner&&town.retryAvailable)showPendingRequest();
         return (error as Error).message;
        }
       },
      });
      refreshCiderBatch=showCiderBatch(body,{
       read:()=>{
        const snapshot=town.snapshot,canopy=snapshot?.valleyCourt;
        return {open:!!canopy&&valleyCourtPhase(canopy,town.serverNow())==='open',
         batch:snapshot?.ciderBatch??null,pantry:snapshot?.orchard??null,pending:town.retryAvailable};
       },
       now:town.serverNow,
       openBag:()=>workshop.showInventory(false,'orchard-snack'),
       send:async(command,present)=>{
        if(!present()||!owner||town.snapshot?.playerId!==owner||session.room!=='hidden-valley'||session.nearby()?.id!==stop.id)
         return 'Walk to the Cider court first.';
        if(town.retryAvailable){
         showPendingRequest();
         return 'Confirm the previous request before using the press.';
        }
        try{
         const result=await town.valleyCommand(command,present);
         if(result.ok&&!result.replayed)music.cue('craft');
         return result.message;
        }catch(error){
         if(town.snapshot?.playerId===owner&&town.retryAvailable)showPendingRequest();
         return (error as Error).message;
        }
       },
      });
      return;
    }
    if(canPullValleyPrint(stop)){
      const saved=takeValleyPrint(morningStorage,session.nearby()?.id===VALLEY_PRINT_STOP_ID);
      if(saved){refreshValleyPrint();music.cue('craft');}
      feedback.textContent=saved?'Cider press print added to your Journal. The apples unanimously abstained.':'Your print could not be saved. Try the press again here.';
    }else feedback.textContent=stop.text;
    return;
  }
  if(session.room==='mossbank'&&stop.id.startsWith('mossbank-')&&!stop.transition){
    mossbank.show(stop.id as SurveyPlace);
    return;
  }
  if(town&&stop.id===SEWING_TABLE.id){
    showTailoring(sewingHost,town);
    return;
  }
  if(isLowerRoom(session.room)){
  if(stop.id===LOWER_RECOVERY_STOP){void depths.recoverPack();return;}
  if(stop.id===LANDING_BENCH.id){void depths.rest();return;}
  if(stop.id===COLLECTOR_BELL.id){void depths.ringCollector();return;}
  if(stop.id===COLLECTOR_SALVAGE_TRAY.id){
   const view=town?.depthsView;
   const ordinary=view?.progress.rematchSalvage?.ready||view?.collectorChallenge?.salvagePending;
   const dialAction=collectorDialAction(view);
   if(ordinary&&dialAction)openSalvageChoices(dialAction);
   else if(dialAction)void depths.collectDial();
   else if(ordinary)void depths.collectSalvage();
   else feedback.textContent=salvageTrayText();
   return;
  }
  const claim=lowerClaimByStop.get(stop.id);
  if(claim){
   if(town?.depthsView?.progress[LOWER_LOOT[claim].field])feedback.textContent='You already collected this chest.';
   else void depths.openChest(claim);
   return;
  }
 }
 if(pumpworks&&session.room==='pumpworks'&&stop.id==='pumpworks-bell'){
    const field=pumpworks.current();
    feedback.textContent=field?.pike==='equipped'?'Stand between the two floor marks, then Thrust at the bell.':
     field?.repeater==='equipped'?'Shoot at the bell, then try reloading while you walk.':
     field?.bow==='equipped'?pumpworks.bowHandling()+' Shoot at the bell.':field?.staff==='equipped'||field?.stormglass==='equipped'?'Try Pulse on the bell.':
     field?.rod==='equipped'||field?.blade==='equipped'||field?.maul==='equipped'?'Try Strike on the bell.':'Equip a weapon to ring the bell.';
    return;
  }
  if(pumpworks&&session.room==='pumpworks'&&stop.id==='pumpworks-hopper'){
    feedback.textContent='Dodge the marked lunge. Space or Strike attacks in reach. Shift or Brace reduces the hit.';
    return;
  }
  if(pumpworks&&session.room==='pumpworks'&&fieldStations[stop.id]){
    pumpworks.show(fieldStations[stop.id]);return;
  }
  if(pumpworks?.current()?.recovering&&stop.id==='lodging-exit'){
    goNamedDestination('lodging','lodging-note');return;
  }
  const pond=pondWatchId(stop.id);
  if(pond||stop.id==='commons-pond'){
    feedback.textContent='At '+stop.name+'.';
    stopWalkButton.hidden=true;
    openPanel(stop.name);
    mountPondWatch(body,{
     read:town?readSharedPondWatch:readLocalPondWatch,
     save:town?async(observation,choice,active)=>(await town.savePondWatch({observation,choice},active)).message:savePondObservation,
     walk:id=>goNamedDestination('square',id),
     previewPrint:previewPondPrint,chimeRoute:pondChimeRoute,
     needsRetry:town?()=>town.pondRetryAvailable:undefined,
     retry:town?async active=>(await town.savePondWatch(null,active)).message:undefined,
    },pond);
    stallButton('Walk inside the picnic pavilion',()=>goNamedDestination('square',picnicStop.id));
    if(companyMode&&stop.id==='commons-pond'&&(scene.wick?.memories??0)>=3){
     const dive=document.createElement('button');
     dive.type='button';
     dive.textContent=scene.wick?.tideSeed?'Inspect the tide lily seed':'Explore the Drowned Path';
     dive.onclick=()=>atlas(true);
     body.prepend(dive);
    }
    return;
  }
  if(stop.id===WORKSHOP_PRINT_STOP.id){
    if(townMode||!workshopPrint||session.room!=='workshop')return;
    const print=WORKSHOP_PRINTS[workshopPrint];
    openPanel(print.name);
    const inspection=document.createElement('div');
    inspection.className='workshop-print-inspection';
    const artwork=document.createElement('img');
    artwork.src=print.art;
    artwork.alt='';
    artwork.width=108;
    artwork.height=90;
    inspection.append(artwork,paragraph(print.story));
    if(workshopPrint==='pond'){
     if(scene.picnicLearned){
      const report=paragraph('The conductor has moved in. She pays one song a month, in arrears.');
      report.setAttribute('role','status');
      body.append(report);
      stallButton('Ask the moorhen for an encore',()=>{
       if(session.room!=='workshop'||workshopPrint!=='pond'||!scene.picnicLearned)return;
       report.textContent='♪ Three dots, two, one, two, three. The moorhen bows to her portrait.';
       music.cue('picnic-chorus');
      });
     }else stallButton('Learn the tune at the picnic pavilion',()=>goNamedDestination('square',picnicStop.id));
    }
    refreshWorkshopPrint();
    body.append(inspection,framePicker(currentFrame(morningStorage,frameRights()),frameRights(),id=>{
      refreshWorkshopPrint();
      if(!fitFrame(morningStorage,frameRights(),id))return false;
      refreshFrame();wakeRender();music.cue('craft');return true;
    }));
    return;
  }
  if(stop.id===SUNROOM_NOTEBOOK.id||stop.id===WORKSHOP_LODGE_BOARD.id){readHomePlanNote(stop);return;}
  if(stop.id===HOME_GUESTBOOK_STOP.id){
    if(homePlotId&&town?.snapshot?.position.homePlotId===homePlotId&&session.room.startsWith('home')){
      townUI?.showGuestbook(homePlotId);
    }
    return;
  }
  if(stop.id===WINDOWSILL_STOP.id&&town&&homePlotId){
    const plotId=homePlotId;
    openPanel(WINDOWSILL_STOP.name);
    cleanupWindowsill=showHomeWindowsill(body,town,plotId,()=>plotId===homePlotId&&session.nearby()?.id===stop.id);
    return;
  }
  if(stop.id===HOME_DISPLAY_STOP_IDS.entry||stop.id===HOME_DISPLAY_STOP_IDS.workroom){
    readHomeKeepsake(stop.id===HOME_DISPLAY_STOP_IDS.workroom?'workroom':'entry');return;
  }
  if(orchardAvailable()){
   if(stop.id===orchardTable.id){orchardUI.showTable();return;}
   const branch=orchardBranchFromStop(stop.id);
   if(branch){orchardUI.showBranch(stop,branch);return;}
  }
  if(stop.id.startsWith('outing-')){
    feedback.textContent='At '+stop.name+'.';
    outingUI.show();return;
  }
  if(stop.id==='cafe'){cafeUI?.show();tea?.link('cafe');return;}
  stop=resolvedStop(stop);
  if(stop.id==='residential-gate'){if(town)void enterNeighborhood(pendingDistrictId??(town.snapshot?.plot?addressForPlot(town.snapshot.plot.id).block:'1'),pendingHomePlotId);else openSharedTownChoice('Homes & neighbors');return;}
  if(session.room==='neighborhood'&&town&&stop.id==='neighborhood-directory'){if(pendingDistrictId){const id=pendingDistrictId,home=pendingHomePlotId;pendingDistrictId=undefined;pendingHomePlotId=undefined;void enterNeighborhood(id,home);}else townUI!.showNeighborhoods();return;}
  if(session.room==='neighborhood'&&districtId&&town&&stop.id.startsWith(HOME_SITE_PREFIX)){
   const id=plotAtAddress(districtId,Number(stop.id.slice(HOME_SITE_PREFIX.length)));
   const snapshot=town.snapshot;
   pendingHomePlotId=undefined;
   if(snapshot?.plots.some(plot=>plot.id===id)){void enterHome(id);return;}
   const site=snapshot?.housingSites?.find(site=>site.plotId===id);
   openPanel(stop.name);
   if(site){
    body.append(paragraph(constructionPhaseLabel(site.phase)+' · '+site.ownerName));
    body.append(paragraph(site.phase==='ready'
     ?'The owner can finish at the Housing Registry. Visits open after they collect the keys.'
     :'Work is underway. Visits open after the owner collects the keys.'));
    if(site.ownerId!==snapshot?.playerId)return;
   }else body.append(paragraph('Future home site. Homes are assigned a permanent address when earned at the Housing Registry.'));
   const registry=document.createElement('button');
   registry.type='button';
   registry.className='destination';
   registry.textContent='Walk to Housing Registry';
   registry.onclick=()=>goNamedDestination('square','plot');
   body.append(registry);
   return;
  }
  feedback.textContent='At '+stop.name+'.';
  if(stop.id==='carpentry-desk'){carpentryUI!.showDesk();commissionUI?.addNpcLink('carpentry-desk');return;}
  if(stop.id==='finishing-rack'){carpentryUI!.showRack();return;}
  if(stop.id.startsWith('pine-')&&(PINE_STATIONS as readonly string[]).includes(stop.id.slice(5))){carpentryUI!.showPine(stop.id.slice(5) as typeof PINE_STATIONS[number]);return;}
  if(stop.id.startsWith('garden-')||stop.id.startsWith('stake-')||stop.id==='allotment'){
    if(!workshop.state.garden){feedback.textContent='This town service needs its garden update before these actions are available.';return;}
    if(stop.id==='garden-beds'){gardenUI!.showBeds();return;}
    if(stop.id==='garden-desk'){gardenUI!.showDesk();return;}
    if(stop.id==='garden-field'){gardenUI!.showField();return;}
    if(stop.id==='garden-registry'){gardenUI!.showMarkers();return;}
    if(stop.id.startsWith('stake-')&&(STAKE_IDS as readonly string[]).includes(stop.id.slice(6))){gardenUI!.showStake(stop.id.slice(6) as StakeId);return;}
  }
  const job=workshop.state.job,objective=questStep(workshop.state);
  const dialogue=dialogueFor(stop.id,{room:session.room==='square'?'square':'workshop',questStage:objective.id as DialogueContext['questStage'],job:job?.recipe??'none',jobReady:!!job&&job.readyAt<=(remoteWorkshop?.now()??Date.now()),bridgeRestored:scene.bridgeRestored,bridgePhase:scene.bridgePhase,trailStamps:town?.snapshot?.trail?.stamps.length??0,pennantOwned:town?.snapshot?.trail?.pennantOwned??false,maintenanceSatisfied:!!(town?.snapshot?.lesson?.redeemed||town?.snapshot?.lesson?.legacySatisfied),...(town?.snapshot?{guidance:sharedObjective(town.snapshot,town.serverNow())}:{}),shared:townMode,phase:scene.climateState()?.phase??'day'});
  if(dialogue){
    openPanel(dialogue.title);
    const greeting=townMode?null:localGreeting(stop.id,localResident?.name,morningStorage,stop.id==='caretaker'?readPaperDoll().die:undefined);
    if(greeting)body.append(greeting.note);
    // Pip's old bear anecdote gives way to news. Keep work and save instructions.
    for(const line of greeting&&stop.id==='courier'?dialogue.lines.slice(2):dialogue.lines)body.append(paragraph(line));
    if(stop.id==='clerk'&&objective.id==='gather'){
      const depots=document.createElement('button');
      depots.type='button';
      depots.className='destination primary';
      depots.textContent='Find material depots';
      depots.onclick=showMaterialDepots;
      body.append(depots);
    }
    if(stop.id==='courier')parcel?.link('courier');
    if(['courier','clerk','caretaker'].includes(stop.id))commissionUI?.addNpcLink(stop.id as RecipientId|'courier');
    if(greeting?.visit)greeting.note.after(followNews(greeting.visit,id=>{
     if(id==='wax'){
      goNamedDestination('workshop','bench',()=>{
       if(atWorkshopBench()){openPanel('Wild beeswax');showWorkshopDecor(false);}
      });
      return;
     }
     if(id==='hollow'){goNamedDestination('trail',INKWOOD_BRIAR_PATH.id);return;}
     if(id==='post-boat'){workshop.showJournal('post-boat');return;}
     if(id==='bridge'){
      walkToPostBank();
      return;
     }
     goNamedDestination(id==='lookout'?'trail':'square',id);
    }));
    if(dialogue.action){const action=dialogue.action,button=document.createElement('button');button.type='button';button.className='destination';button.dataset.npcAction=action.destination;button.textContent=action.label;button.addEventListener('click',()=>{if(action.destination==='journal'){workshop.showJournal();return;}const target=worlds[session.room].stops.find(s=>s.id===action.destination||(action.destination==='workshop'&&s.id==='bench'));if(target)walkToPlace(target);});body.append(button);}
    if(stop.id==='caretaker'&&orchardAvailable()){
      const pantry=orchardUI.state;
      if(pantry&&(pantry.picked>0||pantry.snacks>0||objective.id==='bridge'||objective.id==='complete')){
        const guide=orchardGuide(pantry,orchardPort?.now()??Date.now(),townMode);
        const card=document.createElement('section'),title=document.createElement('h3');
        card.className='jun-orchard';
        title.textContent='Orchard work';
        card.append(title,paragraph(guide.detail));
        if(guide.to&&guide.button){
          const destination=guide.to;
          const button=document.createElement('button');
          button.type='button';
          button.className='destination';
          button.textContent=guide.button;
          button.onclick=()=>goNamedDestination('square',destination);
          card.append(button);
        }
        body.querySelector('p')?.after(card);
      }
    }
    if(!townMode&&['courier','clerk','caretaker'].includes(stop.id)){
      const memory=guestConversation(stop.id,'local',()=>workshop.state,()=>{workshop.showJournal();return body;});
      if(memory)body.append(memory);
    }
    const witness=town?.snapshot?.playerId;
    if(witness&&briarScores.report(witness))witnessSection(body,stop.id,witnessBook,witness);
    return;
  }
  const study=stop.id.startsWith('survey-')?surveyId(stop.id.slice(7)):undefined;if(study){workshop.showSketchbook(study);return;}
  if (stop.id === 'bridge' || stop.id === 'trail-gate' && !scene.bridgeRestored) {
    if (town) townUI!.showBridge();
    else{
      openSharedTownChoice('Bridge committee','Repair the shared bridge in practice town, or carry Pip’s parcel across the solo footbridge. Your workshop in this browser has its own save.');
      parcel?.link('bridge');
    }
    return;
  }
  if(stop.id===INKWOOD_GLASSHOUSE.id&&!stop.transition){
    if(town?.snapshot?.glasshouse&&glasshouseUI)glasshouseUI.show();
    else{openPanel(stop.name);body.append(paragraph(stop.text));}
    return;
  }
  if(stop.id==='glasshouse-keeper'&&town){
    openPanel(stop.name);
    showNurseryKeeper(body,town,()=>session.room==='glasshouse'&&session.nearby()?.id===stop.id,
      ()=>goNamedDestination('glasshouse',INKMINT_STATIONS.tray));
    return;
  }
  if(town?.snapshot?.inkmint&&session.room==='glasshouse'&&(stop.id===INKMINT_STATIONS.tray||stop.id===INKMINT_STATIONS.pottery)){
    const station=stop.id===INKMINT_STATIONS.tray?'tray':'pottery';
    const next=station==='tray'?INKMINT_STATIONS.pottery:INKMINT_STATIONS.tray;
    openPanel(stop.name);
    cleanupInkmint=showInkmint(body,town,station,()=>session.room==='glasshouse'&&session.nearby()?.id===stop.id,
      ()=>goNamedDestination('glasshouse',next),inkmintForJournal()?.home);
    return;
  }
  if(session.room==='glasshouse'&&!stop.transition){
    openPanel(stop.name);body.append(paragraph(stop.text));return;
  }
  if(cleft&&session.room===MOONPOOL&&!stop.transition){
   visitMoonpool({body,guard:scene.sash===2,boots:scene.mosswalkBoots,bank:beginBank,rematch:()=>launchBank(true),running:!!scene.bankRun,actor:()=>scene.encounterActor(),open:openPanel,bench:()=>goNamedDestination('workshop','bench'),storage:morningStorage,sound:cue=>music.cue(cue),
    walk:target=>goNamedDestination(MOONPOOL,target.id),refresh:()=>{refreshMoonpool();wakeRender();}},stop);
   return;
  }
  if(tea&&session.room==='trail'&&stop.id===tinId){tea.show();return;}
  if(cleft&&session.room==='trail'&&stop.id===ECHO_CLEFT.id){cleft.cave();return;}
  if(parcel&&session.room==='trail'&&(stop.id==='trailhead'||stop.id==='lookout'||stop.id==='old-sign')){
    parcel.show(stop.id);tea?.link(stop.id);showSketchLink(stop.id);
    if(stop.id==='trailhead')moleLink({body,chase:launchDig,visitNell:()=>goNamedDestination('square',RUG_COUNTER.id,rugCounter),storage:morningStorage,open:openPanel,walk:goNamedDestination,sound:cue=>music.cue(cue)},true);
    return;
  }
  if(town&&session.room==='trail'&&(TRAIL_LANDMARK_IDS as readonly string[]).includes(stop.id)){townUI!.showTrail(stop.id);return;}
  if(!town&&(stop.id==='plot'||stop.id==='home-front')){openSharedTownChoice(stop.id==='plot'?'Housing Registry':'Home visits',stop.id==='plot'?stop.text:'Earned homes and their front doors are in shared practice. Your browser-only workshop stays saved separately.');return;}
  if(town&&stop.id==='plot'){townUI!.showPlots();return;}
  if(town&&stop.id==='home-front'){const target=pendingHomePlotId??town.snapshot?.plot?.id;pendingHomePlotId=undefined;if(target)void enterHome(target);else townUI!.showPlots();return;}
  if(['scrap','timber','supplies'].includes(stop.id)){workshop.showResource(stop.id as 'scrap'|'timber'|'supplies');return;}
  if(stop.id==='bench'){workshop.showBench();return;}
  if(stop.id.startsWith('commons-')){
    openPanel(stop.name);
    const walkBack=()=>goNamedDestination('square','workshop');
    if(stop.id==='commons-riverwalk'){
     cleanupRiverSurvey=showRiverSurvey(body,action=>{
      if(!town){if(action.kind==='cast')save();refreshRiverCast();}
      else wakeRender();
     },walkBack,riverPort,music.cue,hook);
     if(companyMode){
      const mill=document.createElement('button');mill.type='button';mill.textContent='Riverwalk mill · Crew ledger';
      mill.onclick=()=>atlas(false,true);body.prepend(mill);
     }
     return;
    }
    body.append(paragraph(stop.text));
    const back=document.createElement('button');back.type='button';
    back.textContent='Walk to the old square';back.onclick=walkBack;body.append(back);
    return;
  }
  if (stop.id==='lodging-note') {
    const field=pumpworks?.current();
    if(!resting()&&field&&field.health<trainingHealth(field.training)){pumpworks?.show('bed');return;}
    openPanel(stop.name);
    const note=document.createElement('div');
    note.className='lodging-note';
    const arrivalLine=localResident&&'story' in localResident&&localResident.story?ARRIVAL_STORIES[localResident.story].note:null;
    note.append(paragraph(arrivalLine?arrivalLine+' Marlow at the clerk’s desk has your first job.':stop.text));
    const actions=document.createElement('div');
    actions.className='lodging-note-actions';
    const visit=document.createElement('button');
    visit.type='button';
    visit.className='destination primary';
    visit.textContent='Walk to Marlow';
    visit.onclick=()=>goNamedDestination('square','clerk');
    const leave=document.createElement('button');
    leave.type='button';
    leave.className='destination';
    leave.textContent='Step outside';
    leave.onclick=()=>goNamedDestination('lodging','lodging-exit');
    actions.append(visit,leave);
    note.append(actions);
    body.append(note);
    return;
  }
  if (stop.transition) {
    if(stop.id==='lodging-exit'&&morning.record?.phase==='awake'){void changeMorning('leave');return;}
    if(town){void enterRemotePortal(stop);return;}
    if(stop.id===MOSSBANK_VALLEY_ROAD.id&&!mossbankSurvey?.finished)return;
    if(session.room===BRIAR_HOLLOW)localHollow?.leave();
    const from=session.room;
    session.enter(stop.transition, stop.arrival); music.setLocation(stop.transition,stop.arrival); confirmedDoor(from,stop.transition); save(); focusWorld(); feedback.textContent = stop.id===CAVE_EXIT.id?
     (scene.stampFollows?'Stamp is on duty. The post may now arrive slightly nibbled.':'Back at Echo Cleft. The night post is open.'):
     stop.id==='trail-gate'&&readParcel(morningStorage)?.has('receipt')?
      lampDirection()??inkwoodNote(readParcel(morningStorage),hasRootglass(morningStorage),readSash(morningStorage)):
     stop.transition==='trail'?scene.guideInk?inkHint[scene.guideInk]:'Inkwood trail. Check the stump for tracks or head uphill to the bird sign. Your Journal keeps the clues.':stop.id===MOSSBANK_VALLEY_ROAD.id?'Hidden Valley. Follow the road up to the orchard or down to the cider court.':stop.id==='valley-mossbank-road'?'Back above the Mossbank sawmill.':stop.id==='pumpworks-door'?'Gear up at the locker. The hopper guards the far bank.':stop.id==='mossbank-road'?'Mossbank outskirts. See Wren at the sawmill.':stop.id==='mossbank-return'?'Back by the Ledgerwick orchard.':stop.id==='pumpworks-exit'?'Back in Willow meadow.':stop.id==='lodging-exit'?'Follow the path east to Marlow.':stop.id==='trail-exit'?'Back in Ledgerwick. Pip’s footbridge still holds. No committee required.':stop.transition==='lodging'?'One room, two adequate blankets. Look for the note by the bed.':stop.transition==='garden'?'Your allotment. Inspect the beds or visit the attendant.':stop.transition === 'workshop' ? workshopArrivalNote() : (scene.bridgeRestored?'Back in the square. The bridge is repaired; the committee has finally earned its name.':'Back in the square. The committee has made no measurable progress.');
  if(session.room==='workshop')offerPlanterWalk();
  } else {
    openPanel(stop.name); body.append(paragraph(stop.text));
    const note = paragraph(townMode?'Shared practice keeps your town projects and home progress.':'This workshop is saved in this browser. Shared bridge donations and plot ownership use the separate shared-practice town.'); note.className = 'disclosure'; body.append(note);
  }
}
function canPreviewPost(){
 return !townMode&&scene.postmark&&session.room==='square'&&besideSkiff(session.position)&&
   !namedWalk&&!placeWalk&&!session.path.length;
}
// The training compass is a starting point, not a new stop. Leave
// nearby residents, the guided walk and the shared town in control.
function firstErrand(){
 if(townMode||session.room!=='square'||namedWalk||placeWalk||session.path.length||
    Math.hypot(session.position.x-24,session.position.y-25)>1.6)return;
 const state=workshop.state;
 if(state.stats.plantersCrafted||state.job)return;
 return orientationMaterials(state)?.target;
}
function returnToSeal(){
 if(!scene.bankRun||session.room!==MOONPOOL||session.locked||panel.open||!scene.roomReady)return;
 const counter=parryStamp(scene.bankRun,session.position);
 if(counter!==scene.bankRun){
  scene.bankRun=counter;
  bankTime=performance.now();
  music.cue('clasp-riposte');
  feedback.textContent=bankHint(counter,session.position);
  return;
 }
 const target=sealStride(scene.bankRun,session.position);
 if(target){
  scene.onSteer?.();
  session.walk(target);
 }
}
function interact() {
  if (!scene.roomReady) return;
  if(scene.ram){grabRam();return;}
  if(scene.volley){swingBasket();return;}
  if(scene.moleRun){stompHere();return;}
  if(scene.bankRun&&!canPauseBank(scene.bankRun,session.nearby()?.id)){returnToSeal();return;}
  if (resting()&&!panel.open){void changeMorning('wake');return;}
  if (sharedBedResting()&&!panel.open){pumpworks.show('bed');return;}
  if (session.locked) return;
  const stop = session.nearby();
  if (stop){namedWalk=null;placeWalk=null;session.stop();activate(stop);return;}
  if(canPreviewPost()){workshop.showJournal('post-boat');return;}
  const next=firstErrand();
  if(next)goNamedDestination(next==='bench'?'workshop':'square',next);
}
if(!townMode)scene.onBridgeStep=id=>{
  if(!panel.open&&!transitionBusy&&session.nearby()?.id===id)interact();
};
wakeButton.addEventListener('click', interact);
interactButton.addEventListener('click', interact);
document.addEventListener('keydown', e => {
  if (e.repeat || (session.locked&&!resting()&&!sharedBedResting()) || !(e.key === 'e' || e.key === 'E' || e.key === 'Enter')) return;
  if (e.target instanceof HTMLElement && e.target.closest('button,input,dialog,[data-ui-scroll]')) return;
  e.preventDefault(); interact();
});
const paintMeadow=companyMode?meadowHud(document.querySelector<HTMLElement>('.world-wrap')!,async()=>{
 await flushMovement(true);if(needResync||!nearStorm(session))throw Error('Position changed');
},cue=>music.cue(cue)):null;
if(paintMeadow)scene.hartInput=paintMeadow;
let bankTime=0;
function changeTidePin(expected:'stored'|'worn'){
 if(townMode||!wearSeal(morningStorage,expected))return false;
 refreshMoonpool();wakeRender();music.cue('glass-west');
 return true;
}
function tidePinControl(){
 let state=sealState(morningStorage);
 if(!state)return;
 body.append(paragraph(starEarned(morningStorage)?
  'Tide pin · Star enamel. Wear it for 0.35 seconds more on every seal and another 0.25 on the third.':
  'Tide pin · Wear it for 0.35 seconds longer on each gold seal in Bank run.'));
 const label=()=>state==='stored'?'Wear the Tide pin':'Store the Tide pin';
 const toggle=stallButton(label(),()=>{
  if(!state||!changeTidePin(state)){
   toggle.disabled=true;toggle.textContent='Reopen the Journal to check the pin.';return;
  }
  state=sealState(morningStorage);toggle.textContent=label();
 });
}
function beginBank(){launchBank(false);}
function launchBank(double:boolean){
 if(scene.bankRun){
  scene.bankRun=undefined;closePanel();feedback.textContent='Appeal withdrawn. No fees. Yet.';return;
 }
 if(townMode||session.room!==MOONPOOL||!qualified(morningStorage))return;
 const pin=sealState(morningStorage);
 if(double&&!pin){feedback.textContent='Earn a Tide pin in Bank run first.';return;}
 if(!onBank(session.position)){goNamedDestination(MOONPOOL,MICA_SEAM.id);return;}
 closePanel();session.stop();focusWorld();wakeRender();
 refreshSash();
 scene.bankRun=startRun(session.position,pin==='worn',scene.mosswalkBoots,scene.sash===2,{double,star:starEarned(morningStorage)});
 bankTime=performance.now();music.cue('tunnel-roll');
}
function offerAppealRug(){
 const current=rugs.read();
 const rug=RUGS.find(r=>r.id==='appeal')!;
 const preview=stallButton('Preview Floor of appeals',()=>{
  if(!preview.isConnected||!rugRights().star)return;
  const sample=roomSample(workshop.state,'appeal',workshopPrint);
  const note=paragraph(rug.story);
  note.role='status';
  const wear=current!=='appeal';
  const walk=stallButton(wear?'Lay rug and walk home':'Walk home to the rug',()=>{
   if(!walk.isConnected||walk.disabled)return;
   if(!rugRights().star||rugs.read()!==current){
    note.textContent='The room changed. Check Workshop rugs in the Journal.';
    walk.disabled=true;return;
   }
   if(wear&&!rugs.apply('appeal')){
    note.textContent='Couldn’t save the rug. Check storage and try again.';return;
   }
   walk.disabled=true;
   goNamedDestination('workshop',null,()=>{
    if(rugs.read()==='appeal')feedback.textContent='Floor of appeals. Your objection has been walked all over.';
   });
  });
  const cancel=stallButton(wear?'Keep my current rug':'Hide preview',()=>{
   sample.replaceWith(preview);note.remove();walk.remove();cancel.remove();
   preview.focus();
  });
  preview.replaceWith(sample,note,walk,cancel);
  walk.focus({preventScroll:true});sample.scrollIntoView({block:'start'});
 });
}
function finishBank(run:BankRun){
 scene.bankRun=undefined;feedback.textContent=bankHint(run);
 if(run.phase==='left')return;
 session.stop();
 const won=run.phase==='won';
 openPanel(won?'Return to sender':'Overdrawn');
 if(run.double&&won&&!run.answered){
  body.append(paragraph('Three singles. The clerk insists on at least one double. Bait both claws near the middle of the bank.'));
  stallButton('Retry Double entry',()=>launchBank(true));return;
 }
 body.append(paragraph(run.double?(won?
   run.crossedClaws?'The clerk tries to shake your hand. Untangling takes several minutes.':'“I counted twice,” says the clerk. “That was my mistake.”':
   'The clerk remembers which way you dodged. Leave both circles, then step on the gold seal.') :
   won?'“You cannot stamp a civil servant.” The clerk checks the bylaws. “Apparently you can.”':
   'The clerk files your appeal under Lunch. Move sideways when the ring turns red. Wait for gold before running back.'));
 if(won){
  music.cue('appeal-upheld');
  const claim=()=>{
   if(run.double){
    if(!awardStar(morningStorage,run))return false;
    refreshMoonpool();wakeRender();
   }else if(!awardSeal(morningStorage,run))return false;
   body.prepend(tidePresentation(starEarned(morningStorage)));
   tidePinControl();
   if(run.double)offerAppealRug();
   return true;
  };
  if(!claim()){
   const retry=stallButton('Check storage and retry saving the Tide pin',()=>{if(claim())retry.remove();});
  }
 }
 if(run.double)stallButton('Retry Double entry',()=>launchBank(true));
 else if(won&&sealState(morningStorage)){
  body.append(paragraph('Double entry · Dodge both rings and return three stamps, including one double. The clerk remembers your last escape.'));
  stallButton('Double entry · Face both claws',()=>launchBank(true));
 }
 stallButton('Try another bank run',beginBank);
}
let daceTime=0;
const returnPost=new ReturnPost();
let lastPostTick=0;
function tickPost(now:number){
 const elapsed=now-lastPostTick;lastPostTick=now;
 if(townMode||scene.postmark||!scene.travelLens||session.room!=='square'||
    !besideSkiff(session.position)||panel.open||session.locked||!scene.roomReady||
    document.hidden||elapsed>450||session.snapshot().walking){
  returnPost.reset();return;
 }
 const result=returnPost.follow(now,scene.travelLens,morningStorage);
 if(result==='found'){
  scene.postmark=true;refreshWorkshopPrint();refreshFrame();wakeRender();music.cue('letter-lock');
  feedback.textContent='Postage paid! A sunset for your wall and a frame to match.';
 }else if(result==='retry')feedback.textContent='Post delayed. Check storage, step away and return.';
}
function tickDace(now:number){
 if(townMode||!scene.micaTaken||scene.dace.step===glints.length)return;
 if(session.room!==MOONPOOL){
  if(daceTime){scene.dace.reset();daceTime=0;}
  return;
 }
 const dt=daceTime?now-daceTime:0;daceTime=now;
 if(panel.open||session.locked||scene.bankRun||!scene.roomReady||document.hidden||dt>450){
  scene.dace.pause();return;
 }
 const result=scene.dace.follow(session.position,dt,morningStorage);
 if(result==='follow'){
  music.cue(scene.dace.step===1?'dace-rise':'dace-fall');
  feedback.textContent=scene.dace.step===1?'1 / 3 · Follow the dace to the middle spark.':'2 / 3 · One more spark by the sign.';
 }else if(result==='found'){
  music.cue('dace-song');
  feedback.textContent='Sunscale unlocked! Fit the fish lantern at your work bench.';
 }else if(result==='retry')feedback.textContent='Couldn’t save Sunscale. Check storage, step away and return.';
}
let lastDig=0;
scene.onMole=()=>{
 if(townMode||session.room!=='trail'||!readParcel(morningStorage)?.has('receipt'))return false;
 if(session.nearby()?.id==='trailhead'&&insideDig(session.position))launchDig();
 else goNamedDestination('trail','trailhead',launchDig);
 return true;
};
function launchDig(){
 if(townMode||session.room!=='trail'||!readParcel(morningStorage)?.has('receipt'))return;
 if(!insideDig(session.position)){goNamedDestination('trail','trailhead');return;}
 closePanel();session.stop();focusWorld();wakeRender();
 scene.moleRun=beginRun();lastDig=performance.now();music.cue('double-knock');
}
function stompHere(){
 const run=scene.moleRun;
 if(!run||session.locked||!scene.roomReady||panel.open||document.hidden)return;
 const next=stomp(run,session.position);
 if(next===run)return;
 scene.moleRun=next;lastDig=performance.now();music.cue('stone-step');wakeRender();
}
scene.onStomp=stompHere;
function finishDig(run:MoleRun){
 scene.moleRun=undefined;
 feedback.textContent=moleHint(run);
 if(run.phase==='left')return;
 session.stop();
 const won=run.phase==='won';
 openPanel(won?'Grounds for complaint':'Two bumps');
 if(won){
  const claim=()=>{
   if(!fileRun(morningStorage,run))return false;
   feedback.textContent='Rootglass · ready for Nell’s loom or your Moonpool lamp.';
   body.append(paragraph('Rootglass earned. “You used my head to do the digging. I shall invoice you for the thinking.”'));
   stallButton('Walk to Nell · Learn to weave a sash',()=>goNamedDestination('square',RUG_COUNTER.id,rugCounter));
   if(hasMica(morningStorage))stallButton('Take Rootglass to the bench',()=>goNamedDestination('workshop','bench'));
   else stallButton('Walk to the bells',()=>goNamedDestination('trail','echo-cleft'));
   return true;
  };
  if(!claim()){
   const retry=stallButton('Check storage and retry saving Rootglass',()=>{if(claim())retry.remove();});
  }
 }else body.append(paragraph('“My apologies. I was aiming for your shoes.” Step past a green crystal until it shines, then stomp. Your supplies are safe.'));
 stallButton('Lure the mole again',launchDig);
}
function updateDig(now:number){
 const run=scene.moleRun;
 if(!run)return '';
 const dt=now-lastDig;lastDig=now;
 if(session.room!=='trail'){scene.moleRun=undefined;return '';}
 if(panel.open||document.hidden||session.locked||!scene.roomReady)return 'Paused';
 const next=tickMole(run,session.position,dt);
 if(next.phase==='won'||next.phase==='lost'||next.phase==='left'){finishDig(next);return '';}
 scene.moleRun=next;
 if(next.phase!==run.phase){
  if(next.phase==='dig')music.cue('tunnel-roll');
  if(next.phase==='surface')music.cue(next.result==='glass'?'root-chord':next.result==='hit'?'claw-snap':'double-knock');
 }
 const note=moleHint(next);
 if(feedback.textContent!==note)feedback.textContent=note;
 return next.phase==='listen'?(lineUp(next,session.position)>=0?'Stomp!':'Stomp'):next.phase==='surface'?'Surfacing':'Digging';
}
let lastRam=0;
function grabRam(){
 const r=scene.ram;
 if(!r||session.locked||panel.open||document.hidden||!scene.roomReady)return;
 const next=snag(r,session.position);
 if(next===r)return;
 scene.ram=next;wakeRender();
 music.cue(next.phase==='hold'?'ram-pull':'slice-fruit');
}
scene.onSnag=grabRam;
function updateRam(now:number){
 const r=scene.ram;
 if(!r)return '';
 const dt=now-lastRam;lastRam=now;
 if(session.room!=='square'||!inYard(session.position)){
  scene.ram=undefined;feedback.textContent='Hydraulic heads back to pasture.';return '';
 }
 if(panel.open||document.hidden||session.locked||!scene.roomReady)return 'Paused';
 const n=ramStep(r,session.position,dt);
 if(!n){
  scene.ram=undefined;
  if(r.caught===2){
   feedback.textContent=scene.ramFree?'Both burrs free. Hydraulic can hear himself think.':'Check the stall. Try again if the bells are missing.';
  }else feedback.textContent='Three bumps! Miri offers a rematch and a comb.';
  return '';
 }
 scene.ram=n;
 if(n.phase!==r.phase){
  if(n.phase==='paw')music.cue('ram-stamp');
  if(n.phase==='pluck'){
   music.cue('fleece-bell');
   // Commit at the second pluck, even if the player walks off mid-celebration.
   if(n.caught===2&&!scene.ramFree&&navigator.locks){
    void navigator.locks.request(springKey,()=>freeRam(morningStorage,n))
     .then(refreshSpring).catch(()=>{/* No bells on an unconfirmed write. */});
   }
  }
  if(n.phase==='bump')music.cue('skep-thump');
  if(n.phase==='miss'||n.phase==='slip')music.cue('snuff');
 }
 const ready=ramReady(n,session.position);
 const hint=n.phase==='hold'?(Math.abs(n.dir.y)>=Math.abs(n.dir.x)?'Pull ← or →':'Pull ↑ or ↓'):
  n.phase==='pluck'?'Burr free!':n.phase==='bump'?'Ouch!':n.phase==='slip'?'Slipped!':ready?'Grab!':
  n.phase==='miss'?'Close in!':n.cool?'Too early':n.phase==='paw'?'Watch the brass':'Face him or sidestep';
 const message=n.caught+'/2 · '+n.bumps+' bumps · '+hint;
 if(feedback.textContent!==message)feedback.textContent=message;
 return ready?'Grab!':n.phase==='hold'?'Move sideways':n.cool?'Recover':'Watch';
}
function swingBasket(){
 const r=scene.volley;
 if(!r||session.locked||panel.open||document.hidden||!scene.roomReady)return;
 const next=swing(r,session.position);
 if(next===r)return;
 scene.volley=next;wakeRender();
 music.cue(next.phase==='return'?'basket-pop':'slice-fruit');
}
scene.onApple=swingBasket;
window.addEventListener('keydown',event=>{
 if(scene.ram&&event.code==='Space'&&!event.repeat&&!panel.open&&!session.locked){
  event.preventDefault();grabRam();return;
 }
 if(!scene.volley||event.code!=='Space'||event.repeat||panel.open||session.locked)return;
 event.preventDefault();swingBasket();
});
function updateRally(now:number){
 const r=scene.volley;
 if(!r)return '';
 const dt=now-lastServe;lastServe=now;
 const feet=session.position;
 if(session.room!=='square'||Math.abs(feet.x-104)>4||Math.abs(feet.y-45)>3){
  scene.volley=undefined;feedback.textContent='Bramley keeps packing.';return '';
 }
 if(panel.open||document.hidden||session.locked||!scene.roomReady)return 'Paused';
 const next=advanceRally(r,feet,dt);
 if(!next){
  scene.volley=undefined;
  if(winner(r)){
   feedback.textContent='Bramley ties the string…';
   void orchardUI.collectRally(currentParcel,r).then(ok=>{
    if(ok)music.cue('jar-lid');
    if(session.room==='square'&&!panel.open)feedback.textContent=ok?'Packed snack +1 · Bramley has waived the bat tax.':'Check the cart. No extra snack taken.';
   });
  }else feedback.textContent='Two drops! Try again at the cart. Still packing.';
  return '';
 }
 scene.volley=next;
 if(next.phase!==r.phase){
  if(next.phase==='fall')music.cue('bat-toss');
  if(next.phase==='drop')music.cue('crush-fruit');
 }
 const hot=inReach(next,feet)&&!next.cooldown;
 const hint=next.phase==='return'?'Returned!':next.phase==='drop'?'Windfall!':hot?'Swing now!':next.target.x<104?'← Chase left':'Chase right →';
 const message=next.hits+'/3 · '+next.missed+' drops · '+hint;
 if(feedback.textContent!==message)feedback.textContent=message;
 return next.phase==='fall'?(next.cooldown?'Recover':hot?'Swing!':'Swing'):'Watch';
}
function tickBank(now:number){
 const run=scene.bankRun;
 if(!run)return;
 const elapsed=now-bankTime;
 bankTime=now;
 if(session.room!==MOONPOOL){scene.bankRun=undefined;return;}
 if(panel.open||document.hidden||session.locked||!scene.roomReady)return;
 const next=advanceRun(run,session.position,elapsed);
 if(next.phase==='won'||next.phase==='lost'||next.phase==='left'){finishBank(next);return;}
 scene.bankRun=next;
 if(next.hooked&&!run.hooked)music.cue('catch-cord');
 if(next.phase==='tell'&&canParry(next,session.position)&&!canParry(run,session.position))music.cue('opening');
 if(next.phase!==run.phase){
  if(next.phase==='tell')music.cue(next.second?'double-knock':'tunnel-roll');
  if(next.phase==='impact')music.cue(next.guard==='caught'?'warp-set':next.dodged?'stone-step':'claw-snap');
  if(next.phase==='return')music.cue(closeShave(next)?'root-chord':'glass-east');
  if(next.phase==='counter')music.cue(next.hooked?'cross-claws':'paper-wings');
 }
 if(next.phase==='counter'&&run.age<stampFlightMs&&next.age>=stampFlightMs)music.cue('wax-crack');
 const note=bankHint(next,session.position);
 if(feedback.textContent!==note)feedback.textContent=note;
}
scene.onFrame = () => {
  scene.carryingPearl=!!namedWalk?.pearl;
  if(replyToWave&&replyToWave.room!==session.room)clearWaveReply();
  const meadowNote=paintMeadow?.(ready&&!session.locked&&!panel.open&&!needResync&&!!town?.snapshot&&nearStorm(session),session.position);
  const now=performance.now();
  pumpworks?.tick(now);
  if(localHollow&&session.room===BRIAR_HOLLOW){
   const lastCrash=localHollow.crashAt;
   localHollow.tick(now,session.position,panel.open||session.locked||document.hidden||!scene.roomReady);
   if(lastCrash!==localHollow.crashAt)music.cue('skep-thump');
  }
  // Only replace the orientation line. Leave rewards, retries and
  // messages from the print press or the optional drill intact.
  if(session.room===BRIAR_HOLLOW&&!panel.open&&!session.locked&&scene.roomReady){
   const current=feedback.textContent??'';
   const next=hollowHint(current,inHollow(session.position),briarView(),briarClock(),scene.briarChalk,localHollow);
   if(next!==current)feedback.textContent=next;
  }
  briarControls.paint();
  paintHomeOpening();
  if(town)paintJournalReady();
  const briarPhase=session.room===BRIAR_HOLLOW?briarView()?.field.foe.phase:undefined;
  const thunder=town&&nearStorm(session)?meadowCue(performance.now()):'none';
  music.battle(!!scene.ram||!!scene.volley||!!scene.moleRun||!!scene.bankRun||thunder==='clear'||thunder==='warning'||thunder==='surge'||
    session.room==='pumpworks'&&!!pumpworks?.encounterActive()||
    isLowerRoom(session.room)&&town?.depthsView?.room===session.room&&!!town.depthsView.enemy||
    !!briarPhase&&briarPhase!=='patrol'&&briarPhase!=='cleared',now);
  frameLimit(!ready||!!scene.ram||!!scene.volley||!!scene.moleRun||!!scene.bankRun||panel.open||now<wakeRenderUntil||scene.needsFullRate()||pumpworks?.encounterActive()||session.room===BRIAR_HOLLOW&&!!briarView()?.field.health&&briarPhase!=='cleared'||isLowerRoom(session.room)&&!!town?.depthsView?.enemy?0:10);
  if(panel.open){const second=Math.floor((town?.serverNow()??Date.now())/1000);if(second!==guidanceSecond){guidanceSecond=second;paintGuideObjective();paintHousingJournal();}}
  if(town&&!document.hidden)void flushMovement().catch(()=>{});
  else if(!town)music.setLocation(session.room,session.position);
  if (!ready) {
    ready = true; document.querySelector('#boot')?.remove();
    if(!town&&feedback.textContent===FIRST_DEPOT_HINT)feedback.textContent=openingFieldNote(workshop.state,Date.now());
    if(!town)offerWoodlandReturn();
    const canvas = document.querySelector('canvas')!; canvas.tabIndex = 0; canvas.setAttribute('aria-label', 'Walkable neighborhood. Use Places for named destinations.'); canvas.setAttribute('aria-describedby', 'instructions'); focusWorld();
    if(town){needResync=true;session.lock(true);void town.load().then(()=>{
      // A coalesced load may already have delivered its snapshot before this first frame.
      // Reuse only the client's confirmed current snapshot to finish the pending resume.
      if(needResync&&town.snapshot)adoptTownPosition(town.snapshot);town.connect();
     if(companyMode){
       void readWick().then(g=>{scene.wick=g;}).catch(()=>{});
      }
      if(companyMode&&launchParams.has('arrival')){
       window.history.replaceState(null,'','/play?town&company');
       atlas(false,false,false,true);
      }
    }).catch(()=>companyMode?window.location.replace('/'):townUI!.showLogin(()=>closePanel()));}
  }
  pumpworks?.paintHealth(session.room==='pumpworks'||(session.room==='lodging'&&!!pumpworks.current()?.recovering),session.room==='pumpworks');
  if(openRecovery&&scene.roomReady&&!panel.open){
    if(session.room==='lodging'||townMode&&session.room==='pumpworks'){
     openRecovery=false;
     if(session.room==='lodging'&&townMode)feedback.textContent='Back at the workshop. Get up when you’re ready.';
     pumpworks.show(session.room==='lodging'?'bed':'bench');
    }
  }
  if(companyMode&&town?.snapshot&&scene.residents.length)session.shareMeadowApproach(town.snapshot.playerId,scene.residents);
  const hideSteps=session.room!=='quay'||!scene.roomReady||transitionBusy;
  if(quaySteps.hidden!==hideSteps)quaySteps.hidden=hideSteps;
  if(session.room==='quay'&&town?.snapshot)session.shareBeach(town.snapshot.playerId,scene.residents);
  const canGreet=session.room==='quay'&&town?.snapshot&&!needResync&&scene.roomReady&&!transitionBusy&&
    onSignalBeach(session.position)&&!replyToWave&&scene.localWaveUntil+WAVE_COOLDOWN_MS-WAVE_VISIBLE_MS<=town.serverNow()&&
    scene.residents.some(p=>p.room==='quay'&&onSignalBeach(p.position)&&!nearbyChat?.isMuted(p.id));
  if(beachWave.hidden===!!canGreet)beachWave.hidden=!canGreet;
  const arrival = session.takeArrival();
  if(arrival)finishNamedArrival(arrival);
  followNamedWalk();paintPlaceArrival();
  const hideStopWalk = !canStopAssistedWalk();
  if (stopWalkButton.hidden !== hideStopWalk) {
    const shouldRestoreFocus = hideStopWalk && document.activeElement === stopWalkButton && !panel.open;
    stopWalkButton.hidden = hideStopWalk;
    if (shouldRestoreFocus) focusWorld();
  }
  const ration=isLowerRoom(session.room)?currentLowerRecovery():undefined;
  if(session.setLowerRecovery(ration?.room===session.room?ration.stop:null)&&placeWalk?.stopId===LOWER_RECOVERY_STOP){
   session.stop();placeWalk=null;feedback.textContent='The pickup changed. Check your Journal.';
  }
  const nearby=session.nearby(),stop=nearby?resolvedStop(nearby):undefined;
  const district=session.room==='square'?townDistrict(session.position):null;
  const lowerFloor=isLowerRoom(session.room)?(session.room==='pumpworks-depths'?'Lower Pumpworks':'Lower sluice'):null;
  const lowerArea=isLowerRoom(session.room)?lowerAreaAt(session.room,session.position)?.name:null;
  depths.paint(lowerFloor!==null,lowerArea??null);
  const pullValleyPrint=canPullValleyPrint(stop);
  const claim=stop?lowerClaimByStop.get(stop.id):undefined;
  const chestClaimed=claim&&!!town?.depthsView?.progress[LOWER_LOOT[claim].field];
  const recoveringInBed=sharedBedResting();
  const challenge=town?.depthsView?.collectorChallenge?.status;
  const bellAction=stop?.id===COLLECTOR_BELL.id?(challenge==='available'||challenge==='won'||challenge==='ended'?'Ring for rematch':'Inspect bell'):undefined;
  const trayNearby=stop?.id===COLLECTOR_SALVAGE_TRAY.id;
  const trayView=trayNearby&&town?.depthsView?.room==='pumpworks-sluice'?town.depthsView:null;
  const trayChecking=trayNearby&&!trayView;
  const reserved=trayView?.progress.rematchSalvage?.ready||trayView?.collectorChallenge?.salvagePending;
  const trayWait=trayView&&!reserved?collectorSalvageRemaining(trayView.progress,trayView.serverAt):0;
  const trayClock=trayWait?salvageWaitLabel(trayWait):null;
  const dialAction=trayView?collectorDialAction(trayView):undefined;
  const trayAction=trayNearby?
   (trayChecking?'Checking salvage tray…':dialAction&&reserved?'Open salvage tray':dialAction??(reserved?'Collect 1 Scrap':trayClock?'Salvage in '+trayClock.short:'Inspect salvage tray')):undefined;
  const trayActionLabel=trayClock&&!dialAction?'Inspect salvage tray. Next salvage in about '+trayClock.spoken:trayAction;
  const briarPress=stop?.id===BRIAR_PRINT_STOP.id?
   hasLeaf()?'Preview woodland print':
   briarPrintAvailable()?'Pull woodland print':'Inspect woodland print press':undefined;
  const mosswardReady=stop?.id===MOSSWARD_POST.id&&(localHollow?.victory??wonBriarBout(town?.snapshot?.quest.awarded));
  const survey=session.room==='square'?currentSurvey():undefined;
  const compass=survey===undefined?'':surveyCompass(survey,session.position);
  // The first frame of a clean splash must already accept the return.
  tickBank(now);
  const pauseBank=scene.bankRun&&canPauseBank(scene.bankRun,stop?.id);
  const dig=updateDig(now);
  const stamp=updateRam(now)||updateRally(now)||dig||(scene.bankRun?(pauseBank?'Pause run':sealPrompt(scene.bankRun,session.position)):'');
  const readyToReturn=stamp==='Grab!'||stamp==='Swing!'||scene.moleRun?.phase==='listen'||stamp==='Return stamp'||stamp==='Parry';
  const errand=!stop&&firstErrand();
  const nearbyPrint=!stop&&canPreviewPost();
  const harvest=stop?.id==='allotment'?scene.harvestNotice:'';
  const state = String(nearbyPrint)+':'+harvest+':'+(errand||'')+':'+stamp+':'+(meadowNote??'')+':'+compass+':'+String(mosswardReady)+':'+(lowerArea??district?.name??'')+':'+contextKey(session.room,homePlotId)+':'+(stop?.id??'')+':'+(scene.bridgePhase??String(scene.bridgeRestored))+':'+String(resting()||recoveringInBed)+':'+(stop?.transition??'')+':'+String(pullValleyPrint)+':'+String(!!chestClaimed)+':'+(bellAction??'')+':'+(trayAction??'')+':'+(briarPress??'');
  if (state !== lastContext) {
    lastContext = state;
    const atMarket=stop?.id===MARKET_SHELTER.id&&session.room==='square';
    const counterName=stop?.id===RUG_COUNTER.id?'Nell’s loom':stop?.id===picnicStop.id?picnicStop.name:undefined;
    const cafeApproach=stop?.id==='cafe'&&session.room==='square';
    const roomName=session.room===MOONPOOL?'Moonpool':atMarket?MARKET_SHELTER.name:cafeApproach?'The café':lowerFloor?(lowerArea??'Connecting passage'):session.room==='square'?district!.name:session.room==='neighborhood'?'Neighborhood '+districtId:session.room===BRIAR_HOLLOW?'Briar Hollow':session.room==='trail'?'Inkwood trail':session.room==='glasshouse'?'Inkwood Glasshouse':session.room==='garden'?'Your allotment':session.room==='quay'?'Bellwether Quay':session.room==='mossbank'?'Mossbank outskirts':session.room==='hidden-valley'?'Hidden Valley':session.room==='pumpworks'?'The Pumpworks':session.room==='lodging'?(townMode?'First-aid room':'Boarding house'):session.room.startsWith('home')?scene.homeOwnerName+'’s home':'Your workshop';
    const hint=session.room===MOONPOOL?(scene.clerkStatus==='away'?'Guide the light to the brass slot.':'Hearings at Moon mica.'):atMarket?'Makers’ board and town fair.':cafeApproach?'Tastings and the parcel shelf.':lowerFloor??(session.room==='square'?district!.hint:session.room==='neighborhood'?'Homes, not cubicles.':session.room===BRIAR_HOLLOW?'The trail is safe below the posts.':session.room==='trail'?'A path worth the paperwork.':session.room==='glasshouse'?'A warm aisle and five things to inspect.':session.room==='garden'?'Ready plants wait safely.':session.room==='quay'?'Read three tide marks to light the lamp.':session.room==='mossbank'?'The sawmill is up the road.':session.room==='hidden-valley'?'Terraces, orchard paths and a covered press.':session.room==='pumpworks'?(matchMedia('(pointer:coarse)').matches?'Tap or drag to steer.':'Mind the water.'):session.room==='lodging'?(townMode?'Upstairs at the workshop.':'Your rented room. Nothing due today.'):session.room.startsWith('home')?(session.room==='home-expanded'?'Workroom expansion · saved':'Starter house · saved'):'Great things take time.');
    // Let the arch replace ordinary directions only. Leave receipts and
    // quest prompts intact, and retire the harvest hint on walking away.
    if(harvestHint&&feedback.textContent!==harvestHint.shown)harvestHint=undefined;
    if(harvestHint&&!harvest){
      feedback.textContent=harvestHint.prior;
      harvestHint=undefined;
    }else if(harvest&&(harvestHint||feedback.textContent===FIRST_DEPOT_HINT||
             lastDistrictHint&&feedback.textContent===lastDistrictHint)){
      harvestHint={prior:harvestHint?.prior??feedback.textContent!,shown:harvest};
      feedback.textContent=harvest;
    }
    if(district&&district.name!=='Town square'){
      const nearbyHint=stop?.id===RUG_COUNTER.id?'Tap the loom to weave or Nell to see her rugs.':
       stop?.id===picnicStop.id?'Step on the boards to play a tune.':undefined;
      const note=meadowNote??nearbyHint??district.hint;
      const current=feedback.textContent;
      // Only replace generic directions. Keep receipts, errors and quest prompts.
      if(current===FIRST_DEPOT_HINT||current===lastDistrictHint||current===district.hint){
        if(current!==note)feedback.textContent=note;
        lastDistrictHint=note;
      }
    }
    if(location.dataset.room!==session.room){
      // Keep the live weather and practice label together, clear of the path to Moonpool.
      location.dataset.room=session.room;
      if(session.room==='quay'||session.room==='square'||session.room===MOONPOOL||session.room==='trail'||session.room===BRIAR_HOLLOW||session.room==='pumpworks'){
        if(location.parentElement!==townHeading)townHeading.append(location);
      }
      else if(location.parentElement===townHeading)locationAnchor.after(location);
    }
    location.toggleAttribute('data-compact-landmark',atMarket||cafeApproach||session.room===BRIAR_HOLLOW||session.room.startsWith('home'));
    const label=compass||counterName||roomName;
    if (locationTitle.data !== label) locationTitle.data = label;
    if (locationHint.textContent !== hint) locationHint.textContent = hint;
    if (practiceLabel) {
      const label = (companyMode?'Ledgerwick · ':'Practice town · ') + (town?.snapshot?.name ?? 'choose a resident');
      if (practiceLabel.textContent !== label) practiceLabel.textContent = label;
    }
    const claimLabel=claim?lowerChestAction(claim,!!chestClaimed):undefined;
    const depthsAction=stop?lowerTransitionLabel(stop)??claimLabel??bellAction??trayAction??(stop.id===LANDING_BENCH.id?'Rest at lamplit bench':undefined):undefined;
    const homeAction=stop?.id===BEACH.id&&ownsQuayPrint(town?.snapshot?.quest.awarded)?'Lunch break':
     stop?.id===INKWOOD_BRIAR_PATH.id?(town?'Enter Briar Hollow':'Inspect Briar Hollow'):
     stop?.id===CAVE_EXIT.id||stop?.id===HOLLOW_EXIT.id?'Return to Inkwood':
     stop?.id===BRIAR_PRACTICE_POST.id?briarPostAction():
     stop?.id===MOSSWARD_POST.id?(mosswardReady?'Start Mossward drill':'Inspect Mossward post'):
     stop?.id==='west-bramble'?'Check brambles':stop?.id==='east-plum'?'Check plums':
     briarPress??homeReadingAction(stop);
    interactLabel.textContent = depthsAction??homeAction??(stop ? (stop.transition ? `Enter ${stop.transition === 'workshop' ? 'workshop' : stop.transition==='trail'?'trail':stop.transition==='glasshouse'?'nursery':stop.transition==='quay'?'Bellwether Quay':stop.transition==='mossbank'?'Mossbank':stop.transition==='hidden-valley'?'Hidden Valley':stop.transition==='pumpworks'?'the Pumpworks':stop.transition==='garden'?'allotment':stop.transition==='neighborhood'?'street':'square'}` : 'Inspect') : 'Nothing nearby');
    if(stop?.id===LANDING_BENCH.id)interactLabel.textContent='Rest at bench';
    const pickupAction=stop?.id===LOWER_RECOVERY_STOP?'Recover '+recoveryName(ration?.item??'oatcake'):undefined;
    if(pickupAction)interactLabel.textContent=pickupAction;
    if(recoveringInBed)interactLabel.textContent='Get up';
    if(pullValleyPrint)interactLabel.textContent='Pull a cider print';
    if(stop?.id==='lodging-door')interactLabel.textContent='Enter lodging';
    if(stop?.id==='lodging-exit')interactLabel.textContent='Step outside';
    if(stop?.id==='pumpworks-exit')interactLabel.textContent=pumpworksExitLabel;
    if(stop&&orchardAvailable()&&orchardBranchFromStop(stop.id))interactLabel.textContent='Inspect branch';
    if(stop?.id==='trail-gate'&&!scene.bridgeRestored)interactLabel.textContent='Inspect bridge';

    interactButton.setAttribute('aria-label',pickupAction??(recoveringInBed?'Get up at the first-aid bed':trayActionLabel??depthsAction??homeAction??(pullValleyPrint?'Pull a cider print':stop?.id==='lodging-door'?'Enter boarding house':stop?.id==='lodging-exit'?'Step outside to the square':stop?.id==='pumpworks-exit'?pumpworksExitLabel:stop?.id==='trail-gate'&&!scene.bridgeRestored?'Inspect bridge committee':stop ? (stop.transition ? `Enter ${stop.transition === 'workshop' ? 'workshop' : stop.transition==='trail'?'Inkwood trail':stop.transition==='glasshouse'?'Inkwood Glasshouse':stop.transition==='quay'?'Bellwether Quay':stop.transition==='mossbank'?'Mossbank':stop.transition==='hidden-valley'?'Hidden Valley':stop.transition==='pumpworks'?'the Pumpworks':stop.transition==='garden'?'your allotment':stop.transition==='neighborhood'?'your street':'town square'}` : `Inspect ${stop.name}`) : 'Nothing nearby')));
    if(harvest)interactButton.setAttribute('aria-description',harvest);
    else interactButton.removeAttribute('aria-description');
    interactButton.toggleAttribute('data-seal-ready',readyToReturn);
    if(stamp||errand||nearbyPrint){
      const action=stamp||(nearbyPrint?'See print':errand==='bench'?'Find bench':'Find '+errand);
      interactLabel.textContent=action;
      interactButton.setAttribute('aria-label',action);
    }
  }
  // A named stop can be visible while its restored shared position is still syncing.
  // Keep Inspect unavailable until the same input guard would accept its click.
  const disabled = (stamp ? stamp!=='Swing'&&!readyToReturn&&!pauseBank : !stop&&!errand&&!nearbyPrint) || trayChecking || !!chestClaimed || session.locked&&!recoveringInBed || !scene.roomReady;
  if (interactButton.disabled !== disabled) interactButton.disabled = disabled;
  const climate = scene.climateState();
  music.setOutdoorDrizzle(!!climate && !climate.interior && climate.weather === 'drizzle');
  if (climate) {
    const hour = String(Math.floor(climate.minute / 60)).padStart(2, '0');
    const minute = String(climate.minute % 60).padStart(2, '0');
    const label = session.room===MOONPOOL?'Below Inkwood':(climate.fixture ? 'Lighting study · ' : '') + climate.label + ' · ' + hour + ':' + minute;
    if (sky.textContent !== label) sky.textContent = label;
    if (!sky.isConnected) location.append(sky);
    if (panel.open) {
      const guide = document.querySelector<HTMLElement>('#guide-sky');
      const clockLabel = 'Town time · ' + hour + ':' + minute + ' · ' + climate.label + (climate.fixture ? ' · Lighting study' : '');
      if (guide && guide.textContent !== clockLabel) guide.textContent = clockLabel;
    }
  }
  tickPicnic(now);
  tickDace(now);
  tickPost(now);
};
window.addEventListener('pagehide',()=>{rememberVisit();save();});
document.addEventListener('visibilitychange', () => { if(document.hidden){rememberVisit();save();}else if(town){needResync=true;session.lock(true);void town.load().catch(()=>{});} });
window.addEventListener('pageshow',event=>{if(event.persisted&&town){needResync=true;session.lock(true);void town.load().catch(()=>{});}});
// Read-only diagnostics for reproducible pilot checks; never an economy/debug mutation API.
Object.defineProperty(window, '__pilot', { value: Object.freeze({
  snapshot: () => session.snapshot(),
  town:()=>town?.snapshot?JSON.parse(JSON.stringify(town.snapshot)):null,
  workshop:()=>workshop.snapshot(),
  pumpworks:()=>pumpworks?.current()??null,
  pumpworksMotion:()=>pumpworks.encounter(),
  sharedField:()=>town?.fieldView??null,
  sharedDepths:()=>town?.depthsView??null,
  briarPractice:()=>session.room===BRIAR_HOLLOW?briarView():null,
  briarAtmosphere:()=>scene.briarAtmosphere(),
  metrics: () => {
    // The probe can be polled before Phaser has installed the main camera.
    if(!ready)return {ready:false};
    const samples = scene.frameSamples.slice().sort((a, b) => a - b);
    return { climate:scene.climateState(), ready, presentation:{presentedRoom:presentedRoom===session.room&&scene.roomReady?presentedRoom:null,menuBackdropPaused:menuRenderPaused,renderedFrames,idleFrameLimit:game.loop.fpsLimit,frameSamplePolicy:'Visible mixed normal and 10Hz idle intervals; modal gaps excluded'}, frameSamples: samples.length, p95FrameMs: samples[Math.floor(samples.length * .95)] ?? null, renderer: game.renderer?.type, renderOptions:{textureSmoothing:game.config.antialias,contextAntialias:game.renderer?.type===Phaser.WEBGL?(game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl.getContextAttributes()?.antialias:null}, phaser: Phaser.VERSION, visual:scene.visualState() };
  },
  screenPoint: (x: number, y: number) => { const c = scene.cameras.main; const p=c.matrixCombined.transformPoint((x+.5)*32,(y+.5)*32);return {x:p.x,y:p.y}; }
}), writable: false });

}
