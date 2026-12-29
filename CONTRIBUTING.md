# Contribute a design
1. Create a branch; use an unused numeric ID (3+ digits, no upper bound), select or add category/subcategory.
2. Create designs/<category>/<id>-<slug>/ with index.html, local assets, metadata.json, preview, DESIGN.md, AI_PROMPT.md, SOURCES.md, tokens.json and README.md.
3. Begin with status candidate. Use original or appropriately licensed material; disclose authorship and sources. Do not include secrets or external trackers.
4. Run python3 scripts/build_catalog.py, python3 scripts/validate_catalog.py and python3 -m unittest discover -s tests -v.
5. Test live demo on desktop/tablet/mobile, keyboard, accessibility and interactions; report evidence and request review.
6. Submit a Pull Request. Owner approves acceptance; do not merge without authorization. Public imports remain disabled until isolation and review are implemented.
