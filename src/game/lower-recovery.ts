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
  fellAt: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER - RECOVERY_WINDOW_MS),
  receipt: z.uuid().nullable(),
}).strict().refine(drop => canStand(drop.room, drop.point, LOWER_WORLDS[drop.room]));
export type LowerRecovery = z.infer<typeof lowerRecoverySchema>;

export function lowerRecoverySite(drop: LowerRecovery | null | undefined, now: number):
  { room: LowerRoom; stop: Stop; expiresAt: number; expired: boolean } | undefined {
  if (!drop || drop.receipt) return;
  const expiresAt = drop.fellAt + RECOVERY_WINDOW_MS;
  const expired = now >= expiresAt;
  return {
    room: expired ? LOWER_ROOMS[0] : drop.room,
    stop: {
      id: LOWER_RECOVERY_STOP,
      name: expired ? 'First-aid parcel' : 'Dropped field ration',
      point: expired ? landingPickup : drop.point,
      text: 'Recover your packed oatcake.',
    },
    expiresAt,
    expired,
  };
}
