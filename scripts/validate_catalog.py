"""Check catalog structure and review evidence before serving any local demo."""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        raise AssertionError(message)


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
        return json.loads(path.read_text(encoding="utf-8"))

    categories = load(root / "catalog/categories.json")
    if entries is None:
        entries = load(root / "catalog/designs.json")
    catmap = {c["id"]: c for c in categories}
    require(len(catmap) == len(categories), "Duplicate category")
    for category in categories:
        children = category["children"]
        require(len({c["id"] for c in children}) == len(children), "Duplicate subcategory")
        require(type(category["target"]) is int and category["target"] >= 0, "Invalid target")
        for c in [category, *children]:
            require(re.fullmatch(r"[a-z0-9-]+", c["id"]) and all(c["name"].get(l) for l in ("uk","en")),
                    "Invalid category name or identifier")
    ids, registered = set(), set()
    for d in entries:
        i = d["id"]
        require(isinstance(i, str) and re.fullmatch(r"[0-9]{3,}", i) and int(i) > 0, "Invalid ID")
        require(int(i) not in ids, "Duplicate numeric design ID")
        ids.add(int(i))
        require(d["category"] in catmap, "Unknown category")
        children = catmap[d["category"]]["children"]
        require(not d.get("subcategory") or d["subcategory"] in {x["id"] for x in children}, "Unknown subcategory")
        require(d["status"] in ("candidate", "accepted"), "Invalid status")
        for key in ("slug","name","nameUk","country","style","version","license","author"):
            require(isinstance(d.get(key), str) and d[key].strip(), f"{i}: missing {key}")
        require(isinstance(d.get("uniqueness"), dict) and d["uniqueness"], "Missing differences")
        require(all(d["description"].get(l) for l in ("uk","en")), "Missing translation")
        folder = local_folder(root, d)
        require(d == load(folder / "metadata.json"), f"Stale registry {i}")
        for name in ("DESIGN.md","AI_PROMPT.md","SOURCES.md","tokens.json","README.md"):
            require((folder / name).is_file() and (folder / name).stat().st_size, f"Missing {name}")
        load(folder / "tokens.json")
        if d["status"] == "accepted":
            require("pending" not in d["license"].lower(), "Unresolved license")
            evidence = load(folder / "review.json")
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
