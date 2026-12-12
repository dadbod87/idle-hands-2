# How a find changes the next trip

December 11, 2026 · design direction and proposed experiments

Nick wants the social world and earned skills of Ultima Online alongside the depth of character builds and item choices he enjoys in Diablo IV and Path of Exile 2. Build an original town where gear changes how someone plays and what they can do with neighbors. Preserve the current illustrated world, quiet work timers and ability to make progress on your own. Treat the game as a commercial-quality release. No licensing, monetization or launch decision follows from that standard.

## The first interesting choice

The survey locker already offers a good decision. With no practice or training, the Sounding rod offers a four-damage counter, 1.8 tiles of reach and 0.46 seconds between attacks. The Field bow offers a three-damage counter, 3.6 tiles of reach and 0.82 seconds of recovery plus a stationary draw. Both are Common. The player's choice depends on what they enjoy. See [existing profiles](../../../src/game/field-weapons.ts) and [earned bonuses](../../../src/game/weapon-practice.ts).

Show the two choices at the bell, let players try both without spending materials, then repeat the comparison using their actual training and practice. Keep the feel of stepping out of a charge and landing a counter distinct from finding space for a shot. A player who prefers town life should find equally satisfying craft and home decisions.

## Principles for the next playable build

- **Three ways to grow already exist.** Practice belongs to the equipment family, scarce training points are refundable at the bench, and discoveries open new patterns or tools. Explain these through the item or the next action. Never advertise an unreachable bonus. The current Pumpworks cap is rank four.
- **Keep rarity separate from suitability.** Common gear should remain useful. Uncommon rewards can specialize. A Rare should have a recognizable source, silhouette and reason to use it. Show the name as text, plus a shape and color. Show tradeoffs before confirming equipment changes. Include lost offhand benefits, minimum range, draw, reload, wear and any lost spell.
- **Keep the bag usable.** A tap should answer “What is this, where did I get it and what changes?” Keep the item selected through a successful swap. Preserve manual arrangement, keyboard navigation and undoable choices. Never replace an item or spend a resource because a player inspected a tile.
- **Make routes worth remembering.** Let a boss, gathering route or commission teach a specific pattern. Pair a guaranteed first reward with something visible in town. A later return might supply a chosen finish. Never gate the main route behind a lucky roll or require all coworkers online together.
- **Respect time away.** Let completed work wait safely. Avoid expiring streaks, escalating daily chores and punishment for having a busy workday. A useful next destination and a visible change at home should bring players back.

## First proposed build experiment · the bell maker

A resident who finishes the survey learns a reversible modification at the forge. Pick one fitting for the Sounding rod. A bare rod remains a valid choice. Show exact consequences in Gear, allow free removal at the safe bench and make the new profile usable at the bell. These are prototype values only.

| Fitting | What it changes | What the player gives up |
| --- | --- | --- |
| Bare | Keep the existing short recovery and counter | No special effect |
| Brass echo | A well-timed counter rings a second note and adds one counter damage | Add 0.12 s to recovery |
| Reed wrap | Add 0.3 tiles to maximum reach | Lose one counter damage |

Compare both fittings with bare gear at zero and capped practice. Check the real timing of the opening and the shortest viable route to a win. Reject a fitting that dominates every opener or makes a held attack better than reading the enemy. Keep the common rod and its marks intact. No random modifiers, sockets, extra currencies or shared-market repricing in the first trial.

Before implementation, unify the displayed and applied profile across practice, shared encounters, lower floors and saves. The server validates entitlement, fit and revision once. Reject mid-fight swaps, stale revisions and duplicate requests. Prove reconnect, refund, replay, migration and recovery before adding another family. A visual effect can never award a second hit.

## A parallel maker choice

Prototype a work apron with one swappable pocket. A seed pocket surfaces the next ready bed. A joiner's pocket surfaces the current work order and route back. Both use already confirmed information and neither advances a timer. Make the fitted detail visible in the outfit. A neighbor can recognize a specialist without seeing private supplies.

## Playtest questions

Observe a fresh arrival and a returning maker on desktop and a small phone. Record where the player hesitated and what they expected. Ask which item they chose, what they gave up, and what they would do on a second visit. If they can only answer with the rarity color, revise the choice. If they miss the effect with sound off, revise the art. If the change needs a tutorial page, simplify the interaction before adding more loot.
