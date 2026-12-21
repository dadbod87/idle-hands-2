"""Ship only public assets, notices, the playable page and its instructions."""
from argparse import ArgumentParser
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from tempfile import TemporaryDirectory
from hashlib import sha256

cli = ArgumentParser(description=__doc__)
cli.add_argument('--solo',action='store_true',
                 help='Put Play.html and Readme.txt directly at the ZIP root for the solo handoff')
solo = cli.parse_args().solo
root = Path(__file__).resolve().parents[1]
out = root / '.local'
portable = out / 'Portable'
practice = portable/'Briar-Hollow.html'
assert not practice.is_symlink() and practice.read_bytes() == (out/practice.name).read_bytes()
assert practice.name in (portable/'Play.html').read_text(encoding='utf8')
assert (portable/'Readme.txt').read_bytes() == (root/'tools/OFFLINE.txt').read_bytes()
for lib in ('phaser','eventemitter3','zod'):
    assert (root/'public/licenses'/(lib+'-LICENSE.txt')).read_bytes() in practice.read_bytes()
files = {practice.name: practice, 'Play.html': portable/'Play.html', 'START HERE.txt': root/'tools/OFFLINE.txt',
         'The-Last-Ferry.html': portable/'The-Last-Ferry.html', 'Ferry-Credits.txt': root/'public/audio/ferry/CREDITS.txt',
         'low-water.svg': root/'studies/bellwether/low-water.svg'}
for folder in ('art','licenses'):
    for path in sorted((root/'public'/folder).rglob('*')):
        if path.is_file():
            key = path.relative_to(root/'public').as_posix()
            assert not path.is_symlink() and not any(p.startswith('.') for p in Path(key).parts)
            assert path.read_bytes() == (portable/key).read_bytes()
            files[key] = path
assert 'licenses/phaser-LICENSE.txt' in files and len(files)>400
name = 'Idle-Hands-2-Solo' if solo else 'Idle-Hands-2-Offline'
prefix = '' if solo else name+'/'
if solo:
    files = {('Readme.txt' if key=='START HERE.txt' else key): path for key,path in files.items()}
    assert set(files)=={p.relative_to(portable).as_posix() for p in portable.rglob('*') if p.is_file()}
    for key,path in files.items():
        assert (portable/key).read_bytes()==path.read_bytes()
archive = out / (name+'.zip')
with ZipFile(archive,'w') as z:
    for key,path in files.items():
        entry = ZipInfo(prefix+key,(2026,12,13,0,0,0))
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        z.writestr(entry,path.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
with TemporaryDirectory(dir=out) as test, ZipFile(archive) as z:
    assert z.testzip() is None and len(z.namelist())==len(files)
    z.extractall(test)
    for key,path in files.items():
        assert (Path(test)/prefix/key).read_bytes()==path.read_bytes()
print(len(files),'files extracted and checked',sha256(archive.read_bytes()).hexdigest())
