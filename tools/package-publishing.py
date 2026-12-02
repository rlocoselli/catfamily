"""Create a reviewable store handoff; never upload or include signing secrets."""
import json,hashlib,zipfile
from pathlib import Path
root=Path('publishing/google-play')
validation=json.loads((root/'VALIDATION.json').read_text())
assert validation['assetPackageValid']
version=json.loads(Path('package.json').read_text())['version']
output=Path('publishing')/f'catfamily-google-play-{version}.zip'
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in sorted(root.rglob('*')):
        if p.is_file():
            assert p.suffix not in ('.jks','.keystore','.p12') and not p.name.startswith('.env') and p.name!='signing.json'
            z.write(p,Path('catfamily-google-play')/p.relative_to(root))
with zipfile.ZipFile(output) as z:
    assert z.testzip() is None
    entries=set(z.namelist())
    manifest=json.loads(z.read('catfamily-google-play/ASSET-MANIFEST.json'))
    for entry in manifest['files']:
        name='catfamily-google-play/'+entry['path']
        assert name in entries
        assert hashlib.sha256(z.read(name)).hexdigest()==entry['sha256']
sha=hashlib.sha256(output.read_bytes()).hexdigest()
output.with_suffix('.zip.sha256').write_text(f'{sha}  {output.name}\n')
print(f'ZIP verified: {output} ({output.stat().st_size:,} bytes)')
