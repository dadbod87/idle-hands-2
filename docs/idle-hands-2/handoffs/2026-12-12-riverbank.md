# December 12 · Reclaim the Riverbank

The local Riverbank Kit uses 6faeec9f9f. It adds the changing Tide steps skyline and protected bulk sales to 0417c2226d. See the [farm handoff](2026-12-12-market.md) for the earlier game and [previous baseline](2026-12-12-lantern.md) for the neighborhood. This feature lives in Bellwatch, the two-seat browser rehearsal. It does not modify the hosted original game, the solo ZIP or the shared PostgreSQL neighborhood.

## How to play

Launch Bellwatch with Node 24 and open both private links in separate windows on this computer. Start at Tide steps. Plant a berry in Quay market and fill the first order with the starter produce. After five minutes or a reef victory, harvest the crop. Use Riverbank to spend a berry and eight crowns on a mill shift. The second resident can work immediately. The same player can work at either site once six hours have elapsed.

| Stage | Shifts | Cost per shift | Construction | Mill supply | Conservatory supply |
| --- | ---: | --- | ---: | --- | --- |
| Clear | 4 | 8 crowns and 1 crop | 12h | Berry | Mint |
| Frame | 6 | 16 crowns and 2 crops | 24h | Mint | Pear |
| Finish | 8 | 24 crowns and 3 crops | 36h | Pear | Berry |

A building costs 320 crowns and 40 produce over 18 shifts. The last shift of each stage starts construction. Server time determines completion, including time away. Missed visits cost nothing. Two residents working on one site at the earliest possible times finish after 108 hours. One resident takes 162 hours. These are lower bounds with stock already earned. A shared personal cooldown prevents one player buying both sites outright. Overlap one site’s construction with the other’s shifts.

Permanent production uses the maker’s own inventory. The mill packs 3 berries, 2 mint and 1 pear for 1 cargo. The conservatory turns 1 berry, 3 mint and 3 pears into 38 crowns. Residents see the district title, buildings and total production. Wallets, individual crops and beds stay private. No art or time gate requires a rare random drop.

## Evidence

The final package contains 481 verified files. The local build, 61 study and browser-evidence tests, plan check, design check, game skill pins and four packaged solo sizes passed. The build retains a large chunk warning. Three Chrome viewports saw simulated histories at 0, 3, 4, 10 and 36 prior shifts. Browser actions covered the initial payment, shared timer across sites, a second resident still eligible, the fourth shift, real restart with the identical 12-hour deadline and both finished recipes. The multi-day waits were exercised with simulated timestamps. Do not report a full real-time construction run. The fair, paired market and original co-op regression also passed. The final browser test also confirms the skyline rank, protected stock, exact bulk payout and reload. The earlier 0417c2226d build passed 801 server checks and the restart proof. Full browser results for that revision are pending. Layout checks used software, not physical phones.

From the source root run the study tests, then the package checks with an extracted local build. Never use the developer's personal Bellwatch save as a fixture.

```sh
node --experimental-strip-types --test studies/bellwether/*.test.ts tests/browser-shards.test.ts
python3 tools/package-solo.py --coast
python3 studies/bellwether/pack-watch.py
node studies/bellwether/cargo-export.mjs
python3 studies/bellwether/playtest-kit.py .local/playtest/Idle-Hands-2-6faeec9f9f-coast.zip
node --experimental-strip-types studies/bellwether/restoration-check.mjs /absolute/path/to/Bellwatch/harbor.mjs
```

Before a remote rollout, bind shifts to actual accounts, implement atomic debit and journal writes in the shared store, verify snapshot recovery and coordinate a single server clock. Keep these local saves separate. Ask players whether they can tell which shift to supply without coaching and whether the schedule suits a working week. Do not require anyone to wake up for shifts.

## Visit pacing

Run `node --experimental-strip-types studies/bellwether/restoration-balance.mjs` to simulate a fresh start. Each visitor harvests, supplies orders, sells extra produce, repairs the mill first when available and buys extra beds. They work on the other site during construction. The first visit counts as day one. No reef wins, extra visits, introduced currency or purchased progress. These are example schedules, not guarantees.

| Visits | Mill seen open | Both seen open |
| --- | ---: | ---: |
| One person daily | Day 22 | Day 40 |
| Two people daily at 9 | Day 13 | Day 22 |
| Two people weekdays at 9 | Day 17 | Day 29 |
| Two people daily at 9 and 17 each | Day 8 | Day 13 |

Across twelve paired simulations with identical schedules and resource choices, bulk sales preserved both opening dates. The two daily 9am visitors used 332 server actions instead of 577. The initial exploratory simulation with different selling and planting priorities produced day 23 and 1,208 actions. Do not attribute the entire difference to the button.

The surplus quote keeps enough of available stock for the order and one shift per unfinished site. During a build it protects the next stage. Other uses are discretionary. The server validates the sale against the current revision and quote, and rejects stale duplicates. The stated dates here use synthetic timestamps. An unrelated real-time four-hour Chrome garden harvest passed on the earlier offline build with exactly two radishes and one marigold after restart.
