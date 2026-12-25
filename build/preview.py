#!/usr/bin/env python3
"""Makes a copy of ../site that works from any folder (relative paths, explicit index.html).
Used for the claude.ai preview; the real site in ../site keeps clean root URLs for SEO."""
import os, re, shutil, json

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'site')
OUT = os.path.join(HERE, '..', 'preview')
SECTIONS = 'assets|products|brands|interiors|about|careers|contact|data'
PAT = re.compile(r'(["\'])/((?:%s)/[^"\']*|)\1' % SECTIONS)

def rel(path, depth):
    if path == '' or path.endswith('/'):
        path += 'index.html'
    elif '#' in path and path.split('#')[0].endswith('/'):
        a, h = path.split('#', 1); path = a + 'index.html#' + h
    return '../' * depth + path if depth else path

def rewrite(text, depth):
    return PAT.sub(lambda m: m.group(1) + rel(m.group(2), depth) + m.group(1), text)

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns('README.md', '_redirects'))
for root, _, files in os.walk(OUT):
    for f in files:
        if not f.endswith('.html'):
            continue
        p = os.path.join(root, f)
        depth = os.path.relpath(p, OUT).count(os.sep)
        s = open(p, encoding='utf-8').read()
        open(p, 'w', encoding='utf-8').write(rewrite(s, depth))
# careers data is only read from /careers/ pages (depth 1)
cj = os.path.join(OUT, 'data', 'careers.json')
d = json.load(open(cj))
for u in d.get('updates', []):
    if u.get('link', '').startswith('/'):
        u['link'] = rel(u['link'][1:], 1)
json.dump(d, open(cj, 'w'), indent=2, ensure_ascii=False)
left = [os.path.relpath(os.path.join(r, f), OUT) for r, _, fs in os.walk(OUT) for f in fs if f.endswith('.html') and PAT.search(open(os.path.join(r, f), encoding='utf-8').read())]
print('preview built', OUT, 'unconverted:', left)
