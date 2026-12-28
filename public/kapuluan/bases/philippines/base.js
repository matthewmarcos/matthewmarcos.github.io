Kapuluan.base({
  "slug": "philippines",
  "title": "Philippines",
  "note": "The whole country",
  "origin": { "lon": 122, "lat": 12.5 },
  "unitsPerKm": 1,
  "area": { "west": 116.9, "south": 4.5, "east": 126.7, "north": 21.2 },
  "margin": 40,
  "exaggeration": 6,
  "camera": { "start": 2000, "min": 30, "max": 2500 },
  "ground": "regions",
  "soft": { "file": "engine/data/soft.js", "name": "PH_SOFT" },
  "terrain": { "file": "engine/data/heights.js", "name": "PH_HEIGHTS" },
  "regions": { "file": "engine/data/outlines.js", "name": "PH_OUTLINES" },
  "clouds": { "from": 450, "to": 1250, "layers": 1 }
});
