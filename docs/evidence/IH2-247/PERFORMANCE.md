# December 12 · Local performance

The packaged playtest is a73fe0f4. Compare it with ffd41f50. The gameplay files are identical to a1ce4d34. Only the build record in the ZIP changed with the last test correction. A second clean-source packaging run yielded the same 1,198,990 bytes and SHA-256.

## First view

The [six viewport samples](samples.json) use a fictional resident at Orchard Walk. Each starts with a fresh profile. A local Playwright route serves the accepted static files or the extracted package, checks the new files against their manifest, counts body bytes through the initial idle window, and refuses external requests. The desktop scene used 3,081,569 bytes before and 3,458,003 bytes after. The packaged launcher serves uncompressed bodies. Compressing each text asset with default Node gzip gives estimated sizes of 779,084 and 793,461 bytes, an increase of 14,377 bytes. Both are within the 5 MB target on this route. These numbers exclude framing, later rooms and optional music. They do not measure hosting or mobile network speed.

| Layout | World height share | Prior p95 | Current p95 |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 77% | 33.4 ms | 33.4 ms |
| 390 × 844 | 78% | 16.8 ms | 16.8 ms |
| 360 × 640 | 71% | 16.8 ms | 33.4 ms |
| 320 × 640 | 62% | 16.8 ms | 33.4 ms |
| 844 × 390 | 68% | 33.4 ms | 16.8 ms |
| 844 × 390 at 200% text | 56% | 16.8 ms | 16.8 ms |

This first sweep used Chromium 141 under software rendering. Each row is one short walk per build. The canvas height stayed above half the viewport, with no horizontal page overflow. The two narrower layouts warrant more attention. A single short run cannot isolate an art cost or predict real phone performance.

## Desktop follow-up

Use the same arguments as the [motion rehearsal](REHEARSAL.md#motion-and-combat) with mode `repeat`. Run once with the bundled Chromium and again with `IH2_SYSTEM_CHROME=1` for installed Chrome. These modes consolidate the separate probe used to capture the attached reports.

Repeated the four-direction walk three times per page, six pages per build per browser, alternating which build ran first. No recording, explicit throttle or parallel load test. The normal probe sampled changes to the Phaser POST_RENDER counter using requestAnimationFrame. The lighter comparison sampled only browser callback times between two counter reads. Both discard the first wake interval. The lighter reading alone cannot prove delivered game frames. Hardware reported Apple M5, macOS 26.5.2. The local target is p95 at or below 20 ms.

| Browser and renderer | Prior normal p95 | Current normal p95 | Current lighter p95 | Result |
| --- | ---: | ---: | ---: | --- |
| [Chrome 158, Apple Metal](system-repeats.json) | 16.7–16.8 ms | 16.7–16.8 ms | 16.7–16.8 ms | Within target |
| [Chromium 141, SwiftShader](bundled-repeats.json) | 33.4 ms | 33.4 ms | 33.4 ms | Above target |

Chrome recorded 505–506 renders per current walk and no intervals above 50.5 ms. SwiftShader recorded 419–426 renders. Both the browser version and renderer changed, so this comparison cannot attribute the difference to either one alone. Preserve the software result. Keep input, impact and actor clarity ahead of extra scenery. Check a real handset before any invited beta, including a sustained walk with the closer camera on.

## Twenty residents

The [load rehearsal](local-players.json) used the existing tools/load-town.ts ordinary-player sequence against an isolated loopback ih2_load database, a new native PostgreSQL 16.16 process and Node 24.22.2. The generator and server shared one process. No real accounts or saved practice database were used.

* 20 fresh residents each saw 19 neighbors outside. Ten private residents were hidden as expected. Reconnect cleared private peer lists.
* 140 distinct commands plus 20 replays produced 140 receipts. Inventory, placed work and pending orders passed conservation checks.
* Command p95 was 36.45 ms against the local 500 ms target. Small-response loopback p95 was 1.01 ms. These are separate observations.
* During the active phase the harness counted 1,700 SQL calls. A ten-second idle window produced zero queries and zero presence events. All streams and requests closed.

The exercise lasted 26.6 seconds. It supports local correctness and a short concurrency check. It does not establish long-session capacity, hosted cost or internet latency.
