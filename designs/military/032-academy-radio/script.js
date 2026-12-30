"use strict";
const byId=id=>document.getElementById(id);
const root=document.documentElement;
let lang=0, day=0, current=0;
const local=(uk,en)=>lang?en:uk;
const saved=new Set();
const schedule=[
 [
  ["08:00 – 08:20","Ранкова пошта","Morning mail","Листи слухачів про перші тижні в академії.","Listener letters about their first weeks at the academy."],
  ["11:00 – 11:45","Хор у дворі","Courtyard choir","Диригентка розповідає, як обирає репертуар для хору випускників.","A conductor chooses a repertoire for the alumni choir."],
  ["15:30 – 16:00","Музей зблизька","Museum close-up","Куратор пояснює, як реставрують світлини випускників.","A curator explains how alumni photographs are restored."],
  ["19:00 – 19:50","Книжкова ніч","Book night","Читацький клуб обговорює щоденники мандрівників.","The reading club discusses travel journals."]
 ],
 [
  ["09:00 – 09:30","Місто поруч","Our neighborhood","Прогулянка історичними вулицями довкола академії.","A walk through the historic streets around campus."],
  ["12:30 – 13:15","Польові записи","Field recordings","Звуковий щоденник ботанічного саду. Як записують світанковий спів птахів?","An audio diary from the botanical garden. How do you record the dawn chorus?"],
  ["16:00 – 16:20","Після лекції","After class","Студенти діляться методами вивчення мов.","Students trade language learning techniques."],
  ["20:00 – 20:40","Стара плівка","Old tape","Розмова про збереження архівних радіоінтерв’ю.","A conversation on preserving archival radio interviews."]
 ]
];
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
const days=[byId("today"),byId("tomorrow")];
const rows=schedule[0].map((_,i)=>{
  const b=document.createElement("button");
  b.id="show-"+i;
  b.onclick=()=>{current=i;render()};
  byId("list").append(b);
  return b;
});
days.forEach((button,i)=>button.onclick=()=>{day=i;current=0;render()});
byId("save").onclick=()=>{
  const key=day*4+current;
  if(saved.has(key)) saved.delete(key); else saved.add(key);
  render();
};
function render(){
  root.lang=local("uk","en");
  byId("language").textContent=local("EN","UA");
  theme(root.dataset.theme);
  document.title=document.querySelector("h1").textContent=local("Радіо академії","Academy Radio");
  byId("note").textContent=local("Вигадана сітка мовлення · час Києва · без аудіо","Fictional schedule · Kyiv time · no audio");
  byId("guide").textContent=local("Програма ефіру","Programme guide");
  days[0].textContent=local("Сьогодні","Today");
  days[1].textContent=local("Завтра","Tomorrow");
  days.forEach((b,i)=>b.setAttribute("aria-pressed",day===i));
  rows.forEach((b,i)=>{
    const show=schedule[day][i];
    const time=document.createElement("time");
    time.textContent=show[0].slice(0,5);
    b.replaceChildren(time,show[1+lang]);
    b.setAttribute("aria-pressed",current===i);
  });
  const show=schedule[day][current];
  byId("slot").textContent=show[0];
  byId("show-title").textContent=show[1+lang];
  byId("description").textContent=show[3+lang];
  byId("save").textContent=local("У моєму розкладі","In my schedule");
  byId("save").setAttribute("aria-pressed",saved.has(day*4+current));
  byId("plan").textContent=local("Мій розклад","My schedule");
  const list=byId("bookmarks");
  list.replaceChildren();
  if(!saved.size) list.textContent=local("Виберіть передачі на час перегляду.","Choose shows for this session.");
  for(const key of [...saved].sort()){
    const d=Math.floor(key/4), i=key%4;
    const b=document.createElement("button");
    b.textContent=days[d].textContent+" · "+schedule[d][i][0].slice(0,5)+" · "+schedule[d][i][1+lang];
    b.onclick=()=>{day=d;current=i;render();rows[i].focus()};
    list.append(b);
  }
}
render();
