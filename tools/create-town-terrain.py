#!/usr/bin/env python3
"""Derive the playable grass and river plate from the original square."""
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'public/art/variety'
square = (root / 'ground-square.svg').read_text()
# This authored segment contains the original paths and their gravel marks.
# Preserve the original file for historical art studies.
road_start = square.index('<rect x="448" y="704"')
river_start = square.index('<rect x="0" y="318"')
assert road_start < river_start
terrain = (square[:road_start] + square[river_start:]).replace(
    '<title>ground square</title>', '<title>town terrain</title>', 1
)
(root / 'town-terrain.svg').write_text(terrain)
