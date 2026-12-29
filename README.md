# DesignAtlas 100
Жива міжнародна бібліотека вебдизайнів: 100 — початкова ціль, не ліміт.

## Preview
```bash
python3 scripts/validate_catalog.py
python3 -m unittest discover -s tests -v
python3 -m http.server 8000
```
Open port 8000 in Codespaces (Ports → Open in Browser), then click a design's live demo. Do not expose the port publicly.

## Current branch
S00–S01 foundation + candidate 001 Ukrainian Shield. One candidate, zero accepted designs. The actual browser/a11y review is pending. No Actions or paid services configured.
## Catalog
Add a new category to catalog/categories.json, or add a design folder and metadata.json under designs/<category>/<id>-<slug>/. Run scripts/build_catalog.py, validate_catalog.py and tests. No gallery source changes needed. Review the generated registry before proposing a PR.
See PROJECT_SPEC.md, ROADMAP.md, QUALITY_STANDARD.md and CONTRIBUTING.md.
