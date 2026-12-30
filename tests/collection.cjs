// Local generated collection only. For keyboard and axe coverage use browser.cjs.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const profiles = require('../catalog/designs.json').filter(d => d.uniqueness.illustration !== undefined);
const widths = [390, 768, 1440];

// This code runs only in a local, network-blocked Chromium context.
function exercise() {
  const get = id => document.getElementById(id);
  const require = (condition, label) => { if (!condition) throw Error(label); };
  const checkLayout = () => {
    require(document.documentElement.scrollWidth <= innerWidth, 'viewport overflow');
    for (const id of ['#title','#art svg','#subject','#task','#panel']) {
      const rect = document.querySelector(id).getBoundingClientRect();
      require(rect.width > 0 && rect.height > 0, id + ' empty');
    }
  };
  try {
    checkLayout();
    const panel = get('panel');
    require(panel.childElementCount > 0, 'missing panel');
    require(panel.scrollWidth <= panel.clientWidth + 1, 'clipped panel');
    if (panel.className === 'Leaderboard') require(panel.querySelectorAll('tr').length === 4, 'table');
    if (panel.className === 'Folds') {
      panel.querySelector('details:not([open]) summary').click();
      require(panel.querySelectorAll('details[open]').length === 2, 'disclosure');
    }
    if (panel.className === 'Search') {
      const search = panel.querySelector('input');
      search.value = 'unmatched-zz';
      search.dispatchEvent(new Event('input'));
      require(!panel.querySelector('button'), 'search');
    }
    if (panel.className === 'Compare') {
      const select = panel.querySelector('select');
      const first = panel.querySelector('strong').textContent;
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
      require(panel.querySelector('strong').textContent !== first, 'compare');
    }
    if (panel.className === 'Collection') {
      const record = panel.querySelector('strong').textContent;
      panel.querySelector('button').click();
      require(panel.querySelector('strong').textContent !== record, 'record paging');
    }
    const subject = get('subject').textContent;
    const selector = get('selector');
    if (selector) {
      selector.value = '1';
      selector.dispatchEvent(new Event(selector.tagName === 'SELECT' ? 'change' : 'input'));
    } else {
      get('nav').querySelector('button:not([aria-pressed=true])').click();
    }
    require(subject !== get('subject').textContent, 'navigation');
    const back = get('nav').querySelector(':scope > div + button');
    if (back) {
      const visited = get('subject').textContent;
      back.click();
      require(back.disabled && get('subject').textContent === subject, 'navigation history');
      const first = get('nav').querySelector('div button');
      require(first.textContent.endsWith(visited) && first === document.activeElement, 'history links and focus');
    }
    get('language').click();
    require(document.documentElement.lang === 'en', 'language');
    const previous = get('result').textContent;
    const task = get('task');
    const input = task.querySelector('input');
    if (task.querySelector('summary')) {
      task.querySelector('summary').click();
      require(task.querySelector('details').open, 'details');
    } else {
      if (input?.type === 'checkbox') input.click();
      else if (input?.type === 'number' || input?.type === 'range') {
        input.value = '100';
        input.dispatchEvent(new Event('input'));
      } else {
        if (input) input.value = '<b>note</b>';
        task.querySelector('button').click();
      }
      require(previous !== get('result').textContent && !get('result').children.length, 'task');
    }
    get('theme').click();
    require(document.documentElement.dataset.theme === 'dark', 'theme');
    checkLayout();
    return null;
  } catch (err) {
    return err.message;
  }
}

function sources(d) {
  const dir = path.dirname(path.resolve(__dirname, '..', d.entry));
  const read = name => fs.readFileSync(path.join(dir,name), 'utf8');
  return {id: d.id, html: read('index.html')
      .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
      .replace('<script defer src="script.js"></script>', ''),
    script: read('script.js')};
}

// A separate page for each width avoids 291 navigations.
// Normal page loading and isolated keyboard tests are covered by browser.cjs.
function run(batch, inspect) {
  const errors = [];
  for (const {id, html, script} of batch) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    document.documentElement.replaceWith(doc.documentElement);
    const js = document.createElement('script');
    js.textContent = '(() => {\n' + script + '\n})();';
    document.body.append(js);
    const error = inspect();
    if (error) errors.push({id,width:innerWidth,error});
  }
  return errors;
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    const data = profiles.map(sources);
    const results = await Promise.all(widths.map(async width => {
      const page = await browser.newPage({viewport:{width,height:900}, serviceWorkers:'block'});
      const errors = [];
      page.on('pageerror', error => errors.push({width, error:error.message}));
      await page.route('**/*', route => route.abort());
      await page.addScriptTag({content:'window.inspectBatch = batch => ('+run+')(batch,'+exercise+');'});
      const issues = await page.evaluate(batch => window.inspectBatch(batch), data);
      return errors.concat(issues);
    }));
    const errors = results.flat();
    console.log('Samples', profiles.length * widths.length, 'issues', errors.length, errors);
    if (errors.length || !profiles.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
