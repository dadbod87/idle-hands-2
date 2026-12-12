# Keep the equipped traveler in view

[Phone before equipping](phone-bow-inspect.png) · [Phone after equipping](phone-bow-confirmed.png) · [Desktop](desktop-bow-confirmed.png)

Open Bag → Gear, then inspect an item. The portrait beside the title shows what is currently worn. Use the return arrow on the portrait to close the comparison and focus the original item. When the item moves from its pocket to an equipped slot, focus follows it. This never issues an inventory action.

The header shares the character sheet, gear layers and confirmed state of the full portrait. The pocket, ordering, identity and save format stay unchanged. The comparison uses current training and retains the existing item actions.

## Local checks on December 11

* In Chrome, inspect the Field bow with the Sounding rod equipped. Confirm the comparison shows the reach and recovery trade. Returning leaves saved state unchanged. Equipping changes both portraits together. The same button works on the 320-pixel layout at doubled text size.
* In the mock shared-town phone journey, hold a change from the Inkwood hood to the Clerk cap. Press Enter again. The command count stays at one during the attempted swap. Reject it and confirm the original hood remains visible in the header and in the world, with the rejection shown on the selected card. Return to the cap without submitting another request.
* Also exercised pocket persistence, rearrangement, drag cancellation, the saw, the Tool slot and shared peer headwear. These browser checks use synthetic saves. Physical touch hardware remains untested.
