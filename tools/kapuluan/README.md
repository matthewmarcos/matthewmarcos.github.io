# Kapuluan ground builder

`build_ground.py` makes the heights and the satellite pictures of one regional base map.
It reads the same `base.js` that the browser reads, so there is only one definition of a place.

```sh
python3 -m pip install rasterio numpy scipy pillow
python3 tools/kapuluan/build_ground.py metro-manila --work /tmp/kapuluan
```

It needs no account or key. A map of 128 km by 128 km takes about 10 minutes, most of it download.
The work folder keeps the raw results. Delete a file there to make it again.

## Add a place

1. Write `public/kapuluan/bases/<slug>/base.js`. It is one `Kapuluan.base({...});` call around plain JSON.
2. In `build`, list the Sentinel-2 tiles that cover the area, the years, the dry months, the number of
   dates, and `flattenCity` (how many cells wide a tower can be, or 0 for no change).
3. Run the tool.
4. Add the slug to `bases` in each overlay that has content there.
5. Add the `base.js` line to `public/kapuluan/index.html`.
6. Add the place to `bases` in the credits (`public/kapuluan/engine/data/credits.js`), and check the years.
7. Run `npm test`.

`sharpen` on a picture (0 to 1) makes edges sharper. `from` on the late picture is the camera distance, in world units,
at which it loads. `camera.startPhone` is the first distance on a narrow screen. `camera.follow` keeps the camera above the mountains. Use it on a
map where a person can come nearer than about 10 km.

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
4. Set `look` (`heading` and `pitch` in degrees) if a different side of the mountain is better.

Do not edit `landas/data/landas.js`. It comes from this tool and is under the Open Database License.

## Terrain file

`data` is base64 of a zlib stream: the high bytes of all heights, the low bytes, then a second plane.
Heights are in metres. With `"steps": "plane"`, each height is the step from `left + up - corner`.
Without it, each height is the step from the cell before.
The second plane is water (0 or 255) at full size for the `photo` ground, and sea depth at half size for
the `regions` ground.

The scripts that made `engine/data/terrain.js` and `engine/data/regions.js` (the Philippines) are not in
this repository.
