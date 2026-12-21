# Idle Hands 2 · December playable build

[December 12 local checkpoint](handoffs/2026-12-12-lantern.md) · Test the core first. The woodland expedition is an optional local prototype outside the December release requirements.

December 12 review · Working target for December 31, 2026

Give someone a fresh character and let them find their way without coaching. They should recognize their character, leave a visible mark on the town, and have a reason to come back tomorrow. Aim first for a reproducible local build with fictional residents. Invited online play needs the separate [preview decision](PRIVATE_PREVIEW_PLAN.md). The dates below are targets for active development sessions.

## Current playable checkpoint

[Main ffd41f50](handoffs/2026-12-11-accepted.md) passed the neighborhood acceptance checks. It includes the original version of the travel pack, market reactions, character comparisons and practice combat. This replaces the earlier 08a1a39b review baseline. The 753-commit gap is closed.

The [local playtest at a73fe0f4](../evidence/IH2-247/REHEARSAL.md) combines [the traveler and view](../evidence/IH2-244/VISUAL_REVIEW.md), [returning to gear](../evidence/IH2-245/INSPECTION.md), [reading the hopper](../evidence/IH2-246/EXCHANGE.md) and the [prebuilt solo package](../../README.md#prebuilt-local-playtest). These changes are ahead of main. The clean local run passed 796 game and database checks and 387 distinct browser cases. Prioritize two uncoached player observations and physical mobile testing before adding a new region.

- The optional first morning, gathering, timed work, placement and Journal return give the first session a purpose. Shared restoration, outings, homes, sewing and the Pumpworks give later sessions depth. The recorded new-resident walkthrough pre-opened the bridge. Test a truly empty district before assuming a lone player will progress.
- The [market](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/desktop-market-carrier.png) has a clear road and landmark. The small frontal figure and carrier compete at a similar scale. Walking through the open foreground should reveal who moved and what they crossed. Town workers, waterways and birds already animate. Tie a few responses directly to the player.
- [Gear](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/phone-night-shift-gear.png) shows useful individual icons and the selected lantern. [Bag](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/phone-pond-chime-bag.png) spends much of a narrow screen on one item's details and extra destinations. Keep the grid anchored while inspecting and returning. Give the traveler a recognizable worn pack as well.
- In the [archive](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/phone-archive-strike-opening.png) the opening is announced below the character. In [Briar Hollow](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/phone-briar-two-thumb.png) the controls take a large share of the screen. Keep accessible text and make the target's pose tell the same story. Still captures cannot establish timing, latency or enjoyment. Review recorded motion and play it by hand.

## December 12 decision

Keep the illustrated style and the current camera choice. The original traveler silhouettes, brighter straps and contact marks hold up better in motion. On a small screen the worker and traveler still converge near the stall. A visible counter opening matters more than another particle pass. Keep the current progression costs and practice curve until a player has compared both choices at the locker. The roadmap dates below are observation and acceptance targets. Most implementation work is already available locally.

1. **Before December 18**, watch one new player reach the bench, place a planter and choose what to do during the next job. Check a real phone in portrait and landscape. On the narrow layout, verify that Places makes the depot outside the initial camera easy to find.
2. **Before December 24**, have a progressed player compare the rod with the bow, switch equipment, detect the hopper opening with sound muted, and find their way back to the bench. Keep the shell and opening readable when the two actors overlap. Record the first wrong assumption in each route.
3. **December 25–31**, prioritize any lost progress, input lock or illegible feedback. Repeat only the affected local checks during iteration, then validate the complete frozen source before release review. The [local measurements](../evidence/IH2-247/PERFORMANCE.md) leave software rendering above the desktop frame target. Review the real device results before deciding on a fallback. Invited play remains a separate decision.

## One route to prove first

From a fresh arrival, gather the required materials, make and place a planter, then start another job. Walk past the market while it runs. Try a safe practice exchange **if unlocked** or help the bridge. Return by Journal, collect once and reload. Tomorrow the planter should be where it was left and unfinished work should make sense. Run a second, explicitly progressed resident through a live Pumpworks encounter, recovery and return. Never accelerate progression to fit the demo.

| Target | Build and verify | Stop condition |
| --- | --- | --- |
| Dec 11–14 · 243 | Completed in PR #110. Preserve the accepted main and diagnostic records. | Reopen only for a demonstrated regression. |
| Dec 15–18 · 244 | Compare the four updated travelers, ground contacts, pack and worker greeting in both camera modes. | A new observer can point out the player, facing and terrain change without labels. |
| Dec 19–21 · 245 | Carry the same outfit into Gear. Pick up, inspect, compare, wear, pack and return to the same slot on phone and desktop. | The player can tell what changed without hunting through the list. |
| Dec 22–24 · 246 | Practice bell, then one moving enemy. Read the windup, step clear, turn and land a counter. | A muted replay distinguishes miss, block, hit and counter and explains damage taken. |
| Dec 25–31 · 247 | Freeze additions, fix regressions and repeat the fresh, returning and two-resident routes against the release build. | Verify exact source, restart, compatibility and playability. Record unresolved issues and a known good rollback point. |

## Implementation notes

1. **Movement and identity.** Keep Phaser and the original illustrated style. Prototype on Aster with four facings and all seven frame indices from src/art/variety.ts. Use a clearer shoulder silhouette, planted feet, alternating arm swing and a small settle on stopping. Give the pack a flap and contrasting clasp from behind, one strap from the side and straps in front. Compare against the existing scale before changing camera zoom. Keep foot anchor, reach and collision fixed. Reuse one pose description for local, nearby and Gear rendering. Check the other three residents, coat, cape, lantern, headwear and seated/crafting poses before making it universal. A cosmetic pack must never imply possession of the recoverable field satchel.
2. **Cause and effect.** Drive contact from actual displacement after collision resolution. Sample the same ground geometry used by TownRoads. Alternate a small grass bend with a dry path scuff and opt-in sound. Let one nearby worker glance up, then resume carrying after the player passes. Give the worker a cooldown and test standing at the boundary. No emissions against a wall, on teleport, menu, hidden tab or room load. Pool effects locally, cull offscreen and avoid new network traffic or idle work. Keep muted and reduced-motion equivalents.
3. **Bag.** Reuse existing inventory IDs, arrangement, server checks and keyboard focus. Keep worn and carried states distinct by shape and text. Put the most relevant action next to the selected item, show the consequence before committing and preserve explicit use. Restore focus, scroll and selection after returning. Verify a full bag, duplicate stacks, delayed confirmation and a rejected action.
4. **Combat.** Extend existing WorldScene impact, combat-cues and enemy opening logic. Show immediate anticipation on input. Synchronize recoil, contact shape and optional sound with the confirmed outcome once. Try a 50 ms pose hold on a heavy counter only. Never pause simulation, extend an opening or displace authoritative feet. Compare against no hold in motion. Keep warnings clear of thumbs and effects. Test late and repeated replies, misses, defeat, recovery, muted play and reduced motion.

## Shipping discipline

The #108–110 consolidation is complete. Keep the clean playtest checkout separate from evidence updates. Batch local changes before opening a review. Verify the eventual exact candidate and main after merge. Follow [Actions policy](ACTIONS_USAGE_POLICY.md). No change to spending, saved services or the original game.

Use 1440×900, 390×844, 360×640, 320-wide, 844×390 and 200% text. Record a comparable walk and fight before and after. Check touch, pointer, keyboard, readable targets and half the viewport available for play. Measure desktop p95 frame time against 20 ms, initial compressed transfer against 5 MB and sustained physical-phone performance against 30 fps. Label emulation explicitly. Require physical-phone review before invited beta. Keep the existing database, restart, concurrency, visibility and exact CI gates.

If time slips, cut the second terrain effect, extra fittings and additional enemies first. Protect movement, the first craft, honest combat feedback, save recovery and a repeatable startup. If acceptance slips, report a local candidate with its remaining gaps. Park Bellwether Quay, chart, ferry, new regions, more recipes and wider combat progression until this route passes. Resume the safe coastal walk first.

## Review record · December 11

Reviewed the source, GitHub heads and runs, December 4 captures and prior handoffs. No runtime change or fresh live playthrough. On a5990510, npm run build passed with a chunk size warning. The system Node 26 run failed three pinned-runtime checks. Running the same test files with Node 24.22.2 passed 563 with 85 skipped. No database or browser acceptance claimed. The December 4 record lists 383 collected browser cases across three groups. The review branch passed npm run check:plan (194 tasks and ten tracker tests), python3 tools/verify-game-skills.py and git diff --check. The generated prompt selects IH2-243. No hosted runs or retries requested.

## Later December 11 implementation

The [neighborhood handoff](handoffs/2026-12-11-neighborhood.md) supersedes the initial branch and queue status above. The pack, ground contacts, worker greeting, counter feedback, Gear comparison and solo launch are now implemented in the candidate. Keep the remaining acceptance checks in the table. Review the [build and loot proposal](design/BUILD_AND_LOOT.md) after those checks.
