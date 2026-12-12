# Nearby chat in the practice town

The Chat button opens a small journal and one-line composer. Say something within earshot in Town square, Mossbank or Hidden Valley. The current speaker's text appears briefly next to the actor when they are visible. The Chat journal keeps timestamped lines for the residents who originally heard them. Travelling leaves room access behind while preserving earlier messages in the journal. Players can also reach Chat from the Activity journal and hide the speech bubbles there.

The server uses confirmed feet, the current room, the signed fictional resident and its open connection when resolving who hears a message. Private rooms, remote rooms and offline residents receive nothing. The original audience retains up to 40 lines for 30 minutes in the practice service's memory. Repeated delivery of the same request returns the original receipt. No message reconnects itself to a different audience. A restart clears the chat history. Both the journal and the speech bubble render literal text. Talking leaves game progress alone.

## Verification

Three focused unit checks exercise literal markup, room and distance boundaries, limits, expiry, changed payloads and receipt replay. The supported native PostgreSQL suite passed 131 tests. Its new HTTP case uses three fictional residents and verifies authenticated sender, one live event, audience history, offline refusal and no additional economy snapshot. Chromium and WebKit each passed both focused cases. Browser checks drive the real composer and hold the first successful request's response to prove one receipt on retry. The phone view verifies a clamped bubble that fades, an intact journal, its timestamp and a reload. The short landscape check at 200% text verifies access to Send and room exclusion. The tests keep the fictional browser observers awake while switching contexts and restore native visibility before reloading. The normal third browser group now includes both cases.

## Next playtest

Check that the bubble is easy to attribute when several actors stand together and that the phone keyboard leaves Send within reach. Tune the audible range or history after resident feedback. Participant accounts, block and report workflows, moderation and retention policy, and real-device review remain required before a live social release. Direct and party chat are later slices with their own audience rules.
