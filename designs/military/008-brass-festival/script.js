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

const gigs=[
 ["12:00","Мідне коло","Brass Circle","jazz",30],
 ["13:30","Гірська луна","Mountain Echo","folk",40],
 ["16:00","Синя мідь","Blue Brass","jazz",45],
 ["18:00","Полонина","Highland","folk",50]
];
let genre="all";
const chosen=new Set();
const rows=gigs.map((entry,i)=>{
 const row=document.createElement("div");
 row.className="gig";
 const time=document.createElement("time"),info=document.createElement("span"),button=document.createElement("button");
 time.textContent=entry[0];
 button.id="add-"+i;
 button.onclick=()=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);render()};
 row.append(time,info,button);
 byId("acts").append(row);
 return {row,info,button};
});
byId("reset").onclick=()=>{chosen.clear();render()};
function render(){
 translate();
 ["all","jazz","folk"].forEach(id=>{
  byId(id).setAttribute("aria-pressed",genre===id);
  byId(id).onclick=()=>{genre=id;render()};
 });
 let total=0;
 const ticket=byId("ticket");
 ticket.replaceChildren();
 rows.forEach(({row,info,button},i)=>{
   const entry=gigs[i], name=entry[1+lang];
   row.hidden=genre!=="all"&&genre!==entry[3];
   info.textContent=name+" · "+entry[4]+local(" хв"," min");
   button.textContent=chosen.has(i)?"−":"+";
   button.setAttribute("aria-label",button.textContent+" "+(chosen.has(i)?local("Прибрати","Remove"):local("Додати","Add"))+" · "+name);
   button.setAttribute("aria-pressed",chosen.has(i));
   if(chosen.has(i)){
     total+=entry[4];
     const item=document.createElement("li");
     item.textContent=entry[0]+" "+name;
     ticket.append(item);
   }
 });
 byId("minutes").textContent=total;
}
render();
