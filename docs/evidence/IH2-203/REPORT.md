# December 2 Pumpworks expedition review

The source candidate is `9d0794a1929635eeb8f4c274c02d9e6231a9b5c6` on `feat/pumpworks-chest-glint`. The recovery checkpoint is `f80c88779c74fdb3b127ee2002ab2dcc153c9511`. The independent fictional drill is `a005a8f67ea1f35a2cc0e4a044aad1dcb8c3bc58` on `design/pumpworks-corpse-pilot`.

## What players can do

- Wake at the workshop, walk to its door, and choose when to step outside. Use the Journal to reach the lower hatch, then enter when ready.
- Use the Journal’s lost-property cue to walk along the lower edge of the footbridge and turn toward the shelf. Inspect and recover the awaiting satchel. An expired record instead leads to the dry bench for an empty replacement.
- Reach the sluice stairs via a walk around the uncleared mite and crawler. Manual steering still allows each optional encounter. Choose when to descend.
- See a short glint for a fresh chest claim and a permanent empty chest. Reduced motion displays the same empty chest and receipt without the glint.

## Local verification

| Exact source | Check | Outcome |
|---|---|---|
| f80c887 | Full browser suite | 103 + 103 + 114 passed, with zero skipped, failed or flaky cases. |
| 9d0794a | Native PostgreSQL and domain suite | 690 passed, including the native recovery checks and dedicated restart proof. |
| 9d0794a | Focused connected field and chest journeys | Four field/satchel cases and two chest cases passed. |
| 9d0794a | Full browser suite | 103 + 103 + 115 passed, with zero skipped, failed or flaky cases. |
| a005a8f | Fictional recovery layout study | Direct and expired-pouch pickup paths passed in Chromium and WebKit at desktop, 320 × 640 and short landscape. The one-slot phone run conserved all three practice supplies across partial pickup and expiry. The doubled-text phone and short views scrolled to all actions. No API calls. |

The [final browser summary](expedition-browser.json) and [checkpoint browser summary](sluice-checkpoint-browser.json) record the exact clean checkouts and each shard. The [geometry sample](safe-route-sampling.json) covers 566 accepted paths to the shelf and 2,254 accepted paths to the lower stairs. The algorithm stops offering a route from locations that cannot safely reach the target. A resident can still steer away manually.

## Desktop and phone evidence

- [Fresh chest glint on desktop](desktop-stores-chest-reward.png)
- [Collected chest in reduced motion on a narrow phone](phone-stores-collected.png)
- [Lost property shelf and Journal cue on a narrow phone](phone-satchel-shelf-arrival.png)
- [Journal return link on a narrow phone](phone-dungeon-return-journal.png)
- [Settled arrival at the lower stairs on a narrow phone](phone-guided-sluice-stairs.png)
- [Fictional pouch drill on a narrow phone](phone-fictional-pouch-drill.png)
- [Fictional full Bag at lost property](phone-fictional-full-bag.png)
- [Fictional recovery in short landscape at doubled text](short-enlarged-fictional-recovery.png)

The game screenshots use disposable local residents with controlled starting conditions. The focused chest and shelf flows go through the actual connected local service. The recovery drill is a separate in-memory layout study with no database or game inventory. Terra 6.1 reviewed the captures, including the repaired narrow footer, raised shelf sign and settled stair arrival. Phone and short-screen views use browser emulation. A physical handset playtest remains open.

## Shipping boundary

Feature-branch backups triggered no hosted workflow runs and used zero hosted runner minutes. Existing PRs #108 and #109 stay in sequence. Main is an ancestor of #108. The exact #108 head is an ancestor of #109, and the exact #109 head is an ancestor of the expedition candidate. Their recent complete runs cost 49.9 and 51.0 summed runner minutes on standard public Ubuntu. Most of that time was in the browser cases. The duplicated build steps took two to four seconds each. On the 320-case local checkpoint the two longest files were Lower Pumpworks at 3.12 minutes and Pumpworks at 2.54 minutes. Keep the full exact hosted gate when the acceptance queue reaches this work. Saved previews and databases stayed stopped.
