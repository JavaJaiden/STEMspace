#!/usr/bin/env python3
"""Write smaller copies of every site photo for responsive images.

For each image in src/data/images.json this writes docs/assets/img/<id>-<w>.webp
for w in 160, 320, 640 and 960, keeping only widths smaller than the original.
Pages list the copies in srcset (src/lib/ui.mjs), so a phone showing a photo as
a 68-pixel circle downloads a few kilobytes instead of the whole photo. The SVG
planets and moons pick a copy directly (src/themes/orbit/theme.mjs).

Usage (needs Pillow):
    python3 scripts/image-variants.py
Run it again after adding or replacing images (scripts/optimize-images.py).
"""
import json
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "docs", "assets", "img")
MANIFEST = os.path.join(ROOT, "src", "data", "images.json")
WIDTHS = (160, 320, 640, 960)
# Flyers and banners have words in the artwork, so they keep a little more detail
QUALITY = {"flyer": 80, "banner": 78}


def main():
    images = json.load(open(MANIFEST, encoding="utf-8"))
    written = saved = 0
    for image_id, meta in images.items():
        src = os.path.join(IMG, f"{image_id}.webp")
        if not os.path.exists(src):
            continue
        with Image.open(src) as im:
            im.load()
            for w in WIDTHS:
                if w >= im.width:
                    continue
                h = round(im.height * w / im.width)
                out = os.path.join(IMG, f"{image_id}-{w}.webp")
                im.resize((w, h), Image.LANCZOS).save(out, "WEBP", quality=QUALITY.get(meta.get("kind"), 72), method=6)
                written += 1
                saved += os.path.getsize(out)
    print(f"Wrote {written} smaller copies ({saved // 1024} KB in all) to {os.path.relpath(IMG, ROOT)}/")


if __name__ == "__main__":
    main()
