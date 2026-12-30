// After code review only. Capture the initial desktop state with no remote network.
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = fs.realpathSync(path.join(__dirname,'..'));
const registry = require('../catalog/designs.json');
const ids = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:0.625,
      reducedMotion:'reduce',serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if(url.origin !== 'http://127.0.0.1' || !/^\/designs\/[a-z0-9-]+\/[a-z0-9-]+\/[\w-]+\.(css|html|js|svg)$/.test(url.pathname))
        return route.abort();
      const file = path.join(root,url.pathname);
      if(fs.realpathSync(file)!==file) return route.abort();
      await route.fulfill({path:file});
    });
    for(const d of registry){
      if(ids.length && !ids.includes(d.id))continue;
      await page.goto('http://127.0.0.1/'+d.entry);
      await page.waitForSelector('h1:visible');
      if(errors.length) throw new Error(errors.join(', '));
      await page.screenshot({path:path.join(root,path.dirname(d.entry),'screen.png'),animations:'disabled'});
      console.log(d.id);
    }
  } finally {await browser.close()}
})();
