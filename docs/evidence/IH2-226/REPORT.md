# December 2 playable polish review

The [combined town and Pumpworks checkpoint](https://github.com/dadbod87/idle-hands-2/commit/55302f4b4724aa6d412c176e1d899a96c17e47f3) is on `feat/lower-fight-weapon-practice`. The [Bag follow-up](https://github.com/dadbod87/idle-hands-2/commit/671da78bed41df4e913a77ac5da68821312c04b6) is on `fix/bag-gear-action-visibility`. The [phone combat checkpoint](https://github.com/dadbod87/idle-hands-2/commit/cc37f0ea17450c61fcd74b056db6e48d3110f05e) adds chamber-aware cues and steady controls. The [latest combined candidate](https://github.com/dadbod87/idle-hands-2/commit/265edbc7f53387d8d65f8c4c4e6ba3d8a184fd5a) is on `fix/home-large-text-identity`. It includes the named home actions, a compact enlarged-text home plaque, and the resident-note checks. This branch holds the review materials.

## What players can do

- Start with three named depots. The receipt brings the saved amount and next walk into view. Returning residents get a room or work hint. The old housing placeholder makes room for the Registry’s approach.
- Find the Town map near the top of Places. Search with Enter and choose a matching destination. In Lower Pumpworks, follow the same safe stairs trail on the floor or the Route card. Short landscape pairs the map with the stops. Enlarged text keeps the selected stop and its description in view.
- Read the mite’s chase, crouch and opening from its pose. A shield and a pressed Brace button confirm the guard. Timber, iron and brick distinguish the chambers, and a few wet patches catch the light.
- Earn weapon practice across a first victory and see the next useful stat benefit in Equipment. A first clear records up to eight marks in its existing transaction. The repeat Collector reward still uses its ordinary salvage route.
- Use a full Equip or Pack button immediately below the field item’s name. At enlarged text on a small phone, the drop cue stays inside the screen while a highlight shows where the item will land.
- Find the relevant rest, stairs, or unclaimed chest without reading a stale fight message. In the Flooded archive, the guidance changes from the west passage to the unlocked chest and back as you collect it. A combat warning uses room reserved in the HUD so the action buttons stay put as the text wraps, and Sound moves into the header in narrow combat views.
- Know whether you’re about to read the Sunroom notebook or the Lodge drafting board before tapping. The arrival note and action name agree. Sound sits beside the field guide on narrow home visits. Enlarged text keeps the household name visible alongside the room sign.

## Local verification

The command-line checks use Node 24.22.2 and disposable native PostgreSQL 16. The full browser runs use the standard local Chrome profile and the repository’s three assigned groups. Supplementary WebKit checks are listed separately. The examples use fresh browser practice or explicitly fictional residents and starting states.

The preceding integrated browser checkpoint, `55302f4`, exposed an obsolete expectation in the resident-switch Journal test. It expected the old connection message in the Field Notes and Journal. The updated test instead checks the separate announcement, the fresh depot note, and the absence of the previous resident’s notes and connection text. Its focused replay passed in Chrome and WebKit. macOS slept for 174 seconds during an earlier browser forge trip and the first guard check on the final revision. A focused guard retry, the exact complete database retry and the final complete browser run passed after wake. The interrupted forge case passed in its usual browser group.

| Validation | Local result |
| --- | --- |
| Build, roadmap, design and pinned skills | Passed on the latest source |
| Earlier combined checkpoint | 321 browser cases passed on `fa80eba`; 690 domain/database checks and an actual restart passed |
| Targeted earlier Pumpworks candidate | All nine native journeys passed on `55302f4` |
| Bag, named home actions, resident notes and Sound | Passing focused Chrome and WebKit runs on the respective checkpoints |
| Narrow combat layout | 14 Chrome and WebKit cases passed using declared fictional authority frames |
| Final source domain and disposable database restart | 691 passed, zero skipped, and the real disposable restart passed |
| Final source connected Pumpworks | All nine native journeys passed, including warning-to-opening button positions, gear, chest receipts, recovery and reload |
| Final source complete browser groups | 322 unique cases passed. Groups of 103, 104 and 115. Zero failures, skips, retries or duplicates in the completed run. |

## Playfield measurements

On the exact final candidate, cold Chrome contexts at 2560 × 1440, 3840 × 2160, 320 × 640 and 844 × 390 kept the canvas within its container and the navigation footer within the viewport. Four seconds of ordinary keyboard walking per context reported p95 browser callback gaps of 16.7–16.8 ms, 241 intervals per size, and zero intervals over 50 ms. Each context transferred about 711 KiB in static resources and completed without failed requests, API calls or page errors. The phone contexts emulate touch layout while using keyboard movement for a comparable profile. Callback timing measures neither displayed frames nor real-device or server performance.

In the narrow phone combat fixture, the older warning changed the playfield by 15 px and moved the action buttons by 7.5 px. At double text its playfield changed by 29 px. The fixed comparison exercised chase, pressure, lunge, sweep, blocked and open counters, recovery, and chest unlock across seven layouts in each browser. Those measured boxes stayed within one pixel during each scenario. The enlarged screenshots still show how a small playfield can crop the top of the pressure ring. The Sound button is outside the playfield in the revised captures.

## Screenshots

- [First depot receipt on a narrow phone](first-depot-phone.png)
- [Registry approach from fresh town practice](registry-desktop.png)
- [Final 2K playfield after walking east](town-2k.png)
- [Short landscape Route card at double text](route-card-short-200.png)
- [Narrow WebKit Route card at double text](route-card-phone-200.png)
- [Stores timber on desktop](stores-desktop-fixture.png)
- [Collector pressure from a phone-sized viewpoint](collector-phone-fixture.png)
- [Connected desktop mite chase](desktop-mite-chase.png)
- [Connected mobile opening](phone-mite-opening.png)
- [Connected brace feedback on mobile](phone-brace.png)
- [Connected landscape Route card at double text](phone-short-route-card-large.png)
- [Equip action in the short enlarged Bag](bag-gear-short-200.png)
- [Drag cue in the narrow enlarged Bag](bag-drag-cue-phone-200.png)
- [Archive chest unlock on a phone](archive-chest-phone-fixture.png)
- [Combat and map hint on a narrow phone at double text](phone-combat-large.png)
- [Combat and map hint in short landscape at double text](short-combat-large.png)
- [Sunroom visit action at doubled text](home-sunroom-phone-200-fixture.png)
- [Lodge visit action and arrival note](home-lodge-phone-fixture.png)

The first-depot, Registry and 2K captures use ordinary local browser practice. The standalone Route card, Stores, Archive, Collector and enlarged combat samples intercept fictional positions or encounter phases to make the artwork and layout comparable. The images labeled connected use the real disposable service and scripted ordinary game actions. The Bag samples seed fictional carried items in browser practice. The home captures use intercepted authorized fictional visitor snapshots. The final narrow Sunroom capture shows the household name, room sign, and notebook action together at doubled text. Terra 6.1 reviewed desktop, narrow phone and short landscape frames. The [physical-device player review](PLAYTEST.md) is pending.

## Hosted acceptance and costs

This work triggered zero hosted runs and zero hosted runner minutes. Exact successful PR #108 and draft #109 heads remain in sequence before later candidates. The [PR #108 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854) used 49.9 summed runner-minutes and the [PR #109 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) used 51.0 on standard public Ubuntu. Browser test bodies accounted for about 43 and 44 minutes. The repeated builds took two to four seconds each. PR #109’s longest browser test step was 16m 20s, versus 13m 39s for its shortest. The final local samples put Lower Pumpworks at 190 seconds, upper Pumpworks at 152 seconds and Mossbank at 143 seconds. Inspect path and fixture timing in those files before considering job balancing. Keep the full database and three browser groups and the exact merge checks.
