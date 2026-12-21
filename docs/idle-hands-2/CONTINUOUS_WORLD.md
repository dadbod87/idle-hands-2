# A living world • permanent direction, December 15

## December 16 · The mill and the meadow

Use one ground definition for timber and water sounds, boot ripples and painted seepage. Retain pond and window light at the door, release both after traveling away and rebuild on re-entry. Verify against the presented room. On a corrected Atlas meadow trip, resume only the walk from the newly confirmed position. Never replay combat, an arrival action, trade or reward.

## December 16 · Walking home

Start the door chime only on confirmed workshop entry. Render the chime from the stored phrase. Walking off or closing the tab never owes the player a second reward. A returning resident must have a settled pose on room rebuild, without repeating the first arrival.

## December 16 · Willow spring

The approach stays on the square map. Rebuild the wheel, awning, resident and water from durable local state when returning. The Pumpworks entrance shares that approach and retains its separate underground room. Respect per-player visibility and never use whether a sprite exists to award progress.

## December 16 · Persist the town beyond its viewport

Follow [Story and restoration](STORY_AND_RESTORATION.md). Keep site phases independent of chunk presence. Verify the last defender and project contributions against durable state, then rebuild scenery, routes and services on return. Make late joins, retries and optional rematches safe.

## December 16 · Draw only what the camera reaches

Preserve the three interleaved road paint passes, round joins, shadow extensions and current sign position. Existing graphics belong to the scene. Camera culling leaves discovery, gameplay and per-player cutaways alone. [Local arrival work](../evidence/IH2-248/DEC16-PM.md) supports this small step. Retest on distributed devices before scaling terrain.

## December 16 · A reason to walk the verge

The hive hangs on the existing solid wall. A tap routes to a nearby walkable position and pauses there. No travel shortcut, collision exception or new save field. The workshop reconstructs the moth from saved wax and fruit state. In shared town, pressure and water motion derive from the local resident’s current view. No shared simulation or asset expansion is needed for the archive wall.

Measure assisted starts on the actual shared host. [Ten local seats](../evidence/IH2-248/DEC16.md#arrival-and-ten-local-seats) exposed large gaps before canvas creation and again before an actionable welcome. Keep host load, browser resources and device count separate in the evidence. A synthetic map or an early canvas cannot establish readiness.

## December 16 · Carry the consequence across rooms

The west skep uses existing wall geometry. Only earned comb and wick state persist across unloading. Reconstruct moths from the wick and individual fruit flags. Clear paused effects instead of simulating hidden time. Keep paths passable and guidance optional.

## December 16 · Local details at walking speed

Draw the timber landing only when its bounds enter view. Keep private casts separate from shared water. Keep a single workshop tenant tied to the first placed planter and a valid ruling. Clear the view on room change and reconsideration. See [square and crossing measurements](../evidence/IH2-248/DEC16.md#timing-at-the-square).

## December 16 · A trail that changes the next fight

Keep the foraging path, pan and return trip continuous where possible. The hamper is a temporary target in the clearing. Discard it on retreat, exit and restart. Never serialize the transient flight or create a second item.

## December 16 · Preserve a deliberate tap

An early tap on the recovering bear should wait for the same confirmed opening. Do not carry a buffered strike through a new encounter, a room change or time away. A fruit sign starts a real walk. Keep rewards conditional on arrival, including when another input interrupts the walk.

## December 16 · Walk around danger

When a player chooses a gathering trip, avoid bringing them through a live arena. The Hollow uses a route-only exclusion for assisted trips with both endpoints outside the court. Manual movement can still cross into danger. Prove each direction, interrupted travel and the route out of the area before reusing this in a streamed region. Keep discovery state independent of rendered plants and award nothing until arrival.

**Personal action on a shared path.** Keep local turns, hand gestures and recognition separate from authoritative NPC feet. The solo Toll Mole paints a temporary dig over the Inkwood bend. Leaving removes it. Keep any future shared dig personal until movement, surface contacts, reward replay and reconnect have server coverage.

**Restoration and travel.** The Pumpworks is the first return walk from a defeated creature through a restored machine to a working forge. Keep the claimant’s progress separate from the camera, preserve the idle alternative and validate shared orders on the server before adding that option to multiplayer.

Nick and Athena set three pillars in priority order. Judge every new system by what it adds to one of them and how it connects to another.

1. **Deep, rewarding crafting.** Practise each profession separately. Give regions distinctive materials and teach recipes through use, quests and discovery. Skill should affect quality, specialization, gear appearance, titles and eventual player trade.
2. **Meaningful open-world exploration.** Physically travel between settlements. Give forests, farmland, mountains, wilderness, dangerous territory and waterways their own resources, secrets, encounters and landmarks. Discover a destination on foot before unlocking a magical waypoint or travel service. Leave room for taming, collectible regional mounts, saddles and other gear, pack animals, caravans and stables. Generally dismount in towns.
3. **Responsive, visually satisfying combat.** Build toward real-time encounters in the world. Show weight, weapon identity, attack direction, reach, dodges, kiting, counter windows and environmental impacts. Teach through movement even with audio muted. Reward encounters with useful discoveries and crafting options.

Housing, trading, collecting, quests, social play and multiplayer should connect those experiences. Keep the shared town, original art, characters and dry humor. A player who finds a rare reed by a flooded fort should have a reason to bring it home and a reason to return with a friend.

## Technical decisions to make now

Keep Phaser and the current saves. Grow only as far as content quality and measurements allow. No wholesale engine rewrite or blanket map enlargement. These implementation choices are working proposals until the isolated tests pass.

- Give each persistent object and discovery a stable world ID independent of sprites, scene lifetime and chunk boundaries. Use world-space feet for movement, path costs, combat and camera. Convert legacy room and position only through a tested reversible adapter. Keep old saves readable. No saved chunk indices as identity.
- Separate durable world facts, local view state and disposable geometry. Keep authoritative reward receipts and ownership outside rendering. Pin active interactions. Deduplicate commands across retries. Never award on scene mount. Restore the last confirmed safe position if a destination disappears.
- Partition terrain into cells. Compare 32 and 64 tile chunks. Rank missing work by time until visible, velocity and route ahead, including mounted speeds. Preload neighboring cells and keep a short return cache. Keep the visible set until replacements are decoded and ready. Budget uploads per frame, cull by camera, share immutable textures and audio, reference-count handles and release distant unpinned resources. Cancel stale loads by generation and dispose late completions. Keep offline sources packaged.
- Index static walls and mobile entities spatially. Query nearby cells and check exact shapes. Keep collision and attack obstruction independent of drawing. Compare a portal graph between regions with bounded local searches and a cancellable worker. Validate every smoothed segment and replan on changed geometry. Never run a town-to-town grid scan on input.
- Run full enemy behavior near players, reduce distant update frequency and sleep inactive regions. Preserve deadlines and resolve elapsed time once. Subscribe each of ten players to nearby cells with overlap at boundaries. Keep a single authoritative owner per entity and validate transfers, sequence numbers and purchases server-side. Test peers seeing opposite sides of a threshold.

## Crossings and sound

Choose the least disruptive crossing appropriate for each place.

- Shops, vendor stalls, forts and courtyards can share the surrounding terrain. Remove or fade only the obstructing roof or near wall per camera. Keep exits, far walls, depth, vendor and enemies readable while walking, buying and fighting around corners.
- For a separate room, preload on approach. Reach for the handle, sound a latch and hinge, walk through, ease the camera and blend exterior light and audio into the interior at the threshold. Exit at the proper approach with the correct facing. Aim for 0.6–1.2 seconds where natural. Keep frequent doors quick. Never delay an instant crossing for show.
- For larger regions, cities and dungeons, use fog, forest, a pass, gateway, stairs, lift, tunnel, boat or magic to cover necessary work. Keep the source playable until ready. On a slow load show progress with a return option. On timeout or cancellation restore controls, focus, sound and location. Never strand a resident behind a blank frame or indefinite fade.
- Keep first-input music and effects, remembered mutes, zero levels, weather controls and reduced motion. Blend outdoor, indoor, weather and proximity audio. Match footsteps to terrain. Distinguish equipment, crafting tools, gathering, rare finds, spells, enemies, impacts and doors. Record real game audio in review clips and verify the track.

## First route and acceptance

1. Open the existing Market Shelter in Ledgerwick. Walk around it, enter through the front, meet a vendor, make a confirmed exchange and leave without a room change. Verify touch, keyboard, controller, other residents, saved positions and immediate reversal.
2. Build a separate browser wilderness proof. Provisional route from Ledgerwick to Brackenford through orchard, pine boundary, flooded toll fort and ferry fields. At five tiles per second, start with 900 traversable tiles for three minutes. Tune to 2–4 minutes of uninterrupted walking through real play. Hide an optional reed bed and a bypass. Give the fort enemy a visible windup, a dodgeable charge and a counter. Let a crafter turn the reeds and recovered fitting into a visible satchel. Returning home should unlock a display and a new order. Allow a shortcut only after first arrival.
3. Compare uninterrupted walking, simulated mounts, abrupt reversal, interrupted loads, cold offline boot and rapid door cycling. Under throttling, forced failures and memory pressure, verify no missing collision, asset pop, lockout, duplicate purchase, lost reward or incorrect spawn. Repeat with ten clients and reconnects. Promote one boundary at a time only after the proof and save regressions pass.

Target 60 FPS on desktop and capable phones (16.67 ms per frame), stable 30 FPS on minimum supported phones (33.33 ms). Initial experimental budgets are 2 ms per frame for foreground streaming and navigation combined and no synchronous route task over 8 ms. Report p50, p95 and worst frame and crossing latency, dropped frames, first input, memory, texture and audio counts, battery use and a repeated travel soak. Measure retained resources after unloading. Set device memory limits from hardware measurements. Report physical phones separately from emulation, desktop browser and Node. Preserve browser, phone, controller and solo offline support. The ten-player target remains open.

## Evidence and limits

At 0304fcf3 use the Market Shelter and Nell as the walk-in example. Follow the north bridge to Inkwood and reverse for the wilderness crossing. The bridge still hands off between scenes. Distinguish that from the proposed continuous two-settlement route. The workshop and boarding house exercise separate interiors. See [measured return costs](../evidence/IH2-248/DEC15.md#where-a-return-loses-frames) before adding preload work. The main delay on returning to the square was creating and painting it, even with the assets ready.

See [route measurements](../evidence/IH2-248/ROUTES.md) and [gameplay checks](../evidence/IH2-248/README.md). Planned features above remain requirements until accompanied by playable evidence. Keep isolated studies separately labelled.

Use the workshop and boarding house as the first separate-room examples. Reuse the approach and room art queue, keep action acceptance independent from visual retry and record the departing and arriving frames. Check both directions and interrupt a load. See [the measured doorway checks](../evidence/IH2-248/README.md#ledgerwick-doors--1e5e4277-and-701e7d68). Track capture, restart, preload, create and first paint separately. Keep the short arrival stride in presentation only. Cancel on movement, position correction, rest, hiding and reduced motion. Never delay controls or move the saved position for an animation. See [the first crossing checks](../evidence/IH2-248/README.md#arriving-at-the-bench).

### Continuity checks for future changes

Keep the last complete view while a replacement is pending. Include pending decodes in memory budgets. If the active and arriving views together exceed the soft target, trim speculative work first. Release the departing view only after all visible replacements are ready. Give trees and other overlapping scenery consistent world coordinates and draw order on both sides of a boundary. Blend the terrain across regional joins. Verify a return trip after eviction. The isolated four-surface trial is a stress case, not a device limit or a production configuration.

After an interrupted shared journey, reconcile the player, server and location before offering a new route. Keep the player stationary near enemies until they explicitly continue. Never replay the interaction. Test with combat controls visible, accept manual steering and make the whole action reachable at 320 pixels. See the [gallery walk](../evidence/IH2-248/README.md#a-walk-interrupted--010c2996-and-231d083c).

### Reusable lessons from the Inkwood crossing

Use one deterministic painter for speculative and direct scenery. Keep worker messages limited to visual inputs, close transferred bitmaps promptly and cap preview lifetimes. Display a complete existing view while an accepted crossing finishes. Capture releases during gaps between scene handlers, including blur and tab changes. A held direction can continue through a confirmed, open path. A person who releases during loading must stop at the correct landing. Avoid triggering travel from a sideways approach, an ordinary stop or an interrupted assisted walk. Preserve deliberate entry with touch and keyboard. Verify controller behavior separately. Compare worst frames and approach costs alongside overall entry time. See [Inkwood evidence](../evidence/IH2-248/ROUTES.md).

### Direction, retention and foreground detail

Predict upcoming scenery from real displacement. The first implementation estimates whether the player will reach a north-facing entrance in the next 1.5 seconds. Supply the actual travel speed when adding mounts. Prediction may warm a view. It cannot open a door, trigger an interaction, move anyone or change a receipt. Check heading, distance and whether a destination is available before launching work.

Group disposable paintings by the scene that displays them. In the current one-scene client the Inkwood ridge and verge stay pinned on the trail, the garden painting inside the workshop. Allow a wider return radius than the preload radius and keep paintings for six seconds after leaving it. Release only when the destination is inactive, the current view is stable and the worker can no longer install a late result. Never apply this shortcut to shared textures. Simultaneously rendered regions will need explicit ownership counts. Measure actual memory after repeated reversals before choosing final budgets.

Use the same shoreline for painted banks, terrain sounds and reactions underfoot. Keep moving light out of the footpath, soften obstructions, stop drawing distant effects and leave a complete still scene under reduced motion. Preserve collision, player coordinates and saved discoveries across visual improvements.

### Moonpool crossing baseline

Build with `node tools/portable-solo.mjs` then run `node tools/measure-moonpool.mjs`. This uses an offline disposable save and 12 round trips. Measure click to matching room state and label plus two animation frames. Check frame gaps and post-collection heap separately. This is a browser timing proxy, not direct GPU timing or a physical phone result.

At 5bc90b6d the cave retains its two paintings while the player stays within eight tiles of Echo Cleft. After six seconds away the scene drops both textures. Leave the discovery record and fitted lamp alone. Keep testing reversals and perform a longer real-device soak before expanding the retention radius. Investigate cold frame outliers before adding speculative rendering.

### Second walk-in building · Picnic pavilion

At bd13bb73 the existing picnic pavilion keeps its original outer footprint. It shares the market’s rear counter, two walls, wing colliders, per-viewer cutaway and shelter acoustics. Crossing the sill keeps the same room and camera. Indoor taps on the three boards walk to them. The south step wins over the nearby Water lookout label until the player is outside. Keep a separate Inspect path for directions and Pond Watch links. Test steering from behind both wings, repeated entry, a second player outside and reload from inside. Avoid inferring shared ownership from the local tune.

### Offline crossing evidence at dea20fe0

The [packaged game check](../evidence/IH2-248/DEC15.md#entry-and-travel) measured 40 workshop transitions and verified both bridge landings. Retain per-direction timings. Returning to town is a distinct cost from entering a prepared room. Before increasing map size, separate scene creation and first paint, isolate reusable static layers and verify their release under memory pressure. Compare the same measurements with the source view retained on slow or canceled crossings. Keep real phone and controller checks distinct.

The [bridge retention check](../evidence/IH2-248/DEC15.md#what-stays-in-memory-at-the-bridge) observed the two-image release across eight reversals. Repeat with normal garbage collection and capture GPU and phone behavior independently. Keep the per-camera roof state and persistent progression independent from image residency.


## December 15 implementation notes · 7f6a399c

Use the square → ford → Inkwood → Hollow walk as a repeatable performance and legibility route. See [afternoon measurements](../evidence/IH2-248/DEC15-PM.md). Preserve the collision-checked moth paths as local guidance derived from the fitted lamp. The server still owns shared encounters. Base occlusion on rendered positions and keep rewards and hits tied to confirmed state. Bake stationary verge and shop details into existing textures. Profile cold and cached returns separately. Keep the region size fixed until walking, backtracking, frame cost and memory meet the budgets on actual target devices.

### December 15 · Beacon load boundary

The far bank is a painted landmark on the existing square, visible across the same ford. Prepare it as it approaches the viewport, retain it through short reversals and dispose of the surface once the square has been absent for six seconds. Test arrival with the destination camera, resize, return after disposal and immediate reversal. The [alternating measurements](../evidence/IH2-248/DEC15-PM.md) show the first canvas allocation can be avoided, while startup wall times vary. No approval to expand the map follows from that result.

## Returning under load · December 15

Use the [measured workshop and ford crossings](../evidence/IH2-248/DEC15-PM.md) as the small-world comparison for any wilderness experiment. Street detail is partitioned for drawing. This does not stream terrain or expand the map. Keep the main road continuous across partitions, verify boundaries with pixel comparisons and clear scenery on leaving the retention radius. Roof, cloth and rain cutaways belong to each camera. Keep learned quality and placed rewards independent of visibility.

Test rapid reversal both by walking over the seam and by stopping short and interacting. Record room, feet, nearest target, pending movement and the requested exit at input time. Count actual transitions and report stalls including outliers, old hardware and memory pressure. A repeated run timed out once under heavy concurrent load. Resolve ambiguity before relying on longer journeys or mounted travel.

## December 15 · Ground and personal state

At 6c31b693 the footpath under the orchard uses a single curve for drawing and foot contact. Reuse that approach across the first wilderness boundary. At 11bc2658 the cropped tree uses a second shared texture and each local view selects its own crown from confirmed pantry data. Keep textures free of player state, including when a region is retained for a reversal. Returning to a region must never collect an item or advance a timer twice.

## December 15 · Fixed art and personal sightlines

Keep lettering and reusable woodwork in bounded textures. Cache the artwork separately from player visibility, mastery, supply and progress. Use the current camera and local feet to resolve occlusion even during a reveal, as at Nella’s noticeboard. Keep the old feet, sign clearance and interaction rectangles when improving the silhouettes. Time creation and first paint separately. The [8ec29915 workshop comparison](../evidence/IH2-248/DEC15-PM.md#return-visits-and-the-wrapping-paper) improved repeat creation while the cold measurements worsened. Verify cold and warm paths again before widening the map.

## December 15 · Delayed brushwork

The camera now requests complete shores and groups of stamped bank and verge contours on first sight. Keep overlap large enough for the widest individual mark, preserve its original seed and release the groups with the scene. Keep shared discovery and collision independent of camera visibility. The marker beside the garden desk and the three survey ribbons read confirmed local state. Never infer ownership from cached art. Compare cold start and direction reversals separately before scaling any region.

## December 15 · The rose gate

The allotment remains a separate scene. Movement near the gate starts two background images. The two leaves reverse on the current approach. Restoring a save at the gate starts no garden requests. Room loading reuses decoded textures and remains responsible for missing ones. The last stride is a display offset that stops on input or correction. The outdoor light and latch belong to confirmation. Preserve the ford's separate treatment and local handling of cutaways. Keep distant bee movement out of the update loop.

## December 15 · The last few steps

A discovery route should stop at a landmark and leave room for a player to find the secret. At the bridge, only a deliberate pause on the bank lets the post boat read the fitted lens. Keep the durable receipt separate from the animation. A restored view can show the delivered letter immediately. On the trip home, stop within reach, leave the artwork clear and wait for the player to inspect it. Check old standing points after moving any approach.

For a new route, record time to the first ready frame, scene recreation, first paint, the worst frame gap and retained assets separately. Include a short reversal, an expired cache and a long stay. The [evening measurements](../evidence/IH2-248/DEC15-PM.md#evening-measurements) still show a long workshop return. Profile the slowest return on hardware before increasing world size.
