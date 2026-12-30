"""Rank review pairs in the generated collection. No acceptance decisions."""
import json
import re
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


def panel_signature(design):
    """Check concrete panel markup and rendered grid order rather than theme names."""
    directory = (ROOT / design["entry"]).parent
    html = (directory / "index.html").read_text(encoding="utf-8")
    css = (directory / "style.css").read_text(encoding="utf-8")
    panel = re.search(r'id="panel" class="(\w+)"', html)
    order = re.search(r'@media\(max-width:959px\)\{main\{[^}]*grid-template-areas:([^;}]+)', css)
    if not panel or not order or panel[1] != design["uniqueness"]["components"]:
        raise ValueError(f'{design["id"]} requires manual panel or layout inspection')
    return dict(signature(design), panel=panel[1], mobile=order[1])


def current_profile(design):
    """Check generated navigation against source and pool similar controls."""
    name = design["uniqueness"]["navigation"]
    script = (ROOT / design["entry"]).with_name("script.js").read_text(encoding="utf-8")
    if NAVIGATION[name] not in script:
        raise ValueError(f'{design["id"]} requires manual navigation inspection')
    groups = {
        "Tabs": "direct buttons", "Legend": "direct buttons",
        "Stepper": "two directions", "Extremes": "two directions",
        "Shuffle": "single button", "Cycle": "single button",
    }
    return dict(panel_signature(design), navigation=groups.get(name, name))


NAVIGATION = dict(line.split("|", 1) for line in
                  (ROOT / "scripts/collection/nav.txt").read_text(encoding="utf-8").splitlines())


def rank(designs, describe=signature):
    profiles = {d["id"]: describe(d) for d in designs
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
    print("Current data under the original five proxies")
    pairs = rank(data)
    print("Pairs by differing proxy count", dict(Counter(row[0] for row in pairs)))
    print("Review first (up to two differing proxies)")
    for distance, first, second, dimensions in pairs:
        if distance <= 2:
            print(first, second, ", ".join(dimensions) or "same profile")
    print("Seven proxies with historical navigation grouping")
    pairs = rank(data, panel_signature)
    print("Pairs by differing proxy count", dict(Counter(row[0] for row in pairs)))
    print("Review first (under five differing proxies)")
    for distance, first, second, dimensions in pairs:
        if distance < 5:
            print(first, second, ", ".join(dimensions) or "same profile")
    print("Seven proxies with revised navigation behavior")
    pairs = rank(data, current_profile)
    print("Pairs by differing proxy count", dict(Counter(row[0] for row in pairs)))
    for distance, first, second, dimensions in pairs:
        if distance < 5:
            print(first, second, ", ".join(dimensions) or "same profile")
    # The faint background motif may contribute little to perceived differences.
    print("Sensitivity check without the illustration")
    print("Pairs by differing proxy count",
          dict(sorted(Counter(n - ("illustration" in axes) for n, _, _, axes in pairs).items())))
