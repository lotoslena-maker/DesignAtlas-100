import copy
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from scripts.build_catalog import build
from scripts.validate_catalog import ROOT, validate

class CatalogTest(unittest.TestCase):
    def test_current_catalog(self):
        self.assertGreaterEqual(validate(), 1)
    def test_extensible_catalog(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            shutil.copytree(ROOT / "catalog", root / "catalog")
            shutil.copytree(ROOT / "designs", root / "designs")
            cats = root / "catalog/categories.json"
            data = json.loads(cats.read_text(encoding="utf-8"))
            data.append({"id":"test-category","name":{"uk":"Тест","en":"Test"},"target":0,"children":[]})
            cats.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            old = root / "designs/military/001-ukrainian-shield"
            new = root / "designs/test-category/101-test-design"
            shutil.copytree(old,new)
            meta = json.loads((new / "metadata.json").read_text(encoding="utf-8"))
            meta.update(id="101",slug="test-design",category="test-category",subcategory="",status="candidate")
            for k in ("entry","preview","passport"):
                meta[k] = "designs/test-category/101-test-design/" + Path(meta[k]).name
            (new / "metadata.json").write_text(json.dumps(meta,ensure_ascii=False),encoding="utf-8")
            build(root)
            self.assertEqual(validate(root), validate(ROOT)+1)
    def test_duplicate_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            shutil.copytree(ROOT / "catalog", root / "catalog")
            shutil.copytree(ROOT / "designs", root / "designs")
            p=root/"catalog/designs.json"
            data=json.loads(p.read_text(encoding="utf-8"))
            data.append(copy.deepcopy(data[0]))
            p.write_text(json.dumps(data),encoding="utf-8")
            with self.assertRaises(AssertionError):
                validate(root)


    def test_invalid_contribution_leaves_registry_intact(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            shutil.copytree(ROOT / "catalog", root / "catalog")
            folder = Path("designs/military/001-ukrainian-shield")
            shutil.copytree(ROOT / folder, root / folder)
            build(root)
            registry = root / "catalog/designs.json"
            previous = registry.read_bytes()
            path = root / folder / "metadata.json"
            item = json.loads(path.read_text())
            for patch in ({"passport":"../README.md"}, {"entry":"https://example.org"},
                          {"preview":item["entry"]}, {"status":"accepted"}):
                with self.subTest(patch=patch):
                    path.write_text(json.dumps(dict(item, **patch)))
                    with self.assertRaises(AssertionError):
                        build(root)
                    self.assertEqual(previous, registry.read_bytes())
            path.write_text(json.dumps(item))
            (root / folder / "alias").symlink_to(registry)
            with self.assertRaises(AssertionError):
                build(root)

class ReviewTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        shutil.copytree(ROOT / "catalog", self.root / "catalog")
        shutil.copytree(ROOT / "designs/military", self.root / "designs/military",
                        ignore=lambda p, names: [n for n in names if Path(p).name == "military"
                                                 and not n.startswith(("001-", "011-"))])
        self.folder = self.root / "designs/military/001-ukrainian-shield"
        self.item = build(self.root)[0]

    def test_invalid_metadata(self):
        for patch in [{"description": {"uk": " ", "en": "English"}},
                      {"description": {"uk": True, "en": "English"}},
                      {"description": []}, {"features": "wrong"}, {"languages": ["uk"]},
                      {"palette": [None]}, {"subcategory": []}, {"entry": 1}, {"uniqueness": {"style": []}}]:
            with self.subTest(patch=patch), self.assertRaises(AssertionError):
                (self.folder / "metadata.json").write_text(json.dumps({**self.item, **patch}))
                build(self.root)
        for malformed in [None, {}, [42], [{"id": []}]]:
            with self.assertRaises(AssertionError):
                validate(self.root, malformed if malformed is not None else [None])

    def test_review_binding(self):
        self.item.update(status="accepted", license="Fixture license")
        (self.folder / "metadata.json").write_text(json.dumps(self.item))
        evidence = dict.fromkeys(("ownerApproval","independentReviewer","functional","keyboard","contrast",
                                  "security","provenance","responsive390","responsive768","responsive1440"), "fixture")
        evidence.update(id="001", version=self.item["version"], nearestNeighbor="011",
                        differences=dict.fromkeys(("composition","style","responsive","interaction","navigation"),"fixture"))
        review = self.folder / "review.json"
        review.write_text(json.dumps(evidence))
        self.assertEqual(len(build(self.root)), 2)
        for patch in ({"id":"011"}, {"version":"stale"}, {"nearestNeighbor":"001"}, {"nearestNeighbor":"404"},
                      {"nearestNeighbor":None}, {"differences":[]}, {"functional":" "}):
            with self.subTest(patch=patch), self.assertRaises(AssertionError):
                record = {**evidence, **patch}
                review.write_text(json.dumps({k:v for k,v in record.items() if v is not None}))
                build(self.root)


if __name__ == "__main__":
    unittest.main()
