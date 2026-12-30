"""Rank review pairs in the generated collection. No acceptance decisions."""
import json
from collections import Counter
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUTTONS = {"Tabs", "Index", "Legend", "Scale", "Extremes", "Alphabet"}


def signature(design):
    """Collapse presentational changes to expose related concepts."""
    traits = design["uniqueness"]
    family = traits["typography"].split()[0]
    nav = traits["navigation"]
    return {
        "layout": traits["composition"],
        "font": "serif" if family in {"Georgia", "serif"} else family,
        "navigation": "three buttons" if nav in BUTTONS else nav,
        "task": traits["interaction"],
        "illustration": traits["illustration"],
    }


def rank(designs):
    profiles = {d["id"]: signature(d) for d in designs
                if isinstance(d.get("uniqueness"), dict)
                and "illustration" in d["uniqueness"]
                and "components" in d["uniqueness"]}
    rows = []
    for (a, left), (b, right) in combinations(profiles.items(), 2):
        changed = [key for key in left if left[key] != right[key]]
        rows.append((len(changed), a, b, changed))
    return sorted(rows)


if __name__ == "__main__":
    data = json.loads((ROOT / "catalog/designs.json").read_text(encoding="utf-8"))
    pairs = rank(data)
    print("Pairs by differing proxy count", dict(Counter(row[0] for row in pairs)))
    print("Review first (up to two differing proxies)")
    for distance, first, second, dimensions in pairs:
        if distance <= 2:
            print(first, second, ", ".join(dimensions) or "same profile")
