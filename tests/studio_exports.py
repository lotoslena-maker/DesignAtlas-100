"""Run from repository root. Optional numeric IDs select a subset of the registry."""
import asyncio
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sys
from threading import Thread

from playwright.async_api import async_playwright, expect


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def inspect(page, url, design):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.set_default_timeout(30000)
    partner = "001" if design == "041" else "041"
    await page.goto(f"{url}/demo.html?id={design}&compare={partner}")
    await expect(page.locator("#second")).to_contain_text(partner)
    await expect(page.frame_locator("#other").locator("h1").first).to_be_visible()
    await page.click("summary")
    await page.select_option("#font", "monospace")
    await page.select_option("#size", "110%")
    await page.check("#custom")
    await page.click("#editor .primary")
    demo = page.frame_locator("#frame")
    await expect(demo.locator("h1").first).to_have_css("color", "rgb(68, 136, 204)")
    await expect(demo.locator("html")).to_have_css("font-size", "17.6px")
    old_theme = await demo.locator("html").get_attribute("data-theme")
    await page.click("#design-theme")
    await expect(demo.locator("html")).not_to_have_attribute("data-theme", old_theme)
    async with page.expect_download() as transfer:
        await page.click("#export")
    download = await transfer.value
    assert download.suggested_filename == f"DesignAtlas-{design}.html"
    source = (await download.path()).read_text(encoding="utf-8")
    assert "Content-Security-Policy" in source
    await page.context.set_offline(True)
    await page.set_content(source)
    await expect(page.locator("h1").first).to_have_css("font-family", "monospace, sans-serif")
    await page.click("#language, #lang")
    await expect(page.locator("html")).to_have_attribute("lang", "en")
    if design == "002":
        await page.fill("#search", "1931")
        await expect(page.locator("#letters button")).to_have_count(1)
        await expect(page.locator("#subject")).to_have_text("Sea mail")
        await page.press("#back", "Enter")
        await expect(page.locator("#subject")).to_have_text("Archive note")
    elif design == "003":
        await page.fill("#reply","<em>Local</em>")
        await page.press("#send","Enter")
        await expect(page.locator("#messages li").last).to_have_text("<em>Local</em>")
    elif design == "004":
        await page.press("#event1","Enter")
        await expect(page.locator("#event2")).to_be_disabled()
    elif design == "005":
        await page.press("#next","Enter")
        await expect(page.locator("#object")).to_have_text("Brass compass")
    elif design == "006":
        await page.press("#pin-2","Enter")
        await expect(page.locator("#place")).to_have_text("Garden")
    elif design == "007":
        await page.press("#portrait-1","Enter")
        await expect(page.locator("#name")).to_have_text("Marta Lev")
    elif design == "008":
        await page.press("#add-0","Enter")
        await page.press("#add-2","Enter")
        await expect(page.locator("#minutes")).to_have_text("75")
    elif design == "009":
        await page.press("#book0","Enter")
        await expect(page.locator("#total")).to_have_text("1 / 3")
    elif design == "010":
        await page.press("#silk","Enter")
        await expect(page.locator("#caption")).to_contain_text("Silk")
    elif design == "032":
        await page.press("#tomorrow", "Enter")
        await page.press("#show-1", "Enter")
        await expect(page.locator("#show-title")).to_have_text("Field recordings")
        await page.press("#save", "Enter")
        await expect(page.locator("#bookmarks")).to_contain_text("Field recordings")
    elif design == "035":
        await page.press("#seat-1", "Enter")
        await expect(page.locator("#total")).to_have_text("1")
    elif design == "065":
        await page.press("#union", "Enter")
        await expect(page.locator("#answer")).to_have_text("{1, 2, 3, 4, 5, 6}")
    elif design == "015":
        await page.press("#choiceB", "Enter")
        await page.press("#choiceA", "Enter")
        await expect(page.locator("#scene")).to_have_text("A shared stage")
    elif design == "077":
        await page.press("#roof", "Enter")
        await page.press("#vote", "Enter")
        await expect(page.locator("#selection")).to_contain_text("A rooftop orchard")
    elif design == "081":
        await page.press("#clear", "Enter")
        await expect(page.locator("#filled")).to_have_text("0")
        await page.press("#restore", "Enter")
        await expect(page.locator("#filled")).to_have_text("40")
    elif design == "046":
        await page.press("#s3", "Enter")
        await expect(page.locator("#station")).to_have_text("Delta")
        await page.press("#flood", "Enter")
        await expect(page.locator("#flow")).to_have_text("211")
        await expect(page.locator("#depth")).to_have_text("4.6")
    elif design == "055":
        await page.select_option("#source", "mail")
        await expect(page.locator("#orders")).to_have_text("600")
        await page.press("#rate", "Home")
        await expect(page.locator("#orders")).to_have_text("0")
        await page.press("#reset", "Enter")
        await expect(page.locator("#orders")).to_have_text("600")
    elif design == "041":
        await page.locator("#metrics button").nth(1).click()
        await page.locator("#month").press("Home")
        await expect(page.locator("#total")).to_have_text("475")
        await expect(page.locator("#period")).to_have_text("Loans / January")
    elif design not in ("001", "011"):
        await expect(page.locator("#subject")).not_to_be_empty()
        await expect(page.locator("#task")).not_to_be_empty()
    assert not errors, errors


async def main(server, ids):
    expect.set_options(timeout=30000)
    limit = asyncio.Semaphore(3)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path="/usr/bin/chromium")
        async def check(design):
            async with limit:
                page = await browser.new_page(reduced_motion="reduce")
                try:
                    await inspect(page, f"http://127.0.0.1:{server.server_port}", design)
                    print("PASS", design, flush=True)
                except Exception as err:
                    print("FAIL", design, str(err)[:500], flush=True)
                    return design
                finally:
                    await page.context.close()
        failed = list(filter(None, await asyncio.gather(*(check(d) for d in ids))))
        await browser.close()
        assert not failed, failed


if __name__ == "__main__":
    registry = json.loads(Path("catalog/designs.json").read_text(encoding="utf-8"))
    selected = sys.argv[1:] or [d["id"] for d in registry]
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            asyncio.run(main(server, selected))
        finally:
            server.shutdown()
