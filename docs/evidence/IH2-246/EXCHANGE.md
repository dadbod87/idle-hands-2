# Reading the Silt hopper

December 11, 2026 · Solo Chrome, 360 × 640, muted with reduced motion

| What the player sees | What just happened | Next move |
| --- | --- | --- |
| [Two short air trails](miss.png) | The swing stopped short. Enemy health stays at nine. | Close the gap. |
| [Dark shell and a curved deflection](shell.png) | The hopper has pulled its head in to charge. Health stays at nine. | Clear the marked ground or brace. |
| [Shield over the traveler](blocked.png) | A brace absorbed part of the charge. Health went from eight to seven. | Look for the opening. |
| [Exposed sides and four corners](open.png) | The hopper is catching its breath. | Strike while it is open. |
| [Bright central flash and long rays](counter.png) | One counter took four points. The opening is spent. | Move or wait for the ordinary recovery. |
| [Shorter burst](strike.png) | The follow-up took one point. | Watch for a new warning. |

The screenshots use two synthetic starting distances, with a reload after the miss. The close sequence uses the normal simulation and input clock. The opening appears even when the traveler stands over the enemy. There is no hit pause, extra reach or damage adjustment.

The server and solo game mark where a missed swing ended. FieldEffect converts a confirmed deadline once per player, service instance and encounter. Tests replay a response with a changed clock estimate, send an already expired response and then deliver new contacts without waiting for the preceding animation. Audio clips are synthesized locally and checked for length, endpoints and peak samples.

For the next human test, mute the game and ask the player when it is safe to answer the charge. Record whether the player saw the opening before reading the control bar. Phone-sized Chrome coverage cannot establish how a first-time player interprets it on a physical device.
