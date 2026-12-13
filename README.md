# Idle Hands 2 — neighborhood pilot

[Production checklist](docs/idle-hands-2/PRODUCTION.md) · [Ten-player browser test and screenshots](docs/evidence/company/README.md)

With dependencies installed, `npm run check:offline` runs the local rules, checklist and four-chart preview tests without launching Chrome, PostgreSQL or GitHub workflows. Use the separate shared-town checks before release.

Public source: [dadbod87/idle-hands-2](https://github.com/dadbod87/idle-hands-2). A separate local game with persistent creative progress, slower progression and a cooperative town. The original live Idle Hands and its real accounts remain separate and unchanged. No public sequel deployment or cloud backend exists.

## Play a solo game

Use Node 24.22.2 for the same environment as the regression tests. In a fresh checkout run `npm ci --ignore-scripts` once. Then run `npm run play:solo` or double-click **Play-Idle-Hands-2.command** on a Mac. This builds the game and opens your default browser at http://127.0.0.1:4289/. Keep the terminal open and press Control+C when you finish. If the port is busy, check for an existing solo game window. The launcher refuses a different port because saves belong to one browser profile and address.

Pick a name in the Field Guide and try the first morning. Gather from the three depots, craft a planter, place it and decide what to leave on the bench. Visit the market while your next job runs. If you want a fight, visit the Pumpworks locker and try the practice bell before approaching the hopper. Keyboard movement uses WASD or the arrow keys. Use E or Enter to interact and Escape to close. With touch or mouse, tap the ground or choose a destination in Places.

Solo progress stays in this browser. Clearing site data loses it. Private windows and other ports do not share the same save. This launcher never starts or connects to a shared database. Shared projects, neighbor visits and connected-only gear require a separate practice service.

## Prebuilt local playtest

The solo package needs Node.js 24 on the player's machine. It runs without npm, a source checkout or PostgreSQL. It uses the same loopback address and browser saves as the developer launcher. For a fresh playtest, use another normal browser profile. Keep the profile you already play in.

1. From a committed checkout with dependencies installed, run `python3 tools/package-solo.py`. The build prints a zip path and SHA-256 digest. The zip contains the browser game, notices, a file manifest, instructions and local launchers.
2. Extract the whole directory. Read **START-HERE.txt**. On a Mac use **Play.command**, on Windows use **Play.cmd**, or run `node start.mjs` from the extracted folder. The web server binds to 127.0.0.1 on port 4289. Close the tab and press Control+C to stop. A port conflict means another copy may already be open.
3. Before distributing any candidate, verify the extracted folder from the repository root. Set `IH2_SOLO_EXTRACTED` to the full path ending in `Idle-Hands-2`. With no other player on this port, run the following in a terminal.

```sh
node "$IH2_SOLO_EXTRACTED/start.mjs" --check
node node_modules/@playwright/test/cli.js test -c tools/solo-package.config.ts
```

The first command verifies the packaged bytes served over loopback. The second launches the extracted player in isolated Chrome contexts. These are local solo checks. The separate full browser and database suites cover shared practice. No build is uploaded or published by these commands.

## Development

After installing dependencies run `npm run dev` and use the address printed by Vite. That development address has a separate browser save. The opt-in shared mode uses `/?town=1` with the dedicated local service and fictional residents. Follow the release checklist before starting a shared preview.

Run the checks listed in [release checklist](docs/RELEASE_CHECKLIST.md), including the database setup for server/browser tests. Current screenshots/metrics go to ignored `test-results/`; committed evidence lives under `docs/evidence/`.

[Planning home](docs/idle-hands-2/README.md) · [Current state](docs/CURRENT_STATE.md) · [Handoff](docs/idle-hands-2/CURRENT_SESSION.md) · [Licenses](licenses/README.md).

IH2-045 adds tree/resident variety, distinct building shapes/materials, ground detail and restrained reduced-motion-aware animation. Open `/?variety-study=1` for the responsive art review. The bounded neighborhood now links physical homes, bridge construction, one safe trail and useful first-visit guidance. Real authentication, hosted play, additional housing districts and wider neighborhood content remain later gates. Dependencies are pinned and original art provenance is recorded; no paid assets are required.

Town rhythm adds a48-real-minute cosmetic day, light weather and three authored conversations. Night/rain never change production. The field guide explains the live clock and labelled lighting studies; [the depth plan](docs/idle-hands-2/DEEP_SYSTEMS_PLAN.md) tracks future woods, growing, equipment, homes, town projects and their action animations. Those larger systems are staged, not all implemented.

The [expanded-world design package](docs/idle-hands-2/design/README.md) connects future regions, construction timers, character opening, combat/recovery and social systems to the staged neighborhood build. Its original map, phone storyboards and 48-entry catalog distinguish existing definitions from future designs; the full catalog is not playable content. The [development teaser](docs/marketing/idle-hands-2-development-teaser-v2.png) is marketing concept art with recorded provenance. IH2-052 now supplies physical starter-home/visitor interiors, one workroom expansion, paid maintenance teaching and optional return summaries in shared practice. IH2-053 adds a fixed six-real-hour bridge construction phase, honors old completed bridges, opens one safe Inkwood trail and awards a permanent home pennant for three personal discoveries. Broader catalog candidates remain future systems. See current task evidence and PR closeout for exact verification.

IH2-050 connects Bag, field guide and authored clues to the current shared task, including paid maintenance while ordinary work is queued. Returning notes describe ready/held credits without collecting them. The café remains an exterior story stop, reachable by a direct door tap. Fresh-player validation uses ordinary ungranted stock and real preparation time; separate seeded ownership fixtures are clearly disclosed. Hosting, real authentication and physical-phone acceptance remain future gates.

IH2-060adds bounded local request/stream safeguards and truthful recovered-state handling, plus a reproducible20resident protocol/load exercise. The [private-preview plan](docs/idle-hands-2/PRIVATE_PREVIEW_PLAN.md) records conditional costs, identity, backups and the required hosting decision. No hosted beta exists.

The next local activity layer is the town sketchbook: optional square-tree observations while the workbench runs, available from Bag & journal or the bench. [Activity-depth research and plan](docs/idle-hands-2/ACTIVITY_DEPTH.md) keeps the finite prototype separate from future garden, request, equipment and cooperative systems.
