# Three bells at dusk

## A walk for a working bench

In a shared town with an open Inkwood bridge, start a long job. Look under the bench outing or search **Places** in the square for **coast**. Follow Inkwood to Mossbank. The striped waypost at the fork leads to Bellwether Quay. Anyone who can cross the bridge can go. The Valley survey is optional.

Find the red line at the west wall, Iona at the lamp shop and the green band on the east mooring. Record them in any order. Open the Journal to pick up where you left off. Three readings light the lamp and earn a print. Walk down to Signal beach to see the reply. With a second resident, wave and have them wave back within fifteen seconds. The Secretary of Seals comes for ten seconds. No shared credit or payout.

Use **Mossbank** on the playfield to go back. From the Quay, the Journal can also walk you to the work bench. In your own home, open the Bellwether entry and preview the print. Visitors see the framed picture only after you choose to display it. Taking it down keeps the print in your collection.

## What the checks establish

- The December 11 handoff predates the merges of #108, #109 and #110. The neighborhood group is recorded under [IH2-243](../IH2-243/REVIEW.md). The new work descends from 9724f9cc and retains the separate packaged solo study. No chart or ferry in this shared slice.
- With the moving camera, a second touch on the same glass 220 ms later interrupted the scout approach. The fix in 89714d8b absorbs one near-identical repeat for 350 ms. A separate direction still works. The 80f0131c companion check holds the spring repair lock during an immediate reload. Following is a reversible local preference and still requires the earned invitation.
- On a long walk through Mossbank the old tenth-tile samples missed a corner of the flume. A server correction could end the trip. The regression walks both ways, checks the offending segment in both directions and samples the resulting routes at 10,001 points per segment. The game checks continuous foot clearance.
- The first broad local pass caught two Journal failures. In short landscape the story pushed Find Scrap out of view. At 200% text it displaced the orchard parcel. Both original cases passed together after 2d56a769 and 6b4265fb. These two tests used the repository preview on an isolated origin. The orchard test seeds previous jobs with earlier timestamps.
- a213e326 passed 1,456 game and database tests. bc236311 passed 1,458 including the frame and privacy checks. Each used the native disposable launcher with a real PostgreSQL restart. Neither covers later revisions.

## Reproduction and fixtures

Run the normal build then `bash tools/check-company-local.sh --quay` with the native PostgreSQL prerequisites. Browser images go to ignored `.local/quay`. The launcher binds a disposable cluster on 56379 and the local host on 4298. The check uses fictional residents, an open bridge, a tutorial planter prepared with the reducer and a five-second time advance, and two returning walkers with Wren’s survey recorded. Test starts include the square, the fork, and the workshop. The second workshop planter starts through the actual UI and has an eight-hour deadline. The test checks the same deadline and supplies after the outing without waiting for or forcing completion.

The coworkers start at the steps without marks. A separate owner and visitor start in a staged starter house. Only that owner has all three marks preloaded. Preview, display, reload and removal use the game UI. The ordinary --quay check does not intercept responses. The solo suite has its own isolated fixtures, including staged local saves, simulated time, network errors and interrupted saves. Browser viewport checks are emulation. Human, controller and physical-device observations remain open.

## Try it without touching a saved town

After a build, use `bash tools/check-company-local.sh --play-quay return`. Replace the last word to choose another starting point. The launcher uses local PostgreSQL 16, createdb and a Playwright browser. Wait for the game to open. Close all of its windows when finished. Each session uses a new town and clears its progress on normal exit. No personal login is needed.

| Start | Something to try |
| --- | --- |
| first | New account in a closed town. Choose Mara’s planter at the bench. Place it, visit it and start a kit. |
| bench | Start another planter, try Lunch break and take an outing. |
| town | Find the coast using Places. Stop the walk and set off again. |
| fork | Start at the striped waypost. Read the marks in your own order. |
| return | Earn the print. Follow the route to your empty house and decide whether to hang it. |
| friends | Walk two people onto Signal beach in separate windows. Wave and answer. |
| home | Petal already has the print. Show it to Dune, then take it down. |
| fair | Earn a print as Bayleaf. Choose whether to show your name. Visit as Fennel. |

From a running bench order or the lit shore, start **Lunch break**. Use the arrows to swim in straight lines and collect every sandwich. Undo moves, ask for a hint or try again. The current pool is bookmarked in this tab where session storage works. Finish all five for a stamp on the puzzle screen. No item, currency or job time changes hands.

## Playtest record

These are in-game captures during development, using emulated viewports, fictional accounts and the fixtures below. Use the handoff to check which revisions have completed acceptance.

| New character at 320 | After walking over | Two waves at 320 |
| --- | --- | --- |
| ![Saved planter action above the grid](320-first-confirmed.png) | ![Planter beside the player, with a route back](320-first-placed.png) | ![Two clients call the seal among eight observers](320-duet.png) |

![Iona answers on a short landscape phone](667-answer.png)

| Home, after consent | Fair, after consent |
| --- | --- |
| ![The earned print in Teasel’s starter home](320-hung.png) | ![Bayleaf’s exhibit with a route for the viewer](320-fair.png) |

Additional arguments for `bash tools/check-company-local.sh` use the same isolated ports. Run them one at a time.

- `--quay-first` signs up a fictional resident through the ordinary form. It supplies no progress and waits out the first real craft. The player visits the planter, walks back and queues a twelve-hour kit. Test that the puzzle resumes after reload while the bridge remains closed. The first automated craft is a functional check. It cannot measure how long a new player will take.
- `--quay` includes the empty starter home granted to Teasel. The marks, trip home, display and guest signature happen in play. A separate two-window check uses the completed survey at Petal’s home as described above.
- `--quay-crowd` puts eight simulated connected residents on the sand. Two browser players walk to the free spaces and wave. Neither receives the other’s readings.
- `--quay-fair` stages the public project as completed with an earlier one-hour interval. Bayleaf earns the print and puts it up. Fennel sees the name and can follow the public route. The owner takes it down.
- `--quay-recovery` deliberately intercepts one successful server response and drops it after commit. Retry the same command, check one revision, stop the host and restart the disposable PostgreSQL process. Sign back in, resume the remaining readings and compare the live job. This is the only lost-response simulation in these Company coast checks.
- `--play-quay check` launches the seven staged starts headlessly and verifies the arrival rooms. The new-account route has its own first check.

The scout, Journal and world study fixes keep the original historical records. The current-source fingerprints reflect the reviewed game files. Reproduce the moving touch with a second tap on the same glass after 220 ms, then try a distinct ground destination while the camera follows. For the planter, check the saved action **before** interacting again. Browser automation can scroll a hidden action into view and miss the problem.

## Why the browser file assignments changed

The clean 80f0131c diagnostic collected 714 distinct cases on system Node 26. Groups 1, 2 and 3 passed 277/278, 149/150 and 279/286. Two Journal problems were reproduced and fixed. Audio and twenty-stream refresh require Node 24.22.2. The café study required reviewing the changed world source. These three setup failures prevented four dependent cases from running. With the pinned runtime and refreshed current hashes the native launcher passed the refresh, all four audio cases and both café cases in focused runs. This pass is diagnostic evidence only.

On that machine, summing the test durations under the previous assignments gave group three’s primary part over 31 minutes of tests, before setup. The hosted job has a 26-minute limit. Timing comes from the per-test JSON, compared with artifacts from main run 48936349891. In 55e209c4 and 97bd8f17 only whole independent files move. Inkwood wildlife and return post move to group one. Counterclerk, solo Hollow and field controller move to group two. The ordered town journey stays together. Pre-change durations applied to the new assignment range from roughly 14 to 18 local minutes per part. These estimates omit cases that did not run and the new puzzle cases. They do not predict hosted success. Workflow, timeout limits, retry policy, worker count, full collection comparison and all three groups stay intact.

## Keyboard return and ready collections

The 1ffb6bca diagnostic passed 296 of 297 cases in group one. Overtime at 667 lost two extra health during a timed exchange while several other processes were busy. Keep that failure in the record. In group two, the Journal skipped its story button from both Bag and the keyboard. A hidden job entry had the same style as the ready orchard parcel. The run was stopped during group two to correct both paths. The parcel now mounts before the story chooses its place. Only an actual ready orchard collection takes priority. All six focused cases passed on the corrected build, including both keyboard routes, enlarged text with a packed snack, both local personal tools journeys and the short first craft. Repeat the full gates on this revision.
