Kapuluan.base({
  "slug": "corregidor",
  "title": "Corregidor",
  "note": "Corregidor, the island fortress at the mouth of Manila Bay",
  "origin": {"lon": 120.595, "lat": 14.38},
  "unitsPerKm": 110,
  "area": {"west": 120.55, "south": 14.35, "east": 120.64, "north": 14.41},
  "margin": -2,
  "exaggeration": 3,
  "camera": {"start": 10, "startPhone": 13, "min": 0.9, "max": 20, "closeUp": 1, "follow": true},
  "ground": "photo",
  "soft": {"file": "bases/corregidor/soft.js", "name": "CORREGIDOR_SOFT", "picture": {"w": 1024, "h": 705, "quality": 45}},
  "terrain": {"file": "bases/corregidor/heights.js", "name": "CORREGIDOR_HEIGHTS", "w": 640, "h": 440},
  "pictures": [{"file": "bases/corregidor/first.js", "name": "CORREGIDOR_FIRST", "w": 1280, "h": 881, "format": "webp", "quality": 62}, {"file": "bases/corregidor/ground.js", "name": "CORREGIDOR_GROUND", "w": 2048, "h": 1410, "format": "webp", "quality": 80, "late": true, "sharpen": 0.6, "dates": 30}],
  "clouds": {"from": 800, "to": 2100, "layers": 5, "height": 110, "gap": 3.2},
  "sky": {"hour": 9.5, "weather": "clear"},
  "build": {"tiles": ["51PTR"], "years": [2024, 2025, 2026], "months": [1, 2, 3, 4, 5], "dates": 20, "flattenCity": 0, "keepWater": true}
});
