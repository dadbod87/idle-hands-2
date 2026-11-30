# Items you can pick up in the Bag

Pull an item by its illustration to rearrange its pocket. The item follows the pointer, and the next slot gets an outline. Holding the item near the Bag’s top or bottom scrolls the pocket. Desktop hover and keyboard focus show a short preview by the item. Pick an item to read its full details or use its existing action. Phone taps go straight to those details. Four pockets keep furniture, materials, garden goods and equipment apart. The furniture, materials and garden pockets show illustrations and counts first. The selected item expands in place for its name, placement totals and actions. Choose **Move stacks** or **Reorder gear** for a keyboard path.

Equipment has an illustrated set of worn slots and a separate packed area. Pick up a weapon, vest, saw, lantern, earned hat, or saved outfit piece to move it between the two. A compatible slot highlights and shows a short pickup, packing or swapping cue before a drop. A confirmed weapon change returns the previous weapon to the Bag. Drag a worn item back into the packed area to put it away. Tab to a tile and open it to reach the ordinary equip or pack button. Color and fit still have their original previews. An undyed kerchief offers its style action first.

Arrangement is a browser preference keyed to the resident. Dragging over an incompatible slot or releasing outside cancels. The existing gear requests still confirm ownership, timing, combat restrictions and saved changes. A pending or unavailable action keeps gear where the last confirmed state puts it. Current item art, counts, workshop placement and any equipped piece keep using their existing records.

## Acceptance in progress

The working branch feat/tactile-bag is based on 17a6b54, the consolidated Pumpworks and town candidate. The disposable PostgreSQL and browser fixtures are the only test services. The saved previews and databases stay stopped.

First-pass Chromium and WebKit cases cover direct mouse rearrangement, touch inspection and use of the real local saw. Chromium also executes real touch-pointer drags through browser emulation. The two engines passed 26 focused cases covering the icon grid, hover and keyboard previews, touch edge scrolling in Chromium, keyboard or pointer rearrangement, the first planter and the existing forge route. The WebKit keyboard cases use Option+Tab to focus every control. A visual review prompted compact phone tabs, clearer drop cues and more room around labels. Complete the connected equipment and tailoring paths and the exact three browser groups before merge. Actual phone feel remains a playtest question.

Next, have a player place a newly collected craft, switch weapons, and pack a tool without reading instructions. Check whether they find the gear slots and can scroll while holding an item on a small phone. Give packing and inspection priority over additional rules for splitting or dropping stacks.
