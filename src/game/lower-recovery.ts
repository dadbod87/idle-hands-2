import { z } from 'zod';
import { LANDING_BENCH, LOWER_ROOMS, LOWER_WORLDS, type LowerRoom } from './lower-pumpworks-room.ts';
import { canStand, type Stop } from './world.ts';

export const RECOVERY_WINDOW_MS = 30 * 60_000;
export const LOWER_RECOVERY_STOP = 'lower-ration-recovery';
const landingPickup = { x: LANDING_BENCH.point.x + 1.35, y: LANDING_BENCH.point.y };

export const lowerRecoverySchema = z.object({
  id: z.uuid(),
  room: z.enum(LOWER_ROOMS),
  point: z.object({ x: z.number().finite(), y: z.number().finite() }).strict(),
  item: z.literal('field-dressing').optional(),
  fellAt: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER - RECOVERY_WINDOW_MS),
  receipt: z.uuid().nullable(),
}).strict().refine(drop => canStand(drop.room, drop.point, LOWER_WORLDS[drop.room]));
export type LowerRecovery = z.infer<typeof lowerRecoverySchema>;
export const recoveryItem=(drop:LowerRecovery|undefined|null)=>drop?.item??'oatcake';
export const recoveryName=(item:ReturnType<typeof recoveryItem>)=>item==='field-dressing'?'field dressing':'oatcake';

export function lowerRecoverySite(drop: LowerRecovery | null | undefined, now: number):
  { room: LowerRoom; stop: Stop; expiresAt: number; expired: boolean; item: ReturnType<typeof recoveryItem> } | undefined {
  if (!drop || drop.receipt) return;
  const expiresAt = drop.fellAt + RECOVERY_WINDOW_MS;
  const expired = now >= expiresAt;
  const item=recoveryItem(drop);
  return {
    room: expired ? LOWER_ROOMS[0] : drop.room,
    stop: {
      id: LOWER_RECOVERY_STOP,
      name: expired ? 'First-aid parcel' : item==='field-dressing'?'Dropped field dressing':'Dropped field ration',
      point: expired ? landingPickup : drop.point,
      text: 'Recover your '+recoveryName(item)+'.',
    },
    expiresAt,
    expired,
    item,
  };
}
