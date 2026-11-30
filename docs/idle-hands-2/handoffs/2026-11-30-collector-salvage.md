# A spare part from a Collector rematch

After collecting the original Collector trophy, ring the bell for an optional practice fight. An eligible win leaves one Scrap in the salvage tray on the approach to the chamber. Collect it with the nearby action. Places shows the tray and whether it is ready. The floor art has a visible brass part while it is ready. Inspect an empty tray to see when the next eligible win can pay. On a short screen the countdown stays in the action itself.

The tray holds at most one unclaimed part. Collection starts a rolling 24-hour wait. A full Bag leaves the Scrap in the tray. Practice fights are still available during the wait. They do not award another trophy or a training point. The original chest remains unchanged. One Scrap is enough for one riveted vest repair under the current trial price.

The server requires the saved trophy, a confirmed win, the correct resident and an accepted approach. It saves the stock and pickup receipt together. A retry of the settled pickup recovers the same receipt even if the resident moved. If a win cannot stock the tray because a write fails, that floor's active outing still records the win. The resident can retry collection directly at the tray without another fight while that outing stays active. A prolonged outage that clears the outing before a durable write can still lose that unconfirmed salvage.

## Checks and next playtest

The native Lower Pumpworks tests drive actual remedies for full and stale Bags, retry across process restart, duplicate pickups, ownership, next-day pacing, and two injected write failures. A browser journey uses a fictional resident with an earned trophy and pending reward so it can exercise actual travel, pickup and the countdown in a guarded disposable database. Chromium and WebKit verify the touch and keyboard controls, another active tab and a short view with 200% text. Terra identified the short-screen timer clipping and suggested moving tray art away from the resident’s feet. The follow-up separates the rim from the approach point and keeps the timer in the action. No saved player or hosted town was accessed.

Watch whether occasional rematches feel worthwhile after the trophy. Change the material yield or recovery interval only after comparing the effort and wear with other routes to Scrap. Keep the full native/hosted acceptance gates before release.
