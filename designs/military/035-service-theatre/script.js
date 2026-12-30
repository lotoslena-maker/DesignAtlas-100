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
const cast=[
 ["Сторож","Watchman","Лев Орлик · Зберігає ключі від театру і пам’ятає кожну прем’єру.","Lev Orlyk · Keeper of the theatre keys who remembers every opening night."],
 ["Балерина","Dancer","Лада Вежа · Повернулася за листом, загубленим десять років тому.","Lada Vezha · Returns for a letter lost ten years ago."],
 ["Суфлер","Prompter","Іван Сад · Знає всі репліки, крім останньої.","Ivan Sad · Knows every line except the last."]
];
const role=byId("role");
role.onchange=()=>byId("actor").textContent=cast[role.selectedIndex][lang+2];
const selected=new Set();
const seats=Array.from({length:18},(_,i)=>{
  const button=document.createElement("button");
  button.id="seat-"+(i+1);
  button.textContent="ABC"[Math.floor(i/6)]+(1+i%6);
  button.onclick=()=>{
    if(selected.has(i))selected.delete(i);else selected.add(i);
    update();
  };
  byId("map").append(button);
  return button;
});
function update(){
  seats.forEach((b,i)=>b.setAttribute("aria-pressed",selected.has(i)));
  byId("total").textContent=selected.size;
}
byId("clear").onclick=()=>{selected.clear();update()};
function render(){
  root.lang=local("uk","en");
  byId("language").textContent=local("EN","UA");
  theme(root.dataset.theme);
  document.title=byId("house").textContent=local("Театр служби","Service Theatre");
  document.querySelector("h1").textContent=local("Після опівночі","After Midnight");
  byId("when").textContent=local("СУБОТА · 19:00 · 85 ХВ","SATURDAY · 19:00 · 85 MIN");
  byId("plot").textContent=local("Старий театр зачиняється назавжди. Опівночі троє людей виходять на сцену, щоб зіграти невідомий фінал.","An old theatre closes for good. At midnight three people step on stage to perform an unknown ending.");
  byId("cast").textContent=local("Ролі та виконавці","Cast and characters");
  cast.forEach((entry,i)=>role.options[i].textContent=entry[lang]);
  role.onchange();
  byId("seats").textContent=local("Виберіть місця","Choose seats");
  byId("stage").textContent=local("СЦЕНА","STAGE");
  byId("count").textContent=local("Вибрано місць","Seats selected");
  byId("clear").textContent=local("Очистити","Clear");
  byId("note").textContent=local("Вигадана вистава · демонстрація без бронювання чи оплати","Fictional performance · demonstration only, no booking or payment");
  update();
}
render();
