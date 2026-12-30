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

const people=[
 ["Остап Ліс","Ostap Lis","Створив пересувну бібліотеку для малих сіл.","Built a travelling library for small villages.","«Першого дня ми везли лише дві коробки книжок. Назад повернулися з трьома».","“We set out with two boxes of books on the first day. We came back with three.”"],
 ["Марта Лев","Marta Lev","Відкрила безкоштовну майстерню для реставрації сімейних альбомів.","Opened a free workshop to restore family photo albums.","«Коли на світлині знову з’явилися усмішки, я зрозуміла, навіщо ми тут».","“When the smiles reappeared in the photograph, I understood why we were here.”"],
 ["Данило Сад","Danylo Sad","Разом зі школярами відновив занедбаний міський сад.","Restored a neglected city orchard with schoolchildren.","«Цьогоріч діти вперше самі зібрали яблука».","“This year the children picked their own apples for the first time.”"]
];
let current=0;
const letter=byId("letter"), quote=byId("quote");
letter.onclick=()=>{quote.hidden=!quote.hidden;render()};
function render(){
 translate();
 people.forEach((entry,i)=>{
   byId("caption-"+i).textContent=entry[lang];
   const button=byId("portrait-"+i);
   button.setAttribute("aria-pressed",current===i);
   button.onclick=()=>{current=i;quote.hidden=true;render()};
 });
 byId("name").textContent=people[current][lang];
 byId("story").textContent=people[current][lang+2];
 letter.textContent=quote.hidden?local("Відкрити лист","Open letter"):local("Закрити лист","Close letter");
 letter.setAttribute("aria-expanded",!quote.hidden);
 quote.textContent=people[current][lang+4];
}
render();
