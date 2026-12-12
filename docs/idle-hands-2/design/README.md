Current099independent [café hospitality study](CAFE_HOSPITALITY_STUDY.md) and [accepted090coverage audit](CURRENT_RUNTIME_COVERAGE.md) distinguish optional design from current gameplay. Future herbs/food remain unimplemented/unpriced; no runtime alias or economy is introduced.

# A living town, built one useful layer at a time

IH2-054 design package, 2026-11-10. **Design candidates, not implemented features.** The design was recorded against the IH2-051 neighborhood. The design package itself adds no regions, combat, chat, purchases, real accounts or hosting. IH2-052/053 now implement their bounded home/teaching/return and timed bridge/trail slices; see CURRENT_SESSION and exact task evidence, rather than treating every candidate as shipped.

## Read the design

- [Owner direction and decision boundaries](OWNER_DIRECTIONS.md)
- [World and systems design](WORLD_AND_SYSTEMS_DESIGN.md): opening, homes, construction, exploration, combat/recovery and social contracts
- [World atlas](WORLD_CONCEPT.svg) and [regional design](WORLD_AND_SYSTEMS_DESIGN.md#world-structure-one-route-before-five-cities) show the candidate connections and Hidden Valley. The [dated region data](REGION_PLAN.json) pairs with the original design catalog for the historical study checks.
- [Bellwether Quay’s first outing](BELLWETHER_QUAY_FIRST_OUTING.md) proposes one safe coastal loop, separately earned chart and shared ferry opening after the current neighborhood.
- [Item/art production plan](ASSET_PRODUCTION_PLAN.md) and [candidate content catalog](CONTENT_CATALOG.json): current gaps, production batches and required representations
- [Phone storyboards](PHONE_STORYBOARDS.svg): proposed interaction, not gameplay screenshots
- [Pacing experiment](PACING_EXPERIMENT.md): assumptions, spending, cohorts, construction and recovery tradeoffs
- [Approved office teaser](../../marketing/idle-hands-2-development-teaser-v2.png), [creation brief](../../marketing/teaser-creation-brief.txt) and [provenance](../../marketing/teaser-provenance.json)

The map and storyboards explain the direction; they are not a substitute for art in every shipped item or a proof that a phone can render a future region at target frame rate. The teaser is a more polished, aspirational illustration. Its perspective/detail do not silently replace the accepted runtime camera or asset contracts.

## The daily loop

Return to a bed or workshop, see what finished, choose one useful personal goal, help a neighbor, and decide whether to explore. Gather, cook or craft; improve a home or contribute to a public project; queue something worth returning for. A short visit must leave a clear result. A longer visit offers more exploration and choices, without infinite click income or multiplying every production bonus.

Town creation and home ownership remain useful without mandatory combat. Wilderness and dungeons add optional risk, materials, stories and decoration. Chat, gifts, buffs and reversible jokes connect the same people across these activities. Permanent creative work stays outside corpse loot and weekly score rollover. The [Lower Pumpworks dungeon plan](WORLD_AND_SYSTEMS_DESIGN.md#lower-pumpworks-dungeon) maps the first deeper outing, including side routes, chests and an optional boss.

## What the next implementation actually includes

**IH2-052:** one physical starter-home/visitor path, one persistent expansion/decorating step, an honest return summary and a bounded first-kit teaching path. Use the art audit and pacing findings to make those choices concrete. Do not implement the whole candidate catalog as part of that task.

**IH2-053:** one useful restored trail, authored resident reactions, three deterministic personal discoveries and a permanent home pennant. New funding starts one fixed six-real-hour bridge construction deadline; versioned authority and migration preserve already-open bridges. Paid newcomer upkeep remains available; no new resource/recipe or combat/chat economy. Exact checks/CI are recorded in its evidence and PR closeout.

**IH2-050:** prove the first neighborhood together before expanding. Current limited claims and device/load gaps remain in the evidence; a design diagram does not close them.

After that gate, select one expansion slice at a time: one wood distinction/tool/recipe family; one garden/food service; verified-identity town chat and help; a small optional PvE outing; then corpse recovery and a first dungeon. Further settlements and extra housing locations follow measured travel/content needs. These are candidate sequencing decisions, not newly completed tasks or promised dates. Private messages wait for real participant authorization and privacy tests, not merely a hidden UI tab.

## Production rules across systems

| Concern | Contract |
|---|---|
| Progress and time | Server timestamps/receipts own jobs, construction, buffs, damage, death and recovery. The 48-minute cosmetic day never changes these timers. |
| Movement and doors | Preserve collision-safe movement, input focus and acknowledged source/arrival checkpoints. Cosmetic door animations cannot authorize entry. |
| Items and identity | Separate item definitions, owned instances/stacks, equipped slots and placed property. Finishes keep silhouette/material identity; validate catalog migrations. |
| Personal and public work | Distinct ownership/permissions, clear spending and retry receipts; no unilateral demolition or gifts from another player's stock. |
| Chat | Explicit audience, verified sender and server time. Town speech may have a visible bubble; private messages never become public bubbles. |
| Friendly mischief | Consent controls, cooldowns and recovery; persistent houses, rare items and days of progress remain protected. Disable nuisance effects around recovery/danger if needed. |
| Art | Every shipped content entry needs the representations its verbs require. A label, generic glyph or reuse hint is a tracked gap, not final item art. |
| Evidence | Design simulation is not a runtime implementation or live retention forecast. Emulated phones are not physical devices. |

## Platform and backend direction

Keep the proven browser/Phaser/TypeScript foundation. Design phone controls first and add installable-web-app behavior after the core loop is stable. Optional packaged mobile clients can share the same account/world backend; packaging alone does not improve server authority, rendering or database load.

The current local Node/PostgreSQL service and fictional identities are a proof boundary, not deployed authentication. Choose hosted services after the cost, permissions, backup and concurrency gate. A future authoritative combat process may have different realtime needs from asynchronous jobs; measure one encounter before committing to a long-lived hosting architecture. No new paid services, app-store accounts or cloud resources are authorized by this design package.

The browser/PWA recommendation was researched on 2026-11-10: [MDN installation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing), [Capacitor](https://capacitorjs.com/docs), [Apple distribution](https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases/). It is a staged agent recommendation, not a claim that the current prototype already installs or that native distribution is configured.

## Decisions that remain genuinely open

The corpse window is provisionally 30 real minutes for experimentation. Equipped-item drops, expiry loss versus infirmary recovery, downtime grace and repeated-death handling must be settled explicitly before combat release. The simulation compares consequences; it cannot decide player tolerance.

World/city names, region layout, item prices, project waits, drop probabilities, buff strength, chat-history retention and additional-property limits are reversible design defaults. No permanent-loss rule or regional economy is finalized by a picture or a number in a candidate catalog.

First evaluate the design model, then the prototype, then real phones and a realistic shared workload. Keep the next executable task and actual acceptance in [the roadmap](../ROADMAP.json).

November11 owner refinement: [ACTIVITY_DEPTH](../ACTIVITY_DEPTH.md) audits long-job gaps, compares four developer-described game loops, and stages useful solo/cooperative/creative activities. Humor and visible acquired/equipped identity are core. The062sketchbook is a small local collection chapter, not implemented gardening, shops or public trophy display.

[Starter garden candidate](GARDEN_LOOP.md), IH2-064: two crops, independent rented beds/produce stacks, recoverable seeds, base practice plus a rested bonus, solo/cooperative requests and chosen visual expression. Thirty-six analytical cohorts expose capacity and activity gaps. [Growth concept](GARDEN_GROWTH_CONCEPT.svg) and [phone concept](GARDEN_PHONE_CONCEPT.svg) are original static studies, not implemented garden screens. IH2-065 is the next bounded runtime slice.

[Actual starter garden runtime](../GARDEN_RUNTIME.md) tracks065separately from the historical064concepts: private beds, bound seeds, held harvests, finite marker/errand choices and owner-labelled public registry. The48entry candidate catalog still describes future herb/home-garden items; it does not falsely mark those broader families implemented. Runtime art/command mappings are in065evidence.

## Current066depth audit

[Actual runtime coverage](CURRENT_RUNTIME_COVERAGE.md) dates the48candidatecatalog against accepted065, including home icons/garden art and remaining equipped/tool gaps. [Woodland family](WOODLAND_FAMILY.md) selects a modelled pine/saw/easel/produce-service family with retained-item opt-in town help. It remains non-executable design;067owns its implementation. [Evidence](../../evidence/IH2-066/REPORT.md) separates real agent inputs, elapsed fixtures and analytical schedules.

[IH2-067 integrated working contract](../CARPENTRY_RUNTIME.md) maps the new pine/saw/easel/hamper/noticeboard family and256original equipped/action frames. It is distinct from the48-entry broader candidate catalog; source acceptance is pending in067evidence, and no living-tree chopping or new region is implied.

## First neighborhood commission candidate

[The Post Must Go Somewhere](NEIGHBORHOOD_COMMISSION.md), IH2-069: addressed NPC handovers while work waits, a free private route card/plan and optional unique letterbox. [Standalone design study](../../evidence/IH2-069/concept/index.html), [original candidate art](../../evidence/IH2-069/concept/art-coverage.svg), [model and limits](../../evidence/IH2-069/commission-model.json). These14studies extend the dated48entrycatalog; they do not add runtime IDs, prices, ownership, a quest board or human messaging. The actual068game still contains144originalSVGs/159buildfiles. See CURRENT_SESSION for design/source acceptance and the later bounded implementation gate.

[IH2-071 working runtime](../COMMISSION_RUNTIME.md) promotes the accepted commission design into strict saved NPC handovers and one physical letterbox with explicit paid sinks, free motifs and deliberate display. It remains a candidate until exact-head CI/artifact/source acceptance; it does not implement human messaging or the broader future catalog.


[Ordinary collection action art study](ORDINARY_GATHERING_STUDY.md): IH2-077candidate-only Aster poses/three handprops and review gallery. No runtime integration or all-rig coverage; exact acceptance in077evidence.


[Remaining collection art family](ORDINARY_GATHERING_FAMILY.md): accepted standalone078; preserve Aster pixels, cover the remaining3rigs, then choose a separate observed modal/receipt integration contract.

[Visible confirmed collection receipt](COLLECTION_RECEIPT_VISIBILITY.md): accepted079separate design/prototype; audit intent/retry provenance, reserve visible modal art and held controls before any runtime promotion. Includes observed CIheadroom preflight.

[Actual collection receipt integration](COLLECTION_RECEIPT_RUNTIME.md): accepted081actual local/shared game; locked original grant metadata, exact transport/retry/presentation scope and truthful local persistence before runtime promotion.

[Returning-player activity notebook](../../evidence/IH2-082/PLAN.md):082working integration connects existing workbench/rack/crops, without a new economy or automatic claims. Acceptance remains in its evidence.

[Illustrated bag](../../evidence/IH2-083/PLAN.md): accepted083 presents existing held items as original illustrations with quantity badges, distinguishing unplaced furniture from owned/displayed/equipped items. It adds no capacity, economy or automatic craft collection; exact verification is in083evidence.

[Separate personal tools](../../evidence/IH2-084/PLAN.md): accepted084 separates Bag belongings/arrangement from Journal goals/work/progress under the owner’s RPG/MMO-lite direction. Exact source, UX/CI/native validation and boundaries in084evidence.

## November12 first-city expansion

[Ledgerwick capacity/layout, addressed homes, menu clarity and staged implementation](FIRST_CITY_LAYOUT.md) is the current owner-directed expansion plan.087blueprint is design only;088physical streets/doors,089crafting clarity and090residential art/life require separate acceptance.

## Next craft-menu clarity target

[CRAFT_MENU_AUDIT](CRAFT_MENU_AUDIT.md) records bounded model observations on accepted088local UI, without timed/shared/physical-device acceptance. [PINE_WORKSHOP_CLARITY](PINE_WORKSHOP_CLARITY.md) scopes queued091task-first Nella/rack work. Garden cost/time/yield consolidation is a later target; neither is implemented by these design notes.


[First serving gesture](SERVING_GESTURE_STUDY.md): IH2-100 is an independent Aster-only original art study. Bounded720ms replay, exact feet/final idle, native pixel/phone checks and Terra refinement; no café/action/reward integration. Source acceptance remains held. The next usability priority is the count-key ambiguity recorded in101PLAN.


[Coherent source102](../../evidence/IH2-102/REPORT.md) retains all original study inputs/checks and current UI without changing game bytes. [Café authority contract](CAFE_AUTHORITY_CONTRACT.md),103, is a read-only source-grounded next-step design: one-save local projection/staged Café commit, atomic shared transaction, exact migration/cached-writer gates and concise UI. It implements none of those changes.104is a pure candidate module outside live entrypoints, not a partial public feature.

- [104 pure café candidate evidence](../../evidence/IH2-104/REPORT.md): strict serializable debit/reward/migration proofs outside live registration; persistence and coherent counter UI remain later work.

- [106 original serving family and teapot kit](../../evidence/IH2-106/REPORT.md):80cells/four rigs and separate icon/world art, locally reviewed only; no live handover or reward integration.


- [Varied home sizes, yards and purchasable layouts](HOUSE_VARIETY_AND_YARDS.md): November13owner direction, persistent creative rights, meaningful added features and a staged future implementation plan. Not playable purchases.


## November17 — current next gameplay proof

[118guidance plan](../../evidence/IH2-118/PLAN.md) addresses two reproduced usability faults. [119playable outing brief](../../evidence/IH2-119/PLAN.md) selects the next bounded content prototype. The immutable [active-play audit](https://github.com/dadbod87/idle-hands-2/blob/a4f5ed8f9368139812adaab4c0b0357101c279c3/docs/idle-hands-2/design/ACTIVE_PLAY_REVIEW.md) and [outing integration contract](https://github.com/dadbod87/idle-hands-2/blob/9cc9c52a94eb0928bcc148b146da6899039540c3/docs/idle-hands-2/design/OUTING_INTEGRATION_CONTRACT.md) remain design evidence, not implemented reward/skill/cooperation systems. Source acceptance of homes is recorded in117; actual119work starts only after118acceptance.

[Original place-music audition study](../../evidence/IH2-129/REPORT.md), IH2-129: three independent original scores/six accents and a file-openable quiet-by-default listening page. Candidate source acceptance is tracked in129evidence; no UO assets or game audio integration is implied.

[Earned adventurer attributes](ADVENTURER_ATTRIBUTES.md) tracks the proposed Strength, Dexterity and Intelligence system and the order for testing it.

[Field armor condition](FIELD_ARMOR_CONDITION.md) tracks wear, declining repair ceilings, and replacements as a proposed crafting loop.

[Gear, wardrobe and home depth from the Second Age era](SECOND_AGE_ITEM_DEPTH.md) records the original item families, phased catalog targets, wardrobe compatibility, confirmed acquisition routes, and the first real layering trial. The [first-arc item roster](FIRST_ARC_ITEM_ROUTES.md) marks which acquisition routes are playable, which are in review, and which are design studies.

## December 11 · builds and rewards

[How a find changes the next trip](BUILD_AND_LOOT.md) ties the current locker choices to equipment comparisons, skill practice and proposed reversible fittings. The proposed fittings and apron pockets remain design experiments.
