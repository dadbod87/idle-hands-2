# Pumpworks expedition review

Start with `review/nov30-playable-expedition`. It combines the [Wheelhouse and field controls](2026-11-30-wheelhouse.md), [Archive Chart](2026-11-30-archive-waterline-chart.md), [workshop first aid and satchel route](2026-11-30-first-aid.md), and the Collector rematch. There is no change to the original Idle Hands.

After claiming the Collector’s trophy, go to the bell on the Spillway approach. Ring once, then walk into the chamber to start another fight. Leaving the encounter, changing floors, disconnecting or being defeated ends the attempt. A rematch uses the original attack timings with real injury risk. Winning pays no second prize or training marks. The first reward, inventory and lift stay recorded. The server validates the owner’s trophy, connection, room, feet, sight and current bell offer before arming a match. The settled encounter ID prevents an old strike from hitting a new Collector.

The native fixture covered an unclaimed trophy, out-of-range ring, duplicate ring, retreat, a stale attack, a genuine second fight, stock and practice conservation, and reload. The Chromium and WebKit touch journeys collected the original prize, walked to the bell, rang it, saw the Collector’s warning, and retreated. The fixture used a fictional resident who began at the Pumpworks entrance and earned the gear and trophy through ordinary gameplay. The first-aid fixture used wounded fictional residents and held one real pre-defeat response on desktop. Physical-device acceptance remains open.

[Earned attributes](../design/ADVENTURER_ATTRIBUTES.md) and [armor condition](../design/FIELD_ARMOR_CONDITION.md) are design candidates. Strength, Dexterity, Intelligence, and armor wear have no runtime changes in this batch.

## Acceptance order

Preserve the existing claims on PR #108 and draft #109. Keep saved previews and databases stopped. Run the full applicable database checks and all three browser groups on this exact combined revision before any later merge. The local PostgreSQL runner verifies the scratch cluster before the 20-client public refresh test. The separate timed public refresh observation still requires the existing hosted fixture. Three independent journeys were moved between browser groups using measured local timings to give the third group room under the existing cap. The same cases, standard public Ubuntu runner, required jobs and exact final PR and main checks still apply. Use [Actions policy](../ACTIONS_USAGE_POLICY.md) for timing evidence and zero-cost batching.
