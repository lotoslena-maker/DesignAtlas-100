"""Validate registry, category links, file paths and required metadata (no dependencies)."""
from pathlib import Path
import json
import re
ROOT = Path(__file__).resolve().parents[1]

def validate(root=ROOT):
    cats = json.loads((root / "catalog/categories.json").read_text(encoding="utf-8"))
    entries = json.loads((root / "catalog/designs.json").read_text(encoding="utf-8"))
    catmap = {c["id"]: c for c in cats}
    assert len(catmap) == len(cats), "Duplicate category ID"
    for c in cats:
        assert re.fullmatch(r"[a-z0-9-]+", c["id"])
        assert c["target"] >= 0 and all(c["name"].get(l) for l in ("uk", "en"))
        subids = [x["id"] for x in c["children"]]
        assert len(subids) == len(set(subids)), "Duplicate subcategory ID"
    ids = set()
    registered = set()
    for d in entries:
        i = d["id"]
        assert isinstance(i, str) and re.fullmatch(r"[0-9]{3,}", i) and int(i) > 0
        assert int(i) not in ids, "Duplicate numeric design ID"
        ids.add(int(i))
        assert d["category"] in catmap
        assert not d.get("subcategory") or d["subcategory"] in {x["id"] for x in catmap[d["category"]]["children"]}
        assert d["status"] in ("candidate", "accepted")
        assert all(d.get(k) for k in ("slug","name","nameUk","country","style","version","license","uniqueness"))
        assert all(d["description"].get(l) for l in ("uk","en"))
        for key in ("entry","preview","passport"):
            p = (root / d[key]).resolve()
            assert p.is_relative_to(root / "designs") and p.is_file(), f"Missing or unsafe path: {d[key]}"
        folder = (root / d["entry"]).parent
        assert folder.parent.name == d["category"] and folder.name == i + "-" + d["slug"]
        assert (folder / "metadata.json").is_file()
        assert d == json.loads((folder / "metadata.json").read_text(encoding="utf-8")), f"Stale registry {i}"
        for name in ("DESIGN.md","AI_PROMPT.md","SOURCES.md","tokens.json","README.md"):
            assert (folder / name).is_file(), f"Missing {name}"
        registered.add((folder / "metadata.json").resolve())
    found = {p.resolve() for p in (root / "designs").glob("*/*/metadata.json")}
    assert found == registered, "Registry must be rebuilt"
    return len(entries)

if __name__ == "__main__":
    print(f"PASS: {validate()} catalog entries")
