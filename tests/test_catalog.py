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

if __name__ == "__main__":
    unittest.main()
