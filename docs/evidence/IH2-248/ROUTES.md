# Route search • December 15

Run `node --experimental-strip-types tools/bench-world-routes.mjs 21` with Node 24.22.2. Apple M5, macOS arm64, other browser tests active. Production routeTo from de20ec41. Three warmups per case. Each number is milliseconds, median / nearest-rank p95 for 21 timed searches. Endpoint and collision checks run outside the timer. Open is a clear diagonal, local is a fixed short obstruction, detour has a long wall, sealed is unreachable and switchbacks has three alternating walls.

| Square side | Open | Local | Detour | Sealed | Switchbacks |
|---|---|---|---|---|---|
| 64 | 0.025 / 0.038 | 0.21 / 0.503 | 0.67 / 0.923 | 0.44 / 0.693 | 1.393 / 1.997 |
| 128 | 0.035 / 0.051 | 0.153 / 0.265 | 4.388 / 7.163 | 1.901 / 3.082 | 7.942 / 22.128 |
| 256 | 0.015 / 0.034 | 0.15 / 0.225 | 16.801 / 22.898 | 10.389 / 12.38 | 32.361 / 57.275 |
| 512 | 0.029 / 0.032 | 0.149 / 0.173 | 146.118 / 313.595 | 93.313 / 123.323 | 262.86 / 758.649 |

Athena reported medians of 2.7, 7.7, 37.8 and 176.6 ms on synthetic obstacles at these sizes. Original layouts and machine parameters were unavailable. This independent sweep reproduces the scaling risk. A short local search stays cheap even on a large map. A 512-wide switchback search costs about sixteen 60 Hz frames at the median. Keep long searches off the input path. Repeat on an idle host, in browsers and on phones with real collision density before selecting an architecture. These are route costs, not render or battery measurements.

## Isolated road trial

Run `node tools/wilderness/check.mjs --walk` for the normal pace and omit the flag for the simulated mount. The December 15 offline Chromium run on this Mac used a 390 × 740 viewport, procedurally painted terrain and held direction input. It reversed at the first orchard boundary, then traveled from tile zero (rounded down) to tile 900. Elapsed time was 179.825 seconds. Across 10,790 animation callbacks the median and p95 intervals were 16.7 ms, worst 16.8 ms, with zero reported terrain waits after initial draw. Six regions appeared, four terrain surfaces peaked live and 28 were released. This counts canvas surfaces and requestAnimationFrame timestamps. It does not measure hardware memory reclamation, GPU presentation, battery drain, network latency, the Phaser game or a physical phone. No player save was read or changed.

After the walk, the isolated scheduler gained a visibility-first queue and bounded retry delay. Three deterministic tests cover a blocked boundary with immediate retreat, recovery and disposal, reversed travel, and reuse of warm terrain. Run `node --test tests/wilderness-window.test.mjs`. These tests inject synchronous build failures. Remote fetch cancellation, hardware controllers and low-memory device testing remain open.

## Interrupted orchard approach · December 15

The isolated route now accepts asynchronous terrain suppliers. It limits active requests to three and installs one ready surface per frame in current view order. A reversal aborts obsolete work. A late result is released even after re-entering the same cell. The watchdog times out a stalled request after three seconds of active updates, then backs off for one second. A provider must heed the abort signal to bound its own background work. Existing cells remain warm for 2.4 seconds.

Run `node --test tests/wilderness-window.test.mjs` (6 passed) and `node tools/wilderness/check.mjs --slow`. The latter injects 650 ms of latency per eastern terrain surface and drops the first orchard attempt. In offline desktop Chromium at 390 × 740 with simulated riding speed, the road remained visible at tile 22. The script saw the retreat prompt, moved back over two tiles, crossed the recovered boundary and returned to Ledgerwick. The subsequent 900-tile ride took 59.965 seconds (3,598 callback samples, p50 and p95 16.7 ms, worst 16.8 ms). Across the whole test including the interrupted approach, 23 frames waited for terrain, one load failed, two requests were canceled, five installed surfaces peaked live, 27 were released and no requests remained pending. The timed ride excludes the initial recovery. These are injected delays on local canvases. Real transfer, GPU cost, device memory pressure, multiplayer and production terrain remain untested.

### Terrain edges and a smaller cache · e7049a38 and 3fdb08f6

The isolated road samples world coordinates for tree roots and blends turf over twelve tiles at region changes. Both sides draw overlapping canopies in the same order. `node --test tests/wilderness-window.test.mjs` passed eight checks, including all interior edges and a budget reduction across a delayed move. The old view may temporarily exceed a soft budget until the new view is complete. The original camera stays usable during retreat.

Local desktop Chromium, offline at 390 × 740. The first delayed trial without a cap crossed all six regions in 59.967 seconds after the blocked approach and reversal. Peak five installed surfaces, 27 released. On 3fdb08f6, `node tools/wilderness/check.mjs --tight` crossed in 59.961 seconds with zero waits, four surfaces including pending work, 29 releases and p95 16.7 ms. This is a synthetic 3× travel speed. The harness times the 900-tile trip after returning to the start. Wait counts include the initial crossing. A surface count excludes GPU copies, decoder overhead and other assets. No physical phone, battery or production capacity result.

On the same revision, `node tools/wilderness/check.mjs --tight --slow` injected 650 ms loads and one failed orchard request. The player turned west at tile 22 and recrossed. The run recorded 18 wait frames, two cancellations, six discoveries, 28 releases, a peak of four reserved surfaces and no requests left. The timed ride took 59.961 seconds with 3,598 sampled frames, p95 16.7 ms and worst 16.8 ms. These are browser animation callback intervals, not physical display measurements.

### Ledgerwick to Inkwood over the footbridge · December 15

In the playable game, 15716a9b prepares the ground and landmarks on approach, keeps the last view until the destination paints and continues the final stride without writing a second position. Moving immediately cancels the follow-through. Reduced motion skips it. A plank step replaces the indoor latch. 0cc16749 pairs the bank lamps, adds depth to all four bridge stages and gives Pip credit on the solo return. dd9383d9 includes the correct nursery and route textures for each mode and prepares one missing crown per frame. An approach submits at most one speculative trail image per frame with at most three previews in flight. Scene shutdown detaches remaining previews. Existing room validation, saved coordinates and reward rules remain in force. The crossing still restarts a scene. The separate terrain streaming study has not replaced this route.

On the first two earlier checks entry took 149 and 189 ms. A subsequent six-run stress sample during heavy concurrent work included a 694 ms entry. This prompted a controlled comparison. Build 0cc16749 and dd9383d9 separately with Vite. Alternate the two previews in ABBA order four times with a fresh local Chromium context per run at 390 × 760, touch enabled, day and clear weather. Start with the solo pass at (25.5, 12.6) in the square. Sample animation frames for 850 ms after ready, then tap Interact. This observation interval applies only to the test. Record the existing crossing timer through the first rendered destination frame. All values below are medians across eight entries per version in milliseconds.

| Measurement | 0cc16749 | dd9383d9 |
| --- | ---: | ---: |
| Entry | 165.2 | 92.8 |
| Loader | 69.1 | 0.0 |
| Scene creation | 81.5 | 80.2 |
| Worst crossing frame | 79.7 | 88.6 |
| Approach frame p95 | 16.8 | 16.8 |

Entry shortened but the largest frame still misses budget and got worse in this sample. Profile canopy baking and scene creation separately next. The loader value rounds to zero after preparation. Cold starts, rushed entries, memory pressure and physical phones need separate samples.

At f9408aa9 the standalone file included 444 embedded scene sources. Local Chromium offline, fresh profiles, dusk, same approach, 360 and 1180 CSS pixels wide. Out and back took 99.8 / 50.7 and 100.1 / 57.7 ms respectively. Both landed at (9, 22) then (25.5, 12.6) with no HTTP requests or page exceptions. In a separate served trial the first ground request failed, a reversal left the quest untouched, then entry retried the artwork once and succeeded. See tests/unclaimed-parcel.spec.ts. This is desktop emulation.

### Preparing the hillside before entry · December 15

Three instrumented entries attributed about 47–64 ms to the ridge and 37–48 ms to the verge including texture refresh under concurrent work. In 1e21cac5 a short-lived worker paints both using the same layout, seed, tree shapes, path edges and dimensions as the direct renderer. It runs near the open bridge when supported. The scene installs one completed image per animation frame and closes the transferred bitmaps. Shutdown or a four-second preview deadline retires outstanding work. There is no wait for a preview. On direct entry or a missed deadline the ordinary scene creates only the missing textures. The bridge pass, position and rewards never enter the worker.

Repeated the 390 × 760 ABBA method above with 53ba873b and the 1e21cac5 implementation. The updated build includes the separate bridge artwork path in a7c71307. Eight independent contexts per version in each set. Medians in milliseconds.

| Sample | Entry | Scene creation | Worst crossing frame | Approach p95 |
| --- | ---: | ---: | ---: | ---: |
| Regular baseline | 99.2 | 83.6 | 97.2 | 16.8 |
| Regular preview | 24.5 | 10.9 | 20.7 | 16.8 |
| Contended baseline | 447.5 | 150.7 | 159.6 | 175.0 |
| Contended preview | 266.8 | 22.0 | 123.6 | 225.0 |

The first comparison coincided with heavy host activity. Approach p95 worsened under contention. The regular comparison also misses the desktop budget during the crossing. Keep testing under contention and on real phones. Check texture upload, frame capture, battery, lightweight fallbacks and cancellation before extending this to another route. No blanket performance claim.

In 55b7f116 hold north through the centre of the unlocked solo bridge and continue walking into Inkwood. Hold south through the matching lamps to return. A lateral pass, a stop at the sign or a closed bridge cannot trigger this path. Tap and explicit entry still work. Key releases during the loading gap stop the walker at the safe landing. Shared travel still uses its existing confirmed path. This remains a scene crossing, separate from the continuous terrain study.

In c3ca25fc offline Chromium confirmed both prepared layers, crossed and returned at 360 and 1180 × 760. Entry took 40.0 and 39.9 ms, return 61.2 and 60.9 ms. The local 540 × 840 capture shows held steering in both directions from a saved solo pass. The recording and in-game audio both decoded to 8.7 seconds.

### Returning to the bank · e0a5a570

7940cc82 added distance and time limits for three destination-specific paintings. 53e9c0be prepares the bridge, workshop and lodging from the travel heading. 942ca509 added Inkwood planks, reflective shallows, stone banks and surface sounds. e0a5a570 animates the current and foot ripples and softens both sets of ferry lamps. These are playable changes to the existing scene crossing. The isolated terrain window remains separate.

| Chromium observation | Into Inkwood | Back to square | Worst frame out / back |
| --- | ---: | ---: | ---: |
| Offline 360 × 760, after 850 ms at bridge | 25.4 ms | 56.9 ms | unrecorded |
| Offline 1180 × 760, same wait | 29.6 ms | 60.7 ms | unrecorded |
| Served 1100 × 760, normal motion | 136.0 ms | 62.7 ms | 50.0 / 46.9 ms |
| Served 360 × 760, reduced motion | 109.4 ms | 51.2 ms | 83.3 / 36.9 ms |

Individual samples during concurrent tests, with different preparation times. These are neither device measurements nor an improvement claim. Profile the early crossing and the return to town separately. Both can still exceed a frame budget.

The 390px checks walk away, observe retention, wait for release, walk back and enter. Two Inkwood textures and one garden texture were removed and rebuilt. Their dimensions imply about 8.27 and 6.91 MiB respectively at four bytes per pixel. Those are raw pixel estimates. No heap or GPU savings measured. Test sustained travel and real memory pressure before increasing coverage. An early test stopped outside interaction range and timed out. It now walks to the actual entrance and verifies that the action is available.
