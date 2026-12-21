# The bin that changed its mind

## Play the first two orders

Use [bd8cff20](https://github.com/dadbod87/idle-hands-2/commit/bd8cff20af133e2d2e8199122138fb02c711e459) on fix/dec21-depots. It branches from the draft and includes [the shorter opening guide](https://github.com/dadbod87/idle-hands-2/blob/1b585d2c/tools/OFFLINE.txt). This is separate from the automatic run, the six browser spec corrections and the Company launcher.

Open Play.html from a fresh extraction in regular Chrome. [Open Journal](solo/320-start.png), follow Find Scrap and gather each material. Close a bin and inspect it again without moving. The same bin should reopen. Follow the Journal to the bench. Make an Optimistic planter, collect it and place it from Bag. [See it in your workshop](solo/320-placed.png). Order a second one, open Lunch break and finish the first pool. Close the puzzle, reload, then open the bench through Journal. [Pool two](solo/320-resume.png) should still be there. Tab memory ends when the tab closes. Keep the game at one path in a regular browser profile and keep your previous save separate.

## What changed

- The check on 6f70bcbf opened Supplies but waited for Timber to stop being the active interaction. The Journal panel and the immediate Inspect action disagreed. The first fresh playthrough with the panel as its checkpoint confirmed that the collection itself was valid. At 320, 667 and 1280 the prior bin could still be in reach.
- The isolated movement test reproduced this at x=21.76 on the way from Scrap to Timber with 8 ms updates. In 467f7aba the guided approach now takes the few extra steps out of the overlap. Ordinary free movement, the inspection radius and server collection checks remain intact. Both directions and both square layouts are tested at 8, 16, 33 and 50 ms.
- Inspect then showed a disabled button and an instruction to press it. In 2e89b37b a fresh empty bin directs you to Journal and a full bag points to the bench. The message yields to the receipt or a network problem. On the [phone](solo/320-reopen.png) and [desktop](solo/1280-reopen.png) the instruction was in view. On short landscape it was offscreen. In 8b5530e1 the [short panel](solo/667-reopen.png) scrolls just far enough to keep the disabled button and its explanation together.
- The earlier server suite at 467f7aba reported 1,461 passes and two failures for the café and garden study source references. The new main.ts condition changed the reviewed digest. The historical inputs remain identical. At bd8cff20 only the current reference and its review note changed since 8b5530e1. All 17 focused movement, café, garden and Quay checks passed.

## Evidence

The fresh route used three independent empty offline Chrome profiles and real clicks or taps. No seeded materials, clock changes, injected responses or simulated town. The Journal led to three depots. After each collection, closing the panel and inspecting immediately reopened the same bin with six units held. The first order had a five-second deadline. The next order kept its real eight-hour deadline, supply counts and placement after the puzzle and reload. Automated routes took 18.35, 18.21 and 18.41 seconds respectively. These are scripted times.

Separate diagnostics used a staged player position, earlier reducer transactions and a fixed clock. A full 60-unit bag showed the bench suggestion. At an empty bin the test crossed the four-hour refill boundary with a simulated 3.5-second jump. Collect became available. Taking one scrap showed its saved receipt and left the action disabled. The regular offline checks also use staged progress, accelerated time, art and equipment fixtures. The packaged coastal study has its own ledger. Nothing is copied into a shared town.

The archive contains 492 verified entries. SHA-256 is `c48e4047b5852054ab17a1cb85ece379d746ae8647ea0cd5c3edee621b8a1c75`. The 8b5530e1 extraction supplied the pictures and the fresh route. Rebuilding on bd8cff20 reproduced the entire ZIP byte for byte. Only Play.html differs from the immediately preceding guide-only ZIP. The packaged solo edition has no public Company server.

With the pinned dependencies and local Chrome, reproduce from the follow-up checkout.

```sh
npm run build
node tools/portable-solo.mjs
python3 tools/pack-portable.py --solo
target=$(mktemp -d .local/first-play.XXXXXX)
unzip -q .local/Idle-Hands-2-Solo.zip -d "$target"
node tools/check-solo-first-lunch.mjs "$target/Play.html"
```

These are automated browser sizes. Physical phones, a real controller and an uncoached arrival remain open. This branch still needs full browser and hosted validation before integration.

## Integration checks

At 8b5530e1 the server trial still had the same two stale source checks as 467f7aba. Both earlier attempts stopped at 1,461/1,463. They did not reach restart verification. The source review at bd8cff20 retained every historical hash and both original tests. Build, plan, design and pinned skill checks passed. Four native collection-runtime cases passed together on the corrected checkout, including the lost reply, old metadata, fresh phone craft and saved starter receipts.

The second full packaging check at bd8cff20 passed the garden and reload at 320 and 1440, the prologue and saved dye at 320, 844 and 1440, and the two Inkwood routes through Rootglass at 390 and 1280. It passed trade cards at 320, 390 and 1280, the separate Bailiff practice route at 320, 667 and 1280 and three packed lunch cases including the five-pool finish. The unpacked archive matched every file in the packaging manifest. No prior profile was used.

Finally, **all 1,463 tests passed** without skips on bd8cff20. The native process restart preserved housing, quotes, paid deadlines and receipts, the running outing and signed session. A fresh Company check on this same revision used a fictional new account in a closed town with no stock or staged progress. It exercised three depots, a real planter, placement, a twelve-hour kit, the seal puzzle and reload. The first planter appeared after about 18 seconds of automated play. The bridge remained closed. The new depot check did not import the solo profile into Company.
