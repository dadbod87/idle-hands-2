"""Create a local, dependency-free two-seat rehearsal distribution."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED

base = Path(__file__).resolve().parent
dest = base.parents[1] / '.local/Bellwatch.zip'
dest.parent.mkdir(exist_ok=True)
mac = """#!/bin/bash
set -eu
cd -- "$(dirname -- "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
exec node --experimental-strip-types harbor.mjs
"""
win = """@echo off
cd /d "%~dp0"
node --experimental-strip-types harbor.mjs
pause
"""
def put(z,name,data,mode=0o644):
    item = ZipInfo('Bellwatch/'+name,(2026,12,12,0,0,0))
    item.create_system=3
    item.external_attr=(0o100000|mode)<<16
    z.writestr(item,data,compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(dest,'w') as z:
    for name in ['surplus.ts','restoration.ts','fair.ts','market.ts','harbor-market.ts','estates.ts','estate-art.mjs','ferry.ts','policy.ts','honors.ts','watch.ts','harbor.mjs','watch.html','BELLWATCH.md','cargo-art.mjs']:
        put(z,name,(base/name).read_bytes())
    put(z,'Play.command',mac,0o755)
    put(z,'Play.cmd',win.replace('\n','\r\n'))
print(dest)
