const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const cases = require('../catalog/designs.json').filter(d => d.uniqueness.navigation === 'History');
assert(cases.length >= 3);
for (const design of cases) {
  const code = fs.readFileSync(path.join(__dirname,'..',path.dirname(design.entry),'script.js'),'utf8');
  const createElement = () => ({
    children: [], setAttribute(){}, focus(){this.focused=true;},
    append(...nodes){this.children.push(...nodes);},
    replaceChildren(){this.children=[];},
    querySelector(){return this.children[0];}
  });
  const nav = createElement();
  const ctx = {window:{addEventListener(){}},document:{documentElement:{},getElementById:createElement,createElement},nav};
  vm.runInNewContext(code.replace(/render\(\);\s*$/, '') +
    'choose = k => current = k;navigation(nav);',ctx);
  const [links,back] = nav.children;
  const before = links.children.map(x=>x.textContent);
  links.children[0].onclick();
  assert.notDeepEqual(links.children.map(x=>x.textContent),before);
  assert(!back.disabled);
  back.onclick();
  assert.deepEqual(links.children.map(x=>x.textContent),before);
  assert(back.disabled && links.children[0].focused);
  console.log('PASS history',design.id);
}
