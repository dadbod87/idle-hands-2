# December 15 • Sound, combat and walk-in buildings

## Sound candidate

New players should hear the world. Start effects and the score on the first gameplay gesture. Keep explicit mute, zero volume and the separate music and effects choices across reloads. Retain the existing company music key. Solo music gets a separate saved preference. The rain layer is still optional. No background playback on hidden tabs.

Based on 1fafa361. TypeScript checked. Built with `node tools/portable-solo.mjs` and tested with `node tools/check-sound-defaults.mjs` in offline Chromium using keyboard and emulated touch. The check observes running audio contexts, mute across reload and independent reactivation. It does not measure perceived volume or certify physical devices. Before integration run the broader browser suite. Existing manual opt-in cases in place-music, counterclerk, briar-hollow, unclaimed-parcel, lower-pumpworks, shared-trades and the meadow-pair check should either start with an explicit saved mute when testing opt-in, or assert automatic activation after gameplay. Keep a fresh-profile test with no overrides.

## Owner direction and proposed playtest

The owner wants less reliance on text in the crab encounter, consistent sounds across combat and ordinary actions, and some buildings that can be walked through continuously. Preserve the option to load separate interiors where useful.

1. Show the Counterclerk raising a particular claw, a moving reflection across the stones, a readable safe landing and a visible seal cracking. Retain the three-stone decision, one heart and existing rules. Keep optional instructions and input alternatives. Test if a new player can anticipate an attack with sound muted and the longer explanation collapsed.
2. Reuse world-sounds, combat-cues and the existing Moonpool accents. Differentiate windup, dodge, block, contact, counter, recovery and victory. Try a latch and hinge at a shop, a heavier gate at a fort, saw strokes for wood and hammer strikes for metal. Play once per confirmed action. Cap overlapping sounds and keep dialogue audible. Capture new gameplay with actual effects enabled.
3. Prototype a walk-in vendor stall and a small fort courtyard on one continuous map. Fade only the roof or near wall obstructing the player, keep the exterior and exits visible and preserve camera, movement and combat. Test walking around the perimeter, entering and leaving, buying from a vendor and avoiding an enemy around a corner. Walls should block movement and attacks even while transparent. Check touch targets, NPC depth, enemy pursuit and two players on opposite sides of a threshold. Keep separate scenes for bigger or private spaces.

These three design items remain proposed work. The sound default is the only gameplay change in this candidate.
