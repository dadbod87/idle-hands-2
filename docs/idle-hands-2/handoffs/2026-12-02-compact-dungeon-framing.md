# December 2 compact dungeon framing

Branch `fix/compact-dungeon-framing` follows the fully locally verified [polish candidate](https://github.com/dadbod87/idle-hands-2/commit/265edbc7f53387d8d65f8c4c4e6ba3d8a184fd5a). The issue was visible with double text, where the ordinary viewport cropped the Collector and much of the pressure ring.

A Lower Pumpworks playfield shorter than 246 pixels pulls the view back moderately and gives tall art more headroom. Framing derives from the canvas size and holds during phase changes. Current floor labels keep their original screen size in the widened view. At ordinary sizes the original framing applies. World coordinates, touch conversion, collision, health and attack authority use their existing paths.

Pair the same fictional Collector pose, position and warnings across Chrome and WebKit at six portrait conditions and short landscape. Compare clipped warnings and legible labels. Then verify the real Wheelhouse touch journey using 200% text and restore the ordinary zoom before resuming the fight. Check both across all local gates.

The tighter viewport still crops very distant threats and can crop a top edge when the staff HUD takes more space or a player is well south of the warning. A physical-device run should observe tap precision with the smaller actors and note whether anyone has difficulty using the visible arc. Keep the previous fully verified source ready before considering the hosted batch.

The `fix/staff-phone-controls` follow-up addresses crowded captions Terra spotted while comparing views. It keeps the existing four actions in one 44-pixel row. The labels grow until the row width calls for a cap. All captions fit and remain individually readable in the same 320 × 640 doubled-text Chrome and WebKit samples. The connected staff test checks those four targets before resuming the ordinary native fight.

## Foe poses

The `feat/collector-warning-poses` follow-up gives the Valve crawler an aimed sweep rake. The Collector dips and leans into a lunge, spreads its side vents for a pressure burst, and opens shutters to expose a brass valve for a counter. These still poses are visible with reduced motion. The existing floor footprint and HUD message remain the guide for where to move and when to strike. The Valve crawler owns the sweep. The Collector alternates lunge and pressure.

Match desktop, narrow enlarged touch and short landscape stills before and after, checking chase, legal warnings, opening and closed shell. Then run the real disposable crawler and Collector journeys and the full local gate. In a physical playtest, ask players what to do based on each cue and observe whether they recognize it without pausing to read. Stay clear of interpreting a scripted clear as difficulty balance or proof of fun.
