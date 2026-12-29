# Island maps: status

29 December 2026. Branch `kapuluan/islands`, from main `7c23797`. The work stopped at the research step.

## What works

**No map exists yet.** This branch has no page, no ground files and no change to the engine or the interface.
It has the researched hotspots, which nothing on the site loads:

| File                      | Places | Photos | Notes for the whole island |
| ------------------------- | ------ | ------ | -------------------------- |
| `islands/siargao.json`    | 30     | 0      | 21                         |
| `islands/boracay.json`    | 26     | 15     | 16                         |
| `islands/corregidor.json` | 24     | 0      | 19                         |

Checked by a script: each place has a source, a unique id, a unique rank, and a point inside the planned map area.
Not checked: the facts have had no second review, and no point was compared with a satellite picture.

## What is left

1. Compare each point with the coast. These are weak:
   - Siargao: `tuason-point` (about 1 km), `cloud-9`, `secret-beach`, `daku-island`, `corregidor-island`, `florentino-das-landing`, `stimpys`.
   - Boracay: Yapak Wall (about 1 km), Magic Island (the sources disagree on the name), Ati Village, "The 2018 closure".
   - Corregidor: South Beach (an estimate), Caballo Island, Barrio San Jose, the lighthouse (sources differ by 90 m).
2. Check fees, closures and ferries again before a release. Most come from guides, not from an office. The `NOT VERIFIED` notes say what is open. Sugba Lagoon closes each year from 10 January to 10 February.
3. Make the ground: heights, a picture without clouds, water that shows the reefs. Order: Siargao, Boracay, Corregidor.
4. Make the page, an overlay for the hotspots, the credits and the tests.
5. A fresh review of the pictures and the facts, then a real browser, then an iPhone.
6. Find photos for Siargao and Corregidor. Wikimedia Commons did not open during the research.

## Data sources and licences

| Source                                      | Use               | Licence                                                     |
| ------------------------------------------- | ----------------- | ----------------------------------------------------------- |
| Sentinel-2 L2A, 10 m, on AWS                | picture           | Copernicus Sentinel licence: free and open, with the notice |
| Copernicus DEM GLO-30, 30 m, on AWS         | heights and coast | Copernicus DEM licence for GLO-30, with the notice          |
| OpenStreetMap, through Overture Maps on AWS | names and points  | ODbL 1.0                                                    |
| Wikimedia Commons                           | photos            | see each `photo` entry                                      |

The first three are the sources of the Rizal map. No island data was downloaded from them yet.
Points in the files come from more places. `coordFrom` names each one. Some Siargao points were read from Google Maps pins: replace those with OpenStreetMap points before a release.

Sharper pictures: the search is not complete. Maxar Open Data has very sharp pictures of disaster areas, but its catalogue says CC BY-NC 4.0 (no commercial use), so it does not fit an open data site. OpenAerialMap was not checked.

## Choices

- Zoom: the nearest zoom of the Metro Manila map is the minimum. Go a little nearer only where the picture stays good. No detail for each building.
- Detail loads in steps: a small first picture, then the whole island, then a sharper part when the camera comes near. The land has clear 3D relief.
- The islands get a page of their own with small files. Three.js, the engine, the interface and the styles stay shared and are not copied. The page needs the same Content-Security-Policy.
- No Cebu or Bohol map now, because they are big.
- One overlay for the hotspots, in the existing mode `points`. Kinds: beaches, surf, lagoons and islets, views, towns, ports, history.
- No hotels, bars or tour companies as places.

## Planned areas (longitude, latitude)

- Siargao with Bucas Grande: 125.85 to 126.20, 9.55 to 10.10
- Boracay with Caticlan: 121.87 to 121.99, 11.90 to 12.02
- Corregidor with Caballo: 120.55 to 120.64, 14.35 to 14.41

## Before you use `tools/kapuluan/build_ground.py` for an island

Two of its steps can hurt a reef map. Test them first.

- `even_water` smooths open water, so it can wipe out reefs and sandbars.
- The cloud mask uses the Sentinel-2 scene class, which can take white sand and shallow water for cloud.
