import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../designs/military/011-swedish-nordic/script.js',import.meta.url),'utf8');
class Element {
  constructor(dataset={}){this.dataset=dataset;this.children=[];this.attrs={};this.listeners={};this.textContent='';this.open=false;this.hidden=false;}
  addEventListener(k,f){this.listeners[k]=f;}
  click(){this.listeners.click();}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  append(...args){this.children.push(...args);}
  replaceChildren(){this.children=[];}
  querySelectorAll(sel){if(sel==='details[open]')return this.children.filter(c=>c.open);throw Error(sel);}
  focus(){this.focused=true;}
}
const root=new Element({theme:'light'}), ids=Object.fromEntries(['language','theme','nav','count','program-list'].map(id=>[id,new Element()]));
const panels=['overview','programs','campus','about'].map(panel=>new Element({panel}));
const links=panels.map(p=>new Element({route:p.dataset.panel}));
const filters=['all','course','workshop'].map(filter=>new Element({filter}));
const html=fs.readFileSync(new URL('../designs/military/011-swedish-nordic/index.html',import.meta.url),'utf8');
const labels=[...html.matchAll(/data-i="([^"]+)"/g)].map(m=>new Element({i:m[1]}));
const alts=[...html.matchAll(/data-alt="([^"]+)"/g)].map(m=>new Element({alt:m[1]}));
const heading=new Element(), sent=[], events={};
const parent={postMessage:(data,target)=>sent.push({data,target})};
const location={origin:'https://example.test',hash:''};
const doc={documentElement:root,getElementById:id=>ids[id],createElement:()=>new Element(),querySelectorAll:sel=>({'[data-panel]':panels,'[data-route]':links,'[data-filter]':filters,'[data-i]':labels,'[data-alt]':alts}[sel]??[]),querySelector:()=>heading};
const win={parent,addEventListener:(k,f)=>events[k]=f,scrollTo:()=>{}};
vm.runInNewContext(source,{document:doc,window:win,location});
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS:',name)}
test('initial overview and active navigation',()=>{assert.equal(root.lang,'uk');assert.equal(panels.filter(p=>!p.hidden).length,1);assert.equal(links[0].attrs['aria-current'],'page');assert.equal(ids['program-list'].children.length,4)});
test('all routes and keyboard focus handoff',()=>{for(const route of ['programs','campus','about','overview']){location.hash='#'+route;events.hashchange();assert.equal(panels.find(p=>!p.hidden).dataset.panel,route);assert.equal(links.find(p=>p.attrs['aria-current']==='page').dataset.route,route);assert.equal(heading.focused,true)}});
test('all filters, counts and expanded descriptions',()=>{for(const [i,count] of [[1,2],[2,2],[0,4]]){filters[i].click();assert.equal(ids['program-list'].children.length,count);assert.equal(ids.count.textContent,'Програм: '+count);assert.equal(filters[i].attrs['aria-pressed'],'true');assert.ok(ids['program-list'].children.every(d=>d.children[1].textContent.length>10))}});
test('bilingual dictionary, retained open item and filter',()=>{filters[1].click();ids['program-list'].children[0].open=true;ids.language.click();assert.equal(root.lang,'en');assert.equal(ids.count.textContent,'Programs: 2');assert.equal(ids['program-list'].children[0].open,true);assert.equal(ids['program-list'].children[0].children[0].textContent,'Research methods');assert.ok(labels.every(e=>typeof e.textContent==='string'&&e.textContent));assert.ok(alts.every(e=>e.alt));ids.language.click();assert.equal(root.lang,'uk')});
test('visible labeled theme control in both directions',()=>{assert.equal(ids.theme.textContent,'Темна тема');ids.theme.click();assert.equal(root.dataset.theme,'dark');assert.equal(ids.theme.textContent,'Світла тема');ids.theme.click();assert.equal(root.dataset.theme,'light')});
test('theme bridge rejects untrusted source, origin and invalid value',()=>{const msg=(source,origin,theme)=>events.message({source,origin,data:{type:'designatlas:theme-set',theme}});msg({},location.origin,'dark');msg(parent,'https://untrusted.test','dark');msg(parent,location.origin,'invalid');assert.equal(root.dataset.theme,'light');msg(parent,location.origin,'dark');assert.equal(root.dataset.theme,'dark');assert.equal(sent.at(-1).data.theme,'dark');assert.equal(sent.at(-1).target,location.origin);events.message({source:parent,origin:location.origin,data:{type:'designatlas:theme-query'}});assert.equal(sent.at(-1).data.type,'designatlas:theme-state')});
console.log(`${passed} unit checks passed (mock DOM; not a browser).`);
