"use strict";
const title=[
  "Пульс міста",
  "City Pulse"
];
const labels=[
  [
    "Трамваї",
    "Trams"
  ],
  [
    "Автобуси",
    "Buses"
  ],
  [
    "Метро",
    "Metro"
  ]
];
const points=[
  90,
  39,
  68
];
const unit=[
  " балів",
  " pts"
];
function navigation(nav){
 function add(x,k){const b=button(x,()=>choose(k));b.dataset.index=k;nav.append(b)}
const itinerary=[];const log=element('small');const advance=button(local('Додати зупинку','Add stop'),()=>{itinerary.push(item(current));log.textContent=itinerary.join(' → ');choose(current+1);advance.disabled=itinerary.length===3});nav.append(advance,button(local('Очистити маршрут','Clear route'),()=>{itinerary.length=0;log.textContent='';advance.disabled=false;choose(0)}),log)
}
function paintPanel(area,days,total){
const board=element('div');board.setAttribute('aria-hidden','true');for(let i=0;i<100;i++)board.append(element(i<points[current]?'b':'i'));area.append(board,element('span',points[current]+' / 100'));
}
const byId = id => document.getElementById(id);
const root = document.documentElement;
let lang = 0, current = 0;
const saved = new Set();
const values = [1,1,1];
const local = (uk,en) => lang ? en : uk;
const item = i => labels[i][lang];
const names = () => [0,1,2].map(item);
function amount(n){
  const forms={
    ' подій':['подія','події','event'], ' балів':['бал','бали','pt'],
    ' зразків':['зразок','зразки','sample'], ' занять':['заняття','заняття','class'],
    ' робіт':['робота','роботи','work'], ' фото':['фото','фото','photo']
  }[unit[0]];
  const rule=new Intl.PluralRules(root.lang).select(n);
  if(lang)return n+(rule==='one'?' '+forms[2]:unit[1]);
  return n+(rule==='one'?' '+forms[0]:rule==='few'?' '+forms[1]:unit[0]);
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
byId('language').onclick=()=>{lang=1-lang;render()};
function button(label,fn,pressed){
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=fn;
  if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);
  return b;
}
function element(tag,text){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  return node;
}
function choose(i){
  current=(i+3)%3;
  byId('subject').textContent=item(current);
  byId('score').textContent=amount(points[current]);
  byId('art').style.transform='rotate('+current*120+'deg)';
  byId('meter').style.width=points[current]+'%';
  document.querySelectorAll('[data-index]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.index===current));
  const control=byId('selector');
  if(control)control.value=current;
  const jump=document.querySelector('#nav input[type=number]');
  if(jump)jump.value=current+1;
  const area=byId('panel');
  const active=area.contains(document.activeElement);
  area.replaceChildren();
  paintPanel(area,local(['Пн','Ср','Пт'],['Mon','Wed','Fri']),points.reduce((a,b)=>a+b));
  if(active)(area.querySelector('button[aria-pressed=true]') || area.querySelector('button,input'))?.focus({preventScroll:true});
  action();
}
function render(){
  root.lang=local('uk','en');
  document.title=byId('title').textContent=title[lang];
  byId('language').textContent=local('EN','UA');
  byId('note').textContent=local('Демо · умовні дані','Demo · illustrative data');
  theme(root.dataset.theme);
  const nav=byId('nav');
  nav.replaceChildren();
  navigation(nav);
  choose(current);
}
function action(){
  const box=byId('task'), out=byId('result');
  const focus=[...box.querySelectorAll('button,input,summary')].indexOf(document.activeElement);
  box.replaceChildren();
  out.textContent='';
  const i=current, n=points[i];
  const rides=element('input');rides.type='range';rides.min=1;rides.max=30;rides.value=values[i];const l=element('label',local('Поїздки ','Trips '));l.append(rides);box.append(l);rides.oninput=()=>{values[i]=+rides.value;const price=[12,15,18][i];out.textContent=rides.value+' × '+price+' = '+price*rides.value+' ₴'};rides.oninput();
  if(focus>=0)box.querySelectorAll('button,input,summary')[focus]?.focus({preventScroll:true});
}
render();
