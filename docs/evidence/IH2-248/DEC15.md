# December 15 local playtest

Gameplay revision `dea20fe0838638fb73a1a5cdef0592a9c902d31b` on `feat/stormhart-footwork`. The local solo archive includes the expanded Ada instructions in Readme.txt. SHA-256 for this particular archive is `ac620802dbeb84dbd8ae5808a2051c3d6b621996c777e7e7bfed0ac9336d024c`. Keep the existing Play.html path and browser profile for a return visit. Preserve a copy of the previous package. All tests below used disposable saves.

## Follow a flower home

A garden visit previously suggested a trellis even when a player could never see that recipe. A solo gardener with a cut marigold can now ask Ada for the new portrait, choose Display print and walk to the workshop. The flower remains available. If Ada is busy with a ripe bed, completed stake set or radish, the beds still offer the print directly.

In a practice town Ada checks First Pressing. Without it she identifies the unlock. With it, walk to the bench and see Mabel’s Orchard Trellis, its cost and the next material route. A prepared resident with no pine saw the disabled craft and the route to Nella. The test checked both residents’ saved flowers after the visit. Test the complete quest-to-yard trip with a new resident and a real controller before treating this as polished.

The local gallery includes a 20.76 second recording of the solo path, from the ripe plant through workshop display. The starting crop was prepared through the planting command. The capture used actual game audio, fixed daytime light and an offline desktop browser with 540 × 840 touch emulation. The audio decoded for 20.82 seconds. The trellis screenshot comes from a separate signed local town. Review materials remain local.

## Entry and travel

The extracted archive passed 40 alternating workshop and square entries on desktop Chrome using an offline 540 × 840 touch viewport. Start near the workshop at (19.5, 25.5), walk north to the entrance, tap Enter workshop, move south to the interior exit and tap Enter town square. Repeat 20 times. Each transition reached its destination with a visible page, no loading overlay left and zero retries. No external requests or page errors were observed. Disposable database verification was running concurrently.

[Recorded samples](doors-dea20fe0.json) use the game’s crossing timer. Each direction has 20 observations. Values below are milliseconds, with the median of the middle pair and nearest-rank p95. The worst-frame column describes the slowest frame across that direction’s crossings.

| Destination | Median crossing | p95 crossing | Maximum crossing | Worst frame |
| --- | ---: | ---: | ---: | ---: |
| Workshop | 43.8 | 63.5 | 72.4 | 49.9 |
| Square | 55.85 | 74.3 | 75.5 | 63.3 |

A short crossing can still hitch. Returning to the square took a median 22.7 ms for scene creation and 17.45 ms for paint. Profile those phases before extending town geometry. Keep the old view available and avoid an artificial wait. Neither the 60 FPS desktop target nor the lower-end phone budget is established by these tests.

From the unlocked bridge at (25.5, 12.6), a separate offline Chromium run entered Inkwood at (9, 22) and returned to the starting point. At 360 CSS pixels the two crossings measured 23.5 and 49.4 ms. At 1180 they measured 27.8 and 57.2 ms. One round trip at each width verifies placement, with too few samples to infer typical latency. See [route work](ROUTES.md) for the isolated world study, load interruption and retained scenery.

## Verification boundaries

- Local build passed with the existing large-chunk warning. The 27 garden, garden-view and return-notes checks passed. Five Chromium garden and print checks passed, plus two separate signed garden checks against disposable PostgreSQL.
- On a clean local copy of dea20fe0 the disposable server suite passed 1,350 checks with zero failures or skips. The actual database restart retained housing accounts, decorated property, deadlines, receipts, job, active outing, journal and signed session. The service reconnected.
- The portable build and check passed at 1440 and 320 CSS pixels. Archive integrity passed. The earlier December 14 to 5d6bc273 upgrade exercised an actual planter and a five-minute radish. Two disposable profiles retained the crop deadline, inventory and planter, harvested once and reloaded with one radish. The second profile was copied from the first after planting.
- The full browser baseline was 535 of 540 at 53ba873b. Five later focused checks passed after fixes. Release still requires complete regression, exact-candidate CI, human review and the [consolidation plan](../../idle-hands-2/DEC15_INTEGRATION.md#consolidation-before-any-merge-recommendation). Keep IH2-248 open.

## Focused candidate regression

The gameplay build passed 29 served Chromium cases in counterclerk, crafting-clarity (excluding shared crafting in this run), first-morning and lodging-room. They include the opening through Marlow to a first planter, retrying a denied wake, returning a saved resident to the front step, journal detours, a first collection, Moonpool and Night court, comparing and fitting the Tide pin, the Rootglass sash and Double entry. The 320 and short-landscape checks use browser emulation.

Another 11 cases passed using a fresh disposable database and signed local server. Shared crafting, delayed and lost garden replies, a failed retry after a free swap, both Ada access cases, the pine lesson, commission recovery, a live letterbox visitor, a woodland repair and pavilion harmony all passed. The two Ada cases repeat the focused checks above. With the place-music run below, the total is 67 distinct browser cases (5 + 29 + 11 + 22).

The extracted The-Last-Ferry.html in desktop Chrome showed 48 word spans. At 3.054 seconds of audio the first three words had opacity 0.712, 0.057 and 0. The transition paused with the recording and resumed through the last spoken cue. Replay and Show all worked. At a reduced-motion 360 × 740 viewport all 48 words were visible without fading.

## Offline return and audio

An additional December 14 solo archive upgrade ran against the extracted dea20fe0 package at the same Play.html path in a new offline Chrome profile. Gathered scrap, timber and supplies, made and collected the planter, planted a first radish and set the local music and effects preference keys to off with both levels at zero before closing the old browser. After replacing the game files the actual inventory, owned planter and garden state matched, including the original deadline. After five real minutes the crop was harvested once. A fresh launch retained the planter, one radish and the four explicit preferences. This exercise covers those records only. Keep equipment, old woodland journals, other saves, backup restore and the shared migration in the review matrix.

The extracted Ferry link opened the town square in a single offline tab at 320 × 640, 667 × 375 and 1280 × 800. Both pages fit their respective widths and Journal opened and closed in town.

All 22 place-music cases passed using an isolated local browser server. These include first-gesture playback, worker failure recovery, the accepted movement boundary, gathering and trade sounds, combat training cues, sheltered rain and muted activity. The nine local review videos decoded with audio in Chrome. Total picture duration was 170.016 seconds. The recordings cover multiple revisions and use scripted play. Human listening, content balance and device battery use remain open.

## What stays in memory at the bridge

[Seventeen samples](retention-dea20fe0.json) came from the extracted archive in a 390 × 760 desktop Chrome touch viewport. The fixture started in the square at (25.5, 14) with a synthetic Inkwood pass, dusk and clear weather. Open and close Journal, then repeat eight times. Walk south past y=23, check that the two images are still present immediately, wait for their release, then walk north to y=13.2 and wait for both images to return. At each settled point wait 350 ms and collect garbage explicitly before reading browser heap and DOM counters. Finally cross and verify the player lands at (9, 22). All eight cycles and that crossing passed. No missing texture warnings or external requests appeared.

| Observation after each trip | Away from the bridge | Back at the bridge |
| --- | ---: | ---: |
| Retained Inkwood images | 0 | 2 |
| Browser backing storage, bytes | 33,397,812–33,397,855 | 42,064,994–42,065,037 |
| JavaScript heap used, bytes | 26,529,984–27,993,376 | 26,365,428–28,630,116 |
| DOM nodes | 17,958 | 17,960 |
| JavaScript event listeners | 382 | 386 |

The approximately 8.27 MiB difference is consistent with the two images’ dimensions. Backing storage covers other allocations as well. Forced collection changes timing. This short desktop sample cannot establish GPU reclamation, sustained frame rate or long-session phone memory. Repeat without forced collection during profiling and measure physical devices separately.
