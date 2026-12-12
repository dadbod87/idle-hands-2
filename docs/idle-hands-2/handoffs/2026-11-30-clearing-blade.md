# November 30 — clearing blade

Use `feat/pumpworks-clearing-blade`, above the [Flooded Archive review](2026-11-30-pumpworks-expedition.md). File a first completed survey at the Upper Pumpworks inspection desk. Return to the survey locker and choose **Borrow clearing blade**. The old weapon is packed, and **Bag → Equipment** shows the blade’s stats and separate **Bladework** progress.

The blade deals two damage on an ordinary hit and three on a counter at close range. The sounding rod still gives the stronger counter and longer reach. The blade uses the same existing practice cap, so it offers a different fighting style without creating a new way to farm marks or consume resources. Its original illustrated sprite appears in Bag and in the resident’s hand in Upper and Lower Pumpworks. A second touch can activate a combat control while the first is used to steer.

## Local verification

Playable source `e86abf6` passed the build and 491 ordinary tests, with 39 database-dependent skips. Six connected dungeon cases passed in Chromium and WebKit, including borrowing at the locker, carrying the blade below, landing a short counter, receiving Bladework marks and reopening Bag after reload. The browser fixture started a fictional older resident at the locker with a completed survey. The game issued the blade and confirmed the fight and practice through the real disposable database. The second-touch regression dispatched pointer events and verified exactly one server strike. Physical multitouch and exact hosted acceptance remain open. Saved previews and databases stayed stopped.
