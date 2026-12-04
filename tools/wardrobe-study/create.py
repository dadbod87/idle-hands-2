#!/usr/bin/env python3
"""Build an isolated, original headwear rehearsal from the existing character rigs."""
from __future__ import annotations

from argparse import ArgumentParser
from hashlib import sha256
from html import escape
from itertools import product
from math import sin, pi
from pathlib import Path
from runpy import run_path
import json
import shutil

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'public/art'
ORIGINAL = ART / 'variety'
SOURCE = ROOT / 'tools/wardrobe-study'
FACINGS = ('south', 'north', 'east', 'west')
HATS = ('none', 'clerk', 'inkwood', 'brass')
RIGS = run_path(str(ROOT / 'tools/create-town-variety.py'))
INK = '#343c36'
ACTIVITIES = {
    'orchard': 'orchard/{rig}-picking.svg',
    'garden': 'garden/garden-actions-{rig}.svg',
    'saw': 'carpentry/carpentry-actions-{rig}.svg',
    'serve': 'cafe/{rig}-serving.svg',
}


def path(d, fill='none', stroke=INK, width=1.65):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def ticket(x, y):
    return path(f'M{x} {y}h5v4h-5Z', '#e4c27b', INK, .8) + path(f'M{x+1} {y+2}h3', stroke='#705638', width=.7)


def clerk_cap(facing):
    if facing == 'north':
        return (
            path('M17 18Q17 9 23 6Q31 1 41 7Q46 10 47 18L43 20H21Z', '#55716e')
            + path('M19 17Q31 14 45 17L44 21Q31 19 20 21Z', '#78928a', width=1.05)
            + path('M31 5Q30 10 31 16', stroke='#c3ceaf', width=.9)
            + path('M27 20h10v3H27Z', '#516961', width=1.0)
        )
    if facing in ('east', 'west'):
        return (
            path('M16 18Q16 8 24 5Q34 1 43 8Q47 12 47 18Z', '#55716e')
            + path('M20 17Q31 14 46 17Q55 17 54 20L45 22H22Z', '#859d90', width=1.2)
            + path('M26 6Q27 13 32 16', stroke='#c3ceaf', width=.9)
            + ticket(38, 12)
        )
    return (
        path('M17 17Q17 9 23 6Q31 1 41 7Q46 10 47 17L43 19H21Z', '#55716e')
        + path('M17 16Q31 13 47 16L45 19Q32 20 19 19Z', '#859d90', width=1.2)
        + path('M31 5Q30 10 31 15', stroke='#c3ceaf', width=.9)
        + ticket(29, 12)
    )


def trail_hood(facing):
    if facing == 'north':
        return (
            path('M16 26L17 13Q19 4 30 4Q43 3 47 12L49 27Q47 33 38 36L32 34L25 37Q17 32 16 26Z', '#7b6758')
            + path('M32 6Q35 19 32 34M18 26Q24 30 31 32M34 32Q41 29 47 26', stroke='#c8a983', width=1.25)
        )
    if facing in ('east', 'west'):
        return (
            path('M15 23Q15 9 25 5Q38 2 47 11L47 17Q41 12 36 14Q32 17 33 28L37 33Q27 38 17 29Z', '#7b6758')
            + path('M47 15Q42 11 36 13Q31 18 32 28L36 33', stroke='#e1c495', width=1.4)
            + path('M18 15Q21 19 27 20M20 27L27 31', stroke='#ac896b', width=1)
            + path('M34 33L39 38L35 40L31 36Z', '#b48357', width=1)
        )
    return (
        path('M16 24L17 14Q19 4 30 4Q43 3 47 12L49 25L43 33L39 34L42 23Q43 14 37 13H26Q21 16 22 24L26 34L20 33Z', '#7b6758')
        + path('M26 33Q19 19 25 14Q32 10 39 14Q45 19 39 33', stroke='#e1c495', width=1.45)
        + path('M26 34L31 35L37 34L38 38L33 40L27 38Z', '#b48357', width=1.1)
        + path('M14 24L18 26M45 22L48 20', stroke='#ac896b', width=1)
    )


def brass_visor(facing):
    rim = '#9d7643'
    brass = '#c79f56'
    light = '#f0cb7d'
    if facing == 'north':
        return (
            path('M16 29V19Q16 8 25 5Q33 2 42 7Q48 11 48 19V29L43 35H21Z', brass)
            + path('M17 25Q32 29 47 25L46 31L43 35H21L18 31Z', rim, width=1.0)
            + path('M31 6Q29 17 31 26M21 12Q24 8 28 8', stroke=light, width=1.25)
            + path('M32 29v4', stroke='#5d704f', width=2.7)
        )
    if facing in ('east', 'west'):
        return (
            path('M16 28V18Q17 8 26 5Q35 3 42 8Q47 12 48 17L43 18L39 17L33 20L32 26L37 34L31 36L21 33Z', brass)
            + path('M39 15L50 16L48 20L36 20L33 23L29 21Z', rim, width=1.1)
            + path('M22 13Q26 8 33 8M36 17L46 17', stroke=light, width=1.25)
            + path('M26 20h3', stroke='#465956', width=2.8)
        )
    return (
        path('M16 30V19Q16 8 25 5Q33 2 42 7Q48 11 48 19V30L43 34L39 32L42 24V18Q32 15 22 18V24L25 32L21 34Z', brass)
        + path('M18 17Q32 12 46 17L44 19Q32 16 20 19Z', rim, width=1.0)
        + path('M22 12Q27 7 32 7M41 19l3 8M21 19l-3 8', stroke=light, width=1.2)
        + path('M30 11l2-2l2 2-2 2Z', '#546963', width=.8)
    )


def valve_helmet(facing):
    shell,metal,light = '#63968a','#3e6967','#b0ccb0'
    if facing == 'north':
        return (
            path('M15 26L16 17Q17 7 26 5Q35 2 44 9L49 19L48 28Q32 36 15 26Z', shell)
            + path('M17 23Q32 27 47 23L47 28Q32 34 17 27Z', metal, width=1.1)
            + path('M31 6Q29 14 31 25M23 10L19 16', stroke=light, width=1.2)
            + path('M23 24l1 3M28 25l1 3M34 25l-1 3M40 24l-1 3', stroke=INK, width=1.5)
        )
    if facing in ('east', 'west'):
        return (
            path('M14 25L15 17Q16 7 25 5Q37 1 46 12L49 18L46 22L37 21L30 25L25 30Z', shell)
            + path('M16 23L23 27L30 23L39 18L53 18L52 22L40 23L32 29L24 33L19 30Z', metal, width=1.35)
            + path('M22 13Q26 7 34 7M31 16l4-3', stroke=light, width=1.4)
            + path('M26 19l3 1v4l-3 2-3-2v-4Z', '#dc9c62', width=1.05)
        )
    return (
        path('M14 25L16 17Q18 7 26 5Q34 2 43 8Q49 13 50 25L44 28L40 23Q32 21 24 23L20 28Z', shell)
        + path('M16 21Q32 16 48 21L49 24L42 26Q32 21 22 26L15 24Z', metal, width=1.35)
        + path('M21 14Q24 9 29 8M35 8q5 1 8 6', stroke=light, width=1.4)
        + path('M30 12l3-1.5 3 1.5v4l-3 1.5-3-1.5Z', '#dc9c62', width=1.0)
        + path('M33 12.7v2.6', stroke=INK, width=1.1)
    )


def overlay(hat, facing, pose):
    facing_art = {'clerk': clerk_cap, 'inkwood': trail_hood, 'brass': brass_visor, 'valve': valve_helmet}[hat](facing)
    if facing == 'west':
        facing_art = f'<g transform="translate(64 0) scale(-1 1)">{facing_art}</g>'
    bob = abs(sin(2 * pi * (pose - 1) / 6)) * .8 if pose else 0
    return f'<g transform="translate(0 {-bob:.2f})">{facing_art}</g>'


def opening_sheet(rig, hat):
    authored = RIGS['resident']
    outfit = RIGS['RESIDENTS'][rig]
    cells = []
    for row, facing in enumerate(FACINGS):
        for pose in range(7):
            number = row * 7 + pose
            cells.append(
                f'<g transform="translate({number * 64} 0)">{authored(outfit, facing, pose)}'
                f'{overlay(hat, facing, pose)}</g>'
            )
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="1792" height="80" viewBox="0 0 1792 80">'
        f'<title>{escape(rig.capitalize() + " " + hat)}</title>{"".join(cells)}</svg>\n'
    )


def overlay_sheet(hat):
    cells = []
    for row, facing in enumerate(FACINGS):
        for pose in range(7):
            number = row * 7 + pose
            cells.append(f'<g transform="translate({number * 64} 0)">{overlay(hat, facing, pose)}</g>')
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1792" height="80">' + ''.join(cells) + '</svg>\n'


def create(destination):
    assets = destination / 'sheets'
    assets.mkdir(parents=True, exist_ok=True)
    generated = {}
    for rig, hat in product(RIGS['RESIDENTS'], HATS):
        name = f'{rig}-{hat}.svg'
        if hat == 'none':
            shutil.copyfile(ORIGINAL / f'resident-{rig}.svg', assets / name)
        else:
            (assets / name).write_text(opening_sheet(rig, hat))
        generated[name] = sha256((assets / name).read_bytes()).hexdigest()
    for hat in HATS[1:]:
        name = f'overlay-{hat}.svg'
        (assets / name).write_text(overlay_sheet(hat))
        generated[name] = sha256((assets / name).read_bytes()).hexdigest()
    for rig, activity in product(RIGS['RESIDENTS'], ACTIVITIES):
        name = f'{rig}-{activity}.svg'
        shutil.copyfile(ART / ACTIVITIES[activity].format(rig=rig), assets / name)
        generated[name] = sha256((assets / name).read_bytes()).hexdigest()
    for name in ('index.html', 'wardrobe.css', 'wardrobe.mjs'):
        shutil.copyfile(SOURCE / name, destination / name)
    (destination / 'art.json').write_text(json.dumps({
        'classification': 'Original project headwear on byte-identical base resident sheets. Standalone study only.',
        'width': 64, 'height': 80, 'foot': [32, 72],
        'facings': FACINGS, 'posesPerFacing': 7, 'files': generated,
    }, indent=2) + '\n')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--out', type=Path, default=ROOT / 'test-results/browser/wardrobe-study')
    parser.add_argument('--promote-overlays', action='store_true')
    args=parser.parse_args()
    if args.promote_overlays:
        destination=ART / 'headwear'
        destination.mkdir(parents=True, exist_ok=True)
        for hat in HATS[1:]:
            (destination / f'{hat}.svg').write_text(overlay_sheet(hat))
    else:
        create(args.out)
