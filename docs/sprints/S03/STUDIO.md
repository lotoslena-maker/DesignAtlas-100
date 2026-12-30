# S03 · Live Demo and Compare Studio

Open `demo.html?id=011&compare=001` on a static HTTP server. The selector changes the second demo and updates the URL. Both frames use only the allow-scripts sandbox flag. The toolbar controls both viewport widths. At narrow sizes the panes stack and fixed widths scroll inside the pane. The first frame retains the theme bridge. The second has its own internal controls.

Run `python tests/studio.py` from the repository root with Python Playwright and Chromium at /usr/bin/chromium. The smoke test exercises comparison and removal, 390/768/1440 shell overflow and both device presets. Independent accessibility and cross-browser review remain open. The studio interface is Ukrainian.
Chromium smoke test passed for the 011/001 pair via the command above.
