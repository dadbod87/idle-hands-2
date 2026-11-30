# Café supply favors

Open the parcel shelf at the café and offer one Scrap, Timber or Supply to a neighbor. The recipient can read the offer in the Journal anywhere and use it to walk to the café. Accepting and declining happen at the shelf. Ignore an offer and it expires after four hours. A resident can have one outgoing offer and six incoming offers at a time. These numbers are playtest settings.

Materials remain available for crafting until the recipient accepts. A sender can withdraw at the shelf, and the recipient can decline. If the material was used in the meantime or the recipient has no Bag space, the server explains why there was no transfer. The server verifies each action against the current room and distance, changes both Bags in one transaction and returns the same receipt after a retry. Only participants see the offer and receive updates.

## Checks

The isolated native database suite passed 134 tests. The HTTP tests cover private reads, location, material already used, a full Bag, deadline, withdrawal racing with decline, and recovery from a failed receipt write. Chromium and WebKit each passed both connected journeys using fictional residents, the actual game, and a temporary native database. They cover accepting on a phone, retrying after a lost response, declining in a short viewport, and arriving from the Journal after an off-site notification. The saved previews, practice databases and real game data were left untouched.

## Next playtest

See whether the recipient notices the invitation, understands why they need to visit the café, and can find the relevant offer quickly on a phone. Check whether one material and a four-hour deadline are enough to help with a project. Complete all three exact browser groups and the hosted acceptance queue before release.
