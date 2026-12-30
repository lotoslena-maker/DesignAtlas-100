// Run from the repository root with Node.js, without a browser or external libraries.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');

const registry = require('../catalog/designs.json');
const source = fs.readFileSync('assets/js/preview.js','utf8');
const script = source.slice(0,source.indexOf('  function editor(')) + 'globalThis.bundle=bundle;})();';
const studio = {
  crypto:require('node:crypto').webcrypto, URLSearchParams, location:{search:''}, document:{getElementById:()=>null},
  async fetch(file) {
    assert.match(file, /^designs\/[a-z0-9-]+\/[a-z0-9-]+\/[\w.-]+\.(html|css|svg|js)$/);
    return {ok:true, text:()=>fs.readFileSync(file,'utf8')};
  },
};
vm.runInNewContext(script,studio);
(async () => {
  const seen = new Set();
  for (const design of registry) {
    const html = await studio.bundle(design);
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert(policy && policy.index < html.indexOf('<script'), design.id);
    const nonce = policy[1].match(/script-src 'nonce-([0-9a-f]{32})';/);
    assert(nonce && !seen.has(nonce[1]), design.id + ' missing or reused nonce');
    seen.add(nonce[1]);
    for (const tag of html.matchAll(/<script\b[^>]*>/g)) {
      assert(tag[0].includes('nonce="' + nonce[1] + '"'));
      assert(tag[0].includes('src="data:text/javascript;'));
    }
    const files = [...html.matchAll(/(?:href|src)="data:[^,]+,([^"]*)"/g)]
      .map(match=>decodeURIComponent(match[1]));
    const original = fs.readFileSync(design.entry, 'utf8');
    for (const [,file] of original.matchAll(/(?:href|src)=["']([^"'#]+)["']/g)) {
      const content = fs.readFileSync(path.join(path.dirname(design.entry),file),'utf8');
      assert(files.includes(content), design.id + " missing " + file);
    }
  }
  console.log('PASS bundled references and CSP for',registry.length,'designs');

  const design = {...registry[0], author:'Author & <reviewer> "draft"'};
  const prefix = '<!doctype html><html lang="en"><head>';
  let markup;
  studio.fetch = async (file, options) => {
    assert.equal(options.redirect, 'error');
    if (file === design.entry) return {ok:true, text:() => markup};
    assert.equal(path.basename(file), 'main.js');
    return {ok:true, text:() => '/* reviewed local script */'};
  };
  for (const invalid of [
    '<html><body>Missing policy insertion point</body></html>',
    prefix + '<meta http-equiv="refresh" content="20">',
    prefix + '<script>/* inline script */</script>',
    prefix + '<script src="https://example.invalid/main.js"></script>',
    prefix + '<script src="../main.js"></script>',
    prefix + '<script src="data:text/javascript,"></script>',
  ]) {
    markup = invalid;
    await assert.rejects(studio.bundle(design), /Unsupported/);
  }
  markup = prefix + '<script src = "main.js"></script></head>';
  const html = await studio.bundle(design);
  assert(html.includes('Author &amp; &lt;reviewer> &quot;draft&quot;'));
  assert(!html.includes(' defer '), 'preserve synchronous script loading');
  console.log('PASS unsupported script/document rejection and escaped credits');
})();
