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
