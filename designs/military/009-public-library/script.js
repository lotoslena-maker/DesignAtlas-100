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
const volumes=[
  [0,'Дорога освітянки','An educator’s path','O. Lis',true],
  [1,'Місто і пам’ять','City and memory','T. Hai',false],
  [2,'Листя у вікні','Leaves in the window','S. Lev',true],
  [0,'Капітан читальні','Captain of the stacks','M. Sokil',true],
  [1,'Про силу діалогу','On dialogue','A. Moroz',true],
  [2,'Перший сніг','First snow','D. Sad',false]
];
const slip=new Set();
function render(){
  const genre=el('genre').value;
  el('books').replaceChildren();
  el('picks').replaceChildren();
  el('empty').disabled=!slip.size;
  el('total').textContent=slip.size+' / 3';
  volumes.forEach(([g,uk,eng,author,onShelf],i)=>{
    const title=t(uk,eng);
    const picked=slip.has(i);
    function action(remove){
      const b=document.createElement('button');
      b.id=(remove?'drop':'book')+i;
      b.textContent=remove?t('Зняти','Drop'):!onShelf?t('Видано','On loan'):picked?t('Додано','Added'):t('Додати','Add');
      b.setAttribute('aria-label',b.textContent+' · '+title);
      if(!remove)b.setAttribute('aria-pressed',String(picked));
      b.disabled=!onShelf || (!picked && slip.size>=3);
      b.onclick=()=>{
        if(picked)slip.delete(i);else slip.add(i);
        render();
        (el(b.id)||el('book'+i)||el('picks').querySelector('button')||el('genre')).focus({preventScroll:true});
      };
      return b;
    }
    if(picked){
      const entry=document.createElement('li');
      entry.append(title,action(true));
      el('picks').append(entry);
    }
    if((genre!=='all' && +genre!==g)||(el('available').checked&&!onShelf))return;
    const row=document.createElement('li');
    const spine=document.createElement('i');
    spine.style.setProperty('--angle',(i*35)+'deg');
    const name=document.createElement('span');
    const sub=document.createElement('small');
    sub.textContent=author+' / A–0'+(i+1);
    name.append(title,sub);
    row.append(spine,name,action(false));
    el('books').append(row);
  });
}
el('genre').onchange=render;
el('available').onchange=render;
el('empty').onclick=()=>{slip.clear();render();el('genre').focus()};
translate();
