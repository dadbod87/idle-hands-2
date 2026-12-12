# Armor condition, repairs and replacement

**Design candidate, November 30.** Armor has a useful life. A smith can restore it a few times, with a lower condition ceiling after each repair. Eventually the piece breaks and a new one is worth making. The player keeps their patterns, dyes and cosmetic unlocks. Worn clothes and headwear continue to show independently of protection.

## What a player sees

Equipment shows **Armor 1 · 54/80 condition** and a short **Worn** or **Broken** label when protection changes. Choose the vest at the forge to see the price, the restored condition, and how many more repairs it can take before paying. Keep a warning before breakage and a clear cue when protection stops during an encounter. A broken vest can stay in the Bag with no effective Armor. Repair it at the forge if it has a repair left, or salvage it once the final repair is spent.

The craft decision should be understandable at a glance. Patch the vest cheaply for the next outing, commission a replacement for a longer life, or borrow basic gear to get back on your feet. Repair kits and new patterns can become useful specializations after the first loop works.

## First playtest

- Use the crafted riveted vest. Start at 100 condition and try 2 wear per landed hit with the vest equipped. A real hit uses its current protection, then wears the vest when the protection absorbed damage. A full lower-floor brace and the upper brace’s one-point bruise cause zero wear because the armor absorbed nothing. Misses, town time, logout and days away also cause zero wear. A roughly intact vest can last many encounters.
- At the forge, try 100 → 80 → 60 → 40 as the successively lower repair ceilings. A repair only appears when it restores condition. Repairs can restore a piece at zero condition until the last repair is spent. At the last ceiling, use the remainder before replacing the piece. Try a lower material cost than making a new vest so both choices are worthwhile.
- Today's Armor 1 vest keeps its one point until it breaks. When a sturdier Armor 2 piece exists, try reducing it to Armor 1 below 25 condition. Avoid fractional protection or surprise changes to the minimum damage.
- Keep the survey locker’s basic loan available as a fallback. The loan can be exchanged once back in safety. It has no transfer or salvage value. Try a short-life loan so a crafted vest with the same Armor rating can cover a longer trip. If players consistently prefer the loan, adjust crafted service life or a distinct use before charging for repairs.
- Retain unlocked finishes when replacing a worn-out vest. Try a small fixed amount of scrap for deliberate salvage after breakage. Check that the return cost never funds a replacement on its own. Makers should have deterministic ways to replace essential gear without relying on rare loot.

At 2 wear per settled hit, a fresh vest absorbs 50 hits before its first repair and at most 140 over its full life with all three repairs. Players who repair early trade some remaining life for readiness. Exact wear, repair prices, thresholds and salvage values are playtest defaults. Review them alongside [earned Strength](ADVENTURER_ATTRIBUTES.md) so a stronger character and an intact vest provide distinct choices without trivializing the Collector.

## Ownership and verification

Use a durable owned instance when a player can have multiple copies or sell one to a neighbor. Save its defense, current condition, repair ceiling, dye and finish. Keep forge and brass-stamp receipts outside that instance so a replacement never revokes training or cosmetic eligibility. On an eligible hit, update damage, condition and any defeat checkpoint in one server transaction for both Pumpworks floors. Hold locks in a consistent order for damage, defeat and repairs. The next attack uses the committed post-hit protection, including an Armor drop on the final use. On a repair, validate the same owned instance and expected revision, take materials, and update condition and ceiling once. Equipping, packing, moving Bag slots or trading cannot reset wear. Replay and interrupted writes conserve the item, material totals and the original result.

Open old saves at full condition while preserving existing equipment and finishes. Keep one-time recipes and visual awards separate from the copy that wears out. Test the final protected hit, weakened higher tier, spent repair limit, stale quote, save failure, defeat, restart, replacement affordability and phone readability. Watch how often real players abandon an expedition to repair. Adjust if ordinary upkeep costs more play time than the next outing gives back. The connected prototype is described in [the November 30 handoff](../handoffs/2026-11-30-field-armor-pilot.md). Its prices and thresholds are candidates for a first-player playtest.
