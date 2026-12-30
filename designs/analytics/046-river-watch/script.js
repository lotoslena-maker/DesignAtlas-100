"use strict";
const byId=id=>document.getElementById(id);
const root=document.documentElement;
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
const stops=[
  ["Витік","Spring",0,0.8,3,7],
  ["Луки","Meadow",45,2.4,58,13],
  ["Дельта","Delta",112,4.1,132,16]
];
let station=0, high=false;
const labels=[...document.querySelectorAll("[data-en]")];
labels.forEach(el=>el.dataset.uk=el.textContent);
function paint(){
  labels.forEach(el=>el.textContent=el.dataset[root.lang]);
  document.title=local("Річковий огляд","River Watch");
  byId("language").textContent=local("EN","UA");
  stops.forEach(([uk,en],i)=>{
    const btn=byId("s"+(i+1));
    btn.setAttribute("aria-label",btn.textContent+" "+local(uk,en));
    btn.setAttribute("aria-pressed",i===station);
  });
  const [uk,en,km,depth,flow,temp]=stops[station];
  byId("station").textContent=local(uk,en);
  byId("distance").textContent=km+local(" км від витоку"," km downstream");
  byId("depth").textContent=(depth+(high?0.5:0)).toLocaleString(root.lang,{minimumFractionDigits:1,maximumFractionDigits:1});
  byId("flow").textContent=high?Math.round(flow*1.6):flow;
  byId("temp").textContent=temp-(high?2:0);
  byId("water").setAttribute("stroke-width",high?53:29);
  byId("flood").setAttribute("aria-pressed",high);
  theme(root.dataset.theme);
}
stops.forEach((_,i)=>byId("s"+(i+1)).onclick=()=>{station=i;paint()});
byId("language").onclick=()=>{root.lang=local("en","uk");paint()};
byId("flood").onclick=()=>{high=!high;paint()};
paint();
