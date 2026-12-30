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
const mail = [
  [1924,'Олена Коваль','Olena Koval','Львів','Lviv','Про нову читальню','A new reading room',
   'Любий брате, сьогодні ми відчинили двері читальні. З вікна видно липи, а на довгому столі вже чекають на курсантів перші дванадцять книжок.',
   'Dear brother, we opened the reading room today. The windows overlook the lindens. Twelve books already await the cadets on the long table.',
   'На звороті олівцем накреслено план залу з двома вікнами.','A pencil sketch of the hall shows two windows.'],
  [1931,'Павло Гай','Pavlo Hai','Одеса','Odesa','Морська пошта','Sea mail',
   'Передайте бібліотекарці мою подяку за атлас. Щовечора ми читаємо вголос назви далеких островів і вчимося креслити берегову лінію.',
   'Please thank the librarian for the atlas. Each evening we read the names of distant islands aloud and practise drawing their coasts.',
   'Слід від поштової марки й номер читацького квитка 17.','A missing stamp left a mark beside library card number 17.'],
  [1958,'Ірина Ліс','Iryna Lis','Київ','Kyiv','Партитури','Sheet music',
   'До річниці академії хор готує три нові твори. Ноти переписуємо по черзі, бо маємо лише один примірник.',
   'The choir is preparing three pieces for the academy anniversary. We take turns copying the music from our only score.',
   'Відбиток печатки хорового гуртка.','Imprint of the choir society seal.'],
  [1972,'Марко Рій','Marko Rii','Львів','Lviv','Повернення','Homecoming',
   'Повернувся до читальні вже викладачем. Тепер тут сотні видань, але довгий стіл і досі стоїть біля вікна.',
   'I returned to the reading room as a teacher. There are hundreds of volumes now, but the long table still stands by the window.',
   'Примітка архіваріуса про передачу до фонду 07.','An archivist notes the transfer to collection 07.']
];
let selected=0, reverse=false;
function render(){
  const q=el('search').value.trim().toLowerCase();
  const hits=mail.map((_,i)=>i).filter(i=>mail[i].slice(0,5).join(' ').toLowerCase().includes(q));
  if(!hits.includes(selected)){selected=hits[0];reverse=false}
  el('count').textContent=t('Знайдено · ','Matches · ')+hits.length;
  el('letters').replaceChildren(...hits.map(i=>{
    const button=document.createElement('button');
    const name=document.createElement('strong');
    name.textContent=mail[i][1+Number(en)];
    button.append(String(mail[i][0]),name);
    button.setAttribute('aria-pressed',String(selected===i));
    button.onclick=()=>{selected=i;reverse=false;render();el('letters').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
    return button;
  }));
  el('page').hidden=!hits.length;
  if(!hits.length)return;
  const row=mail[selected], k=Number(en);
  el('ref').textContent='07 / '+String(selected+1).padStart(3,'0');
  el('date').textContent=row[3+k]+' · '+row[0];
  el('subject').textContent=reverse?t('Архівна примітка','Archive note'):row[5+k];
  el('body').textContent=row[(reverse?9:7)+k];
  el('from').textContent=row[1+k];
  el('back').textContent=reverse?t('До листа ↻','Read letter ↻'):t('Зворот ↻','Reverse side ↻');
}
el('search').oninput=render;
el('back').onclick=()=>{reverse=!reverse;render()};
el('zoom').onclick=()=>el('zoom').setAttribute('aria-pressed',document.querySelector('.paper').classList.toggle('large'));
translate();
