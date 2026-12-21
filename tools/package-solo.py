"""Build a local-only, precompiled playtest zip with reproducible file metadata."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import subprocess
import json
import os
import re
import argparse

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
OUTPUT = ROOT / '.local' / 'playtest'
TOP = 'Idle-Hands-2/'
MAC = """#!/bin/bash
set -eu
cd -- "$(dirname -- "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Install Node.js 24 to play. See START-HERE.txt.'
  exit 1
fi
exec node start.mjs
"""
WINDOWS = """@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24 to play. See START-HERE.txt. & pause & exit /b 1)
node start.mjs
if errorlevel 1 pause
"""
GUIDE = """IDLE HANDS 2   /   Solo playtest

Extract the whole folder. This prebuilt game needs Node.js 24.
Mac      Double-click Play.command
Windows  Double-click Play.cmd
Terminal Run node start.mjs inside the extracted folder

Keep the terminal open. If your browser stays closed, visit
http://127.0.0.1:4289/ in a regular browser window.
Close the game tab and press Control+C in the terminal when finished.

Your first morning
Walk with WASD or tap the ground. Use Places to visit the depots.
Gather your materials, build a planter at the bench and place it from Bag.
Leave another job running. Open Journal to see what is ready.
Find the market and turn on Closer outdoor view in the field guide.

Returning
Use the same browser, profile and address. This shares solo progress
with the developer launcher on that address. For a clean start, create
a separate regular browser profile before opening the game.
Private browsing, clearing site data or switching profiles can hide or
erase progress. Saves stay in the browser when you move this folder.

This is solo play. Shared town activities and visiting other players
require a separate local practice setup. No game account is needed.
"""
def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()

def write_entry(archive, name, data, executable=False):
    info = ZipInfo(TOP + name, date_time=(2026, 12, 11, 0, 0, 0))
    info.create_system = 3
    info.external_attr = (0o100755 if executable else 0o100644) << 16
    archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)

def main():
    os.chdir(ROOT)
    parser = argparse.ArgumentParser()
    parser.add_argument('--coast', action='store_true', help='Add the optional solo Bellwether trip')
    coast = parser.parse_args().coast
    if coast and git('status','--porcelain','--','studies/bellwether'):
        raise SystemExit('Commit Bellwether inputs before packaging.')
    if git('status','--porcelain','--untracked-files=normal','--','src','public','tools','index.html','vite.config.ts','package.json','package-lock.json'):
        raise SystemExit('Commit build inputs before preparing a labeled playtest.')
    source = git('rev-parse','HEAD')
    subprocess.run(['npm.cmd' if os.name=='nt' else 'npm','run','build'],check=True)
    OUTPUT.mkdir(parents=True,exist_ok=True)
    target = OUTPUT / ('Idle-Hands-2-'+source[:10]+('-coast' if coast else '')+'.zip')
    files = {}
    for path in sorted(DIST.rglob('*')):
        if path.is_symlink():
            raise ValueError('Symlink in dist: '+str(path))
        if not path.is_file():
            continue
        name = path.relative_to(DIST).as_posix()
        if not re.fullmatch(r'index\.html|(?:assets|art|licenses)/[a-zA-Z0-9_./-]+\.(?:css|js|json|png|svg|txt)',name):
            raise ValueError('Unexpected distribution file: '+name)
        files[name] = path.read_bytes()
    guide = GUIDE
    if coast:
        preview = OUTPUT / 'bellwether.html'
        subprocess.run(['node','studies/bellwether/build.mjs',str(preview),'--package'],check=True)
        files['assets/bellwether.html'] = preview.read_bytes()
        files['assets/low-water.svg'] = (ROOT/'studies/bellwether/low-water.svg').read_bytes()
        files['index.html'] = files['index.html'].replace(b'<head>', b'<head><meta name="ih2-coast" content="1">', 1)
        guide += '''
Bellwether Quay
Open Places in the square and select Visit Bellwether Quay.
Survey the three gold markers. Return to Places, then open Journal
to see your Low-Water Chart. The trip uses a separate solo save
in this browser. Gear, materials and land stay in their own region.
Use the same browser and a single tab to resume an unfinished dive.
'''
    # The archived pilot README is pinned by the original artwork audit.
    files['licenses/README.txt'] = files.pop('licenses/PLAYTEST.txt')
    for name in ['index.html','licenses/README.txt','licenses/phaser-LICENSE.txt','licenses/eventemitter3-LICENSE.txt','licenses/zod-LICENSE.txt']:
        if not files.get(name):
            raise ValueError('Missing '+name)
    manifest = {'source':source,'files':{name:sha256(data).hexdigest() for name,data in files.items()}}
    with ZipFile(target.with_suffix('.tmp'),'w') as archive:
        write_entry(archive,'START-HERE.txt',guide)
        write_entry(archive,'Play.command',MAC,True)
        write_entry(archive,'Play.cmd',WINDOWS.replace('\n','\r\n'))
        write_entry(archive,'start.mjs',(ROOT/'tools/solo-player.mjs').read_bytes())
        write_entry(archive,'build.json',json.dumps(manifest,sort_keys=True,indent=2)+'\n')
        for name,data in files.items():
            write_entry(archive,'game/'+name,data)
    target.with_suffix('.tmp').replace(target)
    print(target,sha256(target.read_bytes()).hexdigest())

if __name__=='__main__':
    main()
