#!/usr/bin/env python3
"""Build scripts/live-inventory.json from a crawl of the live Weebly site.

The inventory lists, per live page, every visible text fragment, image and
link in the page's main content, plus the site-wide header/footer. The
coverage check (scripts/check-coverage.mjs) verifies each item appears in
every redesigned version.

Usage: python3 scripts/build-live-inventory.py CRAWL_DIR
       CRAWL_DIR/pages/<name>.html must hold the downloaded live pages and
       CRAWL_DIR/pages.json the {path: name} map written by the crawler.
"""
import json
import os
import re
import sys
from html import unescape
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "scripts", "live-inventory.json")
UP = "/uploads/1/1/9/6/119606850/"

# Live image paths → image ids used by the redesign (duplicates collapse to one id).
IMG = {
    "summer-camp-registration-10.png": "banner-everyone", "summer-camp-registration-11.png": "banner-register",
    "summer-camp-registration-7.png": "banner-stem-day", "image.png": "mission-payload-red",
    "1733338458700.jpg": "mission-payload-gold", "1731281381389-1.jpg": "mission-fll-event",
    "1739942302528.jpg": "mission-trophy", "20240202-201622.jpg": "mission-team",
    "img-20250807-131418132-1.jpg": "lunar-arena", "img-20250807-131418132-1_1.jpg": "lunar-arena",
    "img-4958-1.jpeg": "cardboard-rocket", "img-20250807-133139919-4.jpg": "robot-wide",
    "img-20250807-133139919-4_4.jpg": "robot-close", "img-20251101-170504712-hdr-1-1.jpg": "fll-table-laptop",
    "img-20251117-173229144-1.jpg": "spike-mat", "img-20240305-224628288.jpg": "printed-robot",
    "img-7472.jpg": "skylab-payload", "20240316-092027.jpg": "balloon-launch", "img-4820.jpeg": "contract-classroom",
    "img-20251025-164855687_orig.jpg": "fll-workshop", "screenshot-2026-06-20-010749.png": "fll-award-crowd",
    "screenshot-2026-06-20-011032.png": "fll-challenge-laptop", "screenshot-2026-08-17-173433.png": "fll-explore-kids",
    "screenshot-2026-08-17-173433_1.png": "fll-explore-kids", "screenshot-2026-01-14-004716.png": "wedo-tablet",
    "screenshot-2026-02-02-134634.png": "gael-breadboard", "360-f-229737620-zlyh8twc5b8giy3k1yetotfmlvsc9opz.jpg": "game-dev-art",
    "header-image-1.jpg": "fll-cheer", "header-image-1_orig.jpg": "fll-cheer",
    "screenshot-2025-09-24-005223.png": "fll-robot-build", "screenshot-2025-09-24-005223_orig.png": "fll-robot-build",
    "screenshot-2025-09-24-005449.png": "fll-spike-build", "screenshot-2025-09-24-005449_orig.png": "fll-spike-build",
    "screenshot-2025-05-28-003950.png": "camp2025-lunar", "screenshot-2025-05-28-004526.png": "camp2025-jungle",
    "img-1283.jpg": "staff-ryan", "image.jpg": "staff-owen", "screenshot-20260818-185100.png": "staff-kit",
    "img-20260723-161609140.jpg": "staff-nevaeh", "1780946576698.jpg": "staff-colby", "image-14.png": "staff-peter",
    "img-4958.jpg": "staff-rajit", "1664816492883.jpg": "coach-owen", "screenshot-2025-06-17-213014.png": "coach-kit",
    "screenshot-20250217-142335-2-2.png": "coach-ryan", "camp_orig.png": "flyer-summer-front", "camp-1_orig.png": "flyer-summer-back",
    "cad-class-flyer_orig.png": "flyer-cad", "game-development-flyer_orig.png": "flyer-gamedev", "math-tutoring-flyer_orig.png": "flyer-math",
    "fllflyer-3_orig.png": "flyer-fll-challenge", "fll-discover-flyer_orig.png": "flyer-fll-discover", "poster-1x-1_orig.png": "flyer-fll-explore",
    "rockville-robotics-scrimmage-flyer-email-version_orig.png": "flyer-rockville", "s402267848640700394_p8_i2_w1545.png": "flyer-space-team",
    "1_orig.png": "flyer-camp2025-front", "2_orig.png": "flyer-camp2025-back", "after_orig.png": "flyer-fll-info-night",
    "screenshot-2025-03-01-140848.png": "logo",
}
# Intentionally not carried over (documented in the README): Weebly's stock
# theme background, the third-party Setmore button artwork.
EXCLUDED_IMAGES = {"background-images/1928251627.jpeg", "book-now-button.svg"}
SKIP_PAGES = {"checkout", "test", "store_c1_Featured_Products", "store_p6_Gift_Card", "store_p8_spaceteam", "store_p9_trsting_camp"}

BLOCK = {"p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "tr", "br", "table", "ul", "ol", "section", "form", "label", "option", "td", "th", "blockquote", "hr"}
SKIP = {"script", "style", "noscript", "svg", "head"}


def cf(h):
    k = int(h[:2], 16)
    return "".join(chr(int(h[i:i + 2], 16) ^ k) for i in range(2, len(h), 2))


class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.texts, self.imgs, self.links, self.cur, self.skip = [], [], [], "", 0

    def flush(self):
        t = re.sub(r"[\s​\xa0]+", " ", self.cur).strip()
        if t:
            self.texts.append(t)
        self.cur = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in SKIP:
            self.skip += 1
            return
        if self.skip:
            return
        if tag in BLOCK:
            self.flush()
        if tag == "a":
            href = a.get("href") or ""
            if "email-protection" in href:
                if "#" in href:
                    href = "mailto:" + cf(href.split("#")[1])
                elif a.get("data-cfemail"):
                    href = "mailto:" + cf(a["data-cfemail"])
                    self.cur += cf(a["data-cfemail"])
            if re.search(r"/uploads/.*\.(jpe?g|png|gif|webp)$", href.split("?")[0], re.I):
                iid = img_id(href)
                href = "img:" + iid if iid else ""
            if href and not href.startswith("javascript"):
                self.links.append(href)
        if tag == "span" and a.get("data-cfemail"):
            self.cur += cf(a["data-cfemail"])
        if tag == "img":
            self.imgs.append(a.get("src", ""))
        if tag in ("iframe",):
            self.links.append(a.get("src", ""))
        if tag == "input" and a.get("type") not in ("hidden",) and a.get("placeholder"):
            self.texts.append(a["placeholder"])

    def handle_endtag(self, tag):
        if tag in SKIP:
            self.skip = max(0, self.skip - 1)
            return
        if not self.skip and tag in BLOCK:
            self.flush()

    def handle_data(self, d):
        if not self.skip and not ("[email" in d and "protected]" in d):
            self.cur += d


def img_id(src):
    p = src.split("?")[0]
    p = p.replace("https://www.thestemspace.org", "")
    if p.startswith(UP):
        p = p[len(UP):]
    base = p.split("/")[-1]
    if p in EXCLUDED_IMAGES or base in EXCLUDED_IMAGES:
        return None
    return IMG.get(base) or IMG.get(p) or ("UNMAPPED:" + p)


def main():
    crawl = sys.argv[1]
    pages = json.load(open(os.path.join(crawl, "pages.json")))
    inv = {"pages": {}, "site": {}}
    for path, name in sorted(pages.items(), key=lambda x: x[1]):
        if name in SKIP_PAGES:
            continue
        html = open(os.path.join(crawl, "pages", name + ".html"), encoding="utf-8").read()
        s = html.find('<div id="banner-wrap">')
        s = s if s >= 0 else html.find('<div id="wsite-content"')
        e = html.find('<div id="footer-wrap">')
        main_html = html[s:e]
        p = Parser()
        p.feed(main_html)
        p.flush()
        slides = re.findall(r'"url":"(1/1/9/6/119606850/[^"]+)"', main_html)
        imgs = [img_id(i) for i in p.imgs] + [img_id("/uploads/" + u) for u in slides]
        slug = "index" if name == "index" else name
        title = unescape(re.search(r"<title>(.*?)</title>", html, re.S).group(1)).strip()
        texts = [t for t in p.texts if t not in ("*", "Picture") and len(t) > 1]
        inv["pages"][slug] = {
            "live": "https://www.thestemspace.org" + path,
            "title": title,
            "text": list(dict.fromkeys(texts)),
            "images": sorted({i for i in imgs if i}),
            "links": sorted({l for l in p.links if l and not l.startswith("#")}),
        }
    # Site-wide chrome (nav + footer) from the homepage
    home = open(os.path.join(crawl, "pages", "index.html"), encoding="utf-8").read()
    nav = re.search(r'<ul class="wsite-menu-default">(.*?)</ul>\s*</div>\s*</div>', home, re.S)
    navp = Parser()
    navp.feed(home[home.find('<div class="nav-wrap">'):home.find('<!-- banner-wrap -->')] if '<div class="nav-wrap">' in home else (nav.group(1) if nav else ""))
    navp.flush()
    foot = Parser()
    foot.feed(home[home.find('<div id="footer-wrap">'):])
    foot.flush()
    inv["site"] = {
        "nav": list(dict.fromkeys(t.replace(" >", "").strip() for t in navp.texts if t.strip())),
        "footer_text": [t for t in dict.fromkeys(foot.texts) if t not in ("*",)][:12],
        "footer_links": sorted({l for l in foot.links if l.startswith(("http", "mailto"))}),
    }
    json.dump(inv, open(OUT, "w"), indent=1, ensure_ascii=False)
    n_text = sum(len(v["text"]) for v in inv["pages"].values())
    n_img = sum(len(v["images"]) for v in inv["pages"].values())
    n_link = sum(len(v["links"]) for v in inv["pages"].values())
    unmapped = sorted({i for v in inv["pages"].values() for i in v["images"] if i.startswith("UNMAPPED")})
    print(f"{len(inv['pages'])} pages · {n_text} text fragments · {n_img} images · {n_link} links → {os.path.relpath(OUT, ROOT)}")
    print("nav:", inv["site"]["nav"])
    print("footer:", inv["site"]["footer_text"], inv["site"]["footer_links"])
    if unmapped:
        print("UNMAPPED IMAGES:", unmapped)


if __name__ == "__main__":
    main()
