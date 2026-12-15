#!/usr/bin/env python3
"""Deterministic original IH2-248 footbridge vectors. No imports, media or randomness."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json
ROOT=Path(__file__).resolve().parents[1]/'public/art/footbridge'
INK='#343c36';PAPER='#f8f1df';CAT=[]
def rect(x,y,w,h,c,rx=0,stroke=INK,sw=2):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def path(d,c='none',stroke=INK,sw=2):return f'<path d="{d}" fill="{c}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
def ellipse(x,y,rx,ry,c,stroke='none',sw=2):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def text(x,y,value,size=10,color=INK):return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Georgia,serif" font-size="{size}" font-weight="bold" fill="{color}">{escape(value)}</text>'
def save(key,w,h,b,**meta):
 ROOT.mkdir(parents=True,exist_ok=True);(ROOT/(key+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><title>{escape(key.replace("-"," "))}</title>{b}</svg>\n')
 CAT.append({'id':key,'file':key+'.svg','width':w,'height':h,'sha256':sha256((ROOT/(key+'.svg')).read_bytes()).hexdigest(),**meta})
# All stages share exact dimensions and threshold, anchored at world832,408 by renderer.
for stage in ['collecting','building','ready','open']:
 b=ellipse(48,105,47,7,'#34352f54')
 # Underside, stringers and the lip below each board. Leave the missing
 # spans visibly open until the carpenters arrive.
 for x in [11,74]:
  b+=rect(x,8,12,103,'#553e37',2)+rect(x+2,8,3,100,'#865b40',1,'none')
 for i in range(8):
  y=8+i*13
  if stage=='collecting' and i in [2,4]:continue
  b+=rect(11,y,74,12,'#764c3a',2,sw=1.6)
  b+=rect(12,y,72,9,['#b87c53','#bd895f','#c59466'][i%3],1,'none')
  b+=path(f'M14 {y+1}h67',stroke='#edc088',sw=1.4)
  knot=30+(i*13)%39
  b+=ellipse(knot,y+5,3.5,1.4,'#8d583d')
  b+=path(f'M{knot-8} {y+5}q7-5 16 0m-13 2q5 2 10 0',stroke='#e3ab76',sw=1)
  for x in [19,77]:
   b+=ellipse(x,y+5,1.5,1.5,'#674b39')+ellipse(x,y+4.5,.8,.7,'#ffdc93')
 # Reflected water, twisted ropes, cleats and end grain.
 for x in [9,87]:
  b+=rect(x-5,7,10,98,'#3e3430',3,'none')
  b+=rect(x-3,6,5,94,'#956043',2,'none')
  b+=path(f'M{x-2} 8v92',stroke='#d9a169',sw=2)
  for y in [12,52,92]:
   b+=ellipse(x,y+9,9,5,'#32293352')+rect(x-6,y-5,12,15,'#80523b',2)
   b+=rect(x-4,y-4,4,12,'#af7950',1,'none')
   for j in [1,4]:b+=path(f'M{x-6} {y+j}l12 1',stroke='#e7bf78',sw=1.8)
   b+=ellipse(x,y-5,7,3.7,'#cf9761',INK,1.5)+ellipse(x,y-5,3.7,1.6,'#9e6342')
 if stage=='collecting':
  b+=path('M8 77h80',stroke='#d9be7e',sw=11)+path('M13 73l8 8M31 73l8 8M49 73l8 8M67 73l8 8',stroke='#6e7155',sw=4)+rect(27,39,42,25,PAPER,2)+text(48,50,'KITS',8)+text(48,59,'WELCOME',7)
 elif stage=='building':
  b+=ellipse(64,29,6,7,'#d6b394',INK)+path('M56 25q1-10 8-10 8 0 8 10Z','#e0bc6d')+path('M54 26h20',stroke='#8a7250',sw=2)+path('M58 37h12l3 21H56Z','#758b78')+path('M58 40l-9 9M70 40l7 11',stroke='#d6b394',sw=5)+path('M59 57v11M68 57v11',stroke='#4b5e56',sw=4)
  b+=path('M8 82l25-19M88 83L64 64',stroke='#8a7250',sw=5)+rect(26,44,46,18,'#b1baa0',2)+path('M32 51h34M45 45v15',stroke='#667d69',sw=2)+path('M12 94l17-26 16 26Z','#dcac67')+path('M20 85h17',stroke=PAPER,sw=4)+rect(61,76,14,8,'#87958d',1)+path('M68 80l12 17',stroke='#80664c',sw=4)
 elif stage=='ready':
  b+=path('M10 88h76',stroke='#ddc58c',sw=5)+rect(27,40,42,35,PAPER,2)+path('M34 48h27M34 54h20',stroke='#75876e',sw=1.5)+path('M35 64l6 5 15-13',stroke='#48685f',sw=3)+ellipse(74,88,9,9,'#d9b96b',INK)+text(74,92,'!',11)
 else:
  # No crossbar at the entry. Side signs leave the centre physically inviting.
  for x in [12,84]:
   b+=rect(x-10,79,20,19,'#264f47',3)+path(f'M{x} 94V83m-5 5 5-5 5 5',stroke='#ffe4a3',sw=2.5)
 save('trail-bridge-'+stage,96,112,b,kind='bridge-stage',phase=stage,foot={'x':48,'y':112},collisionNote='Shared visual threshold only. Server bridge phase controls passage; foot maps to832,408 for every phase. Ready retains inspection bar, opened removes it.')
(ROOT/'provenance.json').write_text(json.dumps({
 'license':'project-original',
 'source':'tools/create-footbridge.py',
 'basis':'New finish of our original IH2-053 bridge stages. Original threshold and phase indicators retained. No external media.',
 'assets':CAT
},indent=2)+'\n')
