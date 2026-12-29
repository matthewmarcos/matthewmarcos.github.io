# Kapuluan ground builder

`build_ground.py` makes the heights and the satellite pictures of one regional base map.
It reads the same `base.js` that the browser reads, so there is only one definition of a place.

```sh
python3 -m pip install rasterio numpy scipy pillow
python3 tools/kapuluan/build_ground.py metro-manila --work /tmp/kapuluan
```

It needs no account or key. A map of 128 km by 128 km takes about 10 minutes, most of it download.
The work folder keeps the raw results. Delete a file there to make it again.
Metro Manila was made before the tool learned to join tiles and to remove haze. If you make its pictures again, compare
Laguna de Bay with the live picture first: in a sample, the lake was darker and less even.

## Add a place

1. Write `public/kapuluan/bases/<slug>/base.js`. It is one `Kapuluan.base({...});` call around plain JSON.
2. In `build`, list the Sentinel-2 tiles that cover the area, the years, the dry months, the number of
   dates, and `flattenCity` (how many cells wide a tower can be, or 0 for no change).
3. In `pictures`, name three files: a small copy for the first view (about 2048 px), the whole area at full
   size, and, if you want it, a sharper picture of a part with its own `area`. The last two are `late`: they load
   when the map already shows.
4. Run the tool.
5. Add the slug to `bases` in each overlay that has content there.
6. Add the `base.js` line to `public/kapuluan/index.html`.
7. Add the place to `bases` in the credits (`public/kapuluan/engine/data/credits.js`), and check the years.
8. Run `npm test`.

`sharpen` on a picture (0 to 1) makes edges sharper. `dates` on a picture replaces the number of dates in `build`; use more where clouds stay.
The tool evens out the colour of open water, and where few dates are clear it fills small clouds and their shadows from the land around them. `from` on the close picture is the camera distance, in world units,
at which it loads. `camera.startPhone` is the first distance on a narrow screen, and `camera.homePhone` changes the first place there. `camera.follow` keeps the camera above the mountains. Use it on a
map where a person can come nearer than about 10 km.

`keepWater` (in `build`) is for reef maps: it skips the smoothing of open water and instead makes open sea one dark colour, keeping cyan shallow water.
`partial` is for a place on the edge of the satellite's track (Siargao): a date counts with the tiles that it has. See `docs/kapuluan/ISLANDS-STATUS.md`.

## Add the places of the islands

`python3 tools/kapuluan/build_pulo.py` makes `pulo/data/pulo.js` from `docs/kapuluan/islands/*.json`. Moved points and reworded texts are tables at its top.
For a photo, add the item to `tools/kapuluan/pulo-photos.json` (look at the picture first, and read the credit on its Commons page), then run `add_photos.py` and `build_pulo.py`.

## Add a trail

```sh
python3 -m pip install pyarrow networkx
python3 tools/kapuluan/build_trails.py
```

1. Add an entry to `trails.json`: the text with its sources, and in `via` the points that the line passes, in order.
   Give a point a `name` if it is a stop. `kind` is `start`, `end`, `summit`, `camp`, `peak` or `river`.
2. Run the tool. It finds the way between the points on the paths of OpenStreetMap, and measures length and climb.
   It stops if a point is more than 60 m from a mapped path. It never draws a line where the map has no path.
3. Compare the length and the climb with a source, and look at the line on the map. A mapped line is often shorter than
   the walk. Put the length that hikers give in `reported`, so that nobody plans a day that is too short.
   If no source gives a length, leave out `km` and say so in `text`.
4. Set `look` (`heading` and `pitch` in degrees) if a different side of the mountain is better.

Do not edit `landas/data/landas.js`. It comes from this tool and is under the Open Database License.

## Change the hikes

```sh
node tools/kapuluan/build_hikes.mjs
```

`hikes/` has the research: `levels.json` (the Pinoy Mountaineer criteria for each number, and our own experience levels), `hikes.json` (one record for each hike, with its rank and its sources), `organizers.json`, `apps.json` and `ranking.json`.
Change these files, then run the tool. It checks each record and stops at a fault, for example a source number that does not exist. It makes three things in
`public/kapuluan/akyat/data/`: `akyat.js` (the short list, which loads with the overlay), `hikes/<id>.js` (the text of one hike, which loads
when a person opens it) and `guide.js` (the ranking, the organizers and the apps). Do not edit those.

- `difficulty.pinoyMountaineer` is a published number from 1 to 9, or `null`. Do not put your own number there.
- The tool finds a photo by the name of the mountain in `engine/data/photos.js`, and a trail line by the name in `landas/data/landas.js`.
  Run it again after you add a trail.
- `--from DIR --out DIR` reads other data and writes to another copy of the site, for a preview.

## Pack the ground for the browser

```sh
node tools/kapuluan/pack.mjs metro-manila /tmp/kapuluan
```

A map has its ground two times. The `soft` file is small and opens the map. The sharp files are more exact and take its
place a moment later. `LEVELS` in `pack.mjs` says how exact each one is. The page reads them with `engine/unpack.js`.

The tool reads the plain files of the work folder: `<slug>-terrain.js`, `<slug>-regions.js` (only if the map has regions)
and `<slug>-soft.webp`, the wide picture at 1024 px.

## Plain terrain file

`data` is base64 of a zlib stream: the high bytes of all heights, the low bytes, then a second plane.
Heights are in metres. Each value is a step from `left + up - corner`, and steps are folded: 0, -1, 1, -2, 2...
are 0, 1, 2, 3, 4... The second plane is water (0 or 255) at full size for the `photo` ground, and sea depth at half size for
the `regions` ground.

## Plain region file

`polys` has the rings of a region as `[x, z, x, z...]` in steps of 0.01 world units from the point before.
The first point is a step from 0, 0.

The scripts that made the plain files of the Philippines are not in this repository. The plain files are in the history of
Git, at commit 50cd162: `engine/data/terrain.js` and `engine/data/regions.js`.
The plain heights of Rizal are at commit 7c23797: `bases/rizal/terrain.js`.

## Three.js

`build_three.mjs` makes the full `engine/vendor/three.js`. `trim_three.mjs` then takes out what Kapuluan does not use: 118 KB
to download, not 187 KB. Its first lines say how. If the engine uses a new part of Three.js, run both again.

## Measure the speed

`node dev/kapuluan/speed.mjs` opens the built site in Chrome with a simulated slow connection. Its first lines say how.
