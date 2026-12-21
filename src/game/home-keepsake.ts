import {CREW_CARD} from './river-crew.ts';
import {DRAINAGE_PERMIT} from './survey-annex.ts';
import {MAKERS_RIBBON} from './market-shelter.ts';
import {FILTER_MITE_KEY} from './filter-mite-key.ts';
import {BRIAR_PRINT,MOSSWARD_PLAQUE} from './briar-print.ts';
import { SURVEY_IDS, type SurveyId } from './fieldwork.ts';

export const NATURALIST_KEEPSAKE = {
 id: 'naturalist',
 name: 'Neighborhood Naturalist',
 art: '/art/fieldwork/naturalist-keepsake.svg',
 alt: 'Neighborhood Naturalist certificate with two leaves and a gold seal',
 frame: { x: 386, y: 226, width: 80, height: 56 },
 story: 'Three tree studies approved by two shrubs and a committee.',
} as const;

export const WOODLAND_KEEPSAKE = {
 id: 'woodland-certificate',
 name: 'Qualified to point left',
 art: '/art/outing/field-certificate.svg',
 alt: 'Woodland field certificate with a wooden waymarker',
 story: 'Awarded for two different woodland repairs. The arrow now reports to you.',
} as const;

export const ALDER_KEEPSAKE={
 id:'alder-swatch',
 name:'Wren’s alder swatch',
 art:'/art/mossbank/alder-swatch.svg',
 alt:'A honey-brown alder sample with visible grain',
 story:'Honey-brown alder from the Mossbank sawmill. The grain follows the windrow; the label follows office policy.',
} as const;
export const COLLECTOR_GAUGE={
 id:'collector-gauge',
 name:'Collector’s Overdue Gauge',
 art:'/art/pumpworks/collector-overdue-gauge.svg',
 alt:'Brass pressure gauge on a warm wooden plaque',
 story:'Recovered from Lower Pumpworks. The needle has been stuck on “Inspection pending” for years.',
} as const;
export const COLLECTOR_DIAL={
 id:'collector-dial',
 name:'Blue Enamel Dial',
 art:'/art/pumpworks/collector-blue-enamel-dial.svg',
 alt:'Blue enamel dial on a scalloped brass plate',
 story:'The Collector kept this dial below the inspection floor. Its needle still points to Monday.',
} as const;
export const ARCHIVE_CHART={
 id:'archive-chart',
 name:'Archive Waterline Chart',
 art:'/art/pumpworks/archive-waterline-chart.svg',
 alt:'Framed teal waterline chart with a red survey seal',
 story:'The high-water mark was correct. The committee filed it as an opinion.',
} as const;
export const CIDER_PRINT={
 id:'cider-print',
 name:'First Pressing print',
 art:'/art/hidden-valley/cider-print.svg',
 alt:'Illustrated apple and cider press on an orchard-colored print',
 story:'Your first Hidden Valley pressing. The committee stamped it before anyone could suggest a subcommittee.',
} as const;
export const NOTICE_HANGING={
 id:'notice-hanging',
 name:'Definitely Up to Code',
 art:'/art/tailoring/notice-hanging.svg',
 alt:'An embroidered striped wall hanging with three town rooftops and a copper-colored fringe',
 approach:{xOffset:-77,yOffset:70},
 story:'A stitched view of Ledgerwick. Artistic license covers the planning permission.',
} as const;
export const POND_PRINT={
 id:'pond-print',
 name:'The pond is in session',
 art:'/art/pond/pond-print.svg',
 alt:'Pond field print showing a moorhen, water strider and dragonfly',
 story:'Three shores recorded. The moorhen chaired the meeting.',
} as const;

export const QUAY_PRINT={
 id:'quay-print',
 name:'Three bells at dusk',
 art:'/art/quay/lantern-print.svg',
 alt:'A striped lighthouse casts a gold beam over the bay at dusk',
 story:'Iona carved this print after you lit the shore lamp. The three bells meant “safe passage”. She says the fourth was a seagull landing on the bell.',
} as const;

export const HOME_KEEPSAKES = {
 'quay-print':QUAY_PRINT,
 'drainage-permit':DRAINAGE_PERMIT,
 'makers-ribbon':MAKERS_RIBBON,
 'briar-print':BRIAR_PRINT,
 'mossward-plaque':MOSSWARD_PLAQUE,
 'river-crew-card':CREW_CARD,
 'filter-mite-key':FILTER_MITE_KEY,
 'pond-print':POND_PRINT,
 naturalist: NATURALIST_KEEPSAKE,
 'woodland-certificate': WOODLAND_KEEPSAKE,
 'alder-swatch':ALDER_KEEPSAKE,
 'collector-gauge':COLLECTOR_GAUGE,
 'collector-dial':COLLECTOR_DIAL,
 'archive-chart':ARCHIVE_CHART,
 'cider-print':CIDER_PRINT,
 'notice-hanging':NOTICE_HANGING,
} as const;
const WALL_DISPLAY_IDS=['woodland-certificate','alder-swatch','collector-gauge','collector-dial','archive-chart','cider-print','notice-hanging','pond-print','briar-print','filter-mite-key','makers-ribbon','drainage-permit','mossward-plaque','river-crew-card','quay-print'] as const;
type WallDisplay=typeof WALL_DISPLAY_IDS[number];
export const HOME_KEEPSAKE_IDS=['naturalist',...WALL_DISPLAY_IDS] as const;
export type HomeKeepsake=typeof HOME_KEEPSAKE_IDS[number];
export function isWallKeepsake(value:unknown):value is WallDisplay{
 return (WALL_DISPLAY_IDS as readonly unknown[]).includes(value);
}
export const HOME_DISPLAY_SLOTS=['entry','workroom'] as const;
export type HomeDisplaySlot=typeof HOME_DISPLAY_SLOTS[number];
export const HOME_DISPLAY_NAMES={entry:'Entry display',workroom:'Workroom display'} as const;
export const HOME_DISPLAY_STOP_IDS={entry:'home-keepsake',workroom:'home-workroom-keepsake'} as const;
export const HOME_DISPLAY_FRAMES={
 entry:NATURALIST_KEEPSAKE.frame,
 workroom:{x:692,y:164,width:80,height:56},
} as const;

export type HomeKeepsakeProjection = {
 keepsake?: typeof NATURALIST_KEEPSAKE.id;
 wallDisplay?: WallDisplay;
 workroomDisplay?: HomeKeepsake;
};
export function displayedHomeKeepsake(plot?:HomeKeepsakeProjection,slot:HomeDisplaySlot='entry'):HomeKeepsake|null{
 return slot==='workroom'?plot?.workroomDisplay??null:plot?.wallDisplay??plot?.keepsake??null;
}

export function earnedNaturalist(sketches: readonly SurveyId[]) {
 return SURVEY_IDS.every(id => sketches.includes(id));
}
