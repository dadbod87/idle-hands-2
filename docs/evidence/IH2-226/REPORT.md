# December 2 playable polish review

The [combined town and Pumpworks checkpoint](https://github.com/dadbod87/idle-hands-2/commit/55302f4b4724aa6d412c176e1d899a96c17e47f3) is on `feat/lower-fight-weapon-practice`. The [Bag follow-up](https://github.com/dadbod87/idle-hands-2/commit/671da78bed41df4e913a77ac5da68821312c04b6) is on `fix/bag-gear-action-visibility`. The [phone combat checkpoint](https://github.com/dadbod87/idle-hands-2/commit/cc37f0ea17450c61fcd74b056db6e48d3110f05e) adds chamber-aware cues and steady controls. The [first fully verified combined candidate](https://github.com/dadbod87/idle-hands-2/commit/265edbc7f53387d8d65f8c4c4e6ba3d8a184fd5a) is on `fix/home-large-text-identity`. It includes the named home actions, a compact enlarged-text home plaque, and the resident-note checks. This branch holds the review materials.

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
| Build, roadmap, design and pinned skills | Passed on the combined source |
| Earlier combined checkpoint | 321 browser cases passed on `fa80eba`. All 690 domain/database checks and an actual restart passed |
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

## Follow-up for the smallest dungeon views

The [compact camera source](https://github.com/dadbod87/idle-hands-2/commit/14236eea77100d587e13857aaea1d7a2f3627fad) and [staff control follow-up](https://github.com/dadbod87/idle-hands-2/commit/63f0e14df99aa9deed8b395a5f2db68ba20d3d03) are separate local review checkpoints above the fully verified source. At a short playfield height the game pulls the view back and gives tall figures headroom while retaining the size of floor labels. The camera scale is fixed through a combat phase. A four-button Staff row sizes all action captions to their tap targets.

| Matched visible vertical span of the warning in Chrome | Prior | Compact |
| --- | --- | --- |
| 320 × 640 at double text | 71% | 97% |
| 320 × 640 at double text with Staff | 64% | 87% |
| 844 × 390 at double text | 80% | 100% |

These measurements project the same authored pressure ring at the same fictional encounter and player positions into the canvas. They measure a vertical span, not the circle’s area or every possible camera approach. The player and foe are smaller in the widened view. The tightest Staff view can still crop the ring’s upper edge. A real physical-phone check remains pending.

The fixture cases all passed in Chrome and WebKit with 14 total layout cases, seven in each browser. They include checks for stable action positions, stable zoom across cues, and the four Staff captions inside 44-pixel-high touch targets. On the exact camera checkpoint, all nine connected Pumpworks cases passed. The Collector journey tapped to the intended walkway at doubled text, then returned to ordinary scale for the encounter. All 691 domain and database cases and a disposable restart passed on each exact checkpoint. Two supplemental Chrome and WebKit cases use an intercepted resident, position and lower-floor response to verify touch destinations after rotating portrait to landscape and back. Places opens and closes without changing the camera. The camera checkpoint recorded 321 passes across its three groups, with 102, 104 and 115 passes and a phone workshop walk timeout in group one. That case began at 11:36:47 Pacific and macOS entered a 44-second clamshell sleep at 11:36:52. The exact case passed on an isolated replay with the original timeout, navigation and assertions. The first group retains its failure record. The exact Staff checkpoint passed nine connected journeys, then all 322 unique browser checks with zero failures, skips or duplicates.

An additional comparison approaches the pressure ring from eight directions with Staff equipped at double text. In narrow portrait Chrome, the visible vertical span ranged from 44–70% before and 45–86% after. In short landscape it ranged from 53–88% before and 57–98% after. WebKit showed comparable ranges. The widened view included the Collector’s health-bar position from five of the eight directions per layout and browser, up from three. Every sampled radial safe destination stayed onscreen and all 32 actual taps per revision reached their mark after the canvas settled. The synthetic warnings stayed fixed. This checks the geometry of an escape route and leaves real reaction time to physical playtesting. [Approach measurements](compact-approach-geometry.json)

- [Prior 320px portrait at doubled text](compact-phone-before-fixture.png)
- [Widened 320px portrait at doubled text](compact-phone-after-fixture.png)
- [Staff Ward and four actions at doubled text](compact-phone-staff-fixture.png)
- [Widened short landscape at doubled text](compact-landscape-fixture.png)
- [Connected Wheelhouse view after a compact tap](compact-wheelhouse-connected.png)

## Readable foe poses

The [foe-art checkpoint](https://github.com/dadbod87/idle-hands-2/commit/679e7a96deedf0e78b6b8b4064fa601b8af73ef3) gives the Valve crawler a bronze sweep rake. The Collector dips and leans before a lunge, shows open side vents before a pressure burst and exposes a brass valve during its opening. Stationary directional poses also appear with reduced motion. No collision, attack footprint, enemy timer or award changed.

The matched browser comparison intercepts fictional starting positions and confirmed phases. The cases use the actual allowed sequences for each foe. The Crawler sweeps, and the Collector lunges or builds pressure. Desktop, 320 × 640 double text and 844 × 390 double text with reduced motion each passed in Chrome and WebKit. Camera and enemy positions held through each comparison. Terra found the Collector cues recognizable, and a raised rake clearer in the narrow views without crossing the crawler’s health bar. The rake remains small at that size and the marked fan is the strongest guide. The screenshots hold the stages still. The separate connected tests use normal timing. The exact artwork checkpoint also passed all 691 domain and database checks and a disposable PostgreSQL restart.

- [Crawler sweep before artwork on a narrow phone](crawler-sweep-before-fixture.png)
- [Bronze rake on a narrow phone](crawler-sweep-phone-fixture.png)
- [Crawler sweep in short landscape with reduced motion](crawler-sweep-landscape-fixture.png)
- [Collector lunge on a narrow phone](collector-lunge-phone-fixture.png)
- [Collector pressure vents on a narrow phone](collector-pressure-phone-fixture.png)
- [Collector’s exposed valve on desktop](collector-opening-desktop-fixture.png)
- [Connected Collector pressure in the integrated build](collector-pressure-connected.png)
- [Connected crawler sweep in the integrated build](crawler-sweep-connected.png)
- [Connected Staff controls at double text](staff-controls-connected.png)

## Connected town roads

The [integrated road and combat source](https://github.com/dadbod87/idle-hands-2/commit/69c200ddd1bf193d1294aee38aa587a0bec8097f) draws the verges for the whole road network, then paints the road surfaces over the join. The old internal outlines are gone. The square and the main street have worn stone setts. The north lanes use gravel, and the orchard and meadow are quieter dirt paths with bends. The Registry trail leads around the welcome bed. The new surfaces leave movement, destinations and the river bounds intact.

Terra 6.1 compared the actual wide, narrow and short landscape captures. The paving reads clearly, with more subtle gravel and dirt differences along their edges and in the grain. The welcome bed stays outside the path. The existing Field Notes can require scrolling at large text on a very short display. The terrain images come from fresh offline browser profiles, with seeded starting positions for specific Junction and Registry views and cosmetic daylight forced. The 4K captures are resized for this gallery.

Ten focused Chrome and WebKit cases passed on the current artwork, covering the 4K overview, main crossing, market turn, orchard and Registry. Direct taps and clicks in four layouts reached their intended positions and survived reload, with no API calls or workshop progress changes. In the sampled main junction, the old border filled 50 of 50 rows in a single dark column. The revised peak was seven rows in both engines. The added regular 4K regression passed on the new artwork and failed on the previous build at that exact seam before travel. The first implementation replaced a dated background used by archived studies, which failed their byte-exact checks. The playable scene now loads its own terrain plate, and the archived background and generator retain their original bytes. All 31 tests in the affected study files passed. The final scene also passed a held-terrain startup test with a fictional intercepted resident, plus the 4K junction and travel check. The exact integrated source passed 691 domain and database checks with zero skips and an actual disposable PostgreSQL restart. The full browser gate is batched on the later water source.

- [Wide town before](town-roads-wide-before.png)
- [Wide town with joined roads and varied surfaces](town-roads-wide-after.png)
- [Phone intersection before](town-roads-junction-before.png)
- [Phone intersection after](town-roads-junction-after.png)
- [Market turn in short landscape at doubled text](town-roads-market-short.png)
- [Orchard dirt crossing](town-roads-orchard.png)
- [Registry and the path past the welcome bed](town-roads-registry.png)

## Living town water

The [final integrated source](https://github.com/dadbod87/idle-hands-2/commit/3a7df8512a854fdeed5734a613992cf70614df2b) adds the new Ledgerwick river and pond artwork above the roads and dungeon changes. The river has layered banks, a clay shelf and narrow highlights that move downstream against the fixed world, with the original bridge in place. Shallow and deep regions give each pond a different composition. The orchard pond is clearer and blue-green. Founders’ pond has denser reeds, lilies and slower ripples. Its shallow water was made more blue-green after Terra found it blended with grass at phone scale. Town obstacles and fishing controls keep their existing rules.

The focused water comparison passed twelve Chrome and WebKit cases. It covered wide town, each pond at phone scale, the riverbank and reduced-motion night in short landscape. Safe bank taps restored their points after reload, and deliberate northbound movement stopped at the old river barrier. The checks observed moving current when enabled and a static night scene with reduced motion. These images use seeded offline viewpoints and cosmetic time only. The wide images are resized from 4K. The tests made no API calls or progress changes.

Four regular town-life cases passed, including native journeys from the ordinary starting square and the reduced-motion and hidden-page checks. The Riverwalk survey passed across desktop, phone and short landscape while checking the float, return and unchanged progress. The exact integrated source passed all 691 domain and database tests and a real disposable PostgreSQL restart with zero skips. Build and plan checks also passed. All nine connected Lower Pumpworks journeys passed on the same source, including the Staff controls, Collector and crawler. The complete browser suite passed on the same clean commit. All 322 unique cases passed across groups of 103, 104 and 115, with zero failures, skips, retries or duplicates. [Browser check evidence](final-browser-checks.json)

Both the road-only and the integrated water builds kept the canvas and navigation inside the viewport in matched cold Chrome views at 2560 × 1440, 3840 × 2160, 320 × 640 and 844 × 390. There were no callbacks over 50 ms during four seconds of walking per layout, and p95 browser callback intervals were 16.7–16.8 ms. The integrated sample transferred 729,923 static bytes per context versus 729,284 with roads alone. These are local browser callback and transfer observations. Frame presentation and physical-phone performance remain separate checks.

- [Wide water before](town-water-wide-before.png)
- [Wide water after](town-water-wide-after.png)
- [Riverbank and original bridge on a phone](town-water-river-phone.png)
- [Orchard pond on a phone](town-water-orchard-phone.png)
- [Founders’ pond on desktop](town-water-founders.png)
- [Founders’ pond on a narrow phone](town-water-founders-phone.png)
- [Short night view with reduced motion](town-water-river-night.png)

## Hosted acceptance and costs

This work triggered zero hosted runs and zero hosted runner minutes. Exact successful PR #108 and draft #109 heads remain in sequence before later candidates. The [PR #108 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854) used 49.9 summed runner-minutes and the [PR #109 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) used 51.0 on standard public Ubuntu. Browser test bodies accounted for about 43 and 44 minutes. The repeated builds took two to four seconds each. PR #109’s longest browser test step was 16m 20s, versus 13m 39s for its shortest. The final local suite put Lower Pumpworks at about 191 seconds, upper Pumpworks at 153 seconds and Mossbank at 144 seconds. Inspect path and fixture timing in those files before considering job balancing. Keep the full database and three browser groups and the exact merge checks.
