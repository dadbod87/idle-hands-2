# December 3 — home artwork follows the confirmed display

An empty home skips the entire set of frame textures. A furnished home starts only the images its resident is allowed to see in that room. Entering the home and walking around can continue while a hanging loads. The frame is shown when its current image is ready. If the item is removed or moved to another wall during the request, its former frame stays empty. A failed image does not start a request every frame. Re-entering the room allows it to retry.

The renderer uses the existing server-confirmed home display projection and existing inventory permissions. It overwrites no residence or collection data. This keeps a larger collection of art from slowing down the first visit to every home.

## Acceptance

- Disposable public-game browser and PostgreSQL clients signed in as an owner and a visitor with a previously earned certificate and wall hanging. The fixture seeds the home, resident positions and prior unlocks. Players use the actual display and move commands. The browser delays the hanging image twice without replacing its bytes, database state or API responses.
- The empty owner and visitor each request zero keepsake images. The visitor requests only the two authenticated display images as they are hung, sees both exact paintings, and sees the new position after the owner moves the delayed hanging. The former wall stays empty. The existing phone tap, desktop, short and 200 percent display actions remain covered by the same test. Mobile coverage uses emulation.
- Controlled visual evidence and exact run folders are indexed in the December 3 playable report. Carry this forward in the combined release candidate only after its full game and database checks, three browser shards and exact GitHub checks. This feature branch has no hosted Actions run.
