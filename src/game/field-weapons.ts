import {MAUL_PROFILE} from './gatekeeper-maul.ts';
import type {Point} from './world.ts';

export const FIELD_WEAPON_IDS=['rod','bow','staff','blade','maul'] as const;
export const FIELD_WEAPONS={
 rod:{name:'Sounding rod',art:'/art/pumpworks/sounding-rod.svg',damage:1,counter:4,reach:1.8,cooldown:.46},
 bow:{name:'Field bow',art:'/art/pumpworks/field-bow.svg',damage:1,counter:3,reach:3.6,cooldown:.82},
 staff:{name:'Breeze staff',art:'/art/pumpworks/breeze-staff.svg',damage:1,counter:2,reach:2.65,cooldown:.78},
 maul:MAUL_PROFILE,
 blade:{name:'Clearing blade',art:'/art/pumpworks/clearing-blade.svg',damage:2,counter:3,reach:1.35,cooldown:.4},
} as const;
export type FieldWeapon=typeof FIELD_WEAPON_IDS[number];
export function isFieldWeapon(value:unknown):value is FieldWeapon{
 return FIELD_WEAPON_IDS.some(weapon=>weapon===value);
}
export const TWO_HAND_FITS={'fit-bow':'bow','fit-staff':'staff','fit-maul':'maul'} as const;
export type TwoHandFit=keyof typeof TWO_HAND_FITS;
export type TwoHandWeapon=typeof TWO_HAND_FITS[TwoHandFit];
export const twoHandedWeapon=(weapon:FieldWeapon|null):weapon is TwoHandWeapon=>weapon==='bow'||weapon==='staff'||weapon==='maul';
export const isTwoHandFit=(action:unknown):action is TwoHandFit=>typeof action==='string'&&Object.hasOwn(TWO_HAND_FITS,action);
export type FieldItemState='unissued'|'packed'|'equipped';
export const BOW_DRAW_SECONDS=.38;
export const BOW_STILL_RADIUS=.18;
export const BOW_TRACE_MS=280;
export const ROD_SWEEP_MS=240;

export type FieldLoadout=Record<Exclude<FieldWeapon,'maul'>,FieldItemState>&{maul?:'packed'|'equipped'};
export function equippedFieldWeapon(gear:FieldLoadout):FieldWeapon|null{
 return FIELD_WEAPON_IDS.find(slot=>gear[slot]==='equipped')??null;
}

export function wieldWeapon(gear:FieldLoadout,weapon:FieldWeapon):FieldLoadout{
 const unequip=(slot:Exclude<FieldWeapon,'maul'>):FieldItemState=>weapon===slot?'equipped':gear[slot]==='equipped'?'packed':gear[slot];
 return {rod:unequip('rod'),bow:unequip('bow'),staff:unequip('staff'),blade:unequip('blade'),
  ...(gear.maul?{maul:weapon==='maul'?'equipped' as const:'packed' as const}:{})};
}

export const STAFF_PUSH=.9;
export const STAFF_PULSE_MS=300;
export type StaffPulse={from:Point;to:Point;until:number};
export type BowDraw={from:Point;remaining:number;practice:boolean};
export type BowTrace={from:Point;to:Point;until:number};
export type RodSweep={from:Point;to:Point;until:number};
