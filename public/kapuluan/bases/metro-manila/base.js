Kapuluan.base({
  "slug": "metro-manila",
  "title": "Metro Manila",
  "note": "The capital, from Taal and Laguna de Bay to the Sierra Madre",
  "origin": { "lon": 121.02, "lat": 14.3755 },
  "unitsPerKm": 10,
  "area": { "west": 120.426, "south": 13.8, "east": 121.614, "north": 14.951 },
  "margin": -6,
  "exaggeration": 2.5,
  "camera": { "start": 150, "min": 12, "max": 210, "closeUp": 0.4, "home": { "tx": 0, "tz": -20, "pitch": 0.96 } },
  "ground": "photo",
  "soft": { "file": "bases/metro-manila/soft.js", "name": "MANILA_SOFT", "picture": { "w": 1024, "h": 1024, "quality": 45 } },
  "terrain": { "file": "bases/metro-manila/heights.js", "name": "MANILA_HEIGHTS", "w": 1536, "h": 1536 },
  "pictures": [
    { "file": "bases/metro-manila/first.js", "name": "MANILA_FIRST", "w": 2048, "h": 2048, "quality": 60 },
    { "file": "bases/metro-manila/ground.js", "name": "MANILA_GROUND", "w": 4096, "h": 4096, "quality": 72, "late": true },
    { "file": "bases/metro-manila/city.js", "name": "MANILA_CITY", "w": 3008, "h": 5216, "quality": 68, "late": true,
      "area": { "west": 120.89, "south": 14.32, "east": 121.17, "north": 14.79 } }
  ],
  "clouds": { "from": 260, "to": 1500, "layers": 6, "height": 78, "gap": 3.2 },
  "sky": { "hour": 9.5, "weather": "fair" },
  "build": { "tiles": ["51PTS", "51PUS", "51PTR", "51PUR"], "years": [2024, 2025, 2026], "months": [2, 3, 4, 5], "dates": 12, "flattenCity": 3 }
});
