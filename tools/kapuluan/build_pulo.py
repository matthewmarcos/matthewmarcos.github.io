#!/usr/bin/env python3
"""Make public/kapuluan/pulo/data/pulo.js, the content of the overlay Pulo, from the researched files in docs/kapuluan/islands/.

    python3 tools/kapuluan/build_pulo.py

Each island file has `items` (places, each with its sources) and `notes` (facts for the whole island, some with a source).
This tool does the edits that the research left open: points that were checked against OpenStreetMap or against the coast, texts that
said more than the sources do, and one "Before you go" place for each island that holds its notes. Photo credits are not here:
they are in public/kapuluan/engine/data/photos.js, and an item has a photo when `wiki` names an entry there.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ISLANDS = {  # slug -> (province, how far the camera stands from a place, in km, and where the "Before you go" place is)
    "siargao": ("Surigao del Norte", 6, (126.05412, 9.87393)),
    "boracay": ("Aklan", 2.2, (121.9295, 11.962)),
    "corregidor": ("Cavite", 1.6, (120.58115, 14.3847)),
}

# A point that moved, and why. Everything else keeps the point of the research file.
POINTS = {
    "tuason-point": (126.169, 9.8057, "OpenStreetMap, node Tuason point"),
    "jacking-horse": (126.16336, 9.81469, "OpenStreetMap, node Jacking Horse"),
    "daku-reef": (126.17275, 9.747, "OpenStreetMap, node Daku Break"),
    "catangnan-bridge": (126.15399, 9.81126, "OpenStreetMap, way of the bridge on the Cabitoonan-Catangnan Road"),
    # islands: the middle of the land that the Copernicus DEM shows, because the research had the point of a village or of a map pin
    "daku-island": (126.16322, 9.74075, "Middle of the island on the Copernicus DEM"),
    "corregidor-island": (126.08201, 9.69357, "Middle of the island on the Copernicus DEM"),
    "mam-on-island": (126.17635, 9.6108, "Middle of the island on the Copernicus DEM"),
    "caballo-island": (120.61912, 14.36643, "Middle of the island on the Copernicus DEM"),
}
# Places that the sources locate only roughly. The panel says so.
APPROX = {"secret-beach", "yapak-wall", "south-beach", "barrio-san-jose", "ati-village", "closure-2018", "florentino-das-landing"}

# Sentences to take out, or to say more exactly. The key is (item id, field).
EDIT = {
    ("catangnan-bridge", "about"): lambda s: s.replace(" A map pin with the name Sunset Bridge is at this location.", ""),
    ("sayak-airport", "rules"): lambda r: ["As of 19 October 2026, the government said that the larger terminal would be complete in October."],
    ("mount-luho", "rules"): lambda r: [
        "Reported closed. One guide says that it is closed temporarily to protect the environment (page updated April 2026), and another says that reports conflict (page reviewed 6 August 2026)."],
}

CATEGORIES = [
    {"id": "beaches", "label": "Beach", "plural": "Beaches", "color": "#f2c14e"},
    {"id": "surf", "label": "Surf or kite spot", "plural": "Surf and kite spots", "short": "Surf spot", "color": "#4fa6e0"},
    {"id": "lagoons", "label": "Lagoon, islet or reef", "plural": "Lagoons, islets and reefs", "short": "Lagoon or islet", "color": "#4fb3a6"},
    {"id": "views", "label": "Viewpoint or sight", "plural": "Viewpoints and sights", "short": "Sight", "color": "#f7efd8"},
    {"id": "towns", "label": "Town", "plural": "Towns", "color": "#e08d5a"},
    {"id": "ports", "label": "Port or airport", "plural": "Ports and airports", "short": "Port", "color": "#8ea8de"},
    {"id": "history", "label": "History", "plural": "History", "color": "#d46a6a"},
    {"id": "guide", "label": "Before you go", "plural": "Before you go", "color": "#b9a2e0"},
]
SECTIONS = [
    {"key": "about", "title": "About", "type": "text"},
    {"key": "facts", "title": "At a glance", "type": "facts"},
    {"key": "visit", "title": "Visiting", "type": "list"},
    {"key": "rules", "title": "Rules, fees and closures", "type": "list"},
    {"key": "notes", "title": "Good to know", "type": "list"},
]


def guide(slug, island, notes, centre):
    """One place for each island: the facts that are true of all of it, with the sources of those facts."""
    kept = [n for n in notes if not n["text"].startswith(("NOT VERIFIED", "PHOTOS"))]
    sources, seen = [], set()
    for n in kept:
        s = n.get("source")
        if s and s["url"] not in seen:
            seen.add(s["url"])
            sources.append(s)
    name = island.title()
    return {
        "id": f"{slug}-before-you-go", "name": f"Before you go to {name}", "local": "", "lon": centre[0], "lat": centre[1],
        "category": "guide", "rank": 0, "hook": f"Fees, weather, boats and rules that count for the whole of {name}.",
        "stat": f"{len(kept)} notes", "about": f"These notes are about the whole island, not one place. Each one comes from the sources below. Prices and rules change, so the date of each note matters.",
        "facts": [], "visit": [], "rules": [], "notes": [n["text"] for n in kept], "sources": sources, "photo": None,
    }


def main():
    out = []
    for slug, (province, frame, centre) in ISLANDS.items():
        data = json.loads((ROOT / "docs/kapuluan/islands" / f"{slug}.json").read_text())
        for it in data["items"]:
            it = dict(it)
            if it["id"] in POINTS:
                it["lon"], it["lat"], it["coordFrom"] = POINTS[it["id"]]
            for (iid, field), fn in EDIT.items():
                if iid == it["id"]:
                    it[field] = fn(it[field])
            facts = list(it["facts"])
            if it["id"] in APPROX:
                facts.append({"label": "Map position", "value": "Approximate"})
            keep = {k: it[k] for k in ("id", "name", "local", "lon", "lat", "category", "rank", "hook", "stat", "about", "visit", "rules", "sources")}
            out.append({**keep, "facts": facts, "province": province, "frame": frame, "notes": [], "photo": it.get("photo")})
        out.append({**guide(slug, slug, data["notes"], centre), "province": province, "frame": frame})
    photos = json.loads((ROOT / "tools/kapuluan/pulo-photos.json").read_text())  # add_photos.py puts them in photos.js
    for it in out:
        it.pop("photo")
        if it["id"] in photos:
            it["wiki"] = photo_key(it["id"])
    head = ("// Content of Pulo (window.TOPIC and window.TOPIC_DATA). Made by tools/kapuluan/build_pulo.py from docs/kapuluan/islands/. Do not edit.\n"
            "// Each place: id, name, local, lon, lat, category, rank, hook, stat, about, facts, visit, rules, notes, sources, province, frame (km), wiki (key of its photo in engine/data/photos.js).\n")
    topic = {"title": "Pulo", "subtitle": "a 3D map of the islands: Siargao, Boracay and Corregidor", "mode": "points",
             "itemNoun": "place", "itemNounPlural": "places", "tags": [], "categories": CATEGORIES, "sections": SECTIONS}
    (ROOT / "public/kapuluan/pulo/data").mkdir(parents=True, exist_ok=True)
    (ROOT / "public/kapuluan/pulo/data/pulo.js").write_text(
        head + "window.TOPIC = " + json.dumps(topic, indent=1) + ";\nwindow.TOPIC_DATA = " + json.dumps(out, indent=1, ensure_ascii=False) + ";\n")
    print(len(out), "places")


def photo_key(item_id):
    """The key of an item's photo in photos.js: the id, so that it cannot meet the title of a Wikipedia article."""
    return "pulo:" + item_id


if __name__ == "__main__":
    main()
