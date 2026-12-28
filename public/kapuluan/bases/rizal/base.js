Kapuluan.base({
  "slug": "rizal",
  "title": "Rizal",
  "note": "Rizal and the southern Sierra Madre, close enough to follow a trail",
  "origin": { "lon": 121.32, "lat": 14.6026 },
  "unitsPerKm": 22,
  "area": { "west": 121.08, "south": 14.33021, "east": 121.56, "north": 14.875 },
  "margin": -5,
  "exaggeration": 1.7,
  "camera": { "start": 31, "startPhone": 56, "min": 4.5, "max": 92, "closeUp": 1, "follow": true, "home": { "tx": 145, "tz": -205, "pitch": 0.72 }, "homePhone": { "tx": 180, "tz": -135 } },
  "ground": "photo",
  "soft": { "file": "bases/rizal/soft.js", "name": "RIZAL_SOFT", "picture": { "w": 1024, "h": 1200, "quality": 45 } },
  "terrain": { "file": "bases/rizal/heights.js", "name": "RIZAL_HEIGHTS", "w": 1536, "h": 1800 },
  "pictures": [
    { "file": "bases/rizal/first.js", "name": "RIZAL_FIRST", "w": 1920, "h": 2250, "format": "webp", "quality": 60 },
    { "file": "bases/rizal/ground.js", "name": "RIZAL_GROUND", "w": 3072, "h": 3600, "format": "webp", "quality": 78, "sharpen": 0.5, "late": true, "dates": 36 },
    { "file": "bases/rizal/trails.js", "name": "RIZAL_TRAILS", "w": 4096, "h": 3364, "format": "webp", "quality": 80, "sharpen": 0.8, "late": true, "from": 520,
      "area": { "west": 121.14, "south": 14.56, "east": 121.48, "north": 14.83 } }
  ],
  "clouds": { "from": 700, "to": 1900, "layers": 5, "height": 120, "gap": 3.2 },
  "sky": { "hour": 8.5, "weather": "clear" },
  "build": { "tiles": ["51PUS", "51PTS", "51PUR", "51PTR"], "years": [2024, 2025, 2026], "months": [1, 2, 3, 4, 5], "dates": 20, "flattenCity": 3 }
});
