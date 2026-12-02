# December 2 compact dungeon framing

Branch `fix/compact-dungeon-framing` follows the fully locally verified [polish candidate](https://github.com/dadbod87/idle-hands-2/commit/265edbc7f53387d8d65f8c4c4e6ba3d8a184fd5a). The issue was visible with double text, where the ordinary viewport cropped the Collector and much of the pressure ring.

A Lower Pumpworks playfield shorter than 246 pixels pulls the view back moderately and gives tall art more headroom. Framing derives from the canvas size and holds during phase changes. Current floor labels keep their original screen size in the widened view. At ordinary sizes the original framing applies. World coordinates, touch conversion, collision, health and attack authority use their existing paths.

Pair the same fictional Collector pose, position and warnings across Chrome and WebKit at six portrait conditions and short landscape. Compare clipped warnings and legible labels. Then verify the real Wheelhouse touch journey using 200% text and restore the ordinary zoom before resuming the fight. Check both across all local gates.

The tighter viewport still crops very distant threats and can crop a top edge when the staff HUD takes more space or a player is well south of the warning. A physical-device run should observe tap precision with the smaller actors and note whether anyone has difficulty using the visible arc. Keep the previous fully verified source ready before considering the hosted batch.
