#!/usr/bin/env python3
"""Author the original Copperwork Gloves on the existing resident anchors."""
import argparse
from math import pi, sin
from pathlib import Path
from runpy import run_path

ROOT = Path(__file__).resolve().parents[1]
RESIDENTS = run_path(str(ROOT/'tools/create-town-variety.py'))['RESIDENTS']
TARGET = ROOT/'public/art/tailoring'
FACINGS = ('south', 'north', 'east', 'west')
PALETTES = {
    'saddle': ('#926437', '#cf9f62'),
    'ink': ('#4c5265', '#8d9cab'),
    'plum': ('#754f71', '#bc8eab'),
}
EDGE = '#3c3834'
COPPER = '#d08e63'


def glove(cloth, seam):
    return (
        f'<path d="M-3.7-5.5h7.4v4.6l.5 1.7-1.2 3.5H-1l-2.8-2.7Z" '
        f'fill="{cloth}" stroke="{EDGE}" stroke-width="1.25" stroke-linejoin="round"/>'
        f'<path d="M-3.6-4.7h7.2v2.6h-7.2Z" fill="{COPPER}" stroke="{EDGE}" stroke-width=".75"/>'
        f'<path d="M-1.4.7l2.8.9" fill="none" stroke="{seam}" stroke-width="1.1" stroke-linecap="round"/>'
    )


def worn(rig, dye, facing, step):
    beat = sin(2*pi*(step-1)/6) if step else 0
    swing = beat*4
    lift = abs(beat)*.8
    right = 32 + RESIDENTS[rig]['width']/2
    left = 32 - RESIDENTS[rig]['width']/2
    grips = [(35, -swing*5)] if facing in ('east', 'west') else [(left+2, swing*4), (right-2, -swing*4)]
    body = ''.join(
        f'<g transform="rotate({angle:.2f} {x} 37) translate({x} 55)">{glove(*PALETTES[dye])}</g>'
        for x, angle in grips
    )
    posed = f'<g transform="translate(0 {-lift:.2f})">{body}</g>'
    return f'<g transform="translate(64 0) scale(-1 1)">{posed}</g>' if facing == 'west' else posed


def svg(name, width, height, view_box, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="{view_box}">'
            f'<title>{name}</title>{body}</svg>\n')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    for dye, colors in PALETTES.items():
        name = f'{dye.title()} Copperwork Gloves'
        base = f'copperwork-gloves-{dye}'
        item = glove(*colors)
        pair = f'<g transform="translate(9 11) rotate(-16)">{item}</g><g transform="translate(21 12) rotate(14)">{item}</g>'
        files = {base+'-icon.svg': svg(name, 56, 56, '0 0 30 24', pair)}
        for rig in RESIDENTS:
            poses = [worn(rig, dye, facing, step) for facing in FACINGS for step in range(7)]
            sheet = ''.join(f'<g transform="translate({index*64} 0)">{pose}</g>' for index, pose in enumerate(poses))
            files[f'{base}-{rig}.svg'] = svg(f'{name} worn by {rig}', 1792, 80, '0 0 1792 80', sheet)
        for leaf, art in files.items():
            path = TARGET/leaf
            if args.check:
                if path.read_text()!=art:
                    raise SystemExit(f'Regenerate {leaf}')
            else:
                path.write_text(art)


if __name__ == '__main__':
    main()
