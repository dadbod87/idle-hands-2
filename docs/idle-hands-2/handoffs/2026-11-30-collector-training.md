# The Collector’s training milestone

A resident earns one point when they collect the original Overdue Gauge from the Collector’s chest. The other two come from the filed Pumpworks survey and Pip’s deliveries. In the Journal, the Training card shows any unspent points and hints at a remaining milestone. Spend or return them at the workshop bench.

The three points can be split across Strength, Dexterity and Intelligence. Each attribute still has two tiers. A resident can focus on two areas or invest once in each. Maximum Health and Mana ceilings and weapon recovery scaling stay as they were. Training has no fee, free heal or repeat payout. An optional rematch cannot award another point.

## Verification

The native HTTP test has a synthetic resident with two earlier earned points. It refuses a third allocation before the trophy, confirms the original claim on restart, applies exactly one more allocation and refuses a fourth. It also preserves the independent workshop state. The test seeds the saved result from the legitimate Collector flow, which is covered separately in the expedition tests. No currency or real progress was used.

Both Chromium and WebKit passed a 320px touch allocation and reload into an 844×390 view with doubled text, as well as the desktop Journal hint for a resident with no claimed gauge. Toolbench reactions and stats use the actual local practice server. The combined local and hosted checks remain exact-commit requirements before acceptance.

## Lantern review follow-through

An already open Bag now gains the lantern when another tab for the same resident collects it. Packing and clipping it on outside Pumpworks also update that resident’s other tab. Both engines checked collection and a safe-room round trip. A ready order seen downstairs opens the local route card, which points back through the hatch. These checks used fictional residents and preserved the paid-order behavior.

## Next playtest

Watch whether a player who finds the Gauge notices the training point and understands the different reasons to pick an attribute. The goal is one useful choice after a first dungeon trip. Keep the three-point trial budget and record the effect on fight duration, recovery and spell use before adding more ranks.
