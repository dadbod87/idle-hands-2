# December 2 — collection reward routes study

Open [Worth bringing home](../../../tools/collector-reward-study/index.html) through the static Vite study. This is a fixture played entirely in memory. The default sample demonstrates two misses followed by a drop. Append `?misses=1` to try the full recovery route. Refreshing starts a fresh rehearsal.

| Route | Prototype reward | Reason to play |
| --- | --- | --- |
| Collector rematch | Rare Blue Enamel Dial | An optional hard fight with a surprise and a visible backup route |
| Forge order | Rare Night Shift Lantern | A reliable crafting goal with a distinctive design |
| Riverwalk survey | Uncommon Waterline Pin | A destination and a memento for players who prefer to explore |

The dial is separate from the first-clear Overdue Gauge. The sample model tries a one-in-eight drop on each eligible win until the recovery notes fill, then guarantees a separate claim after five eligible wins. Duplicate deliveries with the same receipt return the original outcome. Eligibility, salvage, award persistence and clock rules are unchanged in the actual game.

A displayable keepsake gives the rematch a reason to exist without making rare drops necessary for combat. The review colors match the equipment card and each includes a plain-language rarity label. The three illustrations are original CSS studies for the reward silhouettes.

## Before connecting it

Playtest the frequency against measured rematch length and how easily a player can combine a rematch with other town activities. A 1-in-8 sample would give roughly a 49% chance of seeing a direct drop in the first five eligible wins. Any remaining players can claim it after the fifth. The five-win count and roll are tuning assumptions.

Keep the existing rematch reward and first-clear systems independent. On the runtime server, use the verified encounter ID and existing owner association to reserve one result on the eligible winning transition. Persist the receipt and recovery progress in the same transaction and reload it after a conflict. Check multiple devices, delayed acknowledgments, restart, lost fights and replay. Confirm the displayable item appears correctly for its owner and visitors before considering a larger pool. Evaluate material costs raised by the Forge route in a separate study.

Related [item rarity handoff](2026-12-02-item-rarity.md), [item reward design references](2026-12-02-item-rarity.md#first-repeatable-rare-find-proposal).
