#!/usr/bin/env python3
"""Derive the playable grass plate from the original square."""
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'public/art/variety'
square = (root / 'ground-square.svg').read_text()
# Gameplay draws roads and water over the original grass. Preserve the full
# square illustration for historical art studies.
road_start = square.index('<rect x="448" y="704"')
terrain = square[:road_start].replace(
    '<title>ground square</title>', '<title>town terrain</title>', 1
) + '</svg>\n'
(root / 'town-terrain.svg').write_text(terrain)
