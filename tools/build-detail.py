#!/usr/bin/env python3
"""Builds src/detail.json.txt, the close-up map the page loads only when someone zooms in past 3x (/detail.json):
coastlines, lakes, country borders and state/province lines from Natural Earth 1:50m (public domain), and town names
from GeoNames cities15000 (CC BY 4.0, population 60,000 and up). Lines are simplified (Douglas-Peucker, 0.015 degree)
and stored as 0.01-degree integers, each line as [lon0, lat0, dlon1, dlat1, ...].
Run: python3 tools/build-detail.py /tmp/santa   (needs ne_50m_land, ne_50m_lakes, ne_50m_admin_0_boundary_lines_land,
ne_50m_admin_1_states_provinces_lines .geojson and cities15000.txt in that folder)"""
import json, sys, os
src = sys.argv[1] if len(sys.argv) > 1 else "/tmp/santa"
TOL = 0.015

def dp(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** 0.5 or 1e-12
        best, bi = 0, -1
        for i in range(a + 1, b):
            x, y = pts[i]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / L if (dx or dy) else ((x - x1) ** 2 + (y - y1) ** 2) ** 0.5
            if d > best: best, bi = d, i
        if best > tol and bi > 0:
            keep[bi] = True; stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def enc(pts):
    q = [(round(x * 100), round(y * 100)) for x, y in pts]
    out, px, py = [], 0, 0
    for i, (x, y) in enumerate(q):
        if i and x == px and y == py: continue
        out += [x, y] if not out else [x - px, y - py]
        px, py = x, y
    return out

def lines(name, rings_only=False):
    out = []
    for f in json.load(open(os.path.join(src, name + ".geojson")))["features"]:
        g = f["geometry"]; c = g["coordinates"]
        parts = {"Polygon": c, "MultiPolygon": [r for p in c for r in p], "LineString": [c], "MultiLineString": c}[g["type"]]
        for p in parts:
            s = dp([tuple(x[:2]) for x in p], TOL)
            if len(s) >= 2:
                e = enc(s)
                if len(e) >= 4: out.append(e)
    return out

cities = []
for l in open(os.path.join(src, "cities15000.txt"), encoding="utf-8"):
    c = l.split("\t")
    if int(c[14] or 0) >= 60000 and c[7] != "PPLX":
        cities.append([c[1], round(float(c[4]), 2), round(float(c[5]), 2), int(c[14])])
cities.sort(key=lambda x: -x[3])
d = {"land": lines("ne_50m_land"), "lakes": lines("ne_50m_lakes"), "borders": lines("ne_50m_admin_0_boundary_lines_land"),
     "states": lines("ne_50m_admin_1_states_provinces_lines"), "cities": cities}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "detail.json.txt")
s = json.dumps(d, separators=(",", ":"))
open(out, "w").write(s)
print({k: (len(v), sum(len(x) // 2 for x in v) if k != "cities" else "") for k, v in d.items()}, len(s) // 1024, "KB")
