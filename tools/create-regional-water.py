#!/usr/bin/env python3
"""Author quiet current and shoreline detail inside the accepted regional river shapes."""
from pathlib import Path
from random import Random
import re

ART = Path(__file__).resolve().parents[1] / 'public/art'

REGIONS = {
    'mossbank': {
        'bounds': (808, 938, 1120),
        'decks': [(456, 560), (726, 834)],
        'colors': ['#91ad91', '#638e85', '#497c79', '#5a8e86', '#9ab195'],
        'stone': '#3e6663', 'glint': '#c7dbbe', 'seed': 32,
    },
    'hidden-valley': {
        'bounds': (1220, 1365, 1408),
        'decks': [(523, 642), (899, 1013)],
        'colors': ['#aeb98b', '#88a58b', '#668f82', '#7d9c80', '#b4b489'],
        'stone': '#668071', 'glint': '#d4dbb0', 'seed': 43,
    },
}


def river_detail(region, profile):
    left, right, height = profile['bounds']
    rng = Random(profile['seed'])
    lines = []
    brisk = region == 'mossbank'
    for _ in range(64 if brisk else 45):
        x, y = rng.randrange(left, right), rng.randrange(20, height - 30)
        if any(a - 6 <= y <= b + 6 for a, b in profile['decks']):
            continue
        if rng.randrange(3) != 0:
            length = rng.randrange(15, 41) if brisk else rng.randrange(9, 22)
            reach = rng.randrange(-5, 6)
            tint = profile['glint']
            lines.append(f'<path d="M{x} {y}q{reach} {length // 2} 0 {length}" fill="none" stroke="{tint}" stroke-width="1.6" stroke-linecap="round" opacity=".46"/>')
        elif x < left + 41 or x > right - 41:
            rx, ry = rng.randrange(4, 10), rng.randrange(3, 7)
            lines.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{profile["stone"]}" opacity=".48"/>')
            lines.append(f'<path d="M{x-rx-3} {y+3}q{rx+3} {ry+4} {rx*2+6} 0" fill="none" stroke="{profile["glint"]}" stroke-width="1" opacity=".46"/>')
    if brisk:
        # Water spreads again beyond the downstream piers before the current narrows.
        for y in (568, 842):
            for x in (828, 887, 912):
                lines.append(f'<path d="M{x} {y}q-7 9 -2 20m4-14q7 13 3 22" fill="none" stroke="#d6dec1" stroke-width="2" stroke-linecap="round" opacity=".52"/>')
    else:
        # Narrow patches of shelf vegetation sit beneath the quieter eastern shallows.
        for x, y in [(1335, 198), (1339, 353), (1329, 726), (1246, 811), (1322, 1168)]:
            lines.append(f'<path d="M{x} {y}q8 5 5 19m4-16q8 8 5 16m-13-8l-2 9" fill="none" stroke="#6c8a69" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>')
    return '\n  '.join(lines)


for region, profile in REGIONS.items():
    folder = ART / region
    source = (folder / 'ground.svg').read_text()
    current = re.search(r'<path d="([^"]+)" fill="url\(#water\)"[^>]*/>', source)
    assert current, region
    assert len(profile['colors']) == 5
    stops = ''.join(f'<stop offset="{offset}%" stop-color="{color}"/>' for offset, color in zip((0, 19, 47, 76, 100),profile['colors']))
    defs = f'<linearGradient id="water" x1="0" x2="100%" y1="0" y2="0">{stops}</linearGradient>\n  <clipPath id="river-detail"><path d="{current[1]}"/></clipPath>'
    assert source.count('<pattern id="water"') == 1
    result = re.sub(r'<pattern id="water"[^>]*>.*?</pattern>', lambda _: defs, source, count=1, flags=re.S)
    assert result.count(current[0]) == 1
    result = result.replace(current[0], current[0]+'\n <g clip-path="url(#river-detail)">\n  '+river_detail(region,profile)+'\n </g>')
    (folder / 'ground-water.svg').write_text(result)
