export const armor = [
  {
    key: 'jerkin',
    name: 'Hedgehide Jerkin',
    absorb: 1,
    condition: 36,
    wear: { glancing: 1, heavy: 3 },
    service: 'Patch at the sewing table',
    source: 'Woodland tailoring pattern',
  },
  {
    key: 'plate',
    name: 'Sluicekeeper’s Plate',
    absorb: 2,
    condition: 96,
    wear: { glancing: 2, heavy: 4 },
    service: 'Refit at the forge',
    source: 'Dry-side forge pattern',
  },
];

export const impacts = { glancing: 2, heavy: 3 };
export function armorContact(item, impact) {
 return {
  damage: Math.max(1, impacts[impact] - item.absorb),
  wear: item.wear[impact],
 };
}
