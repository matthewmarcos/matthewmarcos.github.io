# Island maps: status

29 December 2026. Siargao, Boracay and Corregidor are three base maps, with one overlay, Pulo.

## What is built

- Bases: `bases/siargao`, `bases/boracay`, `bases/corregidor`. Each has heights and two satellite pictures (a first one and a sharper one that loads later), made by `tools/kapuluan/build_ground.py` and packed by `pack.mjs`.
- Overlay: `pulo/topic.js` and `pulo/data/pulo.js` (83 places: 30 Siargao, 26 Boracay, 24 Corregidor, and one "Before you go" place for each island). `pulo.js` is made by `tools/kapuluan/build_pulo.py` from the research files in `docs/kapuluan/islands/`. Do not edit it by hand.
- Photos: 22 places have one. The list is `tools/kapuluan/pulo-photos.json`, and `add_photos.py` puts the credits in `engine/data/photos.js`. Each one was looked at: it shows that place.
- Links: `#siargao`, `#boracay`, `#corregidor` (or `#siargao/pulo`).

## Choices

- Zoom: from the nearest zoom of Metro Manila to a little closer: 3.5 km (Siargao), 1.2 km (Boracay), 0.9 km (Corregidor). The satellite picture is 10 m, so it is sharp enough to about this distance.
- The three islands are bases of the same page, not a page of their own. The base files are small and load only when the base opens.
- Reefs: `keepWater` in `build` skips the smoothing of open water. `deep_water()` in `build_ground.py` makes the open sea one dark colour, because sun glint and haze make it grey and blotchy on many dates, and keeps the cyan of reefs and shallow water.
- Siargao lies at the edge of the satellite's track, so its tiles are partly empty on each date. `partial` in `build` lets a date count with the tiles that it has.
- Heights are drawn 3 to 3.5 times higher than they are, because the islands are low.
- No hotels, bars or tour companies as places.

## Points that moved

Checked against OpenStreetMap (Overpass) or the coast of the Copernicus DEM, in `POINTS` of `build_pulo.py`: Tuason Point, Jacking Horse, Daku Break, Catangnan Bridge, and the middle of Daku Island, Corregidor Island, Mam-on Island and Caballo Island. Places that the sources locate only roughly have the fact "Map position: Approximate": Secret Beach, Yapak Wall, South Beach, Barrio San Jose, Ati Village, the 2018 closure, and Florentino Das's landing.
Sayak Airport, Mount Luho and the Sunset Bridge sentence were reworded, because the text said more than the sources do.

## What is left

1. Fees, closures and ferries come from guides, not from an office. Read them again before the next release. Sugba Lagoon closes each year from 10 January to 10 February.
2. Siargao and Corregidor have photos for only some places (Wikimedia Commons search was down for most of the session). Add more to `pulo-photos.json`.
3. The base picker shows a pin for the three islands, not a silhouette like Rizal.
4. The pictures are from 2024 to 2026 and the sea colour is made even: the real colour of the water on one day is different.
5. No iPhone check yet.

## Data sources and licences

| Source                              | Use               | Licence                                                     |
| ----------------------------------- | ----------------- | ----------------------------------------------------------- |
| Sentinel-2 L2A, 10 m, on AWS        | picture           | Copernicus Sentinel licence: free and open, with the notice |
| Copernicus DEM GLO-30, 30 m, on AWS | heights and coast | Copernicus DEM licence for GLO-30, with the notice          |
| OpenStreetMap                       | names and points  | ODbL 1.0                                                    |
| Wikimedia Commons                   | photos            | see each entry in `engine/data/photos.js`                   |
