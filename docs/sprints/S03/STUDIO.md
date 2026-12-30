# S03 · Live Demo and Compare Studio

Open `demo.html?id=011&compare=001` on a static HTTP server. The selector changes the second demo and updates the URL. Both frames use only the allow-scripts sandbox flag. The toolbar controls both viewport widths. At narrow sizes the panes stack and fixed widths scroll inside the pane. The first frame retains the theme bridge. The second has its own internal controls.

Run `python tests/studio.py` from the repository root with Python Playwright and Chromium at /usr/bin/chromium. The smoke test exercises comparison and removal, 390/768/1440 shell overflow and both device presets. Independent accessibility and cross-browser review remain open. The studio and catalog share the JSON-encoded atlas-language preference (uk or en). Changing the studio language translates device controls, descriptions, comparison options, status announcements and editing controls in place. Each embedded demo keeps its own language and interaction state. License statements are shown as supplied.
Chromium smoke test passed for the 011/001 pair via the command above.

Bilingual Chromium regression passed with `python tests/studio.py`. The test confirmed language persistence from Studio to catalog and back, localized labels and editor messages, preserved comparison choice and in-demo programs panel after a language switch. The catalog requested a missing optional favicon during this run.

`python tests/studio_axe.py /tmp/atlasqa/node_modules/axe-core/axe.min.js` passed all 12 shell cases (uk/en, light/dark, 390/768/1440) with the editor open and 041 compared with 007. The shell had no detected axe violations or horizontal overflow. This scan excludes iframe content.
