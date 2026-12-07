"""Download only the pinned ONNX files and validate SHA-256 before replacement."""
from urllib.request import urlopen
import hashlib
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
base=Path(__file__).resolve().parents[1]
dest=base/'Models'
dest.mkdir(exist_ok=True)
for item in json.loads((Path(__file__).parent/'models.json').read_text()):
    path=dest/item['file']
    def checksum(p):
        digest=hashlib.sha256()
        with p.open('rb') as stream:
            for data in iter(lambda:stream.read(1024*1024),b''):digest.update(data)
        return digest.hexdigest()
    if path.exists() and checksum(path)==item['sha256']:continue
    with NamedTemporaryFile(dir=dest,delete=False) as out:
        tmp=Path(out.name)
    try:
        with urlopen(item['url'],timeout=90) as response,tmp.open('wb') as out:
            for data in iter(lambda:response.read(1024*1024),b''):out.write(data)
        if checksum(tmp)!=item['sha256']:raise ValueError('Model checksum mismatch')
        tmp.replace(path)
    finally:
        if tmp.exists():tmp.unlink()

