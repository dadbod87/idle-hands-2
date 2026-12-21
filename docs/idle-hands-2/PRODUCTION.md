# Idle Hands II · production checklist

December 12, 2026 · Working on the Company of Ten branch. [Browser evidence and runbook](../evidence/company/README.md) · [Detailed task history](ROADMAP.json) · [December scope](DECEMBER_PLAYABILITY.md) · [Design references](DEEP_SYSTEMS_PLAN.md)

**Goal** — Ten friends can share one persistent world from a browser. A ten-minute visit can finish something worthwhile. A long evening can uncover a secret, finish a difficult encounter or change a neighborhood. Three months later there should still be a place to discover, a skill to master and a project worth inviting friends to see.

## Design direction

Take the daily rhythm and neighbor relationships of Stardew Valley, the idea of tending a strange supernatural garden, the trade and housing freedom of Ultima Online, and the build choices and exciting finds of Diablo IV and Path of Exile 2 as inspiration. Give Ledgerwick its own places, stories, items and rules. Each substantial addition should connect at least two activities.

A first example is the keeper’s garden. Plant at a grave, turn its flower into a light at the workshop, then return with new blooms to uncover lost stories. A later chapter can make the drowned path physically crossable, recover a seed from a submerged ruin and let a gardener grow a new variant for another player. Prefer rewards that unlock choices and change the world. Never punish a player for taking time off.

## How to use this list

Start each session with the first unfinished release gate. Fix lost progress, unfair rewards, broken routes and unreadable controls before adding content. When a real timer is running, choose independent art, content or testing from the same milestone. Keep one playable branch. A checked item means the stated behavior has evidence at the stated scope. Leave anything broader unchecked. Each numbered reference expands to an IH2 task in ROADMAP.json with its own acceptance tests. Preserve historical task status until reviewed.

When finishing a task, record the branch or revision, test, save state and evidence in the section or linked handoff. Add newly discovered work under the section that owns it. Reopen a check if it regresses. Review all remaining tasks after each playtest. Run `node tools/check-production.mjs` to catch missing references and count checks by section. Counts measure checklist coverage, never percentage of the game finished.

## Release gates

| Gate | What players get | Exit test |
| --- | --- | --- |
| A · December private candidate | One dependable online town, onboarding, a shared repair, useful workshop, exploration, housing and a repeatable outing | Ten concurrent browsers, fresh and advanced saves, no lost work, stuck players or duplicated rewards. Two newcomers play unaided. |
| B · Closed group | An invitation URL, cross-device continuity, support, first endgame cycle | Rehearse a restore, update and rollback. Run a real seven-day group pilot on the candidate. |
| C · Season one | Three distinctive regions, multiple viable trades and builds, a campaign ending and long projects | Observe real week 4, 8 and 12 returns. Measure content exhaustion separately for explorers, makers and combat players. |
| D · Wider release | Stable operations, accessible controls, polished presentation, balanced economy and sustainable updates | Pass launch review, rights audit, capacity limits and support rehearsal. Decide separately whether to open beyond the ten. |

**Next work in order** — Have real players build the bridge from unprepared inventories. Prove cross-device inventory and recovery. Integrate the first riverbank transformation into the walkable town. Run the private pilot after the hosting gate.

## A1 · Accounts, multiplayer and recovery

Related IH2 tasks 070, 211, 216, 225, 247.

- [x] Register ten original residents with individual passwords and appearances. Each of ten Chrome contexts receives nine distinct peers. See [company evidence](../evidence/company/README.md).
- [x] Refuse an eleventh registration, wrong password and practice identity. Sign out, reject the old cookie and recover the same chart in another browser after host restart. See [company evidence](../evidence/company/README.md).
- [x] Reject a wrong invite before enrollment, case variations of existing names, anonymous charts and practice roster access. See [registration test](../../tools/check-company.mjs).
- [x] Race two registrations for the final seat. Refuse a replaced login and a session older than 24 hours. See [concurrency proof](../evidence/company/README.md).
- [x] Recover after a disconnect between enrollment and the first town snapshot. [Local recovery test](../../tools/check-arrival-recovery.mjs) verifies one seat, the original character and one guided arrival.
- [ ] Keep practice profiles and solo saves separate. Check a shared computer, two tabs, two devices and a browser with no previous storage.
- [ ] Verify inventory, currency, equipped gear, quest state, construction deadlines, housing and map on a fresh device after full database restart.
- [ ] Resume from a safe checkpoint after a crash during crafting, combat, trade or travel. Repeat every interrupted command without a second charge.
- [ ] Run ten players for two hours moving, chatting, crafting, fighting, disconnecting and returning. Record delays, dropped connections, memory and database load.
- [ ] Provide host tools for password recovery, seat retirement, invite rotation and blocking an abusive account. Never silently delete a character.

## A2 · Arrival, story and instruction

- [x] Present the ferry story, choose one of four looks, name the resident and walk to a first clue. See [company evidence](../evidence/company/README.md).
- [x] Spawn ten characters in ten clear spots and mark the local player with a gold ring. See [town square](../evidence/company/arrivals.png).
- [x] Add a gold local marker, [face-aware name placement](../../tests/resident-labels.test.ts) and indicators for nearby offscreen travelers. Verify with a browser and nine simulated neighbors.
- [ ] Ask ten people to identify their characters on arrival. Check the longest names, busy depot signs, narrow phones and group waves.
- [x] Guide a character through three depots, five-second first craft, collection and furnishing placement. Reload their workshop on a fresh browser. See [lesson](../evidence/company/README.md).
- [ ] Teach walking, interaction, gathering, crafting, equipping, selling and contribution through one useful delivery. Check actual actions before advancing.
- [ ] Let returning players skip explanations, replay instructions and resume any interrupted step without sacrificing the reward.
- [ ] Introduce attack timing, avoidance, recovery and retreat in a forgiving encounter with a clear return route.
- [ ] Give two new players fifteen minutes each without hints. Both should complete a useful task and explain where to go next.

## A3 · Map, navigation and exploration

Related IH2 tasks 206, 229, 230, 232.

- [x] Reveal sectors only near accepted movement, retain dark outlined territory and persist discoveries per account. See [company evidence](../evidence/company/README.md).
- [x] Check selection, fog secrecy and all 210 directed routes between 15 [Atlas destinations](../../tests/atlas-route.test.ts).
- [x] Confirm [every sector is reachable from arrival](../../tests/ledgerwick-survey.test.ts), unlock 12 illustrated survey prints from earlier exploration and outline a missing sector without revealing its terrain.
- [x] Pin an unknown sector from the print book, follow a compass and clear the bearing on accepted movement. [Chrome walk from the lily pond to Market Shelter](handoffs/2026-12-12-pursuit.md) and [survey checks](../../tests/ledgerwick-survey.test.ts).
- [x] Match the map arrow and text to the traveler’s facing. Reserve label space around the player, selected gap and other place names. [Route tests](../../tests/atlas-route.test.ts)
- [ ] Check landmark selection, zoom, keyboard and touch on physical screens. Verify guided walking, secret paths and locked doors in the browser.
- [ ] Extend charts to Inkwood, Mossbank, the valley, underground floors and neighborhood districts. Separate terrain knowledge from temporary party markers.
- [ ] Give every route a walking option, cancel control, accessible text directions and an explanation for locked passages.
- [ ] Walk every transition both ways with a fresh and advanced save. Check no blank edge, impassable spawn, unintended shortcut or stranded character.
- [ ] Reward exploration with field notes, named vistas, optional treasure clues and souvenir displays. Give a clue for the last missed landmark.

## A4 · Character art, motion and equipment

Related IH2 tasks 219, 222, 236, 239, 244, 245.

- [ ] Make the player readable against every terrain and weather condition. Check four directions, idle, turn, run and stop with ten people nearby.
- [ ] Set a consistent silhouette, palette, outlines, light direction, contact shadow and scale across every character, animal and monster.
- [ ] Animate pack sway, straps and hand contact. Check hair, hat, coat, apron, gloves, trousers, tools and cape for clipping on every rig.
- [ ] Show matching outfit and worn condition in world, character sheet, peer inspection and previews before purchase. Preserve cosmetics after reconnect.
- [x] Offer mixable Wizard, Warrior and Crafter town looks. Show the selection in the Bag and to other residents. [Wardrobe checks](../../tests/traveler-style.test.ts)
- [x] Save individual headwear and garment dyes, restore original finishes, and verify a private dye collection across a restart. See [dye checks](../../tests/traveler-style.test.ts).
- [ ] Offer independent hair, complexion, outfit colors and earned embellishments. Let players change appearance without losing history or gear.
- [ ] Review harvesting, carrying, sewing, smithing, fishing, planting, waving, injury and rest animations at normal and reduced motion.

- [x] Verify three earned pack pins across four traveler builds and directions, including stationary promotions, walking and hidden capes in [pack tests](../../tests/pack-pins.test.ts). Check late arrivals in [mill tests](../../tests/river-mill.test.ts).

## A5 · Environment art and a living town

- [ ] Replace repeated empty grass with authored edges, worn shortcuts, flower patches, working yards and region-specific materials. Preserve walkable cues.
- [x] Make both Ledgerwick ponds react to walkers. Discover either bank first, restore both marks on login and show the earned copper fish on the pack. [Two-client check](../../tools/check-pond-charms.mjs)
- [ ] Draw distinct river current, pond reflections, shore reeds and wet stones. Align transitions and occlusion at bridges, trees, walls and doorways.
- [ ] Give each district a skyline, landmark and lighting palette. Compare actual gameplay at morning, noon, rain, dusk and night.
- [ ] Let footfalls disturb leaves, puddles and birds. Have residents notice arrivals, relevant equipment, local repairs and returning neighbors.
- [ ] Schedule merchants, couriers, animals, chimney smoke and window lights. Keep core services available outside workplace hours.
- [ ] Show scaffolds, deliveries, crews and finished services in the playable scene. Verify collision, map and interaction zones at every stage.
- [ ] Capture before and after from the same walkable camera. Label activity panels, standalone studies and simulated states separately.

- [x] Verify Stormhart with ten HTTP clients, session restarts, separate rewards and ten live streams. Check [local results and limitations](../evidence/company/Stormhart.md).
- [ ] Walk from the ferry to South meadow with two independent devices. Confirm weather, sound and reward presentation after rejoining.

## A6 · Crafting, gathering and useful work

Related IH2 tasks 205, 207, 209, 212, 214, 218.

- [x] Plant a personal grave bloom, refuse early collection, resolve two simultaneous harvests once, craft a lantern and light the first crossing in a controlled-time browser test. See [garden](../evidence/company/README.md).
- [x] Reconnect to PostgreSQL after 45 real minutes, authenticate and verify one successful cut from two requests. See [elapsed result](../evidence/company/README.md).
- [x] Confirm one harvest after a disconnect, 45 real minutes, two game-server restarts and competing cuts. See [garden return](../evidence/company/README.md).
- [x] Unlock the Drowned Path after three memories. Verify all 189 position and bell states, the reusable tide lily seed and two-flower harvest in [local rule tests](../../tests/company-garden.test.ts).
- [x] Test three repeatable pond layouts, one-bloom entry, best route records and earned lantern glass across 434 additional [puzzle states](../../tests/company-garden.test.ts).
- [ ] Complete the pond, vault and lily route on desktop and phone. Verify saved seed lineage, audio and control placement on the rendered game.
- [ ] Trace every recipe from renewable source to tool, station, time, yield, use and sale. Remove resource loops that trap a player with no money.
- [ ] Give carpentry, tailoring, cooking, gardening, fishing and metalwork a starter product, specialization, social demand and mastery reward each.
- [ ] Show recipe previews, missing material sources, storage destination, timers, cancel rules and accurate settlement receipts.
- [ ] Verify real elapsed growth, offline work, full storage, simultaneous collection and restart. No reward should require checking at an exact hour.
- [ ] Make different woods, fibers, crops and metals change the crafting decision. Offer meaningful alternatives to a single best recipe.
- [x] Validate partial keepsake batches, pair and album payouts, one-time garland purchase, warm soil and retry handling with [Night post rules](../../tests/night-post.test.ts).
- [ ] Fill and redeem both Night post orders in a saved browser account. Confirm pathfinding, reloads, two-tab conflict handling and garden art.
- [x] Add three- and eight-card orders, partial fills, paid customer rotation, optional embossing, maker ranks, a copper stamp, a dovecote and switchable moon moth lights. See [rules](../../tests/night-post.test.ts) and [server check](../../tools/check-post-contracts.mjs).
- [x] Offer optional customer-specific finishes and selectable signatures. [Wrong stations and proof collection](../../tests/night-post.test.ts) and [saved receipts after restart](handoffs/2026-12-12-pursuit.md).
- [ ] Test a dedicated crafter for a week without combat. They can supply the town, earn money and unlock a new technique.

## A7 · Economy, inventory and loot

Related IH2 tasks 217, 224, 231, 233, 234, 240, 241.

- [ ] Create a ledger for gold and materials by source and sink. Measure net hourly earnings for gatherers, fighters, makers and traders at three skill levels.
- [ ] Show quantity, value, origin, rarity, actual stat changes, binding, condition and intended use. Support search, stack splitting, sorting and favorite protection.
- [ ] Test storage overflow, delivery inbox, buyback, repair, salvage and accidental disposal. Preserve identity of unique items across every transfer.
- [x] Check ten independent Collector dial rolls, stale retries, six-hour limits, missed-roll recovery and a spectator against [in-memory store fixtures](../../tests/personal-dial.test.ts).
- [ ] Give each eligible player an independent monster roll. Define support participation, distance, disconnect grace, shared gathering and explicitly dropped item ownership.
- [ ] Test solo, pair, three-player and ten-player kills including late arrivals. No player can claim another player’s reward or double collect on retry.
- [ ] Add trade confirmation on both sides, cancel on changes and recover cleanly on disconnect. Show fees and settled balances.
- [ ] Tune rarity by activity and difficulty. Give common drops useful sinks and long unlucky streaks a visible route to a chosen reward.

## A8 · Combat and progression

Related IH2 tasks 202, 203, 204, 213, 215, 226, 228, 246, 248.

- [ ] Observe a new player dodging, returning to counter and trying the earned rematch. Check the [Briar Hollow, Stormhart and Hopper rehearsals](../evidence/IH2-248/README.md) on a physical phone.
- [ ] Align attack tell, reach, hit moment, sound, reaction, recovery and reward. Show misses and blocks clearly without flooding the screen.
- [ ] Keep enemy intent and danger areas visible under ten players. Verify touch targeting, retreat, movement during recovery and delayed connections.
- [ ] Make enemies patrol, investigate, pursue, retreat and return without trapping entrances. Test solo, paired and group encounters.
- [ ] Establish at least three viable builds with different priorities, readable attribute effects, attainable gear and an affordable way to respecialize.
- [ ] Tie skill growth to meaningful use and increasingly difficult work. Cap trivial repetition and document soft caps, catch-up paths and mastery milestones.
- [ ] Test injury, defeat, recovery, consumables, durability and equipment service. Recovery must remain possible with an empty bag.
- [ ] Track time to first upgrade, first build choice, first dungeon clear and first mastery. Review pacing with actual players before locking curves.

## A9 · Social play, homes and town restoration

Related IH2 tasks 210, 220, 223, 227, 235.

- [ ] Make nearby speech, wave, party invite, mute, block and report easy to find. Prevent private room chat and account details leaking to bystanders.
- [x] Resolve ten concurrent pledges against three required bridge kits, preserve the other seven, replay a receipt and verify opening on the simulated deadline. See [shared repair](../evidence/company/README.md).
- [ ] Show shared goals, last contributions, materials still needed and the next useful action. Give new arrivals ways to help completed towns.
- [ ] Start with one primary home per account. Test one optional regional holding per unlocked settlement, moving, storage transfer and occupied plots before adopting the rule.
- [ ] Offer dense starter lots, waterfront cottages, orchard estates and remote land with different trees, paths, water features, gardens and room budgets.
- [ ] Save furniture, trophies, visitor rights and guestbooks. Test host departure, revoked visits and simultaneous decorating.
- [ ] Integrate the ferry, ruined mill and conservatory into the online town. Require deliveries, work and elapsed construction stages. Publish benefits in the world.
- [x] Simulate one, three and ten contributors at Riverwalk. Verify the three-day floor, solo completion and retained cargo across stages in [mill tests](../../tests/river-mill.test.ts).
- [x] Extend the working mill with three supply routes, three visible town upgrades and shared Night Post and planting benefits. Verify the final delivery across accounts, duplicate protection and restart in [the local mill check](../../tools/check-mill-extensions.mjs).
- [ ] Walk the mill route in two browsers, check the bank and path at each stage, reconnect after construction and verify saved cargo and late arrivals.
- [ ] Make at least one repaired landmark open a new job, recipe, route or resident story. Verify late joiners see the changed world.

## A10 · Interface, accessibility, audio and performance

- [x] Check the original ferry master, battle loop, opening gesture, narration mix, persistent mute, tab hide and regional score transitions in [offline score tests](../../tests/crossing-score.test.ts).
- [ ] Listen on speakers and headphones through boarding, a crowded town, first encounter, victory and a return to town. Check actual levels and autoplay on mobile.
- [ ] Keep the world visible while inspecting gear, comparing loot or reading a clue. Make every primary control fit phone portrait, short landscape, desktop and high density displays.
- [ ] Support keyboard-only navigation, visible focus, scalable text, non-color rarity cues, touch targets and assistive names. Keep modal focus and shortcuts predictable.
- [x] Voice the introduction, first five clues, ending, planter lesson and lantern memories. Verify clip timing, cancellation, reduced motion and replay. See [narration proof](../evidence/company/README.md).
- [ ] Audit every speaking role, casting, pronunciation, audio level and missing caption. Add distinct town and creature performances, keeping the story clear with sound muted.
- [x] Separate music, action and warning volume, everyday activities and rain. Preserve levels and effects opt-in through reload. See [mix tests](../../tests/world-mix.test.ts).
- [ ] Add independent interface-only volume when menu cues exist. Remember motion reduction, camera shake and flashing preferences.
- [ ] Give each region an original soundscape and each material a distinct footstep. Keep combat cues audible above weather and crowded workshops.
- [ ] Set and measure cold launch, memory, frame time and network budgets on reference devices. Aim for 60 fps desktop and 30 fps on the lowest supported phone.
- [ ] Check current Chrome, Safari and Firefox, slow reconnect, suspended tabs, viewport rotation and a two-hour session without growing resources.

## B1 · Hosting and safe operations

Related IH2 tasks 080.

- [ ] Choose an isolated host, database, domain and cost ceiling. Serve a single HTTPS origin with live event streaming, no public database or practice endpoints.
- [ ] Review password handling, invitation limits, origin checks, session revocation, abuse controls, permissions, log redaction and secret rotation before exposure.
- [ ] Schedule encrypted backups, restore into an empty instance and compare progress and shared balances. Record recovery time and acceptable loss.
- [ ] Practice schema upgrade and rollback with old characters, active jobs, unfinished buildings and clients on the prior version.
- [ ] Add health checks, useful error messages, incident notes and minimal privacy-conscious metrics. Write support instructions for lost access and damaged saves.
- [ ] Invite ten real devices to one URL. Prove simultaneous changes, private rewards and next-day returns from different networks.

## B2 · Questing, campaign and choices

- [x] Finish the five-stop ferry investigation and scout three fair sites through the browser. See [company evidence](../evidence/company/README.md).
- [ ] Give Mara, the ferryman and the children visible roles and dialogue in the town. Tie the rescue to the first shared ferry repair.
- [ ] Write a beginning, reversal and ending across districts. Give each chapter a trade route and an adventure route with comparable rewards.
- [x] Preserve unlocked ferry clues and three unique lantern memories for replay. Check out-of-order discoveries and timed dialogue against the [voice catalog](../../tests/ferry-archive.test.ts).
- [ ] Track objectives, recaps, decisions, hand-ins, party credit, abandonment and replay. Keep early exploration from skipping story text or duplicating rewards.
- [ ] Give each settlement an optional character arc, local secret, repeatable order and lasting consequence. Show reactions to earlier choices.
- [ ] Complete and revisit the ending with both a maker and explorer. Leave a playable world and a clear next goal after the credits.

## B3 · Dungeons and repeatable challenges

Related IH2 tasks 221.

- [x] Verify recovery and ordered bells for 18 optional expedition variants across 1,592 [reachable states](../../tests/bell-songs.test.ts). Check separate route records and crown unlock in the [preview](../../tools/check-drowned-preview.mjs).
- [ ] Build the Pumpworks loop from entry and preparation through hazards, boss, individual chest, return and rematch. Verify interrupted runs and late joins.
- [ ] Add three route layouts, encounter choices, optional rooms and rotating modifiers with readable risk and reward previews.
- [ ] Create a deeper expedition with checkpoints, difficulty tiers, optional objectives, rare materials and cosmetic milestones.
- [ ] Reward support and preparation. Preserve solo access and prevent extra clients multiplying a single player’s guaranteed payout.
- [ ] Play ten consecutive runs and record meaningful differences, completion time, losses, loot and reasons to return.

## C1 · Regions and visual diversity

- [ ] Finish Ledgerwick and the connected woodland as the introductory region. Make weather, travel, economy and lore agree across boundaries.
- [ ] Prototype a tidal salt coast with low-water caves, a lantern harbor, flooded ruins, salt-glass craft and stilt houses. Keep a safe return path at high tide.
- [ ] Prototype a highland orchard with wind-driven mills, cliff paths, ruined observatory, frost grafts and terraced homes. Make shelter matter in storms.
- [ ] For each region ship an original terrain set, wildlife, settlement, three landmarks, two gathering families, local gear, housing style, side story and replayable challenge.
- [ ] Verify distinct silhouettes and ambient audio without location labels. Keep old regions valuable for ingredients, friendships, collections and contracts.

## C2 · Months of play and live events

- [ ] Balance a ten-minute errand, a thirty-minute outing, a weekend build and a multi-week mastery project. Let players choose a goal without attendance streaks.
- [ ] Maintain a rolling twelve-week calendar of bulk orders, village festivals, rare visitors, themed expeditions, community repairs and collection hunts.
- [ ] Give completed towns rotating public works and festivals without undoing permanent improvements. Show past contributors and allow newcomers to earn recognition.
- [x] Tie four reusable rare dyes to verified activity records, show the unlock clues and protect stored dyes with [server checks](../../tools/check-pond-charms.mjs).
- [ ] Create long collections of regional recipes, fish, plants, home sets, lore, trophies and dyes. Display source clues and duplicate exchanges.
- [ ] Provide catch-up routes for missed events and new accounts. Prevent seasonal rewards from permanently dominating regular progression.
- [ ] At weeks 1, 4, 8 and 12 interview players about their next goal. Compare activity mix, wealth gaps, abandoned tasks and fatigue. Revise the weakest loop.

## D1 · Release, quality and stewardship

- [ ] Catalog art, fonts, music, code and dependencies with provenance, licenses, credits and redistribution terms. Remove unapproved material.
- [ ] Finish settings, help, controls, patch notes, known issues, privacy disclosures, moderation policy and accessible support contact.
- [ ] Validate every release from a clean checkout with focused checks, then local full regression on the exact candidate. Preserve screenshots, failures and revision.
- [ ] Rehearse installation, upgrade, restore and rollback with a second operator. Document operational costs and capacity before increasing seats.
- [ ] Resolve every save-loss, account, progression, duplication and major readability issue. Decide whether to expand access only after reviewing real pilot evidence.
