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
const books=[
  ['Листи','Letters','Щоранку море залишало під дверима сіль. Я змітала її в маленький конверт і раз на місяць відсилала сестрі в гори. У березні вона відповіла жменею снігу.',
  'Each morning the sea left salt under the door. I swept it into a small envelope and once a month sent it to my sister in the mountains. In March she replied with a handful of snow.',
  'Що може зберегти лист, коли сніг розтане?','What can a letter keep once the snow melts?'],
  ['Оповідання','Short story','На даху бібліотеки росла одна яблуня. Ніхто не знав, хто її посадив, аж поки з першого стиглого яблука не випала читацька картка.',
  'A single apple tree grew on the library roof. No one knew who planted it until a library card fell from its first ripe apple.',
  'Кому належить картка?','Whose name is on the card?'],
  ['Мініатюра','Vignette','Останній трамвай зупинився біля старого вокзалу. Водійка вимкнула світло. На склі проступили назви всіх вулиць, яких уже немає.',
  'The last tram stopped by the old station. The driver switched off the lights. On the glass appeared the names of all the streets that no longer exist.',
  'Яку зупинку ви б повернули?','Which stop would you bring back?']
];
const covers=[...document.querySelectorAll('#shelf button')];
let current=0, chosen=-1;
function render(){
  const row=books[current],k=Number(en);
  covers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  el('edition').textContent='0'+(current+1)+' / '+row[k];
  el('title').textContent=covers[current].textContent;
  el('sample').textContent=row[2+k];
  el('question').textContent=row[4+k];
  el('more').setAttribute('aria-expanded',String(!el('question').hidden));
  el('vote').setAttribute('aria-pressed',String(chosen===current));
  el('vote').textContent=chosen===current?t('Відкликати голос','Withdraw vote'):t('Голосувати','Vote');
  el('selection').textContent=chosen<0?t('Голос вільний','No vote yet'):t('Ваш вибір · ','Your vote · ')+covers[chosen].textContent;
}
covers.forEach((b,i)=>b.onclick=()=>{current=i;el('question').hidden=true;render()});
el('vote').onclick=()=>{chosen=chosen===current?-1:current;render()};
el('more').onclick=()=>{el('question').hidden=!el('question').hidden;render()};
translate();
