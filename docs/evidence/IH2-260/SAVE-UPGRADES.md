# December 21 · bring a resident forward

From the tools/dec21-save-journey worktree, use 70cc43f6 with the pinned Node runtime. Use clean, isolated checkouts with installed dependencies and the repository’s native PostgreSQL 16 environment. The only database used here is ih2_company_test on the launcher’s temporary cluster. Test against a private copy of a fictional game, never a saved preview.

## Shared town

Run this once from each earlier source, using paths to the exact revisions below.

```sh
bash tools/check-company-local.sh --upgrade-dec21 <earlier> <quay> <lamp>
```

| Earlier source | Protocol | Applied migrations | Result |
| --- | ---: | ---: | --- |
| ffd41f50 on main | 87 | 70 | Ordinary store resident kept the planter, plot and 12-hour kit |
| 9724f9cc on feat/stormhart-footwork | 88 | 71 | Company account signed in again with matching identity and holdings |
| 9f9e7c08 on feat/dec21-outings | 91 | 74 | Both earlier saves accepted the original receipt and a new personal shore mark |
| 66b888fb on design/dec21-salt-glass | 92 | 75 | Both saves preserved the original order and the new reading, including replay |

The original launcher attempt assumed main already had the Company module. It stopped at that import. Main predates that account system. The corrected check uses a normal fixture player on main and signs up a fictional resident on the Company source. Both complete journeys passed with two actual cluster restarts each. The test also invokes the migrator twice at each stage.

The open bridge and plot are staged. The store is given known valid positions, with no network walk. Store commands gather, start a planter, wait five real seconds, collect and place it, then start a twelve-hour kit. Revision 7 persists through the first restart. Replaying the original kit request charges nothing. A new high-water reading advances the revision to 8. After the second restart, the kit and reading replays leave it at 8 with the same inventory, placements, ownership, stats and job. This does not demonstrate a completed twelve-hour craft, rollback, a live deployment or a cached client updating itself.

## File edition

Build 9724f9cc and 9f9e7c08 with `node tools/portable-solo.mjs`. Use the old Portable directory and the new extracted ZIP directory containing Play.html.

```sh
node --experimental-strip-types tools/check-portable-upgrade.mjs <old-directory> <new-directory>
```

A separate offline Chrome profile starts with a synthetic prior planter prepared by the reducer with five seconds advanced. The old UI starts a new eight-hour order. The browser exits and only the generated installation copy is replaced. The same path and profile load the new game. The order, supplies, placement, stats, revision and owned items match before and after play and on a third cold visit.

The initial trial expected pool two on a cold launch. The puzzle uses sessionStorage. A reload in the same tab retains the second pool. A new browser tab begins at the first pool. Both checks passed separately. This evidence covers an unchanged file URL in Chrome, with no claim for a moved folder or different browser profile.
