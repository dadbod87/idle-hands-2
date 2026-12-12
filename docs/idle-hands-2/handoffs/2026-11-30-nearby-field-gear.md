# November 30 — nearby field gear

Use `feat/nearby-field-gear` after [lost-property guidance](2026-11-30-lost-property.md). In a shared room, open **Places → Nearby outfits** and select a resident within seven tiles. The equipped weapon appears with its illustration and name beside their outfit. Switching or packing it updates the open panel. The ordinary town sprite and existing clothes retain their behavior.

The server hydrates the appearance once per resident cache and updates it from confirmed actions. The public presence frame carries at most the equipped weapon's ID. It stays within the existing room, district and home rules and the seven-tile inspection radius. Stock, saved combat and weapon practice stay private. Malformed older field state leaves town entry available and omits its appearance. No additional query runs on a movement or broadcast frame.

## Local checks

The build and focused PostgreSQL 16 test passed on playable source `d9b3bc3`. The cold-server test opened streams before making a field request, verified the persisted look, exact seven-tile visibility, movement in and out, switch and pack, an observer in another room, no private fields in the presence item and an untouched malformed legacy record.

The connected desktop-owner and 320 × 640 phone-observer test passed in Chromium and WebKit, including 844 × 390 at 200% text size. An existing synthetic trade fixture supplied the starting equipment and work orders. The connected browser made the finish and pack requests. It checks that the open outfit loses the packed rod and keeps the vest and kerchief. It delays an existing owner snapshot refresh to verify that finish selection stays intact. Physical phones and exact hosted checks remain open. Saved previews and databases stayed stopped.
