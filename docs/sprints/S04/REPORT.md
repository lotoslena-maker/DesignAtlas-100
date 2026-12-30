# S04 · Contribution validation

Build validates every candidate against its own folder before replacing the registry. Duplicate numeric IDs, linked paths, wrong file types, mismatched category, stale metadata and unresolved acceptance evidence block validation. The negative test checks preservation of the previous registry on failure.

This validates structure. Human reviewers must inspect HTML, JS, CSS, SVG, links and provenance before serving a change. Untrusted code in a standalone document has the site's origin. Do not publish arbitrary uploads. Review records require separate identity verification.

## Local draft builder

Open contribute.html from the catalog. An unused number is suggested using arbitrary-precision integers. Enter bilingual fields, credit, rights and differences. Download metadata.json locally. Duplicate IDs including zero-padded aliases and invalid folder slugs are rejected. No submitted code is executed or uploaded.

Python Playwright regression tests/contribute.py with a local axe.min.js path passed in Chromium for 390/768/1440, Ukrainian dark and English light, duplicate ID, traversal rejection, very large ID, and literal markup in the JSON download.
