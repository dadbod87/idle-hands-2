#!/usr/bin/env python3
"""Draw the live traveler layers, preserving original action and equipment anchors."""
from pathlib import Path
from runpy import run_path
from xml.etree import ElementTree as ET
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'public/art'
OUTPUT = ART / 'travelers'
CHECK = '--check' in sys.argv
kit = run_path(str(ROOT / 'tools/create-town-variety.py'))
path, rect, ellipse, INK = (kit[k] for k in ('path','rect','ellipse','INK'))
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)


# Runtime resident sheets use this gait. Historical study generators retain
# the original rig so old reference art can still be reproduced exactly.
GAIT = json.loads(Path(__file__).with_name('traveler-gait.json').read_text())


def walking_legs(c, side, pose):
    feet = GAIT['side' if side else 'front'][pose]
    hips = (30,36) if side else (27,37)
    b = ellipse(32,72,22,5,'url(#contact)') + ellipse(32,73,14,2,'#23332b38')
    for i,(x,y) in enumerate(feet):
        hip = hips[i]
        knee = (x+hip)/2 + (1.6 if side and y<70 else 0)
        shade = '#3b4b4c' if side and not i else c['trousers']
        seam = f'M{hip} 54Q{knee} 61 {x} {y-4}'
        b += path(seam,stroke=INK,sw=8)+path(seam,stroke=shade,sw=5.7)
        b += path(f'M{x-2} {y-7}h4',stroke='#b9af91',sw=1.1)
        b += path(f'M{x-3.5} {y-5}h7v2l2.5 1.5v3h-10Z','#684739',INK,1.5)
        b += path(f'M{x-3} {y+1}h8.5',stroke='#282e2c',sw=1.8)
        b += path(f'M{x-2} {y-2}h3',stroke='#da9e63',sw=1.1)
    return b


def walking_jacket(c, left, right, facing):
    w = right-left
    b = path(f'M{left+1} 58L{left} 39Q{left} 33 {left+6} 32L32 34L{right-6} 32Q{right} 33 {right} 39L{right-1} 58Q32 61 {left+1} 58Z',c['coat'],INK,1.7)
    b += path(f'M{right-6} 36Q{right-2} 42 {right-2} 57H{right-8}Q{right-4} 50 {right-6} 36Z','#162f343d','none')
    b += path(f'M{left+1} 43L{left+2} 37L{left+7} 35',stroke='#ffe9bc',sw=1.7)
    b += path(f'M{left+1} 53q{w/2-1} 2 {w-2} 0',stroke='#46362c',sw=4)
    b += path(f'M{left+1} 53q{w/2-1} 2 {w-2} 0',stroke='#99613e',sw=2.2)
    if facing=='south':
        b += path('M25 33l7 3 7-3-2 10-5-4-5 4Z','#f7dfaf',INK,1.2)
        b += path('M32 40v12',stroke=INK,sw=1)
        b += rect(29,52,6,4,'#f6c362',.9,INK,1.2)
        for y in [44,49]:
            b += ellipse(32,y,1.2,1.2,'#ffcf72')
    return b


def traveler_head(c, facing):
    side = facing in ('east','west')
    skin,hair,style,r = c['skin'],c['hair'],c['style'],c['head']
    b = ''
    if not side:
        for x in (32-r,32+r):
            b += ellipse(x,23,2.4,3.5,skin,INK,1.3)
    b += path(f'M{32-r} 21Q{32-r} 7 32 7Q{32+r} 7 {32+r} 21L{31+r} 27Q39 34 32 34Q25 34 {33-r} 27Z',skin,INK,1.6)
    b += path(f'M{31+r} 18Q{30+r} 32 30 32Q{36+r*.25} 36 {31+r} 26Z','#69312b48','none')
    if facing!='north':
        b += path(f'M{33-r} 17Q32 21 {31+r} 16V20Q32 23 {33-r} 20Z','#68332a2e','none')
        if side:
            b += path('M43 21q6 5 0 6',skin,INK,1.35)
            b += ellipse(27,24,3,3.5,skin,'#885642',1.2)
        for x in ([39] if side else [27,37]):
            b += path(f'M{x-2} 20.5q2-1 4-.3',stroke='#4a362e',sw=1.3)
            b += ellipse(x,23.6,1.65,2.15,'#272926')
            b += ellipse(x-.45,22.7,.58,.64,'#fff6dc')
            b += ellipse(x-1 if side else x+(2 if x>32 else -2),27,2.5,1.2,'#ae4b3655')
        b += path('M39 29q1.8 1.3 4-.4' if side else 'M29 29q3 2.6 6-.2',stroke='#69392c',sw=1.2)
        if style=='bob':
            for x in ([39] if side else [27,37]):
                b += ellipse(x,23.5,4.2,3.9,'#fff2b916','#69482d',1.35)
            b += path('M31 23h2' if not side else 'M35 23l-6-1',stroke='#6b5037',sw=1.2)
    if facing=='north':
        b += path('M19 15Q21 5 32 6Q44 5 45 17L44 29Q42 35 33 34L29 32L26 34Q19 30 19 15Z',hair,INK,1.5)
    elif side:
        b += path('M20 17Q17 27 24 32L25 24Q26 20 30 23L32 15Z',hair,INK,1.2)
    if style=='crop':
        b += path('M19 21C14 12 21 5 29 6L38 3L37 7L43 6L46 16L37 14L32 18L27 15L23 18L22 23Z',hair,INK,1.7)
        b += path('M20 14Q22 9 29 10L34 8M37 10L41 11',stroke='#947157',sw=2)
    elif style=='curls':
        for x,y in [(20,18),(21,11),(28,8),(36,8),(43,12),(44,17)]:
            if side and x>40 and y>12:continue
            b += ellipse(x,y,5.2,5.2,hair,'#262e2a',1.2)
            b += path(f'M{x-3} {y}q1-3 4-3',stroke='#71634d',sw=1.4)
        if facing!='north':b += ellipse(22 if not side else 27,28,1.5,2,'#ffd272','#735135',.7)
    elif style=='bob':
        edge='L46 33L42 34L41 16' if not side else 'L44 16'
        b += path('M20 24C15 4 43 1 45 16'+edge+'L33 15L23 19L23 34L17 33Z',hair,INK,1.45)
        b += path('M21 16Q26 7 34 10M21 20L20 30',stroke='#ecd087',sw=1.8)
        if facing=='north':b += path('M26 26l-1 5M38 26l1 5',stroke='#855f3f',sw=1.2)
    else:
        b += path('M18 17Q19 5 29 5H36Q44 6 45 17Z','#3c5f55',INK,1.7)
        b += path('M21 12Q26 5 36 8M30 7L28 15',stroke='#82aa89',sw=1.5)
        if facing=='north':
            b += rect(19,15,26,4,'#8b9c85',1,INK,1.3)+rect(29,15,6,4,'#e6b05e',1,INK,1)
        else:
            b += path('M18 15H45L50 17L48 19H20Z' if side else 'M18 15H45L47 18Q32 19 17 18Z','#89ab8b',INK,1.3)
            b += path('M36 9l3 3-3 3-3-3Z','#f8c263',INK,.85)
    return b


def shapes(body):
    return list(ET.fromstring(f'<g xmlns="{NS}">{body}</g>'))


def sunlit(root, palette):
    """Give each resident consistent key light even on mirrored west frames."""
    defs = ET.SubElement(root, 'defs')
    shadow = ET.SubElement(defs, 'radialGradient', id='contact')
    for offset,opacity in [('0','0.60'),('0.65','0.33'),('1','0')]:
        ET.SubElement(shadow,'stop',offset=offset,**{'stop-color':'#122824','stop-opacity':opacity})

    def blend(base, target, amount):
        channels = [round(a*(1-amount)+b*amount) for a,b in zip(bytes.fromhex(base[1:]),target)]
        return '#'+bytes(channels).hex()

    for key,base in palette.items():
        for suffix,x in [('', '27%'), ('-west','73%')]:
            gradient = ET.SubElement(defs,'radialGradient',id=key+suffix,cx=x,cy='31%',r='78%')
            for offset,color in [('0',blend(base,(255,229,163),.19)),('.52',base),
                                 ('1',blend(base,(17,30,42),.39))]:
                ET.SubElement(gradient,'stop',offset=offset,**{'stop-color':color})


def render(source, c, columns, walking):
    """Replace only the original five lower shapes, jacket and head.

    The action artist still owns hand props, bends, mirrored wrist coordinates
    and frame layout. Reject a new base layout instead of erasing a new layer.
    """
    root = ET.parse(ART / (source+'.svg')).getroot()
    title,*frames = root
    assert len(frames) == 4*columns and title.tag == f'{{{NS}}}title'
    title.text = title.text.replace(' study','')+' · traveler'
    palette = {key:c[key] for key in ('coat','hair','skin','sleeve')}
    palette.update(cap='#3c5f55', boot='#684739')
    sunlit(root,palette)
    materials = {value:key for key,value in palette.items()}
    for i,frame in enumerate(frames):
        facing = ('south','north','east','west')[i//columns]
        pose = i%columns if walking else 0
        side = facing in ('east','west')
        body = frame[0] if facing=='west' else frame
        if facing=='west':
            assert body.get('transform')=='translate(64 0) scale(-1 1)'
        assert [s.tag.split('}')[-1] for s in body[:5]]==['ellipse']+['path']*4
        assert body[0].get('cy')=='74' and len(body)==(7 if side else 6)
        top = body[-1]
        assert top.get('transform','').startswith('translate(0 ')
        assert top[0].get('fill')==c['coat'] and top[0].get('y')=='33'
        head, = [k for k,s in enumerate(top) if s.get('cx')=='32' and s.get('cy')=='21' and s.get('ry')=='14']
        width = c['width']*(.75 if side else 1)
        body[:5] = shapes(walking_legs(c,side,pose))
        top[head:] = shapes(traveler_head(c,facing))
        top[:2] = shapes(walking_jacket(c,32-width/2,32+width/2,facing))
        suffix = '-west' if facing=='west' else ''
        for part in body.iter():
            material = materials.get(part.get('fill'))
            if material:
                part.set('fill',f'url(#{material}{suffix})')
    return ET.tostring(root,encoding='unicode')+'\n'


def emit(target,data):
    if CHECK:
        if target.read_text()!=data:
            raise ValueError('Regenerate '+str(target))
    else:
        target.write_text(data)


def main():
    if not CHECK:
        OUTPUT.mkdir(parents=True,exist_ok=True)
    for name,c in kit['RESIDENTS'].items():
        for prefix,columns,walk in [('variety/resident-',7,True),('carpentry/saw-equipped-',7,True),
                                    ('garden/garden-actions-',6,False),('carpentry/carpentry-actions-',9,False),
                                    ('orchard/',4,False)]:
            key = prefix+name+('-picking' if prefix=='orchard/' else '')
            emit(OUTPUT/(key.split('/')[-1]+'.svg'),render(key,c,columns,walk))
    print('Verified' if CHECK else 'Drew', '528 directional traveler frames across 20 sheets.')


if __name__=='__main__':
    main()
