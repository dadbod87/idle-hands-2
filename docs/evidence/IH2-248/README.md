# Footwork playtest · December 12

These are captures of the compiled local game at the rematch checkpoint. Characters and progress are synthetic. The portrait and short landscape sizes are emulated in Chrome.

| Encounter | What to look for |
| --- | --- |
| [Briar Hollow on a phone](bear-390-start.png) | After returning to the clearing, the player stands inside the rounded end of the charge lane. The lowered shoulders match the sidestep cue. |
| [Bailiff rematch](bear-1280-rematch.png) | One paw lifts. The sweep stays aimed at the place the player left. |
| [Stormhart counter](hart-1280-dodge.png) | The bolt lands at the previous casting spot while the player keeps 88 HP. |
| [Short landscape](hart-844-start.png) | Check the antler tips, all three actions and the lightning cue. |
| [Silt hopper](hopper-1280-clear.png) | The player has crossed the edge of the locked lunge. The field strip reads clear. |

To repeat, run npm run build followed by bash Play-Combat.command --check with the local PostgreSQL 16 tools and Chrome. Check the browser responses and the pictures together. A clear warning is provisional until the server resolves the attack. The [handoff](../../idle-hands-2/handoffs/2026-12-12-footwork.md) records test scope and remaining checks.

## Bailiff poses

[Patrol, lowered rush, raised paw, recovery and appeal](bailiff-poses.png) show the five poses drawn by the local Bailiff painter. This is a three-times-scale software rendering of the same drawing commands against a flat background. It omits Phaser compositing, player overlap, the ground, HP and lane cues. The earlier game screenshots above predate the shoulder, muzzle and paperwork pass.

The 360 movement cases in tests/briar-footwork.test.ts use 20 fence approaches, two attack types, three fixed movement intervals and three reaction delays. Each tests all eight keyboard directions. At least two must escape, stay inside the clearing and allow a return counter. Standing still must take a hit. These tests use local simulation. They do not measure real device latency or player enjoyment.

## Mossward poses

[Patrol, sweep facing left and right, opening and pursuit](mossward-poses.png) use the same diagnostic renderer as the Bailiff sheet. The Mossward splays both forelegs, folds its neck and raises the leaf crest while guarding. During recovery the fronds collapse, showing a much lower silhouette. Reduced motion retains these distinct poses and suppresses the foot cycle. Compare the first and fourth silhouettes before relying on color. These original Phaser shapes have no external art dependencies.

## Collector poses

[Idle, lunge, pressure and opening](collector-poses.png) show the original boiler illustrations at three times scale. A centered traveler hid the former pressure pose in the earlier Chrome capture. Both new side vents reach beyond the silhouette. The gauge and stamped receipt sit above the traveler. A drawing-command check caught the receipt touching the underside of the health strip. Lowering the pressure pose by three pixels restored its gap. The game still uses the original contact point and attack timing. Verify the composed result in a new phone browser run.

## Portable Briar Hollow

Run `npm run build:briar` and open `.local/Briar-Hollow.html` in a regular browser. Choose **Practice** to switch drills. No server, town account or internet connection is used. Portable runs have no rewards. The same combat simulation and Phaser painters are used in both editions. Keyboard steering interrupts a tap route. Press Escape to pause and return to the practice menu. Effects start muted.

Check the amber fan by deliberately standing still, then try a chalk footprint. Only the second attempt should open the shell. The appeal teaches two different responses in one round. A visitor who wants another challenge can try all three without a scratch. The optional scorecard forgets everything when the page closes. Verify the tap location at 320 CSS pixels, the two buttons while rotating the phone, and the sound toggle during an opening before accepting the portable build.

[Final Mossward pose](mossward-finish.png) uses the software graphics diagnostic at 3×. The last frame shows the folded trunk and surviving shoot after the 720 ms landing. The sheet checks the shape only. It does not demonstrate camera, animation or audio in a browser.

### Reaction study and optional practice speed

Run `node --experimental-strip-types tools/briar/footwork-study.mjs 1000 127`, then repeat with `--slow` appended. This exercises actual Solo movement and counter geometry at four frame intervals plus jitter. Each trial taps a suggested spot with up to 0.17 tiles of random radial error after the specified delay. A second reaction delay governs the counter. Identical seed schedules for each speed. No browser, network, human reaction data or account state.

| Final Appeal response | Untouched at full speed | Untouched at 70% |
| --- | --- | --- |
| 800 ms | 876 / 1000 | 1000 / 1000 |
| 900 ms | 474 / 1000 | 1000 / 1000 |
| 1000 ms | 13 / 1000 | 1000 / 1000 |
| 1100 ms | 0 / 1000 | 975 / 1000 |

These measure a scripted route. The results motivated an optional learning speed in Solo only. Both actor movement and warning windows use the same scaled clock. It never changes town combat, saves or rewards.

### One hour of in-process timing

[Ten simulated residents](bailiff-hour.json) completed 71,181 server ticks in 3,600 seconds at 1b9fe183. Each client had a fixed simulated delay of 0 to 180 ms on view updates. Action submission was immediate and repeated with the same ID to check receipt handling. Every ninth round paused on a warning. The largest measured gap was 97 ms. The run registered 11,369 wins, 11,369 receipts, 1,417 intentional pauses and zero expired pending counters. Two fired counters had not resulted in wins at shutdown and one more was queued. This tests the earlier initial bout and local event loop. It supplies no database, browser or external network evidence. On newer revisions pass --bear-only to isolate that mode.

[Hopper landing](hopper-fall.png) shows local shapes at 0, 290, 575 and 960 ms. Diagnostic renderer at 3× with opaque fills. The live version uses a translucent shadow, fades after settling, and skips straight to the resting pose in reduced motion. Contact numbers and the landing both use confirmed feet from the final impact.

### December 13 · Gameplay 11144320

The full local Node run passed 800 cases with 85 database-dependent skips and no failures. Production compilation, offline checks, the 13-file café study, the 40 pinned game development files, ten planning checks and the whitespace check passed. Vite still warns about large bundles. The deterministic export extracted and compared all 427 files, including practice and the notices.

The solo control test replaces the DOM, audio device and Phaser camera. It drives a click, drag, pause, warning samples, 70% practice, a complete One oatcake run, a Bare paws loss and replay, and Pip's testimony. Separately, the Bare paws tests move perpendicular to the visible attack direction after 350 ms without consulting the chalk position function for their input. Both entry offsets passed all four bouts at 16, 33, 50 and 80 ms per frame. The simulation reads coordinates directly. This does not measure human reaction, drawing, physical touch or audio quality.

The browser captures above and earlier disposable PostgreSQL checks predate this gameplay revision. Current browser, server, real-device and uncoached acceptance remain open.

### Matched reaction trials

[Per-encounter results](reaction-413.json) for `node --experimental-strip-types tools/briar/footwork-study.mjs 2000 413` and the same command with `--slow`. Each cell shows untouched clears out of 8,000 scripted bouts. The script aims near a valid footprint after the specified delay, jitters frame length and adds up to 0.17 tile of tap error. A reaction time here is a simulated delay after observing a warning. This test does not establish how easy a player finds the fight.

| Delay | Full speed | 70% practice |
| --- | ---: | ---: |
| 300 ms | 8,000 | 8,000 |
| 500 ms | 8,000 | 8,000 |
| 700 ms | 7,990 | 8,000 |
| 800 ms | 7,505 | 8,000 |
| 900 ms | 6,095 | 8,000 |
| 1000 ms | 2,591 | 8,000 |
| 1100 ms | 2,101 | 7,914 |

None of the 112,000 trials exceeded the 45-second limit. These independent simulated bouts are separate from the real-time replay checks.

### Overnight replay checks · December 12–13 Pacific

[Window totals and checkpoints](overnight.json) cover 24 starts at approximately 15-minute intervals from 22:13 through 03:58, including one short final trial before 04:00. Each start ran focused Node checks, then a real-time simulation with ten clients. The first window exercised the Bailiff alone. The remaining windows exercised the Bailiff, Appeal, Final appeal and Mossward with simulated view delays from 0 through 180 ms. The runner submits duplicate actions to test replay and interrupts every ninth cycle during an attack warning.

Across 403,615 ticks there were 38,345 wins, 38,345 victory callbacks, 1,359 deliberate pauses and 0 expired queued counters. The longest observed tick gap was 70 ms. All 24 regression batches finished without failures or a retry. Database-dependent checks were skipped. This is a test of the in-process practice logic, not a load test or a count of persisted rewards. Do not add the separate hour-long trial or scripted reaction trials to these totals.

## December 13 morning · Solo practice and town usability

Play the local build at 60820718. The Solo clearing uses the same original bear painter and hit geometry as Briar practice. The fir and mushroom border, Step action, rewind diagram and print reward belong to the separate Solo page. A stepped path still collides, still costs health if it ends inside the attack, and still needs a deliberate counter. The shared town did not gain a client movement shortcut.

| Observed in Chrome | Player benefit and remaining question |
| --- | --- |
| [Locked rush](solo-1280-sidestep.png) | The rounded edge counts. A tapped destination inside the warning gets a cross. Does a new player know to leave the whole lane? |
| [Two thumbs](solo-320-two-thumbs.png) | The direction ring stays visible as Step starts its cooldown. Try it on actual hardware with the second thumb near the bezel. |
| [Last hit](solo-320-last-hit.png) | Scrub from the locked aim through impact. The dots and diamonds use recorded feet and legal counter positions. The drawing shows the attack geometry and omits terrain. |
| [Woodland press](solo-390-print.png) and [short landscape](solo-667-print.png) | A win produces a private 960 × 1,280 PNG of the clearing with a court note. Only the latest win stays in memory. The test decoded the local image and compared its save link, without writing to a user's Downloads folder. |
| [Tool swap](phone-tool.png) | A 320 × 640 player can hold the saw and see the tool socket at the same time. Captured at 94dba268. |

### Fractional frames

A browser run exposed a positive time remainder too small to advance the Quickstep clock. The game discards sub-microsecond frame tails and breaks on zero progress. Tests include nonintegral frames and both practice speeds. A second movement trial found that a tap followed by Step could drop the remainder of the path. Short taps now cap the burst and longer taps finish by walking until overridden. In an initial 800 ms trial, 274 of 400 scripted bouts finished untouched before the destination fix and 400 afterwards.

[Full-speed matched results](footwork-827.json) use gameplay 850e60c5. Reproduce with `node --experimental-strip-types tools/briar/footwork-study.mjs 2000 827 --fractional`, then add `--step`. The only change to the policy is pressing Step after a tap whenever ready. Each cell is untouched clears across 8,000 independent scripted bouts. The script knows legal footprints and adds a small aiming error. It does not estimate how frequently humans will win.

| Delay | Tap | Tap then Step |
| --- | ---: | ---: |
| 300 ms | 8,000 | 8,000 |
| 500 ms | 8,000 | 8,000 |
| 700 ms | 8,000 | 8,000 |
| 800 ms | 7,480 | 8,000 |
| 900 ms | 6,034 | 7,902 |
| 1,000 ms | 2,596 | 6,736 |
| 1,100 ms | 2,101 | 3,089 |

No trial timed out. At 1,100 ms even Step left 2,370 defeats. Timing and positioning still matter.

### Browser measurements

Run `npm run build:briar`, then `node tools/briar/browser.mjs` with Chrome available. The browser loads the single file offline. Time to Safe trail includes the automation wait from navigation. The sample spans first movement through the results menu, including screenshot overhead. Values are browser animation-frame timestamps. They cannot measure GPU presentation or promise phone performance. All phone views emulate touch and reduced motion. Audio checks exercise opt-in, sample playback and mute. Listening on a physical phone is still open.

| CSS pixels | Safe trail | Frame intervals | Median | 95th percentile |
| --- | ---: | ---: | ---: | ---: |
| 1280 × 800 | 142 ms | 192 | 16.7 ms | 16.7 ms |
| 320 × 640 | 137 ms | 200 | 16.7 ms | 16.8 ms |
| 390 × 844 | 139 ms | 201 | 16.7 ms | 16.8 ms |
| 667 × 375 | 161 ms | 200 | 16.7 ms | 16.7 ms |
| 844 × 390 | 125 ms | 201 | 16.7 ms | 16.7 ms |

### Repeated inputs

`node --experimental-strip-types tools/briar/mixed-input.mjs 100000` runs 100,000 deterministic trials with a 1,700-frame cap per trial. Inputs include direction changes, taps, repeated Step, changing practice speed, canceled walks, healing, counters and a small fraction of frame gaps above 125 ms. Starting simulation clocks range from under a second to five days. The test checks legal positions and per-frame displacement, an advancing clock, bounded hit history, blocked second steps, health limits and one result per terminal bout.

The run at 60820718 made 49,663,618 updates and 211,714 quicksteps. All 167,283 immediate repeated steps were refused. There were 97,101 wins, 674 defeats and 2,225 undecided trials at the frame cap. Incomplete trials include deliberate stops. There were no failed assertions. The checked-in tool uses the same simulation with repo-relative imports, a count guard and a single final output line.

### What passed at each checkpoint

The complete disposable browser run at 604553fb exercised 388 distinct cases. Shard results were 140/141, 116/119 and 126/128. The six failures exposed a real 320 px equipment drag issue and five test assumptions about navigation, nested disclosures, healing after a clean win and independent cooldowns. No automatic test retries were used to turn that baseline green. Later runs are separate evidence.

At 94dba268 the live practice route and two nearby chat cases passed, as did all 11 workshop cases. The new planter trip reached the second depot from the pinned recipe on a 320 px phone at doubled text. Follow-up changes corrected the expected headwear order, the equipped blade stat list and keyboard navigation through the pin. At 06928a40 the equipment comparison, the lower chamber cooldown and three personal tools cases passed.

At 60820718, npm run build, npm run build:briar, node tools/portable-solo.mjs, python3 tools/pack-portable.py, node tools/briar/browser.mjs, node tools/check-portable.mjs and npm run check:offline passed. The portable town covered the chart, pocket, planting and reload at 1440 and 320 px. bash tools/check-server-disposable.sh ran 1,043 checks on local PostgreSQL 16 with zero failures and zero skips. Real database restarts retained housing, job progress, the journal and the active outing. Vite still warns about large chunks. The checks use synthetic residents and no hosted town.

### Portable artifacts

The regular packing script verifies extraction and all 427 file contents. The delivered copy moves the files to the root of the ZIP and uses Readme.txt for START HERE.txt. Byte verification covers every uncompressed entry, including licenses. Use a stable folder and browser profile. The practice page keeps no persistent progress.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| Briar-Hollow.html | 1,784,695 | be60c6ae6ffe954e3f1c2b989364203d8dee21496cbcd4abb30d4f95caee105e |
| Idle-Hands-2-Solo.zip | 2,104,980 | 6b23e12b38fc23335fb587409e860d8376787ae178472b7dbeb14ca489e6fa24 |

### Final browser coverage

[Checked build IDs and results](morning-browser.json) separate the original full run at 604553fb, all 119 cases in the second group at 06928a40, and the final targeted runs at 60820718. Compare the spec ID and title in each Playwright JSON report. All six original failures passed among the 42 focused cases on the final gameplay build. The 42 comprise 18 bag, 11 workshop, 5 crafting clarity, 3 personal tools, 2 nearby chat and one each for Briar Hollow, Pumpworks and Lower Pumpworks. No focused case was skipped or marked flaky. The 119-case repeat was also clean. Counts overlap. The three complete groups still need a common candidate for the merge gate.

The [planter shopping list](phone-pinned-planter.png) shows the next available ingredient after scrap, at 320 px and 200% text. Keyboard traversal includes the optional recipe pin. The full heading clears the fixed header and there is an 8 px gap between navigation and unpin. Test with a new player to see if they can follow the route after leaving the bench.

### Running the local checks again

From the game root on Node 24, `node tools/briar/check-windows.mjs 7200 900` starts two hours of focused tests and ten-client simulation in 15-minute windows. It creates a fresh local evidence directory, records the checked revision and saves each attempt separately. A failed subprocess can retry once within the remaining window. A second error stays visible and the overall command fails after the remaining windows. This foreground process cannot resume a closed app or a sleeping machine. It starts no recurring service.

A two-window smoke test with 42 and 21 seconds as arguments completed twice with 21 wins and 21 receipts each. Three standalone tests verify bounded windows, retry behavior and rejection of mismatched receipts even when aggregate totals coincide. These checks are additional to the 1,043 at the gameplay checkpoint.

### December 13 · Two-hour local run

[Per-window results and gameplay revisions](morning.json) cover eight starts from 06:23 to 08:08 Pacific. The final window was shortened to finish by 08:22:36. A local supervisor ran focused tests before each timed trial. All eight batches passed on their first attempt with one database-only skip per batch. The separate disposable PostgreSQL run above covers the database cases.

Across 7,072 seconds of simulation, the ten clients completed 139,135 ticks, 12,774 wins and 12,774 victory callbacks. There were 362 deliberate pauses and 0 expired queued counters. The largest observed tick gap was 70 ms. Simulated view delays ranged from 0 to 180 ms. The trial replays submissions to check deduplication without a network connection.

The reusable command added at 059a0016 also completed two 300-second windows with 84 passing checks in each and 535 matching wins and callbacks in each. Those overlapping trials are excluded from the two-hour totals. No background job was installed.

## December 13 · Paw shuffle and the Dry Socks Society

The [new workshop](joinery-desktop.png) retains the original occupied floor tiles. Compare the [narrow display](joinery-phone.png), [first earned stamp](stamps-phone.png), [craft reward](marigold-rug.png) and [combat reward](sluice-rug.png). All captures use temporary browser profiles. The field art comes from original SVG sources listed in the provenance ledger. Rebuild the room and weaves with `node tools/create-workshop.mjs`.

- 2ea700e3 and d37ba2e9 give solo Pumpworks a committed 1.26-tile Step over 120 ms. Recovery is 1.65 s. Holding a direction always wins. The neutral version looks to either side, then toward the room at the boundary. No invulnerability. `node tools/briar/sluice-sweep.mjs` sampled 59,168 eligible lunge geometries from the marked aim. Exactly 1,000 had no neutral step before the wall correction. All cleared the committed lane within blade reach afterward. This is geometry coverage, independent of player reaction time.
- 0fbb4c04 adds one stamp per solo kit in a reported rematch. Only a freshly witnessed, counter-only clear without contact qualifies. A guard still reduces damage. A retreat starts over. A pre-update fight can finish and keep the original seal but cannot claim a clean history it never recorded. At a86c7e21 an explicit close-range attack can wait through the last 180 ms of a clear lunge. Contact, backing out, stale state, pausing, changing gear or losing the opening drops it. Shared movement and the server action protocol are unchanged.
- 377b3983 passed 70 repeated targeted Chrome checks across desktop, portrait and landscape. These cover a tap and keyboard queue, ordinary openings, the rematch stamp and Journal reload. 97b4640a passed two further end-to-end Chrome cases from the rematch through mounting the print and reloading in the workshop, 1,060 server and domain tests with no skips, the disposable PostgreSQL restart checks, offline checks, and both extracted solo views. Four rug tests at 31788696 covered locked previews, choosing, applying, restoring and reloading at 320, 390, 667 and 1280 px. A follow-up stacks buttons on narrow phones.
- Paw shuffle deals two rushes and two sweeps, allows an exact retry and has a separate streak. A spotless win adds the seventh session ribbon. [Landscape results](shuffle-landscape.png) show the last attack and both restart options. At 377b3983 all five standalone layouts passed, plus 30 same-tab rounds of orientation changes, fresh deals and intentional defeats. An earlier 100-round test on 11c62c88 also passed. At 51bf3689, `node tools/briar/mixed-input.mjs 100000 --shuffle` checked 87,085,069 ticks with 400,975 steps and 330,041 refused duplicates. There were 90,218 wins, 2,440 losses and 7,342 bouts with no decision inside the frame cap. These synthetic outcomes do not measure player difficulty.
- Baseline 6829e609 shared a temporary wear fixture with a focused spec on another port. Three tests consumed the previously changed gear. Treat this run as contaminated. The anti-collision rule is to run the complete shared browser suite with exclusive fixture access, even when the focused preview uses a separate port. No saved town was used.

Physical-phone observation and uncoached play are still needed before closing IH2-248.

## December 13 · Combat sounds and field supplies

- 0873c4f1 adds [six combat cues](ear-320.png), an optional listening game and text feedback with effects off. Opening and swing cues can overlap. Look for a raised paw or lowered shoulders in [landscape practice](667-sidestep.png).
- 4cc819d3 offers the next stocked stop after a confirmed collection on a pinned route. [The bench at 200% text](phone-material-route-200.png) retains a named depot action. The player still collects, returns and crafts. A route cannot grant an item.
- 239f7ca2 lets a player find recent lines by speaker identity within the existing visible history. There is no separate archive. a68f6747 lets players browse the bag before typing, filter by pocket or wear state, and move from the search box to a result and back with arrow keys.
- The eight focused checks at 4cc819d3 passed in Chrome. The full database run there caught a missing entry for workshop-rugs.spec.ts. e912cf98 adds that file to group one. The earlier isolated run on 97b4640a passed 148 + 119 + 128 browser cases. It predates the rug selector, sound exercise, chat scope and bag filters.

### Local candidate e912cf98

The clean checkout passed the build, design, plan, skill and offline checks. The disposable server runner passed 1,063 tests with zero skips. Real PostgreSQL restarts preserved housing and receipts, outings and signed sessions, workshop decorations and active jobs. These runs used temporary local data.

Run `node --experimental-strip-types tools/briar/sluice-cadence.mjs` for the movement check. At 920 ms into a lunge warning, a neutral Step begins at the target. Queue at the first eligible frame, advance through impact, then resolve the queued attack. All 29,511 combinations of eligible positions, angles, melee kits and update rates from 16 to 144 Hz cleared and countered. This scripted sequence uses ideal input timing.

Standalone Chrome practice passed at 1280 × 800, 320 × 640, 390 × 844, 667 × 375 and 844 × 390. First-bout animation frame intervals in the local browser measured 16.7 ms median and 16.7–16.8 ms p95 across 192–203 samples per view. The portable check passed at 1440 and 320 pixels including a reload, chart, garden and pocket. Hardware and uncoached touch checks remain open.

The handoff uses the extracted portable files at the ZIP root with START HERE.txt named Readme.txt. Open Play.html after extracting all 434 entries together. SHA-256 for the local handoff files follows.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| Briar-Hollow.html | 1,787,822 | 433b787d5caa0829068da0312d110269797b8bbe7a5d336ea51d640a79b8dd6b |
| Idle-Hands-2-Solo.zip | 2,130,579 | e92c0e0fd984ab180d75a85091ad1395e152e53919d376586003f2191898d776 |

### How late can the player react?

Run `node --experimental-strip-types tools/briar/footwork-study.mjs 320 293 --fractional --shuffle` in the local checkout. Repeat with `--step`, then with `--step --slow`. The [40,320 bouts](deal-reaction.json) use the same starting seeds, four base frame durations, small changes in frame time and tap error of up to 0.17 tile. A simulated fighter always chooses a marked escape and strikes when in reach. Rows use the six deal indices in shuffle.ts. Figures below count untouched wins out of 1,920 at each fixed delay.

| Delay after warning | Walk | Tap and Step | Tap and Step at 70% speed |
| --- | ---: | ---: | ---: |
| 300 ms | 1,920 | 1,920 | 1,920 |
| 500 ms | 1,920 | 1,920 | 1,920 |
| 700 ms | 1,920 | 1,920 | 1,920 |
| 800 ms | 1,799 | 1,920 | 1,920 |
| 900 ms | 1,447 | 1,896 | 1,920 |
| 1000 ms | 25 | 1,630 | 1,920 |
| 1100 ms | 1 | 273 | 1,920 |

At 900 ms the 24 contacts after Step were all rushes. At 1,100 ms that strategy lost 1,254 bouts at normal speed. Keep the slower practice option easy to find. In the first human session watch whether the shoulder cue reads soon enough for a late dodge. These inputs already know the safe marks and cannot measure discovery.

### Browser verification

The [clean candidate report](browser-day.json) from `bash tools/check-browser-disposable.sh all` and `node tools/summarize-browser-evidence.mjs` covers 402 unique cases on e912cf98. All 152, 119 and 131 passed without skips or flaky results. The [phone chat capture](chat-filter.png) shows the speaker filter after muting a matched player. The [illustrated field guide](FIELD-GUIDE.md) follows the separate bear drill, a solo sidestep and the workshop payoff. Offer the guide after an uncoached attempt so the first read of the encounter remains observable.

### Four-hour combat watch

[Sixteen sequential samples](day.json) used ten simulated clients with view delays of 0 to 180 ms, deliberate cancellations and duplicate submissions. There were 25,829 wins, 25,829 victory callbacks, 0 expired counters and 747 deliberate pauses over 14,298 simulated seconds. The largest tick gap was 68 ms. Every focused test batch passed without retries. Each window records the checkout at its start. Edits continued between samples. This measures the local practice loop, without HTTP or human input.

| Starting revision | Windows | Wins | Callbacks | Expired |
| --- | ---: | ---: | ---: | ---: |
| 6829e609 | 5 | 8,082 | 8,082 | 0 |
| 4cc819d3 | 2 | 3,232 | 3,232 | 0 |
| e912cf98 | 6 | 9,701 | 9,701 | 0 |
| 877f2bcd | 3 | 4,814 | 4,814 | 0 |

## December 13 · Acorn audit and practice recovery

The [gold mark](gold-mark.png) tests whether a player can choose a particular safe exit. The other exit is still an honest dodge. A receipt is tied to one of four attack positions, never to a number of retries. A retreat resets the haul. Compare the [winning slip](audit-recap.png) and the [rehearsal result](dodge-rehearsal.png). Attempting the attack again leaves the original loss and souvenir intact. In 68aa2d60, the review shows the original and rehearsal on the same timeline. Samples use the last known position at the selected time, then the true final position for each impact.

The Acorn audit study paired [raw taps](acorn-study.json) at fcf9e459 with [centered taps](center-study.json) at 45994eb9. Run node --experimental-strip-types tools/briar/footwork-study.mjs 1600 657 --fractional --audit --radius=0.35 once with and once without --center. Repeat with --step, --slow and both flags. Radii are 0.17, 0.35, 0.55 and 0.7 tiles. The seed, simulated reaction time and starting frame distribution are shared. Each build ran 1,075,200 bouts. The script knows the correct chalk mark, so these figures measure input tolerance and timing. Physical play and cue discovery remain open.

| Full four-acorn wins in 9,600 attempts | Raw | Centered |
| --- | ---: | ---: |
| Walk, 500 ms, 0.35 tile | 9,339 | 9,600 |
| Walk, 500 ms, 0.55 tile | 8,663 | 9,154 |
| Step, 900 ms, 0.35 tile | 8,973 | 9,255 |
| Step, 1,000 ms, 0.17 tile | 8,660 | 8,640 |

Centering helps imprecise taps but can cost a late player a shorter escape. It stays optional and never changes strike reach, enemy damage, Step duration or recovery. No hidden targets are available during Bare paws.

On 342c2ea8, node --experimental-strip-types tools/briar/mixed-input.mjs 100000 --audit --buffered executed 96,557,598 ticks, rejected 224,295 duplicate requests and saw 81,832 wins and 3,315 defeats. The remaining 14,853 trials ran to the frame limit. On 59fbfe79 the single-file Chrome test used the color of the painted acorn to aim touches through 100 untouched wins across all six orders. The page held 132 DOM elements at each fifth result. That count alone is not a memory profile.

### Craft, dress and furnish

Inspect the [earned honor](field-honor.png), [favorites](favorites.png), [rematch stamps](socks-recap.png), [future nook](nook.png) and [room comparison](room-comparison.png). The screenshots use emulated browser dimensions. A favorite saves an item key for this resident. It grants no ownership. The project list estimates several new jobs, accounts for the first short planter once, and leaves starting and collecting each job to the player. It is a scratch list for the visit. Check whether a new player expects the list to shrink on collection. Bench filter changes and the pinned recipe route must never start a job.

## December 13 · Footwork school and the fitting mirror

The local playable source is 9f426826. See the [player guide](FIELD-GUIDE.md). **Footwork school** lets the player practice either move before getting hurt. It walks a disposable traveler into a real attack and copies the lock into the same rehearsal used by Last hit. Compare [the school](school.png), [four closing chevrons](rush-count.png) and [two paths at the same instant](retry-route.png). A school attempt cannot replace the actual incident. On a retry of that incident the gold ring is the rehearsal, the white dot is the original.

See [six mixed input runs](rehearsal-stress.json) for the input and isolation checks. Across 600,000 synthetic bouts, 290,758 retries left the original state intact. The script aims at known exits. A trial that reaches its frame limit has no result and is excluded from the win and defeat counts.

The [planner](bench-plan.png) and [fitting mirror](fitting.png) last for the visit. Changes to the equipped outfit leave the kept portrait alone. Check [errands](errands.png) after reloading with the same resident. In the [museum](museum.png), try an earned print [in the room](easel.png). The display decision is separate from the preview.

### Download verification

The single-file spar and the complete offline package were built from the same revision. Extract the package before opening Play.html. The offline files omit shared-town features such as nearby chat. Browser storage can depend on both the file path and the browser profile. This delivery is local and does not update any hosted world.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| Briar-Hollow.html | 1,798,133 | c44a82939995342456f55b7869d25a2297a6202aba784ff21c615591007525f5 |
| Idle-Hands-2-Solo.zip | 2,146,285 | 04c4f67b5c3c8f645af4cb969028e54df4502f5383e05ad776c826c7dd7040ca |

The ZIP has 435 individual files at their extracted relative paths without an enclosing directory. Readme.txt contains the offline instructions. Compare all files to the portable build, verify CRCs and compare the enclosed spar with the standalone copy.

Build the companion with python3 tools/field-book.py. Field-Book.html is 1,024,849 bytes, SHA-256 10d76bdf05f01b8c7e806ffd97c2867f5613a0c39a6735d27bd942009166a919. The offline Chrome check in tools/check-field-book.mjs expanded every hint, decoded all twelve images, followed all four chapters and marked all twelve actions at five sizes. No page overflow at 100%, 150% or 200% root text size. It does not know the player's save.

### Timing a dodge

The [lesson study](school-timing.json) tested 1,176,000 fresh starts, alternating available chalk marks with deterministic frame noise at 30, 60 and 120 Hz. Each cell shows the latest tested reaction delay with at least 950 clears in 1,000 trials at each frame rate. Inputs occur at the first simulation boundary after a delay, in 50 ms increments. These are timings for the specific opening lessons with a correct target, not advice to wait.

| Lesson | Walk | Step | 70% walk | 70% Step |
| --- | ---: | ---: | ---: | ---: |
| Rush | 950 ms | 1,050 ms | 1,350 ms | 1,550 ms |
| Sweep | 1,000 ms | 1,150 ms | 1,450 ms | 1,650 ms |

### Counter delivery

Compare the [fixed wait](queue-profile.json) with [continuous observation](continuous-profile.json). Each run used ten in-process clients for fifteen minutes per profile. The late profile assigns view delays from 150 to 285 ms. The ordinary range is 0 to 180 ms. Jitter adds up to 75 ms in either direction and discards out-of-order views. Actions are immediate. No HTTP, packet loss or physical touch delay was simulated. The reference revision identifies the logic under test. The baseline's last command ran after the candidate existed and explicitly used the unchanged default checkCounter path.

| Snapshot delay | Baseline expired / queued | Revised expired / queued |
| --- | ---: | ---: |
| Ordinary with jitter | 75 / 2,433 | 0 / 2,433 |
| Late | 1,043 / 2,354 | 0 / 2,354 |
| Late with jitter | 1,085 / 2,355 | 0 / 2,355 |

The client may wait up to 420 ms after contact only while it checks continuously with gaps of at most 100 ms, with server evidence dated no later than 260 ms after contact. The player must still press during the explicit input window, stay safe and remain within reach. An expired counter can still be followed by an ordinary attack in this script. Win totals alone would hide the lost input.

### Candidate validation

On 9f426826 all 1,091 server checks passed, including disposable PostgreSQL restarts. All 826 offline checks passed. The portable browser checked offline play, the chart, pocket, reload and garden at widths 1440 and 320. The standalone file passed five browser sizes from 320 × 640 to 1280 × 800, including two short landscape screens. These are emulated Chrome views. The additional real-device playtest is open.

### Follow-up checks against the playable source

The [planner comparison](planner-check.json) used node --experimental-strip-types tools/check-bench-estimate.mjs 1000. It exercised 90,000 planter and bridge kit projects including 59,399 starting with a paid planter. Fixtures set initial stock and skill counters and refill ingredients between jobs. The script sends real craft and claim commands and compares unblocked totals for materials, duration and final level. It also checks all 798,619 early claims, 858,018 duplicate receipts and 199,519 mid-job reloads. Of those projects, 8,889 stopped at a storage limit identified by the planner. This exercise does not simulate the time spent gathering.

The [mix check](mix-check.json) used node --experimental-strip-types tools/briar/mix-check.mjs. At eleven sample rates the conservative peak bound for the selected overlapping sounds was below 0.54 at unit effects volume. Across possible start points of the score, the rush and sweep cues measured at least 9.4 and 14.6 dB above the settled warning mix. The rising opening cue measured at least 6.2 dB above the modeled return to the combat mix using the 220 ms time constant. These are unweighted digital energy ratios. They cannot establish what a player will hear on phone speakers, with custom volume settings or during arbitrary repeated sound previews.

### Ordinary bouts with imprecise taps

The [ordinary aim study](ordinary-aim.json) compares Step, walking, tap centering and both practice speeds on the four ordinary encounters, separately from Acorn audit. Each build of a scenario uses the same seeds. The script recognizes the safe marks, taps with random radial error and tests seven delays from 300 to 1,100 ms. It does not measure how quickly a new player notices the warning. Across all combinations there were 1,344,000 starts.

| Clean wins at full speed in 56,000 attempts | Walk | Walk centered | Step | Step centered |
| --- | ---: | ---: | ---: | ---: |
| 0.17 tile | 42,227 | 42,279 | 49,757 | 49,777 |
| 0.35 tile | 41,565 | 42,279 | 48,905 | 49,777 |
| 0.55 tile | 40,347 | 41,372 | 47,402 | 48,635 |

At 70% speed with 0.17 tile error, walking and centering cost four clean wins compared with walking alone. With 0.55 tile error in the same mode, centering improved the count by 1,509. Keep the choice visible to players.

### Full browser run and reproducible delivery

The [full run](browser-afternoon.json) completed 423 distinct Chrome cases at 9f426826. The three groups passed 164, 122 and 137 with zero retries marked flaky, zero skipped and zero unexpected outcomes. The earlier 67a95e43 run passed 416 of 417. Its keyboard expectation went straight from Close to Pin a recipe. That missed the new bench planner. The updated check visits the planner, the pin and then the first craft action in order, including the 200% text layouts. Earlier, the seven-ribbon expectation also failed the broader server and offline runs. The eight-ribbon check and both broader runs now pass.

A separate worktree at 6ff0f459 reproduced all three downloads byte for byte. The runtime was unchanged from 9f426826. To regenerate from the repository root using Node 24 and Python 3, run the following commands. The default packer keeps the original enclosing directory, while the solo layout is the download used here.

```sh
npm run build
npm run build:briar
node tools/portable-solo.mjs
python3 tools/pack-portable.py --solo
python3 tools/field-book.py
```

The files are written under .local. Keep the entire extracted directory together and use the same Chrome profile and path to revisit the town. The field book and standalone spar are independently usable.

### Player review and next observation

| Area | What the player gains | Friction removed | Next observation |
| --- | --- | --- | --- |
| Reading the bear | Shoulders, paw, chalk and sound describe one committed attack | A player can try either attack before risking health | On a phone, see if the player watches the creature or only the chevrons |
| Moving to counter | Pick the shortest safe exit or aim for the optional acorn | One early Step can survive recovery and a valid swing can survive a late view | Ask what they expected after a clipped dodge. Check that the risk of a mid-step hit is clear |
| Losing a bout | Compare two routes without giving up the actual result | Practice starts at the attack lock, without a walk back | See if the player finds the gold retry ring and can explain the previous hit |
| Equipping gear | Compare a real kept look with a changed outfit | Favorites reduce searching, and the stat list isolates changes | Check whether players expect the mirror to equip a saved look |
| Crafting and furnishing | Price several jobs, test a nook, compare the room and curate a collection | Previewing consumes no materials and the stamp report explains a missed reward | Observe whether someone expects the planner to order or remove a finished job automatically |
| Returning to town | Three errands and a recent speaker filter shorten repeat visits | The current conversation draft survives searching | Observe which errands players keep and whether they discover muted names leave the results |

For future combat changes record the number of explicit counter requests and expirations, separately from successful fights. For UI changes verify keyboard order from the panel close button each time a new disclosure precedes an existing action. A strong pointer result can hide a broken keyboard path. Re-run the affected phone case at enlarged text before a full local pass.

### Local verification commands

At 9f426826 the full local checks used the repository's disposable PostgreSQL 16 environment, a native Chrome installation and Node 24. Run from the sequel root. The browser runner starts all three partitions in order. Keep the database ports free. These results do not stand in for the hosted merge checks.

```sh
bash tools/check-server-disposable.sh
npm run check:offline
bash tools/check-browser-disposable.sh all
node tools/briar/browser.mjs
node tools/check-portable.mjs
node tools/briar/audit-browser.mjs 165 --audio --center --print
node tools/briar/audit-browser.mjs 165 --audio --print
node tools/briar/audit-browser.mjs 165 --center --print
```

After the companion and monitor changes, run the following additional checks.

```sh
node tools/check-field-book.mjs
node --experimental-strip-types --test tests/briar-check-windows.test.mjs
npm run check:plan
python3 tools/verify-game-skills.py
npm run check:design
```

### Repeated runs on the candidate

A second [set of three profiles](confirmation-profile.json) used the playable revision for 30 minutes per condition, each with ten synthetic clients. An additional [paired snapshot loss test](snapshot-loss.json) discarded every seventh snapshot, with an offset per client. The two paths ran side by side for 35 minutes per condition. Scheduling changes the number of opportunities, so compare expired inputs as a fraction of queued inputs. Client actions still arrived immediately.

| Profile | Revised expired / queued | Wins and callbacks |
| --- | ---: | ---: |
| Ordinary with jitter | 0 / 4,874 | 3,247 |
| Late | 0 / 4,709 | 3,139 |
| Late with jitter | 0 / 4,716 | 3,143 |

| Missing snapshots with jitter | Fixed expired / queued | Revised expired / queued |
| --- | ---: | ---: |
| Ordinary | 430 / 5,655 | 30 / 5,652 |
| Late | 3,025 / 5,458 | 123 / 5,446 |

The wait remains bounded. Missing confirmations can still expire. The [refreshed monitor](continuous-watch.json) ran four independent 885-second checks of the revised behavior. Each discovered 29 files, passed 120 focused tests and then ran the four-stop circuit. It reported 6,354 wins with matching callbacks and 0 expirations. This overlaps the main watch. Do not add the two durations.

[Touch rotations](acorn-rotations.json) kept each of three tabs alive for 165 bouts at five rotating viewport sizes. Each group reached all six attack orders. The checks used sound with centering, sound without centering, and muted play with centering. The script checked acorn totals and prints. The page contained 142 elements at each five-bout checkpoint. This check cannot detect every kind of memory leak.

### Afternoon combat watch

[Sixteen sequential samples](afternoon.json) used the original fixed counter wait and ten simulated clients with view delays of 0 to 180 ms, deliberate cancellations and duplicate submissions. There were 25,622 wins, 25,622 victory callbacks, 2 expired counters and 732 deliberate pauses over 14,184 simulated seconds. The largest tick gap was 85 ms. The fourth check failed twice because it expected seven ribbons after the eighth had shipped locally. After correcting that expectation, a separate 840-second window passed. The totals include that replacement once. The original run reports a nonzero status for this interruption. Each window records the checkout at its start. Edits continued between samples. This measures the local practice loop, without HTTP or human input.

| Starting revision | Windows | Wins | Callbacks | Expired |
| --- | ---: | ---: | ---: | ---: |
| 834c808b | 3 | 4,847 | 4,847 | 0 |
| 3b7f6dbd | 1 | 1,506 | 1,506 | 2 |
| 03c45153 | 1 | 1,614 | 1,614 | 0 |
| 67a95e43 | 1 | 1,617 | 1,617 | 0 |
| cf96e1c0 | 1 | 1,614 | 1,614 | 0 |
| 92c89fb4 | 3 | 4,848 | 4,848 | 0 |
| 9f426826 | 6 | 9,576 | 9,576 | 0 |

## December 13 · Second shift

Playable local checkpoint 64f90cb5. IH2-248 stays open. See the [field guide](FIELD-GUIDE.md#take-the-second-shift). The optional shift pairs two telegraphs and delays the counter until water falls. Highlights from a Chrome run of 4a8e7420 at 320 CSS pixels include a [Skim during the second warning](skim-320.png), the [Silent bell](shift-prize-320.png) and [a title on the Journal page](title-320.png). The later build extends only the solo shift recovery from 1.18 to 1.70 seconds and adds separate synthesized reward sounds.

A scripted player sometimes got clear but could not reach the target in time. [Matched returns](shift-study.json) compare 7,200,000 pairs across frame rates, response delays and tap error. With a second Step and maximum tested error, 1,151,568 clean dodges gave 985,103 counters before and 1,151,568 after. Repeat with Node 24, running `node --experimental-strip-types tools/briar/shift-study.mjs 30000 .35 --second-step` on both revisions, also with 0 and .18 and without the second step. This measures movement and reach with a known route. It cannot show how quickly a person understands the cue.

The [kit and workshop checks](room-and-kit-results.json) use the same high error profile with `--kit=` and each of the eight field kits. They check the approach and counter opportunity, excluding ammo and casting decisions. The room check runs `node --experimental-strip-types tools/briar/room-study.mjs 12`. It walks 187,500 start and goal pairs with repeated copies and empty nooks, reloading after all 1,201,220 individual moves. Inventory and ownership stayed constant. This exercises the live solo reducer without browser storage or a remote connection.

At 4a8e7420, 36 focused Chrome cases passed across two runs, including the shift, Skim and title selection. The disposable server suite passed 1,100 and the offline suite passed 835. On the earlier 83373965 baseline, the first two browser groups passed 164 and 122 cases. The interrupted run has no complete third group. These are separate checkpoints. The local device interrupted the later browser launch. Pending checks include the final build in Chrome, the touch handover, restoring a room via Journal, chat undo in town, listening on a phone and an uncoached first encounter. Do not treat the simulations as a player review.

At a1059fbb, chalk prefers a landing with a 0.42 tile margin at the fence. A narrower suggestion remains available when neither side has that much room. [Tap trials](chalk-taps.json) use six deals and seven reaction delays at 1,500 attempts each. For the ordinary walk, 885 simulated players left the clearing on 64f90cb5, 192 left when the inward option remained alongside a narrow mark, and none left when only the roomier suggestions appeared. The latter change retained 2,905 of 2,915 sampled warnings with at least one hint. The player still chooses whether and where to move. Run `node --experimental-strip-types tools/briar/footwork-study.mjs 1500 8773 --shuffle --radius=.35 --fractional` with combinations of `--step`, `--slow` and `--center`.

At 8ab84b56, two independent local builds each passed 846 offline checks, the tracker, 40 pinned skill files and the design check. The three deliverables compared byte for byte. Node control tests exercise a draw and handover, return to solo, room previews and stale edits, and the three choices in the mouse hearing. A fresh workshop can earn the reward with any of the three actual café presentations. The illustrated witness changes exhibits with each page. Review the new screens in a browser before signoff.

Portable build at 74fa0fcc, SHA-256

| File | Digest |
| --- | --- |
| Idle-Hands-2-Solo.zip | e70aeb1e389eecd336e312e47ae9bf3dfa453c8310c338e912ef258b5813935e |
| Briar-Hollow.html | 7d5f04a133cdba0460a275ba666d88d7ce3ae3b3dc427a7a15a82907ffdf0faf |
| Field-Book.html | 72d9f1738ce8c5a51d511a78adc7be2848bc2d5c16f713d4580849c76de751b2 |

### Reading the dodge

The new Last hit button seeks the final sampled safe position, the first appreciable movement, or the original warning when stationary. Slow practice uses the same simulation time as the scrubber. The arrow of time is strictly one way as far as the Bailiff’s payroll department is concerned.

[Tap results](aim-results.json), [paired taps](fence-comparison.json) and [paired sticks](pad-comparison.json) compare 0.42 and 0.62 units between the chalk target and the edge of the clearing. A narrower exit is still available when there is no wide exit. In 2,915 sampled warnings, 2,905 still show a mark. Two-sided suggestions drop from 2,382 to 2,113. In 3,584,000 bouts per margin, unplanned exits fall from 4,835 to 3 and clean finishes rise from 2,737,314 to 2,744,256. Defeats increase by 1,880. In 2,880,000 stick trials per margin, exits fall from 19,693 to 5,368 and clean finishes increase by 14,822. Defeats increase by 13. The pilots kept fighting after staying in bounds.

Run Node 24 with --experimental-strip-types. For tools/briar/footwork-study.mjs use 2000 27331 --fractional with --radius=.17, .35, .48 and .55, standard, --shuffle or --audit and every combination of --step and --center. For tools/briar/controller-study.mjs use 4800 and each of 0, 10, 20, 30 and 40 degrees with every combination of --step and --slow. Repeat at a1059fbb and c1ea1029. Controller results use simulated standard input.

[Early Step](early-step.json) runs tools/briar/shift-study.mjs 5000 with errors 0, .17 and .35 across all eight --kit choices, using --second-step --early with and without --buffer. An 80 ms slower second reaction puts non-Skim attempts near the end of cooldown. Of 4,800,000 paired runs, 2,760,000 buffered the second press and all released. Clean counters rose from 3,992,208 to 4,048,768. This pilot keeps walking toward the chalk.

[Matched clocks](matched-clock.json) compares ordinary and continuous counter checks against the same synthetic delivery schedules. Run tools/briar/network-study.mjs 3600. Each side recorded 199,126 completed bouts and matching receipts. Among 298,488 queued counters per side, expirations fell from 103,971 to 13,666. The live client already uses continuous polling. These local simulations measure timing sensitivity only.

At 9d6b9330, both builds passed 857 offline tests and the plan, pinned skill and design checks. All three portable outputs matched across worktrees. All 435 archive entries matched the local pack, including the standalone practice page. A physical controller, phone and uncoached player remain outstanding.

At e2b39b58 both builds passed 859 offline checks. The packaged versions above agree byte for byte across two worktrees. The optional Step preview uses a ring for a clear endpoint, a cross for danger and bars for retreat. Scenery can stop a dash mid-path, so the guide brackets the path and hides ambiguous cases. It supplies no steering and predicts no impact time. Practice with the guide off as well, particularly in Bare paws and Paw court where it is unavailable.

[Projected landings](step-preview.json) uses tools/briar/landing-study.mjs .02 at 20, 30, 60, 90 and 120 Hz, two attack shapes and 120 headings. Each of 228,302,220 shown symbols agreed with the simulated endpoint. The guide omitted 18,213,780 samples close to scenery. The sweep resumed at 90 Hz after an interruption. This checks endpoints with the entire burst available before contact. It cannot predict a hit along the way.

At 4adad9de the two worktrees passed 861 offline tests each plus the tracker, pinned skills and design checks. The three downloadable files match across both worktrees. The checks include quiz speed records, recovering a parked bout, existing marks and title eligibility after a change of save. Visual review of these later additions remains open.

[School timings](quiz-timing.json) record 1,000 trials per delay in 50 ms increments. Run tools/briar/school-study.mjs 1000. At full speed and 30 Hz all scripted players reached safety through a delay of 950 ms for a rush and 1,000 ms for a sweep by walking. Step lifted those observed limits to 1,050 and 1,100 ms. This uses the first practice warning and a known chalk target.

[Controller layouts](controller-layouts.json) repeat the wider fence study with --swap, --bumpers and both options together. All 60 reports matched the original wider reference, byte for byte. That is 8,640,000 additional simulated bouts. A real controller and browser still need hands-on review.

The 804ca958 downloads include navigation shortcuts, a mystery cue exercise and reduced motion. Both release runs passed 861 offline tests, plan, pinned skill and design checks. The archive, standalone and Field Book agree across builds. All 435 archive entries were compared with the unpacked files. The integration harness exercises focus changes and audio routing without rendering pixels or playing through hardware.

[Counter cancellation reasons](counter-reasons.json) report the first guard that rejected the input. The rerun reproduced every count in all 32 virtual pairs. Of 13,666 continuous cancellations, 8,662 followed an observation gap, 4,565 exceeded 420 ms past contact and 439 had a server timestamp outside the original allowance. Keep the deadline. Automatically acting on an old tap after a pause would be surprising.

At 74fa0fcc the two clean local builds agreed on every portable file. Both ran 861 offline checks, tracker verification, 40 pinned Game Studio file checks and 48 design entries across five regions. The ZIP matched the pack for all 435 entries. The controller and Journal tests simulate inputs and use DOM stand-ins. The title pin, quiz, listening exercise, directional preview and gear rack await browser and physical device review.

### End of the December 13 practice run

[Fourteen completed intervals](evening-watch.json) cover ten local clients at a time. The first interruption cut short interval three and the second cut short interval five after the restart. Neither partial result counts. The remaining run finished with a shorter 590 second interval. Across 239,706 ticks the local trials recorded 22,077 wins, 22,077 matching receipts, 640 deliberate pause cancellations and zero expired queued counters. The 1,887 test passes include repeated checks of the same cases.

The simulation uses local scheduling, in-memory practice and duplicate action submission. It exercises no deployed services. A phone, controller, full browser rerun and independent uncoached player remain open. The next review should start from the game ZIP at 74fa0fcc, with the guide closed and sound muted. Check that a new player can recognize each warning, get clear, return and counter without help.

### Final delivery checks

[Six elapsed runs](delayed-counter-study.json) used ten local simulated clients for 1,750 seconds per run. Snapshot delivery varies, while actions use the local reducer. This is separate from the ordinary practice intervals. The interrupted loss run is excluded. The first jitter pair crossed a change to the chalk margin. Use the matched virtual pairs for controlled comparisons.

| Delivery | Counter check | Queued | Expired | Wins | Receipts |
| --- | --- | ---: | ---: | ---: | ---: |
| Jitter | ordinary | 4,750 | 267 | 3,165 | 3,165 |
| Jitter | continuous | 4,746 | 0 | 3,163 | 3,163 |
| Jitter and loss | ordinary | 4,718 | 568 | 3,147 | 3,147 |
| Jitter and loss | continuous | 4,722 | 32 | 3,148 | 3,148 |
| Jitter, loss and extra delay | ordinary | 4,558 | 2,639 | 3,042 | 3,042 |
| Jitter, loss and extra delay | continuous | 4,561 | 99 | 3,044 | 3,044 |

An expired queued input can still be followed by a fresh ordinary strike. The scripted clients intentionally do this. Matching wins and receipts therefore checks reward accounting only.

## December 13 · Overnight cases and open house

Play the [casebook and guestbook](FIELD-GUIDE.md#take-a-case). The standalone game saves only the six seal masks on explicit opt-in. Its case numbers correspond to the six fixed four-card deals. The Journal offers six solo room designs alongside three personal plans. Signing the guestbook requires the real room to match. The local title checks the furniture is still owned.

[Casebook input study](casebook-taps.json) runs tools/briar/footwork-study.mjs 2000 91371 --fractional --cases with --radius=.17, .35, .48 or .55, toggling --step, --slow and --center. Each profile has 84,000 simulated plays with seven reaction delays. Normal-speed four-acorn wins were 463,642 walking and 588,260 with Step. Only three of 2,688,000 attempts timed out. Counts cover 4e3cb13e logic including a fresh casebook per attempt and duplicate result checks. No human trial is implied.

### Overnight play checks

- [Room moves](night-designs.json) covers six designs with 665,280 starting layouts each. 34,313,616 single moves, each saved and parsed again. This checks the arrangement logic with the required furniture available.
- [Casebook](casebook-taps.json) covers 32 profiles of 84,000 runs each. Repeating with `--trail` produced byte-identical results in every profile. The pilot does not follow its ghost. This does not measure whether people find it distracting.
- Solo point costs derive from the latest locked survey record. Shared practice still uses its own server budget. Every legal build was reached from every legal partial allocation at each point budget. Verified the shortest number of changes, current health, Ward fallback, save failures and stale tabs. The planner uses native controls. Browser interaction coverage was authored but not run on this revision.

### Overnight portable build

Revision cca52878. Two local builds agreed byte for byte. SHA-256 digests follow.

| File | Digest |
| --- | --- |
| Idle-Hands-2-Solo.zip | 642b0d7c123f1d49678bad4c255ae71c98b5c905e61828db31320f3bfc6f8e81 |
| Field-Book.html | 5ac3b343e9108207b0bbf94f8bc830cb082309dd1f42c23934e139e35c6e2759 |
| Briar-Hollow.html | b13332491a73f2644f2470b7656ef0948e0e47e79fc0bcb4aeed6e4c9b2c0955 |

## December 14 · Trade schools

At 533743b1, two independent builds passed 887 offline checks each. Run `node tools/check-solo-trades.mjs` after packaging. Chromium opens the local Play.html in an isolated page with reduced motion, checks the five cards, then takes the keyboard route to the bench. A second pass seeds a conserved harvest fixture with three confirmed tastings. It reloads, focuses the title picker via Cooking, wears the earned title and checks the button state. [320px first visit](morning/trades-320.png) · [320px seeded title](morning/trades-title-320.png) · [390px](morning/trades-390.png) · [desktop](morning/trades-1280.png). The full selected name repeats in the title panel underneath the narrow native picker. These are simulated viewports.

The earned ranks come from conserved work. Gardening uses 0, 2, 6, 14 and 27 practice. Carpentry uses 0, 1, 4, 9 and 18. Cooking uses 0, 1, 2 and 3 tastings. Rested harvesting, the hamper and the easel keep existing XP weights. A pending job never earns a title. Tests cover an early harvest, full storage, spent radishes, reloads and duplicate feedback. The three titles are local portrait choices.

Controller study results in [night-pad.json](night-pad.json) show 16 matched profiles across three mappings. Each mapping ran 864,000 cases. The 2,202 exits per mapping are recorded separately from timeouts. No actual controller or phone was involved.

### Morning portable build

Revision 533743b1. Two local builds agreed byte for byte. SHA-256 digests follow.

| File | Digest |
| --- | --- |
| Idle-Hands-2-Solo.zip | 89757a5e7b6f13cb9916175fc27317c3d21216ba546f79ec66f32fa3fa6c0dbf |
| Field-Book.html | 5933ea4dc646e727f94958b529d0be1d2329be0368675abdadd22052a2fcaf19 |
| Briar-Hollow.html | 41bebe86fe13dcfe27936840413aed503355675dcf89dcb23976ca66a11d16cc |

## December 14 · Double Time recovery

[Archived profile totals](night-tiers.json) cover 144 completed profiles from the overnight shift study. Each has 40 distinct delay and frame-rate combinations of 50,000 synthetic runs. Of 288,000,000 trials, 254,319,328 cleared and countered, 33,680,672 took splash damage and none stuck. These are scripted policies, not player success rates. The [independent replay](night-replay-check.json) matched all 216 original logs byte for byte, including [tier zero](night-landing.json). All 8,640 rows agreed with the archived profile totals. Across 432,000,000 simulated trials, 381,428,888 countered, 50,571,112 took splash damage and none got stuck. These results cover the overnight baseline. Keep ordinary play in the comparison so a second Step stays optional.

Reproduce a profile with Node 24 using `node --experimental-strip-types tools/briar/shift-study.mjs 50000 .35 --kit=blade --double-time --intelligence=1 --second-step --buffer --early`. The file name records tier, kit, error and strategy. Drop --early for extra, then --second-step and --buffer for ordinary. Compare tiers 1 and 2, errors .35, .17 and 0, and blade, pike, rod, bow, maul, staff, stormglass and repeater. Original logs predate this morning's preview changes.

## December 14 · Step preview

![Clock at a clear landing that would arrive late](step-clock.png)

In Solo, open Practice, turn on Step preview and try the Footwork school rush. Wait until the last instant to hold right. The destination can be clear while the traveler is still in the stripe at contact. A clock replaces the ring then. This is a projection at the attack deadline. It grants no dodge and does not predict future steering or browser frame delays. The image shows local offline Chrome at an emulated 667 × 375 with reduced motion. A controlled browser clock advanced the lesson by 1120 ms, then 19 ms with D held. Check uncoached recognition next.

Node 24 · npm test passed 933 with 85 skips. The focused review and Quickstep tests passed 28, including a comparison against actual burst motion at nine timings across both warning shapes. npm run build, check:design, check:plan and the pinned skill checker passed. The town browser suite and physical phones remain separate checks.

## December 14 · Acorn visibility

![Second pair on an emulated 320-pixel screen](acorn-close-range.png)

A recovered offline Chrome run timed out reading the third target at 2/4. The captured cap was partly behind a traveler. Ten diagnostic rounds on the previous rendering also passed, so the exact cause remains uncertain. Keep the chalk ring underfoot and draw the small acorn separately above characters. No change to where a tap lands or how a receipt is earned.

After npm run build:briar, use node tools/briar/audit-browser.mjs 50. The runner identifies visible kernels from canvas pixels and taps below them. The first five rounds passed, as did 104 focused Briar tests and a separate two-round capture on 320 and 667. Watch for the previous dodge text competing with the next warning. Physical phones remain open.

## December 14 · Court Day replay complete

[Recovered comparison](morning-court.json) covers 448,000 scripted Court Days. Five attempts needed a walk back from the posts and one active fight needed more than 45 seconds. With these continuations all finished. The original six timeouts remain part of the baseline. Of 110,913 appeals, 31,699 improved a score. A perfect day means 18 seals and 357,508 simulated days reached that score. The simulated aim, reaction and frame settings are deliberately varied and do not predict human results.

Use the [Mac handoff](../../idle-hands-2/handoffs/2026-12-14-mac.md) replay command with --radius=.55, .48, .35 and .17, --step or --walk, --slow or --normal, and --manual or --center. Each of 32 combinations has seven reaction delays. Omit --reenter and --finish-active for the original. The comparison required identical unaffected rows, histogram totals of 2,000 per row, zero remaining timeouts and one recorded extension for each original timeout. The long fight needs no new time limit. Keep the return route available when a traveler slips past the posts.

## December 14 · Read the new attack

![Counter damage remains while the new rush starts](next-pair.png)

On the previous 320-pixel capture, “Dodge 2/2” was still floating when the next pair said “1/2”. The next confirmed warning now retires the old dodge caption. Damage, healing and counter values keep their full display time. The hidden action announcement clears between encounters and ignores errors from an earlier bout.

Reproduce with Step preview off in Acorn Audit. Dodge twice, hit immediately and watch the first tell of pair two. Two offline Chrome rounds at emulated 320 × 640 and 667 × 375 retained the confirmed counter without a second competing count. Node 24 passed 112 tests across tests/briar-*.test.ts, tests/briar-*.test.mjs and tests/combat-readout.test.ts. The standalone build passed. Test uncoached reading of the pair change next.

## December 14 · Twig Inspector

![A saved timber collection promotes the traveler](gathering-promotion.png)

The depot puts the confirmed quantity and save result first, then gives a new Gathering rank its own line. The old shared panel passed the unadorned reply to the receipt even when the HUD had the promotion. Both paths now keep rank feedback with matching saved work. Hovering a depleted bin no longer puts muted text on green.

Run node tools/check-solo-promotion.mjs after node tools/portable-solo.mjs. The isolated fixture earns 24 XP through four gathering commands. Follow the Journal by keyboard, collect six timber, try collecting again and reload. At 320 × 640 and 1280 × 800 with reduced motion, the receipt fit, the rank appeared once, the saved total was 30 and reopening did not reannounce the promotion. The first check used a separate output folder while the earlier garden test retained its own files. The updated build and 13 focused tests passed. Verify this revision with shared clients separately. Keep earned recipe access independent of disposable inventory.

## December 14 · A room for the spoons

![The earned cabinet shortcut in the Journal](cooking-pattern.png)

![The focused recipe in a short landscape window](cabinet-recipe.png)

The Cooking card names the existing Apothecary Cabinet reward. The Brave teapot and the first planter placement are both required. If you have the teapot first, follow the next planter step. Once earned, choose **View cabinet recipe** to see the cost, time and current availability. Moving the teapot into the room does not take the pattern away. Recipe shortcuts frame the chosen card beneath the header without spending materials.

Run node tools/check-solo-cabinet.mjs on the packaged build with Node 24. The offline browser check uses synthetic progress, reduced motion, touch at 320 × 640 and 667 × 375 and keyboard at 1280 × 800. The check followed a first planter home, opened arrangement and inspected the earned recipe at all three sizes. It verified no payment on inspection, one debit on starting, a disabled claim after reload one millisecond before the two-hour deadline, one cabinet on collection at the deadline, unchanged room placements and one cabinet after reloading. The clock was injected. The working copy used a separate build folder to preserve an existing garden run. Shared play and physical devices remain open.

[The collected cabinet in the Bag](cabinet-bag.png) reached the focused inventory slot at all three sizes. The bench now names the destination pocket instead of repeating the collection result on three lines. The extended check passed all five cases, the build and the tracker.

## December 14 · Listen for the second paw

![The sole sweep footprint stays visible in a close fight](visible-sweep.png)

In Final appeal the first dodge now earns one short wooden tap. It leaves room for the second warning and differs from the two-note opening. The visual count remains available with sound off. The enemies now walk in time with actual movement and plant their feet during recovery. The initial 320-pixel browser check exposed a sweep whose only footprint was behind the bear. That mark now draws over the raised paw. Combat timing, targeting and hit detection remain unchanged.

Use npm run build:briar followed by node tools/briar/pair-browser.mjs. The test follows visible chalk in offline Chrome and checks two clean dodges, the opening and the scheduled Web Audio clip durations in normal and muted play. This measures scheduling, not physical speaker output. The gait and sound unit run passed 936 with 85 skips before the last layer adjustment. The earlier five-size motion walkthrough passed. Check human recognition and physical devices separately.

## December 14 · A deliberate second hit

In a regular Briar opening, the final 140 ms of attack recovery now accept one more press if the foe is still in reach and there is time to land it. The amber button changes to “Hit queued” in the readout. Damage waits for recovery. Leaving reach, a changed opening, lost focus or an interruption drops the request. Paired challenges keep their existing timing.

After npm run build:briar, run node tools/briar/follow-up-browser.mjs. Offline Chrome followed the painted footprints at 320 and 667 with touch and reduced motion, then at 1280 with keys. All three finished untouched. The keyboard run also paused mid-queue and needed a fresh press. These are simulated inputs on a Mac.

## December 14 · Step survives rejected shortcuts

In solo Pumpworks, queue Step during the Overtime splash after an early sidestep. Space cannot strike while the shell is closed. F cannot eat at full health. These rejected shortcuts used to discard the queued Step even though the corresponding buttons were disabled. Accepted actions still interrupt as before.

The focused Chrome test in tests/pumpworks.spec.ts dispatches the three keys together in the first eligible rendered frame. The earlier 48d33d0c build returned a zero cooldown without stepping. The changed build started the new cooldown and kept the oatcake. The timing test uses real frames and scripted input. Repeat with a physical keyboard.

The isolated 48d33d0c package passed 892 offline checks, promotion, trades, cabinet, plan, skill and design checks. The subsequent host suggestion passed at 320, 667 and 1280. The 320-pixel investigation test hosted Pip and the tenant, checked a wrong answer and reopened the first ruling after reload. The test uses an isolated furnished workshop. Recheck later packages separately.

## December 14 · Back into reach

![The return footprints beside a player who dodged too far at 320 pixels](return-chalk.png)

A clean Pumpworks lunge can now leave a return mark when the player is outside their equipped reach. A crowded pike gets a retreat when there is a clear route. Contact, a used counter, retreat and an already valid position suppress the suggestion. The mark gives a position, never extra time or automatic movement.

Three reduced-motion Chrome runs at 320, 667 and 1280 stepped too far, walked to the projected chalk position and landed a four-damage counter without losing health. Inspection of the first frames showed the location tag covered the hopper on the phone and the short view cut off its head. The final frames use more headroom on small screens and clip the location plaque during combat. Camera framing depends only on canvas size. The reviewed current WorldScene hash changed in the study bridge. Its archived inputs stayed intact.

## December 14 · Read the hopper’s face

| Sidestep the fins | Run from the cheeks |
| --- | --- |
| ![Lunge on a phone](hopper-fins.png) | ![Splash on a phone](hopper-cheeks.png) |

The hopper leans toward its locked lane and flares two pointed fins. Its splash inflates round cheek sacs. In reduced motion the fins and cheeks each hold a distinct still pose. The enemy meter now clears the player’s face after crossing behind the hopper. Reloading a solo shift explains its actual sequence. No hit rules, targets or save format changed.

The Hopper tells Chrome cases in tests/pumpworks.spec.ts captured both warnings and checked the rendered colors at 320, 667 and 1280 CSS pixels. Touch cases requested reduced motion. The desktop used the normal clock and keyboard. Both small sizes were also inspected visually. Separate unit checks cover local and shared timing, contact, retreat and face clearance. The reviewed current hashes for the scene and opening field note were refreshed without altering archived inputs. Human recognition remains untested.

## December 14 · Read the reward

![Rank two confirmation after a four-damage counter](rodwork-gain.png)

Solo Pumpworks now explains newly earned bonuses and teaching titles in the field notes. This phone counter still dealt four. The next one benefits from the new rank. The sound button moved into the narrow header, and rising contact captions stay inside the camera. A short landscape run showed why the reward belongs first in the scrolling line.

The three Confirmed skill gains Chrome cases start with synthetic progress near each threshold. They check damage, saved marks, visible benefit and no repeated award after reload. The focused unit run passed 56 checks. The earlier 44f92817 isolated Pumpworks run passed 36 of 39. Its three return tests spent much of the opening waiting for the next polling interval. Watching the visible cue each animation frame passed 15 consecutive repeats without lengthening the opening or changing the hit requirements.

## December 14 · From planning to practice

![Two planters on a phone with the Making milestone and total cost](bench-return.png)

The bench planner forecasts the next Making rank and distinguishes any promotion due on the current paid job from the new work. Choose a planned item to visit the recipe. Back to plan restores focus to that item. A recipe outside the search stays visible for review and drops out again on return. No items or XP are reserved.

At fe34876a the focused Chrome run passed ten cases. The plan round trip covered 320, 667 and 1280 CSS pixels. The filter check also covered a phone at 200% text and verified unchanged workshop state. Three room plans and three guest invitations passed alongside it.

Combat follow-up at 67de4b4c passed all 42 isolated solo Pumpworks browser cases, including the three timed returns. This excludes the three town equipment cases. The separate package at ddad2ddd passed 900 offline checks plus promotion, trade cards, cabinet, tracker, skill and design checks. Neither run covers later work.

### A title for keeping the shed upright

![Making title on the enlarged Bag portrait at 320 CSS pixels](trade-honor.png)

Gathering and Making now use their existing level 5 ranks in the title office. A disposable workshop built with accepted commands had 119 claims and one paid job. Only Gathering qualified until the last claim. The test checked a serialized reload and a fresh workshop. Six Chrome checks passed across 320, 667 and 1280, issuing both trade honors, reopening the portrait after reload and checking the existing Pumpworks honors. In short landscape the enlarged portrait still needed manual scrolling.

### One resident per portrait

![Landscape gear portrait and title below the sticky header](honor-landscape.png)

![One rod and one bow in the comparison](mirror-landscape.png)

A wide SVG viewport exposed neighboring poses in the traveler sheet. The portrait and comparison now fit the authored frame, and nested boot and cape layers keep their own size. Enlarging leaves room for the Bag heading and nameplate. Twelve Chrome cases passed across 320, 667 and 1280 CSS pixels, including checks on the visible frame width and position. The previous revision e2ae900e passed 947 unit checks with 85 skipped, plus design and plan checks.

### Resume a tight bout before the long walk home

When a corner has no safe counter, the Bailiff and Mossward still back away. Following into room for two chalk marks now lets the creature stop and turn. It pauses 320 ms and checks the current feet again before starting the full windup. A real retreat across the posts cannot turn back this way. The controls direct a resident still inside toward the center.

A failing first test reproduced the unnecessary retreat. The new tests follow the Bailiff out of the west pocket on the second dodge, check that damage survives, and move during the Mossward's turn and again after its aim locks. All 102 Briar tests passed. Node 24 ran tools/briar/footwork-study.mjs with 100 91371 --fractional --cases --radius=.35 --step --finish-active --reenter. Across six orders there were no remaining timeouts in 4,200 simulated runs. At 300 through 800 ms all 2,400 earned full results. At 900, 1,000 and 1,100 ms the counts were 576, 537 and 152 of 600 respectively. These are scripted reactions, not a human playtest.

### Supper with the neighbors

![Pip and the tenant discussing the menu](supper-320.png)

Table talk uses the existing local guest signatures. All 64 signature combinations were checked for all ordered seat choices. The fifteen distinct conversations require both signatures, including after a reload. Three Chrome sizes covered the first invitation, a second plan, moves, signing, reload, reversing seats and choosing a missing guest. The workshop snapshot was unchanged by listening. The earlier 2abb55ec package passed 904 offline checks, and the unit run passed 949 with 85 skipped.

### Packed clothing at doubled text

![Clothing filter above search and saved sets at 320 pixels](large-gear-filter.png)

The old cb28ea60 suite finished with 176/182, 122/122 and 136/137. Five failures involved quick names in the gear and room slots. Tilly’s training comparison and the position of the crowded gear filter accounted for the other two. At af322e76 both focused disposable PostgreSQL Chrome cases passed separately. At 320 × 640 and 200% text the filter stays visible before and after choosing clothing. The test keeps worn items visible and checks the original workshop revision. A fresh complete suite is a separate check.

### The bench answers back

![Making level 5, the finished kit and Open bag in short landscape](bench-mastery.png)

The workshop plays three struck notes for a confirmed promotion, with an extra octave note at mastery. A separate voice begins its first note 240 ms into the clip. It follows the activity slider and leaves both the tool hit and any combat warning alone. At 22,050 Hz both original clips peak below 0.152 with silent endpoints. A Making promotion stays on the bench after collection. Only the finished promotion card collapses unused timer space in landscape.

The six focused Chrome cases in tests/place-music.spec.ts checked the original gather and door clips, a saved rank with sound enabled or muted, and job 120 on 320, 667 and 1280 CSS pixel screens. They observed Web Audio starts and frame counts, clear receipt placement and no repeat upon reload. They do not measure speaker quality or shared-town audio.

### Ask around the square

![Jun remembers the flour trail in short landscape](jun-tin.png)

After hosting Pip, Marlow or Jun in solo play, ask them about the missing biscuit tin. Each visitor remembers four stages, including the ending. The shortcut opens the supported question or the filed findings without granting a signature or choosing an answer. The three NPC routes used an isolated workshop and seeded guest signatures. Chrome checked a missing witness, a ready question and the completed case, with identical workshop and answer records before and after navigation. Four hosting and Table talk checks passed alongside them.

### A quiet ending

The final ruling reveals an [original illustration of the contents](biscuit-ending.png). The phone regression starts with six signatures and two supported rulings. It checks the hint and absence of an image source after a wrong answer, the full picture below the sticky header at 320 × 640 after the correct answer, and the saved ending after reopening. Three NPC routes passed with the illustration present, including the closed case from Marlow. Fifteen focused tests passed. The preceding 8145c493 build passed 952 unit checks with 85 skipped, plus design, plan and pinned skill checks.

### Two feet, two forecasts

![Private amber counter target on the reduced-motion phone](private-meadow-ring.png)

A second browser entering the fight could replace the first player's dodge instructions with a party damage message. On a reduced-motion phone the instructions advanced while the private ring was missing. The scene cached the initial attack frame against the paused ambient clock. The exchange now redraws from its own elapsed time with static poses. The next ring and instruction share a reveal time, and [party feedback has its own line](meadow-arrival.png).

Run tools/check-meadow-pair.mjs against tools/combat-rehearsal.mjs with a fresh disposable rehearsal cluster and built web assets. This uses two fictional residents at distinct starting positions, keyboard Spark at 1280 and touch Spark and Shelter at 390 with reduced motion. The second arrival and the first resident’s step prompt were visible together. The phone screenshot contained 381 amber ring pixels near the character. The desktop player moved clear, attacked and kept health. The other held position and healed with Shelter. The cluster was stopped after the run. This checks real local commands and a rendered browser frame. Physical hardware and uncoached feedback remain open.

### Shelter through the fork

On the phone the two nameplates covered most of “Blocked +12”. Combat captions now reserve space in the town name layout and sit above the crown or to its left on short screens. The [lightning counter](meadow-counter.png) reports the confirmed outgoing damage even when Shelter cannot heal another point. Name placement is the only WorldScene change in this pass. The reviewed source pin follows it.

The paired rehearsal now stays for the third beat. The phone saw the lightning choice, guarded at full health and returned 7 damage without losing health. Checked the phone frames for ordinary healing and lightning. 33 focused tests passed including a still-frame overlap check in two camera heights and removal when the exchange ends. Build passed.

### Hearing the difference

Echo and a clean dodge both used the pond note, so the activity volume controlled them. Echo now plays two glass taps, the second quieter. A confirmed dodge gets a rising breath. Shelter against lightning adds a ringing return after the impact. All three use combat volume. Ordinary Shelter still has the short shield impact.

With effects enabled inside each browser, the paired rehearsal observed the individual Web Audio clip lengths once each across a keyboard dodge, touch lightning counter and touch Echo. This measures scheduling, not speaker quality. The rehearsal moves focus back into the game after closing settings before using keyboard shortcuts. Build and 70 focused tests passed, including zero combat volume and bounded samples. The previous caption revision passed 954 unit checks, with 85 skipped, and the design, plan and pinned skill checks.

### The Bright idea lamp reaches the boards

The native suite on af322e76 caught an intermittent workshop lighting failure. The night floor sample gained only 2.75 points of red minus blue against the required increase above 4. This repeated once in four local runs. The lamp now casts a wider amber pool under its shade with a softer outer edge. Eight consecutive browser runs passed with the original pixel threshold, including the move to another slot, daylight reload, dusk at 320 and 200% text with reduced motion, and exit. The last sample gained 25.94 points. No furniture rules changed. The preceding 29dae9b8 passed 955 unit tests with 85 skipped, plus design and plan checks.

### After the shop shuts

![Night workshop with warm sconces, a crescent and blue pine silhouettes](workshop-moon.png)

The workshop window used to show sunshine at one in the morning. The room now follows the town clock. Fixed sconces cast light beside the shelves. A crescent, cold light on the boards and pines frame the shop on clear nights. Clouds cover the stars in bad weather, and drizzle stays on the glass. The scene uses the existing lamp strength for dawn and dusk. The window redraws for weather changes and the forest palette changes in steps. The WorldScene review covered passing the workshop flag to TownSky. No furniture, save, placement or clock rules changed.

The final build passed the lamp and window cases twice each. The pane test samples actual pixels at night, in drizzle and by day with motion reduced and compares workshop state on reload. The latest lamp run gained 24.12 points of warmth, with the same move, reload, enlarged phone and exit checks. A focused unit test checks that the scenery avoids redundant redraws and clears the stars in drizzle. The full af322e76 run predates these changes. Its first shard passed 201 of 202, with the lamp failure described above.

### When two people call Echo

The meadow and Atlas now explain a refused move using the active hunt, beat, crew and private status. A pending request shows a confirmation line after a quarter second. Nothing fires automatically on the next beat.

Run tools/check-meadow-timing.mjs on a fresh local combat rehearsal. This holds two browser requests without editing their contents, server replies or time. A desktop player primed Echo while the 320-wide phone’s Echo was in transit. The phone saw the release choices, then landed an 8-point Spark. A second Spark arrived on the lightning beat. It was refused without changing the phone’s mark, health or turn. A deliberate Shelter sent back 7 and restored health to 100. Exactly five requests reached the fixture. The build and 28 focused tests passed.

The narrow rehearsal exposed a second problem. A teammate’s name covered the bottom of the ring, while the location card sat over the healing caption. The name layout now reserves the painted circle. The location card folds down during combat on small screens and the previous health change leaves the meter after its beat. Compare the [late Spark](late-spark.png) with [the following guard](guard-return.png). The repeated 320-wide timing rehearsal passed, including the empty health delta before the delayed move. 35 focused checks passed, including ring expiry and two nearby names. Only a type import and the bounds array type changed in WorldScene. Its current review hash was updated.

### One hunt, two receipts

When a teammate finished during an Echo, the first player saw a red damage flash, full health and a saved shard together. A confirmed victory now retires the unfinished exchange and replaces both combat meters with the personal receipt and return timer. A delayed response cannot recreate the old counter. The reward bell follows the first confirmed payout for each contributor.

The local browser pair saw [Hazel’s shard and seal](storm-win.png) and [Pippin’s shard and prism](storm-win-phone.png) on the same clear. The phone’s last Spark dealt five. The paired dodge check also passed at dusk. Its ring sampler now accounts for the actual sky tint on top of the canvas, retaining the original amber target and pixel count threshold. A prior unadjusted sample recorded zero even though the ring was visible. The adjusted check saw 381.

Separately, tools/check-storm-party.mjs used a new disposable database, synthetic clock and ten local accounts. Full crew actions, mid-fight and post-victory server restarts, private streams, late rejection, simultaneous finishing blows, one sigil purchase and a single awakening spend all passed. The six further solo wins preserved all nine other records. The previous bc56756f run passed 958 unit checks with 85 skipped plus design, plan and pinned skill checks.

The real-clock browser pair also repeated the exact finishing request before and after a local company host restart. Both attempts returned 409. Both private records, hunt version and rest deadline matched their pre-restart values. The late Spark on an earlier beat left the following Echo primed. Run tools/check-company-local.sh --storm against a fresh local cluster after building. The test waits for server-confirmed arrival because the local HUD can reach the boundary first. An earlier restart attempt timed out waiting for the HUD. The successful rerun recorded both returns from the square. This was the 1b04a7d0 game code. The following sigil guidance build passed 37 focused checks including current move credit, expiry, binding, missing materials and awakening.

### December 14 · A medal for field practice

Solo and shared Pumpworks receipts now explain what the earned rank changes. Shared field and Lower Pumpworks persistence checks cover the counter that earns the rank, subsequent benefits, replay and rollback. The opening hit retains its original damage. A short two-note medal accompanies a confirmed promotion. The shared client checks player, server instance, revision and room before sounding it.

Local build, 50 focused checks, 21 disposable PostgreSQL checks and three Chromium promotion runs at 320, 667 and 1280 passed. Web Audio scheduling included the counter and one medal, with no second medal on reload. Physical listening and handheld play remain open. The local suite passed 961 with 86 skipped. Design, plan and 40 pinned files passed.

### December 14 · Feel the longer counter on the safe bank

Previously the bell, dry swing and practice chalk used a beginner’s reach at every rank. The bell now uses the same learned limit as contact, the fitting comparison, skill milestones and counter return marks. Only the extra strip says **Extra reach**. The pike still needs its original inside clearance. No practice swing earns marks.

The build, 51 focused checks, 21 disposable database cases and six Chromium scenarios passed. The shared HTTP case landed at 1.9 tiles with 22 marks and the sweep reached the bell without changing the saved state. At the same distance 21 marks left Strike unavailable on short landscape. Phone tap and desktop Space both rang it at 22. The first browser assertion selected both upper and lower control strips and was scoped to the active upper controls.

The range screenshots also caught the resident’s head covering the bell label. A hanging placard now sits beside the bell. At the 1.9-tile test position the actual text bounds clear the resident in all three Chromium runs. Checked phone and short landscape images by eye. Build passed. The preceding local run passed 962 with 86 skipped, plus design, plan and pinned references.

### December 14 · A suit of armor with pockets

The shared Journal links each trade title to the Title office using the same deeds that decide eligibility. The two-resident Chromium rehearsal in a disposable PostgreSQL town collected gold edging, verified 1/5 Smithing and 2/5 Tailoring, focused Hem and Hammer by keyboard at 320 pixels, refused wearing the unearned title and tracked it. The trip continued to the forge and the second resident saw the worn brass finish and gold trim. Packing the vest removed its appearance. Build and the end-to-end case passed. This is a local signature on the Bag portrait, with no new account data.

### December 14 · The family button

Three original miniature shields illustrate Hem and Hammer, First Chair, Anvil and Thread Count in the Journal and Title office. The two-client case now checks that tracking advances from 1/5 to 2/5 after a real forge collection, while Tailoring stays at 2/5. All three shield images decoded at 320 pixels.

An additional isolated touch rehearsal seeded a fictional veteran with 27 Smithing marks, 26 field Tailoring marks and one collected garment mark. All three titles could be worn in turn. After reload the enlarged Bag portrait still showed Thread Count. Inspected the 320-pixel Journal, Title office and Bag images. Build, the shared case, 16 focused checks and solo title navigation at 320, 667 and 1280 passed. The previous logic run passed 962 with 86 skipped plus design, plan and pinned checks. The separate 31c32cc1 Pumpworks run passed 51 browser cases.

### December 14 · Spring away from contact

The hopper used to pass through a stationary resident and shift to the shoulder on the last tick. On a confirmed lunge it now spends the remaining flight moving out to that shoulder. The segment still determines contact, including the first point inside the impact circle on a long frame. A dodge keeps its original landing. An early block still takes normal recovery.

69 focused tests and 21 disposable database checks passed. The new movement sweep covers 768 stationary combinations across six frame lengths, four distances, 16 headings and both guard states. Each case verifies one impact, retained shell until recovery, a bounded step, the original shoulder and a reachable counter. A last-tick entry into danger still resolves immediately.

### December 14 · Feet on the floor

The original three poses now share one ground shadow in Phaser. As the hopper rises, the shadow narrows and fades at its simulated feet. On landing the pose compresses for 160 milliseconds at most and yields to a counter. Reduced motion keeps the sprite grounded without changing the attack.

Build and ten Chromium cases passed. At 320 and 1280 the flight samples saw lift, a smaller shadow, recoil from the guard and a soft landing. At 667 with reduced motion the same contact moved back along the floor. The shadow anchor stayed within 0.01 world pixels at all three sizes. Each guard cost one health and the rod counter removed four. The landing captures also showed a near-side opening bracket across the traveler’s face.

Opening brackets now leave the traveler’s hat and face clear. A grid sweep checked 29,141 relative positions, leaving at least two corners visible throughout. Build and three reruns passed, and the new 320-pixel landing image shows the near-side bracket clear of the face. The preceding flight change passed 964 local checks with 86 skipped plus design, plan and pin validation.

### December 14 · Evening on the square

Inspired by the owner's Bellwether Quay study, the workshop, café and boarding house now have hand-drawn dormers, tile courses, shaded eaves, timberwork, recessed glass and shadows on the street. The trim is drawn once per building texture at double resolution and shares its existing fade and door. The café retains its live progress plaque. Exterior lights pool around each window using the existing weather and time signal. No screenshots are loaded as scenery.

Captured the square before and after at 320 and 1440 during day, dusk and night. After visual review the planters were moved clear of the workshop sign and doorway. Build, 965 local tests (86 skipped), design, plan, pin checks and ten Chromium regressions passed, including the two cold starts, day and night doors, camera zoom, enlarged text, and actual dawn and dusk foliage. No physical phone approval implied.

### December 14 · The meadow edge

The outdoor square now has locally drawn clusters of daisies, grass and fieldstones, with feathered changes in ground color. The tree crowns have a cooler rim, a broad sunlit center and separate directional shadows. Worn paving catches light along the upper edges. No new route blockers, gathering points or save data.

The first two gradients pushed too far into the oak’s sunlit center. After restricting that shade to the rim, the original compositor checks passed without changing their thresholds. Three desktop samples showed 93.8–94.2% leaf coverage. All ten door, lighting, camera and outdoor loading checks passed. The synthetic 320-pixel and desktop screenshots used day, dusk and night.

### Square evergreens and the forked stake

Seven original square illustrations layer light over the boughs, separate the forked crown and keep all three pines standing after collection. The stake has a ribbon and two small leaves. Only the scene’s source paths changed. Texture keys, feet, dimensions and saved availability are unchanged. The archived carpentry and gardening art remains intact.

The local build, 966 active unit checks and ten browser checks passed. Captured day, dusk and night in Chromium at 320 and 1440 pixels. These are synthetic checks.

### Ink and brass wayfinding

The header and action tray now share the deep teal, cream and brass palette of the supplied quay study. Dark signs mark local destinations, gold signs point to other districts, and the starter supplies retain their pointers. Dynamic survey tags and hidden prompts have no detached frames. No new interaction region or authority.

The local build and ten focused Chromium checks passed, including enlarged text, zoom and tight screens. Compared the same viewpoint at day, dusk and night on 1440 and 320 pixel layouts. The visual comparison is a square sample. Other districts, gear and actors still need their own review.

### Traveler light across the full gait

All four live resident rigs share a soft foot shadow and directional shading for hair, face, sleeves, coat, cap and boots. West-facing frames reverse the light inside the mirrored drawing. The same rendering applies while carrying a saw, tending beds, working wood or picking fruit. Neither the action anchors nor the gait data changed.

The deterministic check covers all 528 frames on 20 sheets, verifies light references and requires one contact shadow per frame. Compared the square on desktop and phone emulation under three sky phases. This does not cover every piece of wearable equipment.

### Beyond the square · river, pond and wetland

The two gauge stations and the signs across the commons share the town palette. The river has a dark channel and a pale waterline. Both ponds have layered shelves, broken reflections and faceted stones. Two cached, seeded meadow textures replace the repeated oval patches around the commons. The three supply depots now have separate glazes for metal, webbing, timber and canvas.

Verified the original grove reproduction checks, 966 active unit checks, plan and design checks and all four commons cases, including phone travel, native 2K/4K and enlarged text. A screenshot review then caught an upside-down grass tuft. The tiles now flip only horizontally. No changes to the underlying river readings, stock, paths, site permissions or pond wildlife.

### Registry and public gardens

The registry gains a green tiled roof, recessed windows, edged sign, planted doorstep and a deep timber door. Both gates now carry flowering vines, the display board has pinned sprigs, and a wooden rim surrounds the welcome bed. The planter keeps its original live texture for switching from buds to blooms. Art is cached locally and no garden files load early.

Passed the local build and inspected the new square, river and pond views. The three allotment runtime cases passed on the first version, before shifting two sign studs away from the lettering and adding the planter trim. Broader browser testing is in progress.

### Residential streets · twelve house finishes

All six legacy elevations and six construction plans now receive deferred painted lighting, pane reflections, chimney masonry and eave shadows when the neighborhood uses them. The garden studio has a tall bank of glass, the lodge a timber medallion and the cottages a round attic light. The door, window, smoke and yard coordinates still come from the existing catalog. Finishes are cached by texture key. No housing transaction, body or saved plan changed.

The new Chromium gallery rendered all twelve original SVGs and the finished Phaser textures, then requested each finish a second time. All retained the original public keys, dimensions and cached texture objects. Reviewed the gallery, including the cottage chimneys and porch lamp clearance. The build, eleven housing and browser group checks and pinned guides passed. The gallery exercises the renderer separately from multiplayer plot visits. The ongoing complete browser run is on b56b770b, before this change.

### Warm rooms and the bedside note

Six home interiors and the rented room now have timber walls, reflected window light, contact shadows and patterned bedding. The boarding house has a shaded dresser, bound books and a woven rug. The player keeps the open center of the room for their own furnishings. The painter runs on the loaded texture and does not load new rooms.

On a 390-pixel-high layout at double text, the first visual review showed the bottom of the bedside hint below the viewport. The added check reproduced it at 414.7 pixels. The boarding house now makes space for the action bar, uses a short bedside tag and names Marlow in a two-line hint. The same check passes on desktop, phone and enlarged landscape. All four focused gallery and boarding house tests, the build and 966 active unit checks passed. The six empty interiors were inspected separately from live furnished homes.

### Stormhart footwork and material pass

Stormhart now braces the hind feet in world space during recoil and reaches with staggered forelegs. The knees bend during the lift, the breast and haunch have distinct shaded planes and a little brass bell swings with the change of weight. Antler tips catch the cue color. There is no return lunge after a winning cast or under reduced motion. This changes no dodge window, cast deadline or damage calculation.

Sampled the return step every 5 ms and checked the planted, still and victory poses. Inspected enlarged poses in Phaser. Two isolated Meadow rehearsals passed, covering paired marks, arrival, dodge, Shelter, lightning counter, competing Echo requests, late input and no replay.

### Briar silhouettes and a real sidestep

The Bailiff now rolls the shoulders against the stride and carries the badge through the motion. Lit fur tufts, a shaded muzzle and a stamped wax seal carry through the paperwork pose. Mossward’s layered plates have folded leaves, berry clusters, swaying tips and a ringed stump. No changes to reach, warnings or health.

A desktop rehearsal stood in the opening lane and lost two health while waiting for a counter. The rehearsal now clicks to the safe side of the marked endpoint, away from the direction of approach, and checks for all six health before countering. It still requires two real hits, clearance and a rematch. The seven browser layouts reported passes, including the sweep and follow-up, Meadow dodge and Pumpworks opening. The local suite passed 967 active checks with 86 skips. Build, plan and design checks passed.

### The meadow gives a fighting hint instead of directions out of town

A phone capture showed the district exit hint during an active private mark. The footer now explains how to leave a ring, when to stay clear and when Shelter will answer lightning. It leaves receipts, errors and specific quest messages alone. The combat panel continues to carry the live countdown, health and party events.

All 22 Stormhart checks passed. In a disposable two-browser hunt, one player saw the clear hint while the other still saw the ring instruction. Tested a private dodge and lightning return, then ran the competing Echo and late-cast rehearsal successfully.

### December 14 · Turning away in the meadow

A Chromium contact sheet of six outfits across four directions exposed forward-facing buckles and apron pockets on retreat. The shared wardrobe painter now draws the backs of cloaks, crossed apron ties and the rear helm, with directional shading for cloth and metal. Reviewed the revised 24 views using resident frames. Build and seven wardrobe checks passed, including texture reuse through turns and dye changes. No save schema or combat timing change.

### December 14 · The Collector puts its best foot forward

The leftward lunge slid the leading foot backwards. The step now mirrors the rightward lunge, with a regression for which foot reaches farther. Rolled copper edges, reflected light on vent fins, layered shutters and a glass dial make the boiler easier to read. The attack clock and warning bounds are unchanged. Checked five Phaser poses in Chromium, five pose tests and a build. The first scratch browser fixture lacked Cypress, so it was interrupted before the second case. With Cypress at the Pumpworks door on isolated PostgreSQL, the touch Collector outing passed through the keepsake and rematch. No new plate versus jerkin result claimed.

### December 14 · From bundle to furniture

Three material bundles and seven furnishings now carry directional light, cast shadows and material details from the Bag to the matching placed objects. Checked ten icon pairs at 32 and 152 pixels in Chromium. The first unit run flagged three derived easel and rack illustrations. Regenerated them, verified 63 home and carpentry asset hashes and passed all three focused carpentry art tests and the build. A phone bench capture showed a separate overlap between the fixed bench name and the completion sign. Follow up on the two labels.

### December 14 · One sign on the work bench

The full run surfaced four historical artwork checks after 47f5e0c3. Restored the exact archived home and carpentry sources and vectors, leaving all four historical baselines intact. Twenty playable variants now live in public/art/joinery. Verified identical rendered source bytes to the new illustrations from 47f5e0c3 and added a clean regeneration, size and fingerprint check. Rechecked all four historical tests in a run with 970 passes and 86 skips. Plan and design checks passed. The browser request interception tests now target the playable paths.

Reviewed the WorldScene loader changes and the single bench sign. It now switches among Work bench, In progress and Finished, returning to the name after collection. The 320px capture shows the whole status and the flower together. Four focused browser cases passed for Bag ownership, a full workshop, fallback icons and deferred workshop loads. Two bench checks passed before and after adding caption assertions. Shared home fixture coverage on this revision remains separate.

### December 14 · Light below the stairs

Beveled plates, rivets, brick courses, lamp spill and shaded chest edges in the Lower Pumpworks retain the existing routes and attack overlays. Checked the kiln mouth and Wheelhouse turn during the touch outing. Build and 57 focused checks passed. The complete touch result is pending.

### December 14 · The Wheelhouse turns

The 0559ac69 touch outing and a second run with the turning wheel both passed on the disposable Cypress fixture through the Collector reward and rematch. Checked the turn on a 320px view. The fixed axle sits over a shaded rim and eight turning spokes. The planks have grain, nail heads and shadows under the rails. The wheel uses a retained graphic, stops at a fixed pose under reduced motion and skips rotation updates off camera. The dashed route and walkable bounds are unchanged. Build passed.

### December 14 · Stay for seconds

In solo Table talk, all fifteen pairs can now carry on the conversation. A guest’s seal follows them from the guestbook to the table, town recollections and the statements in the biscuit case. The second course spends no food, grants no rewards and adds no save fields. Changing either chair clears both the conversation and the replay choice.

Eleven focused browser cases passed. Inspecting the first 667×375 capture showed that centering the dialogue hid the replay control under the Journal header. Scrolling to the control with room for the header fixed this. Three reruns checked the button position explicitly. A separate Chrome pass exercised every pair and both courses at 320×640 and 667×375, confirming that the controls and last lines fit. The first unit run exposed a missing prepend method on the Journal’s simulated DOM. Fixed the harness and passed eight focused tests, including all 64 guest signature combinations. The full rerun is separate.

### December 14 · Hear a counter land

The first confirmed Briar hit adds a ringing impact to its swish. A finishing blow uses the stamp or seedpod instead. The warning, opening and impact channels remain independent. Reworked ten existing cues with filtered air, a hollow pressure resonance, splash droplets, short knocks and metal overtones. Kept the original clip durations and controls.

A Chrome run with two synthetic residents in isolated PostgreSQL verified the first hit and two swings on the phone, a silent neighboring resident, both opponents and the print. Added coverage for repeated snapshots and checked the counter tone and sweep gap at three sample rates. Build, plan, design and 972 unit checks passed with 86 skips. Automated playback of the separate comparison page checked 18 buttons and 36 completions with Chrome muted. Human listening and handheld acceptance remain open.

### December 14 · Keep Hit under the thumb

At 320px and double text, Confirming broke in the middle of the word. Shortened the acknowledgement to Sent and gave the readout more room. The two-resident run passed, but comparing captures showed that a one-line acknowledgement moved Hit by 15px. Reserved two lines on narrow phones. The next run reached the paired counter with the warning and opening button centers within two pixels. Reviewed both captures. Build and eleven focused checks passed. Full rerun still in progress.

### December 14 · Lanterns at the safe trail

The full paired browser rerun on 55a1fae3 passed. At that revision the portable build, offline suite and buffered second tap also passed at 320, 667 and 1280.

Briar Hollow now has a layered forest beyond the walkable ground, wildflowers, low turf, a worn trail, a carved print press and two lanterns on the outside posts. Reviewed the WorldScene change to the five signs. Only the route back to Inkwood uses gold. Kept the middle open for the bear, chalk and swing. The far trees share a single cached texture. Re-entering the clearing reuses the ridge, three crowns and ground cover. A draw probe verifies that no new trunks sit in walkable space and the ridge is drawn once.

Two Chrome passes with fictional Briar Rowan and Briar Moss covered the 320px double-text rush, buffered hit positions, desktop keyboard counter, print and second opponent. The second pass included the cached ridge and final signs. No changes to encounter or save rules. Build, plan, design and 972 checks passed with 86 skips before adding the cache test. A further 27 focused checks passed including that test. Physical device and uncoached observations remain open.

### Upper Pumpworks at the waterline

The hall now sits on a millpond. Riveted pipes, light across the floor, an iron practice bell and a lit dry forge give the stations distinct silhouettes. The locker, inspection desk and workbench have individual props. Reviewed the WorldScene switch to the hall painter and signs. The water is outside the existing walkable rectangle and shares one cached texture. No changes to movement, station ranges, experience or saved residents.

Compared before and after local Chrome views at 1440×900 and 320×640 with the same starting point and dusk settings. All three confirmed skill gain browser cases passed at 320, 667 and 1280. These checks use disposable characters.

### Inkwood approach

Extended the forest beyond both sides of the trail. Inkwood and the Hollow share tree textures, with independent cached ridges around their different playable boundaries. Added dappled shade, worn gravel, flowers, a lantern at the Hollow arch, reflections across the three Glasshouse states and hand-painted details on all three field stops. Reviewed the WorldScene additions for sign placement and the new arbor at the original gate. Retained the original ground and collision data.

Captured before and after Chrome views at 1440×900 and 320×640 on an isolated town with an open bridge. Reduced the shadow strength after checking path contrast. The cache probe now walks both forests twice and checks the eight unique textures. The preceding Pumpworks revision also passed 973 checks with 86 skips, plan and design.

### Visible discoveries

Reviewed main and WorldScene for a one-way display of the current resident’s trail stamps. Three named signs replace the identical field labels. Each earns a red wax check only from the town snapshot. Rebuilt labels use the current stamps, including an empty list for a new explorer. No save format change.

In Chrome, walked a fictional resident to the retired post through Places, inspected it, recorded the note and checked the disabled action and seal. Moved the labels lower after seeing the boots cover the post name. Repeated both viewport checks and the stamp interaction. The preceding shared Hollow fight passed. One concurrent allotment fingerprint check saw a mid-edit main file. After reviewing and registering both changes, all four focused checks passed.

### Hopper signal contrast

The d3611879 offline browser pass had 53 successes and one desktop failure. The splash frame contained 338 amber pixels where fewer than six are allowed. Pixel coordinates identified 67 on each of five new wall lanterns. Changed the static frames to copper, leaving the amber fins, mint cheeks and all thresholds untouched. The new desktop splash frame contains three amber pixels. All eight focused Chrome checks passed, including three windup views and five dodge-to-counter layouts. Separately the isolated 34bdf2fe run passed 973 checks with 86 skips, plan and design.

### A committed rebound

Reproduced a second movement defect by stepping 0.03 tiles across the Hopper’s centerline on its last flight tick. The old landing calculation switched shoulders after a hit, exceeding the movement bound. Both the private and shared encounter now choose the rebound point once on contact and discard it on recovery. A dodge still lands at the locked target. No stored state, contact timing or damage change.

The regression failed before the change and passed afterward on both sides at four tick rates, with and without a block. It checks one impact, the original shoulder, bounded travel, no stale destination and a reachable counter. All 82 focused movement, timing and combat checks passed.

### The chase stride

Three new authored frames extend the original Hopper sheet. Back feet push off, forelegs tuck at the apex, then toes stretch out for landing. Reviewed the WorldScene selection against the existing lift clock. Guard and open poses take priority. Reduced motion retains the original stable chase silhouette.

Chrome sampled all four chase frames during a live pursuit. The three attack-signal captures and the muted reduced-motion swing, guard, counter and follow-up passed. The 09d3ce96 simulation revision passed 974 checks with 86 skips, plan and design. The earlier b56b770b isolated full browser run finished with 213, 122 and 142 passes across its three groups. That run predates the recent art and movement work.

### The allotment and gardening ranks

The garden sits among flowering hedges and woodland, with a new path between the lamps. Reviewed the WorldScene integration for the three bed finishes, attendant, sign treatment and grass beyond the original fence. The authored ground and crop sources remain unchanged. Cached artwork follows each existing stage. Ready plants get distinctive root or petal details and a check with its own contrasting background.

Compared dusk views at 1440, 320 and 667 using a disposable clock fixture with one ready radish, one ready marigold and an empty bed. Seven browser cases reported passes including native touch emulation, rain, deferred loading, old saves and full produce storage. Separately, three live UI runs at the same widths saw the rested reward, harvested one radish for two practice points, then saw the correct remaining distance to Bed Fellow. The hint reads the settled bank and existing rank curve, including mastery. It grants nothing and cannot change a harvest timer. Eleven focused progression checks passed. These fixture observations are separate from the long return trial.

The isolated 09d3ce96 Pumpworks suite completed 54/54. The 7e4f4c45 server suite passed 1,196 checks with no skips. After a disposable PostgreSQL restart the property, decorations and job remained intact and the service reconnected.

### A greeting without a message

Chat can send a room wave through the existing wave action. The composer preserves unsent text and prevents a simultaneous send. A rejected wave keeps the panel open. Reviewed the main hook and WorldScene placement. Local and remote greetings share the collision-aware name layout and a cached glove texture. The wrist follows the confirmed wave deadline and stays still under reduced motion.

Two rounds of live chat tests used fictional residents on disposable PostgreSQL. Each passed all three cases, including a phone wave, an observed greeting, a rejected repeat, zero chat posts from the draft and two hundred percent text. A phone capture prompted moving the greeting clear of the area caption. Fourteen focused tests passed. The synthetic town map reconnect test missed a presence event once and passed unchanged on retry across four layouts. Retain this as a timing risk. The isolated allotment runner also finished cleanly at 7/7.

### Clover Court · connected boundaries

Audited the actual street at 2 Clover Court using a disposable visitor and 25 fictional earned homes. The old rails almost vanished against the grass. The first pass introduced six materials, but hard-edged ground lighting showed the texture bounds, lanterns crossed the windows and repeating posts obscured side connections. The second pass kept lighting inside the artwork, widened the gate, lowered the lamps, strengthened masonry and added stone walks and planting.

Reviewed WorldScene rendering. Original house collision, ownership and visitor routes are unchanged. Back and front layers scale with the plan. The gate sits above the house but below yard decorations. Twelve cached boundary textures and eight path swatches serve every district. Ownership labels remain live. Materials currently follow addresses automatically. No editable fence inventory yet.

Captured day and dusk at 1440×900, 360×740 and 844×390. In Chrome the day samples of 90 animation frame intervals after warmup measured 16.7 ms median in all three sizes before and after. The respective 95th percentiles were 16.7, 16.8 and 16.8 ms in both runs, with none over 34 ms. This measures stationary browser cadence, not physical hardware or GPU cost. After capture, changed the order on alternate streets to avoid same-material neighbors across the road. Actual owner and phone visitor door, exact exit and reload passed. A concurrent art generator check read an empty file during regeneration. All 24 focused checks passed serially and generated sources are clean.

### Front garden choices · bb6f8553

At the Registry, open the fence guide in the yard panel. The two front positions turn one existing decoration into a choice of materials. A planter gives pickets or split rails, a letterbox gives brick or iron, the orchard trellis gives flowering hedge or mossy stone, and the wind chime gives tidepool glass or brass. Left wins when both are filled. Move the decoration away to restore the other side or the neighborhood default. This couples decoration and material intentionally for now. Independent finish ownership and a separate fence shop remain open.

Reviewed the street renderer. Each viewer reads the same public yard placements when the street changes. Sixteen possible boundary textures now cover all combinations, with previews painted only when expanded. No inventory mutation, new commands, protocol, collision or save format changes. Six unit checks passed. Inspected the actual owner preview at desktop size, and recaptured all six street views after the rotation change. Latest daytime samples of 90 warm frame intervals at desktop, portrait and landscape had medians of 16.7 ms and p95 of 16.8, 16.7 and 16.7 ms respectively. None exceeded 34 ms. Seven residential checks passed at the preceding street revision. Separately the prior 7e4f4c45 second browser group passed 124/124.

### Clover Court · weathered roads and classic house fronts

At bb6f8553 the disposable server suite passed 1,201 checks with zero skips and the dedicated PostgreSQL restart preserved housing, jobs, deadlines, receipts and the signed session. All six home-builder cases passed, including the owner fence guide at 2560 and 320 widths and a trellis placed through ordinary play.

3f7990d8 replaces the visible lot rectangles and regularly spaced pale ovals with continuous lawn, pooled light, broken road edges and worn stone. The source SVG grew from 30,114 to 98,897 bytes. Drawn once in the same 2048 square asset, with the same deferred load. No new per-frame work. All 19 serial neighborhood and property checks passed, including exact reproduction. At b6f426ca inspected the classic wall returns, covered thresholds, climbing roses and planted boxes in the street. Both Phaser checks passed across 12 exterior and six interior textures. Repeated all six local browser views at the same position as before. Final daytime medians were 16.7 ms across desktop, portrait and landscape. Corresponding p95 values were 16.8, 16.7 and 16.7 ms. Zero intervals above 34 ms in the three 90-sample runs. This does not measure cold loads. A separate presentation capture used shorter fictional resident names before creating the isolated town.

### Real elapsed garden return

On Dec 14 the morning portable artifact's disposable offline Chrome profile completed the original five-minute radish, thirty-minute radish and four-hour marigold. After interruption of the watcher, reopened the original saved profile and resumed the pending deadlines. The last harvest occurred at 11:30:16 Pacific. A further independent browser restart read two radishes, one marigold and three empty beds. No clock adjustment. This is a persistence result for that morning build, separate from later accelerated browser fixtures.

### Clear evenings · 04fc1355

Public front displays now influence the fireflies above the verge. The display is cosmetic. One graphics layer per neighborhood updates at most once every 80 ms of ambient time. It culls off-screen lots and stops for reduced motion, hidden documents, daylight and wet or cloudy weather. Reviewed WorldScene's public anchor, current front prop and light-strength inputs. No additional position samples, messages or saved flags. Repositioned the first version after the ironwork obscured too many lights.

Verified day, dusk and night in the same fictional block at 1440, 360 and 844 widths. At dusk and night 9, 2 and 6 lights respectively were in view, with changing animation frames. None in daylight or after enabling reduced motion. At all nine settings the stationary sample median was 16.7 ms and no interval exceeded 34 ms. Both residential browser checks passed with smoke, home visits, window alignment, night animation and reduced motion. The separate capture worker reported all three cases successful before slow browser teardown. No physical device claim.

### Garden walk and first five minutes

The directory now surfaces up to three different finishes in the current neighborhood. Player displays come first. The existing named walk stops at the selected door, without entering. Six targeted checks passed. In the 25-home disposable town, both residential checks passed twice, including a walk to 2 Clover Court without issuing an enter-home action. The second run followed a correction to the single-home district label.

Opened fresh profiles on the square and inspected the guide and Journal before gathering anything. The markers explained where to tap but the first reward was invisible until later and the ingredient list read like accounting. The Journal now shows the actual planter icon, what placement unlocks, material icons and quantities, completed stock and the next destination. It still reads confirmed holdings. No new setup, tutorial gate or changes to quest progression.

The first revision pushed the action out of sight in landscape. The second uses side-by-side sections on short wide displays. Compared 360, 844 and 1440 captures and checked 320 as well. At ordinary and doubled text all four widths fit horizontally. Eight local browser cases passed including the keyboard sequence, visual kit and accessibility checks, plus desktop, portrait and short direct gathering, crafting, placement, reload and a queued job. These scripted runs do not establish how an uncoached person's first half hour feels.

### December 14 · Solo handoff and server checks

Two clean branch snapshots produced 462-file solo archives. Comparing uncompressed contents at bb70c376 and 88cd88e5 found the expected single difference in Readme.txt. Play.html, Briar-Hollow.html, notices and all art were byte-identical. The second archive has SHA-256 `f62b2f66b50c48e5a9b054385e4ef2c070d2b9f7ff8063abd696fee50f3cea59`. Both builds passed 938 offline checks, the promotion, trade and cabinet scripts, plan, pinned skill and design checks. The bb70c376 server suite passed 1,204 tests with zero skips. After an isolated PostgreSQL restart, sessions, housing accounts, paid deadlines, quotes, receipts, decorated property, job, active outing and journal persisted and the service reconnected. These suites overlap.

Unpacked the second ZIP into a separate location and opened Play.html offline in Chrome with clean profiles at 320×568, 844×390 and 1440×900. Decoded all four Journal icons, followed Find Scrap by touch or keyboard, gathered, reloaded and confirmed one completed ingredient and the Find Timber route. No network or page errors recorded. The review archive contains 43 linked studies and captures plus its index. Opened all ten HTML pages from the extracted archive, plus the separate illustrated guide, offline at 320 and 1440. All images decoded with no external request failures or horizontal overflow. Kept eight portfolio captures in a separate selection. No publishing.

Briar follow-up checks passed on both snapshots. In the first paired dodge run on bb70c376, the 667-wide touch case timed out waiting for One more after the first footprint tap. The failure capture showed defeat. Cause unresolved. Three consecutive unmodified rechecks passed at all three widths. The 88cd88e5 pair run also passed at 320, 667 and 1280, including silent play at 667 and the distinct double-dodge sound checks on either side. Retain this intermittent result for physical-device review.

### Standard controller simulation · 88cd88e5

Ran tools/briar/controller-study.mjs with 40 cases, 10 degrees of aim error, five simulated update rates from 20 through 120 Hz, and six reaction delays from 250 through 1,000 ms. Four Step variants each completed 1,200 of 1,200 shuffled encounters with 4,800 steps and no out-of-bounds movement or timeouts. The variants were default buttons, --swap, --bumpers and --slow, each with --step. With walking alone the same pilot cleared 1,004 of 1,200. All 196 defeats occurred at the 1,000 ms delay. In that slice the pilot cleared 4 of 200 walking and 200 of 200 using Step. That is evidence of a useful timing margin for this scripted route, not a human win rate or proof of controller comfort. Repeat with a real pad and an unfamiliar player. The separate mix calculation also passed. Check the counter cue against music with headphones and phone speakers.

### Two neighbors · 0beae158

A final two-client check revealed that a hard-earned planter looked smaller than the verge flowers. Reviewed the WorldScene change and enlarged only the rendered planter and letterbox in the two wider front slots. Preserved their world feet, depth rules, side placements, navigation and layout contract. Both front slots sit at the same coordinates across the six plans and historic homes. Directly inspected the planter in both positions. The enlarged letterbox still needs a separate in-game visual check.

Reproduction used an empty disposable local PostgreSQL database, 25 fictional homes from the historical fixture and the second homeowner's previously crafted planter returned from the northwest nook with an ordinary store command. Started the owner at the Registry and a separate visitor at 2 Clover Court with clear night lighting. The visitor's 360×740 view showed brick with two lights, pickets with four after placing the planter at front left, split rails with four after moving right, the same after reloading, and brick with two after the owner returned the planter to the Bag. The owner still owned one copy. The visitor sent no town commands. A first recheck read the life layer too soon during reload. Waiting for room mounting before counting lights resolved the test error. All five stages passed.

On 88cd88e5 the shared-device handoff and return passed at 320, 667, 390, 844 and 1280 widths. Five shuffled rounds and five Acorn Audit rounds with audio passed. The 0beae158 solo ZIP differs only in Play.html because the build bundles the shared renderer there. The separate combat page is unchanged. Rechecked the four icons, gathering, reload and next route offline from that archive at 320, 844 and 1440. The updated visual review contains a five-step visitor comparison. All 44 cards and eleven HTML pages in the extracted review were checked, including decoding all five visitor captures. Portfolio files remain separate.

### December 14 · Final local verification at 0beae158

* The latest solo ZIP has 462 entries and SHA-256 `3d9932905381c5517762ba6c0fb5bcb57d17898d9ca2821a8fddc39c24dfb77e`. The clean build passed 938 offline checks with zero skips, the plan, pinned skills, design checks and the trade and promotion browser runs. The follow-up and paired dodge tests passed at 320, 667 and 1280. This does not remove the earlier intermittent failure.
* The final isolated PostgreSQL suite passed 1,204 checks with zero skips. The forced restart preserved sessions, jobs, housing, deadlines, receipts and journal state. A separate earlier b6f426ca browser group 3 passed 143/143 in 22.3 minutes. It predates the garden walk, fireflies, first Journal revision and front display sizing. No complete browser run on the final source.
* Completed the letterbox check in two local browsers. Fixture preparation used the historical neighborhood, courier handovers, carpentry and radish harvest commands with a five-minute historical clock advance. The second homeowner made a moth letterbox, then used the actual Registry to place it on the left, move it to the right and return it to the Bag. The phone-sized visitor saw the larger letterbox with brick and then lantern ironwork. The latter survived a visitor reload. Two lights remained throughout. No visitor commands, browser errors or inventory duplication. The five stages can be compared with the planter in the local visual review.
* [Timing windows](noon-watch.json) include the three finished original intervals and all 16 resumed intervals, each scheduled for 900 seconds with ten simulated clients. The two original revisions yielded 4,848 wins. The resumed 533743b1 series yielded 25,856. In total all 30,704 simulated wins matched their receipts per client and encounter totals. The pilot recorded five expired queued decisions and 886 pause cancellations. The interrupted fourth original interval is excluded. Repeated unit passes are not independent cases. These are historical simulations, separate from current browser and database results.

A final branch-wide whitespace audit removed one surplus trailing newline from each of seven square SVGs and refreshed their provenance hashes. Chrome decoded and painted all seven at twice their authored size with pixel-identical results against 0beae158. The 938 offline checks passed again. The distributed ZIP remains the tested 0beae158 build above.

## December 14 afternoon · Frontages and fishing

- At d4e93fb6, six home-builders browser cases passed in the isolated housing setup, including keyboard and 320 CSS pixel flows. In two additional local Chrome contexts a fictional owner placed a planter on the left, pinned rails, moved it right and put it away. A 360-pixel visitor saw the rails, including after reopening, without issuing a housing command. Automatic restored brick. A phone capture taken on the snapshot event was one paint early. Rechecking after the render showed the correct material.
- At 72039359, six border tests cover eight designs, 24 cached textures, a reused path image and legacy defaults. The isolated server run passed 1,207 checks and a real PostgreSQL restart. An earlier diagnostic run used the wrong Node patch and a stale reviewed-current scene hash. Use Node 24.22.2 and the matching PostgreSQL 16 clients. Historical study bytes are unchanged.
- Compare the same visitor at plot 2 with clear day, dusk and night in Chrome at 1440 × 900, 360 × 740 and 844 × 390. In each view, sample 90 animation-frame intervals after five warmups. Median about 16.7 ms across the nine stationary views. This does not measure walking on hardware.
- At 79f039f6, run the coastal build and check-angling script described in the Bellwether README. All 54 study tests passed. The three cast checks covered an unrewarded miss, correct casts, reload and moving a sign to another home at three sizes. The broader four-layout coastal check passed before the final dock shadow adjustment. The portable game passed its 1440 and 320 offline chart, pocket, reload and garden checks. The 462-entry solo archive passed extraction checks.
- The separate finish option removes the need to rearrange a garden just to keep a favorite approach. The shore lesson rewards reading the water without dexterity demands. Observe whether a new player finds it after leaving the dock. Full browser coverage, physical devices, headphones and uncoached play remain separate gates.

## December 14 afternoon · The Last Ferry and fitting room

- At a31a432b, seven focused narration and score checks passed. Chrome recorded partial opacity on two adjacent words at 3.038 seconds on the shared arrival and 3.055 seconds in the standalone prologue. Pausing held a stable partial word. Playback reached the last word, replay and Show all worked, and all 48 words were immediately readable under reduced motion. The opening uses 260 ms before the cue and 220 ms after it, with a smooth curve on media time. No headphone or physical device assessment.
- A readiness poll during scene startup exposed a missing camera. At 306b03c4, the probe reports ready false until scene setup finishes. The current source fingerprint was reviewed separately from the archived study.
- At 18a7323b, the build and 13 focused wardrobe, preset, dye and look tests passed. The offline checks passed at 320 and 1440 CSS pixels. Chrome screenshots at 320 × 640, 844 × 390 and 1440 × 900 show the same three angles beside or above the scrollable rack. The original short-screen wardrobe let the preview scroll out of view. The lamp-lit background, floor and shadow are cosmetic. Clothing names denote outfits rather than character progression.
- Extracted and checked the 464-file solo archive. The new crossing check passed at all three sizes against the extracted files. It waits for natural completion with reduced motion, samples overlapping words and pause at the other sizes, then follows Enter Ledgerwick, saves a dyed Carpenter and verifies the color after reloading in each profile. A test that skipped immediately during media loading sometimes aborted the local audio request. The check now covers natural completion as well as deliberate skipping after pause. No changes to production or player profiles.

## December 14 afternoon · Footing and pressure

- At b47b61a9, two new company residents on the same Atlas route were almost indistinguishable in the first volley. With the arrival change at 37434a6d, one observed pair finished 2.29 tiles apart. Only the last assisted path segment can change. It must be walkable. Manual steering cancels the approach. The three spots are suggestions, without reservations.
- At 8d07e609 a local Chrome pair on a fresh PostgreSQL town opened with Echo and Spark. One held an arrow key. The other tapped 65 percent of the distance to a visible arrow inside the hazard. The resident walked the rest. Both next replies confirmed evasion and unchanged health. Late Spark was refused. Shelter returned the surge, both players won and the records survived a host restart. The test used the company script with isolated sign-up, capture and output changes. An earlier intermediate run stalled closing Chrome after victory and was stopped before its restart. The later complete run shut down normally. 45 focused checks passed including still captions, recoil timing, movement, counter marks and audio routing.
- Four local lower-floor browser cases passed on the baseline, including a fresh touch Collector outing, archive, three weapon effects and clearing blade. At b039d52f and again at 1bc37073, the Collector outing passed in a fresh local database. Captures at 390 × 844 show the lunge and pressure shapes against the new flooring. At 320 × 640 the kiln reward now fits two lines. The Spillway prompt explains both defenses. The production build and 49 focused checks passed. The older frozen browser suite remains independent of these revisions.

## December 14 afternoon · A reason to check the garden

A scripted 30-minute run on a31a432b in an isolated 360 × 740 Chrome profile followed the crossing, gathered supplies, crafted the planter, changed into a Carpenter apron and planted a radish. It reached Sprout Scout after harvesting at minute ten. Both the planter and the one radish survived reloads at minutes 15 and 30. The later minutes were mostly idle with periodic Journal visits. Each minute the script sampled 60 consecutive animation-frame intervals. The medians rounded to 16.7 ms. This measures browser cadence during short samples and says little about long frames in combat, device thermals or human engagement.

The Journal still offered a walk to the allotment while standing at the beds. The planter instruction sent the player hunting through Bag. At f6ee9f68 the local owner can walk from that page into a [first planter preview](first-planter-window.png), try any vacant spot, compare with the saved room and back out freely. Place here remains explicit. Three workshop browser tests passed with keyboard cancellation. Offline touch rehearsals at 320 × 640, 844 × 390 and 1440 × 900 also tried the garden route, a second spot, cancellation, placement and reload.

Compare [the earlier allotment](bed-before.png) at 1bc37073 with [the new view](bed-after.png) at 40773e5f. These are actual offline frames with the same staged solo save, starting position, reduced motion and clear day in Chrome emulation. Matching desktop dusk, small phone night and short landscape views exposed a clipped lantern cap in landscape. Lowering the lamp kept the check in view. The upper arch can still leave the frame. The new art is original Canvas drawing in AllotmentArt.ts over the existing project assets. No external assets or changes to deadlines, permissions, hitboxes or rewards.

Eleven local browser cases covered allotment transitions, rain, enlarged controls, crop timing, capacity, old saves and single announcements before the last lamp position adjustment. A full radish stack held both lamps until the relevant bed was actually harvested. The offline domain run at 40773e5f passed 991, skipped 86. At 3cdaa24c a new waveform test passed and four Chrome sound cases passed, including one sow and one pick buffer after confirmed local actions. Sound stays optional. Browser buffer instrumentation does not establish the mix on real speakers.

The five-minute real-time solo check planted through normal controls on the first lamp build, before the crop stamps and lamp adjustment. We saw the sprout after a minute, the growing stage at 2m46s and exactly one lamp at 5m01s. Explicit harvest removed that lamp and promoted the resident. The field note still described planting while the lamp showed readiness. The follow-up only replaces an unchanged local planting receipt when the resident is still in the allotment with the panel closed. A clock-controlled browser check covers that boundary. A useful next test is to watch someone decide whether to visit Ada, arrange their room or explore while the first plant grows.

## December 14 · The square and the post

At 292e4f67 a nearby player can [wave back](wave-back.png) from the field notes for 15 seconds without opening the composer. Keyboard focus preserves the opportunity. Muting suppresses replies and the visible gesture. In a temporary PostgreSQL practice town all three Nearby Chat tests passed using local Chrome. Two fictional residents exchanged a wave while one retained an unsent draft. A phone layout initially overlapped Journal. The final check verified separate targets, a stable camera height and a single wave request. The glove remains a label illustration. An actual moving character pose is the next step.

At 8b5f0d4d [the new market seal](market-seal.png) frames the starting position. The paving and storefront details are original Canvas and Phaser drawing, cached in the existing scene, with the same entrances and paths. Compared e42f41b4 and the new build in five fresh offline views using clear sky presets and reduced motion. The depot and town variety browser files passed all eight cases. Sixteen focused domain checks passed covering travel, original depots, greetings and post rules.

At 8368da3d a [stamped receipt](post-clerk.png) shows the parcel, response and remaining recipients after a confirmed delivery. The free route test walked directly from Marlow to Jun, then reopened the Journal for Nella. Wrong address, pause, keyboard focus, no stock grants and the saved route card passed, alongside a seeded paid letterbox and short enlarged-text check. The card still requires an explicit visit to Pip. Shared retry tests on these changes, physical devices and uncoached use remain outstanding.

## December 14 · Greetings and the unclaimed parcel

- 4d0ea1fd gives a standing local or nearby resident a moving shoulder, elbow and hand. A raised pose replaces motion when requested. The clock and existing muted audience still control visibility. Two focused unit cases and all three nearby-chat browser cases passed against an isolated PostgreSQL town. Reviewed both fictional residents in motion and at 320 × 640 with reduced motion. No unsent chat or extra reply was posted. More clothing, held-tool and crowd combinations remain to be checked.
- 0a2eda47 and ddedb106 open a solo route from Pip or the bridge to a moving tree’s forwarding address. A second clue makes sense of the first. Players can try the vole’s address without losing anything. The wren, lined nest and signed docket give the walk a visible result. No prior parcel completion or resource cost. Fourteen tests covering the local stamps, first morning and browser grouping passed. A 360 × 740 Chrome run crossed, reloaded, chose incorrectly, delivered, returned and checked unchanged supplies and no API requests. Repeated from the archived Play.html at 1120 × 800 without networking. No genuine physical phone or uncoached player observed.
- The first test run looked for the room in the rendering metrics instead of the position snapshot. The corrected assertion passed. Registered the new browser file in group 3. The older 72039359 suite finished 213 + 124 + 143 browser cases. An independent full validation began at ddedb106.
- This route is short and guided. A separate offline Briar Hollow recording shows the dodge and two counters earning Untouched. It does not establish a connected cavern, craft, trophy or shared journey. Verify a more open route before adding more regions.

Both starting paths are now offered at pickup. The cart route passed a 360 × 740 full trip and birdsong passed a 1280 × 800 trip using an isolated variation of the test. Each resumed after its first clue. The arrival note identifies Inkwood rather than announcing a return to town. At ddedb106 the 1,218 game and database checks and disposable PostgreSQL restart passed. The full browser run is still separate and ongoing.

## December 14 · The portrait studio

9a9846f4 and c74f666b add optional solo portraits. Players can mix six skin tones, three face shapes, five hairstyles, six hair colors, three eye colors, three expressions, three facial hair choices and four markings options. Rotate the face and full figure together, roll one feature or all, undo and restore a preset. A custom profile uses version 4 only on an explicit save. Existing v1 through v3 readers and writes still work for their respective records. Unknown records are retained. The studio, action sheets and fitting room use the same original drawing. No public appearance is sent. Independent body proportions, facial hair dye, a barber and shared profiles are still open.

Eight local profile tests passed. Five resident browser cases and two first-morning cases passed together. A third first-morning case exposed a fractional clip at the bottom of the phone screen. Adding scroll clearance passed that complete trip through the first planter and the custom face case again. Chrome initially blocked reading pixels from file-based images. The portable builder now resolves editor and wardrobe images from its embedded SVG catalog. Both desktop and 320 px checks passed on the extracted build. The 320, 844 and 1440 px crossing and saved dye checks passed. Six matched pairs at 1280 and 320 compare ce754b66 with c74f666b in the editor, in town and wearing the Carpenter outfit. A silent, scripted offline recording turns a custom face, edits it and walks outside after changing outfits.

The ongoing ddedb106 suite showed three failures in group 1. Two tests accessed a furnishing scene while the scene was still loading. The bridge panel had lost its explicit local workshop save note. 49c04cea restores that sentence and waits for the actual chime and runner before asserting their presence. All three focused checks passed on disposable local town fixtures, including reload. This does not turn the original suite green.

4525ee26 drains the Hopper’s gold corner marks toward the elbow using the same remaining fraction as the counter control. This keeps the closing window near the creature on small screens. A short spray lands beside the feet, omitted in reduced motion. The stationary outline remains. The cue changes no combat outcomes. Two 320 × 640 browser runs, including the final wider spray, passed the actual lunge, sidestep, counter, splash and field seal. Starting position and daylight were staged. A combined 24 portrait and Hopper unit cases, build, plan checks and pinned skills checks passed. Shared and overtime clocks have unit evidence. A fresh full browser run on this later revision remains open.

The fourth ddedb106 group 1 failure at case 90 accessed workshopPrint before the visual scene existed on reload. Pumpworks print polling now waits for the actual visual value. The Dry Socks Society rematch on the 320 px touch viewport passed a focused rerun through both counters, the Journal, the workshop wall and reload. Real rematch controls, seeded position and progress.

### Inkwood night post · December 14 afternoon

- 83429fb8. Ten local cases covering parcel state, the bells, print rights and all 2,048 album combinations. Chrome touch at 360 × 740 followed the letter from scratch, including a wrong address, reload, wrong bell, signed receipt, plate, printing, explicit display, unchanged supplies and restored print. Three museum checks at 320, 667 and 1280. No live player profile or shared currency.
- dcac0fd9. Checked the courier at rest and in flight with staged night lighting on the touch route. The first perch covered the sign. The revised pose clears it, with flight to the left. Motion preference changes during the route. Build passed with the existing bundle size warning.
- Frozen ddedb106 browser group one finished 208/213. All five cases passed focused reruns on later code, including the cabinet and bench in 187341fc. Group two exposed keyboard order and a clipped furniture choice. 97f75664 passed the three affected Journal and Bag cases, including doubled text. No complete pass claimed on the current branch. Other groups continue independently.

3f406cb9 moves printing ahead of recipes and provides a return walk from the Journal bench when away. The emulated 360 × 740 touch case now reloads after earning the plate and at the displayed print. It passed in 29.6 seconds. The previous 03f24382 portable build passed two offline sizes and three opening sizes and produced the full night run for Athena. A fourth frozen group two failure read letterboxes before the scene was ready. Waiting for the visual result passed the two-player letterbox test in 17.6 seconds in a separate native PostgreSQL fixture on alternate local ports, with the same database identity checks. Full run still pending.

### Social poses and joinery · December 14 afternoon

- 0e2ed52f and c2114274. An optional cheer or salute enum travels with the existing three-second greeting. The default wave body stays empty. The room gate, expiry, cooldown, movement, muted speakers and interruption checks remain. No database change. Articulated arm poses animate on both clients and hold still with reduced motion. The previews show base rigs, without extra clothing.
- Five Nearby chat cases passed together in Chrome on a disposable PostgreSQL town. The gesture picker case uses tap at 320 × 640, G and arrows, a simulated standard controller and a short 844 × 390 screen with doubled text. Checks include held input on connect, favorite recall, untouched chat draft and one deliberate POST. A separate two-client recording exercised all three actions. No physical controller or hardware latency test.
- Full local server runner at c2114274 passed 1,225 checks with zero skips, plus actual PostgreSQL restart and restored property, session, jobs, housing quotes and outing. Fresh databases only.
- dfbe4eea. The fifth failure in frozen browser group two read an expanded home before its visual frame. Owner and visitor now wait for the expected room texture or decorations. A focused check on a disposable copy of the standard fixture passed in 48.1 seconds. The full ddedb106 run is a separate baseline.
- 81b7823c. Three pine rack states regenerated, including the joinery easel variants. Five provenance hashes updated. Original active coordinates and sizes retained. Printed art now sits on a brass-bound stand. A patterned mat marks the walk out. Focused Node tests passed 30 with one database-specific skip. Compared two extracted solo builds at 1120 × 800 and 360 × 740 using the same staged night, pose and earned print. Check the job ticket and brush, wood grain and shelf, print corners, shadows and door mat.
- Seven focused Chrome cases at 81b7823c passed together. Desktop and phone pine menus, a second job, the parcel through reload and three museum sizes. Extracted package SHA-256 613478a58b66f087b5c053400eefc954f3bed8563e0bffab046a7a49e5988271 passed two offline game sizes and the opening at 320, 844 and 1440. Browser comparison controls and both image widths verified.
- The remaining two failures in frozen group two read Glasshouse visuals before first paint. The two original tests passed in 12.6 seconds with the visual polls made safe during startup. The original group totals remain 208/213 and 118/125.

## December 14 · Solo clearing and workshop print

- 611f5b58 joins the solo parcel to an optional Bailiff bout. The local clock stops for panels. A reload returns to the trail. Independent win, print and drill records leave other saves alone. At the press, claiming a print and displaying it are separate choices. Sixteen targeted checks covered timing, lost storage, retired controls, parcel marks and the twelve-print album. Five browser cases covered the duel, mail and museum sizes. A 320-pixel return test caught an automatic press on arrival. The fixed route waits for a tap.
- e9e648d1 adds the field guide route to the sign. Three guide checks passed. The two-person neighborhood fixture with Briar Rowan and Briar Moss passed in 36.5 seconds. A prior run against the general fixture lacked those residents and timed out. A separate default-port pass used the earlier running fixture and is excluded from current evidence.
- f410af4b adds a roller, crank, carved markers and light around the rails. Portable Chrome passed at 320 and 1440, with the opening checked at 320, 844 and 1440. The dusk comparison exposed a clipped label. 6a8694fc keeps the two signs within the phone viewport near their posts. Build and both touch tests passed again. Physical device and uncoached review remain open.
- The ongoing frozen ddedb106 group three hit early visual reads in the street and both Valve-runner Helmet reloads. f64a7efd and c2772d4b preserve the required room and texture assertions. The focused street case and both lower Pumpworks outings passed.

### Court and craft · 15:10 Pacific

The ddedb106 browser baseline finished 208/213, 118/125 and 138/145. All 19 have focused passes on later code. Personal tools passed without a change, so keyboard focus still deserves repeated review. The final group also exposed early sewing-table and Night Shift texture reads. The focused 320-pixel field dressing and lantern checks passed on disposable shifted ports. The seven server failures at 3597c838 identified missing test registration and protected originals. 6bf0d625 restored those exact original files and moved the new playable rack variants under joinery. All 1,229 checks and an isolated PostgreSQL restart passed at 62217061.

48767c0c and bfea6e64 connect the press, post and Making to one reversible stand finish. Inspect a displayed print in a solo workshop and open Frame. A leaf unlocks Laurel court, the bat print unlocks Midnight post, and Making level 2 unlocks Honeycomb. The standard walnut finish stays available. Nine targeted logic checks passed. The 360-pixel sparring path fitted laurel and retained it on reload. A 320-pixel staged level-two maker changed between midnight, honeycomb and walnut without changing inventory or the selected print. Portable checks passed on 48767c0c. Recheck a fresh complete revision before acceptance.

### Moonpool · 15:19 Pacific

- 269b7986 passed 1,231 game and disposable database checks with restart. Its browser run is separate from later cave work.
- 19215b6b opens a walkable solo cave behind the earned plate. Four desktop and touch cases passed together, including both solo clearing tests, the full unclaimed letter, and a staged returning plate holder. Twenty-seven local checks covered route reachability around the pool, all sixteen mirror pairs, storage failures, leaving and recalling Stamp and shared-room isolation. A 37.60-second offline capture at 1120 × 800 shows the walk from a staged earned plate through the actual mirror turns and exit. The night lighting is staged.
- a057a37c gives the two mirrors, mail slot and moth distinct cues through the existing effects setting. The Chrome test checked initial silence and all four audio buffer starts with effects enabled. Five logic checks include peak, endpoint and duration checks at three sample rates. Listening on real phone speakers or headphones remains open. The new room changed the current world fingerprint. After checking the room list and local geometry guard, refreshed the current source record. All ten focused café and garden study checks passed, keeping the dated snapshots intact.

### Moon mica and character detail · 15:33 Pacific

- ba8dba53 passed 1,239 isolated server and database checks including a PostgreSQL restart. A 360 px touch route with a staged plate brought mica from the mirrors to the workshop. Fitting, reloading and putting away the lamp left bag supplies unchanged. Separate skilled save used for opal and brass footage.
- b10b9444 passed nine focused checks. Offline Chrome equipped all nine non-default sets and walked four directions each at 1280 and at 360 with reduced motion. Both runs used keyboard movement and the narrow wardrobe used touch. The ranger grip turns around the handle. No extra sprite sheets are created while walking.
- 943ef360 passed nine local profile checks and five browser cases. Existing eight-feature portraits load unchanged. Inspected the 320 px studio and adjusted the circular crop for knot and beard. A 1280 px and 320 px profile wore the new choices through reload, a walk and a carpenter preview.
- 4fb79eac passed 22 focused checks including companion movement and the two historical studies. Both Moonpool browser journeys passed. Inspected Stamp on the returning trail at 360 px. Physical touch, human listening and uncoached play remain open.

### Inkwood wildlife and garden catalog · 15:49 Pacific

- 4fb79eac passed 1,241 game and disposable database checks with restart. Separately, 269b7986 had one workshop clock polling failure in its first browser group. The same failure reproduced in isolation. 5db33b4b waits for the visual snapshot and retains the day and night assertions. Four focused reruns passed.
- 8d116853 passed 28 focused checks and four browser journeys together. The wildlife route started from a staged receipt, visited the wrong landmark, reloaded, tried an unsuccessful approach at each animal and earned all three pages. Inspected touch screenshots and corrected the landmark depth and stale walking message. The portable archive passed extraction, offline play at 320 and 1440, and crossing checks at 320, 844 and 1440. The check process lingered after the last result and was stopped after Chrome exited.
- cb33f855 passed six boundary checks. The housing rehearsal used an isolated local server. Desktop and phone cases covered viewing all three modes, pinning, returning to automatic and walking to the street. After widening the desktop catalog, repeated the preview and pin sequence at 2560 and 320. A separate local renderer check produced 96 distinct house images across twelve facade and tier combinations and eight finishes. Full combined browser validation and human feedback remain open.
- The cb33f855 database run passed 1,241 of 1,244. All three failures flagged the missing wildlife browser assignment. Added that assignment and reran on 50513342. All 1,244 passed including the disposable PostgreSQL restart. At 269b7986 the second browser group passed 125 of 125.
- f40e9329 was exercised twice in a separate two-player local Stormhart session, including a keyboard change of plan and a 390 × 840 touch Shelter queued for lightning. Checked the server beat, stale move rejection, one reward each and persistence after a host restart. No production data used.
- daa73aa9, 29680e81 and 7a11ad5d cover leading a runner, walkable exits and movement tied to distance. Passed 46 focused checks and a build. Replayed the Collector touch outing with the chevrons and again with the stride. The player braced, stepped clear, countered, collected the keepsake, rang the rematch bell and withdrew. Inspected lunge and pressure screenshots. These are emulations. The new combat work needs a new full run.
- bcd34edc adds a solo clock carved from a sketch. The face follows the shared timekeeper hand calculation. Storage is separate from the workshop save. Four valid gear choices, denied writes, stale choices, unlock checks and finite sound samples are covered. A 24-check focused run passed. The browser visited all three animals, fitted a clock and installed a mica lamp. All three cases passed. The worker lingered after the results and Chrome had exited. A later focused clock run passed with a visible model assertion, reload, storage and a keyboard refit at 844 × 390 with 200% root font. Inspected the 320 × 660 phone panel and 1120 × 800 room.
- The bcd34edc portable build threw a schema property error during startup in two separate checks. After restoring the earlier module initialization order in 876407c0, extracted 468 files and passed offline checks at 320 and 1440. The opening, fitting and dye checks passed at 320, 844 and 1440. A separate offline rehearsal from staged sketches installed all three animals and checked each after reload. The clock dialog and room captures used staged day, dusk and night lighting. Audio samples were tested numerically. Headphone balance remains open.
- 269b7986 completed 213/214, 125/125 and 146/150 in its frozen browser groups. Group three found missing visuals immediately after reload in the expanded workroom, dyed rain cape, Market shirt and pike checks. 32601f33 allows the polling callbacks to wait for the relevant scene fields. The expected placements and equipment are unchanged. A fresh local run started on 32601f33. Keep its results separate.
- 32601f33 passed all 1,256 isolated game and server checks. An actual disposable PostgreSQL restart preserved the decorated property and job, and the service reconnected. Browser groups were still running when this result was recorded.
- 41cc03d7 through f2de9489 added three solo tea orders, landmarks on the maps, a flight command, mailbag colors and a portrait. Inspected the actual 320-pixel clearing and moved the mint tin away from both the sign and the sound button. The suite of 22 focused checks passed. Chrome completed all three orders by touch with a wrong stop, a reload, normal and reduced motion, a visible scout and return to the original envelope. Five separate café and Moonpool regressions passed. A second case in 25bffed4 passed from the actual café at 844 × 390 with 200% text. It rejected a competing tab's stale order, used the keyboard assistance route and kept Stamp resting until called.
- The 468-file f2de9489 solo package passed the 320 and 1440 offline checks and the 320, 844 and 1440 crossing, fitting and dye checks. The crossing process lingered after the pass lines and Chrome exit. Stopped that worker and verified the archive checksum before copying it. Separately replayed the Blueberry order offline from a staged signed receipt with Stamp following. A silent 22.48-second capture covers the route and mailbag change. Checked the movie in Chrome and decoded nine comparison pairs. No physical device, headphones, controller hardware or uncoached human playtest in this pass.
- f2de9489 passed all 1,260 isolated game and server checks. After a real restart of the disposable PostgreSQL instance the service reconnected with the decorated property and job intact. The separate full browser suite on 32601f33 predates the tea round.

### December 14 · The forest and the Counterclerk

- 76e4060b through 65c70b2d share twelve cached woodland illustrations across Inkwood and Briar Hollow. The distant understory uses the existing ridge canvas. Leaves and stone cluster along the edges of the walk. The Glasshouse keeps its original restoration states. 65c70b2d passed 1,260 isolated checks and an actual database restart.
- e643c1b1 fits narrow labels and their seals at the camera edge. Six Chrome cases covered wildlife, the clock, two sparring routes and two tea routes. Matched offline f2de9489 and e643c1b1 at 1400, 844 and 390 across clear day, overcast dusk and wet night. Verified nine pairs in the slider. The additional 320 view was checked separately. Scripted lighting and player state with an active blueberry delivery.
- The 79f039f6 standalone afternoon garden completed its real five-minute, thirty-minute and four-hour returns. The last offline visit harvested the marigold at 16:47 Pacific. After another full Chrome restart the isolated profile had two radishes, one marigold and all three beds empty.
- e03eb1a2 and 2c091222 add the Counterclerk, a pearl lamp cut and three browser cases. Eighteen focused rules and rendering checks passed. Before the final claw and copy adjustments all three browser runs won from staged mirror discoveries, kept the existing amber lamp intact until refitting and verified the pearl lamp after a reload. The 320 run used reduced motion, 390 used touch and the 1120 run chose stones with Enter. The game uses an optional solo panel. No player economy or server reward is attached.
- Repeated all three Counterclerk routes at 2c091222 after the claw adjustments. All passed. The 468-file solo package passed offline at 320 and 1440 plus the opening, fitting room and saved dye at 320, 844 and 1440. SHA-256 6421a44f18ff6f6870c93dddb4574046b47b57f2553fc318fd8b955cc12ac149. A separate 540 × 840 offline recording went from the north bank to the duel and the work bench, then verified the fitted lamp. This uses an isolated profile with the letter, mica and amber lamp already earned.

### December 14 · Moonpool return and Night court

- 2c091222 passed 1,264 isolated checks and a real PostgreSQL restart. At dcb3a84c compare the updated cave with that build at 1400, 844 and 390. The nine offline pairs follow a staged player from the entrance to the west mirror and north seam. The clerk now visits the basin once Stamp and mica are earned. Moved the seam name above the player after reviewing the first north-bank capture.
- 4111f3f9 and 5f1a0b61 add four combat cues, an advance warning of the next tide and new impact art. Verified playback events with effects enabled and silent runs. Checked peaks, tails and sample lengths at three sample rates. Physical speaker and headphone listening remain open.
- b6bd2be3 passed 1,267 isolated checks, a dedicated PostgreSQL restart, ten focused Chrome cases and five packaged checks. Tested all four Night court patterns in rules, won by touch in Chrome, reopened, removed and refitted the deputy cap with a mint mailbag. Recorded 28.4 seconds at 540 × 840 with a staged pearl and mint bag. The 468-file archive SHA-256 was bb92543bf50a809cc36b98f09e08968ea5a23782326f9740617f621858cc74a2.
- 4b9d26c9 adds a map after the receipt. Offline checks reached Echo Cleft at 320, the Hollow at 1120, Birdwatching at 390 and the post at 844. A separate landscape case followed the fox from the map to the stump without changing the sketchbook. The frozen 32601f33 browser groups passed 214 and 125 cases. Group three remains separate and in progress.

### The mill garden and first home · December 14

- cd5ed5c9 and 4349b7a7 put the existing bench, rug and furniture in a cutaway mill garden. The bridge, riverbank, stacked logs and doorstep give the Square exit a visible destination. Ripples and fireflies follow ambient motion settings. The warm room keeps its old coordinates.
- Compared the 4b9d26c9 and 4349b7a7 portable games offline in Chrome at 1400 × 960, 390 × 844 and 844 × 390, day, dusk and night. Same staged workshop, completed Night Shift print, Stamp, violet lamp and inlaid clock across each pair. Switched carvings between times for the study. Phone sizes emulated. Nine comparison controls checked offline at 320. All 33 focused bench, rugs and wildlife cases passed, along with five packaged game and intro checks.
- The frozen 32601f33 browser group three hit a home visual read during boot. ac0121a3 polls until the visual state exists. The original purchase, first key at 320, animation settling and no repeat on desktop reload all passed together in a new isolated PostgreSQL review town. No game or save change in the repair.

### Tea in company · December 14

- dbb14729 adds a steaming cup, a two-handed shrug and a direction shared by both screens. Press G in the shared square, Mossbank or Hidden Valley. The pictured left hand side is screen left. The tea is a prop, with no item cost. Gestures still expire at three seconds and the server accepts only one every six seconds. Reviewed the picker’s server-clock hook in main.
- The first two-client check tried an immediate shrug after tea and was rejected during the rest period. The picker now shows remaining seconds and waits for eligibility while favorites remain usable. All six nearby-chat Chrome cases passed together in a new disposable town in 56.7 seconds. Includes a second browser using reduced motion, drafts, favorites, touch, enlarged text and simulated controller edges. Four pose tests and the build passed. Physical devices, fitted gloves on all residents and human readability remain to check.

### From the receipt to the map · December 14

- be3e3ff8. Reviewed the solo map callback in main. The signed receipt now opens the Journal map and offers a return to the same clue. All three parcel cases passed. The fresh 360 × 740 touch case completed the letter, map detour, bells, plate, workshop display and reload without changing supplies. The others checked the beam, companion and reversible lamp.
- The portable archive passed both offline sizes and the opening at 320, 844 and 1440. SHA-256 7c2ef8670e0b373ad4042799f66a590df80120f85f3dd49a71fbcf5cbb686d6a. The local Athena package includes an index to 96 stills, 16 clips, two sound samplers, the opening, credits and capture notes. Verified links, image decoding and layout at 320 and 1440. No publication.

### An illustrated bestiary and a pearl on the counter · December 14

- The full frozen 32601f33 run finished with 214, 125 and 153 passes, 492 of 493 overall. The one failure was the home timing case described above. The server suite at dbb14729 passed 1,268 checks without skips and a real PostgreSQL restart.
- At 469495a9 the Journal builds six bestiary entries from the signed docket, completed sketches and mirror discoveries. Earlier saves get their records without a backfill. A corrupt book is left alone. Seven focused browser cases passed on a new mail run and staged states with varied progress. The static controls and corrected portraits were checked at 320. At this revision 1,269 checks passed without skips, followed by an isolated PostgreSQL restart with restored jobs, property, housing receipts, session and outing. The new 164-case group three rerun is separate.
- At 5f613141 five focused Chrome encounters passed. A 390-wide touch browser used the painted stones with sound enabled and ignored a tap on the crab. A 320-wide browser used the buttons with reduced motion. At 1120 the player used both number keys and Enter. The other two runs exercised a failed appeal and retry and a deputy cap win with a saved mint bag. A separate offline recording followed the pearl to the lamp and browsed the new bestiary.
- At ce768c7d seven ferry checks passed, including timing across the separate chapter clips. Both packaged game sizes and all three opening sizes passed. The standalone Athena cut omitted the game link. Offline Chrome showed adjacent partial opacities at 3.056 seconds, a still frame on pause and full text in reduced motion. The solo archive SHA-256 is fe7e0942e164821ca9db93f9e4a94862c44434602cf8cef77bd62ecbc52c2862. The new offline instructions cover the postal route, sketchbook, cave and night hearing.
- The stock voice checker expects a previously registered Nettle. On a fresh disposable town it timed out at sign-in. A registration-only adaptation then tried to open Atlas behind the first-arrival modal. A third isolated run registered a fictional account and used the actual welcome letter, clicking its heading to unlock audio. It passed 20 clip decodes, handoffs, cue checks, pause, skip and replay. Chrome observed a partially opaque word in the chapter, music active and playback stopped on Escape. No human listening or external voice service.

### December 14 · Extracted game review

The playable source is ce768c7d. The 997751ee checkpoint with the same playable code passed 1,270 game and database checks with zero skips. A real, disposable PostgreSQL restart preserved the workshop job and decoration, signed session, outing, journal, housing accounts, receipts, quotes and paid deadlines. No production target. The following updates are test and documentation changes.

- b8bf34b3 adds a fresh-profile test to the solo runner. Run `node tools/check-solo-inkwood.mjs /path/to/Play.html` on a new extraction. Without preloading progress, the 390 × 844 cart route and 1280 × 800 birdsong route both returned to Pip, used the map, rang the bells, lit the post office, met Stamp, gathered mica and won the pearl. Touch on the painted stones and the three number keys each worked. After fitting and reloading, the lamp remained, the Journal showed three of six bestiary entries and initial workshop supplies were unchanged. The playthrough was scripted.
- 29174d54 corrects a browser detector. A failed 390-wide run clicked a tree at (352, 64) that had more teal pixels than either dodge disc. Require pale soles on both sides of the center. The same packaged game then passed at 1280, 320, 390, 667 and 844 wide. Each first-bout sample had a 16.7 ms 95th percentile animation frame interval in local Chrome. This is a browser measurement on a Mac. Follow-up hit queue and paired dodges passed at 320, 667 and 1280 including the muted case. Five two-seat layouts and five rounds each of shuffle and audit passed. Trade card navigation and bench routes passed at 320, 390 and 1280.
- On separate extractions of the playable archive and the Athena opening, sampled computed word opacity on each animation frame during natural audio playback at 390 × 844. Both versions displayed all 48 words through at least 28 partially visible frames each. Median observed time between first and last partial frames was 462 ms. No opacity reversals, largest observed single change below 0.07. This measures rendering against the recording clock. Listening for perceived timing on physical phones and headphones remains open.
- The local gallery includes a self-contained six-stop guide with phone captures from the fresh cart run. Tested hints, navigation and layout at 320, 844 and 1280. Verified the extracted gallery index, opening views of all 18 paired scenes, 17 videos and the 128 links in the separate Athena index. No publication.
- Upgrade rehearsal on one fictional 360 × 740 resident. In a temporary Chrome profile and an isolated copy of the morning solo archive, collected materials, built a planter and planted a radish at 17:39 Pacific. Closed Chrome, set aside the extracted files and placed a fresh afternoon extraction at the same test path. Restarted Chrome on the same profile. The planter, garden record and counts of four scrap, four timber and five supplies matched exactly. After another restart the crop was harvested at 17:44. One more restart showed one radish and one harvest. This does not verify a change of browser, profile or file path.
- On the extracted ce768c7d solo game, opened and closed the map, bestiary, bag and wardrobe for 31 cycles over 303 seconds, alternating 390 × 844 and 844 × 390. The receipt reopened the book after reload. After forced garbage collection the first and last samples both counted 19,995 DOM nodes and 364 listeners. JavaScript heap rose from 25.03 to 26.52 MiB. Some frame gaps reached 50 ms. A longer run on hardware remains necessary.
- All 164 cases in browser group three passed at 469495a9, including the earlier home timing failure. The two other groups ran on the earlier 32601f33 snapshot. Run all groups together again on the next candidate before release.
- Two additional fresh offline runs of the packaged adventure used Chrome mobile emulation at 2× pixel density with touch on the painted stones. At 320 × 568 (cart) and 667 × 375 (birdsong), both reached the pearl and restored the lamp and three bestiary entries after reload with supplies unchanged. At 667 × 375 the stones and first status line fit, but the initial view requires scrolling for the labeled buttons and next tide. Try a two-column layout in short landscape and check the forecast with a new player.

## December 15 · Ledgerwick

- c0c34e26 passed seven Counterclerk cases including stable touch targets at 568 × 320 and 667 × 375. 0436f3fa passed three recognition checks and two browser routes including a fictional resident with a signed parcel following three NPCs to the lookout.
- 4e1dc463 regenerated the three canopies. At c19c11ea the lighting and variety checks passed all 16 after both tests used the new authored palette with the same pixel thresholds. Local offline comparisons used clear weather and reduced motion. Physical device testing remains open.
- At 14a00ea5 the isolated database run passed 1,270 checks. The complete browser suite had not finished at this checkpoint.
- 27508c2c adds Making progress to the bench receipt. 6c48e734 compares gear on the paper doll. Four comparison checks and three browser sizes passed.
- 1fafa361 and 13cef835 connect a visible Toll Mole to the solo delivery receipt and a permanent Rootglass lamp finish. Thirteen focused rule checks passed. At 320, 568 and 1280 pixels the stump opened again after closing, and stock matched after fitting the lamp and reloading. Two fresh offline runs started with different delivery leads and reached both pearl and Rootglass by touch or keyboard. The staged silent art capture predates the sound change.
- The timed first-session rehearsal at c19c11ea showed generic guidance on returning to the allotment with a radish. cb463972 offers a café walk and explains Pip’s alternative. The fixed-clock planting test harvested and walked to the café with one radish intact.
- dba69e2a applies Athena’s 23fa30fc. Both fresh offline sound checks passed in Chromium, including mute and effects-only reload. 4d125df9 starts opt-in checks with saved mute. Browser regression in progress. Listening, hardware and shared thresholds remain open.
- At 14a00ea5 browser groups one and two passed 214 and 125 cases respectively. Group three was running. This predates the sound and combat changes.
- The 30-minute scripted Chrome rehearsal at c19c11ea included idle periods. Opening at 07:07 Pacific, first gathering by 07:07:25, planter claimed at 07:07:41, receipt at 07:09:16 and pearl lamp verified by 07:09:51. At minute ten the harvest awarded Gardening level two. At minutes fifteen and thirty the radish and planter counts survived reload. This was an automated route with known solutions, not a human pacing study.
- The original 36-case sound pass found one doorway assertion expecting manual activation. Corrected at fb84cd0d and passed in the focused run. de20ec41 passed all seven Counterclerk browser routes including retry and Night court. A local 540 × 840 staged offline recording starts with the signed letter, both mirror discoveries and a lamp. Chrome played 826 frames over 33.06 seconds with nonzero stereo sound measured throughout. No subjective listening or device claim.
- At 9c9827c2 nine footfall and mixer tests passed. See [route costs](ROUTES.md) before selecting streaming geometry.
- At 9c9827c2 all 36 focused browser checks passed, including default effects at the workshop door and alternating Moonpool footfalls. At e423f6e1 two geometry checks and two browser routes (360 reduced motion and 1160) passed Market Shelter entry, reload inside and return to the board. Solo Nell fits already unlocked rugs free. Paid exchanges, separate peers and attack obstruction remain open.
- The isolated [wilderness route](../../../tools/wilderness/index.html) has no access to game progression. Run `node tools/wilderness/check.mjs` for offline Chrome and simulated round trips. At 5 and 15 tiles/s the simulated route peaked at five and six live surfaces and released 55 and 54 respectively. These counts are not device memory readings. The first browser reversal crossed from Ledgerwick to the orchard and back. Art, obstacles, full network streaming and playable rewards remain future work.
- 2df914b0 and d8d28263 added three original solo weaving patterns at Nell’s counter, per-pattern best quality, a personal weaving title, gold fittings and two sounds. The ordinary and fine Flying shuttle test used a temporary 320-pixel offline Chrome profile at the market. After refitting, reload kept both the rug and fine mark. The three-pattern checks seeded a planter and Rootglass. At 320, 667 and 1160 pixels the revised layout passed including the fine trim after reload. Fourteen focused sound, loom and rug tests passed. The earlier combined 33-case workshop, walk-in and loom pass predates the final trim.
- A staged 540 × 840 offline recording begins outside the Market Shelter with a new profile and visits Nell, weaves Flying shuttle and returns to the workshop. Chrome decoded 891 frames in 35.697 seconds. The stereo game track had measurable sound. There was no microphone recording or physical-device review.
- The d8d28263 isolated suite surfaced three browser assignment failures, one town destination failure and two dated study input mismatches. At 5e215d93 the two new browser files are assigned, the new vendor is grouped with town residents, and reviewed current hashes are updated while historical input bytes stay unchanged. All 24 focused checks passed. A fresh complete run is still required.

## December 15 · Moonpool on foot and sheltered sound

- db64e86e adds an optional solo encounter after the letter and mica. The Counterclerk locks a circle at your feet, alternates claws, reaches farther and attacks sooner after each counter. Step clear, wait for the stamp, then step onto gold. The animation uses the simulation radius. The same pincer illustration serves the hearing and real-time fight. No attack menu is needed. Moving off the north bank withdraws the appeal for free. Only the pin persists, separately from the pearl and deputy cap. The Journal lets you wear or store it. It gives 350 ms more on each gold seal in a later run.
- The first phone review caught an extra claw and overlapping sign. The revised drawing replaces the attacking limb and clears signs while fighting. In local Chrome, all nine cases in tests/counterclerk.spec.ts passed. The two new wins used touch at 390 pixels with reduced motion and arrows at 1120 pixels. Both paused in Places and retained the equipped pin after reload. The 34 focused Node checks covered bank rules, storage failures, Moonpool, Counterclerk, browser groups and both archived design studies. At 7b983863 a separate 667 × 375 Chrome touch run in the offline file also won, equipped the pin and showed the attack and return in the playfield. Fresh-profile discovery, physical phone and controller reach remain open.
- Local offline recordings at 540 × 840 with staged progress and game sound were decoded in Chrome. Bank run lasted 18.24 seconds with 455 frames and Night court lasted 17.281 seconds with 431 frames. Both had measurable audio. No publication or physical device review.
- b3f21617 uses the same interior footprint for the roof, board steps and rain. Enabled rain drops from .075 to .022 gain over 180 ms without stopping the loop, then rises outside. The first keyboard script retained menu focus. With focus returned to the game, all three walk-in browser checks passed, including three rapid round trips, plus 12 Node checks for walk-ins, footfalls and mix. Test with peers and check the perceived balance on phone speakers.
- 9d0f9cb1 is isolated. See [the interrupted orchard test](ROUTES.md). The continuous route is not available in the game. The earlier f753306f PostgreSQL run passed 1,291 checks with zero skipped and restart checks. Its browser checks are separate and it predates the bank and rain changes. Keep IH2-248 open.

## December 15 · A courier’s garden

- 59fc9630 adds the enamel Tide pin to Gear, the portrait and outfit comparison. See the source, rarity and first return time (1.80 s bare, 2.15 s worn). Two Chrome sizes verified wearing the pin, reloading and storing it again. Five related Bag checks passed. On a 320-pixel screen, the pin card fits beside the portrait when other equipment slots are empty.
- 74fccba9 restores the earliest growing bed reminder on a solo return, prioritizes harvestable produce and points a returning courier to the missing clue. The earlier half-hour log predated the café hint. A fresh Chrome test confirmed the retained radish after picking and reloading.
- 7f4dfba1 and f83f2d0a bring the wren to a signed courier’s garden. Inspect a plant for the whistle and soil report. Four successive Gardening ranks add amber, coral, violet and cream flowers. The first arrangement crowded the wren. Moving the border farther up the path preserved the silhouette. These changes use existing progress and add no production bonus. Five targeted garden browser cases passed including two visitor sizes, reduced motion, reload and crossing the border after fourteen simulated rested harvests. The combined Node run passed 36 checks. Offline scripted footage in Chrome at 540 × 840 with staged progress decoded 460 frames over 18.42 seconds with game audio.
- The isolated f753306f browser run caught a 126-pixel workbench header at 320 pixels and 200% text. At c3b4084c the smaller padding and two 44-pixel buttons passed the expanded solo workbench-outing test. Repeat the shared River Reed Runner on a newer build before considering this resolved. Physical phone and human review remain open.

### Ledgerwick doors · 1e5e4277 and 701e7d68

Walk north toward the workshop, step away, approach again and enter. Look for the turning handle, shelves behind the door, the light on the step and the closing leaf on withdrawal. Follow the street west to the boarding house and look for the quilt inside. Enter, step outside and repeat. Approach alone neither enters nor awards anything. Both rooms still require interaction. Market Shelter uses the continuous outdoor map.

The same approach logic warms three workshop surfaces or one lodging surface in the room texture cache. On room acceptance the previous frame remains visible until the next scene paints. After half a second the game reports waiting. At 3.5 seconds the retry control can restart artwork loading without repeating the room action. The normal path adds no wait. Reduced motion snaps the door to its final pose. The latch and hinge share the original door cue and volume setting.

- Desktop Chrome, 360 × 740 reduced motion, workshop sample from departing frame capture to destination paint 124 ms, return 53 ms. Worst animation frame gaps 54 and 39 ms. At 840 × 740 with normal motion a deliberately held stool request and one retry took 3,956 ms, with a 54 ms worst gap. Workshop stock matched and the return position was unchanged. These samples exclude walk time and server acceptance.
- Seven focused browser checks passed, including bedroom entry and exit twice, a single room art request and a return to (10.5, 21.7). The combined door, audio, study and shard suites passed 35 checks. The offline 540 × 840 Chrome capture showed both entrances and exits with sound. During capture the first workshop crossing took 126 ms with a 91 ms worst gap. The 19-second clip decoded with audible samples.
- These are single local observations. Frame gaps exceed budget. Profile the scene restart before widening preloading. Direct character passage, camera easing, hardware memory tests, prolonged outages and synchronized shared arrivals still need work. Keep the isolated wilderness crossing separate from live town evidence.

The older f753306f shared Briar Hollow check assumed a silent neighbor. In the focused rerun on 701e7d68 with the updated test, the second player heard one local entry cue and no remote private fight cues. Muting effects before the second player's keyboard counter kept that count unchanged. The two-player Chrome case passed in 38.3 seconds using a disposable local database. This covers fight isolation, not simultaneous doorway travel.

#### Repeated offline travel · 3c1422b5

Local Chrome at 540 × 840, dusk, clear skies, audio on, portable file offline. Start at (19.5, 25.5), walk north, tap Enter workshop, walk south inside to the exit and tap Enter town square. Repeat at the doorstep for 20 round trips. Wait for the requested destination in the last crossing sample and removal of the previous frame before moving again. All 40 arrivals completed in the foreground without retries or external requests. Seven focused browser cases passed again.

| Elapsed milliseconds | Median | p95 | Maximum |
| --- | ---: | ---: | ---: |
| Workshop entry | 8.7 | 12.2 | 109.4 |
| Street return | 46.9 | 55.3 | 55.9 |
| Largest frame gap per entry | 5.1 | 17.6 | 78.3 |
| Largest frame gap per return | 32.3 | 40.8 | 42.1 |

Timing now includes frame copy, at most 0.3 ms here. Percentiles use nearest rank. First entry included 41 ms loading and 57.8 ms building the room. Street returns used a median 0.1 ms loading, 15.7 ms restarting, 15.9 ms building and 15.1 ms through first paint. Prioritize town reconstruction and cold room setup. This measures scene work through the render callback, excluding input, travel and monitor presentation. Repeat on hardware before deciding memory budgets.

#### Cold workshop and street orders · December 15

The first workshop entry rebuilt the painted mill garden in one pass. In 57154d35, walking north near the workshop starts drawing it on a private canvas. Each update requests 1.5 ms of work and yields between groups of brush strokes. An abandoned draft expires after 12 seconds. Only a finished garden enters the game texture cache. A direct entry or restored workshop finishes the remaining work synchronously. Individual draws and the final upload may exceed the requested time slice.

Local comparison used the same offline Chrome route at 540 × 840 with clear skies at dusk. Each run opened six fresh pages with separate browser contexts. Start at (19.5, 25.5), walk north past y=22.55, release movement, tap Enter workshop and record the five crossing phases. Walk south and return to the street. The second sample used the private canvas before the abandonment timer was added. Other checks were running on the machine.

| Milliseconds | Before | Private canvas |
| --- | ---: | ---: |
| Median entry | 102.1 | 58.6 |
| Median room assembly | 55.7 | 5.5 |
| Median of largest entry frame gaps | 66.1 | 27.5 |
| Approach frame gap p95 | 46.5 | 43.0 |
| Worst approach gap | 65.5 | 68.9 |

The first prototype registered a blank texture early and had a 93.4 ms worst approach gap. Discarded that implementation. In a final 1664 × 1088 garden comparison, 2,380 pixels differed across 1,810,432. One differed by more than 12 levels of alpha-weighted channel intensity. The approach still misses the frame budget. Repeat under controlled load on physical hardware and measure final upload cost. Seven browser cases and 37 focused checks passed on the revised garden.

The f753306f browser group two finished 123/125. Both failures now have focused follow-ups. The Briar case above passed. In 58dfc6d0 the trail test starts playback explicitly after a reload straight into Sound settings. After returning on foot the movement has already restored playback. The four linked local Chrome cases passed with a disposable database, including earning the bridge, historical home fixture, personal pennant and matching town, trail and home scores.

At 3e5da3f5 the workshop owl turns the confirmed ordinary bench order into a street dial. Only an observed finish with a nearby, unobstructed player session can ring. Entering the square after completion gives a quiet ready marker. The owl cannot settle work or claim anything. The first design was above the doorway and went out of view at short heights. The final version sits on the MAKE sign. The fixed-clock solo check examined the dial halfway through, advanced past completion, counted one gear cue and reloaded under reduced motion. Job and stock remained unchanged. Checked screens at 320 × 640, 540 × 840, 844 × 390 and 1440 × 900 in desktop Chrome. During development a real-time offline capture started with a staged planter order, collected exactly one planter and returned to the street. The 19.6-second local clip decoded with game audio. The final version also guards against repeated alerts after a backward clock correction. 38 focused checks passed. Multiplayer visibility and real phone performance remain separate checks.

The isolated 3e5da3f5 unit run finished with 1,085 passed, 86 skipped and zero failures. Four separate Chrome cases passed on that revision, covering desktop, narrow touch and short-screen gathering, crafting, furniture placement, reload and queueing plus a staged elapsed-time kit claim. Database and full browser results from earlier commits remain separate.

Local two-resident follow-up on 3e5da3f5 used a disposable database and an extended copy of the shared crafting browser case. Ivy gathered supplies, made and claimed one planter and started a second eight-hour order. After Ivy stepped outside and Tess walked to the same workshop, Ivy still saw the initial dial step and Tess had neither a dial nor a job. This checks private order visibility only. The shared eight-hour deadline and neighboring audio remain untested.

#### A corrected walk and a close shave · December 15

The f753306f shared 2K housing trace stopped between the neighborhood gate and Housing Registry. The server returned 409 and a confirmed position. In 0d22af88 a plain Places walk inside the square may replan once from a fresh snapshot for the same resident and server within 1.5 seconds. No scripted path, portal or purchase is replayed. Both 2K and 320-wide housing cases passed on the disposable review fixture. A separate case injected a single 409, reached the Registry and checked no command, panel or stock change. The cause of the original rejection remains unproven. The older phone Valve gallery failure had no matching rejected movement in its trace. Investigate the route separately.

In 1c0878a2 the Counterclerk winds up with a jointed arm, drives a claw into the bank, leaves a cracked imprint and recoils when the returned wax seal reaches the shell. Paper flight precedes the impact cue by 240 ms. The last blue segment marks an optional 400 ms bonus interval. First clearing the rim in this interval and remaining clear at impact extends the return by 400 ms, stacking with the 350 ms Tide pin. Early dodges retain their normal window. The bonus has no save fields. The solo bank run retains the original hearing and Night court choices.

81 focused checks passed including movement client, combat timing, early and late exits, re-entry, replay, audio and study consistency. The two browser cases reached the pin and checked it after reload at 390 and 1120 CSS pixels. The 390 case used reduced motion and touch. A separate offline recording at 540 × 840 with a staged unlocked encounter showed the close shave on the second strike and the pin after victory. No physical phone or shared combat claim.

## A walk interrupted · 010c2996 and 231d083c

The f753306f browser groups finished 217/219, 123/125 and 168/170. The six misses were the River Reed Runner, phone bench, Briar Hollow isolation, shared trail, 2K housing and phone Lower Pumpworks. Keep these results distinct from later focused checks. A fresh all-green run on one revision is still required before consolidation.

The phone trace recorded a suspended event stream while heading from Stores to Valve gallery. The last accepted movement was inside the gallery but short of its stop. A simulation at eleven frame intervals completed the route. Reconnecting now offers a button for an ordinary walk when the player, server, room and context still match. Re-resolve the destination at the confirmed position. A player can steer instead. No automatic attack, trade or reward. Keep special paths and door changes outside this recovery rule.

Two Chromium checks passed for a native stream retry and a controlled interruption at 320 × 640, including manual override, a fully visible 44-pixel action, arriving without opening a panel and no commands. A separate local shared fixture dispatched a stream error and open during the gallery walk, then tapped Resume and completed the mite and reward sequence. This simulates stream events on a local server. Actual wireless loss and physical phones remain unverified.

Lower Pumpworks now has inset flagstones, a lamp and ledger on the bench, brass lights, glazed arches and dark signs that stay within the camera at nearby stops. Places uses a short blue trail until engagement. The permanent gold route remains. The desktop and phone mite journeys, Collector and archive passed with local PostgreSQL. The Annex initially targeted an absent fixture port. The correct housing review server passed the private permit trip. The focused art, route and combat set passed 72 checks after updating the reviewed source fingerprint. No archived study or save changed.

The first compact combat capture clipped the bottom of Resume despite the town check passing. e93455b9 lets the row expand with the combat panel active. A fresh error and recovery in a disposable phone run showed the complete action, checked the full viewport intersection, tapped it and reached the reward. Both reconnect tests passed again. The gallery interruption is a local instrumented case. The committed regression covers the square.

## Arriving at the bench

6a8004d0 follows the player’s last stride into and out of the workshop and boarding house. The actor, clothes and shadow walk from the threshold over roughly 232–352 ms. The camera follows half the distance where bounds allow. An existing movement, correction, lock, hidden tab or reduced motion skips the effect. This is a visual arrival after a room change. The Market Shelter remains the continuous walk-in example. No extra delay or travel credit.

Seven local Chromium doorway and audio checks passed, including a held load, visual retry, returning to the exact stop, repeated boarding house use and reduced motion. At 540 × 840 in local offline Chrome, one return moved the camera from 391.5 to 402.7 world pixels while saved y stayed at 22.3. The later owner-local dusk recording at 8f1e2e69 decoded 466 video frames over 18.66 seconds and had audible game output. No publication.

0d95a55a and 8f1e2e69 address an early detour. An understocked workshop visit offers a walk to a stocked depot. Taking anything is a separate choice. A full material bag suppresses the offer. Five small sockets tally supplies for the first planter. A confirmed collection replaces them with one brass diamond per Making level and points to Bag. Replaying a receipt cannot earn another promotion. The local 320-pixel route and a separate 390-pixel Aster fixture both opened the depot without changing inventory. Four local browser checks passed including a rejected save, the starter receipt chain and a confirmed bench on desktop, narrow and short layouts. The Aster fixture ran before the subsequent full-bag guard.

At 5bc02a8d the full local database suite passed 1,310 checks and a restart. Its ongoing browser run exposed two phone routes where solo feedback stayed at Walking because the shared resync flag starts true. 47b351c2 scopes the wait to shared play. Both original phone cases and both reconnect cases passed together, plus 59 focused checks. This is still short of a fresh complete browser pass on one revision.

### Timing follow-up at 47b351c2

Six fresh offline Chrome contexts at 540 × 840 during background browser tests. Median workshop crossing 110.6 ms, maximum 132.9 ms. Median of the worst frame gaps per crossing 66.7 ms, maximum 100 ms. Entry phase medians were 0.3 ms capture, 68.9 ms restart, 32.1 ms loading, 4.3 ms creation and 3.8 ms paint. Median return 68.8 ms with 30.3 ms in square creation. Each median is independent. The combined approach sample had 175 frame gaps, p95 46 ms and maximum 81.7 ms. The earlier 59 ms sample no longer represents the latest entry. Repeat on matched revisions under controlled load and isolate restart scheduling, newly requested icons and square creation before attributing the difference. No phone hardware performance claim.

### Steadier entry and interrupted artwork

A workshop shortcut increased the height of the field note on arrival and forced a resize during the crossing. A Chrome profile showed up to 55.4 ms in the resize path. a1fcfd08 reserves the action height before the crossing. The browser check now compares the field height on both sides. Each row below used six fresh offline desktop Chrome sessions at 540 × 840 with background work running. Times in milliseconds, measured from departure capture to the painted room. Approach frames are outside this window.

| Build | Median entry | Slowest entry | Median restart | Median worst frame gap | Largest gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| 47b351c2 repeat | 106.3 | 124.6 | 66.9 | 58.4 | 83.4 |
| Stable field height | 53.2 | 67.1 | 5.2 | 16.7 | 33.3 |
| With separate previews and open pose fix, before retry cancellation | 56.5 | 62.7 | 7.2 | 28.8 | 33.3 |

The earlier 5bc02a8d browser group one finished 216/221. Two solo arrivals and three rapid workshop crossings failed. Focused retests cover the prompt correction and all three direct door layouts. Eight camera and doorway checks passed after separating previews and holding the open pose. Requiring a clean console during a delayed retry then exposed a second collision on the stool. be5f5238 retires the old request before retry. All three approach cases passed including an interrupted bench preview and a stalled stool retry. The workshop save and street return position stayed intact. Broader regression and real device checks remain open.

### Counterclerk footing

4eea4fa9 checks the walking segment and dry landing before drawing each escape. Where the bank curves, the suggested step can move diagonally. A tap near the mark still requires walking. The clear cue tracks current feet and can disappear if the player doubles back too soon. Tested all three claw sizes on a sampled bank grid and played the encounter through touch emulation at 390 pixels and keyboard at 1120. A physical phone and unprompted player review remain outstanding.

The Journal arrival failure in the second group at 5bc02a8d also passed in a focused run at be5f5238. The build, 58 focused Node checks, roadmap validation and pinned skill verification passed locally.

### From the pine to the bend · 97dae7cc

This is an integrated Ledgerwick outing. The separate 900-tile route remains a streaming experiment. Walk from (34, 42) past the pine to the desk at (48, 42), turn back, then return for a tool. The square stays loaded. Ground sounds use the road painter’s coordinates. The clearing, map desk, branch, soft bank and detour are cached illustrations. Their placement leaves the existing save positions and collision shapes intact.

- A 390-pixel browser walk recorded actual audio buffer starts in the order grass, needles, grass, needles, grass. Stone, boards and earth have distinct contacts. Muting and reduced motion remain separate settings.
- The square's fixed work signs move out of the way visually as a resident passes. A visible woodland sign uses the regular approach checks. A 540-pixel touch test walked to both the sheltered pine and the desk, opened the correct panels and checked the workshop save before and after.
- Borrowing changes the local pack on confirmed progress. The loan survives a reload, changes on exchange and vanishes on return. A cape still covers the pack. Shared rewards use the existing confirmed command path. Solo save retries do not play sounds based on a placeholder choice. There is no new inventory entitlement or peer equipment payload.
- The main crossing depicts the supporting brace or taut line when secured. A detour leaves the obstacle in place. Recheck both variants visually with a returning guest and inspect the final post. The permanent world requirement still needs physical phone, controller and shared travel checks.

Build, 75 focused Node checks and the roadmap checks passed. Ten focused browser cases passed at the counter art checkpoint. The two-tab recovery, pack and label tests passed after the loan change. The earlier full run at 5bc02a8d also exposed stale boarding house text. Both lodging cases passed on the current line in focused retesting. Keep the older full run separate from these checks.

At 97dae7cc all seven focused browser cases passed, including the return walk, three layouts of the repair and detour, equipment exchange, label navigation, and a 320-pixel journey that completed both distinct repairs and inspected the workshop certificate. The local offline review recording used a staged starting position, actual movement and borrowing, and the game’s own sound. No public upload.

### The arrow has supplied its own signature

At 8b3803f9 the panel and the field share a drawing for each recorded repair stage. The player can touch the arrow, pin or binding directly, or use the labeled controls. A confirmed change animates for 520 ms. Opening a saved job, retrying or opting out of motion paints its recorded pose immediately. Finished journals store conditions and routes, so the permanent town sign has neutral bands after the borrowed tool is returned. At dff2db6c one northwestern return walk is offered at the post. Walking back does not sign the journal.

At 0be58163 two different conditions unlock the existing cosmetic Mosswalk Boots in solo play as well. The local choice is keyed to the first qualifying pair of outing IDs. It cannot grant ownership by itself. An older eligible journal starts with the boots packed. Gear opens on inspection and equips only by choice. The old workshop and outing saves were compared verbatim before and after wearing and packing. No combat or economic advantage is implied.

- 112 focused Node checks passed, plus nine additional controller and outfit checks. Both offline sound-default checks passed.
- The 320-pixel certificate journey, direct repair in both motion settings and solo equipment across reload passed in Chromium. Two disposable PostgreSQL browser checks covered a lost sign-off reply and another client seeing only equipped boots. Both test servers stopped. The first footwear fixture attempt refused the missing isolated café database. The new disposable fixture created the separate database and passed without any change to the database guard.
- Local captures use staged starting progress and actual play. The last frame of the first full equipment take still showed a walking note. Check field feedback after sign-off and after changing footwear.
- The earlier full 5bc02a8d run ended its second browser group at 130/132. Journal and boarding house arrivals passed focused checks after the solo fix. Full regression on the eventual candidate, device checks and owner review remain open.
At 9cbb2704 three focused Chromium checks passed for motion, reduced motion and solo footwear with the updated field notes.

### Mosswalk grip and the crossing · December 15

30b9ac29 connects the solo woodland certificate to Moonpool Bank run. Compare the Gear card and character stats before and after equipping. The tacks on the closing ring show 250 ms of extra dodge time. Earlier close shaves retain their bonus. No speed or damage change and no shared combat advantage. No new save key. The test with a stray wear choice and no qualifying journal stayed unboosted.

- 15 checks across bank-run, counterclerk and solo-boots passed. Local Chromium completed the three counters on touch at 390 with boots and keyboard at 1120 without them. The 320 Gear test initially looked inside the portrait for the stat. After targeting Character stats it passed through equip, reload and pack.
- Seven workshop and Market Shelter checks passed after the crossing change. The six repeated Inkwood crossings and dropped preview passed on the later staged loader. Ten focused canopy, trail, doorway and walk-in checks passed. See [timings and limitations](ROUTES.md).
- On 5bc02a8d the shared phone test required 1× zoom despite a 207 px playfield. e893bf9d checks that the scaled camera keeps 260 world pixels visible and preserves the attack controls at 200% text. Fresh disposable shared Milo run passed through training and the encounter. The pinned suite remains a separate earlier result.
- The older solo letter route stopped at “Walking to Bridge committee”. The complete parcel, return, reload and unchanged supplies test passed separately on f9408aa9 in 33 s.

### Preservation and steering follow-up · December 15

- Frozen 5bc02a8d browser groups ended at 216/221, 130/132 and 174/176. All nine misses have subsequent focused checks. Keep exact-candidate regression open.
- On 53ba873b five of 1,323 checks caught four changed bridge files in earlier accepted catalogs. a7c71307 restores the previous generator and original bytes. The new live files under public/art/footbridge are byte-identical to the finishes from 0cc16749 and have separate source and SHA-256 records. No previous digest was changed. The focused asset tests passed.
- The isolated 55b7f116 server suite passed all 1,325 checks. PostgreSQL restart checks passed for housing accounts, deadlines, quotes, receipts, active outing, journal, signed session, property, job and service reconnection. Browser coverage on the older 53ba873b remains distinct.
- On a heavily loaded host one prepared preview missed the test deadline. Repeated with the same worker successfully. Eight crossing checks passed at 55b7f116 including interrupted and unavailable painter, missing ground, motion settings, held steering, closed bridge and released key during a delayed swap. Six passed after 84f81921 added bank plantings and cleared the Echo Cleft caption. The road and ground sound checks passed in the 16-test focused set at c3ca25fc. See [timings](ROUTES.md).
- At c3ca25fc five focused browser checks passed for desktop, narrow and short town views, held crossing and release during a delayed load.
At c3ca25fc offline touch also crossed and returned by tapping the boards at 320 × 690 and 844 × 390. The subsequent two served checks passed with an added portrait-to-landscape recross on the same profile and no extra requests for the four main trail images.

### From the Inspection stump to the Bank

- dceab42b links existing solo pattern marks and Pip’s receipt to a wearable Rootglass sash. Only the wear choice needs a new key. A better weave upgrades it. The Bank run snapshots eligibility at entry. The first missed dodge spends a strike and leaves hearts intact. Crossed warp threads and a weaving cue mark the catch. The player still has to earn all three returns.
- The first 320px screenshot exposed single-letter wrapping despite no horizontal overflow. The corrected run checks minimum text width. Six focused Chromium checks passed at 320, 667, 1160, 1120 and 390 pixels, including reloading the rug, changing the sash and comparing the Tide pin. One earlier 1120px pin run timed out waiting for readiness during a rebuild. It passed in both later runs.
- c1afd3bd keeps the brook playing across the handoff. One 72,000-sample procedural buffer plays through the weather channel, independent of optional rain. A browser probe counted one source across a return trip and one end after leaving. Nine focused browser checks passed including a delayed bridge, the doorway, sheltered rain and Moonpool. All 42 focused Node checks passed. Browser viewport evidence only. The crossing still connects two scenes. No new shared economy, physical phone measurements or merge recommendation.
- The 27508c2c packaged garden return finished after four real hours. The c1afd3bd server run caught an unsupported native Node constructor in the equipment card. 5053b9f0 fixed it. All 48 focused checks then passed. Full regression remains open.
- 755de315 exposes both Rootglass uses after a successful dig. The on-foot journey to Nell passed at 390px including the locked sash hint. The lamp route passed at 320, 568 and 1280 before final copy polish and again at 320 with the new reward wording. A 22.23-second offline c1afd3bd recording shows a catch, three returns and the Tide pin with game sound. The local capture omits the bottom controls.

### Bridge and workshop return checks

- The frozen c1afd3bd server suite finished 1,327 / 1,328. 5053b9f0 fixed the one native bag import failure. The first frozen 53ba873b browser group finished 221 / 222. cdf9edd2 passed the woodland certificate follow-up, with the bottom of both signatures required to fit the dialog at double text size.
- 14 crossing checks passed with heading prediction. 23 focused Node checks and eight browser checks passed after the ford artwork. Seven browser checks passed with moving water. All five focused return, wading and bridge checks passed again after lamp occlusion. See [crossing data](ROUTES.md) for timings and limitations. No shared state, navigation geometry or save format changes.
- The e0a5a570 frozen suite flagged the missing scenery test assignment and unimplemented shoreline drawing operations in the Node canvas substitute. Added the new spec to browser group one and validated finite line and rectangle geometry. All 35 focused checks passed afterward. Wait for the isolated full rerun before consolidation.
- Frozen e0a5a570 finished 1,330 / 1,334. All four misses are covered by the fd80e0c1 test fixes above. The northward-turn check passed without triggering entry. Six focused return and sash checks plus a browser journey passed for the subsequent solo Inkwood hint. The local 8.58-second Inkwood-ford clip includes the new water, board sounds and music.

## December 15 · Double entry and a home reward · 7571ac96

At Moon mica in solo play, earn the Tide pin in Bank run. Choose Double entry. Bait the clerk near the middle, dodge toward the open bank and step back onto gold. It remembers your last escape when the other side is reachable. Return three stamps including a double. Star enamel gives the worn pin another quarter second on the final return. Store it and visit Nell. Try Floor of appeals under Workshop rugs, fit it and reload. Check that the original rug can still be restored.

Local results include 40 focused Node checks and seven served Chromium checks. Touch emulation covered the rematch at 360 and 960 and the rug picker at 320, 360, 390, 667 and 1280. The 360 rug case starts with an earned star on a stored pin. The combat test earns the star separately. The portable build passed the Chrome file checks at 320 and 1440 after preserving strict script scope. An earlier packaged build had failed startup when a minified block function overwrote a schema descriptor. Keep the launch check after packaging even when preview passes.

A local 16.04-second clip at 90259d2c captures the playable offline rematch and game audio before the rug addition. The workshop still at 7571ac96 shows the selected rug after reload. No physical device, multiplayer or full branch acceptance is implied.

4d7b6af3 adds white inward arrows while aiming near an edge with no double yet. The 13 bank rules checks passed, including directional cue coverage. Both touch rematches and both portable widths passed again. The local checkpoint archive passed a ZIP integrity check. Its SHA-256 is 1cabcd8ade0cae2c40f3a0229a948a98adef0e7b002e1ef6ba23fdd8c837d234.

## December 15 · A fish in the workshop

At 757958c2 collecting a planter replaces Collect with Open bag in the same slot. The brass mark used to push the replacement under the player’s finger. The banner now follows the action. Both failures from the frozen browser run were reproduced locally and the same assertions passed on desktop and phone after the change. Four companion checks covered the visual bench and mastery at three widths. Separately, 7571ac96 finished 1,339 local isolated database checks plus restart exercises.

3904cdb6 adds an optional solo trail at the south rim of Moonpool after the first mica flake. Walk to each glint and stand still for about 0.8 seconds. The sound changes with each spot. There is no time limit between them. The fish licenses its likeness for the Sunscale lamp. Open Journal, walk back to the bench, try the cut and fit it. 08ec4212 projects the fish and colors the floor with the fitted shade. Reduced motion freezes the decorative movement. Storage records the discovery separately from the fitted finish. The lamp uses the same mica flake. No extra materials are charged.

At 78ec320c the cave has reflected crystal light, a deeper basin and separate swimming space around the clerk. The local 9.73 second clip shows the three glints in the actual offline game at 540 × 840 with game sound. The dusk study uses a prepared solo character with mica. The home and fitting stills continue the same playthrough. Served Chromium checks passed at 320 × 568, 360 × 760 with reduced motion, 667 × 375 and 960 × 760, including a reload after fitting and a bag comparison. Six companion checks covered the pin and both physical rematches.

Playtest follow-up. The small landscape view shows the first glint while the fish itself initially sits above the viewport. Watch an uncoached player find it. Check whether people stopping on the third glint understand how to get to the bench. Shared-world discoveries still need server authorization and duplicate claim protection.

5bc90b6d passed 40 focused Node checks and three scene retention checks, including rapid return, both paintings released on the way home and a fitted lamp after reload. Both portable Chrome widths passed. The checkpoint ZIP passed its integrity test.

Compare [earlier samples](moonpool-78ec320c.json) with [retention samples](moonpool-5bc90b6d.json). Twelve offline 360 × 740 emulated trips at 5bc90b6d gave 87.15 ms median entry and 53.8 ms median return. Browser frame intervals had a 16.8 ms p95, four gaps over 50 ms and a 216.7 ms worst interval. Documents, nodes and listeners stayed level. Heap after forced collection rose from 20.18 to 21.06 MB over cycles 2 to 12. Parallel local checks varied, so these runs establish a baseline only. See the continuous world direction for reproduction.

## December 15 · The conductor is a moorhen

Enter the former solid picnic pavilion at Founders’ pond. Floor stepping, errors and the cutaway use actual feet. Three dot patterns and a gold outline allow muted play. Leaving starts the tune again. In solo play the five notes invite a moorhen to a displayed Pond Watch print. The encore is available by inspecting that print. An older or unreadable record is left alone.

The first touch pass found three problems. The room opened instructions when players tapped a board, the far board fell outside the Inspect radius and the nearby Water lookout intercepted exits. The fixes route board taps to the feet, use the actual interior for Inspect and protect the short step over the sill. Confirm a deliberate tap outside still leads to Water lookout. Watch first-time players find the board prompt and time the walk home. Shared movement and two simultaneous viewpoints still need a dedicated check.

Local evidence on 26a05741 includes 38 focused Node checks and seven served Chromium checks. All three pavilion trips passed at 360 × 740, 667 × 375 and 960 × 720. They used prepared Pond Watch observations and the selected print, walked the new tune, returned home, checked reload and requested an encore. The phone check was repeated with explicit arrival before the screenshot. Both portable Chrome widths passed. The 10.44 second offline recording at bd13bb73 shows the actual entry, tune and exit with game audio. The comparison frames use 53ba873b and 26a05741 at the same position and dusk setting.

The full frozen 53ba873b browser run finished with 221/222, 138/138 and 176/180 passing. Subsequent focused retests covered all five failures. The earlier 5bc90b6d database run passed 1,343 checks with restart evidence. The subsequent bd13bb73 database run passed 1,344 tests and failed both dated artwork checks because the current world stop list changed. After review the current hash was updated with the archived inputs untouched. Both passed locally in the 38 checks. Keep the new server run and full future candidate gates separate. No merge recommendation.

### Shared pavilion · b7d470b6

Two isolated signed residents entered separately in Chrome at 360 × 740 with reduced motion and 960 × 740. A first attempt checked the renderer before it was available after reload. Waiting for the roof corrected the test. The outside view also put a hidden resident’s name over the visitor. The client now hides that label behind the roof. Inside, standing on a board rings the corresponding bell and shows a blue note for the other visitor. This uses existing presence updates. It is a casual duet with network latency and independent progress. It carries no shared entitlement.

Local build, 14 Node checks (walk-in and browser partition) and the shared pavilion test in woodland-shared.spec.ts passed. The latter uses real local PostgreSQL, browser audio source starts filtered to the bell duration, movement on canvas, both roof states, independent progress, indoor reload and both exits. No solo key appeared. The unit check covered muted and distant residents, position resends, overlapping visitors and timing. Still check actual device sound, both visitors leaving under packet loss and the full candidate suite.

### Ada meets a Sprout Scout · 5d6bc273

The first half-hour record showed a generic Places message after the garden reload. The newer crop-specific field note already addresses that message. Ada now illustrates the next choice. Her garden figure and seed-packet portrait share one original canvas drawing. A greeting reads the existing rank, crops, supplies and stake quest without a new save field. Travel does not authorize a harvest or a tasting.

The first phone screenshot showed route buttons while neither destination applied. Explicit hidden styling fixed the conflict. A second canvas in the panel broke a single-canvas check. The panel now displays a cached image of the painting. The original world tap test passes unchanged.

Local build passed. The 39 checks in return-notes, garden, garden-view, garden-art, walk-in, garden-lights and garden-cues passed. Nine Chromium checks passed across allotment-runtime, the three Ada cases in garden-recovery and the three pavilion visits in town-expansion. The Ada cases started with new, ripe and picked gardens at 320 or 360 CSS pixels. They checked the image, route visibility, actual walking destination, unchanged beds, practice, produce, seeds and errand. Earlier commands prepared the latter two states. The tests did not wait for a natural harvest. Separate offline checks passed at 1440 and 320.

Keep first-time player comprehension, actual phone audio, controller navigation and physical phone endurance open. The currently available clips and comparisons are local review materials. No public portfolio update or deployment.

The disposable PostgreSQL suite on clean 5d6bc273 passed 1,349 checks, with no skips. Actual restart preserved the decorated house, job, housing accounts, quotes, receipts, active outing, journal and signed session. Sixteen additional local Chromium checks passed in garden-clarity, scenery-retention and walk-in. They include unloading and rebuilding distant art, turning toward the far bank, keeping the river active only nearby, reversing under the Market Shelter and muffling rain. The shared delayed garden reply test correctly refused the solo runner. After the database suite released its port it passed separately against a fresh disposable database with the signed local server. Combined focused browser coverage is 26 cases. This does not substitute for complete candidate checks.

See the [December 15 playtest](DEC15.md) for Ada’s flower routes, the extracted archive, upgrade checks and measured crossings.
