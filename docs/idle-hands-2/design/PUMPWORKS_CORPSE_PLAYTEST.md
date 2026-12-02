# Pumpworks corpse recovery playtest

The first study should find out whether returning to a fall feels like a satisfying second outing on a phone. Start with one fictional supply pouch. The player wakes at the workshop, sees where it fell, and chooses whether to return before the timer or collect it at town lost property after expiry. The outing stays recoverable through a phone call, a full Bag or a closed dungeon. Gear, decorating, skill progression and all ordinary inventory stay outside the study.

## What the current walk actually costs

The December 2 geometry on `5a03e111` puts the workshop bed and shelf much closer than the earlier speculative pacing model assumed. The table sums continuous collision-checked route segments at the current walking rate of five tiles a second. It starts at the first-aid bed, crosses the usual workshop door and town route, and uses the Pumpworks entrance and lower hatch. The route to the sluice keeps both upper encounters uncleared.

| Destination from the first-aid bed | Movement time |
|---|---:|
| Upper lost-property shelf | 14.4 seconds |
| Lower landing | 11.7 seconds |
| Stores | 16.8 seconds |
| Flooded archive west passage | 18.7 seconds |
| Lower sluice landing via the stairs | 21.7 seconds |
| Kiln | 27.7 seconds |
| Collector’s chest approach | 30.0 seconds |

These are walking estimates. They omit opening menus, interacting with doors, a player looking around, room loading, fighting and interruptions. The Collector estimate includes the distance through its chamber and says nothing about whether a player can safely reach it. The earlier model used a hypothetical 20-minute dungeon trip to compare timer policies.

## First isolated trial

Use the Stores and Kiln as the first two test locations. Stage a distinct belongings pouch tied to the resident and fall location. Make the marker recognizable on the floor before adding another panel. The short field note can say “Your bag is still on the job.” The Journal should show the room, remaining time and route in one entry. Keep claiming the pouch an explicit in-range action.

Compare two identical fictional outings, one with direct retrieval and one with a phone interruption that crosses the deadline. Keep the provisional 30-minute policy as the player-facing reference and use the fixture’s clock to exercise expiry. The proposed pilot fallback moves the outstanding pouch to town lost property immediately at expiry or if the instance becomes unreachable. It returns the same fictional goods with no fee. Immediate in-town recovery after a disruption is a test choice. The owner’s final timer and loss balance remain open.

Ask the player to find the item unaided, then repeat with a different route and a full Bag. Observe whether they can tell which floor it is on, whether they pick it up instead of reopening the Journal, and whether they understand which items still wait when only part fits. Record elapsed door-to-pouch time, wrong-room entries, fights voluntarily entered, and requests for a hint. Ask whether recovering the item made them want to continue the outing. Report desktop and emulated/physical phone evidence separately.

## Authority work before real loot

- Save the fall, checkpoint and one owner-bound pouch in the same transaction, with one stable death identifier and versioned policy. A new death can add a separate pouch. Preserve the outstanding first pouch and both receipts.
- Keep owner, room/instance, expiry, reachable point, quantities and version on the server. A client marker or countdown only displays that state. Verify expiry at the exact chosen boundary and during a request retry. No claim should debit or award twice.
- Use the same capacity and material payload rules as other Bag transfers. A full Bag leaves everything in the pouch, and a partial return leaves the remainder in the same place. A temporary marker must have a collision-safe inspect point without changing the location of the witnessed fall.
- Use the private field channel for read updates. Avoid revealing a resident’s stash, position or gear through public presence. Check identity changes, two tabs, outages, a real disposable restart and a closed route. Reuse the existing shelf controls where appropriate.

Compare the pilot to the existing upper satchel before deciding whether ordinary gathered goods should enter the system. A real equipped item stays out of the first trial. The study uses no saved practice, real players, new payment or public deployment.

## Walking prototype

The isolated [layout study](../../../tools/lower-pumpworks-study/index.html?pouch-study=1) includes a fictional pouch drill. In the local Vite server use `/tools/lower-pumpworks-study/?pouch-study=1`. The original study without the parameter keeps its original actions. The drill starts on the landing, guides a normal walk to the Stores pouch, and asks the player to pick it up. **Simulate missed deadline** moves the same unclaimed pouch to the practice lost-property shelf, where another deliberate pickup completes the drill. The prototype keeps its three practice supplies in memory and makes no API calls. Reload or restart begins a fresh fictional run.

Focused Chromium checks exercised both pickups with keyboard at 1440 × 900 and touch at 320 × 640 and 844 × 390. All visible study controls and the canvas remained within the viewport. The narrow footer now stays in one column. The pouch silhouette sits beside the resident at pickup. A domain check verifies that the pouch stays in the Stores at the exact deadline, moves after it, and can only be recovered once. The study does not test real inventory, partial capacity, ownership, deaths or a connected dungeon.

Add `&bag-space=1` to try a practice Bag with room for one supply. The first pickup keeps the other two in the pouch. If the deadline passes, only the outstanding supplies move to lost property. A full practice Bag offers a separate stow action so the player can make room and retrieve the rest. The phone journey and domain case observed all three supplies conserved across carried, stowed and still-waiting counts. This deliberately demonstrates the prompt and controls before any real capacity or inventory integration.

At doubled text, the practice page can scroll vertically so the timer and actions remain reachable. The canvas keeps its minimum height and guided walking brings it into view. Touch at 320 × 640 and keyboard at 844 × 390 both reached lost property, completed a pickup and stowed supplies without clipping or horizontal scrolling.
