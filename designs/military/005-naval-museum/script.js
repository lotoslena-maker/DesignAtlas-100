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
const objects=[
 ["ship",["Портова шхуна","Harbour schooner"],
 ["Дві щогли, три вітрила й тонкі лінії такелажу. Дерев’яний макет нагадує про прибережну торгівлю.","Two masts, three sails and delicate rigging. This wooden model recalls the coastal trade."],
 ["Зверніть увагу на смуги корпусу. Вони позначають окремі дошки обшивки.","Notice the stripes along the hull. They mark individual planks."]],
 ["compass",["Латунний компас","Brass compass"],
 ["На темному циферблаті видно чотирипроменеву розу й червону стрілку.","A four-point rose and red needle sit on a deep blue dial."],
 ["Колечко над оправою дає змогу підвісити цей кишеньковий предмет.","The loop above the rim allows this pocket piece to hang from a chain."]],
 ["bell",["Судновий дзвін","Ship’s bell"],
 ["Бронзовий дзвін із широким краєм нагадує про звукові традиції морських подорожей.","A wide bronze bell recalls the sound traditions of sea travel."],
 ["Під краєм виступає округлий язик дзвона. На малюнку блиск металу передано світлою смугою.","A rounded clapper peeks below the lip. The pale stripe suggests reflected light."]]
];
let index=0;
function render(){
  translate();
  objects.forEach(([id],i)=>byId(id).setAttribute("display",i===index?"inline":"none"));
  const [,title,caption,note]=objects[index];
  byId("plate").textContent=local("Вигаданий музей","Fictional museum")+" · 0"+(index+1)+" / 03";
  byId("object").textContent=local(...title);
  byId("caption").textContent=local(...caption);
  byId("note").textContent=local(...note);
}
function move(offset){
  index=(index+offset+objects.length)%objects.length;
  byId("details").open=false;
  render();
}
byId("next").onclick=()=>move(1);
byId("previous").onclick=()=>move(-1);
render();
