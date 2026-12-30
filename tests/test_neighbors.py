import json
import unittest
from pathlib import Path

try:
    from PIL import Image, ImageOps
    from scripts.visual_neighbors import fingerprint, pairs
except ModuleNotFoundError as e:
    if e.name != 'PIL':
        raise
    Image = None

ROOT = Path(__file__).resolve().parents[1]


class NeighborsTest(unittest.TestCase):
    def test_registered_ids(self):
        ids = {d['id'] for d in json.loads((ROOT/'catalog/designs.json').read_text())}
        neighbors = json.loads((ROOT/'catalog/related.json').read_text())
        self.assertTrue(neighbors)
        for key, group in neighbors.items():
            self.assertIn(key, ids)
            self.assertLessEqual(len(group), 3)
            self.assertEqual(len(set(group)),len(group))
            self.assertTrue(set(group) <= ids - {key})

    @unittest.skipUnless(Image, 'Optional analysis requires Pillow')
    def test_inversion_preserves_layout(self):
        first = Image.new('L',(320,180),255)
        first.paste(0,(20,20,120,130))
        profiles = {'a':fingerprint(first),'b':fingerprint(ImageOps.invert(first)),
                    'c':fingerprint(ImageOps.mirror(first))}
        scores = {(a,b):score for score,a,b in pairs(profiles)}
        self.assertEqual(len(scores),3)
        self.assertEqual(scores['a','b'],1.0)
        self.assertLess(scores['a','c'],0.5)
