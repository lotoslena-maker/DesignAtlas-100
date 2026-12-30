"""Check catalog structure and review evidence before serving any local demo."""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def text(value):
    return isinstance(value, str) and bool(value.strip())


def localized(value):
    return isinstance(value, dict) and all(text(value.get(key)) for key in ("uk", "en"))


def local_folder(root, entry):
    category, ident, slug = entry["category"], entry["id"], entry["slug"]
    for part in (category, ident, slug):
        require(isinstance(part, str) and re.fullmatch(r"[a-z0-9-]+", part), "Invalid path component")
    folder = root / "designs" / category / f"{ident}-{slug}"
    require(folder.resolve() == folder and folder.is_dir(), f"Unsafe design folder {folder}")
    for path in folder.rglob("*"):
        require(not path.is_symlink(), f"Symbolic link: {path}")
    for field, pattern in (("entry", r"index\.html"), ("preview", r"[\w-]+\.(svg|webp|png|jpg)"),
                           ("passport", r"DESIGN\.md")):
        value = entry[field]
        filename = Path(value).name
        require(re.fullmatch(pattern, filename) and value == (folder / filename).relative_to(root).as_posix()
                and (folder / filename).is_file(), f"Unsafe or missing {field}: {value}")
    return folder


def validate(root=ROOT, entries=None):
    root = root.resolve()
    def load(path):
        require(path.is_file(), f"Missing {path.name}")
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except ValueError as error:
            raise AssertionError(f"Invalid JSON in {path}") from error

    categories = load(root / "catalog/categories.json")
    if entries is None:
        entries = load(root / "catalog/designs.json")
    require(isinstance(categories, list), "Expected category list")
    catmap = {}
    for category in categories:
        require(isinstance(category, dict) and isinstance(category.get("children"), list), "Invalid category")
        children = category["children"]
        require(type(category.get("target")) is int and category["target"] >= 0, "Invalid target")
        for c in [category, *children]:
            require(isinstance(c, dict) and text(c.get("id")) and re.fullmatch(r"[a-z0-9-]+", c["id"])
                    and localized(c.get("name")), "Invalid category name or identifier")
        require(len({c["id"] for c in children}) == len(children), "Duplicate subcategory")
        require(category["id"] not in catmap, "Duplicate category")
        catmap[category["id"]] = category
    require(isinstance(entries, list) and all(isinstance(d, dict) and text(d.get("id")) for d in entries),
            "Expected list of design records with text IDs")
    known = {d["id"] for d in entries}
    ids, registered = set(), set()
    for d in entries:
        i = d["id"]
        require(isinstance(i, str) and re.fullmatch(r"[0-9]{3,}", i) and int(i) > 0, "Invalid ID")
        require(int(i) not in ids, "Duplicate numeric design ID")
        ids.add(int(i))
        require(text(d.get("category")) and d["category"] in catmap, "Unknown category")
        children = catmap[d["category"]]["children"]
        require(isinstance(d.get("subcategory", ""), str) and d.get("subcategory", "") in {"", *(x["id"] for x in children)}, "Unknown subcategory")
        require(d.get("status") in ("candidate", "accepted"), "Invalid status")
        for key in ("slug","name","nameUk","country","style","version","license","author","entry","preview","passport"):
            require(isinstance(d.get(key), str) and d[key].strip(), f"{i}: missing {key}")
        require(isinstance(d.get("uniqueness"), dict) and d["uniqueness"], "Missing differences")
        require(localized(d.get("description")), "Missing translation")
        for key in ("languages", "features", "palette"):
            if key != "languages" and key not in d:
                continue
            require(isinstance(d.get(key), list) and d[key] and all(map(text, d[key])), f"Invalid {key}")
        require({"uk", "en"}.issubset(d["languages"]), "Missing languages")
        require(all(text(value) or (key == "illustration" and type(value) is int)
                    for key, value in d["uniqueness"].items()), "Invalid differences")
        folder = local_folder(root, d)
        require(d == load(folder / "metadata.json"), f"Stale registry {i}")
        for name in ("DESIGN.md","AI_PROMPT.md","SOURCES.md","tokens.json","README.md"):
            require((folder / name).is_file() and (folder / name).stat().st_size, f"Missing {name}")
        require(isinstance(load(folder / "tokens.json"), dict), "Invalid design tokens")
        if d["status"] == "accepted":
            require("pending" not in d["license"].lower(), "Unresolved license")
            evidence = load(folder / "review.json")
            require(isinstance(evidence, dict) and evidence.get("id") == i
                    and evidence.get("version") == d["version"], "Review ID/version mismatch")
            neighbor = evidence.get("nearestNeighbor")
            require(text(neighbor) and neighbor in known and neighbor != i, "Invalid nearestNeighbor")
            require(isinstance(evidence.get("differences"), dict), "Missing differences")
            for key in ("ownerApproval","independentReviewer","functional","keyboard","contrast",
                        "security","provenance","responsive390","responsive768","responsive1440"):
                require(isinstance(evidence.get(key), str) and evidence[key].strip(), f"Missing evidence: {key}")
            differences = evidence["differences"]
            axes = {"composition","typography","navigation","components","interaction","style","architecture","responsive"}
            require(len({k for k,v in differences.items() if k in axes and isinstance(v,str) and v.strip()}) >= 5,
                    "Insufficient distinct dimensions")
        registered.add(folder / "metadata.json")
    require(set((root / "designs").glob("*/*/metadata.json")) == registered, "Registry must be rebuilt")
    return len(entries)


if __name__ == "__main__":
    print(f"PASS: {validate()} catalog entries")
