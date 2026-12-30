// Run from the repository root with Node.js, without a browser or external libraries.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');

const registry = require('../catalog/designs.json');
const source = fs.readFileSync('assets/js/preview.js','utf8');
const script = source.slice(0,source.indexOf('  function editor(')) + 'globalThis.bundle=bundle;})();';
const studio = {
  URLSearchParams, location:{search:''}, document:{getElementById:()=>null},
  async fetch(file) {
    assert.match(file, /^designs\/[a-z0-9-]+\/[a-z0-9-]+\/[\w.-]+\.(html|css|svg|js)$/);
    return {ok:true, text:()=>fs.readFileSync(file,'utf8')};
  },
};
vm.runInNewContext(script,studio);
(async () => {
  for (const design of registry) {
    const html = await studio.bundle(design);
    assert.match(html, /Content-Security-Policy/);
    const files = [...html.matchAll(/(?:href|src)="data:[^,]+,([^"]*)"/g)]
      .map(match=>decodeURIComponent(match[1]));
    const original = fs.readFileSync(design.entry, 'utf8');
    for (const [,file] of original.matchAll(/(?:href|src)=["']([^"'#]+)["']/g)) {
      const content = fs.readFileSync(path.join(path.dirname(design.entry),file),'utf8');
      assert(files.includes(content), design.id + " missing " + file);
    }
  }
  console.log('PASS bundled references for',registry.length,'designs');
})();
