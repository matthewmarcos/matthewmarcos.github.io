#!/usr/bin/env python3
"""Build the trail data of the Landas overlay: public/kapuluan/landas/data/landas.js.

    python3 tools/kapuluan/build_trails.py

tools/kapuluan/trails.json holds the text of each trail and the points that its line passes, in order.
This tool finds the way between those points on the paths and roads of OpenStreetMap. It never draws a line
where the map has no path: if there is no connection, it stops. Then it reads the heights along the line.
All sources are open and need no account:

  lines     OpenStreetMap, from the Overture Maps release on AWS   s3://overturemaps-us-west-2
  heights   Copernicus DEM GLO-30                                  s3://copernicus-dem-30m

Needs: rasterio numpy scipy pillow pyarrow networkx
"""
import json, math
from pathlib import Path

import networkx as nx
import numpy as np
import pyarrow.compute as pc
import pyarrow.dataset as ds
import pyarrow.fs as fs
import rasterio

from build_ground import DEM, GDAL, KM_LAT, ROOT, dem_tiles

RELEASE = "2026-12-16.0"
STEP = 0.05      # km between two heights in the profile
NOISE = 20       # metres: a rise or a fall that is smaller than this is noise in the heights
SNAP = 0.06      # km: a point in trails.json must be this near to a mapped path
FOOT = ("path", "track", "footway", "steps")


def km(a, b):
    return math.hypot((a[0] - b[0]) * KM_LAT * math.cos(math.radians((a[1] + b[1]) / 2)), (a[1] - b[1]) * KM_LAT)


def read_line(wkb):
    """A WKB line, little endian: byte order, type, count, then the points."""
    n = int.from_bytes(wkb[5:9], "little")
    return [tuple(round(v, 7) for v in p) for p in np.frombuffer(wkb, "<f8", 2 * n, 9).reshape(n, 2).tolist()]


def paths(area):
    """Every path and road in the area as a graph. Two lines meet only where they share a point."""
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2")
    data = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme=transportation/type=segment/", filesystem=s3, format="parquet")
    inside = ((pc.field("bbox", "xmin") < area["east"]) & (pc.field("bbox", "xmax") > area["west"])
              & (pc.field("bbox", "ymin") < area["north"]) & (pc.field("bbox", "ymax") > area["south"]))
    G = nx.Graph()
    for row in data.to_table(columns=["class", "geometry", "sources"], filter=inside).to_pylist():
        pts, way = read_line(row["geometry"]), (row["sources"][0]["record_id"] or "?").split("@")[0]
        for a, b in zip(pts, pts[1:]):
            if a != b:
                G.add_edge(a, b, km=km(a, b), cost=km(a, b) * (1 if row["class"] in FOOT else 1.3), way=way)
    return G


def join(G, p, name):
    """The nearest place on a mapped path. It becomes a point of the graph, in the middle of its line if necessary."""
    k = math.cos(math.radians(p[1]))
    best = (9e9, None, None)
    for a, b in G.edges:
        if min(abs(a[0] - p[0]), abs(b[0] - p[0])) > 0.01 or min(abs(a[1] - p[1]), abs(b[1] - p[1])) > 0.01:
            continue
        dx, dy = (b[0] - a[0]) * k, b[1] - a[1]
        t = min(1, max(0, (((p[0] - a[0]) * k) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
        q = (round(a[0] + (b[0] - a[0]) * t, 7), round(a[1] + (b[1] - a[1]) * t, 7))
        if km(q, p) < best[0]:
            best = (km(q, p), q, (a, b))
    off, q, edge = best
    if off > SNAP:
        raise SystemExit(f"{name}: the point {p} is not near a mapped path" + (f", {off * 1000:.0f} m" if edge else ""))
    a, b = edge
    if q not in G:
        old = G.edges[a, b]
        G.remove_edge(a, b)
        for end in (a, b):
            G.add_edge(end, q, km=km(end, q), cost=old["cost"] * km(end, q) / old["km"], way=old["way"])
    return q


def follow(G, points, name):
    ends = [join(G, p, name) for p in points]
    line = ends[:1]
    for a, b in zip(ends, ends[1:]):
        line += nx.shortest_path(G, a, b, weight="cost")[1:]
    return line


def heights(points):
    """Height in metres at each point, bilinear, from the 30 m grid."""
    out = np.full(len(points), np.nan)
    lon, lat = np.array(points).T
    area = dict(west=lon.min(), east=lon.max(), south=lat.min(), north=lat.max())
    for tile in dem_tiles(area):
        with rasterio.Env(**GDAL), rasterio.open(f"/vsicurl/{DEM}{tile}/{tile}.tif") as src:
            col, row = ~src.transform * (lon, lat)
            r0, c0 = max(0, int(row.min()) - 3), max(0, int(col.min()) - 3)
            z = src.read(1, window=((r0, int(row.max()) + 4), (c0, int(col.max()) + 4)))
            if (min(row.min(), col.min()) < 1 or row.max() > src.height - 1 or col.max() > src.width - 1):
                raise SystemExit("This trail goes across two height tiles. Teach heights() to join them first.")
            y, x = row - r0 - 0.5, col - c0 - 0.5
            i, j = np.floor(y).astype(int), np.floor(x).astype(int)
            a, b = y - i, x - j
            out = (z[i, j] * (1 - b) + z[i, j + 1] * b) * (1 - a) + (z[i + 1, j] * (1 - b) + z[i + 1, j + 1] * b) * a
    return out


def profile(line):
    along = np.concatenate([[0], np.cumsum([km(a, b) for a, b in zip(line, line[1:])])])
    n = max(2, round(along[-1] / STEP) + 1)
    at = np.linspace(0, along[-1], n)
    z = heights(list(zip(np.interp(at, along, [p[0] for p in line]), np.interp(at, along, [p[1] for p in line]))))
    up = down = 0
    ref = z[0]
    for v in z:
        if abs(v - ref) >= NOISE:
            up, down, ref = up + max(v - ref, 0), down + max(ref - v, 0), v
    return along, z, up, down


def build(G, trail):
    line = follow(G, [p["at"] for p in trail["via"]], trail["name"])
    along, z, up, down = profile(line)
    length = along[-1]
    # where each named stop is on the line: the points of `via` come in order, so search forward
    stops, start = [], 0
    for p in trail["via"]:
        k = min(range(start, len(line)), key=lambda i: (round(km(line[i], p["at"]), 4), i))
        start = k
        if p.get("name"):
            stops.append(dict(name=p["name"], kind=p.get("kind", "stop"), km=round(float(along[k]), 2),
                              m=int(round(float(np.interp(along[k], np.linspace(0, length, len(z)), z)))),
                              lon=line[k][0], lat=line[k][1]))
    top = next(s for s in stops if s["kind"] == "summit" and s["name"] == trail["top"])
    ways = []
    for a, b in zip(line, line[1:]):
        if G[a][b]["way"] not in ways:
            ways.append(G[a][b]["way"])
    out_and_back = trail["shape"] == "out and back"
    print(f"{trail['name']}: {length:.2f} km, up {up:.0f} m, down {down:.0f} m, {z.min():.0f} to {z.max():.0f} m, {len(line)} points, ways {' '.join(ways)}")
    for s in stops:
        print(f"    {s['km']:6.2f} km {s['m']:5d} m  {s['name']}")
    climb, total = round((up + (down if out_and_back else 0)) / 10) * 10, length * (2 if out_and_back else 1)
    measured = [
        dict(label="Length of this line", value=f"{total:.1f} km " + (f"there and back, {length:.1f} km one way" if out_and_back else "for the loop")),
        dict(label="Hikers report", value=trail["reported"]["text"]),
        dict(label="Climb", value=f"about {climb:,} m"),
        dict(label="Lowest and highest point", value=f"{z.min():.0f} m and {z.max():,.0f} m"),
    ]
    far = f" to {trail['reported']['km']}" if "km" in trail["reported"] else ""  # not every source gives a length
    item = {k: v for k, v in trail.items() if k not in ("via", "top", "shape", "facts", "reported")}
    item.update(lon=top["lon"], lat=top["lat"], stat=f"{total:.0f}{far} km, {climb:,} m climb", facts=measured + trail["facts"],
                stops=stops, profile=[int(round(float(v))) for v in z], length=round(float(length), 3), outAndBack=out_and_back,
                shape=dict(type="line", parts=[[[round(c, 6) for c in p] for p in line]]))
    return item


if __name__ == "__main__":
    text = json.loads((Path(__file__).parent / "trails.json").read_text())
    pts = np.array([p["at"] for t in text["trails"] for p in t["via"]])
    G = paths(dict(west=pts[:, 0].min() - 0.03, east=pts[:, 0].max() + 0.03, south=pts[:, 1].min() - 0.03, north=pts[:, 1].max() + 0.03))
    items = [build(G, t) for t in text["trails"]]
    out = ROOT / "landas" / "data" / "landas.js"
    out.parent.mkdir(parents=True, exist_ok=True)
    rows = ",\n".join(" " + json.dumps(i, ensure_ascii=False) for i in items)
    out.write_text(
        "// All content for Landas (window.TOPIC and window.TOPIC_DATA). Made by tools/kapuluan/build_trails.py from trails.json. Do not edit.\n"
        f"// Trail lines (c) OpenStreetMap contributors, Open Database License 1.0, from Overture Maps release {RELEASE}. This file is under the same license.\n"
        "// Heights: Copernicus DEM GLO-30.\n"
        f"window.TOPIC = {json.dumps(text['topic'], ensure_ascii=False)};\nwindow.TOPIC_DATA = [\n{rows}\n];\n")
    print(f"{out.name}: {out.stat().st_size / 1e3:.0f} kB")
