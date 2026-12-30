"use strict";
const root=document.documentElement;
const byId=id=>document.getElementById(id);
const local=(uk,en)=>root.lang==="uk"?uk:en;
const labels=[...document.querySelectorAll("[data-en]")];
labels.forEach(el=>el.dataset.uk=el.textContent);
function translate(){
  labels.forEach(el=>el.textContent=el.dataset[root.lang]);
  byId("language").textContent=local("EN","UA");
  theme(root.dataset.theme);
}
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
byId("language").onclick=()=>{root.lang=local("en","uk");render()};
const days=[
 ["Пн","Mon","14:00",["Ліногравюра","Linocut"],["Кераміка","Ceramics"]],
 ["Вт","Tue","15:00",["Хор","Choir"],["Перкусія","Percussion"]],
 ["Ср","Wed","16:00",["Фотографія","Photography"],["Колаж","Collage"]],
 ["Чт","Thu","13:00",["Акварель","Watercolour"],["Скульптура","Sculpture"]],
 ["Пт","Fri","14:30",["Імпровізація","Improv"],["Поезія","Poetry"]]
];
const selected=new Map();
days.forEach(([uk,en,hour,...options],i)=>{
  const panel=document.createElement("section");
  const heading=document.createElement("h2");
  const day=document.createElement("span");
  day.id="day"+i;
  const clock=document.createElement("time");
  clock.textContent=hour;
  heading.append(day,clock);
  panel.append(heading);
  options.forEach((_,j)=>{
    const button=document.createElement("button");
    button.id="event"+(2*i+j+1);
    button.onclick=()=>{
      if(selected.get(i)===j)selected.delete(i);
      else if(!selected.has(i))selected.set(i,j);
      render();
    };
    panel.append(button);
  });
  byId("week").append(panel);
});
function render(){
  translate();
  days.forEach(([uk,en,hour,...options],i)=>{
    byId("day"+i).textContent=local(uk,en);
    options.forEach((name,j)=>{
      const button=byId("event"+(2*i+j+1));
      const active=selected.get(i)===j;
      button.disabled=selected.has(i)&&!active;
      button.dataset.state=active?"✓":button.disabled?"×":"+";
      button.textContent=local(...name);
      button.setAttribute("aria-label",button.textContent+" · "+local(uk,en)+" "+hour);
      button.setAttribute("aria-pressed",active);
    });
  });
  byId("count").textContent=selected.size+" / 5";
}
byId("clear").onclick=()=>{selected.clear();render()};
render();
