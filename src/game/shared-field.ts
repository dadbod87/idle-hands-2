import {BREEZE_PREPARATIONS} from './breeze-spells.ts';
import {FIELD_DRESSING_ACTIONS} from './field-dressing.ts';
import {STORMGLASS_ACTIONS} from './stormglass-caster.ts';
import {REPEATER_ACTIONS,type RepeaterMagazine} from './hedgerow-repeater.ts';
import {PLATE_ACTIONS} from './sluicekeepers-plate.ts';
import {JERKIN_ACTIONS} from './hedgehide-jerkin.ts';
import {PIKE_ACTIONS} from './ditch-keeper-pike.ts';
import {MAUL_ACTIONS} from './gatekeeper-maul.ts';
import {BUCKLER_ACTIONS} from './wicket-buckler.ts';
import {LANTERN_ACTIONS} from './field-lantern.ts';
import {z} from 'zod';
import {ARMOR_MAINTENANCE_ACTIONS} from './armor-condition.ts';
import {TRAINING_ACTIONS} from './adventurer-attributes.ts';
import {VEST_FINISHES} from './field-appearance.ts';
import {TWO_HAND_FITS,type TwoHandFit,type BowDraw,type BowTrace,type RodSweep,type StaffPulse} from './field-weapons.ts';
import type {FieldImpact,HopperMotion} from './pumpworks-chase.ts';
import {MAX_FIELD_REVISION,type PumpworksState} from './pumpworks.ts';
import {LODGING_BEDSIDE} from './lodging.ts';
import type {Point} from './world.ts';

const id=z.uuid();
const stationAction=z.union([
 z.enum(['issue','borrow-bow','borrow-staff','borrow-vest','equip','pack','equip-bow','pack-bow',
  'equip-staff','pack-staff','borrow-blade','equip-blade','pack-blade','equip-vest','pack-vest','oatcake','rest','rematch','wake','recover','replace-satchel','report',
  'start-forge','collect-forge','start-stamp','collect-stamp','equip-riveted','pack-riveted',...JERKIN_ACTIONS,...FIELD_DRESSING_ACTIONS,...BREEZE_PREPARATIONS,...PLATE_ACTIONS,...TRAINING_ACTIONS,...ARMOR_MAINTENANCE_ACTIONS,...LANTERN_ACTIONS,...BUCKLER_ACTIONS,...MAUL_ACTIONS,...PIKE_ACTIONS,...REPEATER_ACTIONS,...STORMGLASS_ACTIONS,...Object.keys(TWO_HAND_FITS) as TwoHandFit[]]),
 z.object({armor:z.enum(['padded','riveted']),finish:z.enum(VEST_FINISHES)}).strict(),
]);
const actionBase={id,revision:z.number().int().min(0).max(MAX_FIELD_REVISION)};
export const sharedFieldInputSchema=z.discriminatedUnion('kind',[
 z.object({...actionBase,kind:z.literal('station'),action:stationAction,
  expectedPlayerId:z.string().regex(/^[a-z][a-z0-9-]{0,31}$/).optional()}).strict(),
 z.object({...actionBase,kind:z.literal('combat'),encounter:id,turn:z.number().int().min(1).max(1_000_000),
  action:z.enum(['attack','brace','eat','reload'])}).strict(),
]);
export type SharedFieldInput=z.infer<typeof sharedFieldInputSchema>;
export type SharedFieldAction=Extract<SharedFieldInput,{kind:'station'}>['action'];
export type FieldRecoveryCheckpoint={room:'lodging'|'pumpworks';position:Point};
export const FIRST_AID_CHECKPOINT={room:'lodging',position:LODGING_BEDSIDE} as const satisfies FieldRecoveryCheckpoint;
export type SharedFieldView={
 playerId:string; serverInstance:string; sequence:number; serverAt:number;
 inRoom:boolean; state:PumpworksState; encounter:string|null; nextTurn:number;
 hopper:HopperMotion; draw:BowDraw|null; impact:FieldImpact|null;
 shot:BowTrace|null; sweep:RodSweep|null; pulse:StaffPulse|null;
 magazine?:RepeaterMagazine;
 returnTo:FieldRecoveryCheckpoint|null; practiceReadyAt:number; message:string;
};
export type SharedFieldReply={ok:boolean;replayed?:true;message:string;view:SharedFieldView};
