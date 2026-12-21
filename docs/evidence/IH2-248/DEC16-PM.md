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

## One trip from a clean ferry to a personal homecoming

**Playable in solo.** At the spring, Miri keeps a second cup for her brother Ivo. An optional tussle with Hydraulic can bring him home. Alternately, follow a parcel into Moonpool, guide the light and ask Stamp to carry a message. A resting moth can help. Both paths remain playable. The first message determines the ending of this story. The cart, Ivo and the workshop stay in the same save. This is a small story with a resolution, not a complete campaign or a liberated town.

- 058c1410 · Intercept the ram as the brass glows or step aside, then grab the fleece while he rests. Move across the charge to pull a burr free. A second pull saves both bells on the stall. Three bumps end the attempt. Leave on foot without losing the existing repairs. 39 focused tests and seven Chromium cases passed. The second pull commits before the celebration. Tested regression through defeat, touch and keyboard, failed writes, reload and a rematch offer. Isolated PostgreSQL run passed 1,445 tests and restart checks on this revision.
- b6fecdd3 · The second cup. Ivo rolls in from the east. Compose, hear, undo, hang or pack a four-note tune. On workshop entry the latch and melody share one activity voice. A quick exit or mute stops playback. The first browser pass exposed decorative notes in the accessible names of the keys. Explicit names and a dedicated editor fixed the issue. 19 focused tests and three emulated widths passed. Verified one expected sound buffer on entry with effects enabled and no such playback with saved mute. No microphone recording.
- 3387f3ab · A carved chime stand beside the doorway lights each note, fades behind the actor and stays still for reduced motion. Twelve related browser cases passed across two story routes, the field, ram, office, spring and parcel.
- Independent offline run on the stand build, fresh local profile, desktop Chrome using 360 × 740 touch emulation. The run used ordinary inputs including touch and keys, instrumentation for observation, no inventory or progress fixtures. Watched the ferry, took the parcel, reloaded at the stump, reached the locker, lost a fight, recovered the satchel, won with a rod, sealed the field, repaired the wheel and learned Flying shuttle at Nell’s. Fitted the rug and stretched a sun sail. Walked to Echo Cleft, rang the three bells, lit the office, met Stamp, returned to summon Ivo, composed a chime, walked home and reloaded at 352 seconds. Retuned after packing and came home again. Closed at 405 seconds with no page errors or network access. A covered Journal tap and an incorrectly named recovery selector timed out and were corrected in the running browser. This was a directed test with pauses, not a measure of novice completion speed.
- ae483c60 · The trip revealed stale practice guidance halfway across the bridge and an inappropriate retreat offered during combat or at lost property. The bell lights a brass path toward the bridge. The story now recognizes a paused fight, crossing or safe shelf. Three real-time chase and three far-bank/pause cases passed. No changes to damage, save format or shared scoring.
- Regression baseline ede69ed6 · all 683 native browser cases completed. 264/264, 142/144 and 274/275 passed. Notebook, Bag and Personal Tools expected an outdated keyboard order. 65bc9358, ae9ee0f4 and dc11e630 track Find a page, Open bag and the story bookmark. All three passed together in a separate run. This does not establish an all-green full run on the newer branch.

Local After-noon evidence includes Hydraulic, Homecoming and Story walk. The 12.60 s ram and 32.94 s homecoming clips contain the game’s audio. They continue a copy of the earlier half-hour save. Homecoming predates the carved stand. Story walk shows the stand on the independent fresh route. No physical phone, hardware controller, human comprehension or shared story outcome was verified here.

## Dry bank visibility · a203299d

The east approach to the practice bell could put the trainee under the frame while the location card covered the forge. Hang the sign farther out, fade oak through the avatar and move the room name into the header. A first pass cut the 844 × 390 doubled-text canvas to 132 px. A shared line for the game and room titles restored the view. Sixteen targeted Pumpworks browser checks passed together after correction, covering the chase, loss, recovery, bow, earned range, Sluice Step, muted feedback and both far-bank clues. See Bell/before and Bell/after in the local handoff for matched frames.

## An invitation after the ending · 0fbfc507

A solo resident who sent Stamp can go back after Ivo arrives and help the ram. Make a workshop chime and untangle Hydraulic, in either order. Journal → Story → Call Hydraulic at the picnic pavilion. Choose to play your own four notes, then walk across the boards. Step off and back for a repeated note. Afterward the ram can graze or walk in the square behind you. The original five-note song, coastal friend and shared pavilion still have their own behavior. This is the end of the spring story. The full campaign and liberation of occupied towns remain future work in STORY_AND_RESTORATION.md.

Six pavilion cases exercised the familiar and personal songs. An offline continuation of the same traveler who used the moth played the four notes, reloaded and switched the companion off and back on. The companion can lag behind on a tight reversal. Check following distance on real phones and with another companion before expanding it.

## Move back into the swing · 024a016c and 09a3c0f3

The first trip exposed an awkward miss just beyond the rod tip. After a clean solo Hopper leap, start a rod attack up to 0.85 tile short and close the distance within 360 ms. The character winds back and strikes only when the feet reach normal range. Retreat, loss of control, closing the opening, a new revision, changing weapon, guarding or expiry cancels. No automatic movement, bonus reach, new damage or extra input. A strike already in reach remains immediate. Existing fin, bow and splash responses and the shared server rules stay separate.

The previous hand prop could stick out on the wrong side as the character turned past the enemy. Pivot from the painted grip and trail the brass cap toward contact. Seventeen automated browser cases covered touch, keys, reversed facing, oversteps, flank interrupts, bow and Step. In the 3366451c offline recording, a prepared rod carrier crossed the bridge, sidestepped two leaps, closed on each, ran out of a splash and returned for the third counter. Full health and six rod marks. That clip starts with gear issued. The independent ferry run below acquired gear normally.

## High windows · 3366451c

Cast light from the upper panes across the cutaway. Grates, worn stone, water sheen and wall shading stay below the characters and warnings. Planks, wet patches and ordinary stone select distinct existing footfalls. A small ripple follows a moving boot in shallow water unless motion is reduced. The shore and window paintings share one retention policy. Quick return kept both, walking away released both and re-entering restored them. Twelve browser cases passed alongside 23 focused rules checks. Local comparisons in High windows and Rod pair the same camera and counter scenario. Combat frames are captured live and can differ in timing.

### Another fresh start

Chrome offline with 360 × 740 touch emulation and keyboard shortcuts, fresh profile, no inventory, position or story seed. Started The-Last-Ferry.html, took Pip's parcel, reloaded at the stump, found the wren and returned the receipt. Borrowed gear and rang the bell. A premature swing missed. Opened the Journal in combat, resumed, cleared the Hopper and retrieved the seal. Repaired the wheel, learned Flying shuttle and stretched the sail. Solved the mirrors, brought Stamp to the story, welcomed Ivo, composed and heard a chime, reloaded, packed it and changed the tune. 239 seconds including automation pauses, no HTTP requests or page errors. This measures an informed script, not a new player's expected completion time.

A copied snapshot of that character continued in another offline context. Freed Hydraulic, played the personal tune at the pavilion and verified the companion after reload. The 14.1 s encore and 11.94 s rod recordings use the game's audio bus. These are real rendered gameplay captures with automated input. The earlier 30-minute exploration and 405-second homecoming above remain separate evidence.

## A correction on the way back · 5686697b

The first ten-seat run reached victory, but one phone stopped short of the meadow after restart. The next ordinary run passed. A separate controlled 409 on the same walk reproduced the symptom at x 42.60, y 32.29. It does not prove the cause of the original interruption. On the patched client the same intervention continued to x 51.28 within 2.3 s and reached server-confirmed x 101, y 79.56. An active same-square Company guide to South Meadow can use the existing one-time Places recovery. Require the same service, resident and walk, foreground, no panel, no door and a fresh response within 1.5 seconds. Only the walk survives. Discard the callback. The returning phone test now injects that correction while the other player walks normally.

The solo build excludes town mode. All 478 extracted files match by SHA-256 between 3366451c and 5686697b. The latter is the delivery candidate. No save migration was introduced for the recovery.

## Verification and safe resume · 5686697b

Active game branch feat/stormhart-footwork. Source 5686697b5a9cda0c501eacef600f0d8f11ce5075. The subsequent 86d64949 change is a browser verification adjustment only. Use the latest verified branch tip and preserve newer work. The output folder is December-16/After-noon. Open Field-notes.html locally, or extract the complete solo archive and open The-Last-Ferry.html in regular Chrome. Use a separate profile and location for tests. Do not overwrite a previous build or move a live file-origin save.

- 1,451 tests passed with isolated PostgreSQL, followed by the service restart proof. Verified a saved property and job and reconnection. Production compilation passed with the existing large-chunk warning.
- Ten independent browser contexts in a disposable Company town, nine other residents visible per client. Stormhart victory, host restart and persistence passed with the returning phone receiving one deliberate movement correction. This exercises the named scenario. It does not establish general co-op fairness or performance on a real network.
- Narration, pause, entry and Journal passed at 320, 390, 667 and 1280 widths offline. Existing press and fox-die profiles from December 15 loaded. The isolated planter test process stalled after its first browser exited. Preserved the planted profile, reopened the same path and verified its upgrade, one harvest after maturity, one planter, saved zero volumes and both mutes. No personal saves used.
- A copy of the spring traveler kept the seal, sail, moth route, freed ram, workshop rug and 0121 chime. After waiting for save confirmation, toggled grazing and walking through separate reloads at 360, 667 and 1280. A reload dispatched immediately after the tap could precede the asynchronous write. Keep a visible save acknowledgment and test interrupted changes.
- The older complete third browser shard on 3387f3ab passed 284/286. Both exact destination rosters omitted Willow spring. After correcting the expectations, desktop and phone passed on 5686697b. The 51-case focused set passed 49 on the first attempt. The 1280 ram rescue finished but left the player outside inspection range. A separate four-case repeat passed. The test now walks back using Places after reload and retains the replay assertion. All three sizes passed on the adjusted test. These are separate runs. There is no all-green full browser result at this tip.
- The remaining unstable case is the 360 × 740 western scout double tap. The served test passed three of five on a dedicated repeat after earlier failures. The other three widths passed the focused set. Six ordinary offline taps and double taps reached the overlook. On the delivery build, an additional timing probe reused the old pointer target after 0, 100, 180 and 250 ms. The last two missed by 32 and 46 screen pixels as the camera moved and became ground walks. Recomputing the flower's current location passed at all four delays. This explains one way to reproduce the symptom. It does not show every runner failure has the same cause.
- All checks here were local automation. The clips use actual game audio, and the new story trip uses emulated touch and keyboard shortcuts. No claim of physical-device performance, uncoached onboarding, owner acceptance, a full campaign, restored towns at scale or release readiness.

### Next playable check

At the western gate, make it easy to follow the moving bee after a second tap without taking away deliberate steering. Compare taps on the last visible petals with taps on fresh ground. Keep a one-tap escape and avoid replaying the sound, attack or reward. Also watch a newcomer find the Journal, step back into a rod counter with sound off, and find the post-story tune. Then use Miri's service to change a route back into the world. Continue on the same branch. No merge recommendation until the full exact-tip checks, save compatibility, real phone/controller testing and owner review are complete.

### Measured crossings and cold entry

A separate 14-minute 390 × 844 offline Chrome run of 5686697b completed 84 recorded transitions. The browser stayed visible and reported zero crossing retries. The workshop stash, trim, framed print and postmark stayed intact. After collection, used JS heap was 23.99 MB after the first round and 25.24 MB after the fourteenth. The endpoint counts were 20,245 DOM nodes and 486 listeners in both rounds. There were 50 released paintings. No inference about total GPU usage, phone heat or leak freedom.

Excluding round one, median crossing durations were 54.6 ms out of the workshop, 18.9 ms into the trail, 39.8 ms on trail reversals and 18.4 ms back into the workshop. The first workshop exit took 183.3 ms. The maximum repeated workshop exit took 127.6 ms with a 116 ms frame. Continue to profile scene creation and painting before expanding terrain. Visibility flags alone cannot rule out a transient blank frame.

First batch, 40 entries with other jobs running, five per kit and width. Median ready-following animation frame in ms from noon 705af696 to offline 3366451c, whose extracted files match 5686697b. 320 × 640 was 578 → 602, 390 × 844 was 608 → 638, 667 × 375 was 616 → 554, 1280 × 800 was 597 → 645. The location element ended at least 12.6 CSS px before the playfield. These timings do not demonstrate a universal cold start improvement.

Second batch on the exact delivery archive after the other game tests, 64 fresh contexts, eight per width per build in alternating order. Median next frame went from 484.6 to 494.9 ms at 320, 501.2 to 487.8 at 390, 509.7 to 477.0 at 667 and 495.7 to 490.4 at 1280. The slowest desktop trial rose from 505.2 to 562.0 ms. Marlow and the boarding house sign were clear in the 667 × 375 and 1280 × 800 review respectively. Review the 320 capture separately. Earlier camera culling measurements are a different metric from these entry times. Local Checks/Performance.md contains the tables and sample sizes.

The local guide archive was extracted into a separate test folder. The repository portable test passed at 1440 and 320, covering the chart, pocket, reload and garden. Checksums for the game ZIP and guide ZIP respectively are 95b4fc8f8d1adda0d7950e897f574590f791f4123d9d8ba27679b51c4a9f9d18 and 4571a12ea224e88ae63da45e40d68db76312737df6740a561c885a7b7bca9446. The smaller archive is the standalone game. Keep either archive separate from previous playtest locations.
