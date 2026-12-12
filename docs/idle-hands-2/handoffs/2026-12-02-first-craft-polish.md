# First-craft polish — December 2

Terra reviewed actual desktop, narrow and short captures from a fresh local browser. The three depots were legible, but the long starting note lost its last words on a short screen. On a narrow phone the button for the next depot was below the visible part of the scrap receipt. The old “Homes planned” fence and sign also showed through by the Housing Registry.

The opening note now names the three barrels or crates the player can interact with. The receipt leaves its existing layout in place and scrolls only enough to reveal the next walk. It does this after a successful saved starter collection. Keyboard activation on Collect moves focus to the next action, with the saved receipt as its spoken description. A failed save keeps its warning and offers no next walk.

The art removes the placeholder from the playable square. A narrow path and low foundation make the Registry entrance read as a building on the lane. The original study art remains in the art comparison. Existing stops, collision geometry, awards and crafting recipes apply. Normal gameplay no longer loads the obsolete fence texture.

The browser journeys start with ordinary progress and use direct world input, collection, crafting and reload. They also take the optional receipt route by keyboard and by touch. Check the next action and confirmation together, then verify the scrap-to-timber route and first planter remain easy to follow. The next player check is an unguided first craft on a physical phone. Do not advance the acceptance queue just from browser emulation.

## Returning residents

The first Field Note uses the saved room and confirmed workshop state. A ready job points at Journal, an active bench job points at the bench, a saved planter points at Bag, and returning in the dungeon points at the Route card. The note is set on an ordinary browser load or a shared resident selection. It does not repeatedly overwrite action results as the resident plays. A fresh square with missing materials still lists the three depots.

## Places search

Pressing Search or Enter in the Places field keeps the dialog open. When matches exist, focus moves to the first result. Walking still requires activating a chosen destination. Empty and unmatched queries stay in the field.

The screenshot of the first saved receipt shows both the amount and the action at 320 pixels. Terra's follow-up found the full opening note readable at desktop, narrow portrait and short landscape. The Registry path is visible across the central lane from desktop. A new spawn in portrait follows the resident closely enough that the entire Registry is only visible from nearer the door.

The local offline frame sample on the combined design measured 16.7–16.8 ms p95 browser callback gaps in four seconds of keyboard movement at 2560×1440, 3840×2160 and emulated 360×640. Each cold context reported about 710 KiB transferred and no application errors or API requests. This is a desktop Chrome measurement of requestAnimationFrame callbacks with concurrent local suite activity. It does not measure displayed frames, a physical phone, network latency or multiplayer load.

A separate direct-input check walked all three compiled viewport layouts from the original spawn to the Registry entrance. It followed the outside edge of the foundation and clicked or tapped the door to open Home visits. No destination directory, seed stock, saved player request or obsolete fence-texture request was used.

The town’s connection success has a separate announcement. Routine connection no longer replaces the resident’s first note or a combat result. An interruption still appears in Field Notes, and reconnect replaces that warning when the stream opens.

The earlier integrated browser run caught the old resident-switch expectation that routine connection also appeared in Field Notes and the Journal. The updated case checks the connection announcement independently, checks Bea’s fresh opening note in both places, and asserts that Aster’s note and the connection message are absent from Bea’s recent notes.
