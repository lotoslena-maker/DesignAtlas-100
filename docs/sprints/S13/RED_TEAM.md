# S13 · Independent review notes

## Originality

Keep the collection in candidate status. The 97 generated demos use eleven desktop compositions and one mobile content order. They share a three-topic information architecture. Corner radius alone cannot establish distinct components. A different prefix on a three-button topic selector is weak evidence for a new navigation system.

Run `python3 scripts/review_similarity.py` from the repository root. The screen collapses six equivalent button selectors and groups serif typefaces. It checks layout, font family, navigation behavior, task and illustration. For the initial generated set, the 4,656 pair comparisons had the following distribution.

| Differing proxies | Pairs |
| --- | ---: |
| 2 | 60 |
| 3 | 766 |
| 4 | 2,237 |
| 5 | 1,593 |

Start manual review with the 60 listed pairs. For example, 004 Cadet Week and 048 Budget Lens share the Column grid, a serif family and three-button selection. A useful redesign would give 004 a day-by-day timetable with session details and 048 a linked expenditure table with an allocation chart. Evaluate each nearest neighbor against all eight quality dimensions, including mobile behavior. The screen excludes bespoke demos 001, 011 and 041. It cannot determine acceptance.

## Browser regressions

Reproduce locally with Chromium installed. Override `CHROMIUM` if the binary is outside /usr/bin/chromium.

```sh
npm install --prefix /tmp/atlasqa playwright@1.66.1 axe-core@4.14.1
NODE_PATH=/tmp/atlasqa/node_modules node tests/browser.cjs catalog 001 011 041
NODE_PATH=/tmp/atlasqa/node_modules node tests/browser.cjs
```

The second invocation reads the entire registry. The runner intercepts requests in Chromium and serves repository files from disk. It reports page errors, blocked resources, viewport overflow, interaction assertion failures and axe violations. The catalog test checks counts, search, favorites, language and theme, and scans a filtered result. The demo test samples keyboard input and scans the initial and alternate language/theme states at widths 390, 768 and 1440. The optional environment variable `SMOKE=1` skips axe.

Initial scans exposed accessible names that omitted the visible language code in 001 and 011, and a mismatched brand link in 011. The catalog used the same language button pattern. Corrected labels passed reruns with Chromium 156.0.8078.79 and axe 4.14.1. The six Nordic VM checks passed. These tests leave screen-reader behavior, full keyboard traversal, visual composition, provenance and independent acceptance open.
