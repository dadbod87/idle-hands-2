"""Assemble already verified local builds. Keep the launcher roots separate."""
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED

root=Path(__file__).resolve().parents[2]
out=root/'.local'
solo=Path(sys.argv[1])
def add(z,name,data,execute=False):
    entry=ZipInfo('Idle-Hands-2-Kit/'+name,(2026,12,12,0,0,0))
    entry.create_system=3
    entry.external_attr=(0o100755 if execute else 0o100644)<<16
    z.writestr(entry,data,compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(out/'Idle-Hands-2-Kit.zip','w') as kit:
    add(kit,'PLAYTEST.md',Path(__file__).with_name('PLAYTEST.md').read_bytes())
    for file in [solo,out/'Bellwatch.zip']:
        with ZipFile(file) as source:
            assert source.testzip() is None
            for name in source.namelist():
                assert name.startswith(('Idle-Hands-2/','Bellwatch/')) and '..' not in name
                add(kit,name,source.read(name),name.endswith('.command'))
    for f in sorted((out/'Bellwether-Art').iterdir()):
        if f.is_file() and f.suffix in ['.svg','.html','.json']:
            add(kit,'Bellwether-Art/'+f.name,f.read_bytes())
with ZipFile(out/'Idle-Hands-2-Kit.zip') as kit:
    base='Idle-Hands-2-Kit/'
    assert kit.testzip() is None
    assert len(kit.namelist())==len(set(kit.namelist()))
    for name in ['Bellwatch/Play.command','Idle-Hands-2/Play.command']:
        assert kit.getinfo(base+name).external_attr>>16&0o100
    manifest=json.loads(kit.read(base+'Idle-Hands-2/build.json'))
    for name,expected in manifest['files'].items():
        assert hashlib.sha256(kit.read(base+'Idle-Hands-2/game/'+name)).hexdigest()==expected
    for entry in json.loads(kit.read(base+'Bellwether-Art/manifest.json'))['items']:
        assert hashlib.sha256(kit.read(base+'Bellwether-Art/'+entry['path'])).hexdigest()==entry['sha256']
    print(len(kit.namelist()),'verified files. Solo commit',manifest['source'])
