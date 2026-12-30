"""Run with Python Playwright and system Chromium from the repository root."""
import http.server
import threading
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

with http.server.ThreadingHTTPServer(("127.0.0.1", 0), http.server.SimpleHTTPRequestHandler) as server, sync_playwright() as pw, TemporaryDirectory() as tmp:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page()
    page.set_default_timeout(30000)
    expect.set_options(timeout=30000)
    page.on("console",lambda msg:print(msg.text[:200]))
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    url = f"http://127.0.0.1:{server.server_port}/demo.html"
    page.goto(url + "?id=011&compare=001")
    expect(page.locator("#second")).to_contain_text("001")
    page.click("#studio-lang")
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page.locator("#design-title")).to_contain_text("Swedish Nordic")
    expect(page.locator("#second")).to_contain_text("Ukrainian Shield")
    expect(page.locator("#design-theme")).to_contain_text("design theme")
    expect(page.locator("#export")).to_have_text("Download HTML")
    expect(page.locator("#compare")).to_have_value("001")
    page.goto(url.replace("demo.html", "index.html"))
    expect(page.locator("html")).to_have_attribute("lang", "en")
    page.click("#language")
    page.goto(url + "?id=011&compare=001")
    expect(page.locator("html")).to_have_attribute("lang", "uk")
    expect(page.locator("#export")).to_have_text("Завантажити HTML")
    expect(page.locator("#compare")).to_have_value("001")
    for width in [390, 768, 1440]:
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for mode, size in [("mobile",390), ("tablet",768)]:
        page.click(f'button[data-device="{mode}"]')
        for pane in ["#frame", "#other"]:
            expect(page.locator(pane)).to_have_css("width", f"{size}px")
    page.click("button[data-device=desktop]")
    page.select_option("#compare", "")
    expect(page.locator("#second-stage")).to_be_hidden()
    choice = page.locator("#matches button").first
    expect(choice).to_be_visible()
    assert page.locator("#matches button").count() == 3
    choice.click()
    neighbor = page.locator("#compare").input_value()
    assert neighbor and neighbor != "011"
    assert "compare="+neighbor in page.url
    expect(choice).to_have_attribute("aria-pressed","true")
    expect(page.locator("#second")).to_contain_text(neighbor)
    page.click("#studio-lang")
    expect(choice).to_have_attribute("aria-pressed","true")
    page.click("#studio-lang")
    choice.click()
    expect(page.locator("#second-stage")).to_be_hidden()
    page.click("summary")
    page.select_option("#font", "Georgia")
    page.click("#editor .primary")
    demo = page.frame_locator("#frame")
    expect(demo.locator("h1").first).to_have_css("font-family", "Georgia, sans-serif")
    demo.locator('nav [href="#programs"]').click()
    expect(demo.locator("#programs")).to_be_visible()
    page.click("#studio-lang")
    expect(page.locator("#result")).to_have_text("Changes applied.")
    expect(demo.locator("#programs")).to_be_visible()
    expect(page.locator("#font")).to_have_value("Georgia")
    with page.expect_download() as download:
        page.click("#export")
    path = Path(tmp) / "demo.html"
    download.value.save_as(path)
    page.click("button[type=reset]")
    expect(demo.locator("h1").first).not_to_have_css("font-family", "Georgia, sans-serif")
    page.context.set_offline(True)
    page.set_content(path.read_text(encoding="utf-8"))
    expect(page.locator("h1").first).to_have_css("font-family", "Georgia, sans-serif")
    assert page.locator("img").first.evaluate("img=>img.naturalWidth>0")
    page.click("#language")
    expect(page.locator("html")).to_have_attribute("lang","en")
    page.context.set_offline(False)
    page.route("**/catalog/related.json",lambda route: route.fulfill(status=200,body="{}"))
    page.goto(url+"?id=002")
    expect(page.locator("#related")).to_be_hidden()
    page.select_option("#compare","032")
    expect(page.locator("#second")).to_contain_text("032")
    assert not errors, errors
    browser.close()
    server.shutdown()
    print("Studio smoke test passed")
