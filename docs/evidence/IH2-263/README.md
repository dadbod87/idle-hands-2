# One minute at the coast

Can a new arrival make something, place it and take a trip while the first town credit is in progress? The [separate rehearsal](https://github.com/dadbod87/idle-hands-2/commit/0c0766a4) uses the same client and server as f8a7274c. A temporary Company town starts with only the public bridge staged open. The browser signs up an ordinary new resident. No progress grants, clock edits, paid resources or intercepted responses.

## What got in the way

[The first return](320-before.png) showed a twelve-hour job, disabled collection and a suggestion to go outside again. Maintenance was below the recipe list. The first driver also tried to inspect an already open bench. Checking for the existing dialog fixed the driver. The second trial reached the coast after 16.57 seconds and returned in 47.92 seconds from starting the lesson. A reader can take as long as they like. Collection waits.

## A visible town job

Study [24f785e9](https://github.com/dadbod87/idle-hands-2/commit/24f785e9ffceea35b633f22412440420301cfe92) moves the existing action up when the planter is placed and all three materials are available. It explains the one-minute cost before the player opens the existing confirmation. Once paid, a short countdown at the top of the bench uses the existing server clock. Readiness changes the text and color. The button still opens the same lesson. The server must confirm real collection before the bridge can recognize a credit. No new awards, protocol, saves or client-side settlement.

| Stage | Evidence |
| --- | --- |
| Place the planter, start one long kit and choose how to spend the next minute | [Offer](320-arrival-offer.png) and [countdown](320-arrival-countdown.png) |
| Reload, find Skills & town progress, read Since your last visit, then find all three tide marks | [Signal beach](320-arrival-beach.png) |
| Return through the Journal, see the claim and open the existing confirmation | [320](320-ready-minute.png), [667](667-ready-minute.png), [1280](1280-ready-minute.png) and [collected](320-arrival-credit.png) |

## Repeat it

Use Node 24.22.2 with the native disposable Company requirements. Build, then run one at a time.

```sh
npm run build
bash tools/check-company-local.sh --quay-arrival
bash tools/check-company-local.sh --quay-first
bash tools/check-company-local.sh --play-quay arrival
```

The last command is interactive and clears its temporary town on close. The first automated run on 24f785e9 reached the coast after 16.72 seconds and returned after 48.32. The maintenance lesson remained unclaimed until tapped after the real minute. One twelve-hour order, supplies, placement, bridge state and all three readings survived. The maintenance action was fully reachable before scrolling at 320×568, 568×320, 667×375 and 1280×800. The desktop and landscape screenshots resize the same fictional login. Real touch and uncoached timing remain open. Verify that the extra line helps players find the town job without burying the trip. Review separately and repeat full gates before promotion.

The separate closed-bridge check also passed at 24f785e9. The new resident placed a real planter, queued the twelve-hour kit, solved a pool and reopened the second pool after reload. The coast offer stayed absent.
