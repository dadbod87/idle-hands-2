import {STORMGLASS_PROFILE} from './stormglass-caster.ts';
import {REPEATER_PROFILE} from './hedgerow-repeater.ts';
import {PIKE_PROFILE} from './ditch-keeper-pike.ts';
import {learnedReach} from './weapon-practice.ts';
import {MAUL_PROFILE} from './gatekeeper-maul.ts';
import type {Point} from './world.ts';

export const FIELD_WEAPON_IDS=['rod','bow','staff','blade','maul','pike','repeater','stormglass'] as const;
export const FIELD_WEAPONS={
 rod:{name:'Sounding rod',art:'/art/pumpworks/sounding-rod.svg',damage:1,counter:4,reach:1.8,cooldown:.46},
 bow:{name:'Field bow',art:'/art/pumpworks/field-bow.svg',damage:1,counter:3,reach:3.6,cooldown:.82},
 staff:{name:'Breeze staff',art:'/art/pumpworks/breeze-staff.svg',damage:1,counter:2,reach:2.65,cooldown:.78},
 maul:MAUL_PROFILE,
 pike:PIKE_PROFILE,
 repeater:REPEATER_PROFILE,
 stormglass:STORMGLASS_PROFILE,
 blade:{name:'Clearing blade',art:'/art/pumpworks/clearing-blade.svg',damage:2,counter:3,reach:1.35,cooldown:.4},
} as const;
export type FieldWeapon=typeof FIELD_WEAPON_IDS[number];
export function isFieldWeapon(value:unknown):value is FieldWeapon{
 return FIELD_WEAPON_IDS.some(weapon=>weapon===value);
}
export const fieldReachLimit=(weapon:FieldWeapon,marks=0)=>FIELD_WEAPONS[weapon].reach+learnedReach(marks);
export function fieldReach(weapon:FieldWeapon,distance:number,marks=0){
 if(weapon==='pike'&&distance<PIKE_PROFILE.minimumReach)return 'too-close';
 return distance<=fieldReachLimit(weapon,marks)?'ready':'out-of-range';
}

export const TWO_HAND_FITS={'fit-bow':'bow','fit-staff':'staff','fit-maul':'maul','fit-pike':'pike','fit-repeater':'repeater','fit-stormglass':'stormglass'} as const;
export type TwoHandFit=keyof typeof TWO_HAND_FITS;
export type TwoHandWeapon=typeof TWO_HAND_FITS[TwoHandFit];
export const twoHandedWeapon=(weapon:FieldWeapon|null):weapon is TwoHandWeapon=>weapon==='bow'||weapon==='staff'||weapon==='maul'||weapon==='pike'||weapon==='repeater'||weapon==='stormglass';
export const isTwoHandFit=(action:unknown):action is TwoHandFit=>typeof action==='string'&&Object.hasOwn(TWO_HAND_FITS,action);
export type FieldItemState='unissued'|'packed'|'equipped';
export const BOW_DRAW_SECONDS=.38;
export const BOW_STILL_RADIUS=.18;
export const BOW_TRACE_MS=280;
export const ROD_SWEEP_MS=240;

type ForgedWeapon='maul'|'pike'|'repeater'|'stormglass';
export type FieldLoadout=Record<Exclude<FieldWeapon,ForgedWeapon>,FieldItemState>&Partial<Record<ForgedWeapon,'packed'|'equipped'>>;
export function equippedFieldWeapon(gear:FieldLoadout):FieldWeapon|null{
 return FIELD_WEAPON_IDS.find(slot=>gear[slot]==='equipped')??null;
}

export function wieldWeapon(gear:FieldLoadout,weapon:FieldWeapon):FieldLoadout{
 const unequip=(slot:Exclude<FieldWeapon,ForgedWeapon>):FieldItemState=>weapon===slot?'equipped':gear[slot]==='equipped'?'packed':gear[slot];
 return {rod:unequip('rod'),bow:unequip('bow'),staff:unequip('staff'),blade:unequip('blade'),
  ...(gear.maul?{maul:weapon==='maul'?'equipped' as const:'packed' as const}:{}),
  ...(gear.pike?{pike:weapon==='pike'?'equipped' as const:'packed' as const}:{}),
  ...(gear.repeater?{repeater:weapon==='repeater'?'equipped' as const:'packed' as const}:{}),
  ...(gear.stormglass?{stormglass:weapon==='stormglass'?'equipped' as const:'packed' as const}:{})};
}

export const STAFF_PUSH=.9;
export const STAFF_PULSE_MS=300;
export type StaffPulse={from:Point;to:Point;until:number};
export type BowDraw={from:Point;remaining:number;practice:boolean;reed?:boolean;seconds?:number;radius?:number};
export type BowTrace={from:Point;to:Point;until:number};
export type RodSweep={from:Point;to:Point;until:number};
