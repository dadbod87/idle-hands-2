# The first exit after returning to a workshop

Separate performance experiment on perf/dec21-first-walk. Do not attribute these numbers to the shared town or a physical device.

## What the resident does

Use Places to walk into the workshop. Reload the offline game there, find the door through Places, walk outside, then repeat the trip. A uses the extracted 1ffb6bca game. B uses dd930974. It schedules up to thirteen immutable paintings between animation frames while the player is indoors. No extra requests or new display objects are made by the scheduler. The square still owns the normal draw path. Shutdown cancels any outstanding work. If the tab is hidden or idle time is unavailable, leave the missing surfaces for normal scene construction.

## What happened

Node 24.22.2, Chromium 141.0.7390.37, one fresh offline browser context per trip, alternating A and B. Ten trips per build at each emulated width, 80 total, while other test jobs ran. No clocks, storage or requests were replaced. Both builds reached the right rooms without crossing retries or visibility loss. These measurements include input and render overhead. The in-game crossing spans capture of the old room through the first rendered arrival. The approach metric is the largest frame gap during workshop interaction after the page becomes ready.

| Viewport | A median exit, ms | B median exit, ms | A worst exit, ms | B worst exit, ms |
| --- | ---: | ---: | ---: | ---: |
| 320 × 640 | 225.4 | 189.3 | 292.0 | 305.1 |
| 390 × 844 | 216.1 | 221.0 | 343.8 | 465.1 |
| 667 × 375 | 230.8 | 190.3 | 284.5 | 251.5 |
| 1280 × 800 | 226.3 | 218.8 | 322.6 | 264.7 |

Across the 40 samples per build the median first exit went from 225.6 to 196.3 ms, with scene creation falling from 107.0 to 76.6 ms. The median worst approach frame was 120.8 and 121.9 ms respectively. Warm exits were 33.4 and 34.3 ms. At 390 the median worst approach frame increased from 114.6 to 138.2 ms. Keep this separate pending a quieter comparison and a real phone check. Early painting also uses memory before the walk starts.

## Reproduce

Run `node tools/portable-solo.mjs` in each clean checkout. From B run `node --experimental-strip-types tools/measure-doorway.mjs 10 <A-Play.html> <B-Play.html>`. Compare file digests in kits.json. The script writes an independent table of samples and arrival images under .local. Five scheduler tests passed. All eight scenery-retention browser cases passed on an isolated production preview with the CI browser profile, including the simulated failed first ground request. The main review candidate has its own separate checks.
