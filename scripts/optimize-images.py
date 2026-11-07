#!/usr/bin/env python3
"""Fetch STEM Space's original images from the live Weebly site and write
optimized WebP copies to docs/assets/img/<id>.webp plus a size manifest.

Usage:
    python3 scripts/optimize-images.py [--src DIR]

--src points at a folder that already holds the original downloads (named the
way the live site names them, with '/' replaced by '__'). Missing originals
are downloaded from https://www.thestemspace.org/uploads/... into a local cache.
"""
import argparse
import json
import os
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "assets", "img")
MANIFEST = os.path.join(ROOT, "src", "data", "images.json")
CACHE = os.path.join(ROOT, ".cache", "originals")
LIVE = "https://www.thestemspace.org/uploads/1/1/9/6/119606850/"

# id -> (original path under /uploads/1/1/9/6/119606850/, kind)
# kind controls quality / max width: photo | person | flyer | banner
IMAGES = {
    # Homepage slideshow banners (text is baked into the artwork)
    "banner-everyone": ("summer-camp-registration-10.png", "banner"),
    "banner-register": ("summer-camp-registration-11.png", "banner"),
    "banner-stem-day": ("summer-camp-registration-7.png", "banner"),
    # Mission page slideshow
    "mission-payload-red": ("image.png", "photo"),
    "mission-payload-gold": ("1733338458700.jpg", "photo"),
    "mission-fll-event": ("1731281381389-1.jpg", "photo"),
    "mission-trophy": ("1739942302528.jpg", "photo"),
    "mission-team": ("20240202-201622.jpg", "photo"),
    # Program photography
    "lunar-arena": ("published/img-20250807-131418132-1.jpg", "photo"),
    "cardboard-rocket": ("published/img-4958-1.jpeg", "photo"),
    "robot-wide": ("published/img-20250807-133139919-4.jpg", "photo"),
    "robot-close": ("published/img-20250807-133139919-4_4.jpg", "photo"),
    "fll-table-laptop": ("published/img-20251101-170504712-hdr-1-1.jpg", "photo"),
    "spike-mat": ("published/img-20251117-173229144-1.jpg", "photo"),
    "printed-robot": ("published/img-20240305-224628288.jpg", "photo"),
    "skylab-payload": ("published/img-7472.jpg", "photo"),
    "balloon-launch": ("published/20240316-092027.jpg", "photo"),
    "contract-classroom": ("published/img-4820.jpeg", "photo"),
    "fll-workshop": ("img-20251025-164855687_orig.jpg", "photo"),
    "fll-award-crowd": ("published/screenshot-2026-06-20-010749.png", "photo"),
    "fll-challenge-laptop": ("published/screenshot-2026-06-20-011032.png", "photo"),
    "fll-explore-kids": ("published/screenshot-2026-08-17-173433.png", "photo"),
    "wedo-tablet": ("published/screenshot-2026-01-14-004716.png", "photo"),
    "gael-breadboard": ("published/screenshot-2026-02-02-134634.png", "photo"),
    "game-dev-art": ("editor/360-f-229737620-zlyh8twc5b8giy3k1yetotfmlvsc9opz.jpg", "photo"),
    "fll-cheer": ("header-image-1_orig.jpg", "photo"),
    "fll-robot-build": ("screenshot-2025-09-24-005223_orig.png", "photo"),
    "fll-spike-build": ("screenshot-2025-09-24-005449_orig.png", "photo"),
    "camp2025-lunar": ("published/screenshot-2025-05-28-003950.png", "photo"),
    "camp2025-jungle": ("published/screenshot-2025-05-28-004526.png", "photo"),
    # People
    "staff-ryan": ("editor/img-1283.jpg", "person"),
    "staff-owen": ("published/image.jpg", "person"),
    "staff-kit": ("published/screenshot-20260818-185100.png", "person"),
    "staff-nevaeh": ("published/img-20260723-161609140.jpg", "person"),
    "staff-colby": ("published/1780946576698.jpg", "person"),
    "staff-peter": ("published/image-14.png", "person"),
    "staff-rajit": ("published/img-4958.jpg", "person"),
    "coach-owen": ("editor/1664816492883.jpg", "person"),
    "coach-kit": ("editor/screenshot-2025-06-17-213014.png", "person"),
    "coach-ryan": ("editor/screenshot-20250217-142335-2-2.png", "person"),
    # Flyers
    "flyer-summer-front": ("camp_orig.png", "flyer"),
    "flyer-summer-back": ("camp-1_orig.png", "flyer"),
    "flyer-cad": ("cad-class-flyer_orig.png", "flyer"),
    "flyer-gamedev": ("game-development-flyer_orig.png", "flyer"),
    "flyer-math": ("math-tutoring-flyer_orig.png", "flyer"),
    "flyer-fll-challenge": ("fllflyer-3_orig.png", "flyer"),
    "flyer-fll-discover": ("fll-discover-flyer_orig.png", "flyer"),
    "flyer-fll-explore": ("poster-1x-1_orig.png", "flyer"),
    "flyer-rockville": ("rockville-robotics-scrimmage-flyer-email-version_orig.png", "flyer"),
    "flyer-space-team": ("s402267848640700394_p8_i2_w1545.png", "flyer"),
    "flyer-camp2025-front": ("1_orig.png", "flyer"),
    "flyer-camp2025-back": ("2_orig.png", "flyer"),
    "flyer-fll-info-night": ("after_orig.png", "flyer"),
}

# Pixels to trim from an original (left, top, right, bottom) — e.g. a dark strip
# baked into the edge of a screenshot.
TRIM = {"fll-award-crowd": (0, 0, 7, 0)}

SETTINGS = {
    "photo": {"q": 82, "max": 1600},
    "person": {"q": 86, "max": 800},
    "flyer": {"q": 88, "max": 1200},
    "banner": {"q": 84, "max": 1280},
}


def local_name(rel):
    return rel.replace("/", "__")


def ensure_original(rel, src_dir):
    for base in filter(None, [src_dir, CACHE]):
        p = os.path.join(base, local_name(rel))
        if os.path.exists(p) and os.path.getsize(p) > 0:
            return p
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, local_name(rel))
    req = urllib.request.Request(LIVE + rel, headers={"User-Agent": "Mozilla/5.0 (STEM Space redesign build)"})
    with urllib.request.urlopen(req, timeout=60) as r, open(p, "wb") as f:
        f.write(r.read())
    return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=None)
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    total = 0
    for img_id, (rel, kind) in IMAGES.items():
        src = ensure_original(rel, args.src)
        im = Image.open(src)
        im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
        if im.mode == "RGBA" and im.getchannel("A").getextrema() == (255, 255):
            im = im.convert("RGB")
        if img_id in TRIM:
            l, t, r, b = TRIM[img_id]
            im = im.crop((l, t, im.width - r, im.height - b))
        s = SETTINGS[kind]
        if im.width > s["max"]:
            h = round(im.height * s["max"] / im.width)
            im = im.resize((s["max"], h), Image.LANCZOS)
        dst = os.path.join(OUT, img_id + ".webp")
        im.save(dst, "WEBP", quality=s["q"], method=6)
        size = os.path.getsize(dst)
        total += size
        manifest[img_id] = {"w": im.width, "h": im.height, "kind": kind, "original": LIVE + rel}
        print(f"{img_id:24s} {im.width:5d}x{im.height:<5d} {size // 1024:4d}KB  <- {rel}")
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, "w") as f:
        json.dump(manifest, f, indent=1)
    print(f"\n{len(manifest)} images, {total / 1024 / 1024:.2f} MB total")


if __name__ == "__main__":
    main()
