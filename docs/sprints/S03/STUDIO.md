# S03 · Live Demo and Compare Studio

Open `demo.html?id=011&compare=001` on a static HTTP server. The selector changes the second demo and updates the URL. Both frames use only the allow-scripts sandbox flag. The toolbar controls both viewport widths. At narrow sizes the panes stack and fixed widths scroll inside the pane. The first frame retains the theme bridge. The second has its own internal controls.

Run `python tests/studio.py` from the repository root with Python Playwright and Chromium at /usr/bin/chromium. The smoke test exercises comparison and removal, 390/768/1440 shell overflow and both device presets. Independent accessibility and cross-browser review remain open. The studio and catalog share the JSON-encoded atlas-language preference (uk or en). Changing the studio language translates device controls, descriptions, comparison options, status announcements and editing controls in place. Each embedded demo keeps its own language and interaction state. License statements are shown as supplied.
Chromium smoke test passed for the 011/001 pair via the command above.

Bilingual Chromium regression passed with `python tests/studio.py`. The test confirmed language persistence from Studio to catalog and back, localized labels and editor messages, preserved comparison choice and in-demo programs panel after a language switch. The catalog requested a missing optional favicon during this run.

`python tests/studio_axe.py /tmp/atlasqa/node_modules/axe-core/axe.min.js` passed all 12 shell cases (uk/en, light/dark, 390/768/1440) with the editor open and 041 compared with 007. The shell had no detected axe violations or horizontal overflow. This scan excludes iframe content.

## Similar desktop layouts

Run `python3 scripts/visual_neighbors.py` after refreshing previews. This optional maintenance command uses Pillow. Only validated 800 × 450 raster previews participate. For each image it compares two 16 × 9 grids derived from luminance, measuring spatial contrast against the left margin and the density of fine detail. Both vectors are normalized to reduce palette effects. Their average cosine similarity selects up to three neighbors. `--check` verifies that the committed suggestions match the available images.

The static Studio loads catalog/related.json opportunistically. Selecting a suggestion updates the comparison pane and URL. Selecting it again clears the second pane. Unknown and self IDs are discarded. A missing index leaves manual selection available.

These suggestions represent only the initial desktop view. They can miss interactions, reading order, distinctions below the fold and alternate languages. Similarity does not grant or preclude acceptance. The first 4,950 comparisons highlighted 013/035 and 054/065 and motivated rewriting 035 and 065 as independent applications.
