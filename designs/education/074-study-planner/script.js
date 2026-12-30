"use strict";
const title=[
  "План навчання",
  "Study Planner"
];
const labels=[
  [
    "Повторення",
    "Review"
  ],
  [
    "Практика",
    "Practice"
  ],
  [
    "Іспит",
    "Exam"
  ]
];
const points=[
  74,
  23,
  52
];
const unit=[
  " занять",
  " classes"
];
function navigation(nav){
 function add(x,k){const b=button(x,()=>choose(k));b.dataset.index=k;nav.append(b)}
const r=document.createElement('input');r.type='range';r.id='selector';r.min=0;r.max=2;r.setAttribute('aria-label',title[lang]);r.oninput=()=>choose(+r.value);nav.append(names()[0],r,names()[2])
}
const byId = id => document.getElementById(id);
const root = document.documentElement;
let lang = 0, current = 0;
const saved = new Set();
const values = [1,1,1];
const local = (uk,en) => lang ? en : uk;
const item = i => labels[i][lang];
const names = () => [0,1,2].map(item);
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
function choose(i){
  current=(i+3)%3;
  byId('subject').textContent=item(current);
  byId('score').textContent=points[current]+unit[lang];
  byId('art').style.transform='rotate('+current*120+'deg)';
  byId('meter').style.width=points[current]+'%';
  document.querySelectorAll('[data-index]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.index===current));
  const control=byId('selector');
  if(control)control.value=current;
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
  const focus=box.contains(document.activeElement);
  box.replaceChildren();
  out.textContent='';
  const i=current, n=points[i];
  const note=document.createElement('input');note.maxLength=80;note.value=typeof values[i]==='string'?values[i]:'';const l=document.createElement('label');l.append(local('Нотатка до закриття сторінки ','Session note '),note);box.append(l,button(local('Записати','Record'),()=>{values[i]=note.value;out.textContent=item(i)+' · '+note.value}));out.textContent=note.value;
  if(focus)box.querySelector('button,input,summary')?.focus({preventScroll:true});
}
render();
