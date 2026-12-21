# December 21 • Reproducing the browser failures

Keep [draft 111](https://github.com/dadbod87/idle-hands-2/pull/111) at f8a7274c while investigating. Its [first attempt](CHECKS.md#review-run) failed. The follow-up work lives separately on tools/dec21-check-recovery. It changes six test files only. The clock, game inputs, rewards, server checks, workflow, coverage, waiting limits and retry rules remain in force.

## What the traces show

- At the open bridge, **Skills & town progress** and **Bellwether Quay** are distinct Journal disclosures. Both were matched by the same class. Glasshouse and return-trip select the intended label in 79febb82.
- The ground marker legitimately disappears on arrival. e4a53474 checks the point that passed the original distance test and still requires the player to reach it. On the first local repeat the phone redirection also landed at x=26.78. The follow-up aims farther east, leaving the endpoint assertion in place.
- On all three wax routes a second slow locator tap arrived too late. The hosted calls took 581, 511 and 852 ms. Removing the locator alone still lost a tap when the test fetched state between touches. e4a53474 records the input in the browser, checks two trusted touches less than 440 ms apart and verifies the state both during the gesture and afterward.
- At 1280 the runner spent 256 ms fetching the Step button box and 436 ms saving a picture before looking for the queue. The test eventually ran to 180 seconds. In Double entry at 667 a key release on the touch path took 81 ms, followed by 339 ms saving a picture. 2fb62f9c keeps measurement and input moving during capture.
- On the rod test the first movement key started 507 ms after Space. On the swift bow test a second read could see an expired draw after the first saw a live one. 5719f818 checks the exact moment of the cue. It still requires the right damage, distance and equipment, including cancellation when stepping out of a normal draw.
- In the western hive at 1280, the swarm picture took 842 ms during an opening of 1,650 game milliseconds. 4979b853 keeps the screenshot and both actual counter taps. It also reduces measurement delays during the Bailiff pursuit and jam throw. The 360 failure was earlier on fresh ground steering. A target at 11.7,15.4 landed at 10.95,15.405 as the camera moved. The check stopped before the two scout taps. Keep the original ground tolerance. This remains a phone risk.
- At Moonpool a screenshot, projection and canvas lookup delayed the first dodge. 6ee13efa combines camera and bounds and lets a key come up on the intended frame. For Overtime, Skim, Overstep and the cheek interrupt, 8c13fbee observes the visible prompt and sends ordinary pointer, touch or keyboard events without awaiting the image write. Images taken alongside input can contain the following frame. State checks determine whether the action succeeded.

## Local diagnostics

These checks use the built game, Playwright's pinned Chromium, one worker and a disposable preview on 127.0.0.1:4396. The focused configuration omits unrelated shared servers. The tests use fictional saves, staged equipment, accelerated setup or mocked replies where specified in each spec. Slow input tests add 65 ms through Playwright slowMo. This delays the driver and does not reproduce the hosted CPU or change game time. No result here replaces the full disposable launcher.

The first two Journal checks passed together. After the marker change, 15 movement, wax, clerk and Step tests passed together, including five repeated with delayed input. Nine more Pumpworks tests passed normally and with the delay. Nine Hollow, two Moonpool and twelve Overtime, Skim, Overstep and interrupt cases passed in separate delayed runs. These are overlapping measurements on successive revisions. Do not add them together.

## Time budget for the next full run

The job cap is 1,560 seconds including setup. Measured totals below sum test durations and exclude startup, teardown, uploads and gaps. The two canceled primary jobs have rounded console durations. They do not have complete result files.

| Assignment | Reported test seconds | Cases without results | Native seconds for those cases |
| --- | ---: | ---: | ---: |
| 1 primary | 1,497.1 | 15 | 80.6 |
| 1 companion | 1,316.9 | 0 | — |
| 2 primary | 1,472.0 | 4 | 170.0 |
| 2 companion | 1,305.6 | 0 | — |
| 3 primary | 1,446.6 | 0 | — |
| 3 companion | 1,422.5 | 0 | — |

Group 2 needs the most attention. The four unreported cases span town-overview, trail and z-first-visit. Matching their file and title in main run 48936349891 yields about 184 seconds of earlier hosted work. Even substituting the lower local times gives 1,642 seconds before setup. The slow Sluice Step in group 1 leaves a different risk. A single 180-second failure consumed more than the time needed for the 15 omitted cases locally.

Simply moving 170 seconds from 2 primary into 2 companion would leave both near 1,475 seconds before setup. Completed browser jobs used another 88–103 seconds outside tests. Profile the 21 Bag cases (about 195 hosted seconds) and Counterclerk (about 403 seconds) and recover time spent waiting on missed cues before moving whole independent files. Keep shared-town, starter-homes, trail and z-first-visit ordered in 2 primary. Recheck the independent full collection against each group and each part. No speculative shuffle, cut in coverage, larger runner or longer timeout was applied in the follow-up.

## Final focused result

The first combined pass on 8c13fbee finished 47/49. Two failures had passed when exercised in smaller runs. On the Moonpool bank at 1120 pixels it spent 256 ms focusing the canvas and 420 ms opening Places during a 1,600 ms warning. At 667 the Parry locator spent 524 ms on a 480 ms opening. [037bf7b3](https://github.com/dadbod87/idle-hands-2/commit/037bf7b37b98e39c03aadd001e28ff2440aa912d) focuses during the aim, still tests the disabled shortcut and Pause, locates the active Parry button by its accessible name and sends a trusted touch at its center.

All **49/49** then passed together on this commit in 5.7 minutes. The local one-port preview served the unmodified built client. The independent collection comparison confirmed the same 717 identities and same six assignments. Of these 49 tests, 28 had failed in the original hosted run and 21 had passed. The 360 fresh-ground case passed locally without changing the original tolerance. Recheck under slow rendering.

For a focused reproduction, use the native prerequisites and the repository launcher. A few useful entry points follow. Run them sequentially on a clean checkout.

```sh
bash tools/check-browser-disposable.sh focus tests/counterclerk.spec.ts 'Moonpool bank run'
bash tools/check-browser-disposable.sh focus tests/solo-hollow.spec.ts 'Lure a rush'
bash tools/check-browser-disposable.sh focus tests/glasshouse-plant.spec.ts 'a late visitor'
bash tools/check-browser-disposable.sh focus tests/return-trip.spec.ts 'return shortcuts travel'
```

Three failures lay outside that first set of 49. All passed locally on f8a7274c. Keep their hosted observations for the next slow-rendering comparison.

1. Pumpworks chase, equipment and field seal on phone expected 4 and saw null. Establish the last confirmed action with the recorded touch path.
2. Shared Briar Hollow expected a cleared practice fight and saw chase. Compare both inputs with the server-confirmed opening. Do not extend the server window.
3. At 1280 the Bramley test expected a deliberate loss but saw a falling apple after ten seconds. Check progress and frame cadence on software rendering before assuming a rules error.

On 037bf7b3 the native disposable browser launcher repeated both Journal failures successfully with all fixture services, then ran the three cases above individually. Each reported one pass on the same clean checkout. The phone chase took 40.3 seconds, the shared fight 55.0 and Bramley 25.4. Together the 49-case preview and five focused native runs cover 52 distinct identities, including all 31 hosted failures. The two Journal cases are common to both. This is local reproduction evidence. The difference in renderer load and the two job caps remain unresolved.

There has been no full disposable or hosted run of the recovery branch. The two required checks still apply to the exact next candidate and then to main after any approved merge.
