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
const threads=[
  [["Як почати наставництво?","How do I start mentoring?"],["Хочу допомогти із вивченням мов. Що підготувати?","I want to help with languages. What should I prepare?"],["Запитай про цілі й запропонуй коротку пробну розмову.","Ask about goals and offer a short practice conversation."]],
  [["Перший цивільний проєкт","First civilian project"],["Як показати досвід без робочих матеріалів?","How can I demonstrate experience without work files?"],["Створи навчальний приклад на вигаданих даних.","Build a practice example with fictional data."]],
  [["Рух для всіх","Movement for everyone"],["Як зробити клуб доступнішим?","How can we make the club more accessible?"],["Перевірмо вхід і роздягальні разом з учасниками.","Check entrances and changing areas with members."]]
];
const replies=[[],[],[]],drafts=["","",""];
let current=0;
const input=byId("reply");
function render(){
  translate();
  const [heading,...posts]=threads[current];
  byId("subject").textContent=local(...heading);
  threads.forEach((_,i)=>byId("thread"+(i+1)).setAttribute("aria-pressed",current===i));
  const messages=[...posts.map(pair=>local(...pair)),...replies[current]];
  byId("messages").replaceChildren(...messages.map((value,i)=>{
    const row=document.createElement("li");
    row.dataset.author=i===0?local("Іра","Ira"):i===1?local("Тарас","Taras"):local("Ви","You");
    row.textContent=value;
    return row;
  }));
  input.value=drafts[current];
  byId("send").disabled=!input.value.trim();
}
threads.forEach((_,i)=>byId("thread"+(i+1)).onclick=()=>{current=i;render()});
input.oninput=()=>{drafts[current]=input.value;byId("send").disabled=!input.value.trim()};
byId("send").onclick=()=>{
  const text=input.value.trim();
  if(!text)return;
  replies[current].push(text);
  drafts[current]="";
  render();
  input.focus();
};
render();
