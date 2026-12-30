"""Validate the complete collection before atomic replacement."""
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

if __package__:
    from .validate_catalog import ROOT, validate
else:
    from validate_catalog import ROOT, validate


def build(root=ROOT):
    root = root.resolve()
    entries = []
    for path in sorted((root / "designs").glob("*/*/metadata.json")):
        if path.resolve() != path:
            raise ValueError(f"Untrusted metadata path {path}")
        entries.append(json.loads(path.read_text(encoding="utf-8")))
    entries.sort(key=lambda item: int(item["id"]))
    validate(root, entries)
    out = root / "catalog/designs.json"
    with NamedTemporaryFile("w", dir=out.parent, delete=False, encoding="utf-8") as stream:
        json.dump(entries, stream, ensure_ascii=False, indent=2)
        stream.write("\n")
    temporary = Path(stream.name)
    temporary.chmod(0o644)
    temporary.replace(out)
    return entries


if __name__ == "__main__":
    print(f"Catalog entries: {len(build())}")
