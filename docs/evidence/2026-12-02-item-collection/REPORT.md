# December 2 — waterways, equipment and item collection

## Review sources

| Candidate | Exact source | Verification |
| --- | --- | --- |
| Journal to private wall preview | `a113016f1ed5c7da0258b283977d37ce9a1ed720` | 322 native Chromium cases across all three groups, 691 domain/database cases, isolated PostgreSQL restart |
| Regional rivers and millrace | `cc462c8` | Seven focused desktop, 2K, touch, short and reduced-motion cases |
| Readable dungeon reward route and armor service | `3194286`, `968ac34` | 691 domain/database cases at the route checkpoint and four independent gear-condition browser fixtures |
| Visible private and public housing stage | `734d887` | 691 domain/database cases, PostgreSQL restart, desktop and 320px gallery checks |
| Actual character, gear slots and quick stats | `fe3828f`, `a87a4a2` | Focused mouse, keyboard, touch and real local drag-and-drop, including operation from either side of Bag and Gear |
| Integrated rarity and source labels | `f0b79f6107d632b3c5546dea4eb5e16f7f9bd9b7` | 691 domain/database cases, isolated PostgreSQL restart. A complete browser run is in progress on this exact clean checkout. |
| Larger tooltip text and full name in Journal preview | `0364a3b` | Three focused cases in Chrome and three in Playwright WebKit |
| Crafted and quest keepsake labels | `70f79f3` | Build and three focused cases each in Chrome and Playwright WebKit. Includes the larger text follow-up. |

## What a player can review

The Gear paper doll shows the current outfit, held item, stats and labeled slots. The existing equip action and drag path still decide where an object goes. Mouse hover and keyboard focus show an item’s purpose and comparable stats. Escape dismisses the preview. A phone tap opens an action card. Holding and moving remains a drag gesture. A rarity name accompanies the accent and the acquisition source stays visible.

The wall preview shows the selected item and leaves the explicit display decision to the owner. The Collector gauge remains a guaranteed first-clear award. Existing crafted and quest rewards also have labels. The crafted Notice Hanging and Hidden Valley First Pressing are examples of authored Rare keepsakes at this checkpoint. These tiers are choices for presentation and have no combat or economy effects.

[Desktop Gear](gear-inspect-desktop.png) · [WebKit phone Gear](gear-inspect-phone-webkit.png) · [320-pixel WebKit keepsake at 200% text](gauge-preview-phone-webkit.png)

The [independent reward study](https://github.com/dadbod87/idle-hands-2/tree/design/collector-reward-routes/tools/collector-reward-study) tests an optional lucky Collector drop, recovery progress, a craft and a quest. A [second branch](https://github.com/dadbod87/idle-hands-2/tree/design/collector-award-contract) models a bounded server receipt without connecting awards to the game. The current reward routes, odds and time windows in that study are design assumptions.

[Desktop reward study](reward-study-desktop.png) · [320-pixel reward study with 200% text](reward-study-phone-320.png)

## Evidence boundaries

Native testing used a separate, disposable practice database. Some Gear, housing and wall-preview captures intercepted fictional shared-resident records to show selected equipment, awarded items and visitor conditions. The reward study used in-memory fixed example rolls. Terra inspected screenshot readability and reported the narrow title and selector issues. Browser tests checked interaction separately. No physical phone was used.

The saved previews, protected practice database and game hosting stayed stopped. Main and the two open PRs kept their existing review state. Standard hosted runs triggered: 0. Summed hosted runner minutes this session: 0. Recent standard hosted runs [PR #108](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854) and [PR #109](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) used about 49.9 and 51.0 summed runner minutes, respectively. Browser shards accounted for about 46.1 and 47.6 minutes. The longest November 23 browser job spent 16 min 20 sec in assigned cases, 20 sec installing Chromium, and 4 sec building. The exact Journal checkpoint’s local timings also identify the Lower Pumpworks file at 3 min 10 sec and the upper Pumpworks file at 2 min 34 sec. Measure repeated setup within those scenario bodies before changing runner setup. All coverage and the three groups remain required.
