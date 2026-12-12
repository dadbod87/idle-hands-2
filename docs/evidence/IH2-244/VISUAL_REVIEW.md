# The market at walking scale

December 11, 2026 · original illustrated town

[Before](before.png) · [After](art-desktop-front.png) · [Phone](art-phone-w.png) · [Short landscape](art-short-front.png) · [Gear](../IH2-243/gear-comparison.png) · [Combat](../IH2-243/pumpworks-phone-counter.png)

Keep the illustrated direction. The stamped paper, muted greens and warm terracotta give the town an identity. The triangle over three repeated boxes made the central market look temporary. The straight flower beds read as two more buttons. At 1440 wide the market worker competes with the traveler for attention. At 360 wide the camera is close enough to see the blanket roll and clasp, but the action bar in combat leaves little space for the opponent.

## First change

Build the roof in staggered courses, give the timbers depth, frame the sign with painted canvas, put light in two hanging lamps and group the wares by shape. Keep a gap in the display behind the player's shoulders. Use different leaves and flower heads in low drifts along the lanes. Keep the fair flags reserved for actual progress. No new prompts or collision. The market and three flower arrangements are rendered once per texture manager at twice display resolution. About 1.26 MiB of RGBA texture pixels before platform overhead and CPU copies. No external art, fonts or extra network requests. See [drawing code](../../../src/phaser/MarketArt.ts).

The original scripted walk set the initial feet to (87, 30.5) on a clear afternoon. Repeated the walk in local Chrome using the production build at 1440×900, 360×640 and 844×390. Keyboard movement crossed turf and stone, the marks cleared on stop and stopped spawning with reduced motion. No page, console or HTTP errors observed. These are emulated screens. Captures show the lighting study label because the comparison fixes the time of day.

## Where to spend the next art session

1. Give the traveler a stronger silhouette at distance. The hat hides the eyes straight on. Separate the hat brim from the eyebrow line, add a light shoulder seam, shift the weight over the planted foot and check every outfit. Compare a modest optional closer camera at the same feet. Preserve the current overview for navigation.
2. Trees, grass and rectangular road edges are the next largest flat areas. Repeat the market standard at the starting depots and soften the road margins. Keep path boundaries clear. Avoid painting decorative objects that look like resources without a matching action.
3. In a phone fight, keep the next enemy motion and exit visible while secondary navigation recedes. Keep an immediate way back to food, bag and retreat. In Gear retain the outfit and selected item when reading the comparison. Avoid more text below the fold.
4. Compare on a physical phone with a new player. Can they find themselves, tell which way they face, see what can be used, and explain what changed after a counter with audio off?
