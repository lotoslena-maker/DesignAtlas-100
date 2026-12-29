"""Rebuild the registry from the per-design metadata; standard library only."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]

def build(root=ROOT):
    entries = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((root / "designs").glob("*/*/metadata.json"))]
    entries.sort(key=lambda item: int(item["id"]))
    out = root / "catalog" / "designs.json"
    out.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return entries

if __name__ == "__main__":
    print(f"Catalog entries: {len(build())}")
