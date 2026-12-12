# Earned adventurer attributes

**Design candidate, November 30.** Residents can earn Strength, Dexterity and Intelligence over time. Weapon practice still measures proficiency with a specific tool. Attributes give a resident a build that carries across tools. All three start at the same baseline, and there are no starting rolls or classes.

| Attribute | What it changes | First playtest |
| --- | --- | --- |
| **Strength (STR)** | Maximum Health | Try one additional Health per raised tier, on top of the current eight. The second tier is the first that changes the number of unarmored Collector hits a fully healed player can survive. |
| **Dexterity (DEX)** | Time between attacks | Try 5% less weapon recovery per tier, with a 10% ceiling in the first two-tier playtest. The warning, bow draw, telegraph and one-counter-per-opening rule keep their original timing. |
| **Intelligence (INT)** | Maximum Mana for spells | One Mana at baseline and one more per tier. The first spell is a staff Ward that absorbs one damage from a hit within 2.2 seconds. The regular staff pulse keeps working without Mana. |

## Earning a choice

A few distinct milestones confer one training point each. For the first two, use the filed Pumpworks survey and Pip’s completed delivery commission. Both are reachable solo and carry server-confirmed records. Future town projects can add options after the first build trial. Each milestone grants once per resident. Practice swings, repeat crafts, repeated deaths, paid items and Collector rematches cannot produce points. This gives weapon practice the steady rhythm and attributes the longer rhythm.

The first study should allow two total training points. Spend both in one attribute for a noticeable specialization, split them, or save one for later. The following milestones can broaden a build if the early choices feel worthwhile. Try a free reassignment at the training station during the playtest, available only outside combat and recovery. A trade-off should be easy to try without replacing a character or losing a town milestone.

## The first playable slice

1. Compare two representative builds against the same saved encounters. Test Strength at eight, nine and ten maximum Health and Dexterity across rod, blade and bow. Check whether choices are observable on a phone and whether beginners can still dodge with the original gear.
2. Award the first two points from distinct, already-authoritative milestones. Show allocated and available points and the next actual effect in a small Journal **Training** card. Test on desktop and phone. Show Health in combat as usual and keep the equipment comparison focused on the weapon.
3. Add Mana and the Ward only after the first balance pass. Show current and maximum Mana while equipped to cast. Prototype a visible cast with one charge per confirmed effect and a fixed prevention limit. Begin with self-cast before opening a teammate target. A declined cast cannot spend Mana.

The server owns total earned, allocated and unspent points. Apply a point with one confirmed action and one revision. An existing character opens at the current baseline. If an eligible old receipt exists, migration or first read may recognize its milestone once, with no duplicate grant on retry, restart or parallel login. A maximum-Health increase during later designs must not act as a free heal during combat. Reassignment at a safe station clamps current Health to the new maximum and preserves current Health when the maximum rises. No attribute resets on disconnect or defeat. Use one permanent allocation for both Pumpworks floors while keeping the current Health rules for each floor. When Strength drops, clamp both saved Health values in one write. Preserve an unconscious resident at zero until the normal wake action.

Accept the first slice only after new and old saves earn once, the same receipt cannot pay two paths, speed cannot bypass a counter window, and all existing encounters remain finishable at baseline. Compare actual players' gear and training choices and whether they can explain the effect after using it. Timing and damage simulations help select starting numbers. The [training](../handoffs/2026-11-30-earned-training.md) and [staff Ward](../handoffs/2026-11-30-staff-ward.md) playtests are separate connected candidates. Player balance and release acceptance remain open.

## Initial balance calculation

Using today's Collector damage, eight or nine Health takes three unarmored hits to fall. Ten Health takes four. With Armor 1, nine Health increases the threshold from four hits to five. These are reasons to keep the first Strength increments small and playtest the interaction with borrowed armor.

The Collector needs four rod counters, six bow or blade counters, or eight staff counters before weapon practice. Reducing attack recovery by 10% keeps those counts and the opening rule intact. Against an ordinary foe in uninterrupted reach, the same change saves roughly 80–328 ms across a full Filter mite fight. Dexterity may matter more across several weaker enemies than in a boss duel, and the first trial should measure whether players actually feel that effect. Use a dense but readable small-enemy pocket for that comparison. Keep the existing tell and dodge times.

Run `node --experimental-strip-types tools/study-adventurer-attributes.ts` to regenerate the calculation from current constants. It assumes every attack lands and ignores movement, defensive play, practice marks and network timing. It does not estimate a real clear time or predict which choice players will prefer.
