# S13 · Independent review notes

## Originality

Keep the collection in candidate status. The initial 97 generated demos used eleven desktop compositions and one mobile content order. They still share a three-topic information architecture. Corner radius alone cannot establish distinct components. A different prefix on a three-button topic selector is weak evidence for a new navigation system.

Run `python3 scripts/review_similarity.py` from the repository root. The screen collapses six equivalent button selectors and groups serif typefaces. It checks layout, font family, navigation behavior, task and illustration. For the initial generated set, the 4,656 pair comparisons had the following distribution.

| Differing proxies | Pairs |
| --- | ---: |
| 2 | 60 |
| 3 | 766 |
| 4 | 2,237 |
| 5 | 1,593 |

The first screening highlighted 60 pairs. For example, 004 Cadet Week and 048 Budget Lens share the Column grid, a serif family and three-button selection. The revised demos add a timetable to 004 and a value table to 048. Evaluate each nearest neighbor against all eight quality dimensions, including mobile behavior. The screen excludes bespoke demos 001, 011 and 041. It cannot determine acceptance.

### Revised collection, v0.2.0

The second section of the similarity report adds two criteria. It reads panel classes from the actual HTML and checks them against metadata. It parses the CSS grid order below 960 px. There are 11 panel types and 10 mobile orders. Reading order and Journal share the same mobile sequence. The CSS sequence indicates visual layout only. Keyboard and assistive technology traversal also depend on DOM order.

| Differing proxies | Pairs |
| --- | ---: |
| 3 | 2 |
| 4 | 123 |
| 5 | 1,013 |
| 6 | 2,391 |
| 7 | 1,127 |

This historical grouping flagged 006 Open Campus and 089 Harvest Feast, as well as 031 Heritage Trust and 048 Budget Lens. The latter pair shares a table, three-button navigation, serif type and the same mobile order. The seven proxies are for review triage. The quality standard requires separate assessment of the eight specified dimensions.

### Revised navigation

The last report checks each generated script against its navigation implementation in `scripts/collection/nav.txt`. Numeric entry, search, and nearest-value selection are now distinct. To avoid inflating scores, the screen still groups Tabs with Legend, Stepper with Extremes, and Shuffle with Cycle. The first two screens retain the earlier navigation grouping for comparison. All three sections run against the current registry. The historical numbers below describe earlier iterations.

| Differing proxies | Pairs |
| --- | ---: |
| 3 | 1 |
| 4 | 20 |
| 5 | 588 |
| 6 | 2,549 |
| 7 | 1,498 |

Desktop previews of 031 and 048 at this stage showed different grids, but both presented a three-row table and selected value. This led to a further round of changes.

### Final module pass at 2f38ed1

The revised 031 has record paging and navigation history. Its earlier table is gone. We found stale history links after going back in 013, 027 and 031. The patch rebuilds choices and restores focus.

For the 97 generated candidates the script found 11 layout types, four font families after grouping, 13 navigation behaviors after grouping, 18 tasks, 11 illustrations, 12 panel types and 13 distinct mobile grid orders. In the current seven-proxy screen, 520 pairs differ on five proxies, 2,479 on six and 1,657 on seven. The number of pairs below five is zero.

**Residual originality risk.** The illustrations are faint backgrounds. Omitting this one proxy leaves 432 pairs with four differences, 2,274 with five and 1,950 with six. In particular, inspect 002/032, 002/046 and 002/055. Mobile grid order alone may also overstate usability differences. Assess each design visually against its nearest neighbor, including its purpose, hierarchy, actual tasks and keyboard order. A score of five or more in this screen cannot certify the quality standard.

## Browser regressions

Reproduce locally with Chromium installed. Override `CHROMIUM` if the binary is outside /usr/bin/chromium.

```sh
npm install --prefix /tmp/atlasqa playwright@1.66.1 axe-core@4.14.1
NODE_PATH=/tmp/atlasqa/node_modules node tests/collection.cjs
NODE_PATH=/tmp/atlasqa/node_modules node tests/browser.cjs catalog 001 011 041
NODE_PATH=/tmp/atlasqa/node_modules node tests/browser.cjs
```

The generated collection check passed 291 samples (97 demos × 3 widths). It inlines local styles and scripts into network-blocked local Chromium pages, simulates navigation, language, a task and theme changes, checks positive content dimensions and initial panel overflow, and exercises search, disclosures, table rows and comparison controls where present. This fast check shares a page at each width. Use the full browser runner for normal file loading, actual key presses and axe.

The last invocation reads the entire registry. The runner intercepts requests in Chromium and serves repository files from disk. It reports page errors, blocked resources, viewport overflow, interaction assertion failures and axe violations. The catalog test checks counts, search, favorites, language and theme, and scans a filtered result. The demo test samples keyboard input and scans the initial and alternate language/theme states at widths 390, 768 and 1440. The optional environment variable `SMOKE=1` skips axe.

Initial scans exposed accessible names that omitted the visible language code in 001 and 011, and a mismatched brand link in 011. The catalog used the same language button pattern. Corrected labels passed reruns with Chromium 156.0.8078.79 and axe 4.14.1. The six Nordic VM checks passed. These tests leave screen-reader behavior, full keyboard traversal, visual composition, provenance and independent acceptance open.
