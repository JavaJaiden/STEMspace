# STEM Space logo: clean geometry

The only logo file on thestemspace.org is a 197×100 screenshot. The largest copy
of the artwork is in the Space Research Team flyer (about 450 px wide). Tracing
that copy (the previous approach) softened every corner. Instead, each part of
the logo is modelled as clean geometry and fitted to the flyer's pixels.

| Part | Construction |
| --- | --- |
| **STEM / SPACE** | Uniform-width strokes made of straight lines and circular fillets. One stroke width, cap height and baseline per word, square-cut terminals. S = two bowls joined by a slanted spine. E/C = rounded left corners. M = flat tops, the V cut flat. A = flat apex. |
| **Rocket** | Mirror-symmetric about its axis (−35.8°). The hull is an ogive (two circular arcs meeting at the nose). The nose cone is split off by an annular gap centred near the tip. Two circular windows sit on the axis. The fins are straight-edged with a thin groove against the hull, and the tail nub is a smaller reversed ogive. |
| **Flames** | Three spikes parallel to the rocket axis. |
| **Orbit** | Each swoosh is the band between two rotated ellipses (thin at one end, thick at the other), clipped by straight cuts. |
| **Stars, triangle, dots** | Upright five-point stars (inner radius ½ of outer, both the same size), an equilateral triangle, and circles. |

Every part matches the original within about 1–2.5% of its ink. Overall overlap
with the original artwork is 95% for the blue and 93% for the pink. The rest is
the flyer's anti-aliasing. The output SVGs use exact arcs and vertices (about
4 KB, down from 23 KB traced).

## Rebuild the SVGs

`build.py` only needs the committed parameter files (`letters.json`,
`rocket.json`, `shapes.json`, `orbit.json`):

```bash
pip install shapely
cd scripts/logo && python3 build.py ../../docs/assets/brand
cd ../.. && node scripts/brand-rasters.cjs   # og-card.png, apple-touch-icon.png
```

It writes `stem-space-logo.svg`, `-white.svg` (white lettering and rocket,
pink accents) and `-mono-navy.svg`, plus `stem-space-mark.svg` (the app icon).

## Refit from the original artwork

```bash
pip install shapely scipy scikit-image pillow numpy
cd scripts/logo
python3 prepare.py                                 # download the flyer, write coverage maps
python3 fit_letters.py 1 && python3 fit_letters.py 2   # letters: free fit, then shared constants
python3 rocket.py && python3 shapes.py             # rocket + flames; dots, stars, triangle
python3 orbit_ring.py && python3 orbit.py          # one-ring estimate, then each swoosh
python3 build.py ../../docs/assets/brand
```
