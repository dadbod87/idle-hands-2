# First session and traveler review · December 11

## Acceptance sequence

The [December 11 checkpoint](../../idle-hands-2/handoffs/2026-12-11-continue-idle-hands-2.md) identified the integrated game at 08a1a39b. It contains both queued changes in order. The 753-commit difference to the documentation handoff includes the documentation commit. A second merge of every historical working branch would duplicate changes or replace later designs. The source audit retained the integrated lineage, separate study branches and the December 4 evidence archive.

- [PR 108](https://github.com/dadbod87/idle-hands-2/pull/108) at df1c22bf passed 593 game/database and 255 browser cases. Checked the earned-hood entitlement, visible equipment, stored choice and version boundary. [Main 401b904c](main-after-108.json) passed 593 plus 255 distinct cases across all three browser reports. The build archive contained 4,579,377 uncompressed bytes including optional assets. That value is not initial network transfer.
- [PR 109](https://github.com/dadbod87/idle-hands-2/pull/109) at 4d1812ed passed 596 game/database and 257 browser cases. Reviewed the cap, interpolation of confirmed positions, gesture expiry and admission, district-scoped map, touch guard and nearby mounting before taking the draft to ready. The original PR artifacts had aged out. The job conclusions and original run logs were still available.
- A new local run at 66d2b495 with unchanged integrated game source passed **783/783** using Node 24.22.2 and PostgreSQL 16.16. An actual disposable restart retained the outing, jobs, receipts, home state and signed session. The saved databases and previews were not started.
- The exact 08a1a39b browser run found a stale Journal expectation. The trace recorded the correct local pickup time introduced by 05df904b. Updated the test to check the browser-local time, exact ISO deadline and state one millisecond before completion. Kept the readiness, inventory, explicit pickup and removal assertions. The isolated Chrome rerun passed. No game timer changed.

## What a player can feel

1. A traveler has a chestnut pack, rolled sage blanket and brass clasp. It turns with the body and settles between steps. The same straps appear in Gear. A cape conceals the pack and it disappears while resting. It is cosmetic and implies no extra inventory or recovered field satchel. [Desktop](desktop-w.png) · [Phone from behind](phone-w.png) · [Side view](phone-d.png) · [Short viewport](short-front.png)
2. Each actual stride can part grass, scatter grit or scuff paving. A market carrier or orchard keeper can pause, turn and resume without jumping ahead. A nearby player cannot repeatedly interrupt the worker by rocking across a boundary. The two reusable marks, worker clocks and procedural pack art are local. No new database fields, commands, server polling or charged assets.
3. The bell sends out two sound waves even on mute. A confirmed counter presses the hopper down, holds its pose for 50 ms and settles around its planted feet. Ordinary strikes are lighter. The game clock, collision, range and movement remain unchanged. Reduced motion retains static contact cues. [Bell](pumpworks-phone-practice.png) · [Counter](pumpworks-phone-counter.png)
4. A tap on packed equipment now shows trained values beside comparable equipped values. A longer reach can come with a slower recovery. A diamond and star distinguish uncommon and rare items alongside the written labels. A player can see how many marks remain to the next rank. [320-wide comparison](gear-comparison.png)

## Verification and limits

The market captures come from a local Chrome prototype with only the starting position and daytime weather set. Keyboard movement crossed grass and paving. The tests checked that marks clear at rest and remain absent while moving under reduced motion. The final focused run passed six cases covering mouse, keyboard and touch Gear inspection, full Pumpworks play at desktop, narrow and doubled-text landscape sizes, the workers and market contacts. The comparison fixture supplied the two ordinary locker items through local game rules. Combat started at the hatch and used ordinary input and real time. The full local game tests without a database passed 569 with 85 database-dependent skips. The earlier 783 run predates the new presentation and scheduler tests. Neither result substitutes for the final hosted checks.

The hero is still small on a wide desktop. Next compare a modest camera adjustment with the present view on the same street, keeping the reach and foot anchor fixed. Test busy outfits under headwear and improve the character's base gait before broadening content. The short combat screen still devotes substantial space to permanent navigation. Check actual phone comfort, input latency and frame budgets before invitations. Browser viewport emulation is not physical-device acceptance. No retention or subjective fun metric was measured.

## References and original decisions

- [Original UO and Diablo comparison notes](../../idle-hands-2/handoffs/2026-12-02-paper-doll-item-previews.md) and [Blizzard's item examples](https://news.blizzard.com/en-gb/article/24077223/galvanize-your-legend-in-season-4-loot-reborn) informed a short list of relevant tradeoffs. In this game use the owner's practice marks and current training, with the old value beside its replacement.
- [Path of Exile 2 community build example](https://pathofexile2.com/build/d2X2Ix) connects equipment to skill choices over time. The [fitting experiment](../../idle-hands-2/design/BUILD_AND_LOOT.md) proposes a reversible choice on an existing tool. It remains a proposal.
- [Sucker Punch on environmental motion](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) informed the relationship between ground and motion. Use our own road geometry and the foot's actual movement.
- [Guerrilla on enemy behavior and combat cues](https://blog.playstation.com/?p=357719) informed the visible distinction between an opening and an impact. Keep the existing timing and add a brief response to a confirmed event. The procedural shapes and motion code are original work for this game.

## Consolidation and return to work

[Main b3a35780](main-after-109.json) passed 596 game/database checks with zero skips and 257 distinct browser cases. Both post-merge runs succeeded on attempt one. The two runs used 54 + 54 job minutes rounded up per job. Neither required a duplicate, retry or dispatch. The prior PR runs were reused.

On 08a1a39b the progressed newcomer reached the workbench via the Journal and could open it. After immediate reload Inspect was disabled. The trace showed the last posted feet near (6.00, 6.49), about 1.80 units from the bench at (5, 5), outside its 1.25 reach. A short final stride can fall between the normal 150 ms broadcasts. On a connected arrival, settle pending movement and send any remaining step before opening. Check identity, epoch, visibility and reach again. The regression checks the server position before reload and the actual nearby stop afterwards. Keep the real maintenance minute, queued bridge kit and existing participation assertions.

The additional closed-bridge route uses Tess, a separate empty test resident in the browser fixture only. Its contract is to make and place a planter, start a kit and return to unchanged bridge state with no grants or clock jumps. The progressed route checks a different condition on the other side of restoration.

## Clean baseline result

[Full 08a1a39b summary](baseline.json) from an unmodified worktree with disposable PostgreSQL and Chrome. The three groups ran 383 unique cases, 381 passed, two failed as described above, none skipped or flaky. The longest group took 20.95 minutes. Splitting the measured file durations into the six proposed jobs gives 11.01 / 8.71, 10.03 / 7.67 and 10.18 / 10.51 minutes before setup and new tests. The updated collection is 88 + 51, 79 + 39 and 85 + 43. Hosted timing is measured separately.

The targeted Chrome rerun at 3c2efa6b passed **6/6** across both first visits and the cooperative town, starter home and trail prerequisites. [Before donations](closed-bridge-arrival.png) Tess took 14.91 seconds from starting selection to queuing the kit. [After reload](closed-bridge-return.png) the Journal correctly distinguishes the 12-hour kit from the separate minute of maintenance. On the restored route Drew queued work in 14.69 seconds and recorded participation at 81.88 seconds with a confirmed bench position and immediate reload. These are automated input times. The dense return paragraph merits a first-time reader check.

## First integrated hosted attempt

[054733b5](https://github.com/dadbod87/idle-hands-2/actions/runs/48926880843) used 68 rounded job minutes with no retry. Domain and two browser jobs passed. Four failed. The next candidate addresses all four.

- The Journal could legitimately record arrival before the test opened history. Finish the short walk and require both the arrival and the prior message in order.
- The orchard keeper waits at her first post for 4.1 seconds of capped animation time. Allow software-rendered frames to advance, and require measurable travel after disabling reduced motion. A missing sprite or frame change alone cannot pass.
- On the Stores phone capture the wall probe read ink (35,54,49) beside void (32,49,47). Give the stone face six of its existing eight pixels and keep the same contrast assertions.
- In the desktop interruption test the 380 ms practice draw completed before the locator finished clicking. Resolve an unobscured canvas destination before starting the draw and send normal pointer input immediately after confirming the draw. Keep the cancellation, no-shot, unchanged state and live counter assertions.

See the [market review](../IH2-244/VISUAL_REVIEW.md) for the rendered comparison. Earlier screenshots here describe the first traveler pass.

Five focused checks passed in local Chrome with a disposable cluster after the graphics revision. Journal history, Stores on phone, Market Shelter award and home display, 2K orchard and roof fade/collision all passed. The timed interruption change awaits the hosted suite. No fixture services retained.

[1438d634](https://github.com/dadbod87/idle-hands-2/actions/runs/48928630139) used 103 rounded job minutes on its only attempt. The earlier four failures all passed. 383 of 385 browser cases passed. Briar Hollow lost the entire 1160 ms warning while the test made separate state, coordinate and actionability calls. The canvas tap alone took about 895 ms. Keep both residents connected, put the player in front after the wide screenshots, read warning and target in a single rendered frame and use ordinary touch coordinates. Preserve full health, audio count, opening, both attacks and ownership checks. The clear-weather steering test held right for twelve frames and persisted a position far enough east that the next fixture's doorway was 16.66 pixels outside the canvas. Start the independent drizzle measurement at its original fixture feet. Keep the twelve frames, visibility, transform and real interior transition assertions. Both changes are confined to browser tests.

[adec3c44](https://github.com/dadbod87/idle-hands-2/actions/runs/48930640381) used 98 rounded job minutes on one attempt. The weather test passed. Three timed exchanges failed. The Briar replay recorded the second tap reaching the server 37 ms after the counter opening. Move audio inspections after the second touch and capture the opening concurrently. The Pumpworks trace jumped from pursuit to 910 ms into a 1180 ms warning between two arrival polls. Check arrival more often and read feet and warning together. In the Lower Pumpworks sample the confirmed guard, pressed button and rendered effect in the same frame, after the resize. Require a successful brace before attacking. No play clocks, damage, cooldowns or acceptance assertions relaxed. All five corresponding desktop and touch cases passed together on local Chrome and disposable PostgreSQL in 1.9 minutes.

[3ab00287](https://github.com/dadbod87/idle-hands-2/actions/runs/48932749565) passed 384 of 385 including all Pumpworks cases and the full mobile Briar fight. One attempt used 101 rounded job minutes. At the final desktop keyboard exchange the server reported “Too far” with the foe at (12.50,10.52) and the player at (14.33,9.93), about 1.92 units apart. A fixed key hold overshot the 1.8 reach. Return the peer to foreground desktop size, steer by actual displacement and correct any overshoot with an ordinary floor click. Require the real opening and enabled counter before pressing Space. Preserve full health, silence and damage assertions.

## Accepted on December 11

[PR #110 evidence](pr-110.json) · [Main evidence](main-after-110.json) · [Matched case list](COVERAGE.md) · [Closeout and timing follow-up](../../idle-hands-2/handoffs/2026-12-11-accepted.md)

The merged source passed all checks after one failed-job retry on main. The remaining concern is repeatability of the Mossward phone test. Actual phone performance, input comfort and onboarding comprehension need separate review.
