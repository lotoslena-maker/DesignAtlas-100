const el = id => document.getElementById(id);
const root = document.documentElement;
let en = false;
const t = (uk,eng) => en ? eng : uk;
function theme(value) {
  if (!['light','dark'].includes(value)) return;
  root.dataset.theme = value;
  el('theme').textContent = value === 'dark' ? t('Світла','Light') : t('Темна','Dark');
  if (parent !== window && location.origin !== 'null')
    parent.postMessage({type:'designatlas:theme-state',theme:value},location.origin);
}
window.addEventListener('message',e=>{
  if(parent===window || e.source!==parent || e.origin!==location.origin)return;
  if(e.data?.type==='designatlas:theme-set')theme(e.data.theme);
  if(e.data?.type==='designatlas:theme-query')theme(root.dataset.theme);
});
function translate(){
  root.lang = t('uk','en');
  document.querySelectorAll('[data-en]').forEach(node=>{
    node.dataset.uk ??= node.textContent;
    node.textContent = t(node.dataset.uk,node.dataset.en);
  });
  document.title = document.querySelector('h1').textContent;
  el('language').textContent = t('EN','UA');
  theme(root.dataset.theme);
  render();
}
el('theme').onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark');
el('language').onclick=()=>{en=!en;translate()};
const channels = [[8000,4800,1200,600],[2400,1800,800,600],[5600,2100,400,120]];
function funnel(){
  const index=el('source').selectedIndex;
  return index ? channels[index-1] : channels[0].map((_,i)=>channels.reduce((sum,row)=>sum+row[i],0));
}
function project(){
  const [, ,checkouts,actual]=funnel();
  const orders=Math.round(checkouts*el('rate').valueAsNumber/100);
  const change=orders-actual;
  el('percent').textContent=el('rate').value+'%';
  el('orders').textContent=String(orders);
  el('delta').textContent=(change>0?'+':'')+change+t(' до факту',' vs actual');
}
function reset(){
  const [, ,checkouts,actual]=funnel();
  el('rate').value=100*actual/checkouts;
  project();
}
function node(tag,text){
  const element=document.createElement(tag);
  element.textContent=text;
  return element;
}
function render(){
  const values=funnel();
  const stages=t(['Візити','Перегляди товару','Оформлення','Покупки'],['Visits','Product views','Checkouts','Purchases']);
  el('flow').replaceChildren();
  el('loss').replaceChildren();
  values.forEach((n,i)=>{
    const card=node('div','');
    card.className='step';
    const shape=node('i','');
    shape.setAttribute('aria-hidden','true');
    const next=values[i+1]??n;
    shape.style.setProperty('--start',100*(1-n/values[0])+'%');
    shape.style.setProperty('--drop',100*(1-next/values[0])+'%');
    shape.style.setProperty('--share',100*n/values[0]+'%');
    card.append(node('span',stages[i]),node('b',n.toLocaleString(root.lang)),shape);
    el('flow').append(card);
    if(!i)return;
    const row=node('p',stages[i-1]+' → '+stages[i]);
    row.append(node('b',(1-n/values[i-1]).toLocaleString(root.lang,{style:'percent',maximumFractionDigits:1})));
    el('loss').append(row);
  });
  project();
}
el('rate').oninput=project;
el('reset').onclick=reset;
el('source').onchange=()=>{reset();render()};
reset();
translate();
