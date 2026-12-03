# December 3–4 playable continuation

## Requested baseline

The complete browser run started from a clean checkout of `653cd25cb3d1ffd3410acf20bf3b44f766fadbd2`. All three configured shards use disposable local PostgreSQL 16 and fictional residents. The earlier native database and restart gate recorded 755 passing checks for this exact revision. The browser run is still in progress.

## New work

| Change | Source | Current evidence |
| --- | --- | --- |
| [Home art reconnect](https://github.com/dadbod87/idle-hands-2/blob/fix/dec04-home-art-reconnect/docs/idle-hands-2/handoffs/2026-12-04-home-art-reconnect.md) | `1037a794` | Chrome and WebKit both passed. The fixture intercepted optional stool and wall-print responses with HTTP 503. A reconnect restored current moved furniture, and the persistently failing print was tried only once more. |
| [Physical guestbook](https://github.com/dadbod87/idle-hands-2/blob/review/dec04-playable-continuation/docs/idle-hands-2/handoffs/2026-12-04-physical-guestbook.md) | `9947e1d0` | Chrome and WebKit both passed with a direct phone tap, keyboard navigation, opening and closing permissions, signing, and reconnect and delayed-entry checks. A previous test caught the game reopening a dismissed guestbook during an update. The final test confirms it remains closed. |
| [Trellis ingredient routes](https://github.com/dadbod87/idle-hands-2/blob/feat/dec04-trellis-material-routes/docs/idle-hands-2/handoffs/2026-12-04-trellis-material-routes.md) | `ee078fa3` | Four crafting-view tests passed. The new live-browser harvest-and-return scenario is queued behind the full baseline run. |
| Combined candidate | `review/dec04-playable-continuation` at `54dec71a` | Build, design, roadmap, pinned skills and whitespace checks passed. Full native domain and database checks are in progress. |

The first Terra 6.1 pass found that the resident stood in front of the guestbook’s small illustration. Its placement moved to the side of the approach point. Desktop shows the recovered wall print. The original phone recovery capture shows the resident and stool, with the wall print outside the camera. Emulated layouts are not physical-device acceptance.

Keep the saved previews and databases stopped. Only guarded disposable fixtures may run. No hosted GitHub Actions runs were triggered for this work, and this checkout has no hosted acceptance or deployment. Inspect existing required checks and batch changes before a pull request.
