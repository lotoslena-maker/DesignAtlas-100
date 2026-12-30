"""DesignScout AI: local information retrieval over curator notes and the catalog."""
import argparse
from collections import Counter
from datetime import date, timedelta
import json
import math
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def vectors(documents):
    counts = [Counter(re.findall(r"[^\W_]{3,}", s.casefold())) for s in documents]
    frequency = Counter(term for words in counts for term in words)
    for words in counts:
        weights = {t: n * (1 + math.log((1 + len(counts)) / (1 + frequency[t])))
                   for t, n in words.items()}
        norm = math.hypot(*weights.values()) or 1
        yield {t: v / norm for t, v in weights.items()}


def scan(notes, end, root=ROOT):
    categories = read(root / "catalog/categories.json")
    catalog = read(root / "catalog/designs.json")
    sources = {urlsplit(s["url"]).netloc for s in read(root / "research/sources.json")}
    target = {c["id"]: c["target"] for c in categories}
    inventory = Counter(d["category"] for d in catalog)
    start = end - timedelta(days=13)
    seen = set()
    active = []
    if not isinstance(notes, list):
        raise ValueError("Expected a JSON array")
    for note in notes:
        for field in ("id", "url", "category", "observed", "pattern", "proposal"):
            if not isinstance(note, dict) or not isinstance(note.get(field), str) or not note[field].strip():
                raise ValueError("Missing or invalid " + field)
        link = urlsplit(note["url"])
        if link.scheme != "https" or link.netloc not in sources or "\\" in note["url"]:
            raise ValueError("Reference must match a research source")
        if note["category"] not in target or note["id"] in seen:
            raise ValueError("Unknown category or repeated ID")
        seen.add(note["id"])
        if start <= date.fromisoformat(note["observed"]) <= end:
            active.append(note)
    docs = [d["description"]["en"] + " " + d["description"]["uk"] + " " +
            " ".join(str(v) for v in d["uniqueness"].values()) for d in catalog]
    docs.extend(n["pattern"] + " " + n["proposal"] for n in active)
    index = list(vectors(docs))
    queue = []
    for n, vector in zip(active, index[len(catalog):]):
        if not vector:
            raise ValueError("Provide meaningful observation text")
        def similarity(row):
            return sum(weight * row.get(word, 0) for word, weight in vector.items())
        overlap, neighbor = max(((similarity(index[i]), d["id"])
                                 for i, d in enumerate(catalog)), default=(0, None))
        cat = n["category"]
        gap = max(0, target[cat] - inventory[cat])
        queue.append({**{k: n[k] for k in ("id","url","category","observed","pattern","proposal")},
                      "nearest": neighbor if overlap else None, "cosine": round(overlap, 4),
                      "inventory_gap": gap, "status": "needs-human-review"})
    queue.sort(key=lambda r: (-r["inventory_gap"], r["cosine"], r["id"]))
    return {"start": str(start), "end": str(end), "next_end": str(end + timedelta(days=14)),
            "queue": queue}


def worksheet(report):
    return {"end":report["end"],"items":{
        item["id"]:{"observation":{k:item[k] for k in ("url","category","observed","pattern","proposal")},
                    "reviewer":"","reason":"","action":"hold"}
        for item in report["queue"]}}


def review(report, decisions):
    rows = {row["id"]: row for row in report["queue"]}
    if not isinstance(decisions, dict) or decisions.get("end") != report["end"]:
        raise ValueError("Review period mismatch")
    verdicts = decisions.get("items")
    if not isinstance(verdicts, dict) or verdicts.keys() != rows.keys():
        raise ValueError("Review every item exactly once")
    observed = worksheet(report)["items"]
    briefs = []
    for key, row in rows.items():
        decision = verdicts[key]
        if not isinstance(decision, dict) or decision.get("action") not in ("prototype", "hold", "reject"):
            raise ValueError("Invalid review action")
        if decision.get("observation") != observed[key]["observation"]:
            raise ValueError("Review does not match observation")
        for field in ("reviewer", "reason"):
            if not isinstance(decision.get(field), str) or not decision[field].strip():
                raise ValueError("Missing " + field)
        if decision["action"] == "prototype":
            briefs.append({**row, "status": "prototype-only", "reviewer": decision["reviewer"],
                           "reason": decision["reason"]})
    return {"end": report["end"], "briefs": briefs}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("notes", type=Path, nargs="?")
    parser.add_argument("--observe", choices=("nasa", "govuk"), nargs="+",
                        help="Fetch public homepage structure into a notes array")
    parser.add_argument("--end", type=date.fromisoformat, default=date.today())
    parser.add_argument("--decisions", type=Path)
    parser.add_argument("--worksheet", action="store_true", help="Create a blank review worksheet")
    args = parser.parse_args()
    if args.worksheet and (args.observe or args.decisions):
        parser.error("Generate the worksheet separately from collection and review")
    try:
        if args.observe:
            if args.notes or args.decisions:
                parser.error("Observe separately from review")
            from scout_public import collect
            notes = collect(args.observe, read(ROOT / "research/sources.json"))
            print(json.dumps(notes, indent=2))
            raise SystemExit(0 if len(notes) == len(set(args.observe)) else 1)
        if not args.notes:
            parser.error("Supply notes or --observe")
        result = scan(read(args.notes), args.end)
        if args.worksheet:
            result = worksheet(result)
        if args.decisions:
            result = review(result, read(args.decisions))
        print(json.dumps(result, indent=2, ensure_ascii=False))
    except (ValueError, OSError) as error:
        parser.error(str(error))
