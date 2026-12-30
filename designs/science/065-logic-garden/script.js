"use strict";
const root=document.documentElement;
const byId=id=>document.getElementById(id);
const local=(uk,en)=>root.lang==="uk"?uk:en;
function theme(value){
  root.dataset.theme = value === 'dark' ? 'dark' : 'light';
  byId('theme').textContent = root.dataset.theme === 'dark' ? local('Світла','Light') : local('Темна','Dark');
  if(parent !== window && /^https?:/.test(location.origin))
    parent.postMessage({type:'designatlas:theme-state',theme:root.dataset.theme},location.origin);
}
window.addEventListener('message',e=>{
  if(parent===window || e.source!==parent || e.origin!==location.origin)return;
  if(e.data?.type==='designatlas:theme-set')theme(e.data.theme);
  if(e.data?.type==='designatlas:theme-query')theme(root.dataset.theme);
});
byId('theme').onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark');
const a=new Set([1,2,3,5]), b=new Set([3,4,5,6]);
const rules={
  intersection:[(x,y)=>x&&y,"В обох множинах.","In both sets."],
  union:[(x,y)=>x||y,"Хоча б в одній множині.","In at least one set."],
  difference:[(x,y)=>x&&!y,"У множині A, але поза B.","In A but outside B."],
  xor:[(x,y)=>x!==y,"Рівно в одній із двох множин.","In exactly one of the sets."]
};
const positions=[[132,163],[150,273],[300,151],[468,163],[300,269],[450,273]];
const labels=[...document.querySelectorAll("[data-en]")];
labels.forEach(el=>el.dataset.uk=el.textContent);
let selected="intersection";
function svg(tag,attrs){
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  return node;
}
function render(){
  labels.forEach(el=>el.textContent=el.dataset[root.lang]);
  byId("language").textContent=local("EN","UA");
  document.title=local("Сад логіки","Logic Garden");
  for(const key of Object.keys(rules))byId(key).setAttribute("aria-pressed",key===selected);
  const [test,uk,en]=rules[selected];
  const answer=[];
  byId("garden").replaceChildren(...positions.map(([x,y],index)=>{
    const n=index+1, active=test(a.has(n),b.has(n));
    if(active)answer.push(n);
    const group=svg("g",{transform:"translate("+x+" "+y+")"});
    group.append(active?svg("use",{href:"#flower"}):svg("circle",{r:19,fill:"#39234a"}));
    const label=svg("text",{y:9});
    label.textContent=n;
    group.append(label);
    return group;
  }));
  byId("formula").textContent="A "+byId(selected).querySelector("b").textContent+" B";
  byId("answer").textContent="{"+answer.join(", ")+"}";
  byId("explanation").textContent=local(uk,en);
  theme(root.dataset.theme);
}
for(const key of Object.keys(rules))byId(key).onclick=()=>{selected=key;render()};
byId("language").onclick=()=>{root.lang=local("en","uk");render()};
render();
