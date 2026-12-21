# Solo rehearsal · December 12, 2026

Use local game commit `a73fe0f41c55bf1d421535164b1e862131ca503d` on `feat/gear-readability-245`. The accepted fallback is main at `ffd41f50`. This build uses local browser saves. It does not connect coworkers or carry progress between machines.

## Where to look

* [First steps](square.png) · The courier stays at resident scale when turning to greet you. Timber has green straps, supplies a sealed envelope and scrap a toothed brass wheel. Each retains its existing tap area. The narrow view cuts off the leftmost depot from this position. Places is useful here.
* [Orchard Walk](market.png) · Compare the traveler, leafy edges, stall and pond with the [earlier artwork](../IH2-244/sharp-desktop-front.png). This closer view was captured on the scenery checkpoint c342a2f0. The later commits change the comparison panel and a browser fixture. Tree layers use the same anchors at double raster resolution. Grass and water still have large flat patches. First test whether players read the route and notice foot contacts before adding decoration.
* [Field bow compared with the rod](tradeoffs.png) · At 320 pixels the inspector keeps the equipped portrait and a way back. The new labels describe faster or slower recovery, counter damage and reach in words. A longer maximum range with a new minimum distance is a range shift. No equipment gets an overall upgrade score. Hover previews and touch details use the same values, including learned bonuses. Equipping clears the comparison.
* [Pumpworks](../IH2-246/EXCHANGE.md) · Check the shell, opening and counter with sound muted. Practice with a progressed character. No new player skip was added.

## Reproducing the checkpoint

Use the repository's pinned Node and local PostgreSQL setup in [BUILD_SYSTEM](../../idle-hands-2/BUILD_SYSTEM.md). Rebuild only from a clean checkout. Run the browser and server suites separately and keep the package checks on port 4289 separate from another solo launcher.

1. Run `npm run check:plan`, `python3 tools/verify-game-skills.py`, `npm run check:design` and `python3 tools/package-solo.py`. The package script performs the production build.
2. Extract the ZIP into a new directory. Set IH2_SOLO_EXTRACTED to the absolute path of its Idle-Hands-2 folder. Run `node "$IH2_SOLO_EXTRACTED/start.mjs" --check`, then `node node_modules/@playwright/test/cli.js test -c tools/solo-package.config.ts`.
3. Run `bash tools/check-server-disposable.sh` on synthetic data. Use `bash tools/check-browser-disposable.sh all` and `node tools/summarize-browser-evidence.mjs <run-directory>` for full browser coverage. Check the recorded clean commit and all three shard reports.

## Measured locally

* Production build, plan, 40 pinned files and design checks passed. ZIP SHA-256 `48443fbd82b259673c083ce2adb9a93de76a73ee19747274f4c67f1c894ada01`. Verified 430 served files and rejected non-game routes. The old pilot README is byte-exact again. The distributed copy carries current credits and three dependency notices.
* 796 game and database checks passed without skips. PostgreSQL 16.16 restarted as a real local process. The test verified housing, jobs, receipts, outing, journal, session and service reconnection.
* All ten extracted-package journeys passed in Chrome. An additional local package run covered all 16 cases in depot-art, town-variety and town-rhythm. Nine daytime oak samples showed 93.8–95.3% leaf coverage against the unchanged 85% threshold. The desktop door fixture measured 619,618 decoded bytes across 19 unique observed SVGs in the tracked art directories. This is not total download size.
* The [full browser report](browser-summary.json) covers 387 distinct cases on the clean commit. The groups passed 141, 118 and 128 cases with zero failures, skips or flakes. The standalone package journeys are overlapping checks. Do not add them to 387.
* An earlier 386/387 run on 560699b3 caught a stale artwork interceptor. The corrected test now catches both historical and current paths, expects only current traveler sheets and checks delayed completions, three failed attempts, movement fallback and recovery on reload. It passed alone and in the full run.
* [Performance and shared-town evidence](PERFORMANCE.md) includes six layouts, hardware and software desktop comparisons and 20 synthetic residents. No hosted checks or merge for these changes. Browser touch emulation leaves real phones, Windows launch behavior, assistive technology and uncoached play unverified.

## Returning with work in progress

On a fresh synthetic 320 × 640 touch profile, use the previous main at ffd41f50. Choose the maker story, meet Marlow, gather from all three depots, finish the five-second planter, cancel a placement preview, then confirm the northwest spot. Reload and start another planter. Leave its eight-hour job running. Keep the same profile and browser origin. In this isolated test, Playwright routed static file requests to each build on disk and blocked all outside requests.

Switch to the extracted candidate, back to main and finally to the candidate. Open the bench on every visit. All three visits retained the badge, workshop revision 7, job object including original deadline, inventory, ownership and placement. The collect action stayed unavailable while the job was pending. [Bench on return](resume.png) · [Observed scripts and durations](returning.json). This verifies continuity during a running job. It does not claim an eight-hour elapsed test or online account migration.

## Motion and combat

[Market comparison](market-comparison.png) · [Phone combat comparison](phone-comparison.png)

Run `node tools/rehearse-motion.mjs <accepted-dist> <extracted-Idle-Hands-2> video` from the checkout containing these review tools. Run `python3 tools/motion-review.py .local/motion/a73fe0f41c/video` for the offline player. Use `timing` in a separate run without video. Both commands use fresh profiles and constrain requests to static files. The recordings compare the original camera scale at fixed locations, normal motion, daytime and clear weather. Movement uses keyboard input in desktop and emulated phone layouts. Recordings start when the page opens and can differ slightly in loading time.

At 1440 × 900 and 390 × 844, the shell left the resident and hopper at 8 and 9 health. Guarding the rush left them at 7 and 9. The counter took the hopper to 5, then a follow-up to 4 in both versions. The closed shell is dark enough to distinguish from the exposed pose with sound off. In the phone capture the player briefly overlaps the hopper during the rush. Test whether someone can identify the opening without reading the message before adjusting its length.

## Next observation

Watch one newcomer without pointing them to a button. Record the first hesitation, time to a placed planter, whether they leave work running, and whether the returning Journal makes sense. Have a second player explain the bow tradeoff in their own words and spot a counter opening with sound muted. Fix the first repeated hesitation before expanding the map.
