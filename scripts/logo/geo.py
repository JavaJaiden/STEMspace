"""Clean-geometry primitives for the STEM Space logo.

Everything is described as centerlines (lines + circular fillets) with a uniform
stroke width, or as simple polygons/circles. Each shape can be
  * sampled to a shapely geometry (for rasterising + fitting), and
  * emitted as an exact SVG path (true arcs, no tracing noise).
Coordinates are in source-pixel units, y pointing down.
"""
import math
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Polygon, LineString, box, Point, MultiPolygon
from shapely.ops import unary_union

SS = 8  # supersampling factor for rasterisation


# ── rounded polylines ────────────────────────────────────────────────────────
def _unit(v):
    n = math.hypot(*v)
    return (v[0] / n, v[1] / n) if n else (0.0, 0.0)


def rounded_polyline(pts, radii):
    """pts: [P0, C1, ..., Cn, Pend]; radii: centerline fillet radius per interior corner.
    Returns segments: ('L', p0, p1) / ('A', c, r, a0, a1) tangent-continuous, or None if invalid."""
    segs = []
    cur = pts[0]
    for i in range(1, len(pts) - 1):
        P, A, B = pts[i], pts[i - 1], pts[i + 1]
        d1 = _unit((P[0] - A[0], P[1] - A[1]))
        d2 = _unit((B[0] - P[0], B[1] - P[1]))
        cross = d1[0] * d2[1] - d1[1] * d2[0]
        dot = max(-1.0, min(1.0, d1[0] * d2[0] + d1[1] * d2[1]))
        phi = math.acos(dot)  # turning angle
        r = radii[i - 1]
        if r <= 1e-6 or phi < 1e-6:
            segs.append(('L', cur, P)); cur = P; continue
        t = r * math.tan(phi / 2)
        T1 = (P[0] - d1[0] * t, P[1] - d1[1] * t)
        T2 = (P[0] + d2[0] * t, P[1] + d2[1] * t)
        # the fillet must fit on both neighbouring legs
        if (T1[0] - cur[0]) * d1[0] + (T1[1] - cur[1]) * d1[1] < -1e-6:
            return None
        s = 1 if cross > 0 else -1  # +1: turning clockwise on screen (y down)
        n1 = (-d1[1] * s, d1[0] * s)
        C = (T1[0] + n1[0] * r, T1[1] + n1[1] * r)
        a0 = math.atan2(T1[1] - C[1], T1[0] - C[0])
        a1 = math.atan2(T2[1] - C[1], T2[0] - C[0])
        # sweep in the direction of travel
        da = (a1 - a0)
        if s > 0:
            while da < 0: da += 2 * math.pi
        else:
            while da > 0: da -= 2 * math.pi
        segs.append(('L', cur, T1))
        segs.append(('A', C, r, a0, a0 + da))
        cur = T2
    end = pts[-1]
    if segs and segs[-1][0] == 'A':
        pass
    d = _unit((end[0] - cur[0], end[1] - cur[1]))
    segs.append(('L', cur, end))
    # validate: every line has non-negative length along its direction
    for sg in segs:
        if sg[0] == 'L':
            if math.hypot(sg[2][0] - sg[1][0], sg[2][1] - sg[1][1]) < -1e-6:
                return None
    return segs


def sample(segs, n_arc=48):
    out = []
    for sg in segs:
        if sg[0] == 'L':
            if not out: out.append(sg[1])
            out.append(sg[2])
        else:
            _, C, r, a0, a1 = sg
            k = max(4, int(n_arc * abs(a1 - a0) / (math.pi / 2)))
            for j in range(1, k + 1):
                a = a0 + (a1 - a0) * j / k
                out.append((C[0] + r * math.cos(a), C[1] + r * math.sin(a)))
    return out


def stroke_geom(segs, w):
    pts = sample(segs)
    return LineString(pts).buffer(w / 2, cap_style='flat', join_style='round', quad_segs=24)


def _fmt(v):
    s = f"{v:.2f}".rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def stroke_outline_d(segs, w):
    """Exact outline of a tangent-continuous centerline stroked with width w, butt caps."""
    h = w / 2

    def off(sg, side):  # side=+1 left of travel, -1 right of travel (screen coords)
        if sg[0] == 'L':
            p0, p1 = sg[1], sg[2]
            d = _unit((p1[0] - p0[0], p1[1] - p0[1]))
            n = (d[1] * side, -d[0] * side)  # left normal on screen (y down): (dy, -dx)
            return ('L', (p0[0] + n[0] * h, p0[1] + n[1] * h), (p1[0] + n[0] * h, p1[1] + n[1] * h))
        _, C, r, a0, a1 = sg
        cw = a1 > a0  # increasing angle = clockwise on screen
        # clockwise turn: centre on the right of travel, so the left offset is the outer one
        rr = r + h * side if cw else r - h * side
        return ('A', C, rr, a0, a1)

    def end(sg, at_end=True):
        if sg[0] == 'L':
            return sg[2] if at_end else sg[1]
        _, C, r, a0, a1 = sg
        a = a1 if at_end else a0
        return (C[0] + r * math.cos(a), C[1] + r * math.sin(a))

    left = [off(s, +1) for s in segs]
    right = [off(s, -1) for s in segs]
    d = [f"M{_fmt(end(left[0], False)[0])} {_fmt(end(left[0], False)[1])}"]
    for s in left:
        if s[0] == 'L':
            d.append(f"L{_fmt(s[2][0])} {_fmt(s[2][1])}")
        else:
            _, C, r, a0, a1 = s
            p = end(s)
            sweep = 1 if a1 > a0 else 0
            large = 1 if abs(a1 - a0) > math.pi else 0
            d.append(f"A{_fmt(r)} {_fmt(r)} 0 {large} {sweep} {_fmt(p[0])} {_fmt(p[1])}")
    # end cap → right side backwards
    p = end(right[-1])
    d.append(f"L{_fmt(p[0])} {_fmt(p[1])}")
    for s in reversed(right):
        if s[0] == 'L':
            d.append(f"L{_fmt(s[1][0])} {_fmt(s[1][1])}")
        else:
            _, C, r, a0, a1 = s
            p = end(s, False)
            sweep = 0 if a1 > a0 else 1
            large = 1 if abs(a1 - a0) > math.pi else 0
            d.append(f"A{_fmt(r)} {_fmt(r)} 0 {large} {sweep} {_fmt(p[0])} {_fmt(p[1])}")
    d.append('Z')
    return ''.join(d)


def poly_d(geom):
    """SVG path for a (multi)polygon made of straight edges."""
    out = []
    for g in getattr(geom, 'geoms', [geom]):
        if g.is_empty: continue
        rings = [g.exterior] + list(g.interiors)
        for ring in rings:
            cs = []
            for q in list(ring.coords)[:-1]:  # drop repeated vertices first
                if not cs or math.hypot(q[0] - cs[-1][0], q[1] - cs[-1][1]) > 1e-6:
                    cs.append(q)
            if len(cs) > 1 and math.hypot(cs[0][0] - cs[-1][0], cs[0][1] - cs[-1][1]) <= 1e-6:
                cs.pop()
            # then drop points that sit on a straight edge
            changed = True
            while changed and len(cs) > 3:
                changed = False
                for i, p in enumerate(cs):
                    a, b = cs[i - 1], cs[(i + 1) % len(cs)]
                    if abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) <= 1e-3:
                        cs.pop(i); changed = True; break
            clean = cs
            out.append('M' + 'L'.join(f"{_fmt(x)} {_fmt(y)}" for x, y in clean) + 'Z')
    return ''.join(out)


def rect(x0, y0, x1, y1):
    return box(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1))


# ── rasterisation ────────────────────────────────────────────────────────────
def raster(geom, bbox):
    x0, y0, x1, y1 = bbox
    W, H = (x1 - x0) * SS, (y1 - y0) * SS
    img = Image.new('L', (W, H), 0)
    dr = ImageDraw.Draw(img)
    geoms = []
    for g in getattr(geom, 'geoms', [geom]):
        geoms.extend(getattr(g, 'geoms', [g]))
    for g in geoms:
        if g.is_empty or g.geom_type != 'Polygon': continue
        dr.polygon([((x - x0) * SS, (y - y0) * SS) for x, y in g.exterior.coords], fill=255)
        for hole in g.interiors:
            dr.polygon([((x - x0) * SS, (y - y0) * SS) for x, y in hole.coords], fill=0)
    a = np.asarray(img, dtype=np.float32) / 255.0
    return a.reshape(H // SS, SS, W // SS, SS).mean(axis=(1, 3))
