# Cancel a Bag drag without closing it

Escape cancels an item held by the pointer and leaves the Bag open at that pocket. Losing window focus or a touch cancellation removes the held illustration and slot outline without applying a drop. Ordinary Escape closes the Bag when there is no drag or item preview. Quick touch swipes still scroll, and dragging over the edge still reveals lower slots. The Gear pocket leaves out the furniture collection hint.

The same drag handler supports item stacks and Gear. The native desktop case begins a valid swap, presses Escape while the pointer is over the receiving slot and verifies no move through pointer release. It then completes an ordinary swap. The Chromium touch case interrupts a drag with a real touch cancel, verifies no move, then completes and reloads a later arrangement. WebKit exercises desktop cancel and touch inspection. These are isolated browser checks with fictional owned furniture. A physical-phone check remains open.
