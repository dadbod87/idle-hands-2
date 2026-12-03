# December 3 playable review

This is the source and disposable validation record for the December 3 session. Owner cutoff is 3 PM Pacific. Keep the saved previews and databases stopped. The original Idle Hands and Game Room are outside this session.

## What has been built

- The Market shirt has a 15-minute sewing order after the Trail kerchief. A player can preview Clay, Moss or Indigo and explicitly wear the shirt. The saved color appears to other residents in town.
- Yard items can move in one save. Mabel’s First Pressing unlocks the Orchard Trellis. A player can walk to a valid yard spot from Bag and review a replacement even if every spot is occupied.
- Both woodland repairs unlock a Hedgehide Jerkin. The light armor wears less on glancing hits and has an ordinary sewing and repair route.
- The Ditch-Keeper’s Pike uses a prepared Pine bundle, a Scrap and a Supply. The Dry-side forge and existing two-hand Gear review own the changes. Landing a thrust takes some space. The practice bell marks the gap on the ground.
- Shared residents can cast and record distinct Riverwalk finds while their other work runs. Records are private. Completing the survey earns an optional wearable Waterline Pin.
- Founders’ Pond has an original swimming moorhen. Reduced motion keeps a still bird. The water, actor and camera positions are independent.

## Local checks by source

| Revision | Scope | Evidence status |
| --- | --- | --- |
| `0d49cce` | Bag origin labels baseline | 336 across three complete browser groups. No skips, flakes or unexpected results. |
| `ccdfd71` | Outfit, light armor and yard replacements | 721 game-logic and PostgreSQL checks plus a disposable PostgreSQL process restart. Six connected browser cases passed. The full browser run remains in progress. Terra checked phone dye and Gear as well as the desktop outfit. |
| `22362a2` | Pike recipe and combat | 723 game-logic and PostgreSQL checks plus a disposable restart. |
| `64cd674` | Pike practice cues | 723 game-logic and PostgreSQL checks plus a disposable restart. The next source revision, `a6bbed2`, corrects browser inspection to use public Willow Meadow and is queued for desktop and phone checks. |
| `496c3ca` | Shared Riverwalk | 724 game-logic and PostgreSQL checks plus a disposable restart. Snapshots for residents without a river cast still match their historical shape. |
| `a1fe26a` | Riverwalk Waterline Pin | 724 game-logic and PostgreSQL checks. Native receipt, Gear and outfit checks are queued. |
| `67fe5c5` | Founders’ Pond moorhen | Four focused logic checks and a local build passed. Full disposable and native visual checks are pending. |

Use the first run's exact proof when verifying a branch with later test-only edits. Only the final clean revision can pass the repository’s exact-head merge checks. The pending branch reviews have no production deployment or public game data.

## Fixtures

The used databases are isolated and fictional. Focused wardrobe, housing and pin captures can start with a paid or earned item and a settled deadline to reach the intended UI. The Riverwalk normal browser scenario starts with an empty notebook and an ordinary foreground countdown. The store tests advance a synthetic clock through exact completion boundaries. A captured phone viewport does not establish physical-device playability.

The Pike browser comparison uses ordinary escape and arrival from Upper Pumpworks before the second resident can inspect the outfit. The earlier hypothesis that the second resident should see it inside was corrected to respect the existing room scope. During isolated restart proofs, the test service deliberately loses its local PostgreSQL connection and reopens it.

## Hosted actions

At this checkpoint, zero hosted runs were triggered and zero hosted runner minutes were consumed by the session. Earlier open PRs are [#108](https://github.com/dadbod87/idle-hands-2/pull/108) and draft [#109](https://github.com/dadbod87/idle-hands-2/pull/109), each with a successful run on its exact head. Main remains `168e857`. The previous [#108 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854) used about 49.9 total runner minutes. Browser jobs took between roughly 13½ and 15½ minutes each. The individual pinned browser setup took under 40 seconds. Local timings show Lower Pumpworks, Upper Pumpworks and Mossbank as the longest spec files. Preserve all three groups and the full gates. Batch only after connected cases and final exact checks are collected.

## Next checks

Collect the three-group outfit and yard report. Run the Pike Gear and lower-floor contact scenarios, then the actual shared Riverwalk, pin and Pond scenarios. Test the integrated final head through all three browser groups before it is an acceptance candidate. Keep the footage and exact source references together.
