"""Build the site into dist/ from src/ and the CV data. No dependencies."""
from pathlib import Path
import hashlib
import html
import json
import re
import shutil
from cv_data import cv_source_digest

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
DIST = ROOT / 'dist'
ASSETS = ['portrait.png', 'webdevCertificate.jpg', 'javascriptCertificate.jpg']
CV = 'Ernest-Muzafarov-CV.pdf'


def esc(value):
    return html.escape(str(value), quote=True)


def dash(period):
    return str(period).replace(' - ', ' — ')


def years(period):
    found = re.findall(r'\d{4}', period)
    if not found:
        return ''
    return found[0] if found[0] == found[-1] else f'{found[0]}–{found[-1]}'


profile = json.loads((SRC / 'profile.json').read_text())
certificates = json.loads((SRC / 'certificates.json').read_text())
digest = cv_source_digest(SRC / 'profile.json', SRC / 'certificates.json')
assert (ROOT / 'assets/cv-source.sha256').read_text().strip() == digest, \
    'CV PDF is out of date. Regenerate it with build_cv.py before building the site.'

# experience: the two current roles in full, the rest as one line
jobs = []
for n, job in enumerate(profile['experience'][:2]):
    now = '<br><b>Now</b>' if 'present' in job['period'] else ''
    items = ''.join(f'<li>{esc(d)}</li>' for d in job.get('details', []))
    jobs.append(
        f'<li class="job" data-reveal style="--d:{n * 80}ms"><p class="job__when mono">{esc(dash(job["period"]))}{now}</p>'
        f'<div><h4>{esc(job["role"])}</h4><p class="job__org">{esc(job["company"])}</p>'
        f'<ul class="job__list">{items}</ul></div></li>')
earlier = ' · '.join(f'{esc(j["role"])}, {esc(j["company"])} ({years(j["period"])})' for j in profile['experience'][2:])
edu = profile['education'][0]
facts = (f'<dt class="mono">Earlier</dt><dd>{earlier}</dd>'
         f'<dt class="mono">Education</dt><dd>{esc(edu["qualification"])}, {esc(edu["institution"])}, {esc(edu["period"])}</dd>'
         f'<dt class="mono">Languages</dt><dd>{esc(" · ".join(profile.get("languages", [])))}</dd>')

# skills: confidence groups, then tools
columns = [(g['level'], g['skills'], '') for g in profile['skill_groups']]
columns += [('AI assistants', profile.get('ai_tools', []), ' skill--soft'),
            ('Automation tools', profile.get('additional_skills', []), ' skill--soft')]
skills = ''.join(
    f'<div class="skill{cls}" data-reveal style="--d:{(i % 4) * 70}ms"><h3 class="mono">{esc(title)}<span>{len(items):02}</span></h3>'
    f'<ul>{"".join(f"<li>{esc(s)}</li>" for s in items)}</ul></div>'
    for i, (title, items, cls) in enumerate(columns))

# certificates
cards, cert_data = [], []
for i, c in enumerate(certificates):
    image = f'assets/{c["asset"]}.jpg'
    translation = (f'<button class="btn" type="button" data-cert="{esc(c["id"])}" data-mode="translation">English translation</button>'
                   if c['translation'] else '')
    cards.append(
        f'<article class="cert" data-reveal style="--d:{i * 90}ms">'
        f'<button class="cert__img" type="button" data-cert="{esc(c["id"])}" aria-label="Open certificate: {esc(c["title"])}">'
        f'<img src="{image}" width="1600" height="1190" loading="lazy" alt="Udemy certificate: {esc(c["title"])}"></button>'
        f'<div class="cert__meta"><p class="mono">Udemy · {c["hours"]} hours · <time datetime="{esc(c["iso_date"])}">{esc(c["date"])}</time></p>'
        f'<h3>{esc(c["title"])}</h3><p class="cert__by">{esc(c["instructor"])}</p><p class="cert__no mono">{esc(c["number"])}</p>'
        f'<div class="cert__actions"><button class="btn" type="button" data-cert="{esc(c["id"])}">View</button>{translation}'
        f'<a class="btn" href="{esc(c["verify"])}" target="_blank" rel="noopener">Verify on Udemy <span aria-hidden="true">↗</span></a></div></div></article>')
    cert_data.append({k: c[k] for k in ['id', 'title', 'recipient', 'instructor', 'date', 'hours', 'number', 'translation']} | {'image': image})

css, js, stack = (SRC / 'style.css').read_text(), (SRC / 'main.js').read_text(), (SRC / 'stack.js').read_text()
version = hashlib.sha256((css + js + stack).encode()).hexdigest()[:10]
page = (SRC / 'index.html').read_text()
for key, value in {
    'EXPERIENCE': ''.join(jobs), 'FACTS': facts, 'SKILLS': skills, 'CERTS': ''.join(cards),
    'CERT_DATA': json.dumps(cert_data, ensure_ascii=False).replace('</', '<\\/'), 'VERSION': version,
}.items():
    page = page.replace('{{' + key + '}}', value)
leftover = re.findall(r'\{\{[A-Z_]+\}\}', page)
assert not leftover, f'Unfilled placeholders: {leftover}'

DIST.mkdir(exist_ok=True)
for old in DIST.iterdir():  # empty dist but keep the folder, so a running preview server survives
    shutil.rmtree(old) if old.is_dir() else old.unlink()
(DIST / 'assets').mkdir()
(DIST / 'index.html').write_text(page)
(DIST / 'style.css').write_text(css)
(DIST / 'main.js').write_text(js)
(DIST / 'stack.js').write_text(stack)
(DIST / 'vendor').mkdir()
shutil.copy2(SRC / 'vendor' / 'three.js', DIST / 'vendor' / 'three.js')
for name in ASSETS:
    shutil.copy2(ROOT / 'assets' / name, DIST / 'assets' / name)
shutil.copy2(ROOT / 'assets' / CV, DIST / CV)
shutil.copy2(ROOT / 'assets' / CV, ROOT / CV)
if (ROOT / 'CNAME').exists():
    shutil.copy2(ROOT / 'CNAME', DIST / 'CNAME')
(DIST / '.nojekyll').touch()
size = sum(p.stat().st_size for p in DIST.rglob('*') if p.is_file())
print(json.dumps({'output': str(DIST), 'html_bytes': len(page.encode()), 'total_bytes': size, 'version': version}))
