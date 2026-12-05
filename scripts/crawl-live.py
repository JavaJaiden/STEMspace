#!/usr/bin/env python3
"""Download the live Weebly site, so changes made there can be brought into the redesign.

Usage:
    python3 scripts/crawl-live.py [CRAWL_DIR]        (default: .cache/live)

Writes CRAWL_DIR/pages/<name>.html and CRAWL_DIR/pages.json ({path: name}) for every
page in scripts/live-inventory.json, plus any page that the live sitemap or menu lists
and the inventory doesn't have yet (printed as NEW: the redesign has no page for it).
Then:
    python3 scripts/build-live-inventory.py CRAWL_DIR   # refresh the inventory
    git diff scripts/live-inventory.json                 # exactly what changed on the live site
    npm run launch                                       # lists what the redesign is now missing
"""
import json
import os
import re
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://www.thestemspace.org"
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; STEM-Space-site-sync)"}


def fetch(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", errors="replace")


def name_for(path):
    return "index" if path in ("", "/") else path.strip("/").removesuffix(".html")


def main():
    crawl = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, ".cache", "live")
    os.makedirs(os.path.join(crawl, "pages"), exist_ok=True)
    inventory = json.load(open(os.path.join(ROOT, "scripts", "live-inventory.json"), encoding="utf-8"))
    pages = {}
    for slug, page in inventory["pages"].items():
        path = page["live"].removeprefix(SITE) or "/"
        pages[path] = name_for(path)
    pages.setdefault("/", "index")

    # Pages added on the live site since the inventory was made: its sitemap and its menu
    found = set()
    try:
        found |= {u.removeprefix(SITE) or "/" for u in re.findall(r"<loc>\s*(https?://www\.thestemspace\.org[^<\s]*)\s*</loc>", fetch(SITE + "/sitemap.xml"))}
    except Exception as e:  # a missing sitemap is fine: the menu still lists the pages
        print(f"(no sitemap: {e})")
    try:
        found |= set(re.findall(r'href="(/[\w\-/]+\.html)"', fetch(SITE + "/")))
    except Exception as e:
        print(f"(could not read the homepage menu: {e})")
    new = sorted(p for p in found if p not in pages and not p.startswith("/store") and p.endswith((".html", "/")))
    for path in new:
        pages[path] = name_for(path)

    failed = []
    for path, name in sorted(pages.items(), key=lambda x: x[1]):
        try:
            html = fetch(SITE + path)
            open(os.path.join(crawl, "pages", name + ".html"), "w", encoding="utf-8").write(html)
            print(("NEW  " if path in new else "     ") + path)
        except Exception as e:
            failed.append(path)
            print(f"FAIL {path}: {e}")
        time.sleep(0.3)  # be gentle with the live site
    json.dump({p: n for p, n in pages.items() if p not in failed}, open(os.path.join(crawl, "pages.json"), "w"), indent=1)
    print(f"\nSaved {len(pages) - len(failed)} pages to {os.path.relpath(crawl, ROOT)}/"
          + (f"; {len(new)} new on the live site (no page in the redesign yet)" if new else "")
          + (f"; {len(failed)} failed" if failed else ""))


if __name__ == "__main__":
    main()
