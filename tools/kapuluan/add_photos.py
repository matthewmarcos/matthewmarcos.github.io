#!/usr/bin/env python3
"""Add the photos of tools/kapuluan/pulo-photos.json to public/kapuluan/engine/data/photos.js (an entry that is there is left as it is).

    python3 tools/kapuluan/add_photos.py

pulo-photos.json: { "<item id>": { "file", "by", "license", "licenseUrl", "page", "alt" } }. `file` is the name on Wikimedia Commons.
Check the credit on the page of the file, and look at the picture: it must show that place. build_pulo.py gives each item with an entry
the photo key "pulo:<id>".
"""
import json, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
import hashlib

def thumb(file, width):
    name = file.replace(" ", "_")
    h = hashlib.md5(name.encode()).hexdigest()
    q = urllib.parse.quote(name, safe="")
    return f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{width}px-{q}"

target = ROOT / "public/kapuluan/engine/data/photos.js"
text = target.read_text()
spec = json.loads((ROOT / "tools/kapuluan/pulo-photos.json").read_text())
add = []
for item_id, p in spec.items():
    key = f"pulo:{item_id}"
    if f'"{key}"' in text:
        continue
    entry = {"file": p["file"], "by": p["by"], "license": p["license"], "licenseUrl": p.get("licenseUrl", ""), "page": p["page"],
             "small": thumb(p["file"], 330), "big": thumb(p["file"], 960), "alt": p["alt"]}
    add.append(f' {json.dumps(key)}: ' + json.dumps(entry, indent=1, ensure_ascii=False).replace("\n", "\n "))
if add:
    head, tail = text.rstrip().rsplit("\n}", 1)
    target.write_text(head + ",\n" + ",\n".join(add) + "\n}" + tail)
print(len(add), "added")
