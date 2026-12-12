# December 2 — Collector reward receipt contract

The companion [reward route study](2026-12-02-collector-reward-routes.md) shows a distinctive rare drop, a separate craft and a quest. This design branch adds the small server-side state model needed for the dial. It is imported by design tests only.

## Trial pacing

Use one opportunity per six hours as a playtest starting point. This is independent of the existing 24-hour salvage pickup. A first clear, loss, or rematch during the cooldown cannot roll. Five verified eligible wins without a drop open a separate recovery claim. Five opportunities take at least twenty-four hours from the first successful roll, and there is no reason to wait by the bell. While the window is closed, a rematch can still be fought under the current game rules.

The saved model keeps at most five win receipts and one recovery receipt. Replaying a settled encounter returns its original result. A permanent owned state ends both routes. The private projected summary reports the stage, not the original request IDs. An older save without this optional record starts with no recorded attempts. An invalid saved record refuses to create substitute progress.

The browser concept still uses fixed example outcomes. The six-hour and one-in-eight values are for playtesting. No server clock, actual drop rate, account or salvage rule has changed.

## Integration order

1. Hook only the final server-verified winning transition and supply a server-owned draw. Verify the browser may submit combat input but cannot submit an award outcome or an eligible clock.
2. Save the bounded record alongside the owner’s dungeon progress under the same revision guard. If an acknowledgment is delayed or lost, reload the committed receipt. A stale commit must never reevaluate the draw against newer data without first checking the original encounter.
3. Keep the first-clear award and optional scrap separate. Allow recovery without a material Bag slot. Test simultaneous final inputs and a real restart against disposable PostgreSQL before treating a modeled JSON reload as persistence evidence.
4. Give the dial original display art and an owner-visible Journal entry. Show the actual award route, keep the first-clear gauge distinct and verify a visitor can see only an explicitly displayed dial. Use a physical interaction for the recovery claim with a checked server location.

A positive player result is understanding in one glance whether the dial dropped, another note was earned, or the recovery is ready. Announce a win even when the rare-drop window is closed. Leave ordinary story and defense progression independent.
