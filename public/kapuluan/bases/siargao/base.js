Kapuluan.base({
  "slug": "siargao",
  "title": "Siargao",
  "note": "Siargao and Bucas Grande: surf breaks, lagoons and islets",
  "origin": {"lon": 126.025, "lat": 9.825},
  "unitsPerKm": 18,
  "area": {"west": 125.85, "south": 9.55, "east": 126.2, "north": 10.1},
  "margin": -2,
  "exaggeration": 3.5,
  "camera": {"start": 68, "startPhone": 95, "min": 3.5, "max": 125, "closeUp": 1, "follow": true, "home": {"tx": 30, "tz": -30}},
  "ground": "photo",
  "soft": {"file": "bases/siargao/soft.js", "name": "SIARGAO_SOFT", "picture": {"w": 1024, "h": 1632, "quality": 45}},
  "terrain": {"file": "bases/siargao/heights.js", "name": "SIARGAO_HEIGHTS", "w": 1280, "h": 2040},
  "pictures": [{"file": "bases/siargao/first.js", "name": "SIARGAO_FIRST", "w": 1536, "h": 2449, "format": "webp", "quality": 60}, {"file": "bases/siargao/ground.js", "name": "SIARGAO_GROUND", "w": 2560, "h": 4081, "format": "webp", "quality": 76, "late": true, "sharpen": 0.5, "dates": 20}],
  "clouds": {"from": 700, "to": 1900, "layers": 5, "height": 120, "gap": 3.2},
  "sky": {"hour": 9.5, "weather": "clear"},
  "build": {"tiles": ["51PZL", "51PZM"], "years": [2024, 2025, 2026], "months": [1, 2, 3, 4, 5], "dates": 14, "flattenCity": 0, "keepWater": true, "partial": true}
});
