#!/usr/bin/env python3
"""Build the "launch sites" map data used by the Orbit home page.

Reads the US Census Bureau 1:500k state and county boundaries (public domain),
clips them to the part of central Maryland where STEM Space runs programs,
projects and simplifies them, and writes SVG path data plus the projected
venue points to src/data/launch-map.json.

    curl -LO https://www2.census.gov/geo/tiger/GENZ2023/shp/cb_2023_us_state_500k.zip
    curl -LO https://www2.census.gov/geo/tiger/GENZ2023/shp/cb_2023_us_county_500k.zip
    unzip cb_2023_us_state_500k.zip -d census && unzip cb_2023_us_county_500k.zip -d census
    pip install pyshp shapely
    python3 scripts/build-map.py census

Venue coordinates come from OpenStreetMap (Nominatim) lookups of the street
addresses on the live site; Jenkins Memorial Church uses the live site's map pin.
"""
import json
import math
import os
import sys

import shapefile
from shapely.geometry import box, shape
from shapely.ops import linemerge, unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'data', 'launch-map.json')

# Map window (degrees) and output width (SVG user units)
WEST, EAST, SOUTH, NORTH = -77.26, -76.20, 38.94, 39.37
WIDTH = 1000
LAT0 = (SOUTH + NORTH) / 2
KX = math.cos(math.radians(LAT0))
SCALE = WIDTH / ((EAST - WEST) * KX)
HEIGHT = round((NORTH - SOUTH) * SCALE)

# key, lat, lng, city label, venue, where the pin links, label anchor (dx, dy, text-anchor)
SITES = [
    ('jenkins', 39.1595703, -76.5144684, 'Pasadena', 'Jenkins Memorial Church', 'contact.html', (18, -16, 'start')),
    ('aacc', 39.0500226, -76.5126691, 'Arnold', 'Anne Arundel Community College', 'space-team.html', (18, 26, 'start')),
    ('spumc', 39.0867109, -76.6064276, 'Severna Park', 'Severna Park United Methodist Church', 'summer-programs.html', (-18, 30, 'end')),
    ('msj', 39.281523, -76.688359, 'Baltimore', 'Mount Saint Joseph High School', 'summer-programs.html', (18, -16, 'start')),
    ('mtzion', 39.1676448, -76.9443123, 'Highland', 'Mt. Zion United Methodist Church', 'summer-programs.html', (0, -28, 'middle')),
    ('eob', 39.083022, -77.1494106, 'Rockville', 'Executive Office Building', 'fll-scrimmage-and-workshop.html', (0, 40, 'middle')),
]
HQ = 'jenkins'
# Region labels, placed by hand so they never collide with the venue labels
LABELS = [
    ('Montgomery County', 39.245, -77.10, 'county'), ('Howard County', 39.262, -76.905, 'county'),
    ('Baltimore County', 39.345, -76.80, 'county'), ('Anne Arundel County', 38.985, -76.585, 'county'),
    ('Prince George’s County', 38.985, -76.93, 'county'), ('Chesapeake Bay', 39.120, -76.345, 'water'),
    ('Washington, D.C.', 38.952, -77.045, 'city'),
]


def project(lng, lat):
    return ((lng - WEST) * KX * SCALE, (NORTH - lat) * SCALE)


def pts(coords):
    out, last = [], None
    for x, y in coords:
        p = project(x, y)
        p = (round(p[0], 1), round(p[1], 1))
        if p != last:
            out.append(p)
            last = p
    return out


def ring_d(coords):
    p = pts(coords)
    return 'M' + 'L'.join(f'{x:g} {y:g}' for x, y in p) + 'Z' if len(p) >= 3 else ''


def line_d(coords):
    p = pts(coords)
    return 'M' + 'L'.join(f'{x:g} {y:g}' for x, y in p) if len(p) >= 2 else ''


def flatten(g, kinds):
    if g.is_empty:
        return []
    if g.geom_type in kinds:
        return [g]
    return [x for part in getattr(g, 'geoms', []) for x in flatten(part, kinds)]


def area_d(g):
    out = []
    for p in flatten(g, ('Polygon',)):
        out.append(ring_d(p.exterior.coords))
        out.extend(ring_d(r.coords) for r in p.interiors)
    return ''.join(x for x in out if x)


def lines_d(g):
    return ''.join(line_d(l.coords) for l in flatten(g, ('LineString', 'LinearRing')))


def read(path, keep):
    sf = shapefile.Reader(path)
    fields = [f[0] for f in sf.fields[1:]]
    for rec, s in zip(sf.records(), sf.shapes()):
        r = dict(zip(fields, rec))
        if keep(r):
            yield r, shape(s.__geo_interface__)


def main(folder):
    window = box(WEST - .05, SOUTH - .05, EAST + .05, NORTH + .05)
    tol = 0.6 / SCALE  # ~0.6 px
    states = {r['STUSPS']: g.intersection(window) for r, g in read(os.path.join(folder, 'cb_2023_us_state_500k.shp'), lambda r: r['STUSPS'] in ('MD', 'VA', 'DC', 'DE', 'PA', 'WV'))}
    md = states.pop('MD').simplify(tol, preserve_topology=True)
    neighbours = unary_union([g for g in states.values() if not g.is_empty]).simplify(tol, preserve_topology=True)

    counties = [(r['NAME'], g.intersection(window)) for r, g in read(os.path.join(folder, 'cb_2023_us_county_500k.shp'), lambda r: r['STATEFP'] == '24')]
    counties = [(n, g) for n, g in counties if not g.is_empty]
    # internal county lines = every county edge that is not the state's own outline
    edges = unary_union([g.boundary for _, g in counties])
    outline = unary_union([g for _, g in counties]).boundary.buffer(0.004)
    inner = linemerge(flatten(edges.difference(outline).intersection(window), ('LineString',))).simplify(tol * 2, preserve_topology=False)
    labels = []
    for name, lat, lng, kind in LABELS:
        x, y = project(lng, lat)
        labels.append(dict(name=name, x=round(x), y=round(y), kind=kind))

    grid = {
        'lng': [[round(project(x / 10, 0)[0], 1), f'{abs(x / 10):.1f}° W'] for x in range(math.ceil(WEST * 10), math.floor(EAST * 10) + 1)],
        'lat': [[round(project(0, y / 10)[1], 1), f'{y / 10:.1f}° N'] for y in range(math.ceil(SOUTH * 10), math.floor(NORTH * 10) + 1)],
    }
    sites = []
    for key, lat, lng, city, venue, href, (dx, dy, anchor) in SITES:
        x, y = project(lng, lat)
        sites.append(dict(key=key, x=round(x, 1), y=round(y, 1), city=city, venue=venue, href=href, dx=dx, dy=dy, anchor=anchor, hq=key == HQ))
    data = dict(
        source='US Census Bureau cartographic boundary files (1:500,000), public domain; venue locations from OpenStreetMap',
        width=WIDTH, height=HEIGHT, md=area_d(md), neighbours=area_d(neighbours), counties=lines_d(inner), labels=labels, grid=grid, sites=sites,
    )
    with open(OUT, 'w') as f:
        json.dump(data, f, ensure_ascii=False)
        f.write('\n')
    kb = lambda s: f'{len(s) / 1024:.1f} KB'
    print(f'wrote {os.path.relpath(OUT, ROOT)}: {WIDTH}×{HEIGHT} · md {kb(data["md"])} · neighbours {kb(data["neighbours"])} · counties {kb(data["counties"])} ')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
