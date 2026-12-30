// npm install --prefix /tmp/atlasqa playwright@1.66.1 axe-core@4.14.1
// NODE_PATH=/tmp/atlasqa/node_modules node tests/browser.cjs [001 011 ...]
const { chromium } = require('playwright');
const smoke = process.env.SMOKE === '1';
const axe = smoke ? null : require('axe-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = fs.realpathSync(path.join(__dirname, '..'));
const catalog = require('../catalog/designs.json');
const origin = 'http://127.0.0.1';
const ids = process.argv.slice(2);
const targets = [{id: 'catalog', entry: 'index.html'}, ...catalog];
for (const id of ids) assert(targets.some(d => d.id === id), 'Unknown design ' + id);

async function inspectWidths(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const errors = [];
  if (!smoke) await page.addInitScript({path: require.resolve('axe-core/axe.min.js')});
  let id;
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    try {
      assert.equal(url.origin, origin);
      const file = fs.realpathSync(path.join(root, decodeURIComponent(url.pathname)));
      assert(file.startsWith(root + '/designs/') || (id === 'catalog' && ['index.html','assets/', 'catalog/'].some(prefix => file.startsWith(root + '/' + prefix))));
      return await route.fulfill({path: file});
    } catch {
      errors.push('Blocked or missing resource ' + url.href);
      await route.abort();
    }
  });
  async function audit(label) {
    if (smoke) {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow) errors.push([label, {overflow}]);
      return;
    }
    const result = await page.evaluate(async () => {
      const overflow = document.documentElement.scrollWidth - innerWidth;
      const { violations } = await axe.run(document, {resultTypes: ['violations']});
      return {overflow, violations: violations.map(v => [v.id, v.nodes.map(n => n.target.join(' '))])};
    });
    if (result.overflow || result.violations.length) errors.push([label, result]);
  }
  for (const target of targets) {
    id = target.id;
    if (ids.length && !ids.includes(id)) continue;
    errors.length = 0;
    try {
      const entry = target.entry;
      await page.goto(origin + '/' + entry);
      await page.keyboard.press('Tab');
      assert(await page.evaluate(() => document.activeElement !== document.body), 'Tab focus');
      if (id === 'catalog') {
        await page.waitForSelector('.design');
        assert.equal(await page.locator('.design').count(), catalog.length);
        assert.equal(Number(await page.textContent('#accepted')), catalog.filter(d => d.status === 'accepted').length);
        await page.fill('#query', 'Ukrainian Shield');
        assert.equal(await page.locator('.design').count(), 1);
      }
      await audit('initial');
      const key = selector => page.locator(selector).first().press('Enter');
      if (id === 'catalog') {
        await key('.favorite');
        await page.fill('#query', '');
        await page.check('#favorites');
        assert.equal(await page.locator('.design').count(), 1);
        await key('#language');
        await key('#atlas-theme');
        assert.equal(await page.getAttribute('html', 'lang'), 'en');
        await audit('English, light');
        await key('.favorite');
        assert.equal(await page.locator('.design').count(), 0);
      }
      if (id === '001') {
        if (width <= 860) {
          await key('#menu-toggle');
          assert(await page.isVisible('#site-nav'));
          await audit('menu');
          await page.keyboard.press('Escape');
          assert(await page.isVisible('#menu-toggle:focus'));
          assert(!await page.isVisible('#site-nav'));
        }
        await key('[data-program=labs]');
        assert.equal(await page.textContent('#program-title'), 'Цифрові лабораторії');
        await key('#lang');
        assert.equal(await page.textContent('#program-title'), 'Digital laboratories');
      }
      if (id === '011') {
        for (const route of ['campus', 'about', 'programs']) {
          await key('[data-route=' + route + ']');
          await page.waitForSelector('#' + route + ' h1:focus');
          await audit(route);
        }
        await key('[data-filter=course]');
        assert.equal(await page.locator('details').count(), 2);
        await key('summary');
        await key('#language');
        assert.equal(await page.locator('details[open]').count(), 1);
        assert.equal(await page.textContent('#count'), 'Programs: 2');
      }
      if (id === '041') {
        assert.match(await page.textContent('#delta'), /проти серпня$/);
        await key('#metrics button:last-child');
        await page.press('#month','Home');
        assert.equal(await page.textContent('#total'), '87');
        await page.press('#month','End');
        assert.equal(await page.textContent('#total'), '39');
        await key('summary');
        assert.equal(await page.locator('tbody tr:visible').count(), 12);
        await key('#language');
      }
      if (id === '002') {
        await page.fill('#search','unknown');
        assert(!await page.isVisible('#page'));
        await page.fill('#search','1931');
        await key('#zoom');
        await key('#language');
        assert.equal(await page.textContent('#subject'),'Sea mail');
        await key('#back');
        assert.equal(await page.textContent('#subject'),'Archive note');
        assert(await page.isVisible('.paper.large'));
      }
      if (id === '032') {
        await key('#tomorrow');
        await key('#show-1');
        await key('#language');
        assert.equal(await page.textContent('#show-title'),'Field recordings');
        assert.equal(await page.textContent('#slot'),'12:30 – 13:15');
        await key('#save');
        assert.equal(await page.getAttribute('#save','aria-pressed'),'true');
      }
      if (id === '035') {
        await key('#seat-1');
        await key('#language');
        assert.equal(await page.textContent('#total'),'1');
        await key('#seat-1');
        assert.equal(await page.textContent('#total'),'0');
      }
      if (id === '065') {
        await key('#union');
        await key('#language');
        assert.equal(await page.textContent('#answer'),'{1, 2, 3, 4, 5, 6}');
        await key('#intersection');
        assert.equal(await page.textContent('#answer'),'{3, 5}');
      }
      if (id === '015') {
        await key('#choiceA');
        await key('#choiceB');
        await key('#language');
        assert.equal(await page.textContent('#scene'),'A quieter square');
        await key('#restart');
        assert.equal(await page.textContent('#chapter'),'1 / 3');
      }
      if (id === '077') {
        await key('#roof');
        await key('#more');
        await key('#vote');
        await key('#language');
        assert(await page.isVisible('#question'));
        assert.match(await page.textContent('#selection'),/A rooftop orchard/);
        await key('#night');
        await key('#vote');
        assert.match(await page.textContent('#selection'),/The last tram/);
        await key('#vote');
        assert.equal(await page.textContent('#selection'),'No vote yet');
      }
      if (id === '081') {
        await key('#clear');
        assert.equal(await page.textContent('#filled'),'0');
        await page.press('#cell-0','ArrowRight');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Space');
        assert.equal(await page.textContent('#filled'),'2');
        await key('#language');
        await key('#restore');
        assert.equal(await page.textContent('#filled'),'40');
      }
      if (id === '003') {
        await key('#thread2');
        await page.fill('#reply','<b>Forum</b>');
        await key('#send');
        await key('#thread1');
        await key('#thread2');
        await key('#language');
        assert.match(await page.locator('#messages li').last().innerText(),/<b>Forum<\/b>/);
        assert.equal(await page.locator('#messages li').last().locator('b').count(),0);
      }
      if (id === '004') {
        await key('#event1');
        assert(await page.isDisabled('#event2'));
        await key('#event3');
        await key('#language');
        assert.equal(await page.textContent('#count'),'2 / 5');
        await key('#clear');
        assert.equal(await page.textContent('#count'),'0 / 5');
      }
      if (id === '005') {
        await key('#next');
        await key('#language');
        assert.equal(await page.textContent('#object'),'Brass compass');
        await key('#previous');
        assert.equal(await page.textContent('#object'),'Harbour schooner');
        await key('#details summary');
        assert(await page.isVisible('#details[open]'));
      }
      if (id === '006') {
        await key('#language');
        await key('#pin-2');
        assert.equal(await page.textContent('#place'),'Garden');
        await key('#next');
        assert.equal(await page.textContent('#place'),'Library');
      }
      if (id === '007') {
        await key('#language');
        await key('#portrait-1');
        assert.equal(await page.textContent('#name'),'Marta Lev');
        await key('#letter');
        assert(await page.isVisible('#quote'));
      }
      if (id === '008') {
        await key('#language');
        await key('#add-0');
        await key('#add-2');
        assert.equal(await page.textContent('#minutes'),'75');
        await key('#reset');
        assert.equal(await page.textContent('#minutes'),'0');
      }
      if (id === '009') {
        await key('#book0');
        await key('#book2');
        await key('#book3');
        await key('#language');
        assert(await page.isDisabled('#book4'));
        await page.selectOption('#genre','1');
        await key('#drop0');
        assert.equal(await page.textContent('#total'),'2 / 3');
        assert(await page.isEnabled('#book4'));
      }
      if (id === '010') {
        await key('#silk');
        await page.selectOption('#detail','cuff');
        await key('#language');
        assert.match(await page.textContent('#caption'),/Silk/);
        assert.equal(await page.getAttribute('#coat','viewBox'),'0 302 96 106');
      }
      if (id === '046') {
        await key('#s3');
        await key('#language');
        assert.equal(await page.textContent('#station'),'Delta');
        assert.equal(await page.textContent('#depth'),'4.1');
        await key('#flood');
        assert.equal(await page.textContent('#depth'),'4.6');
      }
      if (id === '055') {
        assert.equal(await page.textContent('#orders'),'1320');
        await page.selectOption('#source','mail');
        await page.press('#rate','Home');
        await key('#language');
        assert.equal(await page.textContent('#orders'),'0');
        await key('#reset');
        assert.equal(await page.textContent('#orders'),'600');
      }
      if (target.uniqueness?.illustration !== undefined) {
        const subject = await page.textContent('#subject');
        if (await page.isVisible('select#selector')) await page.selectOption('#selector', {index:1});
        else if (await page.isVisible('input#selector')) await page.press('#selector', 'End');
        else await key('#nav button:not([aria-pressed=true])');
        assert.notEqual(await page.textContent('#subject'), subject, 'Navigation failed');
        await key('#language');
        const result = await page.textContent('#result');
        if (await page.isVisible('#task summary')) {
          await key('#task summary');
          assert(await page.isVisible('#task details[open]'));
        } else {
          const input = page.locator('#task input');
          const type = await input.count() ? await input.evaluate(el => el.type) : null;
          if (type === 'checkbox') await input.press('Space');
          else if (type === 'number') await input.fill('100');
          else if (type === 'range') await input.press('End');
          else {
            if (type === 'text') await input.fill('<b>note</b>');
            await key('#task button');
            if (type === 'text') assert.equal(await page.locator('#result b').count(), 0);
          }
          assert.notEqual(await page.textContent('#result'), result, 'Task failed');
        }
      }
      if (id !== 'catalog') {
        assert.equal(await page.getAttribute('html','lang'), 'en');
        const previous = await page.getAttribute('html','data-theme');
        await key('#theme');
        assert.notEqual(await page.getAttribute('html','data-theme'), previous);
        await audit('English, opposite theme');
      }
    } catch (err) {
      errors.push(err.message);
    }
    if (errors.length) {
      process.exitCode = 1;
      console.error(id, width, JSON.stringify(errors));
    } else console.log('PASS', id, width);
  }
  await page.close();
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    console.log('Chromium', browser.version(), 'axe', axe?.version ?? 'SKIPPED');
    await Promise.all([390, 768, 1440].map(width => inspectWidths(browser, width)));
  } finally {
    await browser.close();
  }
})();
