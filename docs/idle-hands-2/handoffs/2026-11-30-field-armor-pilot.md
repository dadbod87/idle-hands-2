# Field armor condition pilot

The connected practice build on `feat/field-armor-repair-pilot` extends the earned-training candidate. The Bag shows condition and effective Armor for the separately owned loan and riveted vests. The upper and lower combat HUDs call out worn and broken equipment. The Dry-side Forge shows the restored condition, price and repairs remaining. Use the survey locker to exchange a broken loan vest for free.

| Vest | Fresh condition | Service |
| --- | --- | --- |
| Padded loan | 24 | Exchange only after it breaks |
| Riveted | 100 | Restore to 80, 60 and 40 for one Scrap per repair. After the 40-condition service life ends, replace for two Scrap and one supply. |

Each hit that benefits from protection wears two condition. The hit that breaks a vest still receives that protection. No condition is spent on a miss or when blocking already absorbs the hit. A broken vest provides zero Armor. Replacement keeps the earned forge work, practice and chosen finish. Older vests start at full condition. At the defensive upper field-record revision limit, lower damage still settles while the capped gear record stays readable.

The server checks the resident’s station, revision, ownership and stock. The condition change, charged materials and receipt commit together. Retrying the same request returns its receipt. The same resident’s active tabs refresh material counts after payment, including after a previously started snapshot settles. Hits on the lower floors save wear, Health and any defeat checkpoint as one operation.

## Local acceptance and next steps

The local build, 499 ordinary tests, design and plan checks passed. Eight focused native PostgreSQL tests passed across the upper and lower encounters. The tests injected failed saves at the forge and at a defeat checkpoint, then verified the stored condition, Health, materials and position before retrying. Chromium and WebKit exercised the Forge, locker and Bag at 1440 × 900, 320 × 640 and 844 × 390 with enlarged text. These used fictional residents with seeded condition and stock. The two-tab check held a genuine pre-repair snapshot, then released it after the server confirmed payment. No physical phone or saved practice service was used.

Next, play at least two expeditions on the same resident. Check whether players can explain repair limits and whether they choose to craft instead of only borrowing. Revisit the loan lifetime and material prices from that evidence. Complete the full database checks and three exact-commit browser groups before a later merge. The solo preview retains its existing equipment behavior. Trading, multiple crafted copies, repair kits and salvage belong to later designs.
