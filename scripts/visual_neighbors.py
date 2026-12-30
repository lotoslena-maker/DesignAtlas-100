"""Optional, read-only analysis of desktop previews using Pillow."""
from itertools import combinations
from pathlib import Path
import argparse
import json
import math

from PIL import Image, ImageChops, ImageFilter, ImageStat

if __package__:
    from .validate_catalog import ROOT, validate
else:
    from validate_catalog import ROOT, validate


def unit(vector):
    norm = math.sqrt(sum(x*x for x in vector))
    if not norm:
        raise ValueError('Blank preview')
    return [x/norm for x in vector]


def fingerprint(image):
    # Ignore hue and overall theme. Compare the spatial distribution of
    # contrast with the edge of the page and the local density of detail.
    gray = image.convert('L')
    w,h = gray.size
    margin = ImageStat.Stat(gray.crop((0, 0, max(1,w//50), h))).median[0]
    silhouette = ImageChops.difference(gray, Image.new('L', gray.size, margin))
    detail = ImageChops.difference(gray, gray.filter(ImageFilter.GaussianBlur(4)))
    def tiles(layer):
        return unit(list(layer.resize((16,9),Image.Resampling.BOX).tobytes()))
    return tiles(silhouette) + tiles(detail)


def pairs(profiles):
    for a,b in combinations(sorted(profiles),2):
        similarity = sum(x*y for x,y in zip(profiles[a],profiles[b])) / 2
        yield round(similarity,6),a,b


def build(root=ROOT):
    validate(root)
    records=json.loads((root/'catalog/designs.json').read_text(encoding='utf-8'))
    profiles={}
    for d in records:
        path=root/d['preview']
        if path.suffix.lower()=='.svg':
            continue
        with Image.open(path) as image:
            if image.size==(800,450):
                profiles[d['id']]=fingerprint(image)
    neighbors={k:[] for k in profiles}
    ranked=sorted(pairs(profiles), key=lambda p:(-p[0],p[1],p[2]))
    for _,a,b in ranked:
        for first,other in ((a,b),(b,a)):
            if len(neighbors[first])<3:
                neighbors[first].append(other)
    return neighbors,ranked


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    neighbors,ranked=build()
    output=ROOT/'catalog/related.json'
    data=json.dumps(neighbors,separators=(',',':'),sort_keys=True)+'\n'
    if args.check:
        if output.read_text()!=data:
            raise SystemExit('Refresh catalog/related.json')
    else:
        output.write_text(data)
    print(len(neighbors),'previews,',len(ranked),'comparisons')
    for score,a,b in ranked[:10]:
        print(a,b,score)
