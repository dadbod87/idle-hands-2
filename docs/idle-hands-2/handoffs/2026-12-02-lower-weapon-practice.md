# Lower Pumpworks weapon practice — December 2

The lower floors previously recorded the finishing blow alone. In the new combined review candidate every server-confirmed hit in a first fight contributes one mark, or two for a counter. Up to eight count toward that foe. Lower Pumpworks commits the marks for the equipped weapon together with the accepted first clear. The per-weapon Pumpworks cap remains 38. Marks already above that training cap are preserved.

A miss, duplicate action or closed Collector shell does not add practice. An unfinished or abandoned first fight drops its temporary count. A rematch may still pay its existing salvage, with zero weapon practice. The hit loop adds no database write. A stale first-clear revision rolls back the practice update with the rest of the failed transaction.

The tiny foes can teach the first rank in ordinary play. For example, two proper rod or blade counters in the first mite fight earn four marks, enough for rank 1. The original Collector can push a practiced first-time explorer into a distinct counter build. The eight-mark ceiling treats longer fights as a way to learn technique and limits the incentive to stretch a fight merely for skill. This tuning is a design decision for local playtest, with no player balance claim yet.

Check the combat reply and the Equipment bar after reload, along with the nonlethal no-write, duplicate strike, stale transaction, survival, rematch and ownership cases. Next, compare natural first runs with a rod and a staff. Observe whether players read the windup and whether the weapons feel meaningfully different. Calibrate against actual wins and practice earned before increasing the available rank cap.

The Equipment meter also gives the next reachable stat benefit. Rank 2 adds counter damage, and Rank 3 adds reach. The note uses the same functions as the fight and disappears when there is no remaining stat bonus within the local training cap.

## Pacing baseline

In a calculation using only clean counters and no prior marks, a full first clear of the mite, crawler and Collector grants 16 Rodwork marks, 18 Archery, 22 Staffcraft or 18 Bladework. This is Rank 2 for the rod, bow and blade and Rank 3 for the staff. The staff takes more openings and reaches that benefit later in the fight sequence. None reaches the current training cap of 38. The calculation applies post-clear practice to each later foe. It omits travel, misses, reach, Ward, armor, move timing and network latency. It is a tuning baseline, not a claimed player clear time or optimal build.
