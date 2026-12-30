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
const scenes={
  "":[["Кому належить площа?","Whose square is it?"],
      ["Міська рада дала школі кошти на одну зміну. Музиканти хочуть сцену, а старші сусіди просять тиші. З чого почнете?","The town funds one school project. Musicians want a stage. Older neighbours want quiet. Where will you begin?"],
      ["Опитати сусідів","Survey neighbours"],["Зібрати музикантів","Meet the musicians"]],
  A:[["Хто не відповів?","Who is missing?"],
     ["Більшість в онлайн-опитуванні підтримує лавки. Мешканці без інтернету не голосували.","An online majority wants benches. Residents without internet could not vote."],
     ["Провести очну зустріч","Hold an open meeting"],["Встановити лавки","Install benches"]],
  B:[["Звук після уроків","After-school sound"],
     ["Гурт пропонує безкоштовні концерти. Поруч є читальня. Як узгодити інтереси?","A band offers free concerts next to a reading room. How will you reconcile their needs?"],
     ["Узгодити години виступів","Agree on concert hours"],["Дозволити виступи щодня","Allow daily concerts"]],
  AA:[["Нове коло розмови","A wider circle"],
      ["На зустрічі попросили місця для крісел колісних біля лавок. Відкрите обговорення допомогло виявити бар’єр до початку робіт.","Residents ask for wheelchair spaces beside benches. Open discussion reveals an access barrier before construction."]],
  AB:[["Тихіша площа","A quieter square"],
      ["Лавки вже є, та гурт не зміг висловитися. Оприлюдніть підсумки й запропонуйте зустріч для перегляду рішення.","The benches are in, but the band had no say. Publish the results and offer a review meeting."]],
  BA:[["Спільна сцена","A shared stage"],
      ["Читачі й музиканти обрали суботній час. Через місяць перевірте, чи працює домовленість.","Readers and musicians choose a Saturday slot. Check back in a month to see whether the compromise works."]],
  BB:[["Час слухати","Time to listen"],
      ["Заняття в читальні зриваються. Запросіть обидві групи скласти пробний розклад і домовтеся про дату перегляду.","Study sessions are disrupted. Invite both groups to draft a trial schedule and agree on a review date."]]
};
let path="";
function render(focus=false){
  const [title,story,a,b]=scenes[path];
  byId("chapter").textContent=(path.length+1)+" / 3";
  byId("scene").textContent=local(...title);
  byId("story").textContent=local(...story);
  byId("choiceA").hidden=byId("choiceB").hidden=!a;
  if(a){
    byId("choiceA").textContent="A · "+local(...a);
    byId("choiceB").textContent="B · "+local(...b);
  }
  byId("restart").hidden=!!a;
  byId("restart").textContent=local("Інший шлях ↻","Try another path ↻");
  byId("language").textContent=local("EN","UA");
  document.title=local("Школа громадянства","Civic School");
  byId("note").textContent=local("Навчальна історія · Вигадана громада","Learning story · Fictional town");
  const art=path.length<2?"meeting":path[0]==="A"?"seats":"stage";
  for(const id of ["meeting","seats","stage"])byId(id).setAttribute("display",id===art?"inline":"none");
  theme(root.dataset.theme);
  if(focus)byId("scene").focus();
}
byId("language").onclick=()=>{root.lang=local("en","uk");render()};
for(const key of ["A","B"])byId("choice"+key).onclick=()=>{path+=key;render(true)};
byId("restart").onclick=()=>{path="";render(true)};
render();
