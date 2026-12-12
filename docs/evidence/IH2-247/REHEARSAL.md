# Solo rehearsal · December 11, 2026

Use local game commit `a1ce4d343035643c0e4056733461a97a2a9c348d` on `feat/gear-readability-245`. The accepted fallback is main at `ffd41f50`. This build uses local browser saves. It does not connect coworkers or carry progress between machines.

## Where to look

* [First steps](square.png) · The courier stays at resident scale when turning to greet you. Timber has green straps, supplies a sealed envelope and scrap a toothed brass wheel. Each retains its existing tap area. The narrow view cuts off the leftmost depot from this position. Places is useful here.
* [Orchard Walk](market.png) · Compare the traveler, leafy edges, stall and pond with the [earlier artwork](../IH2-244/sharp-desktop-front.png). This closer view was captured on the scenery checkpoint c342a2f0. The next two commits change the comparison panel only. Tree layers use the same anchors at double raster resolution. Grass and water still have large flat patches. First test whether players read the route and notice foot contacts before adding decoration.
* [Field bow compared with the rod](tradeoffs.png) · At 320 pixels the inspector keeps the equipped portrait and a way back. The new labels describe faster or slower recovery, counter damage and reach in words. A longer maximum range with a new minimum distance is a range shift. No equipment gets an overall upgrade score. Hover previews and touch details use the same values, including learned bonuses. Equipping clears the comparison.
* [Pumpworks](../IH2-246/EXCHANGE.md) · Check the shell, opening and counter with sound muted. Practice with a progressed character. No new player skip was added.

## Reproducing the checkpoint

Use the repository's pinned Node and local PostgreSQL setup in [BUILD_SYSTEM](../../idle-hands-2/BUILD_SYSTEM.md). Rebuild only from a clean checkout. Run the browser and server suites separately and keep the package checks on port 4289 separate from another solo launcher.

1. Run `npm run check:plan`, `python3 tools/verify-game-skills.py`, `npm run check:design` and `python3 tools/package-solo.py`. The package script performs the production build.
2. Extract the ZIP into a new directory. Set IH2_SOLO_EXTRACTED to the absolute path of its Idle-Hands-2 folder. Run `node "$IH2_SOLO_EXTRACTED/start.mjs" --check`, then `node node_modules/@playwright/test/cli.js test -c tools/solo-package.config.ts`.
3. Run `bash tools/check-server-disposable.sh` on synthetic data. Use `bash tools/check-browser-disposable.sh all` and `node tools/summarize-browser-evidence.mjs <run-directory>` for full browser coverage. Check the recorded clean commit and all three shard reports.

## Measured locally

* Production build, plan, 40 pinned files and design checks passed. ZIP SHA-256 `faf676c1d7e58e49b2ec62416231e33e48fe8622020be4af338fa38b80af4515`. Verified 430 served files and rejected non-game routes. The old pilot README is byte-exact again. The distributed copy carries current credits and three dependency notices.
* 796 game and database checks passed without skips. PostgreSQL 16.16 restarted as a real local process. The test verified housing, jobs, receipts, outing, journal, session and service reconnection.
* All ten extracted-package journeys passed in Chrome. An additional local package run covered all 16 cases in depot-art, town-variety and town-rhythm. Nine daytime oak samples showed 93.8–95.3% leaf coverage against the unchanged 85% threshold. The desktop door fixture measured 619,618 decoded bytes across 19 unique observed SVGs in the tracked art directories. This is not total download size.
* Full browser coverage is tracked separately. No hosted checks or merge for these changes. Browser touch emulation leaves real phones, Windows launch behavior, assistive technology and uncoached play unverified.

## Next observation

Watch one newcomer without pointing them to a button. Record the first hesitation, time to a placed planter, whether they leave work running, and whether the returning Journal makes sense. Have a second player explain the bow tradeoff in their own words and spot a counter opening with sound muted. Fix the first repeated hesitation before expanding the map.
