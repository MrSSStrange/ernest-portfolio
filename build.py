"""Build the portfolio from local sources, with no network or third-party packages."""
from pathlib import Path
import hashlib
import json
import shutil
from cv_data import cv_source_digest

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
DIST = ROOT / 'dist'
CV = 'Ernest-Muzafarov-CV.pdf'
ASSETS = [
    'portrait.png', 'robot.webp', 'motion.webp', 'em.svg',
    'Inter_400Regular.woff', 'Inter_700Bold.woff', 'Inter-OFL.txt',
]
SCRIPTS = ['sculpture.js', 'robot.js', 'main.js', 'motion.js', 'style.css']

digest = cv_source_digest(SRC / 'profile.json', SRC / 'certificates.json')
assert (ROOT / 'assets/cv-source.sha256').read_text().strip() == digest, \
    'CV PDF is out of date. Regenerate it with build_cv.py before building the site.'

certs = json.loads((SRC / 'certificates.json').read_text())
files = {name: (SRC / name).read_bytes() for name in SCRIPTS}
files['main.js'] = files['main.js'].replace(
    b'[] /* CERTIFICATES */', json.dumps(certs, ensure_ascii=False, indent=2).encode())
for name in ASSETS + [c['asset'] + '.jpg' for c in certs]:
    files['assets/' + name] = (ROOT / 'assets' / name).read_bytes()
version = hashlib.sha256(b''.join(files.values())).hexdigest()[:10]
page = (SRC / 'index.html').read_text()
for name in SCRIPTS:
    page = page.replace(f'"{name}"', f'"{name}?v={version}"')
files['index.html'] = page.encode()
files[CV] = (ROOT / 'assets' / CV).read_bytes()
files['.nojekyll'] = b''
if (ROOT / 'CNAME').exists():
    files['CNAME'] = (ROOT / 'CNAME').read_bytes()

DIST.mkdir(exist_ok=True)
for old in DIST.iterdir():
    shutil.rmtree(old) if old.is_dir() else old.unlink()
(DIST / 'assets').mkdir()
for name, data in files.items():
    (DIST / name).write_bytes(data)
(ROOT / CV).write_bytes(files[CV])
print(json.dumps({'output': str(DIST), 'html_bytes': len(files['index.html']),
                  'total_bytes': sum(map(len, files.values())), 'version': version}))
