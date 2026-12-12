# Recover home artwork after a connection drop

A visitor who loses an optional furniture texture or wall picture can recover it after the browser comes back online or returns to the foreground. The scene tries each failed artwork once per visit. It draws from the latest confirmed layout. If the owner moves a furnishing while its texture is unavailable, the recovered art belongs in the new nook. An image that keeps failing stays absent until another visit.

The connected playtest uses fictional owner and visitor accounts. It injects a temporary HTTP failure for the stool and a lasting one for the picture. Reconnection events are controlled. The successful request uses the actual SVG. The owner uses normal placement and display commands, and the visitor sends no edit commands. No production services or real accounts are involved.
