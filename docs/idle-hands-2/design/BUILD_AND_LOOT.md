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

### December 12 · Do not ship the first Brass echo tuning

[Offline sample](../../evidence/IH2-247/fitting-study.json) · [Reproduction script](../../../tools/study-bell-fittings.ts)

At point-blank range, Brass echo scored higher than the common rod in 40 of 80 matched opening samples and tied in 40. The recovery cost rarely took enough away to matter. In four of 16 configurations an eager repeat from windup actually dealt more damage than responding 200 ms after the opening. All four used two Dexterity points at a simulated 30 steps per second. The game does not grant this fitting.

Keep the bell as a safe way to learn the trade. For a second design study, let the fitting ring only if the player waited through the shell without a deflection. Give the player a clear audio and visual indication when the note is available. Try an extra 200 ms of recovery in place of 120 ms. The item card can say “Wait for the shell to open for +1 counter damage. Recovery takes 0.2 s longer.” Avoid an additional split-second input requirement.

| Solo example, no marks or Dexterity, 60 steps/s | Input at opening | After 200 ms | After 400 ms | Repeat from windup |
| --- | ---: | ---: | ---: | ---: |
| Common rod | 6 | 6 | 5 | 5 |
| Original Brass echo proposal | 7 | 6 | 6 | 6 |
| Clean echo study | 6 | 6 | 6 | 4 |
| Reed wrap | 5 | 5 | 4 | 4 |

The clean version beat the common rod in 20 samples and tied in 60. Repeating from windup lost to a 200 ms response in all 16 configurations. This still favors the fitting for a patient player at close range. Before committing to it, compare moving targets and missed openings, measure full encounter time and damage taken, and test whether someone understands a lost note with sound off. Reed wrap gives up one damage when already in range. Its intended advantage needs a route that actually uses the extra 0.3 tiles.

Run `node --experimental-strip-types tools/study-bell-fittings.ts` with the pinned Node. The study uses the real hopper phases and cooldown checks with a stationary resident in reach. It models one recovery window, ordinary follow-ups at the first possible step, zero or 38 marks, zero or two Dexterity points, 30 or 60 steps/s, and solo or shared timing. Each comparison uses delays of 0, 100, 200, 300 and 400 ms. The eager case issues repeated attempts from windup. This excludes travel, network delay, survival and later openings. The figures describe test cases rather than player probabilities.

## A parallel maker choice

Prototype a work apron with one swappable pocket. A seed pocket surfaces the next ready bed. A joiner's pocket surfaces the current work order and route back. Both use already confirmed information and neither advances a timer. Make the fitted detail visible in the outfit. A neighbor can recognize a specialist without seeing private supplies.

## Playtest questions

Observe a fresh arrival and a returning maker on desktop and a small phone. Record where the player hesitated and what they expected. Ask which item they chose, what they gave up, and what they would do on a second visit. If they can only answer with the rarity color, revise the choice. If they miss the effect with sound off, revise the art. If the change needs a tutorial page, simplify the interaction before adding more loot.
