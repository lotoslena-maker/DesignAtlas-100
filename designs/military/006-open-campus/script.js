"use strict";
const root=document.documentElement;
const byId=id=>document.getElementById(id);
let lang=0;
const local=(uk,en)=>lang?en:uk;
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
byId('language').onclick=()=>{lang=1-lang;render()};
function translate(){
 root.lang=local("uk","en");
 byId("language").textContent=local("EN","UA");
 theme(root.dataset.theme);
 document.querySelectorAll("[data-en]").forEach(el=>{
   el.dataset.uk ??= el.textContent;
   el.textContent=local(el.dataset.uk,el.dataset.en);
 });
 document.title=document.querySelector("h1").textContent;
}

const stops=[
 ["Бібліотека","Library","Почніть із читальні над річкою. У вікні видно дерев’яний міст до саду.","Start in the riverside reading room. Look out for a wooden bridge to the garden."],
 ["Актова зала","Hall","Під теракотовим дахом студенти читають поезію та ставлять вистави.","Under the terracotta roof students stage plays and host poetry readings."],
 ["Сад","Garden","На круглій клумбі ростуть чорнобривці. Спробуйте знайти міст на мапі.","Marigolds grow in the circular flower bed. Can you spot the bridge on the map?"]
];
let current=0;
const visited=new Set();
byId("next").onclick=()=>{current=(current+1)%3;render()};
function render(){
 translate();
 visited.add(current);
 stops.forEach((entry,i)=>{
  const pin=byId("pin-"+i);
  pin.setAttribute("aria-label",(i+1)+" · "+entry[lang]);
  pin.setAttribute("aria-pressed",i===current);
  pin.onclick=()=>{current=i;render()};
 });
 byId("place").textContent=stops[current][lang];
 byId("story").textContent=stops[current][lang+2];
 byId("visited").textContent=local("Відвідано · ","Visited · ")+visited.size+" / 3";
}
render();
