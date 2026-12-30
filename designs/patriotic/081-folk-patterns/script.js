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
const original=[
  '100010001',
  '011101110',
  '010010010',
  '010111010',
  '101101101',
  '010111010',
  '010010010',
  '011101110',
  '100010001'
].join('');
const pattern=Array.from(original,v=>v==="1");
const mirror=byId("mirror");
const tiles=Array.from({length:7},()=>{
  const tile=document.createElement("div");
  byId("cloth").append(tile);
  return pattern.map(()=>tile.appendChild(document.createElement("i")));
});
const cells=pattern.map((_,i)=>{
  const b=document.createElement("button");
  b.tabIndex=i===0?0:-1;
  b.id="cell-"+i;
  b.onclick=()=>{
    pattern[i]=!pattern[i];
    if(mirror.checked)pattern[i+8-2*(i%9)]=pattern[i];
    paint();
  };
  b.onfocus=()=>cells.forEach(cell=>cell.tabIndex=cell===b?0:-1);
  b.onkeydown=e=>{
    const target={
      ArrowUp:i-9,ArrowDown:i+9,ArrowLeft:i%9?i-1:i,ArrowRight:i%9===8?i:i+1,
      Home:i-i%9,End:i-i%9+8
    }[e.key];
    if(Number.isInteger(target)){
      e.preventDefault();
      cells[target]?.focus();
    }
  };
  byId("grid").append(b);
  return b;
});
function paint(){
  pattern.forEach((on,i)=>{
    cells[i].setAttribute("aria-pressed",on);
    tiles.forEach(tile=>tile[i].classList.toggle("on",on));
  });
  byId("filled").textContent=pattern.filter(Boolean).length;
}
byId("clear").onclick=()=>{pattern.fill(false);paint()};
byId("restore").onclick=()=>{pattern.forEach((_,i)=>pattern[i]=original[i]==="1");paint()};
function render(){
  root.lang=local("uk","en");
  byId("language").textContent=local("EN","UA");
  theme(root.dataset.theme);
  document.title=document.querySelector("h1").textContent=local("Народні візерунки","Folk patterns");
  byId("help").textContent=local("Натисніть клітинку, щоб додати або прибрати стібок. На клавіатурі використовуйте стрілки та пробіл.","Click a square to add or remove a stitch. Use arrow keys to move and Space to toggle.");
  byId("sym").textContent=local("Віддзеркалювати зміни","Mirror edits");
  byId("clear").textContent=local("Очистити","Clear");
  byId("restore").textContent=local("Відновити","Restore");
  byId("repeat").textContent=local("ОРНАМЕНТ НА ТКАНИНІ","REPEATING BORDER");
  byId("label").textContent=local("Стібків","Stitches");
  byId("grid").setAttribute("aria-label",local("Полотно","Canvas"));
  cells.forEach((b,i)=>b.setAttribute("aria-label",local("Рядок ","Row ")+(Math.floor(i/9)+1)+local(", стовпець ",", column ")+(i%9+1)));
}
render();
paint();
