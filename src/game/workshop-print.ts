import {BRIAR_PRINT} from './briar-print.ts';
import {POND_PRINT} from './home-keepsake.ts';
import {ALDER_KEEPSAKE} from './home-keepsake.ts';
import { readRiverSurvey, RIVER_SPOT_IDS, RIVER_SPOTS, RIVER_SURVEY_KEY, type RiverSpot, type RiverSurvey } from './river-survey.ts';
import type { Stop } from './world.ts';

// Preserve preferences created before the stand could display other fieldwork.
export const WORKSHOP_PRINT_KEY = 'ih2:river-print:v1';
export type WorkshopPrint = RiverSpot | 'marigold' | 'woodland-certificate' | 'pond' | 'mossbank-swatch' | 'pumpworks-seal' | 'dry-socks' | 'cider-press-print' | 'night-shift' | 'bailiff-leaf' | 'post-boat';
export type WorkshopPrintRights = Readonly<{marigold:boolean;woodland:boolean;pond:boolean;alder?:boolean;pumpworks?:boolean;drySocks?:boolean;valley?:boolean;nightShift?:boolean;bailiff?:boolean;postmark?:boolean}>;
export const WORKSHOP_PRINTS: Record<WorkshopPrint, {name:string; art:string; story:string}> = {
  reeds: {name:RIVER_SPOTS.reeds.find,art:'/art/river/pondweed.svg',story:RIVER_SPOTS.reeds.note},
  bridge: {name:RIVER_SPOTS.bridge.find,art:'/art/river/wet-boot.svg',story:RIVER_SPOTS.bridge.note},
  riffle: {name:RIVER_SPOTS.riffle.find,art:'/art/river/perch.svg',story:RIVER_SPOTS.riffle.note},
  marigold: {name:'A marigold on leave',art:'/art/garden/pressed-marigold.svg',story:'Recorded after your first harvest. It is still out of office.'},
  pond:POND_PRINT,
  'mossbank-swatch': ALDER_KEEPSAKE,
  'dry-socks': {name:'The last dry pair',art:'/art/pumpworks/dry-socks.svg',story:'The Dry Socks Society congratulates you. The hopper maintains that you were wearing a second pair underneath.'},
  'pumpworks-seal': {name:'Pumpworks inspection seal',art:'/art/pumpworks/field-seal.svg',story:'The pump passed. The hopper has requested an independent inspection.'},
  'cider-press-print': {name:'Hidden Valley cider press',art:'/art/hidden-valley/cider-print.svg',story:'Pulled from the old press plate. Cider production is pending committee approval.'},
  'bailiff-leaf':BRIAR_PRINT,
  'post-boat':{name:'Second-class passage',art:'/art/river/post-boat.svg',story:'You signalled the post boat with your belt lamp. The captain sent back this view of the sunset. It was Tuesday when he posted it.'},
  'night-shift': {name:'The night shift',art:'/art/inkwood/night-shift.svg',story:'Printed from the brass plate at Echo Cleft. The bat delivers the midnight post. Most of it arrives upside down.'},
  'woodland-certificate': {name:'Qualified to point left',art:'/art/outing/field-certificate.svg',story:'Awarded for two different woodland repairs. The arrow now reports to you.'},
};
export const WORKSHOP_PRINT_STAND = {x:12.35,y:10.1} as const;
export const WORKSHOP_PRINT_STOP: Stop = {
  id:'workshop-print',name:'Workshop print',text:'Look more closely at your chosen print.',
  // Approach on the left so the resident can admire the entire picture.
  // The previous standing point (11.85, 11.55) stays within inspection reach.
  point:{x:10.65,y:11.55},
  doorArea:[WORKSHOP_PRINT_STAND.x-1.4,WORKSHOP_PRINT_STAND.y-1.1,2.8,2.6],
};

export function earnedWorkshopPrints(survey: RiverSurvey | null, rights: WorkshopPrintRights): WorkshopPrint[] {
  const prints: WorkshopPrint[] = [...(survey?.recorded ?? [])];
  if (rights.marigold) prints.push('marigold');
  if (rights.woodland) prints.push('woodland-certificate');
  if (rights.pond) prints.push('pond');
  if (rights.alder) prints.push('mossbank-swatch');
  if (rights.pumpworks) prints.push('pumpworks-seal');
  if (rights.pumpworks&&rights.drySocks) prints.push('dry-socks');
  if (rights.valley) prints.push('cider-press-print');
  if (rights.nightShift) prints.push('night-shift');
  if (rights.bailiff) prints.push('bailiff-leaf');
  if (rights.postmark) prints.push('post-boat');
  return prints;
}

export function selectedWorkshopPrint(raw: string | null, survey: RiverSurvey | null, rights: WorkshopPrintRights): WorkshopPrint | null {
  return earnedWorkshopPrints(survey,rights).find(print => print === raw) ?? null;
}

/** A cosmetic browser preference. The survey, outing and Workshop saves stay untouched. */
export function setWorkshopPrint(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>, print: WorkshopPrint | null, rights: WorkshopPrintRights): boolean {
  try {
    if (print !== null) {
      const survey = RIVER_SPOT_IDS.some(spot => spot === print) ? readRiverSurvey(storage.getItem(RIVER_SURVEY_KEY)) : null;
      if (selectedWorkshopPrint(print, survey, rights) !== print) return false;
    }
    try {
      if (print === null) storage.removeItem(WORKSHOP_PRINT_KEY);
      else storage.setItem(WORKSHOP_PRINT_KEY, print);
    } catch {
      // Some browser storage implementations report failure after applying it.
    }
    return storage.getItem(WORKSHOP_PRINT_KEY) === print;
  } catch {
    return false;
  }
}
