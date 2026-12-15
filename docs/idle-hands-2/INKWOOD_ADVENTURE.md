# Ledgerwick to Inkwood · December 14 working roadmap

Build one adventure people will tell friends about before multiplying regions. Everything below is a proposal unless the status table or a later dated checkpoint says otherwise. Check the active task in ROADMAP.json and the current Mac handoff first.

## What players can do today

| Area | State and limits |
| --- | --- |
| Arrival | Implemented. The optional Last Ferry opening uses overlapping audio-clock fades, pause, replay, skip and reduced motion. Extracted browser checks passed on three sizes through e42f41b4. |
| Identity | Partial. Existing resident rigs, fitting views, dyes, equipment and trade looks distinguish players. Solo dress rehearsal is separate from earned shared equipment. Solo portraits now support independent face, skin, hair, eye, expression, eyebrow, beard style, beard color and marking choices with rotation, shuffle, undo and reset. Shared identity and build sliders are outstanding. |
| Social | Partial. Nearby speech, mute, wave replies and six physical greetings. Raise tea, Shrug and Point left joined the original three at dbb14729. In a shared square, Mossbank or Hidden Valley, use Chat for immediate actions or open Gestures with G or standard gamepad Y. Pick with arrows or D-pad, star with X, perform with Enter or A and cancel with Escape or B. Favorite is local per resident. Two clients and simulated standard controller verified at dbb14729. Real controller, headwear variations and more performances need review. |
| World | Partial. Ledgerwick has workshops, professions, restoration, Pip’s deliveries and a first planter. The new market seal, shop steps, window boxes and lamps at 8b5f0d4d passed eight depot and town browser cases. Inkwood field notes, woodland outings, the Hollow and the Pumpworks offer pieces of an adventure. The first solo bridge and letter journey now returns to Pip. The signed receipt now leads to a bell puzzle and a keepsake for the workshop. The brass plate opens Moonpool and a separate invitation to optional sparring on the same solo profile. |
| Combat | Partial. Existing bear, Stormhart and Collector encounters teach different responses. Two-player combat and restart checks cover specific revisions. Solo and shared modes have different availability. No complete procedural adventure, natural population simulation or new boss is claimed. |
| Bestiary | Partial. After the signed receipt, six illustrated entries reveal habitats, clues and uses. The wren, three sketches, Stamp and the Counterclerk come from solo progress. A shared catalog and roaming families are future work. |

## First adventure · The unclaimed parcel

**First playable leg, ddedb106.** Open the solo Journal, ask Pip or inspect the bridge. Take the parcel, investigate the inspection stump and bird sign in either order, then solve the address at the retired post. Return to Pip for a signed receipt and revisit the nest. The bridge pass is local and free. The server still owns shared bridge funding, stamps, home pennants and the hood. Reload after a clue and inspect the sign before and after delivery. No materials, inventory slot or expiry. The next step is to give exploration a more open choice of routes and a tangible reason to revisit the woods.

**The night shift, 83429fb8 and dcac0fd9.** The signed receipt leads west of the inspection stump to Echo Cleft. The courier perches in daylight and flies at night unless motion is reduced. Read the receipt again at the bells. Size, pitch labels, text and check marks carry the puzzle without sound. A missed note costs nothing. The engraved plate is a permanent solo milestone. Ink it at the work bench and pull the eleventh print. Choosing to display it replaces the selected print only. Check the After dark collection in the Journal. The old ten-print curator title still counts. No town entitlement, XP, sale value or inventory cost.

**Moonpool, 19215b6b and a057a37c.** Echo Cleft’s existing plate opens a walkable chamber. Both routes around the water reach the post office. Rotate each brass mirror to light the lock and recruit Stamp. Each angle persists separately. Reloading returns to the cave mouth. Stamp follows quiet solo walks, can rest at the office, and can be recalled from the Journal. No inventory slots, paid resources or combat bonuses are involved.

**Between the mirrors, ba8dba53.** Turn the mirrors toward each other for a different light path. Take one reusable moon mica flake from the north seam and fit it as a workshop lamp. Lagoon and Honey are available immediately. Gathering level 2 adds violet opal. Making level 2 adds brass vines. Refit or remove it without consuming bag items. This branch is independent of recruiting Stamp.

**Wildlife, 757e851e and 8d116853.** After the receipt, take a field sketchbook to the lookout. Clues lead to a fox, owl or snail. Watch the animal, choose how to approach and collect a page. The next track always leads to an unseen subject. A wrong answer costs nothing. Completing the book earns a local acknowledgment. The animals appear beside existing stops, with no new collisions.

**Garden catalog, cb33f855.** A shared owner can compare each path, orchard and gate with their house, lift the house for a garden view or study the hardware. Cosmetic previews are free. The existing server checks still govern pinned designs.

**Remaining design work.** Consider a second route to the plate and a more independent roaming encounter outside the safe cave. Preserve every existing receipt, plate and print. A shared visitor story will need server-owned proof.

1. Let Pip or a tavern regular mention a parcel addressed to a tree that moved. Connect this lead to the existing post route. Reading a clue is free. Let players prepare at a bench, cook or fish without forcing a shopping list.
2. Follow the bridge into Inkwood. Build the solo journey first, with a valid solo crossing that cannot grant shared restoration credit. Preserve existing shared bridge work. Provide a quiet gathering loop and an optional risky fork that reunite at a distinctive landmark.
3. Show a physical clue such as a boot print filling with rain, a mismatched tree blaze or a hollow in a fallen trunk. Reward looking around. Offer a second clue, a readable map and a clear way home. Leave the original three field notes and pennant intact.
4. Use the existing outing and encounter rules to put wildlife, one avoidable roaming threat and a rare resource on the route. Let tracking or helping a traveler uncover a hidden cave. Test backing out, leaving mid-task and returning after a restart.
5. Put a clue and a matching environmental mechanism in different rooms. Add a shortcut, optional treasure chamber, safe checkpoint and exit. Give one guardian an entrance, a musical signature and readable changes of intent. Let observers, careful blockers, dodgers and solo players succeed. Scale cooperative pressure without making a partner mandatory.
6. Award a unique plan or material once. Turn the find into a recognizable workbench creation and let the owner display it at home. Give visitors a concise story about its origin with no private ledger details. Revisits should offer a different clue, mastery challenge or cosmetic variation without erasing progress.
7. Verify from a clean offline save and a returning one. Repeat in a disposable multiplayer town with a bystander, disconnect at payout, replay the request, switch tabs, fill the bag and restart. Confirm one reward, sensible recovery and no automatic combat while passing. Observe an uncoached player before expanding.

## Systems to develop through the adventure

- **Natural appearance**. Start with distinct builds and proportions, presentation choices including masculine and feminine, skin tones, faces, hair and beard shapes and colors, eyebrows, expressions, age variations, freckles, scars and markings. Reserve eye color for readable portrait detail. Include directional rotation, full body and enlarged portrait, presets, per-category or whole-look randomization, undo and reset. Keep the face recognizable in motion, under a hat and in another player’s view. Support a later barber, stylist and dye workshop. Preserve old rigs and saves. Basic clothes and natural features are free. Impressive gear, rare dyes, prestige clothing and magic effects belong to progression. Keep appearance separate from equipment stats.
- **Social movement**. Keep the existing articulated shoulder, elbow and wrist. Explore head movement with hat clearance. Preserve cooldowns, mutes, private drafts, visibility and reduced motion. Extend the shoulder animation used by waves, salutes and cheers to bow, laugh, dance, clap, sit, lie down, point, shrug, cry, celebrate, disapprove, blow a kiss, facepalm, raise a drink and play an instrument. Test the existing picker on physical devices and expand it as needed. Use benches, camps and tavern seats. Reserve unusual performances for quests, achievements, discoveries or professions.
- **Geography**. Build a gradually revealed map with named regions, landmarks, personal markers, travel unlocks, found dungeon entrances, completion and hazard information. Expand only where paths, local resources, secrets, encounters and story justify the trip. Candidates include ancient and misty woods, meadow, river and waterfall, rocky passes, farms, graveyards, marsh, coast, snowy upland, ruins, hidden valleys, enchanted groves and caverns.
- **Wildlife and encounters**. Use spaced, weighted events with habitat, weather and day or night conditions. Never spawn a threat on the player. Keep refuge routes. Include solitary wildlife, roaming groups and elites, merchants, lost travelers, wrecked wagons, camps, explorers, rescues, fleeting events, treasure and unusual resources. Distinguish forest beasts, insects, awakened plants, cave and mountain creatures, swamp dwellers, spirits, guardians, constructs, undead and corrupted wildlife through flight, territory, ambushes, packs, summons and habits. Reveal habitats, observations, drops and memorable meetings in a bestiary.
- **Underground and world events**. Reuse authored rooms, keys, secret passages, environmental puzzles, lore, optional goals, regional enemies, mini-bosses and checkpoints. Vary routes only where replay improves. Telegraph phases, vulnerabilities and cooperative opportunities fairly. Try rare roaming bosses, regional events, original music, trophies and distinctive earned effects.
- **Progression and economy**. Develop flexible melee, archery, magic, defense, gathering, crafting, farming, fishing, trading, exploration and alchemy through use. Let specialization change decisions and allow recovery from early experiments. Connect woodland timber to furniture, guardian materials to armor, coastal discoveries to fountains and flowers to rare dyes. Keep common, uncommon, rare, exceptional and named pieces legible. Favor lost recipes, treasure clues, curios, mount or companion discoveries, furniture plans and trophies over extra bag clutter. Test durable player-made goods, specialist services, regional trade, reasonable gold sinks and duplication protection before expanding exchange.
- **Life between journeys**. Consider pets, followers with simple commands, home companions and accessories. Connect maps and riddles to a treasure-hunting skill. Try tavern games, music, travelers, bulletin boards and rumors. Let NPC schedules, changing shops, seasonal events, festivals, restoration and community projects visibly change a place. Link exploration journals, fishing records, collections and titles to display cases, trophy walls and voluntary public recognition.

## Release evidence

Capture real gameplay on desktop, narrow phone and short landscape, including the creator, clothing and dye combinations, gesture, exploration, treasure, dungeon, boss, home and visitor. Record staged conditions, controller status, performance method, reduced motion and sound-off checks. Distinguish automation from hardware and human play. Hand off screenshots, short demonstrations and the synchronized opening to Athena separately. No portfolio publishing or production changes.

## December 14 · Solo court summons

Resume IH2-248 on feat/stormhart-footwork at 6a8694fc or later. Start at Pip’s bridge parcel, inspect the Briar Hollow sign in Inkwood or follow the summons after the Echo Cleft plate. Choose to enter. Step past the posts, sidestep the charge and counter twice. Visit the woodland press for Officially Outdoors. Journal can find the press after a reload. A win never replaces a displayed print. The solo game records local marks. Shared sparring stays on the server.

The latest touch checks passed, including a second visit without combat. The full ddedb106 browser run is older and still in progress. Check logs before rerunning. The cave was still a panel at that checkpoint. Next try combining exploration, materials and earned crafting choices. Preserve saves and keep hosted work on hold.

## December 14 · From the cave to the café

The original solo route now has two reasons to revisit the trail. Sketch the three visitors after the signed receipt and build the clock at the work bench. Find Stamp in Moonpool for a delivery job with the café. Each of its three tins has a map and a customer clue. Scout is optional. A wrong address offers help and keeps the tin. These are browser-local cosmetics and stories. The shared town has no tea orders, shared Stamp outfits or economy rewards from them.

For the next art review, compare the path edges, tree roots, ground depth and sign silhouettes at midday, dusk and wet night. Keep tea lids, doorway lights, bird and fox tracks and the player legible. In a later social pass, consider a visitor's guest book or showing the clock at home after an authoritative unlock. Keep those ideas separate from working features.

## December 14 · The Counterclerk

After both mirror discoveries the clerk accepts an appeal. The encounter is a turn-based illustrated panel in the solo cave. The raised claws and marked stones show danger. A safe moon reflects a beam and removes one of four seals. Moving one stone or staying on a safe unlit stone recovers a leap. The third pinch or the end of the ninth tide ends the hearing. Players can retry the opposite tide. Closing the panel abandons the current round without changing the letter, mica, lamp or inventory. Victory unlocks a reusable pearl setting with a pair of little claws at the work bench.

Check whether new players discover the invitation when returning from home. Try teaching leap recovery through the first two moves. The office and seam are the only entrances to the duel. A future visit could show the clerk waiting in the pool after both discoveries. An in-world fight, a guest viewing the lamp and an authoritative shared unlock are still open.

## December 14 · Returning to the pool

The clerk now appears below the beam after both discoveries. Watch the wax seals disappear after the first win. Journal routes to the hearing and the trail map keep walks voluntary. Players can still leave the cave without a hearing. The next tide appears under the three stones. After the pearl, try Night court for a short challenge with one heart. No time limit. Step onto every safe moon and rest on an adjacent stone when the moon is trapped. A win issues a deputy cap. Fit it at the result screen or change it in the Journal. It works with any of Stamp’s mailbags.

Next review the fastest route from a fresh crossing to Pip. Check whether first-time players notice the receipt and the map. Preserve the animal path through the lookout. Keep the small-screen directions next to the map in landscape.

## December 14 · A map with the mail

The receipt at be3e3ff8 offers both a walk to the bells and a look at the map. Players can read the clue again without travelling. Check whether the new route helps a first-time player notice the other paths. Approaching the mill, check that night lighting leads toward the bench and that the stairs still read as a return to the square. The new shared gestures need an uncoached test for legibility with gloves and hats.

## December 14 · From the pearl to the book

Players can now touch the actual stones, use the three buttons or play with number keys. The appeal ends with a pearl on the center stone. Night court previews the cap before players choose whether to fit it. The new bestiary looks up previous work and has no independent save. Its six entries include the clerk’s warning about trapped moons.

Watch a first-time player choose a stone on a trapped moon, recover a leap and find the lamp bench. Check whether the pearl reveal, forecast and optional rematch work on a physical phone. Keep cooperative rewards separate until the server can verify a shared discovery. Consider a shared visit where the keeper of the lamp can show the recorded sighting to a guest.

## December 14 · A garden worth visiting

Today the shared catalog previews eight borders in House, Garden and Gate views. Owning a planter unlocks pickets and rails, a letterbox unlocks brick and ironwork, a trellis unlocks hedge and mossy stone, and a chime unlocks glass and brass. An owner can pin a finish even when its furnishing is in the Bag. Without a pin the front placement or street chooses the look. See src/game/garden-fence.ts and src/ui/fence-preview.ts.

Before adding more styles, ask a new owner to pin a gate, move the furnishing and invite a second player to find the house. Check that both players see the same gate after reconnecting, that the path stays open and that clearing the pin restores the expected border. If owners miss the connection, show a small preview of both finishes on the crafting recipe and offer a return to the garden after crafting.

For a future waterfront visit, start with one public fishing dock and a garden above a low retaining wall. Keep the shoreline open to everyone. Let a carpenter progress from weathered timber to a carved gate, a gardener train flowers over it and a visitor discover the story behind an earned lamp. Test each corner and entrance at dusk on a narrow screen. Verify the host's trophy on the server and expose just its public appearance and story. These are proposals for shared play. Solo receipts confer no shared rewards.
