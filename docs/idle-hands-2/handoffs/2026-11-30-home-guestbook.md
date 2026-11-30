# An optional home guestbook

Open the house panel from the Bag. The owner can open the guestbook to residents who are currently visiting. Guests choose from four short stamps and preview the complete note before signing. Their name appears alongside it while the book is open. They can change or remove their own note. Each home keeps the newest twelve notes with one per guest. The owner can remove any note and close the book while keeping the remaining notes private.

Books start closed in all existing and newly claimed homes. Closing one hides every note from current visitors, even if a guest already has the panel open. A guest whose note remains can still take it back. Guests elsewhere receive no book data. Notes do not award materials or skill, and other players cannot send custom text.

The server verifies the active resident, plot and authorized position. It locks the visited plot, caps the stored notes, and writes a receipt in the same transaction. It does not lock a visiting homeowner's other plot. Competing notes and owner controls refresh through the existing room event. Outside and public snapshots keep the book out of the response. Closing or leaving a house clears open guestbook views across tabs before rereading the current scope. An older response, including a delayed successful doorway reply, cannot bring back the notes. A visitor needs a working scope stream and a fresh read after reconnect. The original pending command remains available for exact retry.

## Checks and next playtest

The guarded database test covers old houses, default-closed books, wrong actor, outside and wrong-home requests, recovery from an injected receipt failure, exactly-once replay, two homeowners signing across visits, withdrawal, owner moderation and the twelve-note cap. The local browser test uses fictional residents and a temporary connected town. It covers rapid navigation, preset choice, a live viewing peer, closing and withdrawal on a narrow touch layout, and the house exit. Chromium and WebKit also exercise a real note write whose response is intercepted, the owner closing before that visitor retries, and a guest leaving through a separate tab while the book is visible, a successful doorway response held across closing, and a brief test stream outage. No real resident or saved preview was used.

Observe whether guests discover the book through the house panel and understand that it is optional. Consider a world prop only if the current entry proves hard to find. Keep exact integrated and hosted acceptance before any merge.
