"""Generate motion sheets using the existing resident gait and body rigs."""

import argparse
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import xml.etree.ElementTree as ET

study = Path(__file__).resolve().parent
spec = spec_from_file_location('resident_art', study.parent / 'create-town-variety.py')
art = module_from_spec(spec)
spec.loader.exec_module(art)
ns = '{http://www.w3.org/2000/svg}'
facings = ('south', 'north', 'east', 'west')
garments = {
    'market': {'shirt': ('#bd7761', '#c99273', '#7e4f47')},
    'work': {'trousers': ('#72808c', '#c2a17c')},
}
garments['both'] = garments['market'] | garments['work']


def poses(rig, choices=None):
    return [art.resident(rig, facing, pose, garments=choices) for facing in facings for pose in range(7)]


def sheet(title, frames):
    body = ''.join(f'<g transform="translate({index*64} 0)">{frame}</g>' for index, frame in enumerate(frames))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1792" height="80" viewBox="0 0 1792 80"><title>{title}</title>{body}</svg>\n'


def generate(check):
    for name, rig in art.RESIDENTS.items():
        original = art.ROOT / f'resident-{name}.svg'
        baseline = ET.fromstring(sheet(f'resident {name}', poses(rig)))
        assert ET.tostring(baseline) == ET.tostring(ET.parse(original).getroot()), name
        for key, choices in garments.items():
            output = study / 'generated' / f'{name}-{key}.svg'
            rendered = sheet(f'{name} · {key} garment motion', poses(rig, choices))
            if check:
                assert output.read_text() == rendered, output
            else:
                output.write_text(rendered)
    print('Four original sheets match. Twelve variant sheets cover 336 garment poses.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    generate(parser.parse_args().check)
