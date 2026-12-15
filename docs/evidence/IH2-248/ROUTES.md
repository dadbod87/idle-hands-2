# Route search • December 15

Run `node --experimental-strip-types tools/bench-world-routes.mjs 21` with Node 24.22.2. Apple M5, macOS arm64, other browser tests active. Production routeTo from de20ec41. Three warmups per case. Each number is milliseconds, median / nearest-rank p95 for 21 timed searches. Endpoint and collision checks run outside the timer. Open is a clear diagonal, local is a fixed short obstruction, detour has a long wall, sealed is unreachable and switchbacks has three alternating walls.

| Square side | Open | Local | Detour | Sealed | Switchbacks |
|---|---|---|---|---|---|
| 64 | 0.025 / 0.038 | 0.21 / 0.503 | 0.67 / 0.923 | 0.44 / 0.693 | 1.393 / 1.997 |
| 128 | 0.035 / 0.051 | 0.153 / 0.265 | 4.388 / 7.163 | 1.901 / 3.082 | 7.942 / 22.128 |
| 256 | 0.015 / 0.034 | 0.15 / 0.225 | 16.801 / 22.898 | 10.389 / 12.38 | 32.361 / 57.275 |
| 512 | 0.029 / 0.032 | 0.149 / 0.173 | 146.118 / 313.595 | 93.313 / 123.323 | 262.86 / 758.649 |

Athena reported medians of 2.7, 7.7, 37.8 and 176.6 ms on synthetic obstacles at these sizes. Original layouts and machine parameters were unavailable. This independent sweep reproduces the scaling risk. A short local search stays cheap even on a large map. A 512-wide switchback search costs about sixteen 60 Hz frames at the median. Keep long searches off the input path. Repeat on an idle host, in browsers and on phones with real collision density before selecting an architecture. These are route costs, not render or battery measurements.
