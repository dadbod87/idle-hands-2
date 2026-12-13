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
