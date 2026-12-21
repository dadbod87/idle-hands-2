import {Bellwether,coastPost} from './Bellwether.ts';
import {BEACH,type Mark} from '../game/quay.ts';
import {BellSheep} from './BellSheep.ts';
import {Ivo,workshopSong} from './Ivo.ts';
import {HydraulicRam} from './HydraulicRam.ts';
import {inReach} from '../game/orchard-volley.ts';
import {PumpYard} from './PumpYard.ts';
import {WillowSpring} from './WillowSpring.ts';
import {OrchardBat} from './OrchardBat.ts';
import {nearbyInk} from './StreetDetail.ts';
import {exposedCheek} from '../game/overtime.ts';
import {onTackleTin} from './RiverLanding.ts';
import {PlanterTenant} from './PlanterTenant.ts';
import {hiveLookout} from '../game/hollow-verge.ts';
import {HollowPicnic} from './HollowPicnic.ts';
import type {SoloHollow} from '../game/solo-hollow.ts';
import {DepotStock} from './DepotStock.ts';
import {yardTexture} from './CarpentersYard.ts';
import {binTag,binClarity} from '../art/depot-plates.ts';
import {QuayGulls} from './QuayGulls.ts';
import {guildCloths} from './MarketArt.ts';
import {marketTap,marketBuilding} from '../game/market-shelter.ts';
import {hangLens} from './TravelLens.ts';
import type {Lens} from '../game/lampwright.ts';
import {lampMoths} from './LampMoths.ts';
import {courtPearl} from './CourtPearl.ts';
import {PicnicPerformance,pondGuest} from './PondPavilion.ts';
import {pavilionStep,PavilionSong,PavilionHarmony} from '../game/pond-pavilion.ts';
import {PreserveDisplay} from './Preserves.ts';
import type {pantry,Patch} from '../game/hollow-preserves.ts';
import {LampFlowers,type Flowers} from './LampFlowers.ts';
import {LampLight} from './LampLight.ts';
import {DaceTrail} from '../game/lantern-dace.ts';
import {FordCurrent} from './FordCurrent.ts';
import {SceneryRetention} from '../game/scenery-retention.ts';
import {inkwoodPreview} from './InkwoodPreview.ts';
import {prepareCrowns} from './HollowCanopy.ts';
import {woodlandDesk,woodlandFloor,woodlandMarker,woodlandPost} from './WoodlandVerge.ts';
import {bankTap} from '../game/bank-footwork.ts';
import {BenchTray} from './BenchTray.ts';
import {bridgeStride,headingToBridge,arrivalStep,arrivalPose,type ArrivalStep} from '../game/door-approach.ts';
import {WorkshopOwl} from './WorkshopOwl.ts';
import {prepareGarden} from './WorkshopLight.ts';
import {ThresholdDoor} from './ThresholdDoor.ts';
import {boardingArt,joineryArt,headingOutside} from '../game/door-approach.ts';
import type {GlassProgress} from '../game/salt-glass.ts';
import {watchCrossing,type CrossingSample} from '../ui/room-crossing.ts';
import {workshopRank} from '../game/workshop-trades.ts';
import {GardenWren} from './GardenWren.ts';
import {wrenPerch} from '../game/garden-visitor.ts';
import {canParry,type BankRun} from '../game/bank-run.ts';
import {insideStall,coverOpacity,type WalkIn} from '../game/walk-in.ts';
import {encounterActor} from './EncounterActor.ts';
import {MoleDig} from './MoleDig.ts';
import type {MoleRun} from '../game/mole-run.ts';
import {StumpMole} from './StumpMole.ts';
import {plateDie} from '../game/field-imprint.ts';
import {burnishedMark} from '../art/field-imprint.ts';
import {LeafTrail} from './LeafTrail.ts';
import type {TrailInk} from '../game/leaf-binding.ts';
import {TrailWildlife} from './TrailWildlife.ts';
import {sightings,type Animal} from '../game/inkwood-wildlife.ts';
import type {Lamp} from '../game/moon-mica.ts';
import {drawMoonLamp} from '../art/moon-lamp.ts';
import {MoonpoolArt,PostMoth} from './Moonpool.ts';
import {MOONPOOL,type Mirrors} from '../game/moonpool.ts';
import {practiceMarker} from './BriarBoundary.ts';
import {ECHO_CLEFT} from '../game/unclaimed-parcel.ts';
import type {Portrait} from '../game/portrait.ts';
import {paintTravelerSheet} from '../art/portrait.ts';
import {inkwoodNest} from '../art/inkwood-nest.ts';
import {meadowTap} from '../art/meadow-steps.ts';
import {hartContact,hartParts} from '../art/hart-contact.ts';
import {counterMark,currentCast,MARK_REVEAL_MS,hartAnchor} from '../art/storm-weather.ts';
import type {BorderFinish} from '../game/garden-fence.ts';
import {hallStation,pumpworksHall,PumpDrive} from './PumpworksHall.ts';
import {homeItemArt,carpentryDirectory} from '../art/joinery.ts';
import {teaArt} from '../art/tiny-tea.ts';
import {teaTin,teaMenu,type Round,type Blend} from '../game/tiny-tea.ts';
import {paintClock} from '../art/inkwood-clock.ts';
import type {Clock} from '../game/inkwood-clock.ts';
import {squareFront} from './SquareFront.ts';
import {paintShiftBell} from '../art/shift-bell.ts';
import {RUGS,type Rug} from '../game/workshop-rugs.ts';
import {drawFit,type Cuff} from '../game/waxed-cuff.ts';
import {canDrawOnReed} from '../game/spring-reed.ts';
import {paintReed,ventJet,hopperOpening,drawLanding,hopperStride,hopperFlight,hopperTell,drawHopperTell} from './HopperTell.ts';
import {HopperFall,hopperContact} from './HopperFall.ts';
import {SplashGuide,splashReturn,lungeReturn} from '../game/sluice-route.ts';
import {splashSign} from './SplashSign.ts';
import {chalkSteps} from './ChalkSteps.ts';
import {chargeLane} from './ChargeLane.ts';
import {Outfit} from './Outfit.ts';
import type {Dress} from '../game/traveler-style.ts';
import {gameMotion} from '../ui/motion-preference.ts';
import {neighborMarkers,residentLabels,type LabelBounds} from '../art/resident-labels.ts';
import {HitLabel} from './HitLabel.ts';
import {contactText} from '../game/field-contact.ts';
import {hopperLabels,hopperBar,clearOpeningCorner} from '../art/combat-readout.ts';
import {threadStitches} from '../art/blue-thread.ts';
import {RiverMill,type MillView} from './RiverMill.ts';
import {WickLight,TravelerLight} from './WickLight.ts';
import type {WickGarden} from '../game/wick-garden.ts';
import {CoastalFriend,loadFriends,companionRoom} from './CoastalFriend.ts';
import {impactPose} from '../art/impact-pose.ts';
import {TravelPack} from '../art/travel-pack.ts';
import {Footfalls} from './Footfalls.ts';
import {CafeFrontArt,type CafeFrontPhase} from './CafeFrontArt.ts';
import {RiverCrewArt} from './RiverCrewArt.ts';
import type {RiverCrew} from '../game/river-crew.ts';
import {PAPER_DUCK_ART,type PaperDuck} from '../game/paper-duck.ts';
import type {BirdAnchor} from './ResidentialLife.ts';
import {YARD_BIRD_ART,YARD_BIRD_TEXTURE} from '../art/yard-bird.ts';
import {ALDER_RACK,BIRD_BOX} from '../game/alder-joinery.ts';
import {emptyAnnex,type SurveyAnnex} from '../game/survey-annex.ts';
import {gloveLayerKey,gloveSheet,validGloveDye,type GloveDye} from '../game/copperwork-gloves.ts';
import {hollowFacing} from '../art/combat-readout.ts';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_SIGN,BRIAR_PRINT_STOP,HOLLOW_EXIT,HOLLOW_POSTS,INKWOOD_BRIAR_PATH,MOSSWARD_POST} from '../game/briar-hollow-room.ts';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {LANTERN_GLOW,LANTERN_ICON,NIGHT_LANTERN_ART,NIGHT_LANTERN_GLOW} from '../game/field-lantern.ts';
import {BriarHollowArt} from './BriarHollowArt.ts';
import {RIVER_RUNNER_ID} from '../game/river-reed-runner.ts';
import {clockHands,TIMEKEEPER_ID} from '../game/workshop-timekeeper.ts';
import {trousersLayerKey,trousersSheet,validTrousersDye,type TrousersDye} from '../game/work-trousers.ts';
import {shirtLayerKey,shirtSheet,validMarketShirtDye,type MarketShirtDye} from '../game/market-shirt.ts';
import {MOSSWALK_SHEET} from '../game/mosswalk-boots.ts';
import {WATERLINE_PIN_ART} from '../game/waterline-pin.ts';
import {PIKE_PROFILE} from '../game/ditch-keeper-pike.ts';
import {BUCKLER_ART} from '../game/wicket-buckler.ts';
import {validCapeColor,type CapeColor} from '../game/rain-cape.ts';
import {constructionPhaseLabel} from '../ui/housing-construction-view.ts';
import {regionalGroundArt} from '../art/regional-water.ts';
import {CATALOG_APRON_SHAPES,WORKSHOP_COAT_SHAPES,WORKSHOP_COAT_INK} from '../art/workshop-coat.ts';
import {CATALOG_APRON_PALETTE,WORKSHOP_COAT_PALETTES,validWorkshopOuterwear,type WorkshopOuterwear} from '../game/workshop-coat.ts';
import type {NearbyMessage} from '../game/nearby-chat.ts';
import {shellTap} from '../game/lower-target.ts';
import {LowerWorksArt} from './LowerWorksArt.ts';
import {DEPTHS_HATCH, isFieldRoute, isLowerRoom} from '../game/lower-pumpworks-room.ts';
import type {LowerView} from '../game/lower-pumpworks.ts';
import {GRAFT_IDS,type GraftId} from '../game/valley-graft.ts';
import {orchardKeeperPose,ORCHARD_KEEPER_NAME} from '../game/valley-keeper.ts';
import {equippedArmor, fieldArmorFinish } from '../game/pumpworks.ts';
import {armorConditionLabel,type ArmorCondition} from '../game/armor-condition.ts';
import {GRAFT_TREE_FEET,MOSSBANK_VALLEY_ROAD,VALLEY_STOPS,VALLEY_TREES,valleyFollow} from '../game/hidden-valley-room.ts';
import {KERCHIEF_COLORS,validKerchief,type FieldKerchief,type KerchiefTie} from '../game/field-appearance.ts';
import {SEWING_TABLE} from '../game/tailoring.ts';
import {KERCHIEF_RIG_WIDTH,KERCHIEF_INK,KERCHIEF_OUTLINES,KERCHIEF_TRIM,KERCHIEF_GOLD_TRIM} from '../art/field-kerchief.ts';
import {armorArtName,validWornArmor,type FieldArmor,type VestFinish,type WornArmor} from '../game/field-appearance.ts';
import {BOW_DRAW_SECONDS,BOW_TRACE_MS,ROD_SWEEP_MS,STAFF_PULSE_MS,FIELD_WEAPONS,fieldReach,fieldReachLimit,equippedFieldWeapon,type FieldWeapon,type BowDraw,type BowTrace,type RodSweep,type StaffPulse} from '../game/field-weapons.ts';
import type {MossbankSurvey} from '../game/mossbank.ts';
import {FIELD_IMPACT_MS,HOPPER_MOVEMENT,hopperSteps,hopperOpen,hopperFlank,practiceReachHint,type FieldImpact,type HopperMotion} from '../game/pumpworks-chase.ts';
import {INKWOOD_MOSSBANK_ROAD,MOSSBANK_ROAD,MOSSBANK_STOPS,MOSSBANK_TREES} from '../game/mossbank-room.ts';
import {FORGE_STOP,HOPPER_FEET,LOST_PROPERTY_SHELF,PRACTICE_BELL,PUMPWORKS_DOOR} from '../game/pumpworks-room.ts';
import {HOPPER_HEALTH,type PumpworksState} from '../game/pumpworks.ts';
import {gardenFence} from '../game/garden-fence.ts';
import {propertyBorder,frontWalk} from './PropertyBorder.ts';
import {gestureFrame,poseGreeting} from './GesturePose.ts';
import {TownGreetings} from './TownGreeting.ts';
import {activeWave,waveRoom,gestureLabels,greeting,type Gesture} from '../game/town-wave.ts';
import type {EarnedHeadwear} from '../game/earned-headwear.ts';
import {glasshousePlantArt,type GlasshousePlant} from '../game/glasshouse-plants.ts';
import {WINDOWSILL_ART} from '../game/home-windowsill.ts';
import type {GlasshouseSnapshot} from '../game/glasshouse.ts';
import type {RiverSurvey} from '../game/river-survey.ts';
import { HOME_KEEPSAKES, HOME_DISPLAY_FRAMES, type HomeDisplaySlot, type HomeKeepsake } from '../game/home-keepsake.ts';
import {HOME_GUESTBOOK_PROP,HOME_GUESTBOOK_STOP} from '../game/home-guestbook.ts';
import {LODGING_FOOTPRINT} from '../game/lodging.ts';
import {isHeadwear,type Headwear} from '../art/headwear.ts';
import{OUTING_STOPS,type OutingState}from'../game/outing.ts';
import {homeInterior,homeInteriorPath} from '../game/home-identity.ts';
import{yardAnchors,contractPlan,residentialFrame,YARD_ART,isYardProp}from'../design/housing-contract.ts';
import {paintRoom} from './HomeLight.ts';
import {finishHouse,finishIllustration} from './HouseFront.ts';
import {WelcomeBed,HarvestArch,allotmentWalk,gardenTrim,planterRim,surveyTag} from './GardenTrim.ts';
import {fitTrailSign,wayplate,townWayplate,townLettering} from './Wayplate.ts';
import {OrchardTag} from './OrchardTag.ts';
import {OrchardCart,cartDisplay} from './OrchardCart.ts';
import {TownCommonsLife} from './TownCommonsLife.ts';
import {commonsFrame,type CommonsSign} from '../art/commons-life.ts';
import {drawMarketBunting,drawTownCommons} from './TownCommons.ts';
import {showCrown,blossom} from './OrchardCrown.ts';
import {ORCHARD_BRANCHES,ORCHARD_STOPS,orchardBranchFromStop,type OrchardPantry} from '../game/orchard.ts';
import {COMMONS_STOPS,COMMONS_TREES,outdoorZoom} from '../game/town-expansion.ts';
import {allotmentArt,finishMarker,finishPlant,harvestLamp,gardenBorder} from './AllotmentArt.ts';
import {ALLOTMENT_LAYERS,ALLOTMENT_BED_FEET,allotmentCamera} from '../art/allotment.ts';
import{HOUSING_ASSETS,RESIDENTIAL_ASSETS,residentialArt,homeExteriorForPlot}from'../art/residential.ts';
import{ResidentialLife,type ChimneyAnchor}from'./ResidentialLife.ts';
import{PARCELS,STREETS,addressForPlot,NEIGHBORHOOD_TREES}from'../game/neighborhood.ts';
import {drawHouseConstruction} from './house-construction.ts';
import{NEIGHBORHOOD_ASSETS,neighborhoodArt}from'../art/neighborhood.ts';
import {homeSlots,type HomeSlotId} from '../game/live-home-layout.ts';
import {DEPOT_ASSETS,depotArt} from '../art/depots.ts';
import {settleCarpentry,type CarpentryState,type NoticeboardState} from '../game/carpentry.ts';
import {carpentryWorldAssets,carpentryArt,carpentryActionFrame,type CarpentryAnimation} from '../art/carpentry.ts';
import {SURVEY_IDS,SURVEYS} from '../game/fieldwork.ts';
import {gardenStage,STAKE_IDS,type StakeId,type GardenState} from '../game/live-garden.ts';
import {gardenWorldAssets} from '../art/garden-world-assets.ts';
import {gardenArt,gardenActionFrame,type GardenAnimation} from '../art/garden.ts';
import Phaser from 'phaser';
import {footShade} from './FootShade.ts';
import {CiderTrayArt,type CiderTrayState} from './CiderTrayArt.ts';
import {ferryLights,inkwoodArt,inkwoodShore,victoryGarland} from './InkwoodArt.ts';
import {TRAIL_ART} from '../art/trail.ts';
import {HOME_ART,HOME_CATALOG} from '../art/home.ts';
import {TownSky} from './TownSky.ts';
import {type TownClimate} from '../game/town-climate.ts';
import {TownHands} from './TownHands.ts';
import {TOWN_PEOPLE} from '../game/town-people.ts';
import { Session, WALK_SPEED } from '../game/session.ts';
import {movementFrameSteps} from '../game/movement-frame.ts';
import {ResidentMotion} from '../game/resident-motion.ts';
import { INKWOOD_GLASSHOUSE, WORKSHOP_FRONT, TILE, worlds, clearSegment, type Point, type Room } from '../game/world.ts';
import { PLACEMENT_SLOTS, type WorkshopState,type PropId,type ResourceId } from '../game/live-workshop.ts';
import { ART, FACINGS, facingFor, walkFrame, type Facing } from '../art/kit.ts';
import catalog from '../../public/art/variety/catalog.json';
import {RESIDENT_IDS,TREE_KINDS,BUILDING_KINDS,residentArt,residentFrame,ambientPose,cosmeticStep} from '../art/variety.ts';
import type {Frame} from '../game/print-frame.ts';
import {printEasel,exitRunner,finishEasel} from './WorkshopJoinery.ts';
import { WORKSHOP_PRINTS, WORKSHOP_PRINT_STAND, type WorkshopPrint } from '../game/workshop-print.ts';

const trailArt=[TRAIL_ART.ground,...Object.values(TRAIL_ART.landmarks).map(l=>l.key)]
 .map(key=>[key,'/art/trail/'+key+'.svg'] as const);

const glasshouseTextures={overgrown:'glasshouse-overgrown','under-repair':'glasshouse-under-repair',open:'glasshouse-restored'} as const;
const nurseryArt=Object.values(glasshouseTextures)
 .map(key=>[key,'/art/glasshouse/'+key.slice('glasshouse-'.length)+'.svg'] as const);
const soloTrailArt=['echo-cleft','night-courier'].map(key=>[key,'/art/inkwood/'+key+'.svg'] as const);
const approachArt=(solo:boolean)=>[...trailArt,...nurseryArt,...(solo?soloTrailArt:
 [['mossbank-road-sign','/art/mossbank/road-sign.svg'] as const])];
type GlasshousePhase = GlasshouseSnapshot['project']['phase'];
type ArtAsset={id:string;width:number;height:number;foot?:{x:number;y:number};occlusion?:{x:number;y:number;width:number;height:number};lightingWindows?:Array<{x:number;y:number;width:number;height:number}>};
const assets=catalog.assets as ArtAsset[];
const art=(id:string)=>{const asset=assets.find(a=>a.id===id);if(!asset)throw new Error('Missing authored art: '+id);return asset;};
type CapeLayers={back:Phaser.GameObjects.Image;shoulder:Phaser.GameObjects.Image};
type ClothLayer={ink:Phaser.GameObjects.Graphics;key:string};

const standardLanternArt=['pumpworks-inspection-lantern',LANTERN_ICON] as const;
const nightLanternArt=['pumpworks-night-shift-lantern',NIGHT_LANTERN_ART] as const;
const standardGlowArt=['pumpworks-inspection-lantern-glow',LANTERN_GLOW] as const;
const nightGlowArt=['pumpworks-night-shift-lantern-glow',NIGHT_LANTERN_GLOW] as const;

// The same full-size sources in both directions. Grove art needs a
// doubled raster size and stays with the ordinary scene loader.
const squareApproach=['town-terrain',...BUILDING_KINDS.map(id=>'building-'+id)]
  .map(id=>['variety-'+id,'/art/variety/'+id+'.svg'] as const);

export class WorldScene extends Phaser.Scene {
  private refreshView?:()=>void;
  private closerView=false;
  get closeOutdoors(){return this.closerView;}
  set closeOutdoors(value:boolean){
    this.closerView=value;
    this.refreshView?.();
  }
  outingState?:()=>OutingState;private outingPost?:Phaser.GameObjects.Image;private outingCrossing?:Phaser.GameObjects.Image;private outingKey='';
  refreshOuting(){this.outingKey='';}
  private drawOuting(){
    if(!this.outingPost)return;
    const state=this.outingState?.();
    if(!state)return;
    const run=state.active;
    const stage=run?.stage??(state.journal.length?4:0);
    const key=[state.revision,stage,run?.variant,run?.tool,run?.route].join('/');
    if(key===this.outingKey)return;
    this.outingKey=key;
    this.outingPost.setTexture(woodlandPost(this,stage,run?.tool));
    this.outingCrossing?.setTexture(woodlandMarker(this,run?.variant??'wind',run?.route==='main'));
  }
  private trailStamps:readonly string[]=[];
  readonly dace=new DaceTrail();
  moonpool?:Mirrors;
  stampFollows=false;
  deputyCap=false;
  private teaCase?:Phaser.GameObjects.Image;
  private teaState:Round|null=null;
  private stampBag:Blend|null=null;
  private scouting=false;
  scoutForTea(){
    if(!this.stampFollows||!this.teaCase?.visible||this.room!=='trail')return false;
    this.scouting=true;
    return true;
  }
  setTeaRound(state:Round|null){
    this.scouting=false;this.teaState=state;
    this.stampBag=state?.bag??null;
    const tin=teaTin(state);
    if(!this.teaCase)return;
    this.teaCase.setVisible(false);
    if(!state?.active||!tin)return;
    const key='tea-case-'+state.active;
    if(!this.textures.exists(key)){
      const t=this.textures.createCanvas(key,288,264);
      if(!t)return;
      teaArt(t.context,state.active);t.refresh();
    }
    const {x,y}=tin.point;
    this.teaCase.setTexture(key).setDisplaySize(52,48).setOrigin(.5,.87)
      .setPosition((x+.5)*TILE,(y+.6)*TILE).setDepth(y*TILE).setVisible(true);
  }
  micaTaken=false;
  carryingPearl=false;
  private pearlCase?:Phaser.GameObjects.Image;
  volley?:import('../game/orchard-volley.ts').Rally;
  ram?:import('../game/hydraulic-ram.ts').Ram;
  ramFree=false;
  sheep=false;
  private ramWalk?:BellSheep;
  ivo:import('../game/second-cup.ts').Call|null=null;
  homeSong='';
  private cartBells?:Ivo;
  private chimes?:Phaser.GameObjects.Graphics;
  private hung='';
  chimeAt=-Infinity;
  private sounding=-1;
  onSnag?:()=>void;
  private ramArt?:HydraulicRam;
  onApple?:()=>void;
  private fruitArt?:OrchardBat;
  spring:import('../game/willow-spring.ts').SpringState='dry';
  private yard?:PumpYard;
  private well?:WillowSpring;
  moleRun?:MoleRun;
  private moleArt?:MoleDig;
  hartInput?:{targets:()=>number;participating:()=>boolean;contact:(move:import('../game/stormhart.ts').Move)=>void};
  onStomp?:()=>void;
  onMole?:()=>boolean;
  bankRun?:BankRun;
  sash:0|1|2=0;
  cuff:Cuff|null=null;
  private cuffView?:Phaser.GameObjects.Graphics;
  private cuffDesign='';
  private sashView?:Phaser.GameObjects.Graphics;
  private sashDesign='';
  tidePin=false;starPin=false;
  private starDrawn=false;
  private tideBrooch?:Phaser.GameObjects.Graphics;
  clerkStatus:'away'|'waiting'|'approved'='away';
  private forestClock?:Phaser.GameObjects.Image;
  private clockModel:Clock|null=null;
  private clockStep=-1;
  setInkwoodClock(value:Clock|null){
    this.clockModel=value;
    this.clockStep=-1;
    this.paintInkwoodClock();
  }
  private paintInkwoodClock(){
    if(!this.forestClock)return;
    if(!this.clockModel){this.forestClock.setVisible(false);return;}
    const minute=this.sky?.minuteOfDay()??0;
    const step=Math.floor(minute/5);
    if(step===this.clockStep)return;
    const key='inkwood-clock';
    const texture=this.textures.exists(key)?this.textures.get(key) as Phaser.Textures.CanvasTexture:
      this.textures.createCanvas(key,320,424);
    if(!texture)return;
    paintClock(texture.context,this.clockModel,minute);
    texture.refresh();
    this.forestClock.setTexture(key).setDisplaySize(96,127.2).setVisible(true);
    this.clockStep=step;
  }
  private lamp?:Phaser.GameObjects.Image;
  private flowers?:LampFlowers;
  private finish:Flowers='none';
  private goods?:PreserveDisplay;
  private pantry?:ReturnType<typeof pantry>;
  onWick?:()=>void;
  onFruit?:(patch:Patch)=>void;
  setPantry(stock:ReturnType<typeof pantry>){
    this.pantry=stock;
    this.goods?.update(stock,this.room==='workshop');
  }
  private lampLight?:LampLight;
  private moths?:ReturnType<typeof lampMoths>;
  travelLens:Lens|null=null;
  postmark=false;
  private lensView?:ReturnType<typeof hangLens>;
  private fittedLamp:Lamp|null=null;
  setMoonLamp(value:Lamp|null,finish:Flowers=this.finish){
    this.finish=finish;
    this.fittedLamp=value;
    if(this.room==='trail'&&this.session.hasLodging&&this.moths?.cut!==value?.cut){
      this.moths?.destroy();
      this.moths=value?lampMoths(this,value.cut):undefined;
    }
    if(!this.lamp)return;
    this.lamp.setVisible(!!value);
    if(value&&finish!=='none')this.flowers??=new LampFlowers(this.lamp);
    this.flowers?.fit(value?.cut??null,finish);
    this.lampLight?.fit(value,this.lamp.x,this.lamp.y);
    if(!value)return;
    const key='moon-lamp-'+value.cut+(value.filigree?'-vine':'');
    if(!this.textures.exists(key)){
      const texture=this.textures.createCanvas(key,320,320);
      if(!texture)return;
      drawMoonLamp(texture.context,value);
      texture.refresh();
    }
    this.lamp.setTexture(key).setDisplaySize(138,138);
  }
  private caveArt?:MoonpoolArt;
  private stamp?:PostMoth;
  moleAtStump=false;
  private stumpMole?:StumpMole;
  guideInk:TrailInk|null=null;
  private leafTrail?:LeafTrail;
  onAnimalCall?:(id:Animal)=>void;
  onAnimal?:(id:Animal)=>boolean;
  trackedAnimal:Animal|null=null;
  private ford?:FordCurrent;
  private visitorAnimal?:TrailWildlife;
  private nightCourier?:Phaser.GameObjects.Image;
  private parcelNest?:Phaser.GameObjects.Image;
  private trailSeals=new Map<string,Phaser.GameObjects.Graphics>();
  setTrailStamps(stamps:readonly string[]){
    this.trailStamps=stamps;
    this.parcelNest?.setTexture(stamps.includes('old-sign')?'parcel-wool':'parcel-twigs');
    for(const [id,seal] of this.trailSeals)seal.setVisible(stamps.includes(id));
  }
  private glasshousePhase:GlasshousePhase='overgrown';
  private glasshouseView?:Phaser.GameObjects.Image;
  private glasshouseGlint?:Phaser.GameObjects.Graphics;
  private glasshouseRevealAt:number|null=null;
  private glasshouseOpeningCount=0;
  playGlasshouseOpening(){
    const view=this.glasshouseView;
    if(!view||!this.roomReady||document.hidden||
       !this.cameras.main.worldView.contains(view.x+16,view.y-46))return false;
    if(!this.reducedMotion.matches){
      this.glasshouseRevealAt=performance.now();
      this.glasshouseOpeningCount++;
      this.paintGlasshouseOpening();
    }
    return true;
  }
  private paintGlasshouseOpening(){
    if(this.glasshouseRevealAt===null||!this.glasshouseView)return;
    const view=this.glasshouseView,age=performance.now()-this.glasshouseRevealAt;
    if(age>=620||document.hidden||this.reducedMotion.matches){
      this.glasshouseRevealAt=null;
      this.glasshouseGlint?.setVisible(false);
      return;
    }
    const light=this.glasshouseGlint??=this.add.graphics().setDepth(view.y+1);
    const warmth=.32*Math.sin(Math.PI*Math.max(0,age)/620);
    light.clear().setVisible(true);
    light.fillStyle(0xffe4a2,warmth);
    light.fillCircle(view.x+3,view.y-47,11);
    light.fillCircle(view.x+34,view.y-47,11);
  }
  setGlasshousePhase(phase:GlasshousePhase){
    if(this.glasshousePhase===phase)return false;
    this.glasshousePhase=phase;
    this.glasshouseView?.setTexture(glasshouseTextures[phase]);
    return true;
  }
  actor!: Phaser.GameObjects.Image;
  private actorShade?:Phaser.GameObjects.Image;
  private residentShade(){
    // Keep combat warnings, water and riding scenes free of new overlays.
    switch(this.room){
      case 'square':case 'trail':case 'garden':case 'neighborhood':return footShade(this,false);
      case 'home':case 'home-expanded':case 'workshop':case 'lodging':return footShade(this,true);
    }
  }
  coastalFriend?:()=>number|null;
  private follower?:CoastalFriend;
  bridgeRestored=false;bridgePhase?:'collecting'|'building'|'open';bridgeReadyAt:number|null=null;homePennantOwned=false;
  private pennantView?:Phaser.GameObjects.Image;
  private keepsakeFrames:Partial<Record<HomeDisplaySlot,{root:Phaser.GameObjects.Container;art:Phaser.GameObjects.Image}>>={};
  private windowsillPlant?:GlasshousePlant;
  private windowsillStriped=false;
  private windowsillView?: Phaser.GameObjects.Image;
  private windowsillShelf?: Phaser.GameObjects.Rectangle;
  setWindowsillPlant(plant?:GlasshousePlant,striped=false) {
    if(this.windowsillPlant===plant&&this.windowsillStriped===striped)return false;
    this.windowsillPlant=plant;
    this.windowsillStriped=striped;
    this.paintWindowsill();
    return true;
  }
  private paintWindowsill(){
    const plant=this.windowsillPlant;
    const texture=plant&&this.windowsillStriped?plant+'-inkmint':plant;
    if(texture&&this.textures.exists(texture))this.windowsillView?.setTexture(texture).setDisplaySize(66*96/112,66);
    this.windowsillView?.setVisible(!!texture&&this.textures.exists(texture));
    this.windowsillShelf?.setVisible(!!plant);
  }
  private homeKeepsake: HomeKeepsake|null=null;
  private duckPlotId:string|undefined;
  private paperDuck:PaperDuck['active'];
  private paperDuckView?:Phaser.GameObjects.Image;
  setPaperDuck(plotId?:string,duck?:PaperDuck['active']){
    this.duckPlotId=plotId;
    this.paperDuck=duck;
    this.paintPaperDuck();
  }
  private paintPaperDuck(){
    const art=this.paperDuckView;
    if(!art)return;
    const visible=!!this.paperDuck&&this.loadedHomePlotId===this.duckPlotId&&this.skyNow()<this.paperDuck.until;
    if(art.visible===visible)return;
    art.setVisible(visible);
    if(visible&&!this.reducedMotion.matches&&!document.hidden){
      this.tweens.killTweensOf(art);
      art.setAlpha(.3);
      this.tweens.add({targets:art,alpha:1,duration:340,ease:'Quad.easeOut'});
    }else art.setAlpha(1);
  }

  private workroomKeepsake: HomeKeepsake|null=null;
  private requestedHomeArt=new Set<string>();
  private failedHomeArt=new Set<string>();
  private retriedHomeArt=new Set<string>();
  private recordHomeAssetFailure=(file:Phaser.Loader.File)=>{
    const {key}=file;
    if(!this.retriedHomeArt.has(key)&&(this.requestedHomeArt.has(key)||this.requestedHomeFurniture.has(key))){
      this.failedHomeArt.add(key);
    }
  };
  private retryHomeArt=()=>{
    if(!this.failedHomeArt.size||document.hidden||!navigator.onLine||this.needsRoomReload())return;
    // A recovery affordance only. Ordinary rendering never retries a failed file.
    for(const key of this.failedHomeArt){
      this.retriedHomeArt.add(key);
      this.requestedHomeArt.delete(key);
      this.requestedHomeFurniture.delete(key);
    }
    this.failedHomeArt.clear();
    this.paintHomeKeepsake();
    this.refreshDecorations();
    this.onHomeArtReady?.();
  };
  onHomeArtReady?:()=>void;
  setHomeKeepsake(keepsake:HomeKeepsake|null,workroom:HomeKeepsake|null=null){
    if(keepsake===this.homeKeepsake&&workroom===this.workroomKeepsake)return false;
    this.homeKeepsake=keepsake;
    this.workroomKeepsake=workroom;
    this.paintHomeKeepsake();
    return true;
  }
  private paintHomeKeepsake(){
    if(!this.room.startsWith('home')||this.needsRoomReload())return;
    const current={entry:this.homeKeepsake,workroom:this.workroomKeepsake};
    let queued=false;
    for(const slot of ['entry','workroom'] as const){
      const view=this.keepsakeFrames[slot],item=current[slot];
      if(!view?.root.active)continue;
      if(!item){
        view.root.setVisible(false);
        continue;
      }
      const key='home-'+item;
      const available=this.textures.exists(key);
      view.root.setVisible(available);
      if(available){
        const {width,height}=HOME_DISPLAY_FRAMES[slot];
        view.art.setTexture(key).setDisplaySize(width-8,height-8);
      }else if(!this.requestedHomeArt.has(key)){
        // Leave the old picture hidden while the confirmed one is in flight.
        this.requestedHomeArt.add(key);
        this.load.svg(key,HOME_KEEPSAKES[item].art);
        queued=true;
      }
    }
    if(queued&&this.load.isReady())this.load.start();
  }
  private createKeepsakeFrame(slot:HomeDisplaySlot){
    const frame=HOME_DISPLAY_FRAMES[slot];
    const backing=this.add.rectangle(0,0,frame.width,frame.height,0x795840).setStrokeStyle(2,0x303930);
    const art=this.add.image(0,0,'__WHITE').setDisplaySize(frame.width-8,frame.height-8);
    const support=slot==='entry'?
      [this.add.ellipse(0,36,76,14,0x3b3228,.2),
       ...[-27,27].map(x=>this.add.rectangle(x,30,8,14,0x795840).setStrokeStyle(2,0x303930))]:
      [this.add.rectangle(2,3,frame.width+3,frame.height+4,0x3b3228,.25)];
    this.keepsakeFrames[slot]={
      root:this.add.container(frame.x,frame.y,[...support,backing,art]).setDepth(slot==='entry'?frame.y+36:frame.y+8).setVisible(false),
      art,
    };
  }

  workshopRug?:()=>Rug;
  private rugView?:Phaser.GameObjects.Image;
  fineRug?:(rug:Rug)=>boolean;
  private rugTrim?:Phaser.GameObjects.Graphics;
  paintRug(){
    if(!this.rugView||!this.workshopRug)return;
    const rug=this.workshopRug();
    this.rugView.setVisible(rug!=='hearth');
    const fine=this.fineRug?.(rug)??false;
    if(fine&&!this.rugTrim){
      const trim=this.add.graphics().setDepth(-998);
      for(const x of [187,391])for(const y of [239,337]){
        trim.fillStyle(0x512f25).fillCircle(x,y,8);
        trim.fillStyle(0xffcb65).fillCircle(x,y-1,6);
        trim.fillStyle(0xfff3b0).fillCircle(x-2,y-3,2);
        trim.lineStyle(2,0xeebb54).lineBetween(x,y,x+(x===187?16:-16),y);
        trim.lineBetween(x,y,x,y+(y===239?16:-16));
      }
      this.rugTrim=trim;
    }
    this.rugTrim?.setVisible(fine);
    if(rug!=='hearth')this.rugView.setTexture('rug-'+rug);
  }
  workshopPrintEnabled = false;
  pondWatchEnabled = false;
  private workshopPrint: WorkshopPrint | null = null;
  private workshopPrintFrame?: Phaser.GameObjects.Container;
  private printTrim?: Phaser.GameObjects.Graphics;
  private trimId:Frame='walnut';
  setPrintTrim(id:Frame){
    this.trimId=id;
    if(this.printTrim)finishEasel(this.printTrim,id);
  }
  private workshopPrintArt?: Phaser.GameObjects.Image;
  setWorkshopPrint(spot: WorkshopPrint | null) {
    if (spot === this.workshopPrint) return false;
    this.workshopPrint = spot;
    this.paintWorkshopPrint();
    return true;
  }

  private paintWorkshopPrint() {
    if (!this.workshopPrintFrame || !this.workshopPrintArt) return;
    const texture = this.workshopPrint ? 'workshop-print-' + this.workshopPrint : null;
    const ready = texture !== null && this.textures.exists(texture);
    this.workshopPrintFrame.setVisible(ready);
    if (ready) this.workshopPrintArt.setTexture(texture).setDisplaySize(62, 51);
  }

  districtId?:string;private loadedDistrictId?:string;
  private residentialLife?:ResidentialLife;
  private streetPlotKey='';private streetWindows:Array<{x:number;y:number;width:number;height:number}>=[];
  private streetPlots:Array<{fenceFinish?:BorderFinish;id:string;ownerId:string|null;ownerName?:string;level:1|2;planId?:string|null;yard?:Record<string,string|null>;letterboxMotif?:string|null;birdBox?:true}>=[];private streetDirty=true;
  private streetViews:Array<{walk?:Phaser.GameObjects.Image;slot:number;plotId:string|null;image:Phaser.GameObjects.Image;boundary:Phaser.GameObjects.Image;gate?:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text}>=[];
  set neighborhoodPlots(value:typeof this.streetPlots){const key=JSON.stringify(value.map(p=>[p.id,p.ownerId,p.ownerName,p.level,p.planId,p.yard,p.fenceFinish,p.letterboxMotif,p.birdBox]));if(key===this.streetPlotKey)return;this.streetPlotKey=key;this.streetPlots=value;this.streetDirty=true;}
  homePlotId?:string;homeOwnerName='Resident';homeLevel=1;houseLevel=0;
  private gulls?:QuayGulls;
  onFlock?:()=>void;
  onMarketTap?:(spot:'nell'|'loom')=>void;
  onSteer?:()=>void;
  private loadedHomePlotId?:string;private houseView?:Phaser.GameObjects.Image;
  private loadedInteriorKey='';
  private loadingInteriorKey='';
  private interiorKey(){return homeInterior(this.session.room==='home-expanded'?2:1,this.streetPlots.find(p=>p.id===this.homePlotId)?.planId);}
  residentId='devon';
  portrait:Portrait|null=null;
  private portraitSheets=new Map<string,{portrait:Portrait,source:string}>();
  encounterActor(){
    const rig=residentArt(this.residentId);
    const atlas=this.textures.get(this.travelerKey('variety-resident-'+rig));
    return encounterActor(rig,atlas,this.dressFor(this.residentId),
      [this.trousersLayer,this.bootLayer,this.gloveLayer,this.headwearLayer]);
  }
  private travelerKey(source:string){
    if(!this.portrait||!this.session.hasLodging)return source;
    const rig=residentArt(this.residentId);
    // One reusable local texture per activity. Shared actors keep the source atlas.
    const key='portrait-'+source.slice(0,-rig.length);
    const entry=this.portraitSheets.get(key);
    if(entry?.portrait===this.portrait&&entry.source===source&&this.textures.exists(key))return key;
    const image=this.textures.get(source).getSourceImage() as HTMLImageElement;
    const sheet=this.textures.exists(key)?this.textures.get(key) as Phaser.Textures.CanvasTexture:
      this.textures.createCanvas(key,image.width,image.height);
    if(!sheet)return source;
    paintTravelerSheet(sheet.context,image,rig,this.portrait,this.travelerDensity);
    sheet.refresh();this.parseRig(key,this.travelerDensity);
    this.portraitSheets.set(key,{portrait:this.portrait,source});
    return key;
  }
  showTownfolk=true;
  skyNow:()=>number=Date.now;
  skyFixture:TownClimate|null=null;
  private sky?:TownSky;
  climateState(){return this.sky?.snapshot()??null;}
  // A menu can retain a quiet world frame without accumulating held input or
  // counting its intentional redraw interval as playable-world frame latency.
  private samplePresentationFrames=true;
  showGuidedTrail?:()=>boolean;
  private thread?:Phaser.GameObjects.Graphics;
  private threadFrame=-1;
  private walkMark?: Phaser.GameObjects.Graphics;

  private paintWalkMark() {
    if (!this.walkMark) return;
    const target = this.session.locked || document.hidden ? undefined : this.session.path.at(-1);
    this.walkMark.setVisible(!!target);
    if(this.thread){
      const visible=!!target&&!!this.showGuidedTrail?.();
      if(visible){
        const frame=Math.floor(performance.now()/100);
        if(!this.thread.visible||this.threadFrame!==frame){
          this.thread.clear();this.threadFrame=frame;
          for(const {point,dx,dy,index,distance} of threadStitches(this.session.position,this.session.path)){
            const x=(point.x+.5)*TILE,y=(point.y+.5)*TILE;
            const glow=!this.reducedMotion.matches&&(index+Math.floor(frame/2))%6===0;
            const fade=Math.min(1,(11-distance)/3);
            for(const [width,color] of [[5,0x174c60],[2,glow?0xffe79a:0x96f4fb]] as const){
              this.thread.lineStyle(width,color,fade*.95);
              this.thread.lineBetween(x-5*dx,y-5*dy,x+5*dx,y+5*dy);
              if(index%3===0)for(const side of [-1,1])
                this.thread.lineBetween(x+5*dx,y+5*dy,x-dx+side*4*dy,y-dy-side*4*dx);
            }
          }
        }
      }
      this.thread.setVisible(visible);
    }
    if (target) this.walkMark.setPosition((target.x + .5) * TILE, (target.y + .5) * TILE);
  }
  resetPresentationFrame(activePlay=true){
    this.samplePresentationFrames=activePlay;this.keys.clear();this.movementReset=true;this.lastFrame=0;
    if (!activePlay) { this.walkMark?.setVisible(false);this.thread?.setVisible(false); this.orchardMotion=null; }
  }
  private canopyTransformWrites=0;
  private canopies:Array<{key:string;image:Phaser.GameObjects.Image;phase:number;baseX:number}>=[];
  private townfolk:Array<{id:string;hands:TownHands;image:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text}>=[];
  private cafeFront?:CafeFrontArt;
  private cafePhase:CafeFrontPhase='collecting';
  setCafeFront(phase:CafeFrontPhase,reveal=false){
    if(phase===this.cafePhase)return false;
    const liveOpening=this.cafePhase==='opening'&&phase==='open'&&reveal;
    this.cafePhase=phase;
    this.cafeFront?.show(phase,liveOpening&&!this.reducedMotion.matches&&!document.hidden);
    return true;
  }
  private steam?:Phaser.GameObjects.Graphics;
  private steamBaseY=0;
  private ambientMs=0;
  private ambientEnabled=false;
  private gestureOffset=0;
  private reducedMotion=gameMotion();
  residents:Array<{id:string;name:string;room:string;homePlotId?:string;districtId?:string;headwear?:EarnedHeadwear;kerchief?:FieldKerchief;kerchiefTie?:KerchiefTie;kerchiefGoldEdge?:true;workshopCoat?:WorkshopOuterwear;rainCape?:CapeColor;marketShirt?:MarketShirtDye;workTrousers?:TrousersDye;copperworkGloves?:GloveDye;wornWeapon?:import('../game/field-weapons.ts').FieldWeapon;wornBuckler?:true;wornMosswalkBoots?:true;wornWaterlinePin?:true;wornArmor?:WornArmor;gesture?:Gesture;waveUntil?:number;position:{x:number;y:number}}>=[];
  outfits=new Map<string,Dress>();
  private styleLayers?:Outfit;
  private headClearance(id:string){
   const hat=this.dressFor(id)?.head;
   return hat==='wizard'||hat==='tide'||hat==='ranger'?80:hat==='warrior'||hat==='sage'||hat==='smith'?75:hat&&hat!=='plain'?69:57;
  }
  dressFor(id:string){
   return this.outfits.get(id);
  }
  private pack?:TravelPack;
  private footfalls?:Footfalls;
  private residentViews=new Map<string,{shade?:Phaser.GameObjects.Image;style?:Outfit;light?:TravelerLight;pack?:TravelPack;image:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;motion:ResidentMotion;headwear?:Phaser.GameObjects.Image;armor?:Phaser.GameObjects.Image;kerchief?:ClothLayer;coat?:ClothLayer;cape?:CapeLayers;buckler?:Phaser.GameObjects.Image;maul?:Phaser.GameObjects.Image;pike?:Phaser.GameObjects.Image;repeater?:Phaser.GameObjects.Image;stormglass?:Phaser.GameObjects.Image;pin?:Phaser.GameObjects.Image;boots?:Phaser.GameObjects.Image;shirt?:Phaser.GameObjects.Image;trousers?:Phaser.GameObjects.Image;gloves?:Phaser.GameObjects.Image}>();
  private visiblePeerWalking=false;
  localGesture:Gesture='wave';
  localWaveUntil=0;
  nearbySpeech?:()=>ReadonlyArray<NearbyMessage>;
  private speechLabels=new Map<string,{label:Phaser.GameObjects.Text;tail:Phaser.GameObjects.Triangle;sequence:number}>();
  private drawNearbySpeech(x:number,y:number){
    const messages=this.nearbySpeech?.();
    if(!messages||!messages.length&&!this.speechLabels.size)return;
    const camera=this.cameras.main,view=camera.worldView;
    const active=new Set<string>();
    const occupied:Phaser.Geom.Rectangle[]=[];
    for(const {senderId,sequence,text} of messages){
      const actor=senderId===this.residentId?{x,y}:this.residentViews.get(senderId)?.image;
      if(!actor||!view.contains(actor.x,actor.y-24))continue;
      let speech=this.speechLabels.get(senderId);
      if(!speech){
        const label=this.add.text(0,0,'',{fontFamily:'Georgia, serif',fontSize:'13px',
          color:'#25372e',backgroundColor:'#fff0be',padding:{x:8,y:5}})
          .setOrigin(.5,1).setDepth(100_000);
        const tail=this.add.triangle(0,0,0,0,13,0,6.5,9,0xfff0be).setOrigin(.5,0).setDepth(99_999);
        speech={label,tail,sequence:0};
        this.speechLabels.set(senderId,speech);
      }
      const {label,tail}=speech;
      if(speech.sequence!==sequence){
        const characters=Array.from(text);
        const short=characters.length>66?characters.slice(0,65).join('')+'…':text;
        label.setText(short);
        speech.sequence=sequence;
      }
      const wrap=Math.min(170,Math.floor(view.width-48/camera.zoom));
      if(label.style.wordWrapWidth!==wrap)label.setWordWrapWidth(wrap,true);
      const half=label.width/2,margin=10/camera.zoom;
      if(view.width<2*(half+margin))continue;
      const top=view.top+Math.min(90/camera.zoom,view.height*.27);
      const bottom=view.bottom-margin;
      const center=Phaser.Math.Clamp(actor.x,view.left+margin+half,view.right-margin-half);
      const above=actor.y-84,below=actor.y+label.height+8;
      const over=above-label.height>=top,base=over?above:below;
      const rect=new Phaser.Geom.Rectangle(center-half,base-label.height,label.width,label.height);
      if(rect.top<top||rect.bottom>bottom||occupied.some(other=>Phaser.Geom.Intersects.RectangleToRectangle(other,rect)))continue;
      if(label.x!==center||label.y!==base)label.setPosition(center,base);
      const tailX=Phaser.Math.Clamp(actor.x,rect.left+10,rect.right-10);
      const tailY=over?base:rect.top;
      if(tail.x!==tailX||tail.y!==tailY)tail.setPosition(tailX,tailY);
      if(tail.scaleY!==(over?1:-1))tail.setScale(1,over?1:-1);
      active.add(senderId);
      occupied.push(rect);
    }
    for(const [id,{label,tail}] of this.speechLabels)if(!active.has(id)){
      label.destroy();tail.destroy();
      this.speechLabels.delete(id);
    }
  }
  townHud:LabelBounds[]=[];
  waveTime=Date.now;
  waveMuted?:(id:string)=>boolean;
  peerLights=new Map<string,import('../game/lantern-look.ts').LanternLook>();
  pondCharms?:Set<string>;
  mill?:MillView;
  private riverMill?:RiverMill;
  wick?:WickGarden;
  private wickLight?:WickLight;
  private neighborInk?:Phaser.GameObjects.Graphics;
  private ownName?:Phaser.GameObjects.Text;
  private playerRing?:Phaser.GameObjects.Ellipse;
  private greetings?:TownGreetings;
  private localWaveLabel?:Phaser.GameObjects.Text;
  private clearPeerStep=(from:{x:number;y:number},to:{x:number;y:number})=>clearSegment(this.session.room,from,to,this.session.room==='neighborhood'?this.session.geometry:undefined);
  private bridgeView?:Phaser.GameObjects.Image;
  private bridgeRibbon?:Phaser.GameObjects.Graphics;
  private bridgeRibbonLabel?:Phaser.GameObjects.Text;
  private bridgeRevealAt:number|null=null;

  playBridgeCeremony() {
    const ribbon=this.bridgeRibbon;
    if(!ribbon||this.room!==this.session.room||document.hidden||
       !this.cameras.main.worldView.contains(ribbon.x,ribbon.y))return false;
    this.bridgeRevealAt=performance.now();
    this.paintBridgeCeremony();
    return true;
  }

  private homeKey?:{art:Phaser.GameObjects.Graphics;x:number;y:number;time:number};
  private homeOpeningCount=0;
  playHomeOpening(){
    if(!this.roomReady||!this.room.startsWith('home')||document.hidden)return false;
    const {x,y}=this.session.position,px=(x+.5)*TILE,py=(y+.5)*TILE-62;
    if(!this.cameras.main.worldView.contains(px,py))return false;
    this.clearHomeOpening();
    const art=this.add.graphics().setPosition(px,py).setDepth(12000);
    art.fillStyle(0xf7d78f,.98).lineStyle(2,0x42483c);
    art.fillRoundedRect(-21,-15,42,30,8).strokeRoundedRect(-21,-15,42,30,8);
    art.lineStyle(3,0x734e32);
    art.strokeCircle(-7,-1,5);
    art.beginPath().moveTo(-2,0).lineTo(12,0).lineTo(12,5).moveTo(6,0).lineTo(6,4).strokePath();
    this.homeKey={art,x:px,y:py,time:performance.now()};
    this.homeOpeningCount++;
    return true;
  }
  private clearHomeOpening(){
    this.homeKey?.art.destroy();
    this.homeKey=undefined;
  }
  private paintHomeOpening(){
    if(!this.homeKey)return;
    const {art,x,y,time}=this.homeKey;
    const age=performance.now()-time;
    if(age>=1500||!this.room.startsWith('home')||document.hidden){this.clearHomeOpening();return;}
    if(this.reducedMotion.matches){art.setPosition(x,y).setAlpha(1);return;}
    art.setPosition(x,y-Math.sin(Math.PI*Math.min(1,age/900))*7).setAlpha(Math.min(1,(1500-age)/320));
  }

  private clearBridgeCeremony() {
    this.bridgeRevealAt=null;
    this.bridgeRibbon?.setVisible(false);
    this.bridgeRibbonLabel?.setVisible(false);
  }

  private paintBridgeCeremony() {
    if(this.bridgeRevealAt===null||!this.bridgeRibbon||!this.bridgeRibbonLabel)return;
    const age=performance.now()-this.bridgeRevealAt;
    if(age>=1700||document.hidden){this.clearBridgeCeremony();return;}
    const banner=this.bridgeRibbon;
    const motion=!this.reducedMotion.matches&&age<950;
    banner.clear().setVisible(true);
    banner.lineStyle(2,0x3f4b3f).fillStyle(0xf3d68f);
    banner.fillRoundedRect(-48,-11,96,22,5).strokeRoundedRect(-48,-11,96,22,5);
    this.bridgeRibbonLabel.setVisible(true);
    if(motion){
      const progress=age/950;
      const colors=[0xa65c49,0x567e6c,0xe5b55e];
      for(let i=0;i<7;i++){
        const side=i%2?-1:1,x=side*(48+(11+i*3)*progress),y=-7-i*2-18*progress+30*progress*progress;
        banner.fillStyle(colors[i%colors.length],1-progress).fillRect(x,y,3,4);
      }
    }
  }

  decorations?:()=>Partial<Record<HomeSlotId,PropId|null>>;
  letterboxMotif?:()=> 'leaf'|'sun'|'moth'|null;
  gardenState?:()=>GardenState|undefined;
  gardenNow:()=>number=Date.now;
  welcomeCredits?:()=>number;
  private harvestLamps:Phaser.GameObjects.Image[]=[];
  private gardenViews:Phaser.GameObjects.Image[]=[];
  private flightSigns:(Phaser.GameObjects.Text|Phaser.GameObjects.Image)[]=[];
  private gardenLabels:Phaser.GameObjects.Text[]=[];
  private gardenLabelTargets=['garden-beds','garden-desk','garden-exit'] as const;
  private plotMarker?:Phaser.GameObjects.Image;
  private harvestArch?:HarvestArch;
  get harvestNotice(){return this.harvestArch?.notice??'';}
  private surveyTags=new Map<StakeId,ReturnType<typeof surveyTag>>();
  private welcomeBed?:WelcomeBed;
  private gardenWelcomeView?:Phaser.GameObjects.Image;
  gardenVisitor=false;
  private gardenWren?:GardenWren;
  private borderFlowers:Phaser.GameObjects.Image[]=[];
  private borderLevel=0;
  private gardenKey='';private gardenNextDraw=0;
  private gardenMotion:{action:GardenAnimation;started:number;facing:Facing}|null=null;
  private lastGardenAction:{action:GardenAnimation;renderedFrames:number;frames:number[]}|null=null;
  carpentryState?:()=>CarpentryState|undefined;
  noticeboardState?:()=>NoticeboardState|undefined;
  private woodlandSigns:Array<{id:string;label:Phaser.GameObjects.Text|Phaser.GameObjects.Image}>=[];
  private pineViews:Array<{station:string;image:Phaser.GameObjects.Image}>=[];
  private rackView?:Phaser.GameObjects.Image;private noticeboardView?:Phaser.GameObjects.Image;
  private carpentryNextDraw=0;private carpentryKey='';private noticeReveal=0;
  private carpentryMotion:{action:CarpentryAnimation;started:number;facing:Facing}|null=null;
  private lastCarpentryAction:{action:CarpentryAnimation;renderedFrames:number;frames:number[]}|null=null;
  orchardState?:()=>OrchardPantry|null|undefined;
  orchardNow:()=>number=Date.now;
  private orchardTable?:OrchardCart;
  private orchardTableLabel?:OrchardTag;
  private orchardMotion:{started:number;facing:Facing}|null=null;
  private orchardLabels:Array<{stop:typeof ORCHARD_STOPS[number];tag:OrchardTag}>=[];
  private harvestCrowns=new Map<string,Phaser.GameObjects.Image>();
  private orchardLabelTick=0;
  private paintOrchardTags(){
    if(this.room!=='square'||!this.orchardState)return;
    const state=this.orchardState();
    if(state===undefined){
      if(this.orchardLabels.length){
        for(const tree of this.harvestCrowns.values())showCrown(tree,false);
        for(const item of this.orchardLabels)item.tag.destroy();
        this.orchardLabels=[];
        this.orchardTable?.destroy();
        this.orchardTable=undefined;
        this.orchardTableLabel?.destroy();this.orchardTableLabel=undefined;
      }
      return;
    }
    if(!this.orchardLabels.length){
      for(const stop of ORCHARD_STOPS){
        // Leave a full tile between the interaction point and its sign.
        const x=(stop.point.x+.5)*TILE,y=(stop.point.y+1.62)*TILE;
        this.orchardLabels.push({stop,tag:new OrchardTag(this,x,y,stop.name,'unknown')});
      }
      const stand=COMMONS_STOPS.find(stop=>stop.id==='commons-orchard')!.point;
      const depth=(stand.y+.08)*TILE;
      const x=(stand.x+2.2)*TILE,y=(stand.y+1.62)*TILE;
      this.orchardTable=new OrchardCart(this,x,depth);
      this.orchardTableLabel=new OrchardTag(this,x,y,'Packing table','table');
    }
    const tick=performance.now(),view=this.cameras.main.worldView;
    if(tick>=this.orchardLabelTick&&view.right>=94*TILE&&view.bottom>=32*TILE&&view.top<=54*TILE){
      this.orchardLabelTick=tick+1000;
      const now=this.orchardNow();
      const display=cartDisplay(state,now);
      this.orchardTable?.show(display);
      this.orchardTableLabel?.set('table',display.text);
      for(const {stop,tag} of this.orchardLabels){
        const id=orchardBranchFromStop(stop.id)!;
        const picked=!!state&&state.ripeAt[id]>now;
        const tree=this.harvestCrowns.get(id);
        if(tree)showCrown(tree,picked);
        tag.set(state?(picked?'ripening':'ripe'):'unknown');
      }
    }
    const x=(this.session.position.x+.5)*TILE,y=(this.session.position.y+.5)*TILE;
    for(const {tag} of this.orchardLabels)tag.follow(view,x,y);
    this.orchardTableLabel?.follow(view,x,y);
    this.orchardTable?.pose(x,y,this.ambientMs,this.ambientEnabled);
  }
  private closeToOrchard(){
    return this.session.room==='square'&&this.session.position.x>85&&this.session.position.y>25&&
      this.session.position.y<58&&this.orchardState?.()!==undefined;
  }
  playOrchardPick(branch:{x:number;y:number}){
    if(!this.closeToOrchard()||document.hidden||!this.actor?.active)return;
    const feet=this.session.position;
    this.gardenMotion=null;
    this.carpentryMotion=null;
    this.orchardMotion={started:performance.now(),facing:facingFor(branch.x-feet.x,branch.y-feet.y,this.facing)};
  }
  headwear:Headwear|null=null;
  private headwearLayer?:Phaser.GameObjects.Image;
  resting=false;
  private bedPose?:Phaser.GameObjects.Image;
  private bedQuilt?:Phaser.GameObjects.Rectangle;
  private lodgingLabels:Phaser.GameObjects.Text[]=[];
  private lodgingFollow(height:number){return this.resting&&height<300?54:0;}

  private paintHeadwear(current:Headwear|null,layer:Phaser.GameObjects.Image|undefined,x:number,y:number,frame:number){
    return this.paintAvatarAtlas(current?'headwear-'+current:null,current?'/art/headwear/'+current+'.svg':'',layer,x,y,frame);
  }
  private bootLayer?:Phaser.GameObjects.Image;
  mosswalkBoots=false;
  private paintBoots(worn:boolean,layer:Phaser.GameObjects.Image|undefined,x:number,y:number,frame:number){
    return this.paintAvatarAtlas(worn?'outfit-mosswalk-boots':null,MOSSWALK_SHEET,layer,x,y,frame);
  }
  private trousersLayer?:Phaser.GameObjects.Image;
  workTrousers:TrousersDye|undefined;
  private paintTrousers(dye:TrousersDye|undefined,layer:Phaser.GameObjects.Image|undefined,x:number,y:number,frame:number){
    return this.paintAvatarAtlas(dye?trousersLayerKey(dye):null,dye?trousersSheet(dye):'',layer,x,y,frame,0,ART.actorScale,.005);
  }
  private gloveLayer?:Phaser.GameObjects.Image;
  copperworkGloves?:GloveDye;
  private paintGloves(dye:GloveDye|undefined,layer:Phaser.GameObjects.Image|undefined,x:number,y:number,frame:number,rig:string){
    return this.paintAvatarAtlas(dye?gloveLayerKey(dye,rig):null,dye?gloveSheet(dye,rig):'',
      layer,x,y,frame,0,ART.actorScale,.08);
  }
  private shirtLayer?:Phaser.GameObjects.Image;
  marketShirt:MarketShirtDye|undefined;
  private paintMarketShirt(dye:MarketShirtDye|undefined,layer:Phaser.GameObjects.Image|undefined,x:number,y:number,facing:Facing,rig:string,frame:number){
    const lift=frame>0?.8*Math.abs(Math.sin((frame-1)*Math.PI/3))*ART.actorScale:0;
    return this.paintAvatarAtlas(dye?shirtLayerKey(dye):null,dye?shirtSheet(dye):'',layer,x,y,FACINGS.indexOf(facing),
      lift,ART.actorScale*KERCHIEF_RIG_WIDTH[residentArt(rig)]);
  }

  private paintAvatarAtlas(key:string|null,path:string,layer:Phaser.GameObjects.Image|undefined,x:number,y:number,frame:number,
    lift=0,scaleX:number=ART.actorScale,depthOffset=.01){

    if(!key){
      if(layer?.visible)layer.setVisible(false);
      return layer;
    }
    if(!this.textures.exists(key)){
      if(layer?.visible)layer.setVisible(false);
      if(!this.activityLoading.has(key)){
        this.activityLoading.add(key);
        this.load.svg(key,path);
        if(!this.load.isLoading())this.load.start();
      }
      return layer;
    }
    this.parseActivityTexture(key);
    const image=layer??this.add.image(x,y,key,frame)
      .setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale);
    if(image.texture.key!==key||String(image.frame.name)!==String(frame))image.setTexture(key,frame);
    if(image.x!==x||image.y!==y-lift)image.setPosition(x,y-lift);
    if(image.scaleX!==scaleX)image.setScale(scaleX,ART.actorScale);
    if(image.depth!==y+depthOffset)image.setDepth(y+depthOffset);
    if(!image.visible)image.setVisible(true);
    return image;
  }
  private activityLoading=new Set<string>();
  private activityPrefixes=['garden-actions-','saw-equipped-','carpentry-actions-','orchard-picking-'] as const;
  private parseActivityTexture(key:string){
    if(!this.textures.exists(key))return;
    const body=this.activityPrefixes.some(prefix=>key.startsWith(prefix));
    const layer=key==='outfit-mosswalk-boots'||['headwear-','rain-cape-','market-shirt','work-trousers-','copperwork-gloves-'].some(prefix=>key.startsWith(prefix));
    if(body||layer)this.parseRig(key,body?this.travelerDensity:1);
  }
  private carpentryArtNeeded(prefix:string) {
    const state=this.carpentryState?.();
    if(prefix==='saw-equipped-')return !!state?.saw.owned;
    // A saved order or bundle can still be used while a missing saw is recovered.
    return !!(state?.saw.owned||state?.job||state?.pine.carried||this.carpentryMotion);
  }
  private warmActivityArt(){
    const rig=residentArt(this.residentId);let queued=false;
    for(const prefix of this.activityPrefixes){
      if(prefix==='garden-actions-'&&this.room!=='garden')continue;
      if(prefix==='orchard-picking-'&&!this.closeToOrchard())continue;
      if((prefix==='saw-equipped-'||prefix==='carpentry-actions-')&&!this.carpentryArtNeeded(prefix))continue;
      const key=prefix+rig;
      if(this.textures.exists(key)||this.activityLoading.has(key))continue;
      this.activityLoading.add(key);
      const file=prefix==='orchard-picking-'?rig+'-picking':key;
      this.loadTraveler(key,file);
      queued=true;
    }
    if(queued&&!this.load.isLoading())this.load.start();
  }
  refreshCarpentry(){this.carpentryKey='';this.carpentryNextDraw=0;}
  playCarpentryAction(action:CarpentryAnimation){if(this.actor?.active){this.gardenMotion=null;this.carpentryMotion={action,started:performance.now(),facing:this.facing};this.lastCarpentryAction={action,renderedFrames:0,frames:[]};}}
  private drawCarpentry(){
    const tick=performance.now();if(tick<this.carpentryNextDraw)return;this.carpentryNextDraw=tick+500;
    const raw=this.carpentryState?.(),now=Math.floor(this.gardenNow()),s=raw?settleCarpentry(raw,Math.max(raw.observedAt,now)):undefined,n=this.noticeboardState?.();
    const stage=s?.job?(s.job.readyAt<=now?'ready':'working'):'empty',phase=n?.phase??'collecting',available=(s?.pine.available??6)>0,key=JSON.stringify([available,stage,phase]);
    if(key!==this.carpentryKey){
      this.carpentryKey=key;
      for(const {station,image} of this.pineViews){
        const source='pine-'+station+'-'+(available?'available':'exhausted');
        const {width,height}=carpentryArt(source);
        image.setTexture(yardTexture(this,source)).setDisplaySize(width,height);
      }
      this.rackView?.setTexture('finishing-rack-'+stage);
      if(this.noticeboardView){
        const source='noticeboard-'+phase,board=yardTexture(this,source);
        const {width,height}=carpentryArt(source);
        if(this.noticeboardView.texture.key!==board&&phase==='open')this.noticeReveal=tick;
        this.noticeboardView.setTexture(board).setDisplaySize(width,height);
      }
    }
  }
  refreshGarden(){this.gardenKey='';this.gardenNextDraw=0;}
  playGardenAction(action:GardenAnimation){if(this.room==='garden'&&this.actor?.active){this.carpentryMotion=null;this.gardenMotion={action,started:performance.now(),facing:this.facing};this.lastGardenAction={action,renderedFrames:0,frames:[]};}}
  private workOwl?:WorkshopOwl;
  private workshopFront?:Phaser.GameObjects.Image;
  workshopFinished?:(nearby:boolean)=>void;
  benchState?:()=>WorkshopState|undefined;
  private benchTray?:BenchTray;
  ordinaryJob?:()=>WorkshopState['job'];
  private benchPiece?:Phaser.GameObjects.Image;
  private benchCard?:Phaser.GameObjects.Text;
  private benchPhase:'idle'|'working'|'finished'='idle';
  private benchRecipe:NonNullable<WorkshopState['job']>['recipe']|null=null;

  private paintOrdinaryBench() {
    if (!this.benchPiece || !this.benchCard) return;
    this.benchTray?.show(this.benchState?.());
    const job=this.ordinaryJob?.();
    const recipe=job?.recipe??null;
    const phase=!job?'idle':job.readyAt<=this.gardenNow()?'finished':'working';
    if (phase===this.benchPhase && recipe===this.benchRecipe) return;
    this.benchPhase=phase;
    this.benchRecipe=recipe;
    this.benchCard.setText(phase==='idle'?'Work bench':phase==='finished'?'Finished':'In progress');
    this.benchPiece.setVisible(phase!=='idle');
    if (phase==='idle') return;

    if(phase==='working')this.benchPiece.setTexture(HOME_ART.materials.timber).setOrigin(.5,.75).setScale(.54);
    else{
      const art=recipe&&recipe!=='bridge-kit'?HOME_ART.furniture[recipe]:HOME_ART.furniture.crate;
      this.benchPiece.setTexture(art.world).setOrigin(art.foot.x/art.width,art.foot.y/art.height).setScale(.54);
    }
  }
  sewingDeadline?:()=>number|undefined;
  private sewingTableTag?:Phaser.GameObjects.Text;
  private sewingPhase:'idle'|'working'|'ready'='idle';

  private paintSewingTable(){
    if(!this.sewingTableTag)return;
    const deadline=this.sewingDeadline?.();
    const phase=deadline===undefined?'idle':deadline<=this.gardenNow()?'ready':'working';
    if(phase===this.sewingPhase)return;
    this.sewingPhase=phase;
    const caption=phase==='working'?'\nOrder in progress':phase==='ready'?'\nReady to collect':'';
    this.sewingTableTag.setText(SEWING_TABLE.name+caption).setBackgroundColor(phase==='ready'?'#dfebcd':'#f3e6c5');
  }
  private surveyLabels:Array<{label:Phaser.GameObjects.Text|Phaser.GameObjects.Image;x:number;y:number}>=[];
  depotStock?:(resource:ResourceId)=>number|undefined;
  starterDepot?: (resource:ResourceId)=>boolean;
  private depotViews:Array<{
    stock:DepotStock;resource:ResourceId;image:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;marker:Phaser.GameObjects.Graphics;
  }>=[];
  private decorationViews:Phaser.GameObjects.Image[]=[];
  private readonly requestedHomeFurniture=new Set<string>();
  private homeFurnitureArt(prop:PropId,selectedMotif=this.letterboxMotif?.()){
    if(prop==='letterbox'){
      if(selectedMotif===null)return null;
      const key='letterbox-'+(selectedMotif??'leaf')+'-closed';
      return {key,path:'/art/commission/'+key+'.svg'};
    }
    const key=HOME_ART.furniture[prop].world;
    return {key,path:prop==='teapot'?'/art/cafe/teapot-world.svg':homeItemArt(key)};
  }
  private queueHomeFurniture(key:string,path:string){
    if(this.requestedHomeFurniture.has(key)||this.textures.exists(key))return false;
    this.requestedHomeFurniture.add(key);
    this.load.svg(key,path);
    return true;
  }
  private timekeepers:Array<{
    body:Phaser.GameObjects.Image;hands:Phaser.GameObjects.Graphics;minute:number|null;
  }>=[];
  private furnitureOccluders: { image: Phaser.GameObjects.Image; bounds: Phaser.Geom.Rectangle }[]=[];
  private decorationKey='';
  tenantRuling?:()=>{record:string;story:string}|null;
  tenantGreeting?:()=>void;
  private tenant?:PlanterTenant;
  private decorationsDirty=true;
  refreshDecorations(){this.decorationsDirty=true;}

  private updateDecorations(x:number,y:number){
    const home=this.room.startsWith('home');
    if((!home&&this.room!=='workshop')||!this.decorations)return;
    if(this.decorationsDirty){
      this.decorationsDirty=false;
      const placements=this.decorations(),selectedMotif=this.letterboxMotif?.();
      let queued=false;
      const canDraw=(home?homeSlots(this.homeLevel):PLACEMENT_SLOTS).flatMap(slot=>{
        const prop=placements[slot.id];
        const art=prop&&this.homeFurnitureArt(prop,home?selectedMotif:selectedMotif??'leaf');
        if(!prop||!art)return [];
        if(home&&!this.textures.exists(art.key)){
          queued=this.queueHomeFurniture(art.key,art.path)||queued;
          return [];
        }
        return [{slot,prop,texture:art.key}];
      });
      // A single tenant follows the first furnished planter in slot order.
      // Keep the private ruling out of other residents' houses.
      const pot=!home&&canDraw.find(d=>d.prop==='planter');
      const ruling=pot&&this.tenantRuling?.();
      const key=(ruling?ruling.record:'')+JSON.stringify(canDraw.map(({slot,texture})=>[slot.id,texture]));
      if(queued&&this.load.isReady())this.load.start();
      if(key!==this.decorationKey){
        this.decorationKey=key;
        this.tenant?.destroy();
        this.tenant=pot&&ruling?new PlanterTenant(this,(pot.slot.x+.5)*TILE+31,(pot.slot.y+.5)*TILE,ruling.record):undefined;
        for(const view of this.decorationViews)view.destroy();
        this.decorationViews=[];
        for(const {hands} of this.timekeepers)hands.destroy();
        this.timekeepers=[];
        this.furnitureOccluders=[];
        const lights:Point[]=[];
        for(const {slot,prop,texture} of canDraw){
          const px=(slot.x+.5)*TILE,py=(slot.y+.5)*TILE;
          const meta=HOME_ART.furniture[prop];
          const textile=prop==='rug'||prop===RIVER_RUNNER_ID;
          const view=this.add.image(px,py,texture)
            .setOrigin(meta.foot.x/meta.width,meta.foot.y/meta.height).setDepth(textile?-2:py);
          this.decorationViews.push(view);
          // Match the lamp's illustrated shade in its original 64×96 world art.
          if(prop==='lamp')lights.push({x:px,y:py-meta.foot.y+42});
          if(prop===TIMEKEEPER_ID){
            const hands=this.add.graphics().setPosition(px,py-meta.foot.y+32).setDepth(py+.12);
            this.timekeepers.push({body:view,hands,minute:null});
          }
          if(!textile)this.furnitureOccluders.push({image:view,bounds:view.getBounds()});
        }
        this.sky?.setFurnitureLights(lights);
      }
    }
    for(const {image,bounds} of this.furnitureOccluders){
      // The artwork is foreground only when its foot is ahead of the resident.
      const across=x+13>bounds.left&&x-13<bounds.right;
      const behind=y<image.y&&y>bounds.top;
      const alpha=across&&behind ? 0.5 : 1;
      if(image.alpha!==alpha)image.setAlpha(alpha);
    }
    if(this.timekeepers.length){
      const minute=Math.floor((this.sky?.minuteOfDay()??0)/5)*5;
      for(const face of this.timekeepers){
        if(face.hands.alpha!==face.body.alpha)face.hands.setAlpha(face.body.alpha);
        if(face.minute===minute)continue;
        face.minute=minute;
        const {hour,minute:long}=clockHands(minute);
        face.hands.clear().lineStyle(2.5,0x374139,1).lineBetween(0,0,hour.x,hour.y);
        face.hands.lineStyle(1.7,0x704c32,1).lineBetween(0,0,long.x,long.y);
        face.hands.fillStyle(0x374139,1).fillCircle(0,0,1.8);
      }
    }
  }
  private facing: Facing = 'south';
  get mapFacing(){return this.facing;}
  private travelled = 0;
  private frame = 0;
  onFloat?:(cast:NonNullable<RiverSurvey['cast']>,ready:boolean)=>void;
  riverCast:RiverSurvey['cast']=null;
  riverNow=Date.now;
  private riverCrewArt?:RiverCrewArt;
  riverCrewHold:RiverCrew['hold']=null;
  readonly picnicSong=new PavilionSong();
  readonly harmony=new PavilionHarmony();
  picnicLearned=false;
  private recital?:PicnicPerformance;
  private printGuest?:Phaser.GameObjects.Image;
  private litHartTargets(){
    // A beat may change between the input sample and the next paint.
    return (this.commonsLife?.hartTargets??0)&(this.hartInput?.targets()??0);
  }
  private commonsLife?:TownCommonsLife;private commonsSigns:CommonsSign[]=[];
  private shelters:WorldScene['occluders']=[];
  private occluders: {stall?:WalkIn;image:Phaser.GameObjects.Image|Phaser.GameObjects.Graphics;x:number;y:number;width:number;height:number}[] = [];
  private keys = new Set<string>();
  onBridgeStep?:(id:string)=>void;
  private steeringGap?:AbortController;
  // Scene restart removes its regular keyboard handlers. Never lose a
  // release, tab switch or blur between the last and first painted frames.
  private keepReleases(){
    if(!this.keys.size||this.steeringGap)return;
    const gap=this.steeringGap=new AbortController();
    const options={signal:gap.signal};
    const clear=()=>this.keys.clear();
    document.addEventListener('keyup',e=>this.keys.delete(e.key.length===1?e.key.toLowerCase():e.key),options);
    window.addEventListener('blur',clear,options);
    document.addEventListener('visibilitychange',clear,options);
    window.addEventListener('pagehide',clear,options);
    const timer=setTimeout(()=>{clear();gap.abort();},3000);
    gap.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
  }
  private fieldSteering:Point|null=null;
  private room = '';
  private loadingRoom:Room='square';
  private roomRestartQueued=false;
  private roomFrame?:HTMLElement;
  private arrival?:{step:ArrivalStep;start?:number};
  private arrivalFrom?:string;
  private landingOffset=0;
  private thresholds:ThresholdDoor[]=[];
  private crossingTimer?:ReturnType<typeof watchCrossing>;
  private lastCrossing?:CrossingSample;
  private queueRoomArt(key:string,url:string){
    if(this.textures.exists(key))return false;
    if(url.startsWith('/art/grove/'))this.load.svg(key,url,{scale:2});
    else this.load.svg(key,url);
    return true;
  }
  // The scene loader resets on a crossing. Keep speculative requests separate
  // so a late SVG decode cannot compete with the destination's required art.
  private squareExitPrepared=false;
  private readonly warming=new Map<string,HTMLImageElement>();
  private readonly bluffRetention=new SceneryRetention({x:25.5,y:12.25},12);
  private readonly forestRetention=new SceneryRetention(worlds.square.stops.find(s=>s.id==='trail-gate')!.point,9);
  private readonly pumpRetention=new SceneryRetention(PUMPWORKS_DOOR.point,8);
  private readonly gardenRetention=new SceneryRetention(WORKSHOP_FRONT,8);
  private readonly caveRetention=new SceneryRetention(ECHO_CLEFT.point,8);
  private releasedPaint=0;
  private trimScenery(now:number){
    if(this.roomFrame||document.hidden||this.room!==this.session.room)return;
    const feet=this.room==='square'?this.session.position:undefined;
    // The square owns a live image. While away, retain its panorama only
    // through the return window. Never discard a texture still on display.
    if(this.bluffRetention.due(now,this.room==='square',undefined,this.textures.exists('post-bluff'))){
      this.releasePaint('post-bluff');
    }
    const forest=!!this.trailQueue||this.textures.exists('inkwood-ridge')||this.textures.exists('inkwood-verge');
    if(this.forestRetention.due(now,this.room==='trail',feet,forest)){
      this.cancelInkwoodPreview?.();this.cancelInkwoodPreview=undefined;
      this.trailQueue=undefined;this.trailReady=false;
      this.releasePaint('inkwood-ridge');
      this.releasePaint('inkwood-verge');
    }
    // Keep both paintings through a quick return at Echo Cleft. Once the
    // traveler moves on, reclaim their canvases without touching discoveries.
    const trailFeet=this.room==='trail'?this.session.position:undefined;
    const cave=this.textures.exists('moonpool-basalt')||this.textures.exists('moonpool-basin');
    if(this.caveRetention.due(now,this.room===MOONPOOL,trailFeet,cave)){
      this.releasePaint('moonpool-basalt');
      this.releasePaint('moonpool-basin');
    }
    if(this.pumpRetention.due(now,this.room==='pumpworks',feet,
      this.textures.exists('pumpworks-sidelight')||this.textures.exists('pumpworks-millpond'))){
      this.releasePaint('pumpworks-sidelight');
      this.releasePaint('pumpworks-millpond');
    }
    if(this.gardenRetention.due(now,this.room==='workshop',feet,this.textures.exists('joinery-garden'))){
      this.releasePaint('joinery-garden');
    }
  }
  private releasePaint(key:string){
    if(!this.textures.exists(key))return;
    this.textures.remove(key);
    this.releasedPaint++;
  }
  private trailReady=false;
  private cancelInkwoodPreview?:()=>void;
  private trailQueue?:ReturnType<typeof approachArt>;
  private warmInterior(door:ThresholdDoor){
    if(door.warmed)return;
    door.warmed=true;
    this.warmApproach(door.art);
  }
  private warmApproach(art:readonly (readonly [string,string])[]){
    for(const [key,url] of art){
      if(this.textures.exists(key)||this.warming.has(key))continue;
      const preview=new Image();
      this.warming.set(key,preview);
      preview.onload=()=>{
        if(this.warming.get(key)!==preview)return;
        this.warming.delete(key);
        if(!this.textures.exists(key))this.textures.addImage(key,preview);
      };
      preview.onerror=()=>{
        if(this.warming.get(key)===preview)this.warming.delete(key);
      };
      preview.src=url;
    }
  }
  private needsRoomReload(){
    return this.room!==this.session.room
      ||this.room==='neighborhood'&&this.loadedDistrictId!==this.districtId
      ||this.room.startsWith('home')&&(this.loadedHomePlotId!==this.homePlotId||this.loadedInteriorKey!==this.interiorKey());
  }
  private startNextRoom(){
    if(this.roomRestartQueued)return;
    this.roomRestartQueued=true;
    // Capture after rendering the departing room, before its textures are
    // replaced. WebGL can clear its drawing buffer after browser composition.
    this.game.events.once(Phaser.Core.Events.POST_RENDER,()=>{
      this.roomRestartQueued=false;
      if(!this.needsRoomReload())return;
      this.keepReleases();
      if(!this.roomFrame)this.keepRoomFrame();
      this.scene.restart();
    });
  }
  private keepRoomFrame(){
    const canvas=this.game.canvas,world=canvas.parentElement;
    if(!world||!canvas.width||!canvas.height)return;
    const started=performance.now();
    const ratio=Math.min(1,1280/canvas.width,720/canvas.height);
    const copy=document.createElement('canvas');
    copy.width=Math.max(1,Math.round(canvas.width*ratio));
    copy.height=Math.max(1,Math.round(canvas.height*ratio));
    const paint=copy.getContext('2d');
    if(!paint)return;
    paint.drawImage(canvas,0,0,copy.width,copy.height);
    const frame=document.createElement('div');
    frame.dataset.roomFrame='';
    frame.setAttribute('aria-hidden','true');
    Object.assign(copy.style,{display:'block',width:'100%',height:'100%',objectFit:'cover'});
    // This is a presentation copy. Keep it out of the real playfield input
    // surface and out of direct canvas discovery used by the renderer.
    frame.attachShadow({mode:'closed'}).append(copy);
    world.append(frame);
    this.roomFrame=frame;
    this.arrivalFrom=this.room;
    this.crossingTimer=watchCrossing(world,this.room,this.session.room,started,()=>{
      // Retry the visual loader only. The movement, save and reward
      // commands were already accepted and must never run a second time.
      if(this.roomFrame!==frame||this.sys.settings.status!==Phaser.Scenes.LOADING)return false;
      // Phaser resets the queues on restart but leaves the old requests
      // alive. Retire them before the next loader claims these keys.
      for(const file of this.load.inflight){
        file.resetXHR();
        file.xhrLoader?.abort();
      }
      for(const file of this.load.queue){
        // SVG decoding can already be past the network stage.
        file.onProcessComplete=file.onProcessError=()=>{};
      }
      this.scene.restart();
      return true;
    });
  }
  private revealRoom(){
    const frame=this.roomFrame;
    if(!frame)return;
    this.game.events.once(Phaser.Core.Events.POST_RENDER,()=>{
      if(!this.roomReady||this.roomFrame!==frame)return;
      this.lastCrossing=this.crossingTimer?.finish();
      this.crossingTimer=undefined;
      frame.remove();
      this.roomFrame=undefined;
    });
  }
  get roomReady(){
    return this.room===this.session.room&&this.scene.isActive()&&this.actor?.active===true;
  }
  private lastFrame = 0;
  private movementReset=true;
  frameSamples: number[] = [];
  needsFullRate(){return !!this.arrival||this.thresholds.some(d=>d.animating)||!!this.homeKey&&!this.reducedMotion.matches||this.visiblePeerWalking|| (!this.reducedMotion.matches&&this.glasshouseRevealAt!==null)|| (this.bridgeRevealAt!==null&&!this.reducedMotion.matches&&performance.now()-this.bridgeRevealAt<950)||this.keys.size>0||!!this.fieldSteering||this.session.snapshot().walking||!!this.gardenMotion||!!this.carpentryMotion||!!this.orchardMotion||this.noticeReveal>0&&performance.now()-this.noticeReveal<800;}
  onFrame?: () => void;
  onWalkFailure?:()=>void;
  movementBudget?:()=>number;
  onMovement?:(distance:number)=>void;
  private drawGarden(){
    if(this.room!=='garden'&&this.room!=='square')return;
    const tick=performance.now();if(tick<this.gardenNextDraw)return;this.gardenNextDraw=tick+500;
    const state=this.gardenState?.(),now=Math.floor(this.gardenNow());
    if(this.room==='garden'){
      const selected=state?.selectedMarker;
      const display=selected&&'garden-marker-'+selected;
      if(!display||!this.textures.exists(display)){
        this.plotMarker?.setVisible(false);
      }else if(!this.plotMarker?.visible||this.plotMarker.texture.key!==display){
        finishMarker(this,display);
        if(!this.plotMarker){
          const x=8.18*TILE,y=14.23*TILE;
          this.plotMarker=this.add.image(x,y,display).setOrigin(.5,86/96).setScale(.76).setDepth(y);
          this.occluders.push({image:this.plotMarker,x:x-28,y,width:56,height:66});
        }else this.plotMarker.setTexture(display).setVisible(true);
      }
      const rank=state?workshopRank('gardening',state.practice).level:1;
      if(rank!==this.borderLevel){
        for(const flower of this.borderFlowers)flower.destroy();
        this.borderFlowers=[];this.borderLevel=rank;
        for(let level=2;level<=rank;level++){
          const flower=gardenBorder(this,level);
          if(flower)this.borderFlowers.push(flower);
        }
      }
    }
    if(this.room==='garden'&&this.gardenVisitor&&state){
      const perch=wrenPerch(state,now);
      this.gardenWren??=new GardenWren(this);
      this.gardenWren.settle(perch.bed,perch.ready);
    }else if(this.gardenWren){this.gardenWren.destroy();this.gardenWren=undefined;}
    if(this.room==='square'){
      this.harvestArch?.update(state?.beds??[],now);
      for(const [station,paint] of this.surveyTags){
        paint(!!state?.errand.accepted,!!state?.errand.pieces.includes(station));
      }
    }
    const stages=this.room==='garden'&&state?state.beds.map(b=>b?'garden-'+b.crop+'-'+gardenStage(b,now):'garden-bed-empty'):[];
    const credits=Math.max(0,Math.min(6,this.welcomeCredits?.()??0)),key=JSON.stringify([stages,credits]);if(key===this.gardenKey)return;this.gardenKey=key;
    if(this.room==='garden'){
      for(const v of this.gardenViews)v.destroy();
      for(const lamp of this.harvestLamps)lamp.destroy();
      this.gardenViews=[];this.harvestLamps=[];
      for(const [i,texture]of stages.entries()){
        finishPlant(this,texture);
        const meta=gardenArt(texture),p=ALLOTMENT_BED_FEET[i];
        this.gardenViews.push(this.add.image(p.x,p.y,texture).setOrigin(meta.foot!.x/meta.width,meta.foot!.y/meta.height).setDepth(p.y));
        if(meta.stage==='ready'){
          const lamp=harvestLamp(this,p.x,p.y);
          if(lamp)this.harvestLamps.push(lamp);
        }
      }
    }
    this.welcomeBed?.update(credits);
  }
  constructor(public session: Session) { super('world'); }
  private bridgeTexture(){return this.bridgeRestored||this.bridgePhase==='open'?TRAIL_ART.bridge.open:this.bridgePhase==='building'?(this.bridgeReadyAt!==null&&this.skyNow()>=this.bridgeReadyAt?TRAIL_ART.bridge.ready:TRAIL_ART.bridge.building):TRAIL_ART.bridge.collecting;}
  depthsView?:()=>LowerView|null;
  revealDepthsChest(kind:string){
    return this.roomReady&&!this.reducedMotion.matches&&this.depthsArt?.revealChest(kind)===true;
  }
  private lantern?:Phaser.GameObjects.Image;
  private lanternGlow?:Phaser.GameObjects.Image;
  private readonly requestedLanternArt=new Set<string>();
  private paintFieldLantern(state:PumpworksState|null|undefined,x:number,y:number){
    const field=this.room==='pumpworks'||isLowerRoom(this.room);
    const woodland=this.room==='trail'||this.room===BRIAR_HOLLOW;
    const light=field?1:woodland?this.sky?.lampStrength()??0:0;
    const display=light>0&&state?.lantern?.phase==='equipped';
    if(!display){
      if(this.lantern?.visible)this.lantern.setVisible(false);
      if(this.lanternGlow?.visible)this.lanternGlow.setVisible(false);
      return;
    }
    const night=state?.lantern?.finish==='night-shift';
    const lantern=night?nightLanternArt:standardLanternArt,glow=night?nightGlowArt:standardGlowArt;
    let waiting=false,queued=false;
    for(const [key,url] of [lantern,glow]){
      if(this.textures.exists(key))continue;
      waiting=true;
      if(this.requestedLanternArt.has(key))continue;
      this.requestedLanternArt.add(key);
      this.load.svg(key,url);
      queued=true;
    }
    if(queued&&!this.load.isLoading())this.load.start();
    if(waiting)return;
    this.lantern??=this.add.image(0,0,lantern[0]).setDisplaySize(16,19);
    if(this.lantern.texture.key!==lantern[0])this.lantern.setTexture(lantern[0]).setDisplaySize(16,19);
    this.lanternGlow??=this.add.image(0,0,glow[0]);
    if(this.lanternGlow.texture.key!==glow[0])this.lanternGlow.setTexture(glow[0]);
    const beltX=x+(this.facing==='west'?-12:12),beltY=y-11;
    const lanternDepth=y+(this.facing==='north'?-.4:2);
    if(!this.lantern.visible)this.lantern.setVisible(true);
    if(!this.lanternGlow.visible)this.lanternGlow.setVisible(true);
    const glowAlpha=field?1:light*.92;
    if(this.lanternGlow.alpha!==glowAlpha)this.lanternGlow.setAlpha(glowAlpha);
    if(this.lantern.x!==beltX||this.lantern.y!==beltY){
      this.lantern.setPosition(beltX,beltY);
      this.lanternGlow.setPosition(beltX,beltY+12);
    }
    if(this.lantern.depth!==lanternDepth)this.lantern.setDepth(lanternDepth);
    const glowDepth=field?y-8:-.2;
    if(this.lanternGlow.depth!==glowDepth)this.lanternGlow.setDepth(glowDepth);
  }
  private depthsArt?:LowerWorksArt;
  private surveyAnnex:SurveyAnnex=emptyAnnex;
  setSurveyAnnex(next:SurveyAnnex){
    const current=this.surveyAnnex;
    if(current.intake===next.intake&&current.drain===next.drain&&current.permit===next.permit)return;
    this.surveyAnnex=next;
    this.depthsArt?.drawAnnex(next);
  }
  pumpworksState?:()=>PumpworksState|null;
  pumpworksEncounter?:()=>{wound?:boolean;hopper:HopperMotion;impact:FieldImpact|null;draw:BowDraw|null;shot:BowTrace|null;sweep:RodSweep|null;pulse:StaffPulse|null;enemyHealth:number|null;recovering:boolean};
  onHopperStrike?:()=>void;
  onLowerStrike?:()=>void;
  onParry?:()=>void;
  private finSide=0;
  private hopperFall?:HopperFall;
  private hopper?:Phaser.GameObjects.Image;
  private hopperShadow?:Phaser.GameObjects.Ellipse;
  private pumpDrive?:PumpDrive;
  private hopperGills?:Phaser.GameObjects.Graphics;
  private hopperWarning?:Phaser.GameObjects.Graphics;
  private fieldNumbers?:{player:HitLabel;enemy:HitLabel;last:number};
  private combatInk?:Phaser.GameObjects.Graphics;
  private hopperName?:Phaser.GameObjects.Text;
  private practiceRack?:Phaser.GameObjects.Image;
  private practiceArm?:Phaser.GameObjects.Graphics;
  private bridgeStuds?:Phaser.GameObjects.Graphics;
  private guideUntil=0;
  private litStud=-2;
  private practiceSign?:Phaser.GameObjects.Text;
  private lostPropertySign?:Phaser.GameObjects.Text;
  private soundingRod?:Phaser.GameObjects.Image;
  private fieldBow?:Phaser.GameObjects.Image;
  private fieldStaff?:Phaser.GameObjects.Image;
  private fieldBlade?:Phaser.GameObjects.Image;
  private engraving?:Phaser.GameObjects.Image;
  private fieldVest?:Phaser.GameObjects.Image;
  private vestWear?:Phaser.GameObjects.Graphics;
  private vestWearKey='';
  fieldArmorCondition?: (armor:FieldArmor)=>ArmorCondition|undefined;

  private paintVestWear(facing:Facing,condition:ArmorCondition|undefined){
    const vest=this.fieldVest;
    const damage=condition?armorConditionLabel(condition):undefined;
    if(!vest?.visible||(damage!=='Worn'&&damage!=='Broken')){
      if(this.vestWear?.visible)this.vestWear.setVisible(false);
      return;
    }
    const marks=this.vestWear??=this.add.graphics().setVisible(false);
    const key=damage+':'+facing;
    if(this.vestWearKey!==key){
      this.vestWearKey=key;
      marks.clear();
      // Coordinates use the same 64 × 80 pose cell and anchor as the vest.
      const side=facing==='east'||facing==='west';
      const start=side?27:24;
      const sign=facing==='west'?-1:1;
      const coords=(u:number,v:number)=>new Phaser.Math.Vector2((sign===1?u:64-u)-vest.displayOriginX,v-vest.displayOriginY);
      const main=damage==='Broken'
        ?[coords(start,42),coords(start+7,47),coords(start+5,50),coords(start+12,54)]
        :[coords(start+2,43),coords(start+8,47)];
      const nick=[coords(start+3,50),coords(start+6,52)];
      marks.lineStyle(damage==='Broken'?4:3,0x33392d,1).strokePoints(main).strokePoints(nick);
      marks.lineStyle(1.35,0xf3e4b7,1).strokePoints(main).strokePoints(nick);
    }
    if(marks.x!==vest.x||marks.y!==vest.y)marks.setPosition(vest.x,vest.y);
    if(marks.scaleX!==vest.scaleX||marks.scaleY!==vest.scaleY)marks.setScale(vest.scaleX,vest.scaleY);
    if(marks.depth!==vest.depth+.025)marks.setDepth(vest.depth+.025);
    if(!marks.visible)marks.setVisible(true);
  }
  private requestedVestArt=new Set<string>();

  private drawFieldArmor(layer:Phaser.GameObjects.Image|undefined,armor:FieldArmor|null,finish:VestFinish|undefined,
   facing:Facing,x:number,y:number,rig:string,frame:number){
    if(!armor){
      if(layer?.visible)layer.setVisible(false);
      return layer;
    }
    const atlas=armorArtName(armor,finish,true),key='pumpworks-'+atlas;
    if(!this.textures.exists(key)){
      if(layer?.visible)layer.setVisible(false);
      if(!this.requestedVestArt.has(key)){
        this.requestedVestArt.add(key);
        this.load.svg(key,'/art/pumpworks/'+atlas+'.svg');
        if(!this.load.isLoading())this.load.start();
      }
      return layer;
    }
    const texture=this.textures.get(key);
    if(!texture.has('0'))this.textures.addSpriteSheet('',texture,{frameWidth:64,frameHeight:80});
    const facingFrame=FACINGS.indexOf(facing);
    const pose=armor==='jerkin'?facingFrame*7+frame:facingFrame;
    const image=layer??this.add.image(x,y,key,pose).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y);
    if(image.texture.key!==key||String(image.frame.name)!==String(pose))image.setTexture(key,pose);
    const sx=ART.actorScale*KERCHIEF_RIG_WIDTH[residentArt(rig)],sy=ART.actorScale;
    const bob=frame>0?.8*Math.abs(Math.sin((frame-1)*Math.PI/3)):0;
    const top=armor==='jerkin'?y:y-bob*sy;
    if(image.x!==x||image.y!==top)image.setPosition(x,top);
    if(image.depth!==y+.5)image.setDepth(y+.5);
    if(image.scaleX!==sx||image.scaleY!==sy)image.setScale(sx,sy);
    if(!image.visible)image.setVisible(true);
    return image;
  }
  private forgeGlow?:Phaser.GameObjects.Ellipse;
  masterWeaver=false;
  private guildCloth?:Phaser.GameObjects.Image;
  private marketBunting?:Phaser.GameObjects.Graphics;
  private marketBuntingOpen=false;
  setMarketBunting(open:boolean,reveal=false){
    if(open===this.marketBuntingOpen)return false;
    this.marketBuntingOpen=open;
    const art=this.marketBunting;
    if(art){
      this.tweens.killTweensOf(art);
      art.setVisible(open).setScale(1).setAlpha(1);
      if(open&&reveal&&!this.reducedMotion.matches&&!document.hidden){
        art.setScale(1,.3).setAlpha(.5);
        this.tweens.add({targets:art,scaleY:1,alpha:1,duration:650,ease:'Quad.easeOut'});
      }
    }
    return true;
  }
  private valleyCanopy?:Phaser.GameObjects.Graphics;
  private valleyCanopyOpen=false;
  private ciderTray?:CiderTrayArt;
  private ciderBatch:CiderTrayState=null;
  setCiderTray(state:CiderTrayState,live=false){
    const previous=this.ciderBatch;
    if(previous?.batchId===state?.batchId&&previous?.pressing===state?.pressing&&previous?.servings===state?.servings)return false;
    this.ciderBatch=state;
    const tray=this.ciderTray;
    if(tray&&this.roomReady&&this.room==='hidden-valley'){
      const animate=live&&!this.reducedMotion.matches&&!document.hidden&&tray.inView(this.cameras.main.worldView);
      tray.show(state,animate);
    }
    return true;
  }
  private graftTree?:Phaser.GameObjects.Image;
  private graftStake?:Phaser.GameObjects.Graphics;
  private graftArt:GraftId|'sapling'|null=null;
  setValleyCanopy(open:boolean,unfold=false){
    if(open===this.valleyCanopyOpen)return false;
    this.valleyCanopyOpen=open;
    const canopy=this.valleyCanopy;
    if(canopy){
      this.tweens.killTweensOf(canopy);
      canopy.setVisible(open).setScale(1).setAlpha(1);
      if(open&&unfold&&!this.reducedMotion.matches&&!document.hidden){
        canopy.setScale(1,.45).setAlpha(.55);
        this.tweens.add({targets:canopy,scaleY:1,alpha:1,duration:620,ease:'Quad.easeOut'});
      }
    }
    return true;
  }
  setValleyGraft(art:GraftId|'sapling'|null){
    if(art===this.graftArt)return false;
    this.graftArt=art;
    this.paintValleyGraft();
    return true;
  }
  private paintValleyGraft(){
    if(!this.graftTree)return;
    this.graftTree.setVisible(this.graftArt!==null);
    this.graftStake?.setVisible(this.graftArt===null);
    if(this.graftArt)this.graftTree.setTexture('valley-graft-'+this.graftArt);
  }
  private orchardKeeper?:{actor:Phaser.GameObjects.Image;basket:Phaser.GameObjects.Image;tag:Phaser.GameObjects.Text};
  private fieldKerchief?:ClothLayer;
  private peerLocalKerchief?:ClothLayer;
  private localWorkshopCoat?:ClothLayer;
  workshopCoat?:WorkshopOuterwear;
  rainCape?:CapeColor;
  private localRainCape?:CapeLayers;
  private localBuckler?:Phaser.GameObjects.Image;
  private localMaul?:Phaser.GameObjects.Image;
  private localPike?:Phaser.GameObjects.Image;
  private localRepeater?:Phaser.GameObjects.Image;
  private localStormglass?:Phaser.GameObjects.Image;
  private localPin?:Phaser.GameObjects.Image;
  waterlinePin=false;
  picnicRound?:SoloHollow;
  tossCake?:(side:0|1)=>boolean;
  private picnicArt?:HollowPicnic;
  private briarArt?:BriarHollowArt;
  briarView?:()=>BriarPracticeView|null;
  mossLight?:import('./MossLight.ts').MossLight;
  private briarGarland?:Phaser.GameObjects.Graphics;
  private briarGate?:Phaser.GameObjects.Image;
  briarWon?:()=>boolean;
  briarChalk=true;
  briarPrintReady?:()=>boolean;
  onScoutFlight?:()=>void;
  onBailiffStrike?:()=>boolean;
  briarNow=Date.now;
  briarAtmosphere(){return this.briarArt?.atmosphere()??null;}
  private practiceBand?:Phaser.GameObjects.Graphics;
  private practiceBandReach=0;
  private practiceBandWeapon:FieldWeapon|null=null;
  sharedKerchief:FieldKerchief='none';
  sharedKerchiefTie:KerchiefTie='knot';
  sharedKerchiefGoldEdge=false;

  private drawKerchief(layer:ClothLayer|undefined,color:FieldKerchief,facing:Facing,x:number,y:number,rig:string,frame:number,tie:KerchiefTie='knot',goldEdge=false){
    if(color==='none'){
      if(layer?.ink.visible)layer.ink.setVisible(false);
      return layer;
    }
    const view=layer??{ink:this.add.graphics(),key:''},ink=view.ink;
    if(!ink.visible)ink.setVisible(true);
    const key=facing+':'+tie+':'+color+(goldEdge?':gold-edge':'');
    if(key!==view.key){
      view.key=key;
      const shape=KERCHIEF_OUTLINES[tie][facing];
      const vector=({x,y}:Point)=>new Phaser.Math.Vector2(x,y);
      const edge=shape.cloth.map(vector);
      ink.clear();
      ink.fillStyle(KERCHIEF_COLORS[color].fill).fillPoints(edge,true);
      ink.lineStyle(1.35,KERCHIEF_INK).strokePoints(edge,true);
      ink.lineStyle(goldEdge?2.1:1,goldEdge?KERCHIEF_GOLD_TRIM:KERCHIEF_TRIM).strokePoints(shape.seam.map(vector));
    }
    const sx=ART.actorScale*KERCHIEF_RIG_WIDTH[residentArt(rig)],sy=ART.actorScale;
    const bob=frame>0?.8*Math.abs(Math.sin((frame-1)*Math.PI/3)):0;
    const left=x-32*sx,top=y-(72+bob)*sy;
    if(ink.x!==left||ink.y!==top)ink.setPosition(left,top);
    if(ink.depth!==y+.75)ink.setDepth(y+.75);
    if(ink.scaleX!==sx||ink.scaleY!==sy)ink.setScale(sx,sy);
    return view;
  }
  private paintWaterlinePin(previous:Phaser.GameObjects.Image|undefined,worn:boolean,facing:Facing,x:number,y:number,frame:number){
    if(!worn||facing==='north'){
      if(previous?.visible)previous.setVisible(false);
      return previous;
    }
    const key='riverwalk-waterline-pin';
    if(!this.textures.exists(key)){
      if(!this.activityLoading.has(key)){
        this.activityLoading.add(key);
        this.load.svg(key,WATERLINE_PIN_ART);
        if(!this.load.isLoading())this.load.start();
      }
      return previous;
    }
    const image=previous??this.add.image(x,y,key).setDisplaySize(8,8);
    const side=facing==='south'?7:facing==='east'?4:-4;
    const bob=frame>0?.8*Math.abs(Math.sin((frame-1)*Math.PI/3)):0;
    const px=x+side*ART.actorScale,py=y-(33+bob)*ART.actorScale;
    if(image.x!==px||image.y!==py)image.setPosition(px,py);
    if(image.depth!==y+.84)image.setDepth(y+.84);
    if(!image.visible)image.setVisible(true);
    return image;
  }
  private drawWorkshopCoat(layer:ClothLayer|undefined,dye:WorkshopOuterwear|undefined,facing:Facing,x:number,y:number,rig:string,frame:number){
    if(!dye){
      if(layer?.ink.visible)layer.ink.setVisible(false);
      return layer;
    }
    const view=layer??{ink:this.add.graphics(),key:''},ink=view.ink;
    if(!ink.visible)ink.setVisible(true);
    const key=facing+':'+dye;
    if(key!==view.key){
      view.key=key;
      const apron=dye==='catalog-apron';
      const shape=(apron?CATALOG_APRON_SHAPES:WORKSHOP_COAT_SHAPES)[facing];
      const palette=apron?CATALOG_APRON_PALETTE:WORKSHOP_COAT_PALETTES[dye];
      const vector=({x,y}:Point)=>new Phaser.Math.Vector2(x,y);
      const cloth=shape.cloth.map(vector);
      ink.clear();
      ink.fillStyle(palette.cloth).fillPoints(cloth,true);
      ink.lineStyle(1.45,WORKSHOP_COAT_INK).strokePoints(cloth,true);
      ink.fillStyle(palette.lapel).fillPoints(shape.lapel.map(vector),true);
      ink.lineStyle(1.2,palette.seam);
      for(const seam of shape.seams)ink.strokePoints(seam.map(vector));
    }
    const sx=ART.actorScale*KERCHIEF_RIG_WIDTH[residentArt(rig)],sy=ART.actorScale;
    const bob=frame>0?.8*Math.abs(Math.sin((frame-1)*Math.PI/3)):0;
    const left=x-32*sx,top=y-(72+bob)*sy;
    if(ink.x!==left||ink.y!==top)ink.setPosition(left,top);
    const depth=y+(dye==='catalog-apron'?.58:.25);
    if(ink.depth!==depth)ink.setDepth(depth);
    if(ink.scaleX!==sx||ink.scaleY!==sy)ink.setScale(sx,sy);
    return view;
  }
  private drawRainCape(layers:CapeLayers|undefined,dye:CapeColor|undefined,facing:Facing,x:number,y:number,rig:string,frame:number){
    const show=(value:boolean)=>{
      if(layers&&layers.back.visible!==value)layers.back.setVisible(value);
      if(layers&&layers.shoulder.visible!==value)layers.shoulder.setVisible(value);
    };
    if(!dye){show(false);return layers;}
    const keys=['back','shoulder'].map(part=>'rain-cape-'+dye+'-'+part);
    let missing=false;
    for(const key of keys){
      if(this.textures.exists(key)){this.parseActivityTexture(key);continue;}
      missing=true;
      if(!this.activityLoading.has(key)){
        this.activityLoading.add(key);
        this.load.svg(key,'/art/tailoring/'+key+'.svg');
      }
    }
    if(missing){
      show(false);
      if(!this.load.isLoading()&&this.load.list.size>0)this.load.start();
      return layers;
    }
    const direction=FACINGS.indexOf(facing);
    const make=(key:string)=>this.add.image(x,y,key,direction).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y);
    const view=layers??{back:make(keys[0]),shoulder:make(keys[1])};
    const sx=ART.actorScale*KERCHIEF_RIG_WIDTH[residentArt(rig)],sy=ART.actorScale;
    const bob=frame>0?.8*Math.abs(Math.sin((frame-1)*Math.PI/3)):0;
    const top=y-bob*sy;
    for(const [image,key,depth] of [[view.back,keys[0],y-.1],[view.shoulder,keys[1],y+.65]] as const){
      if(image.texture.key!==key||String(image.frame.name)!==String(direction))image.setTexture(key,direction);
      if(image.x!==x||image.y!==top)image.setPosition(x,top);
      if(image.depth!==depth)image.setDepth(depth);
      if(image.scaleX!==sx||image.scaleY!==sy)image.setScale(sx,sy);
      if(!image.visible)image.setVisible(true);
    }
    return view;
  }
  private paintBuckler(previous:Phaser.GameObjects.Image|undefined,equipped:boolean,facing:Facing,x:number,y:number,raised=false){
    if(!equipped){if(previous?.visible)previous.setVisible(false);return previous;}
    const key='wicket-buckler';
    if(!this.textures.exists(key)){
      if(!this.activityLoading.has(key)){
        this.activityLoading.add(key);
        this.load.svg(key,BUCKLER_ART);
        if(!this.load.isLoading())this.load.start();
      }
      return previous;
    }
    const side=facing==='east'||facing==='west',back=facing==='north';
    const image=previous??this.add.image(x,y,key);
    const bx=x+(facing==='west'?12:back?9:-12),by=y-(raised?31:23),depth=y+(back?-.08:.78);
    const width=side&&!raised?15:25,height=raised?28:25;
    if(image.x!==bx||image.y!==by)image.setPosition(bx,by);
    if(image.depth!==depth)image.setDepth(depth);
    if(image.displayWidth!==width||image.displayHeight!==height)image.setDisplaySize(width,height);
    if(!image.visible)image.setVisible(true);
    return image;
  }
  private paintForgedWeapon(previous:Phaser.GameObjects.Image|undefined,worn:boolean,facing:Facing,x:number,y:number,swing:number,weapon:'maul'|'pike'|'repeater'|'stormglass'){
    if(!worn){if(previous?.visible)previous.setVisible(false);return previous;}
    const key=weapon==='maul'?'gatekeepers-maul':weapon==='pike'?'ditch-keeper-pike':weapon==='repeater'?'hedgerow-repeater':'stormglass-caster';
    if(!this.textures.exists(key)){
      if(!this.activityLoading.has(key)){
        this.activityLoading.add(key);
        this.load.svg(key,FIELD_WEAPONS[weapon].art);
        if(!this.load.isLoading())this.load.start();
      }
      return previous;
    }
    const hand=facing==='west'?-1:1;
    const pike=weapon==='pike';
    const image=previous??this.add.image(x,y,key).setOrigin(.29,.72).setScale(pike ? .84 : weapon==='repeater' ? .47 : .64);
    const mx=x+hand*(5+(pike?swing*12:0)),my=y-20,depth=y+(facing==='north'?-.09:.79);
    const rotation=hand*(pike?swing*.45:swing);
    if(image.x!==mx||image.y!==my)image.setPosition(mx,my);
    if(image.depth!==depth)image.setDepth(depth);
    if(image.flipX!==(hand<0))image.setFlipX(hand<0);
    if(image.rotation!==rotation)image.setRotation(rotation);
    if(!image.visible)image.setVisible(true);
    return image;
  }
  private paintPracticeRange(weapon:FieldWeapon|null,marks=0){
    const limit=weapon?fieldReachLimit(weapon,marks):0;
    const band=this.practiceBand;
    if(!band||(this.practiceBandWeapon===weapon&&this.practiceBandReach===limit))return;
    this.practiceBandReach=limit;
    this.practiceBandWeapon=weapon;
    band.clear().setVisible(!!weapon);
    if(!weapon)return;
    const bellX=(PRACTICE_BELL.x+.5)*TILE,bellY=(PRACTICE_BELL.y+.5)*TILE;
    const reaches:Array<readonly [number,number]>=[[limit,limit>FIELD_WEAPONS[weapon].reach?0xa0f8fa:0xb5d6ca]];
    if(weapon==='pike')reaches.unshift([PIKE_PROFILE.minimumReach,0xf4cb8e]);
    for(const [reach,ink] of reaches){
      for(const offset of [-.43,-.14,.15]){
        const start=Math.PI/2+offset,end=start+.20;
        band.lineStyle(6,0x405449,.9).beginPath().arc(bellX,bellY,reach*TILE,start,end).strokePath();
        band.lineStyle(2,ink,1).beginPath().arc(bellX,bellY,reach*TILE,start,end).strokePath();
      }
    }
  }
  private readonly splashGuide=new SplashGuide();
  paintPumpworks(){
    if(!this.hopper||!this.hopperWarning||!this.hopperName||!this.combatInk)return;
    const state=this.pumpworksState?.(),encounter=this.pumpworksEncounter?.(),motion=encounter?.hopper;
    this.pumpDrive?.paint(!!state?.cleared,!!state?.reported,this.reducedMotion.matches,performance.now());
    const weapon=state&&!state.fight&&!state.recovering?equippedFieldWeapon(state):null;
    const marks=weapon?state?.weaponPractice?.[weapon]:0;
    if(this.practiceRack&&this.practiceArm&&this.practiceSign){
      const dx=this.session.position.x-PRACTICE_BELL.x,dy=this.session.position.y-PRACTICE_BELL.y;
      // A trainee can stand behind the arch or under the hanging sign.
      // Keep the brass visible without drawing oak over their face.
      const behind=dy<.35&&dy>-2.25;
      this.practiceRack.setAlpha(behind&&Math.abs(dx)<1.08?.21:1);
      const under=dx>.13&&dx<4.7&&dy>-2.34&&dy<.59;
      this.practiceArm.setAlpha(under?.29:1);
      this.practiceSign.setAlpha(under&&dx>1.13?.24:1);
    }
    if(this.bridgeStuds){
      const hit=encounter?.impact;
      if(hit?.kind==='bell'&&!state?.cleared)this.guideUntil=hit.until+6500;
      if(state?.fight||this.session.position.x>=12.4)this.guideUntil=0;
      const life=this.guideUntil-performance.now();
      const step=life<=0?-2:this.reducedMotion.matches?-1:Math.floor((7000-life)/135)%16;
      if(step!==this.litStud){
        const g=this.bridgeStuds.clear();this.litStud=step;
        if(step!==-2){
          for(let i=0;i<14;i++){
            const x=(6.55+Math.max(0,i-6)*.73)*TILE,y=(8.42+Math.min(i,6)*.66)*TILE;
            const lit=step===i||step===i+1;
            if(lit)g.fillStyle(0xffd375,.38).fillCircle(x,y,10);
            g.fillStyle(0x684225).fillCircle(x,y,5);
            g.fillStyle(lit?0xfffbc7:0xedb245).fillCircle(x,y,3.5);
            g.fillStyle(0xfff3c4).fillCircle(x-1,y-1,1.3);
          }
        }
      }
    }
    this.paintPracticeRange(weapon&&practiceReachHint(this.session.position,weapon,marks)?weapon:null,marks);
    // The shelf is behind the last safe sidestep on the bridge.
    // Its label can obscure a moving resident, but is needed after recovery.
    const shelf=this.lostPropertySign;
    if(shelf){
      const view=this.cameras.main.worldView;
      shelf.setVisible(!state?.fight&&shelf.x-shelf.width/2>=view.left&&shelf.x+shelf.width/2<=view.right&&
        shelf.y-shelf.height>=view.top&&shelf.y<=view.bottom);
    }
    const feet=motion?.feet??HOPPER_FEET;
    const x=(feet.x+.5)*TILE,y=(feet.y+.5)*TILE;
    const visible=!state?.cleared;
    const reduced=this.reducedMotion.matches;
    const {lift,settle,shade}=hopperFlight(motion,reduced);
    this.hopperShadow?.setPosition(x,y-3).setScale(shade).setAlpha(shade).setVisible(visible);
    this.hopper.setPosition(x,y-lift).setDepth(y).setVisible(visible);
    const open=!!motion&&hopperOpen(motion);
    const closed=motion?.phase==='windup'||motion?.phase==='charge';
    // Keep phase information legible when motion and audio are both off.
    const pose=closed?1:open?2:hopperStride(motion,reduced);
    if(String(this.hopper.frame.name)!==String(pose))this.hopper.setFrame(pose);
    const recoil=closed?0:impactPose(encounter?.impact,performance.now(),reduced);
    // Hinge at the foot anchor. The hitbox, feet and warning geometry stay fixed.
    const tell=hopperTell(visible?motion:undefined,reduced,!!this.session.sharedPumpworks);
    this.hopper.setScale(1+recoil*.14+settle*.1,tell?.height??1-recoil*.2-settle*.14);
    this.hopper.setRotation(tell?.angle??recoil*.15*(feet.x<this.session.position.x?-1:1));
    const gills=this.hopperGills;
    const burst=motion?.vented&&motion.phase==='recover'&&motion.elapsed<.54?motion.vented:0;
    if(gills&&visible&&motion?.reedSplit&&motion.phase==='recover'&&motion.elapsed<.54){
      this.finSide=0;
      gills.clear().setVisible(true).setPosition(x,y).setDepth(y+.1).setScale(1).setRotation(0);
      paintReed(gills,motion.reedSplit,motion.elapsed,reduced);
      if(!reduced)this.hopper.setRotation(.22*motion.reedSplit*Math.sin(Math.PI*motion.elapsed/.54));
    }else if(gills&&burst&&motion){
      this.finSide=0;
      if(!reduced)this.hopper.setRotation(-burst*.24*Math.sin(Math.PI*motion.elapsed/.54));
      gills.setPosition(x,y).setDepth(y+.1).setScale(1).setRotation(0);
      ventJet(gills,burst,motion.elapsed,reduced);
    }else if(gills&&(tell||gills.visible)){
      const kit=tell&&state?.fight&&equippedFieldWeapon(state);
      const side=kit&&motion&&state.overtime?exposedCheek(motion,this.session.position,kit,state.weaponPractice?.[kit],state.forge?.waterDriven):
       kit&&motion&&hopperFlank(motion,this.session.position,kit,state.weaponPractice?.[kit])?
        (this.session.position.x<feet.x?-1:1):0;
      const reed=kit==='bow'&&state&&!state.overtime&&!this.session.sharedPumpworks&&motion&&
        (encounter?.draw?.reed||!encounter?.draw&&canDrawOnReed(motion,this.session.position,state.weaponPractice?.bow,drawFit(this.cuff).seconds));
      this.finSide=reed?(this.session.position.x<feet.x?1:-1):side;
      drawHopperTell(gills,tell,side);
      if(reed)paintReed(gills,this.finSide,-1,reduced);
      if(tell)gills.setPosition(x,this.hopper.y).setDepth(y+.1).setScale(1,tell.height).setRotation(tell.angle);
    }
    const health=encounter?.enemyHealth;
    const engaged=visible&&health!=null&&motion?.phase!=='idle';
    this.hopperName.setPosition(x,y+15).setDepth(y+1).setVisible(visible&&!engaged);
    const ink=this.combatInk;
    ink.clear();
    if(engaged){
      const player=this.session.position;
      const {x:meterX,y:meterY}=hopperBar(x,this.hopper.y,(player.x+.5)*TILE,(player.y+.5)*TILE,this.cameras.main.worldView.top);
      ink.fillStyle(0x344239,1).fillRoundedRect(meterX-26,meterY,52,9,3);
      ink.fillStyle(0xffedc2,1).fillRect(meterX-23,meterY+2,46*health/HOPPER_HEALTH,5);
    }
    const bracket=open&&motion&&visible?hopperOpening(motion,!!this.session.sharedPumpworks,!!state?.overtime):undefined;
    if(bracket){
      // Keep at least two stationary corners, even during a point-blank guard.
      const px=(this.session.position.x+.5)*TILE,py=(this.session.position.y+.5)*TILE;
      for(const horizontal of [-1,1])for(const vertical of [-1,1]){
        const edge=x+horizontal*43,top=y-32+vertical*24;
        if(!clearOpeningCorner(edge,top,horizontal,vertical,px,py))continue;
        ink.lineStyle(6,0x353a31,1).lineBetween(edge,top,edge-horizontal*11,top);
        ink.lineBetween(edge,top,edge,top-vertical*10);
        ink.lineStyle(1,0x99a899,1).lineBetween(edge,top,edge-horizontal*11,top);
        ink.lineBetween(edge,top,edge,top-vertical*10);
        ink.lineStyle(3,0xffde79,1).lineBetween(edge,top,edge-horizontal*bracket.horizontal,top);
        ink.lineBetween(edge,top,edge,top-vertical*bracket.vertical);
      }
    }
    const impact=encounter?.impact;
    this.hopperFall?.paint(this,state?.cleared,impact,reduced,performance.now());
    const numbers=this.fieldNumbers;
    if(numbers){
      const now=performance.now();
      if(impact&&impact.until>now&&impact.until>numbers.last){
        numbers.last=impact.until;
        const text=contactText(impact);
        if(text){
          const self=['damage','blocked','heal'].includes(impact.kind);
          const feet=this.session.position;
          const player={x:(feet.x+.5)*TILE,y:(feet.y+.5)*TILE};
          const hit=hopperContact(impact,motion?.feet??HOPPER_FEET);
          const labels=hopperLabels(player,{x:(hit.x+.5)*TILE,y:(hit.y+.5)*TILE},TILE);
          const color=impact.kind==='heal'?'#9bffd5':impact.kind==='damage'?'#ff9580':
            impact.kind==='blocked'?'#aee4ff':impact.kind==='shell'||impact.kind==='miss'?'#eef6ff':'#ffe294';
          const anchor=impact.kind==='miss'?{x:(impact.point.x+.5)*TILE,y:(impact.point.y+.5)*TILE-48}:self?labels.player:labels.enemy;
          (self?numbers.player:numbers.enemy).show(now,anchor,text,color);
        }
      }
      numbers.player.paint(now,reduced);numbers.enemy.paint(now,reduced);
    }
    if(impact){
      const remaining=Math.max(0,impact.until-performance.now());
      const ix=(impact.point.x+.5)*TILE,iy=(impact.point.y+.5)*TILE-(impact.kind==='bell'?33:16);
      const extent=reduced?15:15+10*(1-remaining/FIELD_IMPACT_MS);
      const color=impact.kind==='blocked'||impact.kind==='shell'?0xb3d1d2:impact.kind==='damage'?0xd28466:0xffd07c;
      const alpha=reduced?1:Math.min(1,remaining/110);
      if(impact.kind==='heal'){
        const rise=reduced?0:12*(1-remaining/FIELD_IMPACT_MS),up=iy-22-rise;
        ink.lineStyle(7,0x30483c,alpha).lineBetween(ix-9,up,ix+9,up).lineBetween(ix,up-9,ix,up+9);
        ink.lineStyle(3,0xf1f0ba,alpha).lineBetween(ix-9,up,ix+9,up).lineBetween(ix,up-9,ix,up+9);
      }else if(impact.kind==='miss'){
        // Short broken air trails stop at maximum reach, never on the foe.
        const drift=reduced?0:extent-15;
        for(const width of [5,2]){
          ink.lineStyle(width,width===5?0x374039:0xe6e7ce,alpha*.85);
          for(const side of [-1,1]){
            const dx=side*(4+drift);
            ink.lineBetween(ix+dx,iy-5,ix+dx+side*10,iy-9);
            ink.lineBetween(ix+dx,iy+4,ix+dx+side*6,iy+6);
          }
        }
      }else if(impact.kind==='blocked'){
        // A closed shield means the player held their guard.
        for(const width of [6,3]){
          ink.lineStyle(width,width===6?0x283938:color,alpha);
          ink.beginPath().moveTo(ix,iy-extent).lineTo(ix+extent*.8,iy-extent*.65)
            .lineTo(ix+extent*.65,iy+extent*.35).lineTo(ix,iy+extent)
            .lineTo(ix-extent*.65,iy+extent*.35).lineTo(ix-extent*.8,iy-extent*.65)
            .closePath().strokePath();
          ink.lineBetween(ix,iy-7,ix,iy+7);
        }
      }else if(impact.kind==='shell'){
        // The hopper turned the attack aside. Keep the center clear.
        for(const width of [6,3]){
          ink.lineStyle(width,width===6?0x283938:color,alpha);
          ink.beginPath().arc(ix,iy,extent,-Math.PI*.94,-Math.PI*.06).strokePath();
          for(const side of [-1,1]){
            ink.lineBetween(ix+side*extent,iy-12,ix+side*(extent+8),iy-21);
            ink.lineBetween(ix+side*(extent+3),iy-5,ix+side*(extent+12),iy-9);
          }
        }
      }else{
        if(impact.kind==='bell'){
          // A pair of traveling sound waves, distinct even with audio muted.
          for(const center of [0,Math.PI]){
            for(const width of [5,2]){
              ink.lineStyle(width,width===5?0x433c30:0xffdf91,alpha);
              for(const radius of [extent+2,extent+9])
                ink.beginPath().arc(ix,iy,radius,center-.48,center+.48).strokePath();
            }
          }
        }else if(impact.kind==='counter'){
          // Broad spokes and a bright core distinguish a counter at rest too.
          ink.fillStyle(0xfff0b4,alpha).fillCircle(ix,iy,reduced?5:Math.max(0,9-(FIELD_IMPACT_MS-remaining)/12));
        }
        const n=impact.kind==='bell'?0:impact.kind==='counter'?8:impact.kind==='damage'?4:6;
        for(let i=0;i<n;i++){
          const a=(i+.5)*Math.PI*2/n,dx=Math.cos(a),dy=Math.sin(a);
          const tip=extent+(impact.kind==='counter'&&i%2===0?15:8);
          const segment=[ix+dx*extent*.7,iy+dy*extent*.7,ix+dx*tip,iy+dy*tip] as const;
          ink.lineStyle(6,0x3b3b31,alpha).lineBetween(...segment);
          ink.lineStyle(3,color,alpha).lineBetween(...segment);
        }
      }
    }
    this.soundingRod?.setVisible(state?.rod==='equipped');
    const handedness=this.facing==='west'?-1:1;
    const sweep=encounter?.sweep;
    const sweepProgress=sweep?1-Math.max(0,sweep.until-performance.now())/ROD_SWEEP_MS:0;
    const rod=this.soundingRod;
    if(rod&&state?.rod==='equipped'){
      if(sweep||encounter?.wound){
        // Pivot the painted grip (11,59) in the actual hand, even while
        // footwork carries the player past the side they struck from.
        const from=this.session.position,to=sweep?.to??encounter!.hopper.feet;
        const dx=to.x-from.x,dy=to.y-from.y;
        const side=Math.abs(dx)<.05?handedness:Math.sign(dx);
        const t=Math.max(0,Math.min(1,sweepProgress));
        const turn=!sweep?-1.18:reduced?0:t<.28?-.58*(1-t/.28)**2:.64*(t-.28)/.72;
        const angle=Math.atan2(dy,dx)+side*turn;
        const reach=sweep?Math.min(13,Math.hypot(dx,dy)*TILE*.23):5;
        const handX=(from.x+.5)*TILE+side*5+Math.cos(angle)*reach;
        const handY=(from.y+.5)*TILE-16+Math.sin(angle)*reach*.52;
        // The brass cap sits 29px right and 50px above the grip in the source.
        rod.setFlipX(false).setOrigin(11/56,59/68).setPosition(handX,handY)
          .setRotation(angle+Math.atan2(50,29)).setDepth((from.y+.5)*TILE+(dy<-.2?-.25:2));
      }else if(rod.originY!==1){
        rod.setOrigin(.5,1).setRotation(0);
      }
    }
    this.fieldBow?.setVisible(state?.bow==='equipped');
    this.fieldStaff?.setVisible(state?.staff==='equipped');
    this.fieldBlade?.setVisible(state?.blade==='equipped').setRotation(!reduced&&sweep?handedness*(sweepProgress*1.4-.5):0);
    if(sweep&&state?.pike==='equipped'){
      const fromX=(sweep.from.x+.5)*TILE,fromY=(sweep.from.y+.5)*TILE-18;
      const tipX=(sweep.to.x+.5)*TILE,tipY=(sweep.to.y+.5)*TILE-18;
      const alpha=reduced?1:Math.max(.2,1-sweepProgress);
      ink.lineStyle(6,0x314642,alpha).lineBetween(fromX,fromY,tipX,tipY);
      ink.lineStyle(2,0xc9ebe5,alpha).lineBetween(fromX,fromY,tipX,tipY);
    }
    const draw=encounter?.draw;
    if(draw){
      const px=(draw.from.x+.5)*TILE,py=(draw.from.y+.5)*TILE-45;
      ink.fillStyle(0x31473c,1).fillRoundedRect(px-15,py-3,30,7,2);
      ink.fillStyle(0xffe6a6,1).fillRect(px-13,py-1,26*(1-draw.remaining/(draw.seconds??BOW_DRAW_SECONDS)),3);
    }
    const bowShot=encounter?.shot;
    if(bowShot){
      const fraction=Math.min(1,1-Math.max(0,bowShot.until-performance.now())/BOW_TRACE_MS);
      const x0=(bowShot.from.x+.5)*TILE,y0=(bowShot.from.y+.5)*TILE-21;
      const snapped=motion?.reedSplit??0;
      const x1=(bowShot.to.x+.5)*TILE+snapped*31,y1=(bowShot.to.y+.5)*TILE-(snapped?42:21);
      const tip=reduced?1:Math.min(1,fraction*1.6+.15),tail=reduced?0:Math.max(0,tip-.38);
      const sx=x0+(x1-x0)*tail,sy=y0+(y1-y0)*tail,ex=x0+(x1-x0)*tip,ey=y0+(y1-y0)*tip;
      const alpha=Math.max(.2,1-fraction);
      ink.lineStyle(5,0x34423b,alpha).lineBetween(sx,sy,ex,ey);
      ink.lineStyle(2,0xffe4a1,alpha).lineBetween(sx,sy,ex,ey);
      ink.fillStyle(0xffe4a1,alpha).fillCircle(ex,ey,3);
    }
    this.fieldBow?.setRotation(!reduced&&draw?-handedness*.34*(1-draw.remaining/(draw.seconds??BOW_DRAW_SECONDS)):0);
    const pulse=encounter?.pulse;
    if(pulse){
      const fraction=1-Math.min(1,Math.max(0,pulse.until-performance.now())/STAFF_PULSE_MS);
      const px=(pulse.from.x+.5)*TILE,py=(pulse.from.y+.5)*TILE-23;
      const dx=(pulse.to.x-pulse.from.x)*TILE,dy=(pulse.to.y-pulse.from.y)*TILE;
      for(const offset of [0,.28]){
        const reach=reduced?1-offset:Math.max(.18,Math.min(1,.2+fraction*1.6-offset));
        const radius=8+offset*16+fraction*4,alpha=Math.max(.25,1-fraction);
        ink.lineStyle(5,0x3d645a,alpha).strokeCircle(px+dx*reach,py+dy*reach,radius);
        ink.lineStyle(2,0xd9efdb,alpha).strokeCircle(px+dx*reach,py+dy*reach,radius);
      }
    }
    this.fieldStaff?.setRotation(!reduced&&pulse?.until&&pulse.until>performance.now()?-handedness*.37:0);
    const danger=visible&&!motion?.contact&&motion?.aim&&motion.origin&&(motion.phase==='windup'||motion.phase==='charge');
    const warning=this.hopperWarning;
    warning.clear();
    const walker=this.session.position;
    this.pumpDrive?.wetStep(warning,(walker.x+.5)*TILE,(walker.y+.5)*TILE,performance.now(),reduced);
    if(visible&&motion)drawLanding(warning,x,y,motion,reduced);
    const escape=this.splashGuide.exit(visible?motion:undefined,this.session.position);
    if(open&&motion&&state?.fight){
      const kit=equippedFieldWeapon(state);
      const guide=motion.pattern==='splash'?splashReturn:lungeReturn;
      const spot=kit&&guide(motion,this.session.position,kit,state.weaponPractice?.[kit]);
      if(spot)chalkSteps(ink,[spot]);
    }
    if(danger&&motion?.aim&&motion.origin){
      const ax=(motion.aim.x+.5)*TILE,ay=(motion.aim.y+.5)*TILE;
      const ox=(motion.feet.x+.5)*TILE,oy=(motion.feet.y+.5)*TILE;
      const radius=(motion.pattern==='splash'?HOPPER_MOVEMENT.splashRadius:HOPPER_MOVEMENT.impactRadius)*TILE;
      if(motion.pattern==='splash'){
        warning.fillStyle(0xeaa651,motion.phase==='charge'?.48:.26).fillCircle(ax,ay,radius);
        warning.lineStyle(3,0x563e32,1).strokeCircle(ax,ay,radius).strokeCircle(ax,ay,radius-9);
        warning.lineStyle(2,0xffedbd,1).strokeCircle(ax,ay,radius-4);
        if(escape)splashSign(ink,motion.aim,escape);
      }else{
        chargeLane(warning,ox,oy,ax,ay,radius);
        const kit=state?.fight&&equippedFieldWeapon(state);
        if(kit)chalkSteps(warning,hopperSteps(motion,kit));
        warning.lineStyle(2,0x392e2a,1).lineBetween(ox,oy,ax,ay);
        warning.fillStyle(0xf1a54f,.64).fillCircle(ax,ay,radius);
        warning.lineStyle(3,0x502f28,1).strokeCircle(ax,ay,radius);
        warning.lineBetween(ax-10,ay,ax+10,ay).lineBetween(ax,ay-10,ax,ay+10);
      }
    }
    if(sweep&&rod&&state?.rod==='equipped'){
      // Follow the cap instead of drawing a disconnected arc at the feet.
      const tip=rod.rotation-Math.atan2(50,29);
      const sign=sweep.to.x<sweep.from.x?-1:1;
      const trail=reduced?.38:.68*(1-sweepProgress*.68);
      const opacity=reduced?.83:Math.max(0,1-sweepProgress**3);
      const start=sign>0?tip-trail:tip,end=sign>0?tip:tip+trail;
      ink.lineStyle(5,0x684932,.58*opacity).beginPath().arc(rod.x,rod.y,32,start,end).strokePath();
      ink.lineStyle(3,0xffedb6,opacity).beginPath().arc(rod.x,rod.y,32,start,end).strokePath();
      ink.fillStyle(0xfff3ba,opacity).fillCircle(rod.x+32*Math.cos(tip),rod.y+32*Math.sin(tip),3);
    }else if(sweep){
      const angle=Math.atan2(sweep.to.y-sweep.from.y,sweep.to.x-sweep.from.x);
      const px=(sweep.from.x+.5)*TILE,py=(sweep.from.y+.5)*TILE-15;
      const radius=reduced?32:26+sweepProgress*12;
      const alpha=reduced?1:Math.max(.15,1-sweepProgress);
      ink.lineStyle(6,0x34423b,alpha).beginPath();
      ink.arc(px,py,radius,angle-.52,angle+.52).strokePath();
      ink.lineStyle(3,0xffecb8,alpha).beginPath();
      ink.arc(px,py,radius,angle-.52,angle+.52).strokePath();
    }
    if((motion?.guard??0)>0&&this.actor){
      warning.lineStyle(3,0x395d67,1).strokeEllipse(this.actor.x,this.actor.y-2,46,25);
    }
  }
  private coast?:Bellwether;
  onShoreNote?:(i:number)=>void;
  ringShore(){this.coast?.ring();}
  shoreVisitor(until:number){this.coast?.visit(until);}
  private shoreMarks:readonly Mark[]=[];
  private saltGlass?:GlassProgress;
  private sunrise?:Phaser.GameObjects.Container;
  setTideMarks(saved:readonly Mark[],glass:GlassProgress){
    this.saltGlass=glass;
    this.sunrise?.setVisible(glass.made);
    this.shoreMarks=saved;
    this.coast?.paint(saved,glass);
  }
  mossbankSurvey?:()=>MossbankSurvey|null;
  private mossbankMarks?:{windrow:Phaser.GameObjects.Text;flume:Phaser.GameObjects.Text};
  private mossbankWren?:Phaser.GameObjects.Image;
  private mossbankValleySign?:Phaser.GameObjects.Container;
  private mossbankRipples:{image:Phaser.GameObjects.Image;y:number;offset:number;period:number;travel:number;strength:number}[]=[];
  paintMossbankSurvey(){
    const survey=this.mossbankSurvey?.(),marks=this.mossbankMarks;
    if(this.mossbankValleySign?.active)this.mossbankValleySign.setVisible(survey?.finished===true);
    if(marks?.windrow.active&&marks.flume.active){
      marks.windrow.setText(survey?.windrow?'✓ Alder windrow':'Alder windrow');
      marks.flume.setText(survey?.flume?'✓ Flume landing':'Flume landing');
    }
  }
  // Rasterize SVG bodies once at higher resolution, even when the player
  // switches views later. The widest sheet is 28 × 64 logical pixels.
  private travelerDensity=1;
  private loadTraveler(key:string,file:string){
    this.load.svg(key,'/art/travelers/'+file+'.svg',{scale:this.travelerDensity});
  }
  private parseRig(key:string,density:number){
    const texture=this.textures.get(key);
    if(!texture.has('0'))this.textures.addSpriteSheet('',texture,{frameWidth:64*density,frameHeight:80*density});
  }
  preload() {
    this.crossingTimer?.preload();
    const renderer=this.game.renderer;
    this.travelerDensity='getMaxTextureSize' in renderer&&renderer.getMaxTextureSize()<3584?1:2;
    const room=this.loadingRoom=this.session.room;
    const isHome=room.startsWith('home');
    const loadRoomArt=(key:string,url:string)=>this.queueRoomArt(key,url);
    if(companionRoom(room)&&this.coastalFriend)loadFriends(loadRoomArt);
    if(room==='quay'){
      for(const id of ['strand','flood','shed','bollard','iona','answer','secretary','beach-glass'])loadRoomArt('quay-'+id,'/art/quay/'+id+'.svg');
    }
    if(room==='mossbank'&&!this.session.hasLodging)loadRoomArt('quay-waypost','/art/quay/waypost.svg');
    const regionalArt=this.loadingRoom==='mossbank'?['ground','sawmill','alder','fir','wren','ripple',this.session.hasLodging?'road-west':'road-inkwood']
            :this.loadingRoom==='hidden-valley'?['fir','ripple']
      :this.loadingRoom==='square'&&this.session.hasLodging?['road-sign']:[];
    for(const id of regionalArt){
      if(!this.textures.exists('mossbank-'+id))this.load.svg('mossbank-'+id,id==='ground'?regionalGroundArt('mossbank'):'/art/mossbank/'+id+'.svg');
    }
    if(this.loadingRoom==='hidden-valley'){
      const grafts=['sapling',...GRAFT_IDS].map(id=>'graft-'+id);
      for(const id of ['ground','cider-press','grafting-house','terrace-roofs','grafting-basket',...grafts]){
        if(!this.textures.exists('valley-'+id))this.load.svg('valley-'+id,id==='ground'?regionalGroundArt('hidden-valley'):'/art/hidden-valley/'+id+'.svg');
      }
    }
    const fieldGearArt=['sounding-rod','field-bow','breeze-staff','clearing-blade'];
    const fieldArt=this.loadingRoom&&isLowerRoom(this.loadingRoom)?fieldGearArt:this.loadingRoom==='pumpworks'?['floor','silt-hopper-poses','practice-bell','dry-forge',...fieldGearArt]:this.loadingRoom==='square'&&(this.session.hasLodging||this.session.sharedPumpworks)?['hatch']:[];
    if(this.loadingRoom==='pumpworks'||isLowerRoom(this.loadingRoom))
      fieldArt.push('inspection-lantern','inspection-lantern-glow');
    const practiceGear=this.pumpworksState?.();
    const armor=practiceGear?equippedArmor(practiceGear):null;
    if(armor)fieldArt.push(armorArtName(armor,fieldArmorFinish(practiceGear,armor),true));
    for(const id of fieldArt){
      if(!this.textures.exists('pumpworks-'+id))this.load.svg('pumpworks-'+id,'/art/pumpworks/'+id+'.svg');
    }
    this.loadingInteriorKey=isHome?this.interiorKey():'';
    if(isHome){
      loadRoomArt('home-paper-duck',PAPER_DUCK_ART);
      this.load.on('loaderror',this.recordHomeAssetFailure);
      this.events.once('shutdown',()=>{
        this.load.off('loaderror',this.recordHomeAssetFailure);
        this.failedHomeArt.clear();
        this.retriedHomeArt.clear();
      });
      const fallback=homeInterior(room==='home-expanded'?2:1);
      for(const key of new Set([this.loadingInteriorKey,fallback]))loadRoomArt(key,homeInteriorPath(key));
      const placements=this.decorations?.();
      if(placements)for(const slot of homeSlots(this.homeLevel)){
        const prop=placements[slot.id];
        const art=prop&&this.homeFurnitureArt(prop);
        if(art)this.queueHomeFurniture(art.key,art.path);
      }
      const pennant=TRAIL_ART.pennant.world;
      loadRoomArt(pennant,'/art/trail/'+pennant+'.svg');
      for(const plant of ['committee-fern','very-patient-sundew'] as const){
        if(!this.textures.exists(plant))this.load.svg(plant,glasshousePlantArt(plant));
        const finish=plant+'-inkmint';
        if(!this.textures.exists(finish))this.load.svg(finish,glasshousePlantArt(plant,true));
      }
    }
    if(room==='square'){
      for(const id of ['desk','wind','soft-bank','detour','post-broken','post-aligned','post-pinned','post-repaired'])loadRoomArt('outing-'+id,'/art/outing/'+id+'.svg');
      for(const key of DEPOT_ASSETS)loadRoomArt(key,'/art/grove/'+key+'.svg');
      const bridge=TRAIL_ART.bridge;
      for(const key of [bridge.collecting,bridge.building,bridge.ready,bridge.open])loadRoomArt(key,'/art/footbridge/'+key+'.svg');
    }
    if(room==='trail'){
      for(const [key,url] of approachArt(this.session.hasLodging))loadRoomArt(key,url);
    }
    if(room==='workshop'||room==='neighborhood'){
      for(const motif of ['leaf','sun','moth'])loadRoomArt('letterbox-'+motif+'-closed','/art/commission/letterbox-'+motif+'-closed.svg');
    }
    if(room==='workshop'){
      for(const [id,{world}] of Object.entries(HOME_ART.furniture)){
        if(id==='letterbox')continue;
        loadRoomArt(world,id==='teapot'?'/art/cafe/teapot-world.svg':homeItemArt(world));
      }
    }
    if(room==='workshop'){
      if(this.saltGlass?.made)loadRoomArt('quay-salt-glass','/art/quay/salt-glass.svg');
      for(const icon of Object.values(HOME_ART.materials))loadRoomArt(icon,homeItemArt(icon));
    }
    if(this.loadingRoom==='workshop'){
      if(this.workshopPrintEnabled)for(const [id,print] of Object.entries(WORKSHOP_PRINTS)){
        const key='workshop-print-'+id;
        if(!this.textures.exists(key))this.load.svg(key,print.art);
      }
    }
    // Peer sprites use the four ordinary rigs. Activity/equipment sheets belong
    // only to self; avoid rasterizing nine unused sheets on every fresh visit.
    const rig=residentArt(this.residentId);
    if(this.session.hasLodging&&this.session.room==='square')this.load.svg('lodging-boarding-front','/art/lodging/boarding-front.svg');
    if(room==='lodging')for(const [key,url] of boardingArt)loadRoomArt(key,url);
    if(this.closeToOrchard()){
      this.activityLoading.add('orchard-picking-'+rig);
      this.loadTraveler('orchard-picking-'+rig,rig+'-picking');
    }
    for(const key of carpentryWorldAssets(room)){
      const directory=carpentryArt(key).kind==='pine'?'square':carpentryDirectory(key);
      loadRoomArt(key,`/art/${directory}/${key}.svg`);
    }
    for(const prefix of ['saw-equipped-','carpentry-actions-']){
      const key=prefix+rig;
      if(this.textures.exists(key)||!this.carpentryArtNeeded(prefix))continue;
      this.activityLoading.add(key);
      this.loadTraveler(key,key);
    }
    if(this.session.room==='garden')for(const key of ALLOTMENT_LAYERS)loadRoomArt(key,`/art/allotment/${key}.svg`);
    for(const key of gardenWorldAssets(this.session.room,rig)){
      if(key.startsWith('garden-actions-')){
        this.activityLoading.add(key);
        this.loadTraveler(key,key);
      }else{
        const directory=key==='garden-stake-forked'?'square':'garden';
        loadRoomArt(key,`/art/${directory}/${key}.svg`);
      }
    }
    if(this.loadingRoom==='glasshouse'&&!this.textures.exists('glasshouse-interior'))this.load.svg('glasshouse-interior','/art/glasshouse/interior.svg');
    if(room==='neighborhood'){
      loadRoomArt('yard-alder-bird-box',BIRD_BOX.art);
      loadRoomArt(YARD_BIRD_TEXTURE,YARD_BIRD_ART);
      const homeStreet=[HOME_ART.starterExterior,HOME_ART.expandedExterior,...Object.values(YARD_ART).filter(art=>art!==YARD_ART.letterbox).map(art=>art.art)];
      for(const key of homeStreet)loadRoomArt(key,'/art/homes/'+key+'.svg');
      for(const asset of HOUSING_ASSETS)loadRoomArt(asset.id,'/art/housing/'+asset.file);
      for(const asset of RESIDENTIAL_ASSETS)loadRoomArt(asset.id,(asset.id.startsWith('housing-')?'/art/housing/':'/art/residential/')+asset.file);
    }
    if(room==='square'||room==='neighborhood'){
      for(const asset of NEIGHBORHOOD_ASSETS){
        const registry=asset.id==='housing-registry';
        if(asset.id!=='neighborhood-ground'&&registry===(room==='square'))loadRoomArt(asset.id,'/art/neighborhood/'+asset.file);
      }
    }
    if(room==='neighborhood')loadRoomArt('connected-streets','/art/neighborhood/connected-streets.svg');
    if(room==='workshop'){
      if(this.workshopRug)for(const rug of RUGS)if(rug.id!=='hearth')loadRoomArt('rug-'+rug.id,rug.art);
      for(const [key,url] of joineryArt)loadRoomArt(key,url);
    }
    const varietyArt=RESIDENT_IDS.map(id=>'resident-'+id);
    if(room==='square')for(const [key,url] of squareApproach)loadRoomArt(key,url);
    if(room==='square'||room==='neighborhood'||room==='trail'||room==='mossbank'||room==='hidden-valley'||room===BRIAR_HOLLOW){
      for(const kind of TREE_KINDS)varietyArt.push('tree-'+kind+'-trunk','tree-'+kind+'-canopy');
    }
    for(const key of varietyArt){
      if(key.startsWith('resident-')){
        if(!this.textures.exists('variety-'+key))this.loadTraveler('variety-'+key,key);
      }else{
        const directory=key.startsWith('tree-')?'grove':'variety';
        loadRoomArt('variety-'+key,`/art/${directory}/${key}.svg`);
      }
    }
  }
  create() {
    this.crossingTimer?.create();
    if(this.loadingRoom!==this.session.room||(this.loadingRoom.startsWith('home')&&this.loadingInteriorKey!==this.interiorKey())){
      this.room=this.loadingRoom;
      this.scene.restart();
      return;
    }
    this.headwearLayer=undefined;
    this.keepsakeFrames={};this.paperDuckView=undefined;
    this.windowsillView=undefined;
    this.windowsillShelf=undefined;
    this.glasshouseView=undefined;
    this.glasshouseGlint=undefined;
    this.glasshouseRevealAt=null;
    this.rugView=undefined;this.rugTrim=undefined;
    this.forestClock=undefined;
    this.lamp=undefined;this.goods=undefined;this.lampLight=undefined;this.flowers=undefined;this.pearlCase=undefined;
    this.printTrim=undefined;
    this.workshopPrintFrame=undefined;
    this.workshopPrintArt=undefined;
    this.bedPose=undefined;this.bedQuilt=undefined;this.lodgingLabels=[];
    this.orchardMotion=null;this.harvestCrowns.clear();this.orchardLabels=[];this.orchardLabelTick=0;this.orchardTable=undefined;this.orchardTableLabel=undefined;
    this.outingPost=undefined;this.outingCrossing=undefined;this.outingKey='';this.depotViews=[];this.surveyLabels=[];
    this.bridgeRibbon=undefined;this.bridgeRibbonLabel=undefined;this.bridgeRevealAt=null;
    this.woodlandSigns=[];this.flightSigns=[];
    this.pineViews=[];this.rackView=undefined;this.noticeboardView=undefined;this.carpentryMotion=null;this.lastCarpentryAction=null;this.carpentryKey='';this.carpentryNextDraw=0;this.noticeReveal=0;
    this.thresholds=[];this.squareExitPrepared=false;
    this.workOwl=undefined;this.workshopFront=undefined;
    this.gardenWren=undefined;this.borderFlowers=[];this.borderLevel=0;
    this.harvestLamps=[];this.gardenViews=[];this.gardenLabels=[];this.gardenKey='';this.gardenNextDraw=0;this.gardenMotion=null;this.lastGardenAction=null;this.gardenWelcomeView=undefined;this.welcomeBed=undefined;this.surveyTags.clear();this.harvestArch=undefined;this.plotMarker=undefined;
    this.benchTray=undefined;this.benchPiece=undefined;this.benchCard=undefined;this.benchPhase='idle';this.benchRecipe=null;
    this.sewingTableTag=undefined;this.sewingPhase='idle';
    this.movementReset=true;
    this.room = this.session.room;this.loadedHomePlotId=this.homePlotId;this.loadedDistrictId=this.districtId;this.streetViews=[];this.streetDirty=true;this.residentialLife=undefined;this.houseView=undefined;this.pennantView=undefined;
    this.canopyTransformWrites=0;
    this.riverCrewArt=undefined;
    this.canopies=[];this.townfolk=[];this.steam=undefined;this.orchardKeeper=undefined;this.graftTree=undefined;this.graftStake=undefined;this.valleyCanopy=undefined;this.ciderTray=undefined;this.marketBunting=undefined;this.cafeFront=undefined;this.ambientMs=0;
    for(const id of RESIDENT_IDS)this.parseRig('variety-resident-'+id,this.travelerDensity);
    for(const id of RESIDENT_IDS)for(const prefix of this.activityPrefixes)this.parseActivityTexture(prefix+id);
    const activityLoaded=(key:string)=>{this.activityLoading.delete(key);this.parseActivityTexture(key);};
    if(this.room.startsWith('home')){
      window.addEventListener('online',this.retryHomeArt);
      document.addEventListener('visibilitychange',this.retryHomeArt);
      this.events.once('shutdown',()=>{
        window.removeEventListener('online',this.retryHomeArt);
        document.removeEventListener('visibilitychange',this.retryHomeArt);
      });
    }
    const homeArtLoaded=(key:string)=>{
      if(this.needsRoomReload())return;
      if(this.requestedHomeFurniture.has(key)){
        this.refreshDecorations();
        this.onHomeArtReady?.();
      }else if(this.requestedHomeArt.has(key)&&(key==='home-'+this.homeKeepsake||key==='home-'+this.workroomKeepsake)){
        this.paintHomeKeepsake();
        this.onHomeArtReady?.();
      }
    };
    this.load.on('filecomplete',activityLoaded);
    this.load.on('filecomplete',homeArtLoaded);
    this.events.once('shutdown',()=>{
      for(const preview of this.warming.values()){
        preview.onload=preview.onerror=null;
        preview.removeAttribute('src');
      }
      this.warming.clear();
      this.cancelInkwoodPreview?.();this.cancelInkwoodPreview=undefined;
      this.trailReady=false;
      this.trailQueue=undefined;
      this.load.off('filecomplete',activityLoaded);
      this.load.off('filecomplete',homeArtLoaded);
      this.activityLoading.clear();
      this.requestedHomeArt.clear();
      this.requestedHomeFurniture.clear();
    });
    this.coast=undefined;this.sunrise=undefined;
    this.mossbankMarks=undefined;
    this.mossbankWren=undefined;this.mossbankValleySign=undefined;this.mossbankRipples=[];
    this.steam=undefined;
    this.depthsArt=undefined;this.lantern=undefined;this.lanternGlow=undefined;this.requestedLanternArt.clear();
    this.hopperFall=undefined;this.hopper=undefined;this.pumpDrive=undefined;this.hopperGills=undefined;this.finSide=0;this.hopperShadow=undefined;this.hopperWarning=undefined;this.hopperName=undefined;this.lostPropertySign=undefined;this.practiceSign=undefined;this.practiceRack=undefined;this.practiceArm=undefined;this.bridgeStuds=undefined;
    this.fieldNumbers=undefined;this.combatInk=undefined;this.soundingRod=undefined;this.fieldBow=undefined;this.fieldStaff=undefined;this.fieldBlade=undefined;this.fieldVest=undefined;this.engraving=undefined;this.vestWear=undefined;this.vestWearKey='';this.forgeGlow=undefined;this.fieldKerchief=undefined;this.peerLocalKerchief=undefined;this.localWorkshopCoat=undefined;this.localRainCape=undefined;this.localBuckler=undefined;this.localMaul=undefined;this.localPike=undefined;this.localRepeater=undefined;this.localStormglass=undefined;this.localPin=undefined;this.practiceBand=undefined;this.practiceBandWeapon=null;this.practiceBandReach=0;this.bootLayer=undefined;this.shirtLayer=undefined;this.trousersLayer=undefined;this.gloveLayer=undefined;
    this.tenant=undefined;
    this.decorationKey='';
    this.decorationViews=[];
    this.timekeepers=[];
    this.furnitureOccluders=[];
    this.decorationsDirty=true;
    this.styleLayers=undefined;this.pack=undefined;this.footfalls=undefined;
    this.residentViews=new Map();this.visiblePeerWalking=false;this.greetings=undefined;this.localWaveLabel=undefined;this.neighborInk=undefined;this.ownName=undefined;this.playerRing=undefined;this.wickLight=undefined;this.riverMill=undefined;this.speechLabels.clear();
    this.bridgeView=undefined;
    this.occluders = [];this.shelters=[];this.commonsLife=undefined;this.recital=undefined;this.printGuest=undefined;this.commonsSigns=[];
    this.frame = 0; this.facing = 'south'; this.travelled = 0;
    const step=this.arrivalFrom&&arrivalStep(this.arrivalFrom,this.room,this.session.position);
    this.arrivalFrom=undefined;
    this.landingOffset=0;
    this.arrival=step&&!document.hidden&&!this.reducedMotion.matches?{step}:undefined;
    if(step)this.facing=step.dy>0?'north':'south';
    const w = worlds[this.session.room];
    const litWindows:Array<{x:number;y:number;width:number;height:number}>=[];
    const image=(key:string,x:number,y:number,depth:number)=>this.add.image(x,y,key).setOrigin(0).setDepth(depth);
    this.loadedInteriorKey=this.room.startsWith('home')?this.interiorKey():'';
    const homeGround=this.textures.exists(this.loadedInteriorKey)?this.loadedInteriorKey:homeInterior(this.session.room==='home-expanded'?2:1);
    if(this.room.startsWith('home'))finishIllustration(this,homeGround,paintRoom);
    if(this.room==='lodging')finishIllustration(this,'lodging-rented-room',paintRoom);
    this.briarArt=undefined;this.picnicArt=undefined;
    this.lensView=undefined;
    this.moths=undefined;
    this.briarGate=undefined;this.briarGarland=undefined;this.guildCloth=undefined;
    this.gulls=undefined;
    this.ford=undefined;this.scouting=false;this.teaCase=undefined;this.visitorAnimal=undefined;this.leafTrail=undefined;this.stumpMole=undefined;this.yard=undefined;this.well=undefined;this.cartBells=undefined;this.ramWalk=undefined;this.chimes=undefined;this.sounding=-1;this.hung='';this.ram=undefined;this.ramArt=undefined;this.fruitArt=undefined;this.volley=undefined;this.moleArt=undefined;this.moleRun=undefined;this.trailSeals.clear();this.parcelNest=undefined;this.nightCourier=undefined;this.caveArt=undefined;this.bankRun=undefined;this.tideBrooch=undefined;this.cuffView=undefined;this.cuffDesign='';this.sashView=undefined;this.sashDesign='';this.stamp=undefined;
    if(this.room!=='quay'&&this.room!==MOONPOOL&&!isLowerRoom(this.room)&&this.room!==BRIAR_HOLLOW)image(this.room==='neighborhood'?'connected-streets':this.room==='square'?'variety-town-terrain':this.room==='garden'?'garden-ground':this.room==='lodging'?'lodging-rented-room':this.room==='trail'?TRAIL_ART.ground:this.room==='glasshouse'?'glasshouse-interior':this.room==='pumpworks'?'pumpworks-floor':this.room==='mossbank'?'mossbank-ground':this.room==='hidden-valley'?'valley-ground':this.room.startsWith('home')?homeGround:'ground-workshop',0,0,-1000);
    const markSign=<T extends Phaser.GameObjects.Text|Phaser.GameObjects.Image>(sign:T)=>{
      this.flightSigns.push(sign);
      return sign;
    };
    const label=(x:number,y:number,value:string)=>markSign(this.add.text(x*TILE,y*TILE,value,{fontFamily:'Georgia,serif',fontSize:13,color:'#343c36',backgroundColor:'#f3e6c5',padding:{x:9,y:5}}).setOrigin(.5).setDepth(y*TILE));
    if(this.room==='square') {
      this.gulls=new QuayGulls(this);
      const currentActor=()=>this.actor;
      const waySign=(x:number,y:number,value:string,aboveCanopy=false,limit=Infinity)=>
        markSign(townWayplate(this,x*TILE,y*TILE,value,false,aboveCanopy?(worlds.square.height+1)*TILE:y*TILE,currentActor,limit));
      if(this.session.hasLodging){
        const sign=MOSSBANK_ROAD.point;
        this.add.image((sign.x+.5)*TILE,sign.y*TILE,'mossbank-road-sign').setOrigin(.5,.93).setDepth(sign.y*TILE);
        waySign(sign.x+.5,sign.y+.85,'Road to Mossbank');
      }
      if(this.session.hasLodging||this.session.sharedPumpworks){
        const {x,y}=PUMPWORKS_DOOR.point;
        this.yard=new PumpYard(this);
        waySign(x+.5,y+.85,'The Pumpworks');
        if(this.session.hasLodging){this.well=new WillowSpring(this);this.cartBells=new Ivo(this);}
      }
      this.occluders.push(...drawTownCommons(this,this.commonsSigns,this.pondWatchEnabled,currentActor,()=>!!this.volley));
      this.shelters=this.occluders.filter(o=>o.stall);
      this.commonsLife=new TownCommonsLife(this,this.session.position);this.recital=new PicnicPerformance(this);this.footfalls=new Footfalls(this);
      this.riverCrewArt=new RiverCrewArt(this);
      this.marketBunting=drawMarketBunting(this).setVisible(this.marketBuntingOpen);
      allotmentWalk(this,17.5*TILE,36.5*TILE);
      for(const [key,x,y,labelText]of [['garden-gate',17.5,36.5,'Allotment'],['garden-registry',20.5,36.5,'Displays'],['garden-field',12.5,37.5,'Field clippings'],['garden-stake-forked',11.5,26.5,'Forked stake'],['garden-stake-striped',18.5,39.5,'Marked stake'],['garden-stake-notched',35.5,39.5,'Notched stake']] as const){const meta=gardenArt(key),foot=meta.foot!;
        const fixture=this.add.image(x*TILE,y*TILE,key).setOrigin(foot.x/meta.width,foot.y/meta.height).setDepth(y*TILE);
        gardenTrim(this,fixture);
        if(key==='garden-gate'){
          this.thresholds.push(new ThresholdDoor(this,x*TILE,y*TILE,y*TILE,'garden'));
          this.harvestArch=new HarvestArch(this,x*TILE,y*TILE);
        }
        const station=STAKE_IDS.find(id=>key==='garden-stake-'+id);
        if(station)this.surveyTags.set(station,surveyTag(this,fixture));
        // Leave the gate label clear of the top of the striped post.
        waySign(key==='garden-gate'?x-.875:x,y+.55,labelText,false,station?Infinity:12);
      }
      for(const stop of worlds.square.stops.filter(s=>s.id.startsWith('pine-'))){
        const station=stop.id.slice(5),meta=carpentryArt('pine-'+station+'-available'),foot=meta.foot!;
        const px=(stop.point.x+.5)*TILE,py=(stop.point.y+.5)*TILE;
        woodlandFloor(this,px,py,true,station==='forked');
        const view=this.add.image(px,py,yardTexture(this,meta.id)).setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width,meta.height).setDepth(py);
        this.pineViews.push({station,image:view});
        this.occluders.push({image:view,x:px-meta.width/2,y:py,width:meta.width,height:meta.height-12});
        this.woodlandSigns.push({id:stop.id,label:waySign(stop.point.x+.5,stop.point.y+2.85,'Pine deadfall')});
      }
      const desk=worlds.square.stops.find(s=>s.id==='carpentry-desk')!,dx=(desk.point.x+.5)*TILE,dy=(desk.point.y+.5)*TILE;
      woodlandFloor(this,dx+51,dy,false);
      this.add.image(dx,dy,yardTexture(this,'carpentry-attendant')).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setDisplaySize(64*.9,80*.9).setDepth(dy);
      const notice=carpentryArt('noticeboard-collecting');
      this.noticeboardView=this.add.image(dx+96,dy,yardTexture(this,notice.id))
        .setOrigin(notice.foot!.x/notice.width,notice.foot!.y/notice.height)
        .setDisplaySize(notice.width,notice.height).setDepth(dy);
      this.occluders.push({image:this.noticeboardView,x:dx+96-notice.foot!.x-10,y:dy,width:notice.width+20,height:notice.foot!.y});
      waySign(desk.point.x+2,desk.point.y+1.15,'Nella · carpentry & notices');
      const welcome=gardenArt('garden-welcome-collecting');this.gardenWelcomeView=this.add.image(24.5*TILE,36.5*TILE,welcome.id).setOrigin(welcome.foot!.x/welcome.width,welcome.foot!.y/welcome.height).setDepth(36.5*TILE);planterRim(this,this.gardenWelcomeView);
      this.welcomeBed=new WelcomeBed(this,this.gardenWelcomeView);
      waySign(24.5,37.1,'Welcome bed',false,18);
      for(const stop of OUTING_STOPS){
        const desk=stop.id==='outing-desk';
        const px=(stop.point.x+.5)*TILE,py=(stop.point.y+.5)*TILE;
        const texture=desk?woodlandDesk(this):stop.id==='outing-crossing'?woodlandMarker(this,'wind'):stop.id==='outing-detour'?woodlandMarker(this,'detour'):woodlandPost(this,0);
        if(desk)woodlandFloor(this,px,py,false);
        const image=this.add.image(px,py,texture).setOrigin(.5,.92).setScale(texture==='wayfinders-counter'?.4:.8).setDepth(py);
        if(desk)this.occluders.push({image,x:px-64,y:py,width:128,height:104});
        if(stop.id==='outing-post')this.outingPost=image;
        if(stop.id==='outing-crossing')this.outingCrossing=image;
        this.woodlandSigns.push({id:stop.id,label:waySign(stop.point.x+.5,stop.point.y+2.85,stop.name,true)});
      }
      if(this.session.hasLodging){
        const [x,y,width,height]=LODGING_FOOTPRINT;
        const left=x*TILE-4,footY=(y+height)*TILE,top=footY-188;
        const boardingHouse=image('lodging-boarding-front',left,top,footY);
        squareFront(this,boardingHouse,'lodging',188);
        this.thresholds.push(new ThresholdDoor(this,left+96,footY,footY,'lodging'));
        this.occluders.push({image:boardingHouse,x:x*TILE,y:footY,width:width*TILE,height:height*TILE});
        litWindows.push({x:left+22,y:top+105,width:42,height:29},{x:left+124,y:top+105,width:37,height:29});
      }
      for(const [key,x] of [['workshop',17],['cafe',28]] as const){
        const meta=art('building-'+key),foot=meta.foot!,left=x*TILE-8,top=22*TILE-foot.y;
        const building=image('variety-building-'+key,left,top,22*TILE);
        squareFront(this,building,key,foot.y);
        if(key==='workshop'){
          this.thresholds.push(new ThresholdDoor(this,left+104,top+240,22*TILE,'workshop'));
          this.workshopFront=building;
          this.workOwl=new WorkshopOwl(this,left+162,top+214,22*TILE+.2);
        }
        for(const box of meta.lightingWindows??[])litWindows.push({...box,x:left+box.x,y:top+box.y});
        const bounds=meta.occlusion??{x:0,y:foot.y-180,width:meta.width,height:180};
        this.occluders.push({image:building,x:left+bounds.x,y:top+bounds.y+bounds.height,width:bounds.width,height:bounds.height});
        if(key==='cafe'){
          this.cafeFront=new CafeFrontArt(this,building,left,top,22*TILE);
          this.cafeFront.show(this.cafePhase);
          this.steam=this.add.graphics().setPosition(left+162.5,top+9).setDepth(22*TILE+1);this.steamBaseY=top+9;this.steam.fillStyle(0xf8f1df).fillEllipse(0,0,13,19).fillEllipse(-5,-12,17,16).fillEllipse(2,-25,20,14);}
      }
      for(const [resource,x,name] of [['scrap',21,'Scrap'],['timber',23,'Timber'],['supplies',25,'Supplies']] as const){
        const meta=depotArt(resource),prop=this.add.image((x+.5)*TILE,29*TILE,meta.id).setDisplaySize(meta.width,meta.height).setOrigin(meta.foot.x/meta.width,meta.foot.y/meta.height).setDepth(29*TILE);
        const plate=this.add.text((x+.5)*TILE,27.8*TILE,name,{fontFamily:'Georgia',fontSize:11,fontStyle:'bold',color:'#fff4d7',backgroundColor:'#1b4138',padding:{x:3,y:3}}).setOrigin(.5).setDepth(30*TILE);
        const marker=this.add.graphics().setPosition(plate.x,plate.y-14).setDepth(plate.depth+1).setVisible(false);
        marker.fillStyle(0xffdc86,1).fillTriangle(-5,-3,5,-3,0,4);
        marker.lineStyle(1.4,0x414432,1).strokeTriangle(-5,-3,5,-3,0,4);
        this.depotViews.push({stock:new DepotStock(prop,resource),resource,image:prop,label:plate,marker});
      }
      const gateArt=gardenArt('garden-gate');const neighborhoodGate=this.add.image(42.5*TILE,32*TILE,gateArt.id).setOrigin(gateArt.foot!.x/gateArt.width,gateArt.foot!.y/gateArt.height).setDepth(32*TILE);gardenTrim(this,neighborhoodGate);waySign(42.5,33,'Homes & neighbors');
      // A low foundation wall shows the width of the existing solid frontage.
      const foundation=this.add.graphics().setDepth(35*TILE);
      for(const [left,right] of [[27.05,29.2],[31.9,34.95]]){
        const x=left*TILE,w=(right-left)*TILE,y=35*TILE;
        foundation.fillStyle(0x4d6351).fillRoundedRect(x,y-12,w,14,3);
        foundation.fillStyle(0xa4ac83).fillRoundedRect(x+2,y-11,w-4,7,2);
        for(let post=x+16;post<x+w-4;post+=18){
          foundation.lineStyle(1,0x68775a,.85).lineBetween(post,y-10,post,y-3);
        }
      }
      this.houseView=image('housing-registry',30.5*TILE-HOME_ART.exteriorFoot.x,36*TILE-HOME_ART.exteriorFoot.y,36*TILE);
      squareFront(this,this.houseView,'registry',HOME_ART.exteriorFoot.y);
      this.occluders.push({image:this.houseView,x:30.5*TILE-HOME_ART.exteriorFoot.x,y:36*TILE,width:208,height:240});
      const registry=neighborhoodArt('housing-registry');for(const box of registry.lightingWindows??[])litWindows.push({...box,x:30.5*TILE-104+box.x,y:36*TILE-240+box.y});
      inkwoodShore(this,26*TILE,10*TILE);
      this.occluders.push(...ferryLights(this,26*TILE,9.95*TILE));
      this.bridgeView=image(this.bridgeTexture(),26*TILE-TRAIL_ART.bridge.foot.x,12.75*TILE-TRAIL_ART.bridge.foot.y,12.7*TILE);
      waySign(24.5,13.7,'!  Bridge committee');
      this.bridgeRibbon=this.add.graphics().setPosition(26*TILE,11.2*TILE).setDepth(13*TILE).setVisible(false);
      this.bridgeRibbonLabel=this.add.text(26*TILE,11.2*TILE,'Inkwood open',{fontFamily:'Georgia,serif',fontSize:13,
        color:'#34443a',fontStyle:'bold'}).setOrigin(.5).setDepth(13*TILE+1).setVisible(false);
      const plantings=[[17,26,'oak'],[34,26,'birch'],[14,17,'fruit'],[37,19,'oak'],[13,30,'birch'],[37,33,'fruit'],...COMMONS_TREES.map(p=>[p.x-1,p.y-2,p.kind] as const)] as const;
      for(const [index,[x,y,kind]] of plantings.entries()){
        const meta=art('tree-'+kind+'-canopy'),foot=meta.foot!,footX=(x+1)*TILE,footY=(y+2)*TILE+4;
        // The canopy can be offscreen while its afternoon shadow still
        // reaches the road. Keep those bounds independent of cutaways.
        const reach=kind==='birch'?31:23;
        const pad=Math.max(26,meta.width/2+6);
        nearbyInk(this,-3,footX-pad,footY-12,footX+reach+pad,footY+18,shade=>{
          shade.fillStyle(0x263d3c,.11).fillEllipse(footX+reach,footY+3,meta.width*.98,24)
           .fillStyle(0x263d3c,.13).fillEllipse(footX+reach-5,footY+2,meta.width*.82,18)
           .fillStyle(0x192c2a,.18).fillEllipse(footX+4,footY+1,43,9);
        });
        for(const layer of ['trunk','canopy']){const tree=this.add.image(footX,footY,'variety-tree-'+kind+'-'+layer).setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width,meta.height).setDepth(footY+(layer==='canopy'?.1:0));
         if(layer==='canopy'&&kind==='fruit'){
          const branch=ORCHARD_BRANCHES.find(p=>p.x*TILE===footX&&p.y*TILE+4===footY);
          if(branch)this.harvestCrowns.set(branch.id,tree);
         }
         if(layer==='canopy'){this.canopies.push({key:kind,image:tree,phase:index*1.7,baseX:footX});const bounds=meta.occlusion??{x:4,y:0,width:meta.width-8,height:foot.y};this.occluders.push({image:tree,x:footX-foot.x+bounds.x,y:footY-foot.y+bounds.y+bounds.height,width:bounds.width,height:bounds.height});}}
      }
      for(const id of SURVEY_IDS){
        const {x,y}=SURVEYS[id].point;
        this.surveyLabels.push({label:townLettering(this,(x+.5)*TILE,(y+.8)*TILE,'Sketch study','survey').setOrigin(.5).setDepth((y+.8)*TILE).setVisible(false),x:(x+.5)*TILE,y:(y+.5)*TILE});
      }
      if(this.showTownfolk)for(const person of TOWN_PEOPLE){const py=(person.point.y+.5)*TILE,px=(person.point.x+.5)*TILE;this.residentShade()?.setPosition(px,py).setDepth(py-1);const view=this.add.image(px,py,'variety-resident-'+person.rig,0).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale/this.travelerDensity).setDepth(py);const tag=this.add.text(px,py-62,person.name+' · '+person.role.split(' · ')[0],{fontFamily:'Georgia',fontSize:11,color:'#fff4d7',backgroundColor:'#1b4138',padding:{x:3,y:2}}).setOrigin(.5,1).setDepth(py+1);this.townfolk.push({id:person.id,image:view,label:tag,hands:new TownHands(this,view,person.id)});}
    } else if(this.room==='neighborhood') {
      this.add.graphics().fillStyle(0xa6b48e).fillRect(-8192,-8192,18432,18432).setDepth(-2000);
      this.residentialLife=new ResidentialLife(this);
      for(const [x,y,variant]of [[3,12,'daisies'],[61,20,'lavender'],[5,60,'lavender'],[48,60,'daisies']]as const){const meta=residentialArt('residential-verge-'+variant);this.add.image(x*TILE,y*TILE,meta.id).setOrigin(meta.foot.x/meta.width,meta.foot.y/meta.height).setDepth(-900);}
      for(const p of PARCELS){const x=p.foot.x*TILE,y=p.foot.y*TILE;const walk=frontWalk(this,p.slot,x,y);const boundary=this.add.image(x,y,'home-site-boundary').setOrigin(.5,240/248).setDepth(y-.2).setVisible(false);const home=this.add.image(x,y,'future-home-site').setOrigin(.5,240/248).setDepth(y);this.occluders.push({image:home,x:x-104,y,width:208,height:240});const tag=this.add.text(x,(p.front.y+1.1)*TILE,'',{fontFamily:'Georgia',fontSize:12,fontStyle:'bold',color:'#fff1cd',backgroundColor:'#244239',padding:{x:7,y:4},align:'center',wordWrap:{width:210}}).setOrigin(.5,0).setDepth(y+2);this.streetViews.push({walk,slot:p.slot,plotId:null,image:home,boundary,label:tag});}
      for(const[row,street]of STREETS.entries())label(31.5,18+row*13,street);
      const sign=gardenArt('garden-registry');const streetIndex=this.add.image(30*TILE,4.8*TILE,sign.id).setOrigin(sign.foot!.x/sign.width,sign.foot!.y/sign.height).setDepth(4.8*TILE);gardenTrim(this,streetIndex);label(29.5,5.25,'Street directory');label(31.5,1.1,'Town square ↑');
      for(const[index,[x,y,kind]]of NEIGHBORHOOD_TREES.entries()){const meta=art('tree-'+kind+'-canopy'),foot=meta.foot!;for(const layer of['trunk','canopy']){const view=this.add.image(x*TILE,y*TILE,'variety-tree-'+kind+'-'+layer).setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width,meta.height).setDepth(y*TILE+(layer==='canopy'?.1:0));if(layer==='canopy'){this.canopies.push({key:kind,image:view,phase:index*1.7,baseX:x*TILE});this.occluders.push({image:view,x:x*TILE-50,y:y*TILE,width:100,height:105});}}}
      this.drawNeighborhood();
    } else if(this.room==='garden') {
      allotmentArt(this);
      image('study-meadow-detail',0,0,-990);
      for(const [i,p] of ALLOTMENT_BED_FEET.entries())this.add.image(p.x,p.y,ALLOTMENT_LAYERS[i]).setOrigin(.5,1).setDepth(-980);
      const meta=gardenArt('garden-attendant');this.add.image(5.5*TILE,14.1*TILE,meta.id).setOrigin(meta.foot!.x/meta.width,meta.foot!.y/meta.height).setScale(.9).setDepth(14.1*TILE);
      this.gardenLabels.push(label(11.6,12.05,'Your three beds'),label(5.5,14.9375,'Attendant'),label(9.5,16.6,'Square ↓'));
      for(const [i,text] of this.gardenLabels.entries()){
        text.setFontSize(12).setFontStyle('bold')
        .setColor(i===2?'#3c281a':'#fff5d9').setBackgroundColor(i===2?'#ffdc8c':'#183c34').setPadding(5,4,5,4);
        const anchor=text.x;
        const follow=()=>{
          const view=this.cameras.main.worldView;
          const {center,alpha}=fitTrailSign(anchor,text.displayWidth,view.left,view.right,false);
          const clearance=Math.min(text.y-view.top,view.bottom-text.y)-text.displayHeight/2;
          text.setX(center).setAlpha(alpha*Math.max(0,Math.min(1,clearance/8)));
        };
        this.events.on('postupdate',follow);
        text.once('destroy',()=>this.events.off('postupdate',follow));
      }
    } else if(this.room==='lodging') {
      this.bedPose=this.add.image(151,127,this.travelerKey('variety-resident-'+residentArt(this.residentId)),0)
        .setScale(.68/this.travelerDensity).setRotation(-Math.PI/2).setDepth(156).setVisible(this.resting);
      this.bedQuilt=this.add.rectangle(187,127,61,42,0x8d7661)
        .setStrokeStyle(2,0x745f4c).setDepth(157).setVisible(this.resting);
      this.lodgingLabels=[
        label(9.85,5.6,'Bedside note').setVisible(!this.resting),
        label(10.02,11.65,'Step outside ↓').setVisible(!this.resting),
      ];
      this.add.rectangle(242,185,21,15,0xf1e1b6).setStrokeStyle(1,0x927e5b).setRotation(-.16).setDepth(183);
    } else if(this.room==='trail') {
      if(this.session.hasLodging&&this.fittedLamp)this.moths=lampMoths(this,this.fittedLamp.cut);
      const hollow=INKWOOD_BRIAR_PATH.point;
      this.briarGate=inkwoodArt(this,(hollow.x+.5)*TILE,hollow.y*TILE,Object.values(glasshouseTextures));
      const trailSign=(x:number,y:number,title:string,seal?:Phaser.GameObjects.Graphics)=>markSign(wayplate(this,x*TILE,y*TILE,title,false,{seal,hidden:()=>!!this.moleRun}));
      const sign=trailSign(hollow.x+3.12,hollow.y+.31,'Briar Hollow');
      this.woodlandSigns.push({id:INKWOOD_BRIAR_PATH.id,label:sign});

      if(!this.session.hasLodging){
        const {x,y}=INKWOOD_MOSSBANK_ROAD.point;
        this.add.image((x+.5)*TILE,y*TILE,'mossbank-road-sign').setOrigin(.5,.83).setScale(.58).setDepth(y*TILE);
        trailSign(x-1.1,y+.83,'Road to Mossbank');
      }
      for(const [index,planting] of TRAIL_ART.treePlacements.entries()){const kind=planting.kind,meta=art('tree-'+kind+'-canopy'),foot=meta.foot!,footX=(planting.tileX+1)*TILE,footY=(planting.tileY+2)*TILE;for(const layer of ['trunk','canopy']){const tree=this.add.image(footX,footY,'variety-tree-'+kind+'-'+layer).setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width,meta.height).setDepth(footY+(layer==='canopy'?.1:0));if(layer==='canopy'){this.canopies.push({key:kind,image:tree,phase:index*1.7,baseX:footX});const bounds=meta.occlusion??{x:4,y:0,width:meta.width-8,height:foot.y};this.occluders.push({image:tree,x:footX-foot.x+bounds.x,y:footY-foot.y+bounds.y+bounds.height,width:bounds.width,height:bounds.height});}}}
      if(this.session.hasLodging&&this.textures.exists('echo-cleft')){
        const foot=ECHO_CLEFT.point,x=(foot.x-.55)*TILE,y=foot.y*TILE;
        this.add.image(x,y,'echo-cleft').setOrigin(.5,.91).setScale(.79).setDepth(y);
        if(this.textures.exists('night-courier')){
          const sheet=this.textures.get('night-courier');
          for(let i=0;i<4;i++)if(!sheet.has(String(i)))sheet.add(String(i),0,i*128,0,128,88);
          this.nightCourier=this.add.image(x,y-95,'night-courier','0').setScale(.5).setDepth(y+.1);
        }
        // Once the arch is offscreen a pinned caption can land behind the
        // inspection stump. Let it leave with the arch instead.
        wayplate(this,x,(foot.y+1.12)*TILE,ECHO_CLEFT.name,false,{
          hidden:()=>x-this.cameras.main.worldView.left<20
        });
      }
      if(this.session.hasLodging){
        this.teaCase=this.add.image(0,0,'__WHITE').setVisible(false);
        this.setTeaRound(this.teaState);
      }
      const names={trailhead:'Inspection stump','old-sign':'Retired post',lookout:'Birdwatching'};
      for(const id of Object.keys(names) as (keyof typeof names)[]){
        const meta=TRAIL_ART.landmarks[id],x=(meta.point.x+.5)*TILE,y=meta.point.y*TILE;
        // Approach can finish 1.25 tiles north of a marker. Keep the entire
        // inspection radius in front and soften the sign when walking behind.
        const base=y-.8*TILE;
        const marker=this.add.image(x,y,meta.key).setOrigin(meta.foot.x/meta.width,meta.foot.y/meta.height).setDepth(base);
        this.occluders.push({image:marker,x:x-meta.foot.x,y:base,width:meta.width,height:meta.foot.y});
        if(id==='old-sign'&&this.session.hasLodging){
          for(const key of ['parcel-wool','parcel-twigs']){
            if(this.textures.exists(key))continue;
            const tile=this.textures.createCanvas(key,112,90);
            if(tile){inkwoodNest(tile.context,key==='parcel-wool');tile.refresh();}
          }
          const key=this.trailStamps.includes(id)?'parcel-wool':'parcel-twigs';
          if(this.textures.exists(key))this.parcelNest=this.add.image(x+3,y-76,key).setOrigin(.5,.9).setScale(.47).setDepth(y+.1);
        }
        const seal=this.add.graphics();
        const sign=trailSign(meta.point.x+.5,meta.point.y+(id==='old-sign'?1.55:1.93),names[id],seal);
        seal.setPosition(x+sign.width/2,sign.y-9).setDepth(sign.depth+.1);
        seal.fillStyle(0x64342a).fillCircle(0,1,10).fillStyle(0xbb4936).fillCircle(0,0,9);
        seal.lineStyle(1,0xffcf83).strokeCircle(0,0,8);
        seal.lineStyle(2,0xfff1c4).beginPath().moveTo(-4,0).lineTo(-1,3).lineTo(5,-4).strokePath();
        this.trailSeals.set(id,seal.setVisible(this.trailStamps.includes(id)));
      }
      const glasshouse=INKWOOD_GLASSHOUSE.point;
      const threshold=(glasshouse.y-.75)*TILE;
      const texture=glasshouseTextures[this.glasshousePhase];
      if(this.textures.exists(texture))this.glasshouseView=this.add.image((glasshouse.x+.5)*TILE,threshold,texture).setOrigin(.5,1).setDepth(threshold);
      trailSign(glasshouse.x+.5,glasshouse.y+1.2,'Glasshouse');
      this.ford=new FordCurrent(this);
      this.occluders.push(...ferryLights(this,9.5*TILE,24.95*TILE));
      wayplate(this,7.8*TILE,24.4*TILE,'Town square ↓',true);
    } else if(this.room==='quay'){
      this.coast=new Bellwether(this,label);
      this.woodlandSigns.push(...this.coast.signs);
      this.coast.paint(this.shoreMarks,this.saltGlass);
    } else if(this.room==='mossbank') {
      if(!this.session.hasLodging)this.woodlandSigns.push(coastPost(this,label));
      const point=(id:string)=>MOSSBANK_STOPS.find(stop=>stop.id===id)!.point;
      for(const [index,{x,y,kind}] of MOSSBANK_TREES.entries()){
        const px=(x+.5)*TILE,py=(y+.5)*TILE;
        if(kind==='pine'){
          const tree=this.add.image(px,py,'mossbank-fir').setOrigin(.48,.94).setDepth(py);
          tree.setScale(index%2?.85:1.05);
        }else{
          const meta=art('tree-'+kind+'-canopy'),foot=meta.foot!;
          for(const layer of ['trunk','canopy']){
            const tree=this.add.image(px,py,'variety-tree-'+kind+'-'+layer).setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width,meta.height).setDepth(py);
            if(layer==='canopy')this.canopies.push({key:kind,image:tree,phase:index*1.7,baseX:px});
          }
        }
      }
      const wren=point('mossbank-mill'),millX=(wren.x+.5)*TILE,millY=21.65*TILE;
      this.add.image(millX,millY,'mossbank-sawmill').setOrigin(.5,.95).setDepth(millY);
      litWindows.push({x:millX-28,y:millY-55,width:47,height:30});
      const wrenX=millX+60,wrenY=(wren.y+.5)*TILE-14;
      this.mossbankWren=this.add.image(wrenX,wrenY,'mossbank-wren')
        .setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale).setDepth(wrenY);
      // These starts and their short downstream travel are entirely between
      // banks and bridge decks in the authored Mossbank ground.
      const rippleStarts=[[838,146],[889,249],[855,344],[906,401],[833,588],[884,633],[852,676],[889,852],[835,942],[903,1014]];
      this.mossbankRipples=rippleStarts.map(([x,y],index)=>({
        image:this.add.image(x,y,'mossbank-ripple').setDepth(-999).setVisible(false),
        y,offset:index*.37,period:2350,travel:39,strength:.67,
      }));
      label(wren.x+2.15,wren.y+.82,'Wren · sawmill').setDepth(wrenY+14);
      const rackPoint=ALDER_RACK.point;
      const rx=(rackPoint.x+.5)*TILE,ry=rackPoint.y*TILE;
      const dryer=this.add.graphics().setDepth(ry);
      dryer.fillStyle(0x465547,.22).fillEllipse(rx,ry+4,90,18);
      dryer.lineStyle(4,0x3d4434).lineBetween(rx-31,ry-40,rx-31,ry+5).lineBetween(rx+31,ry-40,rx+31,ry+5);
      for(const top of [ry-30,ry-17,ry-4]){
        dryer.fillStyle(0xab7f52).fillRoundedRect(rx-37,top,74,6,2).strokeRoundedRect(rx-37,top,74,6,2);
        dryer.fillStyle(0xcca16d).fillRect(rx-24,top-4,43,4);
      }
      label(rackPoint.x+.5,rackPoint.y+1.06,'Alder rack').setDepth(ry+4).setFontSize(11);

      const windrow=point('mossbank-windrow');
      for(const [index,offset] of [-1,1,.15].entries()){
        const x=(windrow.x+.5+offset)*TILE,y=(windrow.y-.55-index*.31)*TILE;
        this.add.image(x,y,'mossbank-alder').setOrigin(.44,.94).setScale(.78+index*.09).setDepth(y);
      }
      const windrowLabel=label(windrow.x+.5,windrow.y+.45,'Alder windrow');
      const flume=point('mossbank-flume'),fx=(flume.x+.5)*TILE,fy=23.05*TILE;
      this.add.rectangle(fx,fy-18,109,36,0xac8156).setStrokeStyle(3,0x514b3c).setDepth(fy);
      this.add.rectangle(fx,fy-26,106,6,0xe4be7c).setDepth(fy+1);
      for(const dx of [-48,48])this.add.rectangle(fx+dx,fy-7,7,17,0x785940).setDepth(fy+1);
      const flumeLabel=label(flume.x+.5,flume.y+.45,'Flume landing');
      this.mossbankMarks={windrow:windrowLabel,flume:flumeLabel};
      this.paintMossbankSurvey();
      const beds=point('mossbank-nursery');
      for(const dx of [-59,0,59]){
        const x=(beds.x+.5)*TILE+dx,y=9.55*TILE;
        this.add.rectangle(x,y-15,49,33,0x836f52).setStrokeStyle(3,0x5c5840).setDepth(y);
        this.add.image(x,y-9,'mossbank-alder').setScale(.47).setOrigin(.48,.93).setDepth(y+1);
      }
      label(beds.x+.5,beds.y+.45,'Sapling beds');
      const road=point('mossbank-return');
      this.add.image((road.x+.5)*TILE,road.y*TILE,this.session.hasLodging?'mossbank-road-west':'mossbank-road-inkwood').setOrigin(.5,.93).setDepth(road.y*TILE);
      label(road.x+.5,road.y+.8,this.session.hasLodging?'← Ledgerwick road':'← Inkwood road');
      {
        const valley=MOSSBANK_VALLEY_ROAD.point;
        const px=(valley.x+.5)*TILE,py=15*TILE;
        const back=this.add.graphics();
        back.lineStyle(4,0x5d5844).lineBetween(-30,-37,-30,0).lineBetween(30,-37,30,0);
        back.fillStyle(0xe1c78f).fillRoundedRect(-53,-35,106,24,3).lineStyle(2,0x5d5844).strokeRoundedRect(-53,-35,106,24,3);
        const sign=this.add.text(0,-23,'Hidden Valley ↑',{fontFamily:'Georgia',fontSize:13,color:'#334c3e',fontStyle:'bold'}).setOrigin(.5);
        this.mossbankValleySign=this.add.container(px,py,[back,sign]).setDepth(py);
        this.paintMossbankSurvey();
      }
    } else if(this.room==='hidden-valley'){
      const stations=new Map(VALLEY_STOPS.map(stop=>[stop.id,stop]));
      for(const [index,[x,y,kind]] of VALLEY_TREES.entries()){
        const px=(x+.5)*TILE,py=(y+.5)*TILE;
        if(kind==='pine'){
          this.add.image(px,py,'mossbank-fir').setOrigin(.48,.94).setScale(index%3===0?1.12:.88+index%3*.04).setDepth(py);
          continue;
        }
        const meta=art('tree-'+kind+'-canopy'),foot=meta.foot!;
        const size=kind==='fruit'?.86:index%3===0?1.04:.95;
        for(const layer of ['trunk','canopy']){
          const tree=this.add.image(px,py,'variety-tree-'+kind+'-'+layer)
            .setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width*size,meta.height*size).setDepth(py);
          if(layer==='canopy')this.canopies.push({key:kind,image:tree,phase:index*1.7,baseX:px});
        }
      }
      const cider=stations.get('valley-cider-court')!.point;
      const cx=(cider.x+.5)*TILE,cy=29.3*TILE;
      this.add.image(cx,cy,'valley-cider-press').setOrigin(.5,.96).setDepth(cy);
      const canopy=this.add.graphics().setPosition(cx+1,cy-39).setDepth(cy+1).setVisible(this.valleyCanopyOpen);
      const hem=0x4c3d30;
      canopy.fillStyle(hem,.2).fillEllipse(0,42,156,17);
      canopy.lineStyle(8,hem,1).lineBetween(-61,3,-61,42).lineBetween(61,3,61,42);
      canopy.lineStyle(3,0xb28d61,1).lineBetween(-61,5,-61,40).lineBetween(61,5,61,40);
      canopy.fillStyle(hem,1).fillRoundedRect(-76,-21,152,29,4);
      for(let stripe=0;stripe<7;stripe++){
        const x=-72+stripe*20.5,fill=stripe%2?0xd9bb78:0x587c75;
        canopy.fillStyle(fill,1).fillRect(x,-18,20.5,19);
        canopy.fillStyle(fill,1).fillRoundedRect(x,0,20.5,9,3);
      }
      canopy.lineStyle(2,hem,1).lineBetween(-76,-20,76,-20);
      this.valleyCanopy=canopy;
      this.ciderTray=new CiderTrayArt(this,cx+83,cy-14,cy+1.5);
      this.ciderTray.show(this.ciderBatch,false);
      litWindows.push({x:cx-74,y:cy-62,width:24,height:25},{x:cx+45,y:cy-71,width:24,height:28});
      this.steamBaseY=cy-168;
      this.steam=this.add.graphics().setPosition(cx+78,this.steamBaseY).setDepth(cy+1);
      this.steam.fillStyle(0xf6ebce,.9).fillEllipse(0,-9,17,10).fillEllipse(8,-16,16,10).fillEllipse(15,-22,21,13);
      const graft=stations.get('valley-grafting-house')!.point;
      const gx=(graft.x+.5)*TILE,gy=12.38*TILE;
      this.add.image(gx,gy,'valley-grafting-house').setOrigin(.5,.92).setDepth(gy);
      litWindows.push({x:gx-73,y:gy-59,width:43,height:29});
      const keeper=this.add.image(0,0,'variety-resident-aster',0)
        .setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale/this.travelerDensity);
      const basket=this.add.image(0,0,'valley-grafting-basket').setOrigin(.5,1).setScale(.78);
      const tag=label(0,0,ORCHARD_KEEPER_NAME).setFontSize(12).setVisible(false);
      this.orchardKeeper={actor:keeper,basket,tag};
      this.paintOrchardKeeper();
      const treeX=(GRAFT_TREE_FEET.x+.5)*TILE,treeY=(GRAFT_TREE_FEET.y+.5)*TILE;
      this.graftStake=this.add.graphics().setPosition(treeX,treeY).setDepth(treeY)
        .fillStyle(0x625c43,.28).fillEllipse(0,-3,32,10)
        .lineStyle(5,0x725b43).lineBetween(0,0,0,-32)
        .lineStyle(3,0xd6b975).lineBetween(-5,-25,5,-25);
      this.graftTree=this.add.image(treeX,treeY,'valley-graft-sapling').setOrigin(.5,.91).setDepth(treeY);
      this.paintValleyGraft();
      const roofKey='valley-terrace-roofs',roofTexture=this.textures.get(roofKey);
      if(!roofTexture.has('0'))this.textures.addSpriteSheet('',roofTexture,{frameWidth:176,frameHeight:155});
      for(const [frame,x,y,size] of [[0,48.8,20.0,1.07],[1,56.65,22.2,1.16],[2,56.8,29.9,.94]]){
        const px=(x+.5)*TILE,py=y*TILE;
        this.add.image(px,py,roofKey,frame).setOrigin(.5,.95).setScale(size).setDepth(py);
        litWindows.push({x:px-53*size,y:py-66*size,width:22*size,height:20*size});
      }
      const look=stations.get('valley-overlook')!.point;
      const lx=(look.x+.5)*TILE,ly=24.55*TILE;
      const overlook=this.add.graphics().setDepth(ly);
      overlook.fillStyle(0xac9a75).fillRoundedRect(lx-66,ly-37,130,33,5);
      overlook.lineStyle(3,0x635c48).strokeRoundedRect(lx-66,ly-37,130,33,5);
      overlook.fillStyle(0xd0bc89).fillRoundedRect(lx-66,ly-44,130,33,5);
      overlook.lineStyle(3,0x777155).strokeRoundedRect(lx-66,ly-44,130,33,5)
        .lineBetween(lx-65,ly-15,lx+63,ly-15);
      overlook.lineStyle(6,0x78593e).lineBetween(lx-25,ly-24,lx+25,ly-24)
        .lineBetween(lx-20,ly-21,lx-20,ly-12).lineBetween(lx+20,ly-21,lx+20,ly-12);
      overlook.lineStyle(3,0x685a3e).lineBetween(lx-58,ly-39,lx-58,ly-15)
        .lineBetween(lx+57,ly-39,lx+57,ly-15).lineBetween(lx-58,ly-39,lx+57,ly-39);
      const roadSignX=8.85*TILE,roadSignY=32.95*TILE;
      const signFrame=this.add.graphics()
        .fillStyle(0xb79062).fillRoundedRect(-42,-60,84,45,4)
        .lineStyle(3,0x535043).strokeRoundedRect(-42,-60,84,45,4)
        .lineBetween(-27,-15,-27,-1).lineBetween(28,-15,28,-1)
        .fillStyle(0xc37452).fillCircle(0,-56,8)
        .lineStyle(2,0x535043).lineBetween(0,-62,4,-67);
      const signFace=this.add.text(0,-34,'ORCHARD ↑',{fontFamily:'Georgia',fontSize:12,color:'#382d23',fontStyle:'bold'}).setOrigin(.5);
      this.add.container(roadSignX,roadSignY,[signFrame,signFace]).setDepth(roadSignY);
      for(const stop of VALLEY_STOPS)label(stop.point.x+.5,stop.point.y+.8,stop.id==='valley-mossbank-road'?'← Mossbank road':stop.name);
      const starts=[[1260,140],[1307,262],[1269,395],[1308,697],[1259,819],[1302,1073],[1249,1182],[1312,1292]];
      this.mossbankRipples=starts.map(([x,y],index)=>({
        image:this.add.image(x,y,'mossbank-ripple').setDepth(-999).setVisible(false),y,offset:index*.39,period:4400,travel:18,strength:.48,
      }));
    } else if(isLowerRoom(this.room)) {
      this.depthsArt=new LowerWorksArt(this,this.room);
      this.depthsArt.drawAnnex(this.surveyAnnex);
      if(this.textures.exists('pumpworks-sounding-rod'))this.soundingRod=this.add.image(0,0,'pumpworks-sounding-rod').setScale(.55).setOrigin(.5,1).setVisible(false);
      if(this.textures.exists('pumpworks-field-bow'))this.fieldBow=this.add.image(0,0,'pumpworks-field-bow').setScale(.49).setOrigin(.5,1).setVisible(false);
      if(this.textures.exists('pumpworks-breeze-staff'))this.fieldStaff=this.add.image(0,0,'pumpworks-breeze-staff').setScale(.56).setOrigin(.5,1).setVisible(false);
      if(this.textures.exists('pumpworks-clearing-blade'))this.fieldBlade=this.add.image(0,0,'pumpworks-clearing-blade').setScale(.52).setOrigin(.5,.94).setVisible(false);
    } else if(this.room==='pumpworks') {
      if(this.session.sharedPumpworks){
        const {x,y}=DEPTHS_HATCH.point;
        const hatch=this.add.graphics().setDepth(y*TILE);
        const px=(x+.5)*TILE,py=(y+.5)*TILE;
        hatch.fillStyle(0x334039,1).fillRoundedRect(px-28,py-45,56,39,5);
        hatch.fillStyle(0x8e7957,1).fillRoundedRect(px-24,py-40,48,30,4);
        for(let slat=0;slat<4;slat++)hatch.lineStyle(2,0x524c3d,1).lineBetween(px-19,py-35+slat*6,px+19,py-35+slat*6);
        label(x+.5,y+.7,'Lower Pumpworks ↓');
      }
      pumpworksHall(this);
      this.pumpDrive=new PumpDrive(this);
      hallStation(this,'locker',3,8.6,'Survey locker');
      hallStation(this,'bench',3,4.6,'Dry bench');
      const fx=FORGE_STOP.point.x*TILE,fy=5.3*TILE;
      this.add.image(fx,fy,'pumpworks-dry-forge').setOrigin(.5,.93).setScale(.83).setDepth(fy);
      this.forgeGlow=this.add.ellipse(fx+10,fy-15,22,14,0xf6bd70,.22).setBlendMode(Phaser.BlendModes.ADD).setDepth(fy+.1).setVisible(false);
      wayplate(this,fx,3.03*TILE,FORGE_STOP.name);
      const bellX=(PRACTICE_BELL.x+.5)*TILE,bellY=(PRACTICE_BELL.y+.5)*TILE;
      this.practiceBand=this.add.graphics().setDepth(1).setVisible(false);
      this.practiceRack=this.add.image(bellX,bellY,'pumpworks-practice-bell').setOrigin(.5,.95).setDepth(bellY-1.5);
      // Hang the sign over the channel, clear of the chalk and the trainee's head.
      const plaqueX=bellX+87,plaqueY=bellY-32;
      const bracket=this.practiceArm=this.add.graphics().setDepth(bellY-1.5);
      bracket.fillStyle(0x4b4032).fillRoundedRect(bellX+21,plaqueY-25,98,6,2);
      bracket.fillStyle(0xb69562).fillRect(bellX+25,plaqueY-24,91,2);
      for(const hook of [-22,22])bracket.fillStyle(0x4b4032).fillRect(plaqueX+hook,plaqueY-20,3,8);
      bracket.fillStyle(0x4b4032).fillRoundedRect(plaqueX-33,plaqueY-16,66,42,3);
      this.guideUntil=0;this.litStud=-2;
      this.bridgeStuds=this.session.hasLodging?this.add.graphics().setDepth(2):undefined;
      this.practiceSign=label(plaqueX/TILE,(plaqueY+5)/TILE,'Practice\nbell')
       .setFontSize(13).setAlign('center').setPadding(6,3).setDepth(bellY+1);
      // Mark the turn on the floor, then mount the sign above the shelf so
      // the resident and the sign stay readable together at inspection range.
      const shelfX=(LOST_PROPERTY_SHELF.point.x+.5)*TILE,shelfY=(LOST_PROPERTY_SHELF.point.y-.2)*TILE;
      const shelf=this.add.graphics().setPosition(shelfX,shelfY).setDepth(shelfY);
      shelf.fillStyle(0x35453a,.24).fillEllipse(0,0,77,10);
      shelf.fillStyle(0x494e41).fillRoundedRect(-36,-42,72,42,3);
      shelf.fillStyle(0x8b7353).fillRect(-31,-37,62,32);
      shelf.fillStyle(0xb69663).fillRect(-31,-37,62,5).fillRect(-32,-8,64,6);
      for(const x of [-18,0,18]){
        shelf.lineStyle(3,0xc8a968).lineBetween(x,-27,x,-17).lineBetween(x,-17,x+4,-14);
        shelf.fillStyle(0xe2c07b).fillCircle(x,-27,2);
      }
      this.lostPropertySign=label(shelfX/TILE,(shelfY-62)/TILE,'Lost property').setFontSize(12).setDepth(shelfY+1);
      const arrows=this.add.graphics().setDepth(1);
      for(const [x,y,dx,dy] of [[413,425,0,1],[462,456,1,0]]){
        for(const [width,color] of [[6,0x64563f],[2,0xefd5a1]]){
          arrows.lineStyle(width,color,.84).lineBetween(x-dx*8,y-dy*8,x+dx*8,y+dy*8)
            .lineBetween(x+dx*8,y+dy*8,x+dx*2-dy*5,y+dy*2+dx*5)
            .lineBetween(x+dx*8,y+dy*8,x+dx*2+dy*5,y+dy*2-dx*5);
        }
      }
      hallStation(this,'desk',21.7,5.95,'Inspection desk',()=>this.actor);
      wayplate(this,2.4*TILE,17.05*TILE,'Willow meadow ↓',true);
      const hx=(HOPPER_FEET.x+.5)*TILE,hy=(HOPPER_FEET.y+.5)*TILE;
      const poses=this.textures.get('pumpworks-silt-hopper-poses');
      if(!poses.has('0'))this.textures.addSpriteSheet('',poses,{frameWidth:94,frameHeight:76});
      this.hopper=this.add.image(hx,hy,poses,0).setOrigin(.5,.94).setDepth(hy);
      this.hopperName=label(HOPPER_FEET.x+.5,HOPPER_FEET.y+.82,'Silt hopper').setDepth(hy+1);
      this.hopperFall=new HopperFall();
      this.hopperShadow=this.add.ellipse(hx,hy-3,80,10,0x30392d,.25).setDepth(1.5);
      this.hopperGills=this.add.graphics();
      this.hopperWarning=this.add.graphics().setDepth(2);
      this.fieldNumbers={player:new HitLabel(this),enemy:new HitLabel(this),last:-Infinity};
      this.combatInk=this.add.graphics().setDepth(1100);
      this.soundingRod=this.add.image(0,0,'pumpworks-sounding-rod').setScale(.55).setOrigin(.5,1).setVisible(false);
      this.fieldBow=this.add.image(0,0,'pumpworks-field-bow').setScale(.49).setOrigin(.5,1).setVisible(false);
      this.fieldStaff=this.add.image(0,0,'pumpworks-breeze-staff').setScale(.56).setOrigin(.5,1).setVisible(false);
      this.fieldBlade=this.add.image(0,0,'pumpworks-clearing-blade').setScale(.52).setOrigin(.5,.94).setVisible(false);
      this.paintPumpworks();
    } else if(this.room===MOONPOOL) {
      this.caveArt=new MoonpoolArt(this);
    } else if(this.room===BRIAR_HOLLOW) {
      this.briarArt=new BriarHollowArt(this);
      if(this.picnicRound)this.picnicArt=new HollowPicnic(this);
      if(this.pantry){
        this.goods=new PreserveDisplay(this,false);
        this.setPantry(this.pantry);
      }
      const {x:postX,y:postY}=BRIAR_PRACTICE_SIGN;
      const post=this.add.graphics().setPosition((postX+.5)*TILE,(postY+.5)*TILE).setDepth((postY+.5)*TILE-1);
      practiceMarker(post,false);
      const hollowSign=(x:number,y:number,title:string,fit=false)=>wayplate(this,x*TILE,y*TILE,title,false,fit);
      hollowSign(postX+.35,postY+.92,'Rematch',true);
      const mossward=this.add.graphics({x:(MOSSWARD_POST.point.x+.5)*TILE,y:(MOSSWARD_POST.point.y+.5)*TILE})
       .setDepth((MOSSWARD_POST.point.y+.5)*TILE-1);
      practiceMarker(mossward,true);
      hollowSign(MOSSWARD_POST.point.x+.5,MOSSWARD_POST.point.y+1.86,'Wide sweep',true);
      hollowSign(BRIAR_PRINT_STOP.point.x+.36,BRIAR_PRINT_STOP.point.y+1.03,'Print press');
      for(const [x,y,kind] of [[7.3,6.8,'birch'],[18.5,6.9,'oak'],[5.3,14.25,'oak'],[20.5,14.3,'fruit']] as const){
        const meta=art('tree-'+kind+'-canopy'),foot=meta.foot!;
        const py=(y+.5)*TILE,px=(x+.5)*TILE;
        for(const layer of ['trunk','canopy']){
          this.add.image(px,py,'variety-tree-'+kind+'-'+layer)
            .setOrigin(foot.x/meta.width,foot.y/meta.height).setDisplaySize(meta.width*.78,meta.height*.78).setDepth(py+(layer==='canopy'?.03:0));
        }
      }
      hollowSign(9.1,HOLLOW_POSTS.y+1.13,'Safe trail');
      wayplate(this,(HOLLOW_EXIT.point.x-1.55)*TILE,(HOLLOW_EXIT.point.y+1)*TILE,'Inkwood trail ↓',true);
    } else if(this.room==='glasshouse') {
      for(const stop of w.stops)label(stop.point.x+.5,stop.point.y+.98,stop.id==='glasshouse-exit'?'Inkwood trail ↓':stop.name);
      const keeper=w.stops.find(stop=>stop.id==='glasshouse-keeper')!;
      const y=(keeper.point.y-.65)*TILE;
      this.add.image((keeper.point.x+.5)*TILE,y,'carpentry-attendant').setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(.85).setDepth(y);
    } else if(this.room.startsWith('home')) {
      const key=this.room==='home'?HOME_ART.starterInterior:HOME_ART.expandedInterior;const meta=HOME_CATALOG.assets.find(asset=>asset.id===key);for(const box of meta?.lightingWindows??[])litWindows.push(box);
      label(9,1.4,this.homeOwnerName+'’s '+(this.loadedInteriorKey==='garden-studio-interior'?'garden studio':this.loadedInteriorKey==='workshop-lodge-interior'?'workshop lodge':this.room==='home'?'home':'home · workroom added'));
      label(9.5,14,this.districtId?'Street ↓':'Square ↓');
      if(this.loadedInteriorKey==='garden-studio-interior')label(20.7,3.6,'Read notebook').setFontSize(11).setPadding(5,2,5,2);
      if(this.loadedInteriorKey==='workshop-lodge-interior')label(20.7,3.6,'Read board').setFontSize(11).setPadding(5,2,5,2);
      if(this.session.stops.some(stop=>stop.id===HOME_GUESTBOOK_STOP.id)){
        const {x,y}=HOME_GUESTBOOK_PROP,px=(x+.5)*TILE,py=(y+.5)*TILE;
        const guestbook=this.add.graphics().setPosition(px,py).setDepth(py-.5);
        guestbook.fillStyle(0x343c36,.16).fillEllipse(0,2,48,12);
        guestbook.lineStyle(2,0x343c36).fillStyle(0x966d4e)
          .fillRoundedRect(-21,-24,42,22,3).strokeRoundedRect(-21,-24,42,22,3)
          .lineBetween(-16,-2,-16,5).lineBetween(16,-2,16,5);
        guestbook.fillStyle(0x415e57).fillRoundedRect(-13,-30,26,17,2).strokeRoundedRect(-13,-30,26,17,2);
        guestbook.fillStyle(0xf1dfb5).fillRoundedRect(-10,-28,20,10,1);
        guestbook.lineStyle(1,0x916b56).lineBetween(0,-28,0,-18);
        const bookLabel=label(x+.5,y+.78,HOME_GUESTBOOK_STOP.name).setFontSize(11).setPadding(5,2,5,2).setDepth(py+1);
        const camera=this.cameras.main;
        const frameBookLabel=()=>{
          const {left,right}=camera.worldView;
          const margin=5/camera.zoom;
          const half=bookLabel.width/2;
          const show=px>=left&&px<=right&&right-left>=bookLabel.width+2*margin;
          if(bookLabel.visible!==show)bookLabel.setVisible(show);
          if(!show)return;
          const x=Phaser.Math.Clamp(px,left+half+margin,right-half-margin);
          if(bookLabel.x!==x)bookLabel.setX(x);
        };
        this.events.on('render',frameBookLabel);
        this.events.once('shutdown',()=>this.events.off('render',frameBookLabel));
      }
      this.paperDuckView=this.add.image(7.22*TILE,13.72*TILE,'home-paper-duck')
        .setDepth(13.12*TILE).setOrigin(.5,1).setDisplaySize(43,32).setVisible(false);
      this.paintPaperDuck();
      this.createKeepsakeFrame('entry');
      if(this.room==='home-expanded')this.createKeepsakeFrame('workroom');
      const sill=WINDOWSILL_ART;
      this.windowsillShelf=this.add.rectangle(sill.x,sill.y,sill.width,7,0x967655).setStrokeStyle(2,0x343c36).setDepth(sill.y);
      this.windowsillView=this.add.image(sill.x,sill.y,'committee-fern').setOrigin(.5,.93).setDepth(sill.y+1);
      this.paintWindowsill();
      this.paintHomeKeepsake();
      this.pennantView=this.add.image(15*TILE,5.5*TILE,TRAIL_ART.pennant.world).setOrigin(TRAIL_ART.pennant.foot.x/TRAIL_ART.pennant.width,TRAIL_ART.pennant.foot.y/TRAIL_ART.pennant.height).setDepth(2*TILE).setVisible(this.homePennantOwned);
    } else {
      const shiftBell=this.workshopRug&&this.pumpworksState?.()?.shiftAward;
      if(shiftBell){
        const key='workshop-shift-'+shiftBell;
        if(!this.textures.exists(key)){
          const texture=this.textures.createCanvas(key,192,224);
          if(texture){paintShiftBell(texture.getContext(),shiftBell);texture.refresh();}
        }
        if(this.textures.exists(key))this.add.image(9.5*TILE,2.7*TILE,key).setDisplaySize(48,56).setDepth(3*TILE);
      }
      if(this.workshopRug){
        this.rugView=image('__WHITE',177,229,-999);
        this.paintRug();
      }
      image('bench',3*TILE,3*TILE,5*TILE).setDisplaySize(5*TILE,3*TILE);
      if(this.saltGlass?.made&&this.textures.exists('quay-salt-glass')){
        const glow=this.add.graphics();
        for(const size of [71,58,46,35,29]){
          glow.fillStyle(0xffc453,.10).fillCircle(0,4,size);
          glow.fillStyle(0xffe7a0,.10).fillEllipse(-16,54,size*2.2,size*.65);
        }
        // A brass crook attached to the bench, with a hanging cap and finial.
        const brass=0xe3a651,edge=0x423331;
        for(const [width,color] of [[8,edge],[4,brass]]){
          glow.lineStyle(width,color).lineBetween(-26,16,-26,-37);
          glow.lineBetween(-26,-37,0,-37).lineBetween(0,-37,0,-28);
        }
        glow.fillStyle(edge).fillCircle(-26,-37,6).fillCircle(0,-30,5);
        glow.fillStyle(0xffcf74).fillCircle(-26,-37,3);
        glow.fillStyle(edge).fillTriangle(-26,-19,0,-33,26,-19);
        glow.fillStyle(brass).fillTriangle(-18,-21,0,-29,18,-21);
        glow.fillStyle(edge).fillRoundedRect(-22,-21,44,45,4).fillCircle(0,26,5);
        glow.fillStyle(0xfed484).fillRoundedRect(-23,-22,46,4,2).fillRoundedRect(-22,21,44,4,2);
        glow.fillStyle(brass).fillCircle(0,26,2.5);
        const sun=this.add.image(0,1,'quay-salt-glass').setDisplaySize(40,40);
        this.sunrise=this.add.container(8.35*TILE,4.48*TILE,[glow,sun]).setDepth(5*TILE+1);
      }
      this.benchTray=new BenchTray(this,5.5*TILE,4.96*TILE,5*TILE+2);
      this.benchPiece=this.add.image(4.75*TILE,3.48*TILE,HOME_ART.materials.timber).setDepth(5*TILE+1).setVisible(false);
      this.benchCard=wayplate(this,6.4*TILE,3.1*TILE,'Work bench',false,{},6*TILE+2);
      const rack=carpentryArt('finishing-rack-empty');this.rackView=this.add.image(12.5*TILE,6*TILE,rack.id).setOrigin(rack.foot!.x/rack.width,rack.foot!.y/rack.height).setDepth(6*TILE);wayplate(this,12.5*TILE,3.1*TILE,'Pine finishing rack',false,{},6*TILE+2);
      image('crates',3*TILE,8*TILE,10*TILE);
      if(this.session.stops.some(stop=>stop.id===SEWING_TABLE.id)){
        const x=(SEWING_TABLE.point.x+.5)*TILE,y=9.8*TILE;
        const seam=this.add.graphics().setDepth(y);
        seam.fillStyle(0x3d5143,.22).fillEllipse(x,y+2,79,14);
        seam.lineStyle(3,0x454638).fillStyle(0xb28c62).fillRoundedRect(x-34,y-25,68,24,3).strokeRoundedRect(x-34,y-25,68,24,3);
        seam.lineBetween(x-25,y-2,x-25,y+6).lineBetween(x+25,y-2,x+25,y+6);
        seam.fillStyle(0xbf7563).fillRoundedRect(x-24,y-19,30,12,2);
        seam.lineStyle(1,0xf4d7ad).lineBetween(x-21,y-16,x+2,y-16);
        if(this.residentId.startsWith('crew-')){
          // Dye bath and brass hoops sit inside the existing sewing table hit area.
          const tub=seam;
          tub.fillStyle(0x462d27).fillEllipse(x+18,y-10,29,8)
            .fillStyle(0x9e5f38).lineStyle(2,0x3c2b2a)
            .fillRoundedRect(x+5,y-30,26,20,5).strokeRoundedRect(x+5,y-30,26,20,5);
          for(const dx of [10,15,21,26])tub.lineStyle(1,0x603e2b).lineBetween(x+dx,y-26,x+dx,y-12);
          for(const dy of [-20,-14])tub.lineStyle(2,0xe5b457).lineBetween(x+6,y+dy,x+30,y+dy);
          tub.fillStyle(0x673528).fillEllipse(x+18,y-30,29,12)
            .fillStyle(0xb67bea).fillEllipse(x+18,y-30,23,8)
            .lineStyle(2,0xffcdff).lineBetween(x+11,y-30,x+16,y-29)
            .lineStyle(3,0x60402e).lineBetween(x+22,y-31,x+29,y-42);
        }else seam.fillStyle(0xe1c37d).fillCircle(x+19,y-17,6);
        this.sewingTableTag=label(SEWING_TABLE.point.x+.5,SEWING_TABLE.point.y+1.5,SEWING_TABLE.name).setFontSize(12).setAlign('center').setDepth(y+8);
        this.paintSewingTable();
      }
      if(this.workshopPrintEnabled){
        this.forestClock=this.add.image(15.93*TILE,4.88*TILE,'__WHITE').setVisible(false).setDepth(6.5*TILE);
        this.setInkwoodClock(this.clockModel);
        this.lamp=this.add.image(2.05*TILE,5.14*TILE,'__WHITE').setDepth(6.5*TILE);
        if(this.pantry){
          this.goods=new PreserveDisplay(this,true);
          this.setPantry(this.pantry);
        }
        this.lampLight=new LampLight(this);
        this.setMoonLamp(this.fittedLamp);
        this.workshopPrintArt=this.add.image(0,0,'__WHITE');
        const stand=WORKSHOP_PRINT_STAND;
        this.printGuest=pondGuest(this,stand.x*TILE+9,stand.y*TILE-56).setDepth((stand.y+1.5)*TILE+1).setVisible(false);
        this.printTrim=this.add.graphics();
        finishEasel(this.printTrim,this.trimId);
        this.workshopPrintFrame=this.add.container(stand.x*TILE,stand.y*TILE,[printEasel(this),this.printTrim,this.workshopPrintArt]).setDepth((stand.y+1.5)*TILE);
        this.paintWorkshopPrint();
      }
      if(this.session.hasLodging)this.chimes=this.add.graphics().setPosition(12.25*TILE,13.91*TILE).setDepth(13.91*TILE);
      exitRunner(this,9.5*TILE,14*TILE);
      wayplate(this,8.32*TILE,14*TILE,'Square ↓',true);
    }
    // A single static chalk mark. It follows the accepted world target, below the actor.
    this.thread=this.add.graphics().setDepth(-.6).setVisible(false);
    this.walkMark = this.add.graphics().setDepth(-.5).setVisible(false);
    this.walkMark.lineStyle(2, 0x394d42, .9).fillStyle(0xf7edcb, .9);
    this.walkMark.fillEllipse(0, 0, 21, 14).strokeEllipse(0, 0, 21, 14);
    this.walkMark.lineStyle(2, 0x50694d).lineBetween(-4, 0, 4, 0).lineBetween(0, -3, 0, 3);
    this.events.once('shutdown',()=>{this.follower=undefined});
    this.actorShade=this.residentShade();
    this.actor=this.add.image(0,0,this.travelerKey('variety-resident-'+residentArt(this.residentId)),0).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale/this.travelerDensity);
    this.cameras.main.setBackgroundColor(this.room === 'square' ? '#aebc92' : this.room==='trail'||this.room==='garden'?'#87966f':this.room===BRIAR_HOLLOW?'#a6b58a':'#c5b28d');
    this.cameras.main.setBounds(0, 0, w.width * TILE, w.height * TILE);
    // Small interiors and the bounded trail stay centred on large screens; phones retain follow-and-pan.
    const roomBounds=(size?:{width:number;height:number})=>{
      const camera=this.cameras.main,width=size?.width??this.scale.gameSize.width,height=size?.height??this.scale.gameSize.height;
      if(this.room==='garden'){
        const layout=allotmentCamera(width,height),bounds=layout.bounds;
        camera.setZoom(layout.zoom).setFollowOffset(layout.followX,layout.followY).setBounds(bounds.x,bounds.y,bounds.width,bounds.height);
        for(const text of this.gardenLabels)text.setScale(1/layout.zoom);
        return;
      }
      const lowerWorks=isLowerRoom(this.room);
      const compactHeight=246;
      const compactLower=lowerWorks&&height<compactHeight;
      const compactPump=this.room==='pumpworks'&&height<260;
      const compactBriar=this.room===BRIAR_HOLLOW&&height<280;
      // A rush can start 2.55 tiles away. Leave room above its 72px
      // count and below the player for a southern attacker’s paws.
      const followY=this.room===BRIAR_HOLLOW?Math.max(0,Math.min(38,178-height/2)):compactLower?Math.min(22,(compactHeight-height)/2):
        this.room==='lodging'?this.lodgingFollow(height):this.room==='pumpworks'?Math.max(0,Math.min(34,(320-height)/2)):0;
      camera.setZoom(1).setFollowOffset(0,followY);if(this.room==='neighborhood'){const b=residentialFrame(width,height,1);camera.setBounds(b.x,b.y,b.width,b.height);return;}
      if(this.room==='square'||this.room==='mossbank'||this.room==='quay'||this.room==='hidden-valley'){
        // Keep at least six tiles of vertical space on short screens.
        if(this.room==='quay'&&height<356){
          // Keep the lamp and its answer visible at the same time.
          const zoom=Math.max(.70,height/356,width/(w.width*TILE));
          camera.setZoom(zoom);
          for(const sign of this.coast?.signs??[])sign.label.setScale(1/zoom);
          return;
        }
        if(this.room==='quay')for(const sign of this.coast?.signs??[])sign.label.setScale(1);
        const detail=this.closerView?Math.min(1.5,height/(6*TILE)):1;
        camera.setZoom(Math.max(detail,outdoorZoom(width,height,w.width*TILE,w.height*TILE)));
        return;
      }
      const worldWidth=w.width*TILE,worldHeight=w.height*TILE;
      // Headroom fits tall figures and more of the warning in short playfields.
      // Only the canvas size controls framing, so phases never move the camera.
      const zoom=compactPump?Math.max(.76,height/260):compactBriar?Math.max(.72,height/280):compactLower?Math.max(.74,height/compactHeight):
        lowerWorks?Math.max(1,Math.min(1.7,width/worldWidth)):
        this.room==='pumpworks'?Math.max(1,Math.min(1.85,.87*Math.min(width/worldWidth,height/worldHeight))):1;
      const viewWidth=width/zoom,viewHeight=height/zoom;
      if(lowerWorks){
        camera.setBackgroundColor('#20312f');
        this.depthsArt?.keepLabelsReadable(zoom);
      }
      camera.setZoom(zoom).setBounds(-Math.max(0,(viewWidth-worldWidth)/2),-Math.max(0,(viewHeight-worldHeight)/2),
        Math.max(viewWidth,worldWidth),Math.max(viewHeight,worldHeight));
    };
    this.refreshView=roomBounds;
    this.scale.on(Phaser.Scale.Events.RESIZE,roomBounds);
    this.events.once('shutdown',()=>{
      this.scale.off(Phaser.Scale.Events.RESIZE,roomBounds);
      this.refreshView=undefined;
    });
    this.cameras.main.startFollow(this.actor, true, 1, 1);roomBounds();
    this.sky=new TownSky(this,this.room==='neighborhood'?this.streetWindows:litWindows,this.room==='workshop');this.sky.update(this.skyNow(),0,this.room===MOONPOOL||this.room==='workshop'||this.room==='lodging'||this.room==='glasshouse'||isFieldRoute(this.room)||this.room.startsWith('home'),!document.hidden&&!this.reducedMotion.matches,this.skyFixture);
    this.steeringGap?.abort();this.steeringGap=undefined;
    const onDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('button,input,select,dialog,[data-ui-scroll]')&&!e.target.closest('.pump-controls,#meadow-fight,#briar-controls')) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key)) {if(!this.session.locked)this.onSteer?.(); this.keys.add(key); e.preventDefault(); }
    };
    const onUp = (e: KeyboardEvent) => this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    let touch: {id:number;x:number;y:number;at:number;steering:boolean}|null=null;
    const dragSteering=isFieldRoute(this.room)||this.room===BRIAR_HOLLOW;
    const touchRing=dragSteering?document.createElement('div'):null;
    if(touchRing){
      touchRing.className='field-touch-ring';touchRing.hidden=true;touchRing.ariaHidden='true';
      this.game.canvas.parentElement?.append(touchRing);
    }
    const cancelTouch = () => {
      touch=null;this.fieldSteering=null;
      if(touchRing)touchRing.hidden=true;
    };
    const clear = () => {
      if(this.session.path.length&&this.showGuidedTrail?.())this.onSteer?.();
      cancelTouch();this.orchardMotion=null;this.gardenMotion=null;this.carpentryMotion=null;this.noticeReveal=0;this.noticeboardView?.setAlpha(1);this.movementReset=true;this.keys.clear(); this.session.stop();this.walkMark?.setVisible(false);this.thread?.setVisible(false);this.clearBridgeCeremony();this.clearHomeOpening();this.ciderTray?.settle();this.updateAmbient(0); };
    const readingFocus=(event:FocusEvent)=>{
      if(!(event.target instanceof HTMLElement))return;
      if(event.target.closest('dialog'))cancelTouch();
      if(event.target.closest('[data-ui-scroll]')){this.keys.clear();this.movementReset=true;}
    };
    document.addEventListener('focusin',readingFocus);
    const motionChanged=()=>{if(this.reducedMotion.matches)this.cafeFront?.settle();this.updateAmbient(0);};this.reducedMotion.addEventListener('change',motionChanged);
    document.addEventListener('keydown', onDown); document.addEventListener('keyup', onUp);
    window.addEventListener('blur', clear); document.addEventListener('visibilitychange', clear);
    document.addEventListener('freeze', clear);window.addEventListener('pagehide', clear);
    // Remember just the launch touch in CSS pixels. Camera motion can put
    // bare ground under the same finger before the second tap lands.
    let scoutTap:PointerEvent|undefined;
    const pointAt = (screenX: number, screenY: number, tap?:PointerEvent) => {
      // The origin may still be on screen while the destination loads.
      // Never treat its last tap as a walk or strike in the arriving room.
      if(!this.roomReady||this.roomFrame)return;
      const previous=scoutTap;
      scoutTap=undefined;
      if(previous&&tap&&this.room===BRIAR_HOLLOW&&this.session.walkingTo(hiveLookout)
        &&tap.timeStamp-previous.timeStamp<=350
        &&Math.hypot(tap.clientX-previous.clientX,tap.clientY-previous.clientY)<=12)return;
      const pos = this.cameras.main.getWorldPoint(screenX, screenY);
      const to = { x: pos.x / TILE - .5, y: pos.y / TILE - .5 };
      if(!this.session.locked){
        this.onSteer?.();
        if(this.room==='square'&&this.ram){
          const pull=this.ramArt?.pullAt(pos,this.cameras.main.zoom);
          if(this.ram.phase==='hold'&&pull)this.session.walk(pull);
          else if(this.ram.phase!=='hold'&&this.ramArt?.hit(pos,this.cameras.main.zoom))this.onSnag?.();
          else if(!this.session.walk(to))this.onWalkFailure?.();
          return;
        }
        if(this.room==='square'&&this.volley){
          if(this.fruitArt?.hits(pos,this.cameras.main.zoom)){
            if(this.volley.phase==='fall'&&inReach(this.volley,this.session.position))this.onApple?.();
            else this.session.walk(this.volley.target);
          }else if(!this.session.walk(to))this.onWalkFailure?.();
          return;
        }
        if(this.room==='square'&&this.riverCast&&this.onFloat){
          const bob=this.commonsLife?.snapshot().riverFloat;
          if(bob&&bob.spot===this.riverCast.spot&&Math.hypot(pos.x-bob.x,pos.y-bob.y+3)*this.cameras.main.zoom<=24){
            this.onFloat(this.riverCast,bob.ready);
            return;
          }
        }
        if(this.room==='workshop'&&this.onWick&&this.goods?.atWick(pos)){
          this.onWick();return;
        }
        if(this.room==='workshop'&&this.tenant){
          const response=this.tenant.greet(pos,this.time.now);
          if(response){if(response===true)this.tenantGreeting?.();return;}
        }
        if(this.room===MOONPOOL&&this.bankRun){
          if(this.onParry&&canParry(this.bankRun,this.session.position)&&this.caveArt?.hitsClasp(pos)){
            this.onParry();return;
          }
          const target=bankTap(this.bankRun,this.session.position,to);
          if(!this.session.walk(target))this.onWalkFailure?.();
          return;
        }
        if(this.room==='trail'&&this.moleRun){
          const feet=this.moleRun.feet;
          if(this.onStomp&&Math.hypot(to.x-feet.x,to.y+.65-feet.y)<.78){this.onStomp();return;}
          if(!this.session.walk(to))this.onWalkFailure?.();
          return;
        }
        if(this.room==='trail'&&this.visitorAnimal?.hit(pos)&&this.onAnimal?.(this.visitorAnimal.id))return;
        if(this.room==='trail'&&this.stumpMole?.hit(pos)&&this.onMole?.())return;
        if(this.room===BRIAR_HOLLOW&&this.goods&&this.onFruit){
          const patch=this.goods.hit(pos);
          if(patch){this.onFruit(patch);return;}
        }
        if(this.room===BRIAR_HOLLOW&&this.briarArt?.hitsBailiff(pos)&&this.onBailiffStrike?.())return;
        if(this.room===BRIAR_HOLLOW&&this.picnicArt&&this.picnicRound){
          const verge=this.picnicArt.scout.path(pos,this.session.position);
          if(verge){
            if(verge.length){
              if(this.session.walkPath(verge)){scoutTap=tap;this.onScoutFlight?.();}
              else this.onWalkFailure?.();
            }
            return;
          }
          const apron=this.picnicArt.skep.approach(pos,this.picnicRound);
          if(apron){
            if(!this.session.walk(apron))this.onWalkFailure?.();
            return;
          }
          const side=this.picnicArt.hit(pos,this.picnicRound);
          if(side!==undefined&&this.tossCake?.(side))return;
        }
        // A release on the moving shell uses the same strike as Space.
        // Leave the ground under its feet and all drag steering available.
        if(this.room==='pumpworks'&&this.hopper?.visible&&this.onHopperStrike&&this.pumpworksState?.()?.fight){
          const body=this.hopper,field=this.pumpworksState(),resident=this.session.position;
          const weapon=field&&equippedFieldWeapon(field),rush=this.pumpworksEncounter?.().hopper;
          // A tap through a distant shell is a movement order. Keep the
          // floor at its feet available for circling even at close quarters.
          const dx=pos.x-body.x,dy=(pos.y-body.y)/body.scaleY;
          const shell=Math.hypot(dx/38,(dy+30)/24)<=1;
          const fin=this.finSide&&Math.hypot((dx-this.finSide*33)/21,(dy+(field?.overtime?23:49))/22)<=1;
          if((shell||fin)&&rush&&rush.phase!=='idle'&&field&&weapon&&fieldReach(weapon,
            Math.hypot(resident.x-rush.feet.x,resident.y-rush.feet.y),field.weaponPractice?.[weapon])==='ready'){
            this.onHopperStrike();return;
          }
        }
        if(isLowerRoom(this.room)&&this.onLowerStrike){
          const hit=shellTap(this.depthsView?.()??null,to);
          if(hit==='strike')this.onLowerStrike();
          if(hit)return;
        }
        if(this.room==='pumpworks'&&(this.pumpworksEncounter?.().hopper.phase??'idle')!=='idle'||isLowerRoom(this.room)&&!!this.depthsView?.()?.enemy){
          if(!this.session.walk(to))this.onWalkFailure?.();
          return;
        }
        if(this.room==='square'){
          const surface=marketTap(this.session.position,to);
          if(surface&&this.onMarketTap){
            this.onMarketTap(surface);
            return;
          }
          const board=pavilionStep(this.session.position,to);
          if(board){
            if(!this.session.walk(board))this.onWalkFailure?.();
            return;
          }
          const now=performance.now(),cast=currentCast(now);
          const step=meadowTap(counterMark(now),this.session.position,to,!cast||cast.age>=MARK_REVEAL_MS);
          if(step){
            if(!this.session.walk(step))this.onWalkFailure?.();
            return;
          }
          // Keep a second tap on a cooling part from walking the player
          // out of the fight. Ground steps and drag controls still take priority.
          if(this.hartInput?.participating()){
            const move=hartContact(7,hartAnchor(this.cameras.main.worldView.top),pos);
            if(move){
              if(!cast&&(this.litHartTargets()&hartParts[move].bit))this.hartInput.contact(move);
              return;
            }
          }
        }
        const label=this.room==='garden'?this.gardenLabels.findIndex(text=>text.alpha>.5&&this.gardenLabelHit(text).contains(pos.x,pos.y)):-1;
        // Caption taps use the same approach/arrival validation as a body tap.
        // They never open a panel or authorize a command from a distance.
        const sign=this.room==='square'?this.commonsSigns.find(s=>pos.x>=s.hit.x&&pos.x<=s.hit.x+s.hit.width&&pos.y>=s.hit.y&&pos.y<=s.hit.y+s.hit.height):undefined;
        const woodland=this.woodlandSigns.find(({label})=>label.alpha>.5&&this.gardenLabelHit(label).contains(pos.x,pos.y));
        const branch=this.orchardLabels.find(({tag})=>tag.label.alpha>.5&&this.gardenLabelHit(tag.label).contains(pos.x,pos.y));
        const table=this.orchardTable?.contains(pos.x,pos.y)||
          this.orchardTableLabel&&this.orchardTableLabel.label.alpha>.5&&this.gardenLabelHit(this.orchardTableLabel.label).contains(pos.x,pos.y);
        const depot=this.depotViews.find(({label,marker})=>label.alpha>.5&&(this.gardenLabelHit(label).contains(pos.x,pos.y)||
          marker.visible&&Phaser.Math.Distance.Squared(pos.x,pos.y,marker.x,marker.y)<9**2));
        const tackle=this.room==='square'&&onTackleTin(pos);
        const target=tackle?'commons-riverwalk':label>=0?this.gardenLabelTargets[label]:depot?.resource??woodland?.id??branch?.stop.id??(table?'commons-orchard':sign?.id);
        const accepted=target?this.session.approach(target):this.session.point(to);
        if(!accepted)this.onWalkFailure?.();
      }
    };
    const canvas = this.game.canvas;
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      // HTML controls and secondary mouse buttons must never start a walk.
      if (!pointer.wasTouch && pointer.downElement===canvas && pointer.button===0 && pointer.leftButtonDown()) pointAt(pointer.x,pointer.y);
    });

    // A finger first touching the glass may be about to swipe, hold or pinch.
    // Keep that gesture separate from a deliberate tap on the playfield.
    const touchSlop = (event:PointerEvent) => touch &&
      Math.hypot(event.clientX-touch.x,event.clientY-touch.y)>12;
    const startTouch = (event:PointerEvent) => {
      if(event.pointerType!=='touch')return;
      if(!event.isPrimary){
        // A second thumb can use the combat controls while the first steers.
        if(!dragSteering||event.target===canvas)cancelTouch();
        return;
      }
      if(event.target!==canvas||this.session.locked||!this.roomReady||this.roomFrame)return;
      // Suppress the compatibility mouse press for this same touch.
      event.preventDefault();
      touch={id:event.pointerId,x:event.clientX,y:event.clientY,at:event.timeStamp,steering:false};
    };
    const moveTouch = (event:PointerEvent) => {
      if(!touch||event.pointerId!==touch.id)return;
      if(!dragSteering){
        if(touchSlop(event))cancelTouch();
        return;
      }
      if(this.session.locked||this.session.room!==this.room){cancelTouch();return;}
      if(!touch.steering&&!touchSlop(event))return;
      if(!touch.steering){
        touch.steering=true;
        this.onSteer?.();
        this.session.stop();
        if(touchRing){
          const bounds=canvas.getBoundingClientRect();
          touchRing.style.left=touch.x-bounds.left+'px';
          touchRing.style.top=touch.y-bounds.top+'px';
          touchRing.hidden=false;
        }
      }
      const x=event.clientX-touch.x,y=event.clientY-touch.y,length=Math.hypot(x,y);
      this.fieldSteering=length>12?{x:x/length,y:y/length}:null;
      if(touchRing){
        const magnitude=Math.min(22,length),scale=length>0?magnitude/length:0;
        touchRing.style.setProperty('--thumb-x',x*scale+'px');
        touchRing.style.setProperty('--thumb-y',y*scale+'px');
      }
    };
    const finishTouch = (event:PointerEvent) => {
      if(!touch||event.pointerId!==touch.id)return;
      const isTap=!touch.steering&&!touchSlop(event)&&event.timeStamp-touch.at<=450;
      cancelTouch();
      if(isTap&&!this.session.locked&&this.session.room===this.room&&
        document.elementFromPoint(event.clientX,event.clientY)===canvas){
        pointAt(this.scale.transformX(event.pageX),this.scale.transformY(event.pageY),event);
      }
    };
    window.addEventListener('pointerdown',startTouch,true);
    window.addEventListener('pointermove',moveTouch,true);
    window.addEventListener('pointerup',finishTouch,true);
    const cancelPointer=(event:PointerEvent)=>{
      if(!dragSteering||touch?.id===event.pointerId)cancelTouch();
    };
    window.addEventListener('pointercancel',cancelPointer,true);
    // A two-line warning can become one line when the other thumb braces.
    // Phaser resizes the canvas in response. Keep the steering thumb anchored
    // in client coordinates unless the actual viewport changes.
    let viewportWidth=window.innerWidth,viewportHeight=window.innerHeight;
    const resizeTouch=()=>{
      const changed=viewportWidth!==window.innerWidth||viewportHeight!==window.innerHeight;
      viewportWidth=window.innerWidth;viewportHeight=window.innerHeight;
      if(changed||!touch?.steering||!touchRing){cancelTouch();return;}
      const bounds=canvas.getBoundingClientRect();
      touchRing.style.left=touch.x-bounds.left+'px';
      touchRing.style.top=touch.y-bounds.top+'px';
    };
    this.scale.on(Phaser.Scale.Events.RESIZE,resizeTouch);
    this.events.once('shutdown',()=>{
      window.removeEventListener('pointerdown',startTouch,true);
      window.removeEventListener('pointermove',moveTouch,true);
      window.removeEventListener('pointerup',finishTouch,true);
      window.removeEventListener('pointercancel',cancelPointer,true);
      this.scale.off(Phaser.Scale.Events.RESIZE,resizeTouch);
      cancelTouch();touchRing?.remove();
    });
    this.crossingTimer?.reveal();
    this.revealRoom();
    this.events.once('shutdown', () => { this.clearHomeOpening();this.reducedMotion.removeEventListener('change',motionChanged);document.removeEventListener('focusin',readingFocus);document.removeEventListener('keydown', onDown); document.removeEventListener('keyup', onUp); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear);document.removeEventListener('freeze', clear);window.removeEventListener('pagehide', clear); });
  }
  private gardenLabelHit(text:Phaser.GameObjects.Text|Phaser.GameObjects.Image){
    const b=text.getBounds(),minimum=44/this.cameras.main.zoom;
    return new Phaser.Geom.Rectangle(b.centerX-Math.max(b.width,minimum)/2,b.centerY-Math.max(b.height,minimum)/2,Math.max(b.width,minimum),Math.max(b.height,minimum));
  }
  private buildingSites:Array<{plotId:string;ownerId:string;ownerName:string;phase:string}>=[];set constructionSites(value:typeof this.buildingSites){if(JSON.stringify(value)===JSON.stringify(this.buildingSites))return;this.buildingSites=value;this.streetDirty=true;}
  private constructionArt:Phaser.GameObjects.Graphics[]=[];
  private yardViews:Phaser.GameObjects.Image[]=[];
  private drawNeighborhood(){
    if(this.room!=='neighborhood'||!this.streetDirty)return;this.streetDirty=false;this.streetWindows=[];for(const v of this.constructionArt)v.destroy();this.constructionArt=[];for(const v of this.yardViews)v.destroy();this.yardViews=[];
    const chimneys:ChimneyAnchor[]=[],birds:BirdAnchor[]=[];
    for(const view of this.streetViews){
      const parcel=PARCELS[view.slot-1],plot=this.streetPlots.find(p=>{const a=addressForPlot(p.id);return a.block===this.districtId&&a.slot===view.slot;});
      const style=plot?gardenFence(plot.id,plot.yard,plot.fenceFinish):undefined;
      view.walk=frontWalk(this,view.slot,view.image.x,view.image.y,style?.finish,view.walk);
      view.plotId=plot?.id??null;view.boundary.setVisible(!!plot);view.gate?.setVisible(!!plot);
      if(plot){const meta=homeExteriorForPlot(plot.id,plot.level,plot.planId),left=parcel.foot.x*TILE-meta.foot.x,top=parcel.foot.y*TILE-meta.foot.y;
        finishHouse(this,meta);
        const {finish,prop}=style!;
        const rails=propertyBorder(this,finish,false),gate=propertyBorder(this,finish,true);
        if(rails&&gate){
          const footprint=plot.planId?contractPlan(plot.planId):parcel.building;
          const sx=footprint.width/6.5,sy=footprint.height/7.5;
          view.boundary.setTexture(rails).setOrigin(.5,260/308).setScale(sx,sy);
          view.gate??=this.add.image(view.image.x,view.image.y,gate).setOrigin(.5,77/94).setDepth(view.image.y+.05);
          view.gate.setTexture(gate).setScale(sx,1).setVisible(true);
        }
        view.image.setTexture(meta.id).setOrigin(meta.foot.x/meta.width,meta.foot.y/meta.height);const o=this.occluders.find(o=>o.image===view.image);if(o){o.x=parcel.foot.x*TILE-(plot.planId?contractPlan(plot.planId).width*TILE/2:104);o.y=parcel.foot.y*TILE;o.width=plot.planId?contractPlan(plot.planId).width*TILE:208;o.height=plot.planId?contractPlan(plot.planId).height*TILE+20:240;}for(const box of meta.lightingWindows)this.streetWindows.push({...box,x:left+box.x,y:top+box.y});
        chimneys.push({plotId:plot.id,slot:view.slot,garden:{x:view.image.x,y:view.image.y,prop},x:left+meta.chimney.x,y:top+meta.chimney.y,depth:parcel.foot.y*TILE+.15});
      }else view.image.setTexture('future-home-site').setOrigin(.5,240/248);
      if(plot?.yard){
        const plan=plot.planId??('legacy-'+homeExteriorForPlot(plot.id,plot.level).id);
        for(const a of yardAnchors(plan)){
          const prop=plot.yard[a.slot];
          if(!prop||!isYardProp(prop))continue;
          const art=YARD_ART[prop],key=prop==='letterbox'?'letterbox-'+(plot.letterboxMotif??'leaf')+'-closed':art.art;
          // Front planters and post boxes were smaller than the surrounding
          // flowers. Keep the foot fixed and leave the tighter side slots alone.
          const size=a.slot.startsWith('front-')?(prop==='planter'?1.8:prop==='letterbox'?1.4:1):1;
          const y=(parcel.lot.y+a.y)*TILE;
          const v=this.add.image((parcel.lot.x+a.x)*TILE,y,key)
            .setDisplaySize(art.width*TILE*size,art.height*TILE*size)
            .setOrigin(.5,1).setDepth(Math.max(y,parcel.foot.y*TILE+.3));
          this.yardViews.push(v);
        }
      }
      if(plot?.birdBox){
        const x=(parcel.foot.x+1.7)*TILE,y=(parcel.foot.y+.16)*TILE;
        const birdBox=this.add.image(x,y,'yard-alder-bird-box').setOrigin(.5,1).setDisplaySize(32,37).setDepth(y+.2);
        this.yardViews.push(birdBox);
        birds.push({plotId:plot.id,slot:view.slot,x:x-3,y:y-33,depth:y+.3});
      }
      const construction=this.buildingSites.find(b=>{const a=addressForPlot(b.plotId);return a.block===this.districtId&&a.slot===view.slot;});
      if(construction){
        const x=parcel.foot.x*TILE,y=parcel.foot.y*TILE;
        const notice=this.add.graphics().setDepth(y+.4);
        drawHouseConstruction(notice,x,y,construction.phase==='ready',!!plot);
        this.constructionArt.push(notice);
      }
      const owner=plot?.ownerName??construction?.ownerName??'Resident';
      const person=plot||construction?(owner.length>22?owner.slice(0,21)+'…':owner):'Future home site';
      const work=construction?'\n'+constructionPhaseLabel(construction.phase)+(plot?' · home open':''):'';
      view.label.setText(parcel.number+' '+parcel.street+'\n'+person+work);
    }
    this.residentialLife?.replace(chimneys,birds);this.sky?.setWindows(this.streetWindows);
  }
  visualState(){const camera=this.cameras.main;return {
    mossbank:{
      worker:this.mossbankWren?.texture.key??null,
      ripples:this.mossbankRipples.filter(ripple=>ripple.image.visible).map(ripple=>({x:ripple.image.x,y:ripple.image.y})),
    },
    valleyGraft:this.graftTree?.visible?this.graftTree.texture.key:null,
    valleyCanopy:!!this.valleyCanopy?.visible,
    companion:this.follower?.snapshot()??null,
    borrowedTool:this.pack?.carriedTool??null,footfalls:this.footfalls?.snapshot(),ciderTray:this.ciderTray?.metrics()??null,
    marketBunting:!!this.marketBunting?.visible,guildCloth:!!this.guildCloth?.visible&&this.guildCloth.alpha>0,
    cafeFront:this.cafeFront?.metrics()??null,
    paperDuck:!!this.paperDuckView?.visible,
    pavilion:{harmony:this.harmony.held,active:this.picnicSong.active,played:this.picnicSong.played,perched:!!this.printGuest?.visible},
    floweringBranches:[...this.harvestCrowns].filter(([,image])=>image.texture.key===blossom).map(([id])=>id),
    packingCart:this.orchardTable?.stage,
    orchardKeeper:this.orchardKeeper?{x:this.orchardKeeper.actor.x,y:this.orchardKeeper.actor.y,frame:this.orchardKeeper.actor.frame.name}:null,
    fieldLantern:this.lantern?.visible===true&&this.lanternGlow?.visible===true,
    homeOpening:{active:!!this.homeKey,count:this.homeOpeningCount,motion:!!this.homeKey&&!this.reducedMotion.matches},
    fieldLanternTexture:this.lantern?.visible?this.lantern.texture.key:null,
    depthsChestLabels:this.depthsArt?.chestLabels()??[],
    depthsChestReward:this.depthsArt?.chestReward()??null,
    depthsBraceActive:this.depthsArt?.braceActive()??false,
    depthsResidentMark:this.depthsArt?.residentMarkActive()??false,
    depthsGroundActive:this.depthsArt?.groundActive()??false,
    depthsMitePose:this.depthsArt?.miteAppearance()??null,
    depthsStrikeMark:this.depthsArt?.strikeMarkVisible()??false,
    depthsWaterLight:this.depthsArt?.waterLightState()??null,
    brassStuds:!!this.bridgeStuds&&this.litStud!==-2,
    practiceSign:this.practiceSign&&this.actor?{
      sign:this.practiceSign.getBounds(),resident:this.actor.getBounds(),rack:this.practiceRack?.alpha,
    }:null,
    lostPropertySign:this.lostPropertySign&&this.actor?{
      sign:this.lostPropertySign.getBounds(),resident:this.actor.getBounds(),
    }:null,
    engraved:this.engraving?.visible?this.engraving.texture.key:null,
    fieldArmorArt:this.fieldVest?.visible===true?this.fieldVest.texture.key:null,
    fieldArmorWearArt:this.vestWear?.visible===true?this.vestWearKey:null,
    peerArmor:[...this.residentViews].flatMap(([id,view])=>view.armor?.visible?[{id,texture:view.armor.texture.key}]:[]),
    fieldArmorFrame:this.fieldVest?.visible===true?{name:this.fieldVest.frame.name,width:this.fieldVest.frame.width}:null,
    fieldEquipment:{vest:this.fieldVest?.visible===true,blade:this.fieldBlade?.visible===true,kerchief:this.fieldKerchief?.ink.visible===true?this.fieldKerchief.key:null},
    wornBoots:{own:this.bootLayer?.visible?this.bootLayer.frame.name:null,
      peers:[...this.residentViews].flatMap(([id,view])=>view.boots?.visible?[{id,frame:view.boots.frame.name}]:[])},
    wornGloves:{own:this.gloveLayer?.visible?this.gloveLayer.texture.key:null,
      peers:[...this.residentViews].flatMap(([id,view])=>view.gloves?.visible?[{id,texture:view.gloves.texture.key}]:[])},
    wornTrousers:{own:this.trousersLayer?.visible?this.trousersLayer.texture.key:null,
      peers:[...this.residentViews].flatMap(([id,view])=>view.trousers?.visible?[{id,texture:view.trousers.texture.key}]:[])},
    wornShirts:{own:this.shirtLayer?.visible?this.shirtLayer.frame.name:null,
      peers:[...this.residentViews].flatMap(([id,view])=>view.shirt?.visible?[{id,frame:view.shirt.frame.name}]:[])},
    pikePracticeBand:this.practiceBandWeapon==='pike',
    hartTargets:this.room==='square'?this.litHartTargets():0,
    townActors:this.townfolk.map(({id,hands})=>({id,facing:hands.facing,attentive:hands.attentive})),
    residentHeights:{player:this.actor?.displayHeight,locals:this.townfolk.map(({image})=>image.displayHeight)},
    hopperFlight:this.hopper?.visible&&this.hopperShadow?.visible?{
      lift:this.hopperShadow.y+3-this.hopper.y,shade:this.hopperShadow.scaleX,
      floorX:this.hopperShadow.x,floorY:this.hopperShadow.y+3,bodyHeight:this.hopper.scaleY,
    }:null,
    pumpSealReady:this.pumpDrive?.sealReady??false,
    pumpAngle:this.pumpDrive?.angle??null,spring:this.well?this.spring:null,
    hopperPose:this.hopper?.visible?Number(this.hopper.frame.name):null,
    practiceBandWeapon:this.practiceBandWeapon,
    practiceBandReach:this.practiceBandReach,
    wornWaterlinePins:{own:this.localPin?.visible===true,peers:[...this.residentViews].flatMap(([id,view])=>view.pin?.visible?[id]:[])},
    wornStormglass:{own:this.localStormglass?.visible===true,peers:[...this.residentViews].flatMap(([id,view])=>view.stormglass?.visible?[id]:[])},
    timekeepers:this.timekeepers.map(({hands,minute})=>({x:hands.x,y:hands.y,minute})),
    wornRepeaters:{own:this.localRepeater?.visible===true,peers:[...this.residentViews].flatMap(([id,view])=>view.repeater?.visible?[id]:[])},
    wornPikes:{own:this.localPike?.visible===true,peers:[...this.residentViews].flatMap(([id,view])=>view.pike?.visible?[id]:[])},
    wornMauls:{own:this.localMaul?.visible===true,peers:[...this.residentViews].flatMap(([id,view])=>view.maul?.visible?[id]:[])},
    wornBucklers:{own:this.localBuckler?.visible===true,peers:[...this.residentViews].flatMap(([id,view])=>view.buckler?.visible?[id]:[])},
    wornCapes:{own:this.localRainCape?.shoulder.visible?this.localRainCape.shoulder.texture.key:null,
      peers:[...this.residentViews].filter(([,view])=>view.cape?.shoulder.visible).map(([id,view])=>({id,texture:view.cape!.shoulder.texture.key}))},
    wornCoats:{own:this.localWorkshopCoat?.ink.visible?this.localWorkshopCoat.key:null,
      peers:[...this.residentViews].filter(([,view])=>view.coat?.ink.visible).map(([id,view])=>({id,appearance:view.coat!.key}))},
    wornCloth:{own:this.peerLocalKerchief?.ink.visible?this.peerLocalKerchief.key:null,
      peers:[...this.residentViews].filter(([,view])=>view.kerchief?.ink.visible).map(([id,view])=>({id,appearance:view.kerchief!.key}))},
    nearbySpeech:[...this.speechLabels].map(([id,{label}])=>({id,bounds:label.getBounds()})),
    workDial:this.workOwl?.progress??-1,
    squareGroundReady:this.textures.exists('variety-town-terrain'),
    briarVotes:this.briarArt?.jury.votes,briarProof:this.briarArt?.proofState,
    briarWreath:!!this.briarGarland?.visible,
    sealVisitor:this.coast?.visiting,quayGulls:this.gulls?.state,
    bluffReady:this.textures.exists('post-bluff'),
    plotMarker:this.plotMarker?.visible?this.plotMarker.texture.key:null,
    gardenReady:this.textures.exists('joinery-garden'),releasedPaint:this.releasedPaint,
    ford:this.ford?.activity,
    beltLens:this.travelLens,postmark:this.postmark,
    lampTrail:this.moths?.cut??null,
    millPaint:['pumpworks-sidelight','pumpworks-millpond'].filter(key=>this.textures.exists(key)).length,
    cavePaint:['moonpool-basalt','moonpool-basin'].filter(key=>this.textures.exists(key)).length,
    trailPaint:['inkwood-ridge','inkwood-verge'].filter(key=>this.textures.exists(key)).length,
    saltGlass:this.sunrise?.visible??false,benchMark:this.benchTray?.visibleMark??0,landingOffset:this.landingOffset,crossing:this.lastCrossing??null,doorOpening:this.thresholds.reduce((v,d)=>Math.max(v,d.opening),0),
    gardenFlowers:this.borderFlowers.length,wrenBed:this.gardenWren?.bed??null,guideInk:this.leafTrail?.kind??null,ram:this.ram??null,sheep:this.sheep,hoof:this.ramWalk?.spot??null,ramFree:this.ramFree,ivo:this.ivo,homeSong:this.hung,sounding:this.sounding,volley:this.volley??null,moleRun:this.moleRun??null,bankRun:this.bankRun??null,carryingPearl:!!this.pearlCase?.visible,tidePin:!!this.tideBrooch?.visible,starPin:this.starPin&&!!this.tideBrooch?.visible,sash:this.sashView?.visible?this.sash:0,
    fineRug:!!this.rugTrim?.visible,steering:!!this.fieldSteering,waveFrame:gestureFrame(this.actor),
    peerWaveFrames:[...this.residentViews.values()].map(view=>gestureFrame(view.image)).filter(frame=>frame>=0),
    waving:this.localWaveLabel?.visible===true,peerWaves:[...this.residentViews].filter(([,view])=>view.label.text.startsWith('Waves hello!\n')).map(([id])=>id),peerMotion:[...this.residentViews].map(([id,{motion,headwear}])=>({id,position:{...motion.position},facing:motion.facing,frame:motion.frame,hat:headwear?.visible?Number(headwear.frame.name):null,walking:motion.walking})),peerHeadwear:[...this.residentViews].filter(([,view])=>view.headwear?.visible).map(([id,view])=>({id,texture:view.headwear!.texture.key})),resting:!!this.bedPose?.visible,headwear:this.headwearLayer?.visible?{texture:this.headwearLayer.texture.key,frame:this.headwearLayer.frame.name,x:this.headwearLayer.x,y:this.headwearLayer.y}:null,canopyTransformWrites:this.canopyTransformWrites,glasshouse:this.glasshouseView?.texture.key??null,glasshouseOpening:{active:this.glasshouseGlint?.visible??false,count:this.glasshouseOpeningCount},inkwoodClock:this.forestClock?.visible?this.clockModel:null,petalStep:this.flowers?.openness??0,lampFlowers:this.flowers?.visible??'none',moonLamp:this.lamp?.visible?this.lamp.texture.key:null,postMoth:!!this.stamp,postPerch:this.stamp?.perch,stampBag:this.stamp?this.stampBag:null,scouting:!!this.stamp?.scouting,teaTin:this.teaCase?.visible?this.teaState?.active:null,printTrim:this.trimId,planterTenant:this.tenant?.spot??null,workshopPrint:this.workshopPrintFrame?.visible?this.workshopPrint:null,sewingTable:{phase:this.sewingPhase,caption:this.sewingTableTag?.text??null},ordinaryBench:{caption:this.benchCard?.text??null,phase:this.benchPhase,recipe:this.benchRecipe,piece:this.benchPiece?.visible?this.benchPiece.texture.key:null},walkTarget:this.walkMark?.visible?{x:this.walkMark.x/TILE-.5,y:this.walkMark.y/TILE-.5}:null,commons:{signs:this.commonsSigns,life:this.commonsLife?.snapshot()??null,framing:this.room==='square'?commonsFrame(this.session.position,camera.width/camera.zoom,camera.height/camera.zoom):null,shelters:this.occluders.filter(o=>o.image instanceof Phaser.GameObjects.Graphics||!!o.stall).map(o=>({alpha:o.image.alpha,x:o.x,y:o.y,width:o.width,height:o.height}))},camera:{zoom:camera.zoom,scrollX:camera.scrollX,scrollY:camera.scrollY,worldView:{x:camera.worldView.x,y:camera.worldView.y,width:camera.worldView.width,height:camera.worldView.height},matrix:Array.from(camera.matrixCombined.matrix).slice(0,6)},neighborhood:{yardItems:this.yardViews.map(v=>({texture:v.texture.key,depth:v.depth,bounds:v.getBounds()})),districtId:this.districtId??null,life:this.residentialLife?.snapshot()??null,windows:this.streetWindows.map(w=>({...w})),sites:this.streetViews.map(v=>({slot:v.slot,plotId:v.plotId,texture:v.image.texture.key,label:v.label.text,bounds:v.image.getBounds(),labelBounds:v.label.getBounds()}))},depots:this.depotViews.map(d=>({stock:d.stock.visibleStock,resource:d.resource,key:d.image.texture.key,depth:d.image.depth,bounds:d.image.getBounds(),labelBounds:d.label.getBounds(),labelAlpha:d.label.alpha,label:d.label.text,needed:d.marker.visible})),letterboxes:this.decorationViews.filter((v):v is Phaser.GameObjects.Image=>v instanceof Phaser.GameObjects.Image&&v.texture.key.startsWith('letterbox-')).map(v=>v.texture.key),carpentry:{pineTextures:this.pineViews.map(v=>v.image.texture.key),rackTexture:this.rackView?.texture.key??null,noticeboardTexture:this.noticeboardView?.texture.key??null,equipped:this.carpentryState?.()?.saw.equipped??false,lastAction:this.lastCarpentryAction,action:this.carpentryMotion?.action??null},garden:{room:this.room,lastAction:this.lastGardenAction,harvestLampX:this.harvestLamps.map(v=>v.x),bedTextures:this.gardenViews.map(v=>v.texture.key),bedFeet:this.gardenViews.map(v=>({x:v.x,y:v.y})),labels:this.gardenLabels.map((v,i)=>({text:v.text,target:this.gardenLabelTargets[i],bounds:v.getBounds(),hitBounds:this.gardenLabelHit(v)})),action:this.gardenMotion?.action??null,actorTexture:this.actor?.texture.key??null,blooms:this.welcomeBed?.count??0,bee:this.welcomeBed?.visitor??false,welcomeTexture:this.gardenWelcomeView?.texture.key??null},bridge:{ceremony:!!this.bridgeRibbon?.visible,phase:this.bridgePhase??(this.bridgeRestored?'open':'collecting'),texture:this.bridgeView?.texture.key??null,readyAt:this.bridgeReadyAt},home:{windowsillPlant:this.windowsillView?.visible?this.windowsillPlant:null,windowsillStriped:this.windowsillView?.visible&&this.windowsillStriped,keepsakeVisible:!!this.keepsakeFrames.entry?.root.visible,keepsakeTexture:this.keepsakeFrames.entry?.root.visible?this.keepsakeFrames.entry.art.texture.key:null,workroomKeepsakeTexture:this.keepsakeFrames.workroom?.root.visible?this.keepsakeFrames.workroom.art.texture.key:null,pennantVisible:this.pennantView?.visible??false,pennantTexture:this.pennantView?.texture.key??null,pennantPosition:this.pennantView?{x:this.pennantView.x,y:this.pennantView.y}:null,room:this.room,plotId:this.loadedHomePlotId??null,ownerName:this.homeOwnerName,level:this.homeLevel,decorations:this.room.startsWith('home')&&this.decorations?this.decorations():null,interiorTexture:this.room.startsWith('home')?this.loadedInteriorKey:null,furniture:this.decorationViews.map(view=>({texture:view.texture.key,x:view.x,y:view.y,alpha:view.alpha}))},facing:this.facing,frame:this.frame,anchor:ART.actorAnchor,scale:ART.actorScale,variety:{actorId:residentArt(this.residentId),actorTexture:this.actor?.texture?.key??null,actorFrame:this.actor?.frame?.name??null,actorDensity:this.travelerDensity,actorSize:{width:(this.actor?.width??0)/this.travelerDensity,height:(this.actor?.height??0)/this.travelerDensity},residentFramesReady:!!this.actor&&RESIDENT_IDS.every(id=>this.textures.get('variety-resident-'+id).has('27')),treeKinds:(this.room==='square'||this.room==='neighborhood')?[...TREE_KINDS]:[],buildingKinds:this.room==='square'?[...BUILDING_KINDS]:[],ambient:{enabled:this.ambientEnabled,canopies:this.canopies.map(c=>({key:c.key,rotation:c.image.rotation,offsetX:c.image.x-c.baseX})),steam:{alpha:this.steam?.alpha??0,y:this.steam?this.steam.y-this.steamBaseY:0},gestureOffset:this.gestureOffset}}};}
  private paintOrchardKeeper(){
    const keeper=this.orchardKeeper;
    if(!keeper)return;
    const {point,facing,frame}=orchardKeeperPose(this.ambientMs,this.ambientEnabled);
    const x=(point.x+.5)*TILE,y=(point.y+.5)*TILE,pose=residentFrame(facing,frame);
    if(keeper.actor.x!==x||keeper.actor.y!==y)keeper.actor.setPosition(x,y).setDepth(y);
    if(String(keeper.actor.frame.name)!==String(pose))keeper.actor.setFrame(pose);
    const hand=x+(facing==='west'?-9:11);
    if(keeper.basket.x!==hand||keeper.basket.y!==y-19)keeper.basket.setPosition(hand,y-19).setDepth(y+.3);
    if(keeper.tag.x!==x||keeper.tag.y!==y-61)keeper.tag.setPosition(x,y-61).setDepth(y+1);
    const see=Phaser.Math.Distance.Squared(x,y,this.actor?.x??0,this.actor?.y??0)<145**2;
    if(keeper.tag.visible!==see)keeper.tag.setVisible(see);
  }

  private updateAmbient(delta:number){
    this.ambientEnabled=!document.hidden&&!this.reducedMotion.matches;
    this.sky?.motion(0,this.ambientEnabled);
    if(this.ambientEnabled)this.ambientMs+=cosmeticStep(delta);
    if(this.welcomeBed?.visitor&&this.cameras.main.worldView.contains(24.5*TILE,35.5*TILE))
      this.welcomeBed.pose(this.ambientMs,this.ambientEnabled);
    this.paintOrchardKeeper();
    const cider=this.ciderTray;
    if(cider?.animating)cider.update(this.ambientEnabled,cider.inView(this.cameras.main.worldView));
    this.riverCrewArt?.paint(this.riverCrewHold,this.skyNow());
    const minute=this.sky?.minuteOfDay()??720;
    this.recital?.update(this.picnicSong,this.ambientMs,this.ambientEnabled,this.harmony.held);
    if(this.printGuest){
      const visiting=this.picnicLearned&&this.workshopPrint==='pond'&&!!this.workshopPrintFrame?.visible;
      this.printGuest.setVisible(visiting);
      if(visiting)this.printGuest.setRotation(this.ambientEnabled?.07*Math.sin(this.ambientMs*.004):0);
    }
    this.goods?.visit(this.ambientMs,this.ambientEnabled);
    this.flowers?.update((this.session.position.x+.5)*TILE,(this.session.position.y+.5)*TILE,this.ambientEnabled);
    this.lampLight?.update(this.ambientMs,this.ambientEnabled,minute);
    this.paintPaperDuck();
    if(this.room==='trail'){
      this.ford?.update(this.ambientMs,this.ambientEnabled,this.cameras.main.worldView.bottom,this.actor.x,this.actor.y);
      if(this.leafTrail&&this.leafTrail.kind!==this.guideInk){
        this.leafTrail.destroy();this.leafTrail=undefined;
      }
      if(this.guideInk)this.leafTrail??=new LeafTrail(this,this.guideInk,this.session.position);
      this.leafTrail?.update(this.ambientMs,this.ambientEnabled);
      if(this.moleRun){
        this.moleArt??=new MoleDig(this);
        this.moleArt.paint(this.moleRun,this.session.position,this.ambientMs,this.ambientEnabled);
      }else if(this.moleArt){this.moleArt.destroy();this.moleArt=undefined;}
      if(this.moleAtStump&&!this.moleRun){
        this.stumpMole??=new StumpMole(this,TRAIL_ART.landmarks.trailhead.point);
        this.stumpMole.update(this.ambientMs,this.ambientEnabled);
      }else if(this.stumpMole){this.stumpMole.destroy();this.stumpMole=undefined;}
      const id=this.trackedAnimal;
      if(this.visitorAnimal&&this.visitorAnimal.id!==id){
        this.visitorAnimal.destroy();this.visitorAnimal=undefined;
      }
      if(id)this.visitorAnimal??=new TrailWildlife(this,id,TRAIL_ART.landmarks[sightings[id].site].point);
      this.visitorAnimal?.update(this.ambientMs,this.ambientEnabled);
    }
    const bat=this.nightCourier;
    if(bat){
      const x=(ECHO_CLEFT.point.x-.55)*TILE,y=ECHO_CLEFT.point.y*TILE-95;
      const cycle=this.ambientMs%9600;
      const flying=this.ambientEnabled&&(minute<360||minute>=1080)&&cycle<4200
        &&this.cameras.main.worldView.contains(x,y);
      // Ease out from the roost and settle on the same tuft, even after a long pause.
      const t=flying?cycle/4200:0,lift=Math.sin(Math.PI*t)**2;
      const pose=flying?['1','2','3','2'][Math.floor(cycle/110)%4]:'0';
      if(bat.frame.name!==pose)bat.setFrame(pose);
      const left=x-67*lift,top=y-lift*(3+9*Math.sin(2*Math.PI*t)+3*Math.sin(cycle*Math.PI/220));
      if(bat.x!==left||bat.y!==top)bat.setPosition(left,top);
    }
    this.residentialLife?.update(this.ambientMs,this.ambientEnabled&&this.room==='neighborhood',
      this.room==='neighborhood'&&!document.hidden&&minute>=360&&minute<1140,this.session.position,this.sky?.gardenLights()??0);
    this.moths?.update(this.ambientMs,this.ambientEnabled);
    this.commonsLife?.update(this.ambientMs,this.ambientEnabled,this.cameras.main.worldView,this.session.locked?undefined:this.session.position,this.travelLens,this.postmark,this.hartInput?.targets()??0);
    this.commonsLife?.showRiverFloat(this.riverCast,this.cameras.main.worldView,this.ambientMs,this.ambientEnabled,this.riverCast?this.riverNow():0);
    if(this.room==='square'||this.room==='hidden-valley'){
      const camera=this.cameras.main;
      const frame=this.room==='square'?commonsFrame(this.session.position,camera.width/camera.zoom,camera.height/camera.zoom):valleyFollow(this.session.position,camera.width/camera.zoom,camera.height/camera.zoom);
      camera.setFollowOffset(frame.x,frame.y+this.landingOffset*.5);
    }
    const camera=this.cameras.main,visible=(x:number,y:number)=>x>camera.worldView.left-120&&x<camera.worldView.right+120&&y>camera.worldView.top-160&&y<camera.worldView.bottom+120;
    if(this.forgeGlow){
      const ember=this.forgeGlow,working=this.pumpworksState?.()?.forge?.phase==='working';
      const show=working&&visible(ember.x,ember.y);
      if(ember.visible!==show)ember.setVisible(show);
      if(show)ember.setAlpha(this.ambientEnabled?.18+.09*Math.sin(this.ambientMs/280):.18);
    }
    if(this.coast){
      // A small lead toward the shop keeps Iona above the bells and clear
      // of the return control as we step onto the sand. No zoom on arrival.
      const view=this.cameras.main;
      const headroom=Math.min(36,Math.max(0,view.height/view.zoom-320)*.53);
      // Ease the bells into frame on both outer spots. Limit the lead
      // to keep a manual walker in view beyond the seating area.
      const approach=Math.max(0,Math.min(1,(this.session.position.y-12)/2));
      const dx=this.session.position.x-BEACH.point.x;
      const lead=Math.max(0,Math.min(1,(5-Math.abs(dx))/2.5));
      view.setFollowOffset(dx*TILE*lead*approach*.8,headroom*approach);
      this.coast.update(this.ambientMs,this.ambientEnabled,this.waveTime(),this.session.position,this.onShoreNote);
    }
    for(const ripple of this.mossbankRipples){
      const active=this.ambientEnabled&&visible(ripple.image.x,ripple.y);
      if(ripple.image.visible!==active)ripple.image.setVisible(active);
      if(active){
        const phase=(this.ambientMs/ripple.period+ripple.offset)%1;
        ripple.image.setY(ripple.y+phase*ripple.travel).setAlpha(Math.sin(Math.PI*phase)*ripple.strength);
      }
    }
    // Keep canopy quads axis-aligned: software rendering clipped rotated SVG quads in CI.
    let transformWrites=0;
    for(const canopy of this.canopies){
      const active=this.ambientEnabled&&visible(canopy.baseX,canopy.image.y);
      const x=canopy.baseX+(active?ambientPose(this.ambientMs,true,canopy.phase).canopyX:0);
      if(canopy.image.rotation!==0){canopy.image.setRotation(0);transformWrites++;}
      if(canopy.image.x!==x){canopy.image.setX(x);transformWrites++;}
    }
    this.canopyTransformWrites=transformWrites;
    const pose=ambientPose(this.ambientMs,this.ambientEnabled);this.gestureOffset=pose.gesture;
    if(this.steam){const active=this.ambientEnabled&&visible(this.steam.x,this.steamBaseY);this.steam.setAlpha(active?pose.steamAlpha:0).setY(this.steamBaseY+(active?pose.steamY:0));}
    for(const {label,x,y} of this.surveyLabels){
      const show=Phaser.Math.Distance.Squared(x,y,this.actor.x,this.actor.y)<100**2;
      if(label.visible!==show)label.setVisible(show);
    }
    for(const [index,person] of this.townfolk.entries()){
      const {image}=person;
      const onScreen=visible(image.x,image.y);
      if(onScreen)person.hands.update(this.actor.x,this.actor.y,this.ambientMs,this.ambientEnabled);
      const p=ambientPose(this.ambientMs,this.ambientEnabled&&onScreen,index*1.7);
      // The standing scale already includes the SVG raster density.
      // A gesture only changes height, including after returning indoors.
      const height=(ART.actorScale+p.gesture*.004)/this.travelerDensity;
      if(image.scaleY!==height)image.scaleY=height;
      // Nearby names are positioned together after peer motion is sampled.
    }
  }
  private placeHandProp(image:Phaser.GameObjects.Image|undefined,x:number,y:number,depth:number,flipped:boolean){
    if(!image)return;
    if(image.x!==x||image.y!==y)image.setPosition(x,y);
    if(image.depth!==depth)image.setDepth(depth);
    if(image.flipX!==flipped)image.setFlipX(flipped);
  }
  consumeStep?:(ms:number)=>{ms:number;direction:Point;distance:number}|null;
  samplePad?:(blocked:boolean)=>Point|undefined;
  private padDirection?:Point;
  travelDirection(){
    const pressed = (...keys: string[]) => keys.some(key => this.keys.has(key));
    return this.fieldSteering??this.padDirection??{
      x: Number(pressed('ArrowRight', 'd')) - Number(pressed('ArrowLeft', 'a')),
      y: Number(pressed('ArrowDown', 's')) - Number(pressed('ArrowUp', 'w'))
    };
  }
  update(time: number, delta: number) {
    if(this.needsRoomReload()){
      this.startNextRoom();
      return;
    }
    // Poll once per visible game frame. Queries by the movement budget
    // must never consume a second button edge or open a second panel.
    this.padDirection=this.samplePad?.(this.movementReset||this.session.locked||
      !!this.fieldSteering||this.keys.size>0);
    if(this.needsRoomReload())return;
    const direction=this.travelDirection();
    if (this.session.locked) this.keys.clear();
    const before={...this.session.position};
    // Phaser smooths/replaces delayed deltas; visible walking follows bounded real elapsed time.
    // Reuse the existing <=50ms collision-safe domain steps, never offline catch-up.
    for(const step of movementFrameSteps(this.game.loop.rawDelta,!document.hidden,this.movementReset)){
      const budget=this.movementBudget?.()??Infinity;
      const allowedMs=budget>0.00001?Math.min(step,budget/WALK_SPEED*1000):0;
      const prior={...this.session.position};
      const stride=this.room==='pumpworks'&&!this.session.locked&&budget===Infinity?this.consumeStep?.(allowedMs):null;
      if(stride){
        // Same collision and path cancellation as walking, even on a slow frame.
        let movementMs=stride.distance/WALK_SPEED*1000;
        while(movementMs>0){this.session.tick(Math.min(50,movementMs),stride.direction);movementMs-=50;}
      }
      if(!stride||stride.ms<allowedMs)this.session.tick(allowedMs-(stride?.ms??0),direction);
      this.onMovement?.(Math.hypot(this.session.position.x-prior.x,this.session.position.y-prior.y));
    }
    this.movementReset=document.hidden;
    if(this.onBridgeStep&&this.bridgeRestored&&!this.session.locked&&!document.hidden&&this.roomReady){
      const id=bridgeStride(this.room,this.session.position,direction);
      if(id&&this.session.nearby()?.id===id){
        this.onBridgeStep(id);
        if(this.needsRoomReload()){this.startNextRoom();return;}
      }
    }
    this.paintWalkMark();
    for(const {resource,marker,label,stock} of this.depotViews){
      const remaining=this.depotStock?.(resource);
      if(remaining!==undefined)stock.show(remaining);
      const needed=remaining!==0&&this.starterDepot?.(resource)===true;
      if(marker.visible===needed)continue;
      marker.setVisible(needed);
      label.setColor(needed?'#362613':'#fff4d7').setBackgroundColor(needed?'#ffda89':'#1b4138');
    }
    this.paintOrdinaryBench();
    this.paintSewingTable();
    this.paintOrchardTags();
    if(this.yard){
      const active=!!this.pumpworksState?.()?.reported;
      this.yard.paint(this.session.position,active,this.ambientMs,this.ambientEnabled);
      this.well?.paint(this.spring,active,this.ambientMs,this.ambientEnabled,this.session.position,this.ramFree);
    }
    this.cartBells?.paint(this.ivo,this.ambientMs,this.ambientEnabled,this.session.position);
    if(this.chimes){
      const beat=Math.floor((performance.now()-this.chimeAt-190)/230);
      const active=this.ambientEnabled&&beat>=0&&beat<4?beat:-1;
      if(this.hung!==this.homeSong||this.sounding!==active){
        this.hung=this.homeSong;this.sounding=active;
        workshopSong(this.chimes,this.hung,active);
      }
      const near=Math.abs(this.session.position.x-11.75)<1.62&&Math.abs(this.session.position.y-12.6)<1.04;
      const alpha=near?.23:1;
      if(this.chimes.alpha!==alpha)this.chimes.setAlpha(alpha);
    }
    if(this.room==='square'&&this.session.hasLodging&&this.ramFree&&!this.ram&&!this.volley){
      this.ramWalk??=new BellSheep(this);
      this.ramWalk.paint(this.session.position,this.sheep,this.picnicSong,this.ambientMs,this.ambientEnabled,this.coastalFriend?.()!=null);
    }else if(this.ramWalk){this.ramWalk.destroy();this.ramWalk=undefined;}
    if(this.ram){
      this.ramArt??=new HydraulicRam(this);
      this.ramArt.paint(this.ram,this.session.position,this.ambientEnabled);
    }else if(this.ramArt){this.ramArt.destroy();this.ramArt=undefined;
    }
    if(this.volley){
      this.fruitArt??=new OrchardBat(this);
      this.fruitArt.paint(this.volley,this.session.position,this.ambientMs,this.ambientEnabled);
    }else if(this.fruitArt){this.fruitArt.destroy();this.fruitArt=undefined;}
    const dx=this.session.position.x-before.x,dy=this.session.position.y-before.y;
    const moving=Math.hypot(dx,dy)>.00001;
    if(this.room==='trail'&&this.visitorAnimal){
      if(moving)this.visitorAnimal.notice(this.session.position,this.ambientMs,time);
      if(this.visitorAnimal.callDue(time)&&!this.session.locked&&!document.hidden)this.onAnimalCall?.(this.visitorAnimal.id);
    }
    if(moving)this.travelled+=Math.hypot(dx,dy)*TILE;
    this.facing=facingFor(dx,dy,this.facing);
    const duel=this.briarArt?this.briarView?.():null;
    const duelNow=duel?this.briarNow():0;
    if(duel)this.facing=hollowFacing(this.facing,moving,duel.field,duelNow);
    if(!moving&&this.room==='pumpworks'){
      const encounter=this.pumpworksEncounter?.();
      const draw=encounter?.draw;
      const attack=encounter?.sweep??encounter?.shot??encounter?.pulse;
      const aim=draw?(draw.practice?PRACTICE_BELL:encounter?.hopper.feet):attack?.to;
      if(aim)this.facing=facingFor(aim.x-this.session.position.x,aim.y-this.session.position.y,this.facing);
    }
    const reduced=this.reducedMotion.matches;
    if(this.workOwl&&this.workshopFront){
      const audible=!document.hidden&&!this.session.locked;
      const ring=this.workOwl.update(this.ordinaryJob?.()??null,this.gardenNow(),delta,audible&&!reduced,this.workshopFront.alpha);
      if(ring)this.workshopFinished?.(audible&&Math.hypot(this.session.position.x-19.5,this.session.position.y-22)<7);
    }
    if(this.gulls&&!document.hidden&&!this.session.locked){
      if(this.gulls.update(this.ambientMs,this.session.position,moving,this.ambientEnabled))this.onFlock?.();
    }
    this.trimScenery(time);
    if(this.room==='workshop'&&!this.squareExitPrepared&&moving&&!document.hidden&&headingOutside(this.session.position,dy)){
      // One attempt per visit. Ordinary preload owns retries after failure.
      this.squareExitPrepared=true;
      this.warmApproach(squareApproach);
    }
    if(this.room==='square'&&this.bridgeRestored&&!this.trailReady&&!document.hidden&&
       headingToBridge(this.session.position,dx,dy,WALK_SPEED)){
      if(!this.trailQueue)this.cancelInkwoodPreview=inkwoodPreview(this);
      const queue=this.trailQueue??=approachArt(this.session.hasLodging);
      // Prioritize the ground, then landmarks and buildings. Limit the
      // speculative queue, even if a poor connection stalls every request.
      if(queue.length){
        if(this.warming.size<3)this.warmApproach(queue.splice(0,1));
      }else this.trailReady=prepareCrowns(this);
    }
    for(const door of this.thresholds){
      if(this.arrival&&this.arrival.start===undefined&&this.arrival.step.dy<0){
        // The resident is already leaving through an open doorway.
        door.update(this.session.position,0,true);
      }
      const nearby=door.update(this.session.position,delta,reduced);
      if(!nearby&&!(moving&&door.ahead(this.session.position,dx,dy,WALK_SPEED)))continue;
      if(moving)this.warmInterior(door);
      if(door.kind==='workshop'&&door.warmed&&!document.hidden&&
         (dy<0||door.opening>0))prepareGarden(this,1.5);
    }
    let stepDistance=0;
    if(this.arrival){
      const {step}=this.arrival;
      const now=performance.now();
      this.arrival.start??=now;
      const pose=reduced||document.hidden||moving||this.resting||this.session.locked||
        direction.x||direction.y||this.session.path.length?undefined:arrivalPose(step,this.session.position,now-this.arrival.start);
      this.landingOffset=(pose?.offset??0)*TILE;
      // Half the actor's movement goes into the camera, subject to room bounds.
      if(this.room!=='square'){
        const rest=this.room==='lodging'?this.lodgingFollow(this.scale.gameSize.height):0;
        this.cameras.main.setFollowOffset(0,rest+this.landingOffset*.5);
      }
      if(pose)stepDistance=pose.distance*TILE;
      else this.arrival=undefined;
    }
    this.frame=walkFrame(this.travelled+stepDistance,moving||!!this.arrival,reduced);
    if(moving||document.hidden||this.gardenMotion&&performance.now()-this.gardenMotion.started>260)this.gardenMotion=null;
    const gardenMotion=this.gardenMotion;
    if(gardenMotion&&this.lastGardenAction){const frame=gardenActionFrame(gardenMotion.facing,gardenMotion.action,performance.now()-gardenMotion.started,reduced);this.lastGardenAction.renderedFrames++;if(!this.lastGardenAction.frames.includes(frame))this.lastGardenAction.frames.push(frame);}
    if(moving||document.hidden||this.carpentryMotion&&performance.now()-this.carpentryMotion.started>760)this.carpentryMotion=null;
    const motion=this.carpentryMotion,saw=this.carpentryState?.()?.saw.equipped;
    if(motion&&this.lastCarpentryAction){const frame=carpentryActionFrame(motion.facing,motion.action,performance.now()-motion.started,reduced);this.lastCarpentryAction.renderedFrames++;if(!this.lastCarpentryAction.frames.includes(frame))this.lastCarpentryAction.frames.push(frame);}
    const orchardAge=this.orchardMotion?performance.now()-this.orchardMotion.started:0;
    if(moving||document.hidden||this.session.locked||orchardAge>=615)this.orchardMotion=null;
    const orchard=this.orchardMotion;
    const waveNow=this.waveTime();
    const localPose=!moving&&!orchard&&!gardenMotion&&!motion&&!this.resting&&waveRoom(this.room)&&activeWave(this.localWaveUntil,waveNow);
    if(localPose)this.facing='south';
    const texture=orchard?'orchard-picking-':motion?'carpentry-actions-':gardenMotion?'garden-actions-':saw?'saw-equipped-':'variety-resident-';
    this.warmActivityArt();
    const rig=residentArt(this.residentId);
    const desiredKey=texture+rig,available=this.textures.exists(desiredKey),actorKey=this.travelerKey(available?desiredKey:'variety-resident-'+rig);
    const orchardFrame=orchard?['south','north','east','west'].indexOf(orchard.facing)*4+(reduced?2:orchardAge<190?1:orchardAge<345?2:3):0;
    const actorFrame=available&&orchard?orchardFrame:available&&motion?carpentryActionFrame(motion.facing,motion.action,performance.now()-motion.started,reduced):available&&gardenMotion?gardenActionFrame(gardenMotion.facing,gardenMotion.action,performance.now()-gardenMotion.started,reduced):residentFrame(this.facing,this.frame);
    if(this.actor.texture.key!==actorKey||String(this.actor.frame.name)!==String(actorFrame))this.actor.setTexture(actorKey,actorFrame);
    const x=(this.session.position.x+.5)*TILE,y=(this.session.position.y+.5)*TILE+this.landingOffset;
    if(this.actor.x!==x||this.actor.y!==y)this.actor.setPosition(x,y);
    if(this.actor.depth!==y)this.actor.setDepth(y);
    if(this.sash&&!this.resting){
      const band=this.sashView??=this.add.graphics();
      const side=this.facing==='east'||this.facing==='north'?1:-1;
      const half=this.facing==='east'||this.facing==='west'?7:10;
      const swing=moving&&!reduced?this.frame%2?2:-2:0;
      const design=[this.sash,side,half,swing].join('/');
      if(design!==this.sashDesign){
        this.sashDesign=design;
        const edge=this.sash===2?0xffd370:0x83c3ad,k=side*(half-2);
        band.clear();
        band.fillStyle(0x183b3b).fillRoundedRect(-half-1,-3,2*half+2,7,2);
        band.fillStyle(0x197867).fillRect(-half,-2,half*2,5);
        band.lineStyle(1,edge).lineBetween(-half,1,half,1);
        for(const n of [0,1]){
          const u=k+side*(3+n*3)+swing,v=11-n*3;
          band.lineStyle(5,0x173c36).lineBetween(k,0,u,v);
          band.lineStyle(3,0x238972).lineBetween(k,0,u,v);
          band.fillStyle(edge).fillCircle(u,v,1.6);
        }
        band.fillStyle(0x173c36).fillCircle(k,0,5).fillStyle(edge).fillCircle(k,0,4);
        band.fillStyle(0x5e9041).fillCircle(k,0,2.8).fillStyle(0xeaff9b).fillCircle(k-1,-1,1.6);
      }
      band.setPosition(x,y-16).setDepth(y+1.75).setVisible(true);
    }else this.sashView?.setVisible(false);
    this.leafTrail?.carry(x,y,this.facing==='west'?-1:1,reduced||!moving?0:Math.sin(this.travelled*.19)*1.6,
      !this.resting&&!this.carryingPearl&&!this.teaCase?.visible);
    if(this.carryingPearl&&!this.resting){
      const held=this.pearlCase??=courtPearl(this);
      const sway=reduced||!moving?0:Math.sin(this.travelled*.19)*1.6;
      held?.setPosition(x+(this.facing==='west'?-18:18),y-21+sway).setDepth(y+2).setVisible(true);
    }else this.pearlCase?.setVisible(false);
    if(this.tidePin&&!this.resting){
      if(!this.tideBrooch||this.starDrawn!==this.starPin){
        const pin=this.tideBrooch??=this.add.graphics();
        pin.clear();this.starDrawn=this.starPin;
        for(const d of [-1,1]){
          pin.lineStyle(3,0x412d29).lineBetween(0,1,d*5,-3);
          pin.fillStyle(0xffbf45).fillCircle(d*5,-3,2);
        }
        pin.fillStyle(0x422932).fillEllipse(0,0,10,9).fillStyle(0xffcc55).fillEllipse(0,0,8,7);
        if(this.starPin){
          pin.fillStyle(0xe7882a).fillTriangle(-7,0,0,-6,7,0).fillTriangle(-7,0,0,6,7,0);
          pin.fillStyle(0xfff8be).fillTriangle(-2,0,0,-7,2,0).fillTriangle(-2,0,0,7,2,0).fillEllipse(0,0,11,2.5);
        }else pin.fillStyle(0x0798ad).fillCircle(0,0,2.5).fillStyle(0xfff7cb).fillCircle(-1,-1,1);
      }
      this.tideBrooch.setVisible(true).setPosition(x+(this.facing==='west'?-8:8),y-21).setDepth(y+1.7);
    }else this.tideBrooch?.setVisible(false);
    if(this.travelLens&&!this.lensView)this.lensView=hangLens(this);
    this.lensView?.(this.resting?null:this.travelLens,x,y,this.facing,reduced?0:this.frame);
    if(this.caveArt&&this.moonpool)this.caveArt.paint(this.moonpool,delta,reduced||!this.ambientEnabled,this.micaTaken,this.clerkStatus,this.bankRun,this.session.position,this.micaTaken?this.dace:undefined);
    if(this.stampFollows&&!isFieldRoute(this.room)&&this.room!==BRIAR_HOLLOW){
      this.stamp??=new PostMoth(this,x,y);
      if(this.scouting&&(!this.teaCase?.visible||Math.hypot(x-this.teaCase.x,y-this.teaCase.y)>7*TILE))this.scouting=false;
      this.stamp.move(x,y,this.facing,delta,reduced,this.stampBag?teaMenu[this.stampBag]:null,
       this.scouting?this.teaCase??null:null,this.deputyCap,this.flightSigns);
    }else if(this.stamp){this.stamp.destroy();this.stamp=undefined;}
    if(this.mill&&this.room==='square'){
      this.riverMill??=new RiverMill(this);
      this.riverMill.paint(this.mill,this.skyNow(),reduced);
    }else if(this.riverMill){this.riverMill.destroy();this.riverMill=undefined;}
    if(this.wick&&this.room==='square'){
      this.wickLight??=new WickLight(this);
      this.wickLight.paint(this.wick,x,y,time,reduced,this.skyNow(),this.facing);
    }else if(this.wickLight){this.wickLight.destroy();this.wickLight=undefined;}
    if(this.residentId.startsWith('crew-')){
      this.playerRing??=this.add.ellipse(0,0,37,15,0x19382f,.44).setStrokeStyle(2,0xffdf81);
      this.playerRing.setPosition(x,y-2).setDepth(y-.5).setVisible(this.actor.visible);
    }
    const friend=companionRoom(this.room)&&!this.resting?this.coastalFriend?.():null;
    if(friend!=null){
      this.follower??=new CoastalFriend(this,friend);
      this.follower.paint(friend,x,y,moving,reduced);
    }else if(this.follower){this.follower.destroy();this.follower=undefined}
    this.footfalls?.update(time,this.travelled,dx,dy,x,y,!reduced&&!document.hidden&&!this.session.locked);
    const leftHand=this.facing==='west', handX=x+(leftHand?-14:14);
    const propDepth=y+(this.facing==='north'?-.25:1);
    this.placeHandProp(this.soundingRod,handX,y-3,propDepth,leftHand);
    this.placeHandProp(this.fieldBow,handX,y-5,propDepth,leftHand);
    if(this.cuff?.state==='worn'&&!this.resting&&this.actor.visible){
      const band=this.cuffView??=this.add.graphics();
      const signature=this.cuff.face+this.cuff.quality;
      if(signature!==this.cuffDesign){
        this.cuffDesign=signature;
        const swift=this.cuff.face==='swift',trim=this.cuff.quality===2?0xffe297:0xc38954;
        band.clear().fillStyle(0x202332).fillRoundedRect(-6,-5,12,10,3);
        band.fillStyle(swift?0xa8511b:0x156557).fillRect(-5,-4,10,8);
        band.fillStyle(trim).fillRect(-5,-4,10,1).fillRect(-5,3,10,1);
        band.fillStyle(swift?0xffc357:0x63dec5).fillEllipse(0,0,6,6);
        band.fillStyle(0xfffbe5).fillCircle(-1,-1,1);
      }
      const side=leftHand?-1:1;
      band.setPosition(x+side*12,y-19+(moving&&!reduced?this.frame%2:0)).setRotation(-side*.24)
       .setVisible(true).setDepth(y+1.12);
    }else this.cuffView?.setVisible(false);
    this.placeHandProp(this.fieldStaff,handX,y-1,propDepth,leftHand);
    this.placeHandProp(this.fieldBlade,handX,y-3,propDepth,leftHand);
    const practiceGear=this.pumpworksState?.();
    this.paintFieldLantern(practiceGear,x,y);
    const actionFacing=available?(orchard?.facing??motion?.facing??gardenMotion?.facing):undefined;
    this.shirtLayer=this.paintMarketShirt(this.resting?undefined:this.marketShirt,this.shirtLayer,x,y,
      actionFacing??this.facing,rig,actionFacing?0:this.frame);
    this.localWorkshopCoat=this.drawWorkshopCoat(this.localWorkshopCoat,this.resting?undefined:this.workshopCoat,
      actionFacing??this.facing,x,y,rig,actionFacing?0:this.frame);
    const armor=!this.resting&&practiceGear?equippedArmor(practiceGear):null;
    const armorFacing=actionFacing??this.facing;
    this.pack??=new TravelPack(this);
    this.pack.update(x,y,rig,armorFacing,actionFacing?0:this.frame,!this.resting&&!this.rainCape,this.mill?.pins?.[this.residentId],this.pondCharms?.has(this.residentId),this.outingState?.().active?.tool);
    this.fieldVest=this.drawFieldArmor(this.fieldVest,armor,armor?fieldArmorFinish(practiceGear,armor):undefined,
      armorFacing,x,y,rig,actionFacing?0:this.frame);
    const die=armor==='riveted'&&practiceGear?.armorFinishes?.riveted==='brass'?plateDie(practiceGear.stamp):undefined;
    if(die&&this.fieldVest?.visible){
      const key='brass-die-'+die;
      if(!this.textures.exists(key)){
        const t=this.textures.createCanvas(key,100,100)!;
        t.context.translate(50,50);burnishedMark(t.context,die);t.refresh();
      }
      const sign=this.engraving??=this.add.image(x,y,key);
      if(sign.texture.key!==key)sign.setTexture(key);
      const side=armorFacing==='east'?1:armorFacing==='west'?-1:0;
      sign.setPosition(x+side*6,this.fieldVest.y-24).setDisplaySize(side?8:12,12).setDepth(y+.7).setVisible(true);
    }else if(this.engraving?.visible)this.engraving.setVisible(false);
    this.paintVestWear(armorFacing,armor?this.fieldArmorCondition?.(armor):undefined);
    this.localRainCape=this.drawRainCape(this.localRainCape,this.resting?undefined:this.rainCape,
      armorFacing,x,y,rig,actionFacing?0:this.frame);
    this.localBuckler=this.paintBuckler(this.localBuckler,!this.resting&&practiceGear?.buckler?.phase==='equipped',
      armorFacing,x,y,isLowerRoom(this.room)&&this.depthsView?.()?.braced===true);
    const maulImpact=isLowerRoom(this.room)?this.depthsView?.()?.impact:null;
    const upperSweep=this.room==='pumpworks'?this.pumpworksEncounter?.().sweep:null;
    const sweeping=maulImpact&&'weapon'in maulImpact&&maulImpact.weapon==='maul';
    const maulAngle=this.reducedMotion.matches?0:sweeping?.95:upperSweep?1.05*(1-Math.max(0,upperSweep.until-performance.now())/ROD_SWEEP_MS):0;
    const readyToCarry=!this.resting&&!actionFacing;
    this.localMaul=this.paintForgedWeapon(this.localMaul,readyToCarry&&practiceGear?.maul==='equipped',armorFacing,x,y,maulAngle,'maul');
    const thrust=maulImpact&&'weapon' in maulImpact&&maulImpact.weapon==='pike';
    const pikeMotion=this.reducedMotion.matches?0:thrust ? .85 : upperSweep?Math.max(0,(upperSweep.until-performance.now())/ROD_SWEEP_MS):0;
    this.localPike=this.paintForgedWeapon(this.localPike,readyToCarry&&practiceGear?.pike==='equipped',armorFacing,x,y,pikeMotion,'pike');
    const upperShot=this.room==='pumpworks'?this.pumpworksEncounter?.()?.shot:null;
    const repeatMotion=this.reducedMotion.matches?0:maulImpact&&'weapon' in maulImpact&&maulImpact.weapon==='repeater'?
     -.18:upperShot?-.22*Math.max(0,(upperShot.until-performance.now())/BOW_TRACE_MS):0;
    this.localRepeater=this.paintForgedWeapon(this.localRepeater,readyToCarry&&practiceGear?.repeater==='equipped',armorFacing,x,y,repeatMotion,'repeater');
    const channeling=maulImpact&&'weapon' in maulImpact&&maulImpact.weapon==='stormglass'||
     this.room==='pumpworks'&&!!this.pumpworksEncounter?.()?.pulse;
    this.localStormglass=this.paintForgedWeapon(this.localStormglass,readyToCarry&&practiceGear?.stormglass==='equipped',
     armorFacing,x,y,!this.reducedMotion.matches&&channeling ? .25 : 0,'stormglass');
    if(practiceGear){
      this.fieldKerchief=this.drawKerchief(this.fieldKerchief,this.resting?'none':practiceGear.kerchief,this.facing,x,y,rig,this.frame,practiceGear.kerchiefTie);
    }
    if(this.bedPose&&this.bedQuilt){
      if(this.bedPose.visible!==this.resting){
        this.bedPose.setVisible(this.resting);
        this.bedQuilt.setVisible(this.resting);
        for(const label of this.lodgingLabels)label.setVisible(!this.resting);
        this.cameras.main.setFollowOffset(0,this.lodgingFollow(this.scale.gameSize.height));
      }
      if(this.resting){
        const sleeping=this.travelerKey('variety-resident-'+rig);
        if(this.bedPose.texture.key!==sleeping)this.bedPose.setTexture(sleeping,0);
      }
      if(this.actor.visible===this.resting)this.actor.setVisible(!this.resting);
    }
    if(this.actorShade){
      const shade=this.actorShade;
      if(shade.x!==x||shade.y!==y)shade.setPosition(x,y);
      if(shade.depth!==y-1)shade.setDepth(y-1);
      if(shade.visible!==this.actor.visible)shade.setVisible(this.actor.visible);
    }
    this.peerLocalKerchief=this.drawKerchief(this.peerLocalKerchief,this.resting?'none':this.sharedKerchief,
      actionFacing??this.facing,x,y,rig,actionFacing?0:this.frame,this.sharedKerchiefTie,this.sharedKerchiefGoldEdge);
    const outfitFrame=residentFrame(actionFacing??this.facing,actionFacing?0:this.frame);
    this.localPin=this.paintWaterlinePin(this.localPin,!this.resting&&this.waterlinePin,armorFacing,x,y,actionFacing?0:this.frame);
    const dress=this.resting?undefined:this.dressFor(this.residentId);
    const occupied=isFieldRoute(this.room)||this.room===BRIAR_HOLLOW||!!actionFacing||!!saw||practiceGear?.buckler?.phase==='equipped'||practiceGear?.maul==='equipped'||practiceGear?.pike==='equipped'||practiceGear?.stormglass==='equipped'||practiceGear?.repeater==='equipped';
    if(dress)this.styleLayers??=new Outfit();
    this.styleLayers?.paint(this,dress,rig,armorFacing,x,y,actionFacing?0:this.frame,occupied,!!armor);
    this.headwearLayer=this.paintHeadwear(this.resting||dress&&dress.head!=='plain'?null:this.headwear,this.headwearLayer,x,y,outfitFrame);
    this.trousersLayer=this.paintTrousers(this.resting?undefined:this.workTrousers,this.trousersLayer,x,y,outfitFrame);
    this.gloveLayer=this.paintGloves(this.resting||actionFacing?undefined:this.copperworkGloves,
      this.gloveLayer,x,y,outfitFrame,this.residentId);
    poseGreeting(this,this.actor,rig,localPose?this.localWaveUntil-waveNow:0,reduced,this.gloveLayer,this.localGesture);
    this.bootLayer=this.paintBoots(!this.resting&&this.mosswalkBoots,this.bootLayer,x,y,outfitFrame);
    this.drawGarden();this.drawCarpentry();this.drawOuting();
    this.gardenWren?.update(this.ambientMs,delta,this.ambientEnabled&&!reduced,x);
    this.updateAmbient(delta);
    if(this.forestClock?.visible)this.paintInkwoodClock();
    this.sky?.update(this.skyNow(),delta,this.room===MOONPOOL||this.room==='workshop'||this.room==='lodging'||this.room==='glasshouse'||isFieldRoute(this.room)||this.room.startsWith('home'),this.ambientEnabled,this.skyFixture);
    let shelter:WalkIn|undefined;
    for(const item of this.occluders){
      const hidden=x>item.x&&x<item.x+item.width&&y<item.y&&y>item.y-item.height;
      const inside=item.stall&&insideStall(item.stall,this.session.position);
      if(inside)shelter=item.stall;
      if(item.image===this.noticeboardView){
        // The opening animation must never make a resident disappear.
        const reveal=this.noticeReveal&&!reduced&&!document.hidden?Math.min(1,.55+(performance.now()-this.noticeReveal)/700):1;
        const alpha=hidden?.31:reveal;
        if(item.image.alpha!==alpha)item.image.setAlpha(alpha);
        continue;
      }
      const alpha=item.stall?coverOpacity(item.image.alpha,!!inside,hidden,delta,reduced):hidden?.55:1;
      if(item.image.alpha!==alpha)item.image.setAlpha(alpha);
      if(item.stall===marketBuilding){
       if(this.masterWeaver&&!this.guildCloth){
        this.guildCloth=guildCloths(this).setPosition(item.image.x,item.image.y).setDepth(item.image.depth+.1);
       }
       if(this.guildCloth){
        if(this.guildCloth.visible!==this.masterWeaver)this.guildCloth.setVisible(this.masterWeaver);
        if(this.guildCloth.alpha!==alpha)this.guildCloth.setAlpha(alpha);
       }
      }
    }
    this.sky?.shelter(shelter);
    const arch=this.briarGate;
    if(arch){
      const won=this.briarWon?.()??false;
      if(won&&!this.briarGarland)this.briarGarland=victoryGarland(this,arch.x,arch.y);
      const behind=y<arch.y&&y>arch.y-105&&Math.abs(x-arch.x)<60;
      const opacity=behind?.33:1;
      if(arch.alpha!==opacity)arch.setAlpha(opacity);
      if(this.briarGarland)this.briarGarland.setVisible(won).setAlpha(opacity);
    }
    this.cafeFront?.syncOcclusion();
    if (this.samplePresentationFrames && this.lastFrame && !document.hidden) { this.frameSamples.push(time - this.lastFrame); if (this.frameSamples.length > 600) this.frameSamples.shift(); }
    this.lastFrame = this.samplePresentationFrames?time:0;
    this.updateDecorations(x,y);
    this.tenant?.pose(x,y,this.time.now,this.ambientEnabled);
    if(this.briarArt){
      this.briarArt.paint(duel??null,duelNow,delta,this.reducedMotion.matches,this.briarPrintReady?.()??false,this.briarChalk,this.session.position,this.mossLight,!!this.picnicRound?.picnic?.stuck);
      if(this.picnicArt&&this.picnicRound)this.picnicArt.paint(this.picnicRound,this.reducedMotion.matches,this.session.walkingTo(hiveLookout));
      this.briarArt.paintFireflies(this.sky?.calmNight()??false,this.ambientEnabled,delta);
    }
    if(this.houseView)this.houseView.setVisible(true);this.drawNeighborhood();
    this.paintBridgeCeremony();
    this.paintGlasshouseOpening();
    this.paintHomeOpening();
    if(this.bridgeView)this.bridgeView.setTexture(this.bridgeTexture());if(this.pennantView)this.pennantView.setVisible(this.homePennantOwned);
    const cameraView=this.cameras.main.worldView;
    for(const {image,label,marker} of this.depotViews){
      const cx=binTag(image.x,label.width,cameraView.left,cameraView.right);
      if(cx!==null&&label.x!==cx){label.setX(cx);marker.setX(cx);}
      const alpha=cx===null?0:binClarity(x-cx,y-label.y,label.width/2);
      if(label.alpha!==alpha){label.setAlpha(alpha);marker.setAlpha(alpha);}
    }
    const peers=this.residents.filter(peer=>{
      if(peer.room!==this.room||this.room.startsWith('home')&&peer.homePlotId!==this.homePlotId||
        this.room==='neighborhood'&&peer.districtId!==this.districtId)return false;
      const x=(peer.position.x+.5)*TILE,y=(peer.position.y+.5)*TILE;
      // Leave room for sprites and signs just outside the viewport, then mount
      // them only when the camera approaches. Presence and the town map keep all peers.
      const margin=this.residentViews.has(peer.id)?192:144;
      return x>=cameraView.left-margin&&x<=cameraView.right+margin&&y>=cameraView.top-margin&&y<=cameraView.bottom+margin;
    });
    const nearPeers=new Set(peers.map(peer=>peer.id));
    for(const [id,view] of this.residentViews)if(!nearPeers.has(id)){
      view.shade?.destroy();view.style?.destroy();view.light?.destroy();view.pack?.destroy();view.image.destroy();view.label.destroy();view.headwear?.destroy();view.armor?.destroy();view.kerchief?.ink.destroy();view.coat?.ink.destroy();view.cape?.back.destroy();view.cape?.shoulder.destroy();view.buckler?.destroy();view.maul?.destroy();view.pike?.destroy();view.repeater?.destroy();view.stormglass?.destroy();view.pin?.destroy();view.boots?.destroy();view.shirt?.destroy();view.trousers?.destroy();view.gloves?.destroy();this.residentViews.delete(id);
    }
    const names=[];
    // During the ten-second visit keep the two greetings readable.
    // Still reserve every bystander's silhouette for label placement.
    const watchingSeal=this.coast?.visiting&&peers.length>2;
    if(waveRoom(this.room)&&activeWave(this.localWaveUntil,waveNow)){
      this.localWaveLabel??=this.add.text(0,0,'Wave hello!',{fontFamily:'Georgia',fontSize:12,fontStyle:'bold',color:'#253c34',backgroundColor:'#ffe6a3',padding:{left:26,right:6,top:5,bottom:5}}).setOrigin(.5,1);
      const label=this.localWaveLabel;
      const title=gestureLabels[this.localGesture].local;
      if(label.text!==title)label.setText(title).setPadding(this.localGesture==='wave'?26:6,5,6,5);
      names.push({id:'local:wave',label,x,y,clearance:this.headClearance(this.residentId),width:label.width,
        height:label.height,wave:true,waveUntil:this.localGesture==='wave'?this.localWaveUntil:undefined,priority:3});
    }else if(this.localWaveLabel?.visible)this.localWaveLabel.setVisible(false);
    if(!waveRoom(this.room))this.localWaveUntil=0;
    this.visiblePeerWalking=false;
    for(const peer of peers){
      let view=this.residentViews.get(peer.id);
      if(!view){
        view={shade:this.residentShade(),image:this.add.image(0,0,'variety-resident-'+residentArt(peer.id),0).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale/this.travelerDensity),
          label:this.add.text(0,0,peer.name,{fontFamily:'Georgia',fontSize:12,color:'#253c34',backgroundColor:'#f8f1df',padding:{x:4,y:3}}).setOrigin(.5,1),
          motion:new ResidentMotion(peer.position)};
        this.residentViews.set(peer.id,view);
      }
      const visible=cameraView.contains((peer.position.x+.5)*TILE,(peer.position.y+.5)*TILE);
      view.motion.sample(peer.position,time,visible&&!reduced&&!document.hidden,this.clearPeerStep);
      if(view.motion.walking)this.visiblePeerWalking=true;
      const waving=waveRoom(this.room)&&activeWave(peer.waveUntil,waveNow)&&!this.waveMuted?.(peer.id);
      const gesture=waving&&visible&&!view.motion.walking;
      const position=view.motion.position,frame=gesture?0:view.motion.frame,facing=gesture?'south':view.motion.facing;
      const px=(position.x+.5)*TILE,py=(position.y+.5)*TILE;
      if(String(view.image.frame.name)!==String(frame))view.image.setFrame(frame);
      if(view.image.x!==px||view.image.y!==py){
        view.image.setPosition(px,py);
        view.shade?.setPosition(px,py);
      }
      if(view.image.depth!==py){view.image.setDepth(py);view.shade?.setDepth(py-1);}

      const action=greeting(peer.gesture);
      const label=waving?gestureLabels[action].peer+'\n'+peer.name:peer.name;
      if(view.label.text!==label)view.label.setText(label).setBackgroundColor(waving?'#ffe6a3':'#f8f1df')
        .setPadding(waving&&action==='wave'?26:4,3,4,3);
      // A name displaced down from an opaque roof can look like it
      // belongs to someone standing in the doorway.
      const sheltered=this.shelters.some(o=>o.stall&&
        o.image.alpha>.8&&insideStall(o.stall,position));
      if(sheltered)view.label.setVisible(false);
      else names.push({label:view.label,id:peer.id,hidden:watchingSeal&&!waving,clearance:this.headClearance(peer.id),x:px,y:py,width:view.label.width,height:view.label.height,wave:waving,waveUntil:waving&&action==='wave'?peer.waveUntil:undefined});
      const light=this.room==='square'&&visible?this.peerLights.get(peer.id):undefined;
      if(light)view.light??=new TravelerLight(this);
      view.light?.paint(light,px,py,time,reduced,facing);
      view.pack??=new TravelPack(this);
      view.pack.update(px,py,peer.id,facing,frame%7,!validCapeColor(peer.rainCape),this.mill?.pins?.[peer.id],this.pondCharms?.has(peer.id));
      view.shirt=this.paintMarketShirt(validMarketShirtDye(peer.marketShirt)?peer.marketShirt:undefined,view.shirt,px,py,facing,peer.id,frame%7);
      view.coat=this.drawWorkshopCoat(view.coat,validWorkshopOuterwear(peer.workshopCoat)?peer.workshopCoat:undefined,
        facing,px,py,peer.id,frame%7);
      view.cape=this.drawRainCape(view.cape,validCapeColor(peer.rainCape)?peer.rainCape:undefined,
        facing,px,py,peer.id,frame%7);
      view.buckler=this.paintBuckler(view.buckler,peer.wornBuckler===true,facing,px,py);
      view.maul=this.paintForgedWeapon(view.maul,peer.wornWeapon==='maul',facing,px,py,0,'maul');
      view.pike=this.paintForgedWeapon(view.pike,peer.wornWeapon==='pike',facing,px,py,0,'pike');
      view.repeater=this.paintForgedWeapon(view.repeater,peer.wornWeapon==='repeater',facing,px,py,0,'repeater');
      view.stormglass=this.paintForgedWeapon(view.stormglass,peer.wornWeapon==='stormglass',facing,px,py,0,'stormglass');
      view.pin=this.paintWaterlinePin(view.pin,peer.wornWaterlinePin===true,facing,px,py,frame);
      const vest=validWornArmor(peer.wornArmor)?peer.wornArmor:null;
      view.armor=this.drawFieldArmor(view.armor,vest?.armor??null,vest?.finish,facing,px,py,peer.id,frame%7);
      view.kerchief=this.drawKerchief(view.kerchief,validKerchief(peer.kerchief)?peer.kerchief:'none',
        facing,px,py,peer.id,frame%7,peer.kerchiefTie==='wrap'?'wrap':'knot',peer.kerchiefGoldEdge===true);
      view.trousers=this.paintTrousers(validTrousersDye(peer.workTrousers)?peer.workTrousers:undefined,view.trousers,px,py,frame);
      view.gloves=this.paintGloves(validGloveDye(peer.copperworkGloves)?peer.copperworkGloves:undefined,view.gloves,px,py,frame,peer.id);
      poseGreeting(this,view.image,residentArt(peer.id),gesture?peer.waveUntil!-waveNow:0,reduced,view.gloves,action);
      view.boots=this.paintBoots(peer.wornMosswalkBoots===true,view.boots,px,py,frame);
      const dress=this.dressFor(peer.id);
      if(dress)view.style??=new Outfit();
      view.style?.paint(this,dress,peer.id,facing,px,py,frame%7,
       isFieldRoute(this.room)||this.room===BRIAR_HOLLOW||!!peer.wornBuckler||!!peer.wornWeapon&&['maul','pike','repeater','stormglass'].includes(peer.wornWeapon),!!vest);
      view.headwear=this.paintHeadwear((!dress||dress.head==='plain')&&isHeadwear(peer.headwear)?peer.headwear:null,view.headwear,px,py,frame);
    }
    this.drawNearbySpeech(x,y);
    const markerBounds=[];
    if(this.neighborInk?.visible)this.neighborInk.clear().setVisible(false);
    if(this.room==='square'&&this.residentId.startsWith('crew-')&&names.length&&!this.session.locked){
      for(const {x:cx,y:cy,dx,dy,count} of neighborMarkers(cameraView,names)){
        markerBounds.push({left:cx-15,right:cx+15,top:cy-15,bottom:cy+15});
        const ink=this.neighborInk??=this.add.graphics().setDepth(89000);
        ink.setVisible(true).fillStyle(0x163a3b,.9).fillCircle(cx,cy,10);
        ink.lineStyle(1.5,0xb8f0d5).strokeCircle(cx,cy,10);
        ink.fillStyle(0xb8f0d5).fillTriangle(cx+15*dx,cy+15*dy,
          cx+8*dx-4*dy,cy+8*dy+4*dx,cx+8*dx+4*dy,cy+8*dy-4*dx);
        for(const offset of count>1?[-4,4]:[0]){
          ink.fillStyle(0xffefbd).fillCircle(cx+offset,cy-3,2.6).fillEllipse(cx+offset,cy+3,7,5);
        }
      }
    }
    const crowd=this.residentId.startsWith('crew-')&&this.room==='square'&&!activeWave(this.localWaveUntil,waveNow)&&
      names.some(peer=>Math.hypot(peer.x-x,peer.y-y)<155);
    if(crowd){
      const label=this.ownName??=this.add.text(0,0,'You',{fontFamily:'Georgia',fontStyle:'bold',fontSize:12,
        color:'#342610',backgroundColor:'#ffdf81',padding:{x:5,y:3}}).setOrigin(.5,1);
      names.push({id:'self',label,x,y,clearance:this.headClearance(this.residentId),width:label.width,height:label.height,wave:false,priority:2});
    }else if(this.ownName?.visible)this.ownName.setVisible(false);
    for(const {id,image,label} of this.townfolk){
      // Don't pin a name to a pair of shoes at the edge of the camera.
      const hidden=image.y-cameraView.top<36||image.y-cameraView.bottom>32||
        Math.hypot(image.x-x,image.y-y)>=(id==='clerk'?255:100);
      if(hidden&&label.visible)label.setVisible(false);
      names.push({id:'town:'+id,label,x:image.x,y:image.y,width:label.width,height:label.height,wave:false,hidden,priority:-1});
    }
    if(names.length){
      const bubbles:LabelBounds[]=Array.from(this.speechLabels.values(),s=>s.label.getBounds());
      if(waveRoom(this.room))for(const rect of this.townHud){
        bubbles.push({left:cameraView.left+rect.left*cameraView.width,right:cameraView.left+rect.right*cameraView.width,
          top:cameraView.top+rect.top*cameraView.height,bottom:cameraView.top+rect.bottom*cameraView.height});
      }
      this.commonsLife?.reserveCaptions(bubbles);
      if(this.coast?.visiting)bubbles.push(this.coast.visitorBounds);
      const positions=residentLabels(cameraView,{x,y,clearance:this.headClearance(this.residentId)},names,[...bubbles,...markerBounds]);
      for(const item of names){
        const {id,label}=item;
        const position=positions.get(id);
        if(label.visible!==!!position)label.setVisible(!!position);
        if(label.depth!==90000)label.setDepth(90000);
        if(position&&(label.x!==position.x||label.y!==position.y))label.setPosition(position.x,position.y);
        if(position&&'waveUntil' in item&&item.waveUntil)
          (this.greetings??=new TownGreetings(this)).paint(label,item.waveUntil-waveNow,reduced);
      }
    }
    this.greetings?.finish();
    this.onFrame?.();
    if(this.room==='pumpworks')this.paintPumpworks();
    if(this.depthsArt){
      const view=this.depthsView?.()??null;
      this.depthsArt.paint(view,this.session.position,this.reducedMotion.matches);
      this.depthsArt.paintChestReward(this.reducedMotion.matches);
      this.depthsArt.paintWaterLight(time,this.reducedMotion.matches);
      this.soundingRod?.setVisible(view?.weapon==='rod');
      this.fieldBow?.setVisible(view?.weapon==='bow');
      this.fieldStaff?.setVisible(view?.weapon==='staff');
      const strike=view?.impact;
      const swing=strike&&'weapon' in strike&&strike.weapon==='blade'&&!this.reducedMotion.matches;
      this.fieldBlade?.setVisible(view?.weapon==='blade').setRotation(swing?(this.facing==='west'?-1:1)*.7:0);
    }
  }
}
