# Bellwether Quay • 12 December 2026

A standalone, accelerated design study on feat/bellwether-landfall-study. The December playtest and its saves are separate. This island does not ship a new region to the server, skip a ferry timer, or change the release tracker.

## Play

Open the built HTML in Chrome. Survey the three gold markers by clicking their labels or the suggested destination. Places reaches offscreen locations. Arrow keys take a connecting road. Reduced motion skips the walk. The Logbook shows local progress. Use one tab. File URL storage can vary by browser and path. The action log is for small solo playtests, with no authority over shared inventory.

- Visit a cottage to settle. Tour all three sites. Moving explicitly releases the previous estate and carries the designs and gate lamps.
- At Iona’s bench, make and deliver all three batches. Bind the ledger and select a new decoration. Later books rotate which craft costs extra. Gather by following five adjacent symbols on the sorting rack. Undo a dead end. Each complete ledger grants a star, or two after all six designs. Titles change at 1, 3, 6 and 12 books.
- The vault opens after the survey. Reach both seals and the exit, with optional detours for air, caches and a star. A seal or cache only pays once. Exit awards one of each supply plus finds. Each pair of clears unlocks the next tier until King tide. The layout sequence is seeded. A separate browser random draw on successful exit gives a tier-colored pearl at 10%, 15% or 20%. Duplicates grant two stars. Exchange five stars at home for a chosen missing color. No combat power is gated by a roll.
- Each dive offers a feasible optional charter. A filled star tracks the condition. Meet it at the exit to earn a bonus star and advance the badge for that depth. Bronze, silver and gold at 1, 5 and 12 successes appear on the estate fence. There is no streak loss, timer or penalty for ignoring the charter.
- Spend 2, 4 and 6 stars in order at Pier works for the pier, lights and garden. These are personal visual changes here. The ferry illustration does not open a route.

## Shared world proposal

Today the Pumpworks uses per-resident progress and fixed rewards. One resident owns at most one plot worldwide. The rules below are experiments for future co-op, outside both game builds.

Freeze the encounter roster on the server at resolution. Count meaningful damage, protection, effective aid and objectives while participating. Mere proximity gives nothing. Keep earned credit when someone falls or briefly disconnects. Credit qualification still needs encounter-specific thresholds and abuse tests. Never trust client credit flags. The corpse can be a shared landmark. Each eligible resident sees only their own unclaimed items. Give everyone the same guaranteed baseline and a separate independent roll on the published tier table. Party size, last hit and claim order have no effect. No division of a shared pot. Stash pending awards durably for reconnects or full bags. Manual gifts or dropped possessions need a separate explicit transfer policy.

Persist one settlement per encounter, one receipt per resident and encounter. Authenticate the claimant from the session. Do not deliver a party-wide receipt list to a client. Debit the pending receipt and credit the bag in one transaction. The SQL exercise uses a synthetic closed roster and infinite supply storage. It does not test network authorization, full bags or actual combat.

Keep one permanent primary estate worldwide and offer up to two small, nonexclusive inn rooms, one per discovered town. Rooms do not reserve building land or add production. Keep layouts and upgrades with the resident. Preview the destination, confirm release and swap the deed atomically. If the destination is taken or the old revision changes, keep the former deed. Never evict for absence. Before shared integration, test a full town, a waiting list, unplaceable furniture returned to storage, and account-level limits for alts. The room policy is modeled only in policy.ts.

## Reproduce locally

With repository dependencies and Node 24, run at repository root.

```
mkdir -p .local
node studies/bellwether/build.mjs
node --experimental-strip-types --test studies/bellwether/rules.test.ts
node studies/bellwether/check.mjs
node --experimental-strip-types studies/bellwether/race.mjs
```

The browser test uses local Chrome with isolated contexts. The optional race test needs IH2_NATIVE_PG_BIN pointing to initdb, pg_ctl and postgres. It creates and stops its own socket-only cluster. No hosted services are needed.

Art provenance • Original authored SVG geometry in art.ts and icons.ts. The resident is the existing Idle Hands 2 Devon sheet from public/art/travelers/resident-devon.svg. No third-party game art, web fonts or network requests.

## Local evidence

On December 12, strict TypeScript and eight Node tests passed, including 1,500 solvable layouts with salvage, 150 charter solutions through ordinary movements covering all seven challenge types, a twelve-ledger crafting route, duplicate protection and property limits. Chrome passed at 1440×900, 390×844, 320×568 and 844×390 with survey, crafting, moving, dive reload and escape, retreat, ordinary movement and damaged save preservation. These are simulated viewports. PostgreSQL returned three personal draws for 24 competing resolutions, three deposits for 60 claim attempts after a simulated rollback, one winning deed and preservation of the losing resident’s home and design. Physical mobile, multiplayer UI, real player pacing and launch acceptance remain open.

## Solo package follow-up · December 12

Build with `python3 tools/package-solo.py --coast`. Without the option, the ordinary solo package is unchanged in scope. The optional package adds a coast entry after the starter objectives under square Places and matches Quay, tide and survey searches. An embedded solo trip borrows the base traveler and headwear. Other equipment stays in town. Its return button restores Places without reloading the town. The Journal reads the three surveyed markers for a cosmetic chart only. No inventory, land or credits transfer. The coast save belongs to this origin and browser, separate from standalone file URLs. Use one tab. Local files are not authenticated multiplayer receipts.

Two ledgers unlock the glassworks at Iona’s bench. Light a 5×5 panel to satisfy the row and column totals. Alternative designs count. A completed panel costs two glass and one brass and earns one star. Twelve briefs rotate through four orientations, then repeat. The gallery retains the last twelve pieces. Six finishes unlock through ledger ten. Selected art appears at the estate and on the pier. Drafts are temporary until fired.

### Evidence

- 32043cd831 passed the 796-test disposable local runner including a PostgreSQL restart. The phone return ticket then exposed an asynchronous stale label.
- c9be73f1b3 refreshes the ticket synchronously. All ten existing packaged journeys passed. The focused shared-town Collector test confirmed recovery, private Journal visibility and the new odds text. The art and design input checks passed after reviewing the entry point and updating the current hash only.
- f99b05ce10 passed all 432 package file checks and 12 isolated coast tests. Four Chrome layouts used four different resident and hat pairings. Each verified search, partial return, survey completion, unchanged town data, decoded chart, reload, glass firing and reopening the gallery. Artisan tests replay legal synthetic actions to reach ledger two. No physical Windows or mobile devices were tested.

Re-run `IH2_SOLO_EXTRACTED=/path/to/Idle-Hands-2 node --experimental-strip-types studies/bellwether/package-check.mjs` with the solo player closed.

## Bellwatch local co-op

[Two-seat instructions](BELLWATCH.md) describe a stand-alone loopback playtest. Build with `python3 studies/bellwether/pack-watch.py`. No public routes are registered on the neighborhood service. Keep its inventory and accounts separate.

The browser rehearsal uses `node --experimental-strip-types studies/bellwether/watch-check.mjs` at the repository root. Two isolated contexts (1280×850 and 360×720) confirmed the final funding deadline, hidden moves, simultaneous locks, victory, one unclaimed hold, a new run, an actual rehearsal server restart, second collection and equipping a fitting. Local TypeScript and all 19 coast unit tests passed. No LAN access, account authentication or real latency test is claimed.

`balance.mjs` samples 100 run starts per policy per depth. A fixed defender and striker won every run before fatigue. After limiting consecutive guards to 2, that pair won 100, 16 and 0 per 100. A cue-aware pair won 100 at each depth. On the deepest tier switching defenders and covering a tuning action left 5 hull on average. These are deterministic scripts across a repeating set of six cue patterns. They test dominance and feasibility, not player satisfaction or natural win rates.

The separate `ferry-clock.mjs` fixture records observed time at funding and on later checks. Running with --once reopens its prior evidence without advancing the clock. It uses fictional state outside the game. A real-time pass requires observing the open phase after the original deadline.

### Lantern procession

Starting with the third bound ledger, each ledger sponsors a launch at Iona's bench, including ledgers you already finished. Match the four marked crates with two more each, sharing edges. The masts are fixed. Any connected loading plan works. Help me load fills all but one square at no penalty. Drafts stay local to the open trip. Nothing is consumed until launch. A completed voyage grants one chosen supply and displays its boat. The first twelve launches unlock all combinations of four dyes and three rigs. Later voyages keep awarding supplies. Change or clear the mooring freely. The camera visits the boat without moving the resident.

Run the coast rules with Node 24 from the repository root using `node --experimental-strip-types --test studies/bellwether/*.test.ts`. The procession cases include 5,000 generated plans, an alternate answer, invalid inputs and an eighteen-ledger replay. The Chrome check uses an isolated, progressed save created by replaying legal moves. Run `node --experimental-strip-types studies/bellwether/check-procession.mjs path/to/Play.html`. Do not open newer saves with older builds that lack the new commands.

### Weather, companions and guilds

Open Logbook during a coastal visit. The same 48-minute sky clock as the neighborhood drives coastal window lights, night fireflies, drizzle and rain rings. Reduced motion disables falling streaks and moving trails. Weather has no effect on rewards or completion clocks.

Companions travel with you on the quay and can be changed freely. The survey, first ledger, first fired panel, a successful charter, first procession, all waterfront projects and the twelfth boat each earn a distinct friend. In the packaged solo game they follow your route through the square, garden and workshop. The chart in Journal lets you leave them at the quay or bring them back. They never enter combat or change your rewards.

Each guild tracks work you have already done. The Chandlers count bound ledgers, the Glaziers count fired panes and the Sounders count escapes plus completed charters. A single path can earn every design. Claim each qualifying order once for a seal and your choice of one supply. The first eighteen seals open eight cloth colors, eight emblems and three cuts. Your selection follows your deed. Later orders keep paying supplies.

Run the isolated checks from the repository root with Node 24. Use `node studies/bellwether/build.mjs` after creating .local, then `node studies/bellwether/sky-check.mjs`. Run `node tools/portable-solo.mjs` before `node --experimental-strip-types studies/bellwether/guild-check.mjs`. The four sky previews use cosmetic fixtures. The guild check replays four valid ledger histories as one progressed resident and verifies the spending and estate screens.

### Tide vault loadouts

Open Dive gear before entering the vault. The default Harbor issue kit preserves old runs. The first escape or two guild seals opens Kelp bellows, with more air but shallow caches. Two charters or four seals open Reef fins, which save air on waves but refill less at vents. Two Spring surge escapes or seven seals open the Wrecker’s satchel, a larger first cache in exchange for one starting air. Issued charter checks use the equipped movement and vent costs. Equipment stays fixed until escape or retreat. The individual pearl roll stays unchanged.

## December 14 afternoon · Old mooring

Survey the Old mooring and return through the Logbook. Pick one of five numbered floats. Read the fish movement and the tide separately. The float drifts in the direction of the tide. There is no timer, bait cost or penalty for missing. Release three fish for one star and a shoal sign on your coastal home. The sign moves with the estate. The local log stores only successful casts. Earlier logs start with zero releases. A previous build cannot replay new cast records, so keep old packages separate.

Run `node studies/bellwether/build.mjs`, then `node studies/bellwether/check-angling.mjs`. In addition to the local study tests, check the actual solo package through Places. Fish, rod, shoal sign and broken reflections are original SVG geometry authored for this game. The coastal activity and reward are local to Bellwether.
