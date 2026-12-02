# December 2 living town water

Use the road and water candidate together. The renderer draws the whole river as one irregular channel with a clay shelf, reeds, shallows and a quiet current. A small group of streaks moves downstream in world coordinates. Their positions do not depend on the camera. Water motion clips to the visible river and uses the existing ten-update-per-second cosmetic painter. Static glints remain when reduced motion switches off moving streaks.

I chose a clearer blue-green orchard pond and a sheltered, greener Founders’ pond with thick reeds, lily pads and slower ripples. The banks and their existing collision boundaries still use the authored town geometry. The bridge and survey triggers stay in their original places. There is no new water crossing or reward. The archived ground illustration still reproduces byte for byte. Gameplay draws the new water over a dedicated grass plate.

Compare a wide town shot and the two ponds at foot level in Chrome and WebKit. Check the river at short landscape at night with reduced motion and hold a movement key into a bank to verify the old boundary. Verify actual starting-state, survey float, town navigation and reload paths. Report where the view uses cosmetic light or a seeded offline viewpoint. Evaluate readability and control comfort on a physical phone before changing shore collision, fishing or placement.
