# December 3 playable review

This is the source and disposable validation record for the December 3 session. Owner cutoff is 3 PM Pacific. Keep the saved previews and databases stopped. The original Idle Hands and Game Room are outside this session.

## What has been built

- The Market shirt has a 15-minute sewing order after the Trail kerchief. A player can preview Clay, Moss or Indigo and explicitly wear the shirt. The saved color appears to other residents in town.
- Yard items can move in one save. Mabel’s First Pressing unlocks the Orchard Trellis. A player can walk to a valid yard spot from Bag and review a replacement even if every spot is occupied.
- Both woodland repairs unlock a Hedgehide Jerkin. The light armor wears less on glancing hits and has an ordinary sewing and repair route.
- The Ditch-Keeper’s Pike uses a prepared Pine bundle, a Scrap and a Supply. The Dry-side forge and existing two-hand Gear review own the changes. Landing a thrust takes some space. The practice bell marks the gap on the ground.
- Shared residents can cast and record distinct Riverwalk finds while their other work runs. Records are private. Completing the survey earns an optional wearable Waterline Pin.
- Founders’ Pond has an original swimming moorhen. Reduced motion keeps a still bird. Shared residents can record three shore observations, then preview the earned Pond Watch print privately or choose a home frame that visitors can see.
- The sewing-table follow-up adds Work trousers in a dedicated leg slot. The early pattern opens after the Trail kerchief, costs one Supply and takes 20 minutes. The ordinary bench can run at the same time. Palette choices are Slate, Oat and Brick.

## Local checks by source

| Revision | Scope | Evidence status |
| --- | --- | --- |
| `0d49cce` | Bag origin labels baseline | 336 across three complete browser groups. No skips, flakes or unexpected results. |
| `ccdfd71` | Outfit, light armor and yard replacements | 721 game-logic and PostgreSQL checks plus a disposable PostgreSQL process restart. All 339 browser cases passed across three complete groups (106, 106 and 127). Six separate connected checks also passed. Terra checked phone dye and Gear as well as the desktop outfit. |
| `22362a2` | Pike recipe and combat | 723 game-logic and PostgreSQL checks plus a disposable restart. |
| `64cd674` | Pike practice cues | 723 game-logic and PostgreSQL checks plus a disposable restart. The next source revision, `a6bbed2`, corrects browser inspection to use public Willow Meadow and is queued for desktop and phone checks. |
| `496c3ca` | Shared Riverwalk | 724 game-logic and PostgreSQL checks plus a disposable restart. Snapshots for residents without a river cast still match their historical shape. |
| `a1fe26a` | Riverwalk Waterline Pin | 724 game-logic and PostgreSQL checks. The later combined source passed native receipt, Gear and outfit checks. |
| `67fe5c5` | Founders’ Pond moorhen | 725 full domain and database checks plus a disposable restart. The later integrated 2K/4K fixture passed a compositor pixel check, motion and reduced-motion behavior. |
| `a4d7477` | Town, water, Pond Watch, and public outfit portrait | 726 full domain and database checks plus a disposable restart. Separate native first-cast, reward and pike checks passed. The browser run was stopped when visual review found the pond picture rasterized black. |
| `57cacf7` | The corrected Pond Watch picture | The focused browser test passes with a pixel sample of the real visitor’s canvas. The first complete browser group passed all 110 cases in 15 minutes. The remaining two groups are in progress on this exact revision. |
| `a4d56f3` | Work trousers and corrected art provenance | 727 game-logic and database checks plus a disposable PostgreSQL restart. Actual desktop and phone outfit checks remain open. |
| `572e210` | Sluicekeeper’s Plate | Local build, original four-facing art, one-slot forge implementation, and a staged native fight in the existing browser suite. Database and browser acceptance remain open. |

Use the first run's exact proof when verifying a branch with later test-only edits. Only the final clean revision can pass the repository’s exact-head merge checks. The pending branch reviews have no production deployment or public game data.

## Fixtures

The used databases are isolated and fictional. Focused wardrobe, housing and pin captures can start with a paid or earned item and a settled deadline to reach the intended UI. The Riverwalk normal browser scenario starts with an empty notebook and an ordinary foreground countdown. The store tests advance a synthetic clock through exact completion boundaries. A captured phone viewport does not establish physical-device playability.

The Pike browser comparison uses ordinary escape and arrival from Upper Pumpworks before the second resident can inspect the outfit. The earlier hypothesis that the second resident should see it inside was corrected to respect the existing room scope. During isolated restart proofs, the test service deliberately loses its local PostgreSQL connection and reopens it.

## Hosted actions

At this checkpoint, zero hosted runs were triggered and zero hosted runner minutes were consumed by the session. Earlier open PRs are [#108](https://github.com/dadbod87/idle-hands-2/pull/108) and draft [#109](https://github.com/dadbod87/idle-hands-2/pull/109), each with a successful run on its exact head. Main remains `168e857`. The previous [#108 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854) used about 49.9 total runner minutes. Browser jobs took between roughly 13½ and 15½ minutes each. The individual pinned browser setup took under 40 seconds. Local timings show Lower Pumpworks, Upper Pumpworks and Mossbank as the longest spec files. Preserve all three groups and the full gates. Batch only after connected cases and final exact checks are collected.

## Changes found during playtesting

The public portrait now draws the held pike using the same art as Gear. The new Riverwalk reward keeps keyboard focus when a later snapshot arrives. The wall display’s snapshot checks genuine ownership and the visitor’s confirmed room. The print now provides an explicit rasterization size. The browser check samples its blue-green image pixels after confirming the correct texture, so a black rectangle cannot pass. The new fictional test residents use the existing secondary town fixture, which keeps the primary fixture within its current player guard.

## Next checks

Finish all three browser groups on the painted-town source. Rehearse the 320px and desktop Work trousers flow on the real fictional sewing station, including the compatible shirt, boots and ordinary bench. Retain the separate pictured capture and exact tested commit. The earlier hosted review queue still applies.
