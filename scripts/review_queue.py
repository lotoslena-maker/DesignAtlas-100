"""Build a review worksheet from the catalog. Never assigns acceptance."""
import json
from collections import defaultdict
from itertools import combinations

if __package__:
    from .review_similarity import ROOT, current_profile
else:
    from review_similarity import ROOT, current_profile

AXES = ('composition','typography','navigation','components','interaction','style','architecture','responsive')
WEIGHTS = dict(originality=25, composition=15, typography=10, ux=15, interaction=10,
               responsive=10, accessibility=10, code=5)


def queue(designs, visual=None):
    candidates = [d for d in designs if d["status"] == "candidate"]
    # Only generated modules share the annotation vocabulary.
    profiles = {d["id"]: current_profile(d) for d in designs
                if "illustration" in d["uniqueness"] and "components" in d["uniqueness"]}
    by_id = {d["id"]: d for d in designs}
    nearby = defaultdict(list)
    for a,b in combinations(profiles,2):
        differences = sum(profiles[a][axis] != profiles[b][axis]
                          for axis in profiles[a] if axis != "illustration")
        nearby[a].append((differences,b))
        nearby[b].append((differences,a))
    for d in candidates:
        key = d['id']
        neighbors = sorted(nearby[key])
        if neighbors:
            distance = neighbors[0][0]
            ids = [j for n,j in neighbors if n==distance]
        else:
            distance = None
            ids = [j for j,other in by_id.items() if j!=key and other['category']==d['category']]
        suggested = (visual or {}).get(key, [])
        preview_links = [f'demo.html?id={key}&compare={j}' for j in suggested
                         if j in by_id and j != key]
        yield dict(visual_compare=preview_links, id=key, name=d['name'], version=d['version'], min_proxy_distance=distance,
                   passport=d['passport'], compare=[f'demo.html?id={key}&compare={j}' for j in ids])


def template(row):
    return dict(id=row['id'],version=row['version'],nearestNeighbor='', independentReviewer='',
                differences=dict.fromkeys(AXES,''), scores=dict.fromkeys(WEIGHTS,None),
                functional='',keyboard='',contrast='',security='',provenance='',
                responsive390='',responsive768='',responsive1440='',ownerApproval='')


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--draft',help='Return an empty review record for this candidate')
    args = parser.parse_args()
    designs = json.loads((ROOT/'catalog/designs.json').read_text(encoding='utf8'))
    index = ROOT/'catalog/related.json'
    visual = json.loads(index.read_text(encoding='utf8')) if index.is_file() else {}
    items = list(queue(designs, visual))
    if args.draft:
        entry = next((row for row in items if row['id']==args.draft),None)
        if not entry:
            parser.error('Unknown candidate')
        report = template(entry)
    else:
        report = dict(proposed_weights=WEIGHTS, review=items)
    print(json.dumps(report, ensure_ascii=False, indent=2))
