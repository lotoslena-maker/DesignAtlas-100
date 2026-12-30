"use strict";
const title=[
  "Фонд спадщини",
  "Heritage Trust"
];
const labels=[
  [
    "Архіви",
    "Archives"
  ],
  [
    "Будівлі",
    "Buildings"
  ],
  [
    "Виставки",
    "Exhibitions"
  ]
];
const points=[
  63,
  92,
  41
];
const unit=[
  " подій",
  " events"
];
function navigation(nav){
 function add(x,k){const b=button(x,()=>choose(k));b.dataset.index=k;nav.append(b)}
const history=[];const back=button(local('Повернутися','Go back'),()=>{if(history.length)choose(history.pop());draw();back.disabled=!history.length;if(back.disabled)links.querySelector("button").focus()});back.disabled=true;const links=element('div');function visit(k){history.push(current);back.disabled=false;choose(k);draw();links.querySelector('button').focus()}function draw(){links.replaceChildren();names().forEach((name,k)=>{if(k!==current)links.append(button('↗ '+name,()=>visit(k)))})}draw();nav.append(links,back)
}
function paintPanel(area,days,total){
const view=element('div');const records=[[local('Листи','Letters'),local('Рукописи','Manuscripts')],[local('Ратуша','Town hall'),local('Читальня','Reading room')],[local('Графіка','Graphics'),local('Афіші','Playbills')]][current];let page=0;function show(){view.replaceChildren(element('small','HT / 0'+(current+1)+' · '+(page+1)+'/2'),element('strong',records[page]),element('p',String(1910+current*13+page*4)))}show();area.append(view,button(local('Наступний запис','Next record'),()=>{page=1-page;show()}));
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
  box.append(button(local('За спаданням','Highest first'),()=>{values[0]*=-1;action()},values[0]<0));out.textContent=[0,1,2].sort((a,b)=>values[0]*(points[a]-points[b])).map(k=>item(k)+' '+points[k]).join(' / ');
  if(focus>=0)box.querySelectorAll('button,input,summary')[focus]?.focus({preventScroll:true});
}
render();
