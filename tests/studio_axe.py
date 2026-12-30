"""Run with Python Playwright, Chromium and a path to axe.min.js."""
import http.server
import sys
import threading
from playwright.sync_api import sync_playwright

with http.server.ThreadingHTTPServer(("127.0.0.1", 0), http.server.SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page(reduced_motion="reduce")
    page.goto(f"http://127.0.0.1:{server.server_port}/demo.html?id=041&compare=007")
    page.locator("#matches button").first.wait_for()
    page.click("summary")
    page.add_script_tag(path=sys.argv[1])
    for language in ["uk", "en"]:
        if language == "en":
            page.click("#studio-lang")
        assert page.locator("html").get_attribute("lang") == language
        for width in [390, 768, 1440]:
            page.set_viewport_size({"width": width, "height": 900})
            for _ in range(2):
                theme, overflow, violations = page.evaluate("""async () => [
                    document.documentElement.dataset.theme,
                    document.documentElement.scrollWidth - innerWidth,
                    (await axe.run(document, {iframes:false})).violations.map(v => [v.id, v.nodes.map(n => n.target)])
                ]""")
                print(language, width, theme, overflow, violations)
                assert not overflow and not violations
                page.click("#atlas-theme")
    browser.close()
    server.shutdown()
