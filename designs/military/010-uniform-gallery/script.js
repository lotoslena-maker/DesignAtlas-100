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
const textiles=[
  ['#315448','Щільна вовна тримає форму плечей. Діагональний рубчик підкреслює крій.','Dense wool holds the shoulder line. Diagonal ribs outline the cut.'],
  ['#9e6646','Літній варіант. На лляному полотні помітне пряме переплетення.','The summer version shows linen’s plain weave.'],
  ['#613760','Темний шовк із тонкими смугами для вечірнього прийому.','Fine stripes run down dark silk for an evening reception.']
];
const views={
  full:['0 0 400 440','Приталений силует і один ряд ґудзиків.','Fitted silhouette with a single row of buttons.'],
  collar:['88 17 220 242','Кант повторює ламану лінію лацкана.','Piping traces the notched lapel.'],
  cuff:['0 302 96 106','Дві паралельні стрічки обрамляють край рукава.','Two parallel ribbons frame the sleeve edge.']
};
const swatches=[...el('swatches').children];
let textile=0;
function render(){
  const view=views[el('detail').value];
  el('coat').setAttribute('viewBox',view[0]);
  el('coat').style.setProperty('--fabric',textiles[textile][0]);
  el('weave').setAttribute('patternTransform','rotate('+[0,45,135][textile]+')');
  swatches.forEach((b,i)=>b.setAttribute('aria-pressed',i===textile));
  el('notes').textContent=textiles[textile][1+Number(en)];
  el('description').textContent=view[1+Number(en)];
  el('caption').textContent='X–0'+(textile+1)+' / '+swatches[textile].textContent;
}
swatches.forEach((b,i)=>{
  b.style.setProperty('--swatch',textiles[i][0]);
  b.onclick=()=>{textile=i;render()};
});
el('detail').onchange=render;
translate();
