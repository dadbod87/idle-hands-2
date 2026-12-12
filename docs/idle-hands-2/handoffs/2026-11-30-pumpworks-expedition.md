# November 30 — the Flooded Archive

Review branch `feat/pumpworks-route-journal` continues the [November 25 Lower Pumpworks outing](2026-11-25-lower-pumpworks.md). Start in connected practice with a fictional resident. Go to Upper Pumpworks in Willow meadow, equip a field weapon at the survey locker and take the Lower Pumpworks hatch.

## Play the archive and return

- Open **Places** on either dungeon floor for the **Route card**. The diamond marks your position. Choose the matching route below the map to walk there. The card explains when the freight lift opens and which chests are guarded or collected. A guarded chest becomes a destination after the guard is defeated.
- Walk to the **Flooded archive**. The west passage reaches the stairs without entering the crawler’s territory. The east alcove contains the valve crawler. Leave its marked fan, then close in during recovery. The Archive chest gives one supply per resident. The Stores and Kiln chests and the optional Collector route still give their own rewards.
- **Strike**, **Shoot** or **Cast** with the equipped weapon. Confirmed hits have a rod arc, an arrow or a staff pulse. A bow draw requires holding still. Existing skill ranks apply to reach and counters inside the dungeon. A first clear awards one mark for a finishing strike or two for a finishing counter, subject to the existing Pumpworks rank cap.
- If you packed the survey locker’s oatcake and take damage, **Eat** or press **F** to restore up to three health. It consumes the same one-use ration you carry upstairs. The health change and ration consumption commit together. The lamplit bench is still available when you have no ration.
- **Journal** records confirmed chest claims and the freight-lift shortcut. Open the route card again from the entry inside the dungeon. The entry also appears after leaving the dungeon and reloading. The Overdue Gauge has its own entry with the home display instruction.

During the server-confirmed attack recovery, the strike button keeps its place and shows diagonal notches. The updated button and keyboard shortcut leave the turn alone by waiting for the next ready state. Movement, Brace and a staff’s Ward remain available under their existing rules. A fresh room update makes the attack available again.

Only the resident can see their encounter, chest receipts, and field practice. The crawler is an optional route and its sweep only hits the marked sector. Field progress is awarded in the same database transaction as the clear. A chest claim awards its materials once, and a full Bag leaves the chest available. A lost ration response can replay its receipt without healing again. No database migration is needed for existing saved outing records. Connected clients and server use protocol 17 together.

## Local verification

Playable source `b6b748d` passed the build, 490 ordinary tests and 119 tests with disposable PostgreSQL 16.16, including the real HTTP suite and dump/restore with matching PostgreSQL 16 tools. The ordinary run reported 39 database-dependent skips. This targeted native run is separate from the full hosted database gate.

Chromium and WebKit each passed five connected dungeon cases. They exercised keyboard and phone controls, a 2560 × 1440 desktop, 320 × 640 portrait, 844 × 390 short landscape, the side routes and the Collector’s existing reward, a spent ration, the Journal across exit/reload, and actual bow and staff hits. One test deliberately held a real field GET response after the ration and before the practice award. The open Bag caught up without reopening. The movement, combat, ration, chest claims and skill writes ran against the real disposable server using fictional residents. Browser fixtures supplied starting positions and test gear. Real-device testing and first-player pacing are open.

Terra 6.1 reviewed the desktop and phone captures. The map numerals near the entrance are still small on a narrow phone, with full-sized route choices listed below. In short landscape the fight and all three controls are visible, with a chest label partly clipped at the playfield edge in one capture. Astra 6.2 reproduced and rechecked the draw feedback, route status and delayed Bag refresh issues. Existing progress reads forward with safe defaults. A rollback to an older build needs a compatible reader for dungeon records written by the newer build.

The three hosted shard lists collect 301 disjoint cases (92, 90 and 119). This backup branch triggered zero hosted runs. Full exact-head hosted acceptance remains pending. The recent [PR 109 check](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) took roughly 51 aggregate runner minutes. Keep related UI and authority changes batched before the next hosted gate.

## Playtest follow-up

Have a new player find the west passage, notice the shape of the crawler’s warning, and decide when the one ration is worth using. Then ask them to reopen the Journal outside the dungeon and use it to find the route back. The encounter is deliberately optional and the starting archive chest is fixed. Cooperative battle rewards and repeat loot remain future slices.
