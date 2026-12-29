Kapuluan.base({
  "slug": "boracay",
  "title": "Boracay",
  "note": "Boracay and Caticlan: White Beach, Bulabog and the reefs",
  "origin": {"lon": 121.93, "lat": 11.96},
  "unitsPerKm": 80,
  "area": {"west": 121.87, "south": 11.9, "east": 121.99, "north": 12.02},
  "margin": -2,
  "exaggeration": 3.5,
  "camera": {"start": 15, "startPhone": 19, "min": 1.2, "max": 28, "closeUp": 1, "follow": true},
  "ground": "photo",
  "soft": {"file": "bases/boracay/soft.js", "name": "BORACAY_SOFT", "picture": {"w": 1024, "h": 1047, "quality": 45}},
  "terrain": {"file": "bases/boracay/heights.js", "name": "BORACAY_HEIGHTS", "w": 768, "h": 785},
  "pictures": [{"file": "bases/boracay/first.js", "name": "BORACAY_FIRST", "w": 1280, "h": 1309, "format": "webp", "quality": 62}, {"file": "bases/boracay/ground.js", "name": "BORACAY_GROUND", "w": 2304, "h": 2356, "format": "webp", "quality": 80, "late": true, "sharpen": 0.6, "dates": 30}],
  "clouds": {"from": 800, "to": 2100, "layers": 5, "height": 110, "gap": 3.2},
  "sky": {"hour": 9.5, "weather": "clear"},
  "build": {"tiles": ["51PUP"], "years": [2024, 2025, 2026], "months": [1, 2, 3, 4, 5], "dates": 20, "flattenCity": 0, "keepWater": true}
});
