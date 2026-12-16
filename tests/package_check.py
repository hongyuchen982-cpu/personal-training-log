"""Compare the release to the local UI and content with only the Python standard library."""
from pathlib import Path
import hashlib
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
apk = root / (sys.argv[1] if len(sys.argv)>1 else 'release') / 'Daybook-0.10.1.apk'
digest = hashlib.sha256(apk.read_bytes()).hexdigest()
assert digest == Path(str(apk)+'.sha256').read_text('ascii').strip().lower()
with zipfile.ZipFile(apk) as z:
    names = set(z.namelist())
    assert len(names)==len(z.namelist()) and z.testzip() is None
    assert {'classes.dex', 'resources.arsc', 'AndroidManifest.xml'} <= names
    assert all(n.startswith(('res/', 'assets/', 'META-INF/')) or n in ('classes.dex','resources.arsc','AndroidManifest.xml') for n in names)
    files = {'assets/'+p.relative_to(root/'web').as_posix():p for p in (root/'web').rglob('*') if p.is_file()}
    assert set(files)=={n for n in names if n.startswith('assets/')}
    for n,p in files.items():
        assert z.read(n)==p.read_bytes(), n
        assert p.suffix in ('.html','.css','.js','.jpg','.txt')
    for i in range(38):
        for j in range(2):
            assert z.read(f'assets/assets/motion{i}-{j}.jpg').startswith(bytes.fromhex('ffd8'))
    assert len([n for n in names if n.startswith('assets/assets/fit') and n.endswith('.jpg')])==348
    assert not any(n.endswith(('.p12','.dpapi','.json','.md','.zip')) for n in names)
print('Verified', len(files), 'assets including 424 demonstration images.', apk.stat().st_size, 'bytes.')
print(digest)
