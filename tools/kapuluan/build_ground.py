#!/usr/bin/env python3
"""Build the ground of one regional Kapuluan map: heights, water and a satellite picture.

    python3 tools/kapuluan/build_ground.py metro-manila --work /tmp/kapuluan

Reads the area from public/kapuluan/bases/<slug>/base.js, the same file that the browser reads, and
writes the picture files that the definition names. The heights go to the work folder: pack.mjs packs them. All sources are open and need no account:

  heights, water   Copernicus DEM GLO-30        s3://copernicus-dem-30m
  picture          Sentinel-2 L2A (Element 84)  s3://sentinel-cogs

Needs: rasterio numpy scipy pillow (11.3 or newer, for AVIF)
"""
import argparse, base64, io, json, math, re, urllib.request, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image
from rasterio.enums import Resampling
from rasterio.transform import Affine
from rasterio.vrt import WarpedVRT
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2] / "public" / "kapuluan"
DEM = "https://copernicus-dem-30m.s3.amazonaws.com/"
S2 = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
KM_LAT = 111.195  # km per degree of latitude, the same value as kit.js
GDAL = dict(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY=5, GDAL_HTTP_RETRY_DELAY=2,
            VSI_CACHE=True, GDAL_HTTP_MERGE_CONSECUTIVE_RANGES="YES")


def read_base(slug):
    """base.js is one call around plain JSON, so Python can read it too."""
    text = (ROOT / "bases" / slug / "base.js").read_text()
    return json.loads(re.search(r"Kapuluan\.base\((.*)\);\s*$", text, re.S).group(1))


class Grid:
    """A raster on the map plane. The plane is linear in degrees, so EPSG:4326 describes it exactly."""

    def __init__(self, area, w, h):
        self.area, self.w, self.h = area, w, h
        self.tf = Affine((area["east"] - area["west"]) / w, 0, area["west"], 0, -(area["north"] - area["south"]) / h, area["north"])

    def read(self, url, bands=1, how=Resampling.average, nodata=None):
        with rasterio.Env(**GDAL), rasterio.open("/vsicurl/" + url) as src:
            with WarpedVRT(src, crs="EPSG:4326", transform=self.tf, width=self.w, height=self.h, resampling=how,
                           src_nodata=nodata, nodata=nodata) as v:
                return v.read(bands)


def dem_tiles(area):
    for lat in range(math.floor(area["south"]), math.floor(area["north"]) + 1):
        for lon in range(math.floor(area["west"]), math.floor(area["east"]) + 1):
            name = f"Copernicus_DSM_COG_10_{'N' if lat >= 0 else 'S'}{abs(lat):02d}_00_{'E' if lon >= 0 else 'W'}{abs(lon):03d}_00_DEM"
            yield name


def build_heights(grid, urban_radius):
    elev = np.full((grid.h, grid.w), np.nan, np.float32)
    water = np.zeros((grid.h, grid.w), np.uint8)
    for name in dem_tiles(grid.area):
        try:
            z = grid.read(f"{DEM}{name}/{name}.tif", how=Resampling.average, nodata=-9999).astype(np.float32)
        except rasterio.errors.RasterioIOError:
            continue  # tiles that hold only sea are not in the archive
        ok = z > -9000
        elev[ok] = z[ok]
        aux = name.replace("_DEM", "_WBM")
        m = grid.read(f"{DEM}{name}/AUXFILES/{aux}.tif", how=Resampling.mode, nodata=255)
        water[ok] = m[ok]
    elev = np.maximum(np.nan_to_num(elev, nan=0.0), 0)
    # GLO-30 measures the top of what stands there. On flat city ground, towers read as hills, so take the
    # ground between them: a grey opening, used only where the land is low and flat at a larger scale.
    if urban_radius:
        size = 2 * urban_radius + 1
        opened = ndimage.uniform_filter(ndimage.grey_opening(elev, size=(size, size)), 3)
        broad = ndimage.uniform_filter(opened, 25)
        spread = np.sqrt(np.maximum(ndimage.uniform_filter(opened ** 2, 25) - broad ** 2, 0))
        flat = np.clip(1.6 - spread / 6, 0, 1) * np.clip((140 - broad) / 60, 0, 1)
        elev = elev + (np.minimum(opened, elev) - elev) * ndimage.uniform_filter(flat, 9)
    return elev, (water > 0)


def list_scenes(tiles, months, limit):
    """The clearest dates on which every tile is complete, so that one date gives one even picture."""
    get = lambda u: urllib.request.urlopen(u, timeout=60).read()
    def children(p):
        return re.findall(r"<Prefix>([^<]*/)</Prefix>", get(f"{S2}?list-type=2&delimiter=/&prefix={p}").decode())
    def meta(p):
        name = p.split("/")[-2]
        q = json.loads(get(f"{S2}{p}{name}.json"))["properties"]
        _, tile, date, *_ = name.split("_")
        return tile, date, q["eo:cloud_cover"], q.get("s2:nodata_pixel_percentage", 0), p
    roots = [f"sentinel-s2-l2a-cogs/{t[:2]}/{t[2]}/{t[3:]}/{y}/{m}/" for t in tiles for y, m in months]
    with ThreadPoolExecutor(12) as ex:
        found = [p for r in ex.map(children, roots) for p in r if p.count("/") > 6]
        by = {}
        for tile, date, cloud, nodata, p in ex.map(meta, found):
            if nodata <= 5:
                old = by.setdefault(date, {}).get(tile)
                if old is None or cloud < old[0]:
                    by[date][tile] = (cloud, p)
    full = sorted((sum(c for c, _ in v.values()) / len(tiles), d) for d, v in by.items() if len(v) == len(tiles))
    return [(d, {t: p for t, (_, p) in by[d].items()}) for _, d in full[:limit]]


def build_picture(grid, scenes):
    """Per pixel: drop cloud, shadow and haze by the scene class, then take a low-middle value of what is left."""
    def load(date, paths):
        rgb = np.zeros((3, grid.h, grid.w), np.uint16)
        for p in paths.values():
            scl = grid.read(f"{S2}{p}SCL.tif", how=Resampling.nearest, nodata=0)
            good = np.isin(scl, (2, 4, 5, 6, 7, 11))
            bad = ndimage.binary_dilation(np.isin(scl, (3, 8, 9, 10)), iterations=4)
            use = good & ~bad & (rgb[0] == 0)
            if not use.any():
                continue
            for i, b in enumerate(("B04", "B03", "B02")):
                v = grid.read(f"{S2}{p}{b}.tif", how=Resampling.average, nodata=0)
                rgb[i][use] = np.maximum(v[use], 1)
        print("  ", date, f"{(rgb[0] > 0).mean():.0%} clear", flush=True)
        return rgb
    with ThreadPoolExecutor(4) as ex:
        stack = np.stack(list(ex.map(lambda s: load(*s), scenes)))
    stack[stack == 0] = 65535
    n = (stack[:, 0] < 65535).sum(0)
    stack.sort(axis=0)
    pick = np.clip(((n - 1) * 0.4).round().astype(int), 0, None)
    out = np.take_along_axis(stack, np.broadcast_to(pick, (1, 3) + n.shape), 0)[0].astype(np.float32)
    out[:, n == 0] = np.nan
    return out, n


def finish_picture(rgb):
    """Reflectance to a picture: take off the blue haze, fill the last cloud holes, set the brightness curve."""
    hole = ndimage.binary_dilation(np.isnan(rgb[0]), iterations=2)
    out = np.empty(rgb.shape, np.float32)
    for i, (haze, white) in enumerate(((60, 2650), (120, 2500), (130, 2350))):
        v = np.where(hole, 0, np.nan_to_num(rgb[i]))
        for radius in (6, 24, 96):  # fill holes from their surroundings, near ones first
            need = hole & (v == 0)
            if not need.any():
                break
            total = ndimage.uniform_filter((v > 0).astype(np.float32), 2 * radius + 1)
            mean = ndimage.uniform_filter(v, 2 * radius + 1) / np.maximum(total, 1e-6)
            v[need & (total > 0.05)] = mean[need & (total > 0.05)]
        out[i] = np.clip((v - haze) / (white - haze), 0, 1)
    grey = out.mean(0)
    out = np.clip(grey + (out - grey) * 1.18, 0, 1) ** (1 / 1.72)
    return Image.fromarray((out * 255).round().astype(np.uint8).transpose(1, 2, 0))


def write_js(base, spec, note, value, path=None):
    path = path or ROOT / spec["file"]
    path.write_text(f"// {note}\n// Made by tools/kapuluan/build_ground.py {base['slug']}. Do not edit.\nwindow.{spec['name']} = {value};\n")
    raw = path.stat().st_size
    print(f"{path.name}: {raw / 1e6:.2f} MB, {len(zlib.compress(path.read_bytes(), 6)) / 1e6:.2f} MB as sent (gzip)")


def write_picture(base, pic, image):
    out, years = io.BytesIO(), base["build"]["years"]
    image.save(out, "avif", quality=pic["quality"], speed=4, subsampling="4:4:4")  # with less colour detail, the green land turns brown
    write_js(base, pic, f"Contains modified Copernicus Sentinel data {min(years)}-{max(years)}. Sentinel-2 L2A, several dates, clouds removed.",
             json.dumps("data:image/avif;base64," + base64.b64encode(out.getvalue()).decode()))


def steps(plane, bits):
    """Each value as its step from left + up - corner, folded so that small steps of both signs are small numbers."""
    v = np.pad(plane.astype(np.int32), ((1, 0), (1, 0)))
    step = v[1:, 1:] - v[:-1, 1:] - v[1:, :-1] + v[:-1, :-1]
    step = step.astype(np.int16 if bits == 16 else np.int8).astype(np.int32)
    return np.where(step < 0, -2 * step - 1, 2 * step).ravel()


def write_terrain(base, elev, water, work):
    """The plain format that pack.mjs reads (see README.md): heights in metres (high bytes, low bytes), then water at full size."""
    spec, a, u = base["terrain"], base["area"], base["unitsPerKm"]
    per_lon = round(KM_LAT * math.cos(math.radians(base["origin"]["lat"])), 4) * u
    x0, x1 = ((a[k] - base["origin"]["lon"]) * per_lon for k in ("west", "east"))
    z0 = -(a["north"] - base["origin"]["lat"]) * KM_LAT * u
    step = steps(np.round(elev), 16)
    data = zlib.compress((step >> 8).astype(np.uint8).tobytes() + (step & 255).astype(np.uint8).tobytes()
                         + steps(water * 255, 8).astype(np.uint8).tobytes(), 9)
    head = dict(w=spec["w"], h=spec["h"], x0=round(x0, 3), z0=round(z0, 3), cell=round((x1 - x0) / spec["w"], 6),
                maxLand=int(np.round(elev).max()), data=base64.b64encode(data).decode())
    write_js(base, spec, "Copernicus DEM GLO-30, resampled. (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, "
             "provided under COPERNICUS by the European Union and ESA; all rights reserved.", json.dumps(head), work / f"{base['slug']}-terrain.js")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("--work", default="/tmp/kapuluan", help="folder for downloads; delete a file there to make it again")
    args = ap.parse_args()
    work = Path(args.work)
    work.mkdir(parents=True, exist_ok=True)
    base = read_base(args.slug)
    todo, spec = base["build"], base["terrain"]

    saved = work / f"{args.slug}-heights.npz"
    if not saved.exists():
        elev, water = build_heights(Grid(base["area"], spec["w"], spec["h"]), todo.get("flattenCity", 0))
        np.savez(saved, elev=elev, water=water)
    d = np.load(saved)
    print(f"heights: {d['elev'].min():.0f} to {d['elev'].max():.0f} m, water {d['water'].mean():.0%}")
    write_terrain(base, d["elev"], d["water"], work)

    scenes = None
    small, *pictures = base["pictures"]
    for i, pic in enumerate(pictures):
        saved = work / f"{args.slug}-picture{i}.npy"
        if not saved.exists():
            scenes = scenes or list_scenes(todo["tiles"], [(y, m) for y in todo["years"] for m in todo["months"]], todo["dates"])
            print("dates:", ", ".join(sorted(date for date, _ in scenes)))
            np.save(saved, build_picture(Grid(pic.get("area", base["area"]), pic["w"], pic["h"]), scenes)[0])
        image = finish_picture(np.load(saved))
        write_picture(base, pic, image)
        if i == 0:  # the first view shows a small copy of the wide picture
            write_picture(base, small, image.resize((small["w"], small["h"]), Image.LANCZOS))
            soft = base["soft"]["picture"]
            image.resize((soft["w"], soft["h"]), Image.LANCZOS).save(work / f"{args.slug}-soft.webp", "webp", quality=soft["quality"], method=6)
    print(f"Now run: node tools/kapuluan/pack.mjs {args.slug} {work}")
