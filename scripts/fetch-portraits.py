#!/usr/bin/env python3
"""Download, verify and prepare the public-domain portraits behind the quotes.

Every image comes from Wikimedia Commons. The script asks the Commons API for
each file's licence and refuses anything that is not public domain, downloads a
1920 px rendition, crops it around the subject, converts it to grayscale (each
design version tints it in CSS) and writes two WebP sizes plus a credits
manifest (src/data/portraits.json) used for on-page captions.

    pip install pillow
    python3 scripts/fetch-portraits.py
"""
import io
import json
import os
import re
import urllib.parse
import urllib.request

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'assets', 'img', 'portraits')
CACHE = os.path.join(ROOT, '.cache', 'portraits')
UA = 'STEMspaceRedesign/1.0 (website build script; thestemspace.org)'

# key → Commons file, crop box as fractions (x0, y0, x1, y1), caption
PORTRAITS = {
    'tesla': dict(file='Nikola Tesla, with his equipment EDIT.jpg', crop=(0, 0.02, 1, 0.86),
                  caption='Nikola Tesla in his Colorado Springs laboratory, 1899 (multiple exposure)', credit='Dickenson V. Alley, Century Magazine', q=50, soften=0.7),
    'edison': dict(file='Edison and phonograph edit1.jpg', crop=(0.0, 0.1, 1.0, 0.9),
                   caption='Thomas Edison with his phonograph, c. 1877', credit='Levin C. Handy'),
    'archimedes': dict(file='Domenico-Fetti Archimedes 1620.jpg', crop=(0.0, 0.02, 1.0, 0.8),
                       caption='Archimedes Thoughtful, 1620', credit='Domenico Fetti', q=50, soften=1.0),
    'davinci': dict(file='Leonardo da Vinci - presumed self-portrait - WGA12798.jpg', crop=(0.04, 0.06, 0.96, 0.66),
                    caption='Presumed self-portrait of Leonardo da Vinci, red chalk, c. 1512', credit='Leonardo da Vinci', q=46, soften=1.1, sizes=(720, 1100)),
    'descartes': dict(file='Frans Hals - Portret van René Descartes.jpg', crop=(0.0, 0.0, 1.0, 0.82),
                      caption='Portrait of René Descartes', credit='After Frans Hals'),
    'jackson': dict(file='Mary Jackson in a wind tunnel with a model at NASA Langley.jpg', crop=(0.08, 0.0, 1.0, 1.0),
                    caption='Mary Jackson in a wind tunnel at NASA Langley Research Center, 1977', credit='NASA'),
    'hypatia': dict(file='Hypatia portrait.png', crop=(0.08, 0.0, 1.0, 0.68),
                    caption='Hypatia, imagined portrait, 1908', credit='Jules Maurice Gaspard'),
}
SIZES = (800, 1440)  # these sit behind tinted overlays, so modest sizes are plenty


def api(params):
    q = urllib.parse.urlencode({**params, 'format': 'json'})
    req = urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + q, headers={'User-Agent': UA})
    return json.load(urllib.request.urlopen(req, timeout=60))


def strip(s):
    return re.sub(r'<[^>]+>', '', s or '').strip()


def fetch(url, dest):
    if os.path.exists(dest):
        return open(dest, 'rb').read()
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    data = urllib.request.urlopen(req, timeout=120).read()
    with open(dest, 'wb') as f:
        f.write(data)
    return data


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.webp'): os.remove(os.path.join(OUT, f))
    os.makedirs(CACHE, exist_ok=True)
    manifest = {}
    titles = ['File:' + p['file'] for p in PORTRAITS.values()]
    info = api({'action': 'query', 'titles': '|'.join(titles), 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': 1920})
    by_title = {}
    for page in info['query']['pages'].values():
        by_title[page['title']] = page
    for key, p in PORTRAITS.items():
        title = 'File:' + p['file']
        page = by_title.get(title) or next((v for t, v in by_title.items() if t.replace('_', ' ') == title), None)
        if not page or 'imageinfo' not in page:
            raise SystemExit(f'Missing on Commons: {title}')
        ii = page['imageinfo'][0]
        meta = ii['extmetadata']
        licence = strip(meta.get('LicenseShortName', {}).get('value'))
        if 'public domain' not in licence.lower():
            raise SystemExit(f'{title} is not public domain ({licence}); refusing to use it.')
        src = ii.get('thumburl') or ii['url']
        raw = fetch(src, os.path.join(CACHE, f'{key}.img'))
        im = Image.open(io.BytesIO(raw))
        im = ImageOps.exif_transpose(im).convert('L')
        W, H = im.size
        x0, y0, x1, y1 = p['crop']
        im = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
        im = ImageOps.autocontrast(im, cutoff=(0.4, 0.2))
        im = ImageEnhance.Contrast(im).enhance(1.08)
        im = im.filter(ImageFilter.GaussianBlur(p.get('soften', 0.6)))  # tame paper/canvas grain; it only costs bytes
        files = {}
        for label, w in zip(('small', 'large'), p.get('sizes', SIZES)):
            r = im.copy()
            if r.width > w:
                r = r.resize((w, round(r.height * w / r.width)), Image.LANCZOS)
            name = f'{key}-{r.width}.webp'
            r.save(os.path.join(OUT, name), 'WEBP', quality=p.get('q', 58), method=6)
            files[label] = dict(src=name, w=r.width, h=r.height)
        manifest[key] = dict(
            caption=p['caption'], credit=p['credit'], licence='Public domain',
            source=f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'), safe=':/')}",
            files=files,
        )
        print(f"✓ {key}: {licence} · {im.width}×{im.height} → {', '.join(f['src'] for f in files.values())}")
    with open(os.path.join(ROOT, 'src', 'data', 'portraits.json'), 'w') as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
        f.write('\n')


if __name__ == '__main__':
    main()
