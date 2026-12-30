# S12 · Local style editor

Apply a heading font, root text size and optional accent override to the first design. Reset reloads the source. Export downloads the chosen settings and source in one HTML file with author and licensing metadata. No account or server writes. Editing is session-only and reloads the demo. Custom colors need a fresh contrast audit. Font scale affects rem-based sizes, and the accent applies to headings and the CSS variable --accent.

Only reviewed static demos with quoted local references to sibling CSS, JS and SVG files are supported. No CSS imports, nested assets, runtime fetches or external resources. The sandbox isolates preview code. Exported HTML runs active code outside that sandbox when opened. Inspect contributions before catalog inclusion. Check the design's license before redistribution.

Chromium smoke test passed via `python tests/studio.py` on 011 alongside 001. It checked applying Georgia, navigating the edited demo to programs, resetting, downloading HTML, then rendering the downloaded content offline with Playwright set_content and checking its typography, SVG and language switch. Direct file URL navigation was blocked by the browser environment. Other designs and browser engines need separate export verification.

## Export regression tests

- `node tests/studio_bundle.cjs` verified byte-equivalent decoded sibling references and a CSP marker for all 100 registry entries. This tests packaging without executing the exported designs.
- `python tests/studio_exports.py 041 002 001 011` passed in Chromium. Each demo opened alongside a second design, received new heading, accent and root size settings, responded to the theme bridge, downloaded as HTML and switched to English offline via Playwright set_content. The exported 041 also showed 475 loans for January. Omitting IDs tests the current registry. The browser tests require Python Playwright and /usr/bin/chromium.
- The same Chromium suite passed for 003–010, 012, 030, 040, 042, 055, 057, 070, 071, 080, 081, 090, 091 and 100. Across both runs 25 distinct downloads were exercised. The remaining 75 have packaging checks only.
- `python tests/studio_axe.py /tmp/atlasqa/node_modules/axe-core/axe.min.js` tested the Studio shell with 041 alongside 007 and the editor expanded. At 390, 768 and 1440 pixels both light and dark modes had zero axe violations and zero shell overflow. This check excludes embedded frames.

## Later full collection run

The earlier 25-design sample was expanded to all 100 downloads. The first run passed 99 with a timeout on 037. Rechecks passed for 037, 041 and the full 001–040 group after style revisions. See [combined evidence](../S13/VERIFICATION.md) and the per-ID CSV. Direct file URL execution remains unverified.
