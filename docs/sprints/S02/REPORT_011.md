# Sprint 02 / Design 011 — Swedish Nordic

## Delivered
Independent original academic demo with four routed panels, 4 fictional programs, filterable index, native accordion, accessible control labels, UA/EN, two themes, sandbox message bridge, original local architectural SVG, preview and design passport. Added candidate 011 to the dynamic registry. Corrected 001 palette metadata to match its existing tokens; did not change its visual code.

## Test evidence (2026-12-29)
- Node.js syntax check of script.js: PASS.
- Six automated logic tests using Node VM with a mocked DOM: PASS (initial route, all route transitions, three filters, bilingual content and retained state, themes, message trust checks).
- Static HTML unique IDs, local resources and fragment links: PASS.
- Architectural SVG XML parsing: PASS.
- CSS stylesheet parsing: PASS.
- Computed WCAG relative-luminance contrast for 6 text/color pairs in each theme: PASS; minimum 6.10:1 light, 8.34:1 dark. Not a full accessibility audit.
- Chromium via Playwright: attempted; navigation to local HTTP blocked with ERR_BLOCKED_BY_ADMINISTRATOR. No browser execution, screenshots or responsive layout results claimed.
- Direct GitHub checkout from isolated test container unavailable (DNS resolution blocked); repository files are written via authorized GitHub connection, with blob hashes checked against tested source.
- Python catalog test suite, actual preview rendering, end-to-end iframe integration, keyboard/screen reader review and independent design acceptance remain pending.

## Reproduce
From the repo root: node tests/test_nordic.mjs ; python3 scripts/validate_catalog.py ; python3 -m unittest discover -s tests -v.
Start local HTTP server and test demo.html?id=011 in 390/768/1440 widths, both themes from the toolbar and inside the demo, navigation and filters.

Status: candidate, not yet accepted. Original illustration instead of photography; default light theme; fixed side rail on larger screens. No paid services, main edits, workflow or deployment changes. Licensing awaits owner approval.
