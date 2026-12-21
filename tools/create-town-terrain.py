#!/usr/bin/env python3
"""Paint the playable square's grass beneath the existing road and water geometry."""
from pathlib import Path
from random import Random

root = Path(__file__).resolve().parents[1] / 'public/art/variety'
rng = Random(248)
pick = rng.randrange
art = ['''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1536" height="1536" viewBox="0 0 1536 1536">
<title>Town meadow in dappled light</title>
<defs>
 <radialGradient id="moss"><stop stop-color="#4a765d" stop-opacity=".32"/><stop offset="1" stop-color="#67875d" stop-opacity="0"/></radialGradient>
 <radialGradient id="sun"><stop stop-color="#e9d893" stop-opacity=".42"/><stop offset="1" stop-color="#e3d789" stop-opacity="0"/></radialGradient>
 <g id="grass">
  <path d="M-8 0Q-5-1 0 0L8 1Q-2 4-8 0" fill="#3b674a" opacity=".32"/>
  <path d="M-2 1Q-4-4-8-6Q-3-6-1-2L-2-10Q2-8 2-3L6-7L3 1Z" fill="#577b4f"/>
  <path d="M-1 0L-2-8L1-3Z" fill="#e1d681"/>
 </g>
 <g id="daisy">
  <path d="M0 1Q-7-3-6-6Q-1-6 0-2Q3-6 6-6Q6-1 0 1" fill="#416448"/>
  <circle cy="-6" r="3.6" fill="#765f46"/>
  <path d="M-2-7Q-5-11-1-10Q2-13 3-9Q7-6 3-5Q1-1-2-4Q-6-4-2-7" fill="currentColor"/>
  <circle cy="-7" r="1.8" fill="#ce7941"/>
 </g>
 <g id="stone">
  <ellipse cx="4" cy="1" rx="12" ry="3" fill="#3d594c" opacity=".4"/>
  <path d="M-9-1L-6-7L2-9L9-4L10 0L4 2L-5 1Z" fill="#76776c" stroke="#4b5647" stroke-width="1.5"/>
  <path d="M-7-2L-5-6L1-8L5-5L1-2Z" fill="#b1ac8c"/>
 </g>
</defs>
<rect width="1536" height="1536" fill="#aebc92"/>''']
# Feather the transition to the surrounding meadows at the edge of the plate.
for i in range(145):
    rx, ry = pick(65,210), pick(40,122)
    x, y = pick(rx,1536-rx), pick(ry,1536-ry)
    tone = 'sun' if i % 4 == 0 else 'moss'
    art.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="url(#{tone})"/>')

def stamp(name,x,y,scale=1,alpha=1,color=None):
    tone = f' color="{color}"' if color else ''
    art.append(f'<use xlink:href="#{name}" transform="translate({x} {y}) scale({scale})" opacity="{alpha}"{tone}/>')

# Cluster at the edges of paths. No new interactive or solid objects.
for i in range(326):
    x,y = pick(15,1521),pick(15,1521)
    stamp('grass',x,y,rng.choice([.5,.7,.9,1]),rng.choice([.46,.65,.89]))
    if i % 4 == 0:
        stamp('grass',x+10,y+4,.52,.45)
for x,y in [(157,725),(226,687),(402,599),(431,905),(507,961),(644,955),
            (705,693),(858,666),(1126,644),(1211,815),(1274,759),(1355,939),
            (332,1046),(645,1110),(1050,1150),(1280,1200),(251,493),(957,454)]:
    art.append(f'<ellipse cx="{x}" cy="{y}" rx="61" ry="19" fill="url(#moss)"/>')
    for j in range(10):
        stamp('grass',x+pick(-32,34),y+pick(-4,6),rng.choice([.6,1,1.2]))
    side = -1 if x % 3 else 1
    if y % 3:
        stamp('stone',x+22*side,y+3,rng.choice([.74,.89,1.1]))
        stamp('stone',x+13*side,y+6,.53)
    color = rng.choice(['#ffefa9','#ffedd2','#ed9071','#edac78'])
    for j in range(pick(3,9)):
        stamp('daisy',x+side*pick(-27,9),y+pick(-6,7),rng.choice([.72,.92,1]),color=color)
art.append('</svg>')
(root/'town-terrain.svg').write_text('\n'.join(art)+'\n')
