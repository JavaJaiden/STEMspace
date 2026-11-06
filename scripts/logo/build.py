"""Emit the STEM Space logo from the fitted geometry as exact SVG paths.

    python3 build.py ../../docs/assets/brand

Letters are uniform-width strokes built from lines + circular fillets (outlined
analytically), the rocket is a symmetric ogive with circular windows and a
nose-cone gap, the orbit swooshes are elliptical arcs with straight cuts, and the
stars / triangle / dots are exact primitives. Output is written to OUT.
"""
import json, math, os, sys
from shapely.geometry.polygon import orient
from letters import MODELS
from geo import stroke_outline_d, poly_d, _fmt
from fit_letters import L
from rocket import tail_center

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(OUT, exist_ok=True)
BLUE, PINK, NAVY, WHITE = '#005E80', '#EC3575', '#0A2E40', '#FFFFFF'

f2 = json.load(open('letters.json')); fr = json.load(open('rocket.json'))
fs = json.load(open('shapes.json')); fo = json.load(open('orbit.json'))
P = lambda x, y: f"{_fmt(x)} {_fmt(y)}"


# ── letters ──────────────────────────────────────────────────────────────────
def letter_paths():
    out = []
    for name in L:
        p = f2[name]['params']
        for part in MODELS[L[name]['kind']](p):
            if part[0] == 'stroke':
                out.append(stroke_outline_d(part[1], part[2]))
            else:
                g = part[1]
                for poly in getattr(g, 'geoms', [g]):
                    out.append(poly_d(orient(poly, 1.0)))
    return out


# ── rocket ───────────────────────────────────────────────────────────────────
rp = fr['rocket']; fl = fr['flames']
ANG = math.radians(rp['ang'])


def scr(u, v):
    return (rp['ox'] + u * math.cos(ANG) - v * math.sin(ANG), rp['oy'] + u * math.sin(ANG) + v * math.cos(ANG))


def cc_intersect(c1, r1, c2, r2):
    dx, dy = c2[0] - c1[0], c2[1] - c1[1]; d = math.hypot(dx, dy)
    a = (r1 * r1 - r2 * r2 + d * d) / (2 * d); h = math.sqrt(max(r1 * r1 - a * a, 0))
    mx, my = c1[0] + a * dx / d, c1[1] + a * dy / d
    return [(mx + h * dy / d, my - h * dx / d), (mx - h * dy / d, my + h * dx / d)]


def arc_to(c, r, p, q):
    """SVG arc from p to q (both in canonical coords) around centre c, the short way."""
    cross = (p[0] - c[0]) * (q[1] - c[1]) - (p[1] - c[1]) * (q[0] - c[0])
    s = scr(*q)
    return f"A{_fmt(r)} {_fmt(r)} 0 0 {1 if cross > 0 else 0} {P(*s)}"


def rocket_paths():
    N = (rp['un'], 0.0); Cu = (rp['cu'], rp['cv']); Cl = (rp['cu'], -rp['cv'])
    R = math.hypot(N[0] - Cu[0], N[1] - Cu[1]); Gc = (rp['gc'], 0.0)
    pick_up = lambda pts: min(pts, key=lambda q: q[1])  # upper side has v < 0
    Q2u = pick_up(cc_intersect(Gc, rp['r2'], Cu, R)); Q2l = (Q2u[0], -Q2u[1])
    Q1u = pick_up(cc_intersect(Gc, rp['r1'], Cu, R)); Q1l = (Q1u[0], -Q1u[1])
    G = (rp['gu'], rp['cv'] - math.sqrt(R * R - (rp['gu'] - rp['cu']) ** 2)); Gl = (G[0], -G[1])
    Ff, Ft, Fb, Na = (rp['fu'], -rp['fv']), (rp['tu'], -rp['tv']), (rp['bu'], -rp['bv']), (rp['nu'], -rp['nv'])
    mir = lambda q: (q[0], -q[1])
    T = (rp['Tu'], 0.0); Tc = tail_center(rp); Tcl = mir(Tc)
    d = [f"M{P(*scr(*Q2u))}", arc_to(Cu, R, Q2u, G)]
    for q in (Ff, Ft, Fb, Na): d.append(f"L{P(*scr(*q))}")
    d.append(arc_to(Tc, rp['Rt'], Na, T)); d.append(arc_to(Tcl, rp['Rt'], T, mir(Na)))
    for q in (mir(Fb), mir(Ft), mir(Ff), Gl): d.append(f"L{P(*scr(*q))}")
    d.append(arc_to(Cl, R, Gl, Q2l)); d.append(arc_to(Gc, rp['r2'], Q2l, Q2u)); d.append('Z')
    body = ''.join(d)
    # windows as even-odd holes
    for (u, r) in ((rp['w1u'], rp['w1r']), (rp['w2u'], rp['w2r'])):
        cx, cy = scr(u, 0)
        body += f"M{P(cx - r, cy)}A{_fmt(r)} {_fmt(r)} 0 1 0 {P(cx + r, cy)}A{_fmt(r)} {_fmt(r)} 0 1 0 {P(cx - r, cy)}Z"
    cap = ''.join([f"M{P(*scr(*Q1u))}", arc_to(Cu, R, Q1u, N), arc_to(Cl, R, N, Q1l), arc_to(Gc, rp['r1'], Q1l, Q1u), 'Z'])
    # flames: three axis-parallel spikes
    flames = []
    for tri in ([(fl['fm0'], -fl['hm']), (fl['fm0'], fl['hm']), (fl['fm1'], 0)],
                [(fl['fo0'], -fl['fov'] - fl['ho']), (fl['fo0'], -fl['fov'] + fl['ho']), (fl['fo1'], -fl['fov'])],
                [(fl['fo0'], fl['fov'] + fl['ho']), (fl['fo0'], fl['fov'] - fl['ho']), (fl['fo1'], fl['fov'])]):
        pts = [scr(*q) for q in tri]
        flames.append('M' + 'L'.join(P(*q) for q in pts) + 'Z')
    return body, cap, flames


# ── orbit swooshes (elliptical arcs) ─────────────────────────────────────────
def e_point(e, t):
    cx, cy, a, b, th = e
    return (cx + a * math.cos(t) * math.cos(th) - b * math.sin(t) * math.sin(th), cy + a * math.cos(t) * math.sin(th) + b * math.sin(t) * math.cos(th))


def e_hline(e, c):
    cx, cy, a, b, th = e
    R0 = math.hypot(a * math.sin(th), b * math.cos(th)); ph = math.atan2(b * math.cos(th), a * math.sin(th))
    k = math.acos(max(-1, min(1, (c - cy) / R0)))
    return [ph + k, ph - k]


def e_vline(e, c):
    cx, cy, a, b, th = e
    R1 = math.hypot(a * math.cos(th), b * math.sin(th)); ps = math.atan2(b * math.sin(th), a * math.cos(th))
    k = math.acos(max(-1, min(1, (c - cx) / R1)))
    return [-ps + k, -ps - k]


def e_arc(e, t0, t1, cw):
    cx, cy, a, b, th = e
    span = ((t1 - t0) if cw else (t0 - t1)) % (2 * math.pi)
    q = e_point(e, t1)
    return f"A{_fmt(a)} {_fmt(b)} {_fmt(math.degrees(th))} {1 if span > math.pi else 0} {1 if cw else 0} {P(*q)}"


def swoosh_paths():
    out = []
    u = fo['upper']; Eo, Ei, ct, cr = u[:5], u[5:10], u[10], u[11]
    tAo = min(e_hline(Eo, ct), key=lambda t: e_point(Eo, t)[0]); tAi = min(e_hline(Ei, ct), key=lambda t: e_point(Ei, t)[0])
    tBo = max(e_vline(Eo, cr), key=lambda t: e_point(Eo, t)[1]); tBi = max(e_vline(Ei, cr), key=lambda t: e_point(Ei, t)[1])
    out.append(f"M{P(*e_point(Eo, tAo))}" + e_arc(Eo, tAo, tBo, True) + f"L{P(*e_point(Ei, tBi))}" + e_arc(Ei, tBi, tAi, False) + 'Z')
    l = fo['lower']; Eo, Ei, cb, cl = l[:5], l[5:10], l[10], l[11]
    tCo = max(e_hline(Eo, cb), key=lambda t: e_point(Eo, t)[0]); tCi = max(e_hline(Ei, cb), key=lambda t: e_point(Ei, t)[0])
    tDo = min(e_hline(Eo, cl), key=lambda t: e_point(Eo, t)[0]); tDi = min(e_hline(Ei, cl), key=lambda t: e_point(Ei, t)[0])
    out.append(f"M{P(*e_point(Eo, tCo))}" + e_arc(Eo, tCo, tDo, True) + f"L{P(*e_point(Ei, tDi))}" + e_arc(Ei, tDi, tCi, False) + 'Z')
    return out


# ── stars, triangle, dots ────────────────────────────────────────────────────
def _star_r():
    rs = []
    for v in (x['v'] for x in fs.values() if x['kind'] == 'star'):
        rs.append(v[2] * v[3] if v[3] > 1 else v[2])
    return sum(rs) / len(rs)


def star_d(cx, cy, R, k=0.5):
    pts = []
    for i in range(10):
        r = R if i % 2 == 0 else R * k
        a = i * math.pi / 5 - math.pi / 2
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return 'M' + 'L'.join(P(*q) for q in pts) + 'Z'


STAR_R = None


def shapes():
    global STAR_R
    STAR_R = STAR_R or _star_r()
    pink, blue = [], []
    for k, s in fs.items():
        v = s['v']
        if s['kind'] == 'circle':
            (blue if s['color'] == 'blue' else pink).append(('circle', v[0], v[1], abs(v[2])))
        elif s['kind'] == 'star':
            cx, cy, R, k_, rot = v
            if k_ > 1: R, k_ = R * k_, 1 / k_  # normalise (the fit can swap inner/outer)
            pink.append(('path', star_d(cx, cy, STAR_R, 0.5)))
        elif s['kind'] == 'tri':
            xs = [v[0], v[2], v[4]]; ys = [v[1], v[3], v[5]]
            base_y = (v[3] + v[5]) / 2; side = abs(v[2] - v[4]); cx = (v[2] + v[4]) / 2
            h = side * math.sqrt(3) / 2  # equilateral
            pink.append(('path', f"M{P(cx, base_y - h)}L{P(cx + side / 2, base_y)}L{P(cx - side / 2, base_y)}Z"))
    return pink, blue


def bounds_of_paths():
    """Tight bounds from a high-res raster of the full artwork (cheap and exact enough)."""
    return None


def svg(fill_blue, fill_pink, title='STEM Space', vb=None, extra=''):
    letters = letter_paths(); body, cap, flames = rocket_paths(); sw = swoosh_paths(); pink_shapes, blue_shapes = shapes()
    el = lambda s, fill: f'<circle cx="{_fmt(s[1])}" cy="{_fmt(s[2])}" r="{_fmt(s[3])}"/>' if s[0] == 'circle' else f'<path d="{s[1]}"/>'
    pink = ''.join(f'<path d="{d}"/>' for d in sw + flames) + ''.join(el(s, fill_pink) for s in pink_shapes)
    blue = (''.join(f'<path d="{d}"/>' for d in letters) + f'<path fill-rule="evenodd" d="{body}"/><path d="{cap}"/>'
            + ''.join(el(s, fill_blue) for s in blue_shapes))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title><g fill="{fill_pink}">{pink}</g><g fill="{fill_blue}">{blue}</g>{extra}</svg>')


def mark(size=64, box=44):
    """App icon / favicon: the rocket and its flames, white and pink on a brand-blue tile."""
    from rocket import rocket_canon, flames_canon, to_screen
    from shapely.ops import unary_union
    g = unary_union([to_screen(rocket_canon(rp), rp), to_screen(flames_canon(fl), rp)])
    x0, y0, x1, y1 = g.bounds
    k = box / max(x1 - x0, y1 - y0)
    # optical centring: nudge toward the nose (up-right) a touch, the flames read as lighter
    tx, ty = size / 2 - (x0 + x1) / 2 * k + 0.6, size / 2 - (y0 + y1) / 2 * k - 0.6
    body, cap, flames = rocket_paths()
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}"><rect width="{size}" height="{size}" rx="14" fill="{BLUE}"/>'
            f'<g transform="translate({_fmt(tx)} {_fmt(ty)}) scale({k:.4f})"><g fill="{PINK}">' + ''.join(f'<path d="{d}"/>' for d in flames) +
            f'</g><g fill="{WHITE}"><path fill-rule="evenodd" d="{body}"/><path d="{cap}"/></g></g></svg>')


if __name__ == '__main__':
    # artwork bounds: orbit extremes, triangle apex, lower orbit bottom (measured from the geometry)
    from shapely.geometry import Point, Polygon
    from shapely.ops import unary_union
    from letters import geom as letter_geom
    from rocket import rocket_canon, flames_canon, to_screen
    import orbit
    gs = [letter_geom(MODELS[L[n]['kind']](f2[n]['params'])) for n in L]
    gs += [to_screen(rocket_canon(rp), rp), to_screen(flames_canon(fl), rp)]
    gs += [orbit.swoosh_geom('upper', fo['upper']), orbit.swoosh_geom('lower', fo['lower'])]
    for sh in fs.values():
        v = sh['v']
        if sh['kind'] == 'circle': gs.append(Point(v[0], v[1]).buffer(abs(v[2]), quad_segs=64))
        if sh['kind'] == 'tri':
            base_y = (v[3] + v[5]) / 2; side = abs(v[2] - v[4]); cx = (v[2] + v[4]) / 2
            gs.append(Polygon([(cx, base_y - side * math.sqrt(3) / 2), (cx + side / 2, base_y), (cx - side / 2, base_y)]))
    x0, y0, x1, y1 = unary_union(gs).bounds
    pad = 0.5
    x0, y0, x1, y1 = math.floor((x0 - pad) * 10) / 10, math.floor((y0 - pad) * 10) / 10, math.ceil((x1 + pad) * 10) / 10, math.ceil((y1 + pad) * 10) / 10
    print('bounds', x0, y0, x1, y1)
    vb = f"{_fmt(x0)} {_fmt(y0)} {_fmt(x1 - x0)} {_fmt(y1 - y0)}"
    files = {'stem-space-logo.svg': svg(BLUE, PINK, vb=vb), 'stem-space-logo-white.svg': svg(WHITE, PINK, vb=vb),
             'stem-space-logo-mono-navy.svg': svg(NAVY, NAVY, vb=vb), 'stem-space-mark.svg': mark()}
    for k, v in files.items():
        open(os.path.join(OUT, k), 'w').write(v + '\n')
        print(k, len(v), 'bytes')
