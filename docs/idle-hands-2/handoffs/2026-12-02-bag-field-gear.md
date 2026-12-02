# December 2 Bag field gear follow-up

The combined Pumpworks and town checkpoint is `55302f4b4724aa6d412c176e1d899a96c17e47f3`. Use `fix/bag-gear-action-visibility` for the following Bag improvements. Review materials for both checkpoint branches will be collected on `docs/dec02-playable-polish-evidence`.

Terra 6.1 found the Equip field bow action outside the visible Bag at 844 × 390 with doubled text. The fixed view keeps the action immediately after the item name and state, with combat stats and condition details below. DOM and focus order match. Short landscape gives Equipment a wider panel and a shorter header. This applies to the weapon and armor rows tied to the existing field loadout controls.

At 320 × 640 with doubled text, the drag cue could also extend past the screen. The drag illustration uses the free half of the viewport around the pointer, with bounded text and room to wrap. Regenerating a cue does not resize a target or change the item, its quantity, or where the drag lands. The same action receives clicks, keyboard activation and approved drops. Layout preferences still save in the browser.

Both bugs were reproduced in local Playwright. The follow-up adds assertions that a keyboard-opened bow inspector exposes its action immediately and that a phone-sized swap keeps the entire cue visible and commits the existing swap. The Chrome case uses native touch input. WebKit uses mouse input at the same enlarged viewport. These checks use fictional equipment or workshop progress, emulated viewports and temporary localhost builds. A physical phone playtest and exact hosted checks are still due.
