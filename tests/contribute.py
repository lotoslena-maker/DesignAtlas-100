"""Local draft, accessibility and negative input checks."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(f'http://127.0.0.1:{server.server_port}/contribute.html')
    page.wait_for_selector('form button:enabled')
    page.add_script_tag(path=sys.argv[1])
    for language in ['uk','en']:
        if language=='en':
            page.click('#language')
            page.click('#atlas-theme')
        for width in [390,768,1440]:
            page.set_viewport_size(dict(width=width,height=850))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            violations=page.evaluate('async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])')
            assert not violations,violations
            print('PASS',language,width)
    for field in page.locator('input').all():
        field.fill('draft')
    page.fill('[name=id]','0001')
    page.click('form button')
    assert 'taken' in page.inner_text('output')
    page.fill('[name=id]','9999999999999999999')
    page.fill('[name=slug]','../x')
    assert not page.evaluate('document.querySelector("form").checkValidity()')
    page.fill('[name=slug]','safe-draft')
    page.fill('[name=name]','<b>demo</b>')
    with page.expect_download() as download:
        page.click('form button')
    draft=json.loads(Path(download.value.path()).read_text())
    assert draft['status']=='candidate' and draft['name']=='<b>demo</b>'
    assert draft['entry']=='designs/military/9999999999999999999-safe-draft/index.html'
    assert not errors,errors
    print('PASS draft')
    browser.close()
    server.shutdown()
