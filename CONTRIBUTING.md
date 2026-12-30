# Contribute a design
1. Create a branch; use an unused numeric ID (3+ digits, no upper bound), select or add category/subcategory.
2. Create designs/<category>/<id>-<slug>/ with index.html, local assets, metadata.json, preview, DESIGN.md, AI_PROMPT.md, SOURCES.md, tokens.json and README.md.
3. Begin with status candidate. Use original or appropriately licensed material; disclose authorship and sources. Do not include secrets or external trackers.
4. Run python3 scripts/build_catalog.py, python3 scripts/validate_catalog.py and python3 -m unittest discover -s tests -v.
5. Test live demo on desktop/tablet/mobile, keyboard, accessibility and interactions; report evidence and request review.
6. Submit a Pull Request. Owner approves acceptance; do not merge without authorization. Public imports remain disabled until isolation and review are implemented.

## Review records
Inspect contributions offline before opening a demo. Serve reviewed files only. The index must be index.html and the passport DESIGN.md in the design folder. Use sibling CSS, SVG and JS files for standalone export. The registry builder validates before replacing catalog/designs.json.

Before changing status to accepted, resolve the license and supply review.json in the design directory with evidence strings for ownerApproval, independentReviewer, functional, keyboard, contrast, security, provenance, responsive390, responsive768, responsive1440. Include a differences object documenting the nearest neighbor and rationale for at least five of composition, typography, navigation, components, interaction, style, architecture, responsive. Verify all records manually. A passing validator does not authenticate approval.

Use nonblank strings for both uk and en in every category name and design description. Include a languages array with uk and en. Optional palette and features must be nonempty arrays of text when supplied. Use a JSON object for tokens. Document original differences as text in uniqueness.

Each acceptance review must include top-level id and version matching metadata exactly, plus nearestNeighbor as the exact string ID of another registered design. Keep differences as an object keyed by the review axes above. Increment the design version when revising the implementation and return it to candidate status until fresh review.

## Optional layout suggestions

After recapturing reviewed designs, run python3 scripts/visual_neighbors.py with Pillow installed. Commit catalog/related.json together with the updated screenshots. Run the command with --check to verify freshness. Compare Studio still supports manual selection for entries without an eligible desktop screenshot.
