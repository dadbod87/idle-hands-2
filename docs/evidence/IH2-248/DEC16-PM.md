# December 16 afternoon · From the hive to the field

Continue on `feat/stormhart-footwork` after the [noon handoff](DEC16.md). Keep the morning ZIP and existing saves. IH2-248 remains open.

## Follow a bee · 06cbd0f6

At the gate the western hive was offscreen at 320 and 667 pixels, with only an edge visible at 360. A gate scout now lifts off from a clover patch. Follow it to the outside of the posts. Walking away breaks the escort. Tap the straw or step in by hand to bait the rush. Move clear, then strike the reeling Bailiff. The creature, both counters, one comb, the workshop candle and moths are part of solo play.

- The scout and fruit routes share a footprint-aware boundary. No new collision, stored route, automatic attack or free comb. A brief wing sound shares the wildlife lane. Reduced motion keeps a still bee.
- Production build, 28 focused rules and audio checks, 26 solo Hollow browser cases. Automated Chrome with a pass at the trail and no chalk verified the guide at 320, 360 and reduced-motion 667. Covered steering away and a repeated tap. Retained the independent 1280 walk. The local 540 × 840 recording from an unlocked trail profile shows the scout, charge, two counters, walk, roll and wick. Decoded 21.66 s of video and 21.72 s of game audio.
- Observe someone without instructions. Can they spot the bee, decide to follow it and tell where safety ends? Check on actual phones.

## A third answer to the leap · ca06598e

In solo Pumpworks, equip the field bow. As the Hopper crouches for a straight rush, back up along its line. Look for a gold cattail and loose fluff above the shell. Stop, then tap it or press Space before takeoff. A successful draw snaps the reed, cancels that leap in place and uses the ordinary counter. Running during the draw cancels it. A sideways cut with rod or blade, a step and return, and a brace still work. The new interrupt excludes splash, chained shifts, practice and shared combat.

- 61 focused rules tests. The initial 18-case browser selection passed 17. A queued Step check sometimes missed the 140 ms buffer under load, including three of five repeats of the noon game. Moving its first Step later exposed a valid rod interrupt on five consecutive runs. The test now acts during the windup with the bow and checks that both shortcuts are rejected. Ten repeats passed across the two builds. The complete 18-case selection then passed together. The new touch and keyboard tests cover movement, timing and health with the readout hidden and sound off.
- 1,435 isolated PostgreSQL and domain tests passed, plus restart checks for housing, receipts, journal, outings, sessions and active work. Includes earlier rules coverage. No change to the stored field record or authority for shared fights.

## What the camera can see · 02e1300a

A development profile at the boarding house showed distant slate, trees, road curves, signs and benches consuming drawing time. The current camera now selects whole curves, including their round ends. The three coats of road paint keep their original order. Bounds include the tip of a sliding sign, low tree shadows and the eastern cairn. Distant art stays available for backtracking without a new texture or timer. Player-specific visibility, movement, collisions and saves are unchanged.

Compared extracted offline builds in local Chrome 159.0.8154.59 on the same Mac. The baseline is 705af696. The candidate was built from the application sources committed as 02e1300a. Reduced motion, clear day and fixed saved coordinates for the image comparisons. Separate production build and 16 targeted street, sign and town checks passed.

| Width | Median ms to frame after readiness, before → after | Worst observed ms, before → after | Minimum card clearance | Median submitted vertices per sampled frame, before → after |
|---|---|---|---|---|
| 320 | 597 → 562 | 643 → 646 | 20 px | 100,518 → 46,452 |
| 390 | 545 → 530 | 573 → 551 | 20 px | — |
| 667 | 584 → 576 | 647 → 590 | 13 px | 108,501 → 51,093 |
| 1280 | 575 → 542 | 588 → 680 | 21 px | 125,016 → 63,972 |

Five fresh contexts per build per width in alternating order. Timing ends at the next animation frame after readiness. The slowest desktop sample regressed despite the better median. Nine matched positions at each of 320, 667 and 1280 covered arrival, boarding house, west meadow, East Commons, orchard, river, pond, South meadow and Nell. Nineteen of 27 pairs were identical. No differing pixel exceeded 32 channel levels. Geometry counts include all WebGL draws during a 460 ms settled sample. These are local emulations with concurrent tests, not hardware or battery guarantees.

Six three-second eastbound walks per build at each width. Median Chrome task time fell from 1,083 to 599 ms at 390 and from 1,233 to 775 ms at 1280. Both builds recorded a median 181 animation callbacks per walk with zero median gaps over 25 ms. This measures main-thread cost, not a gain in displayed FPS.

## Shared arrivals

Ten local browser contexts on one Mac with an isolated PostgreSQL host. Count from submitting login to seeing an enabled first ferry choice. On the noon code the ninth staggered arrival took 14.84 s under load. Separate processes did not eliminate stalls. Instrumenting WebGL and holding earlier contexts' animation frames after the letter brought the final three choices below 1.7 s, versus over 15 s while all were drawing in a separate instrumented run. No context losses were detected. The experiment left networking live and restored all frames before movement. These diagnostic controls are absent from the game. Keep normal rendering. Repeat on distributed hardware before setting a join budget.

### Repeated comparison with ordinary rendering

The group sequence was one arrival, then three groups of three. Each fresh database run verified all ten names from independent sessions, distinct spawns, refusal of an eleventh seat and a walk to the bench. Same machine, same profiling hooks, Chrome Metal renderer, concurrent automated work. Last three ferry choices in seconds, measured separately from navigation commit.

| Run | Game | Seat 8 | Seat 9 | Seat 10 |
|---|---|---|---|---|
| 1 | 02e1300a | 1.43 | 1.39 | 1.32 |
| 2 | 705af696 | 8.83 | 9.13 | 8.76 |
| 3 | 705af696 | 12.83 | 12.69 | 12.64 |
| 4 | 02e1300a | 2.17 | 2.14 | 2.09 |

The two groups support keeping the camera changes. There is still a late-join penalty. Check real phones and independent machines with ordinary traffic before increasing map size.

## Wax, windfalls and the way back

- **379939c2**. A skep, a rolled candle and Nell’s flying shuttle now lead to a reversible waxed cuff. Swift stitch shortens a solo field bow draw from 380 ms to 300 ms or 250 ms at fine quality. Walking stitch permits 1.25 or 2.2 tiles during the draw instead of 0.18. Gear can reverse or store the single piece. 91 focused rules and 15 selected browser cases passed, including reload and the moving spring reed shot.
- **3a285fbb**. At a wrapping solo cart, challenge Bramley. Follow his raised wing, move under the apple and return three before dropping two. Success finishes the existing snack. Losing leaves the half-hour timer untouched. The original v1 ledger and exclusive lock prevent two tabs from claiming the same parcel. No shared time or economy change. 23 rules and 13 Chromium orchard and commons cases passed. Tested failed rally, retry, feet and saved snack count at 320, 667×375 and 1280 with emulated touch or keyboard. The local 11.46 s recording with game audio uses the two apples from the fresh trip and a restored position at the cart.
- **0a2295c7**. At the recovery bed or via the Journal, one choice now walks to the shelf along the lower walkway. Pickup is still explicit. In a real solo save the old Journal stopped at the entrance and a second request triggered a lunge. The new route reached the shelf without beginning a fight on desktop, narrow and short screens. Practice guidance respects the worn cuff. 50 domain checks, five chase and equipment cases, five reed cases and a moving bell shot passed. The bell test uses an unobstructed diagonal after a first target beside the locker failed to produce the intended move.

Offline automated journey on 379939c2, 360×740 emulation. Started from the ferry without an imported character. Earned the woodland print, comb, mole reward, shuttle patterns and both bank seals. Laid the appeal rug, harvested a radish, rolled wax, wove the cuff, reversed its stitch and borrowed the bow. Defeat exposed the extra Journal step. A subsequent counter gained Archery rank 1. Picked apples, started a parcel, served the radish and completed three tea deliveries. Scripted controls and snapshots, including corrected inputs and detours. No human playtest or physical device claim.

## A detour that matters

A fresh narrated solo journey in a 360 × 740 Chromium viewport ran 30 minutes 18 seconds. This was directed automation with pauses and corrected inputs. The player crossed town, tended a planter, earned the comb and both crab seals, laid a rug, learned a weave, packed fruit, cooked preserves, lost and recovered the satchel twice, defeated Hopper on the third attempt and returned with the seal and a stamped vest. The recovery detour exposed the extra tap and encounter risk addressed above. The journey does not measure how easily a new human player learns these systems.

- 65bc9358 corrects two keyboard tests for the first Journal focus stop. Both passed on rerun.
- ae9ee0f4 adds The Dry Address. One optional solo chapter, no forced itinerary. Existing victories count. Align opposite paddles, choose a permanent sail or lantern using a learned craft and bring Miri back. Learn her glaze with a preserve recipe. One jam lure can extend the bear’s missed rush opening by 450 ms. No second snack. 21 focused domain checks and ten browser cases passed including prepared states, touch and simulated controller input.
- c38704d6 adds a shaded stone threshold, a worn approach, dial, lamps and steam. The first film showed the player disappearing behind Miri’s counter. The revised approach stops in front at 320, 667 and 1280 widths. Three chase and three revised arrival cases passed across the two iterations.
- A copy of the earlier half-hour save survived the change. Repaired the spring, learned the recipe, reloaded and used the glaze in the Hollow. The observed opening was 2,950 ms. Local After-noon captures include First half hour, Willow spring and Meadow with game sound in the two story clips.
- Ten local seats and the Stormhart pair passed through victory and host restart at c38704d6 with clean exit. The earlier ae9ee0f4 run finished assertions but hung during cleanup and was stopped. These are browser clients on one host. Shared restoration, full town liberation, physical devices and uncoached play remain open.
