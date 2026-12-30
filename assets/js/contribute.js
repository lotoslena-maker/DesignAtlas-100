'use strict';
const form = document.querySelector('#draft');
const submit = form.querySelector('button');
const result = document.querySelector('#result');
const fields = [
  ['id','Номер (від трьох цифр)','ID (3+ digits)','[0-9]{3,}'],
  ['slug','Назва теки латиницею','Folder slug','[a-z0-9]+(-[a-z0-9]+)*'],
  ['category','Категорія','Category'],['subcategory','Підкатегорія','Subcategory'],
  ['nameUk','Українська назва','Ukrainian name'],['name','Англійська назва','English name'],
  ['uk','Опис українською','Ukrainian description'],['en','Опис англійською','English description'],
  ['country','Країна','Country'],['style','Стиль','Style'],
  ['author','Автор або псевдонім','Author or alias'],['license','Ліцензія або стан прав','License or rights status'],
  ['composition','Чим відрізняється композиція?','How does the composition differ?'],
  ['typography','Чим відрізняється типографіка?','How does the typography differ?'],
  ['navigation','Чим відрізняється навігація?','How does navigation differ?'],
  ['components','Чим відрізняються компоненти?','How do components differ?'],
  ['interaction','Чим відрізняється взаємодія?','How does interaction differ?']
];
const controls = {};
let language = 'uk', categories = [], occupied = new Set();
try { if(JSON.parse(localStorage.getItem('atlas-language'))==='en')language='en'; } catch {}
const t = (uk,en)=>language==='uk'?uk:en;
for (const [key,,,pattern] of fields) {
  const label = document.createElement('label');
  const control = document.createElement(['category','subcategory'].includes(key)?'select':'input');
  control.name=key;
  control.required=key!=='subcategory';
  if(pattern)control.pattern=pattern;
  if(control.tagName==='INPUT')control.maxLength=key==='slug'?70:key==='id'?30:500;
  controls[key]=control;
  label.append(document.createElement('span'),control);
  form.insertBefore(label,submit);
}
function options(select,rows,empty=false) {
  const old=select.value;
  select.replaceChildren();
  if(empty)select.add(new Option(t('Без підкатегорії','No subcategory'),''));
  for(const c of rows)select.add(new Option(c.name[language],c.id));
  if(rows.some(c=>c.id===old))select.value=old;
}
function subcategories(){
  options(controls.subcategory,categories.find(c=>c.id===controls.category.value)?.children||[],true);
}
controls.category.onchange=subcategories;
function paint(){
  document.documentElement.lang=language;
  document.querySelector('#language').textContent=t('EN','UA');
  document.title=document.querySelector('h1').textContent=t('Додати дизайн','Contribute a design');
  document.querySelector('#intro').textContent=t('Створіть локальну чернетку кандидата. Порівняйте його з найближчим дизайном каталогу. Форма не надсилає дані на сервер.','Create a local candidate draft. Compare it with the closest catalog design. The form sends no data to a server.');
  document.querySelector('h2').textContent=t('Підготовка до рецензії','Preparing for review');
  document.querySelector('#next').textContent=t('Додайте файл у теку дизайну разом із демо, прев’ю, паспортом і джерелами. Перед публікацією потрібні тести та рецензія.','Place the file in the design folder with the demo, preview, passport and sources. Test and review before publishing.');
  for(const [key,uk,en] of fields)controls[key].previousElementSibling.textContent=t(uk,en);
  submit.textContent=t('Завантажити metadata.json','Download metadata.json');
  options(controls.category,categories);
  subcategories();
}
document.querySelector('#language').onclick=()=>{
  language=t('en','uk');
  try{localStorage.setItem('atlas-language',JSON.stringify(language));}catch{}
  paint();
};
form.oninput=()=>{result.textContent=''};
form.onsubmit=e=>{
  e.preventDefault();
  if(submit.disabled)return;
  const data=Object.fromEntries(fields.map(([key])=>[key,controls[key].value.trim()]));
  for(const [key] of fields)if(controls[key].required && !data[key]){
    controls[key].focus();
    result.textContent=t('Заповніть поле.','Fill out this field.');
    return;
  }
  if(!BigInt(data.id)||occupied.has(BigInt(data.id))){
    result.textContent=t('Номер зайнятий або дорівнює нулю.','ID is taken or zero.');
    controls.id.focus();
    return;
  }
  const {uk,en,composition,typography,navigation,components,interaction,...info}=data;
  const base='designs/'+info.category+'/'+info.id+'-'+info.slug+'/';
  const draft={...info,status:'candidate',version:'0.1.0',languages:['uk','en'],description:{uk,en},
    uniqueness:{composition,typography,navigation,components,interaction},
    entry:base+'index.html',preview:base+'preview.svg',passport:base+'DESIGN.md'};
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+'\n'],{type:'application/json'}));
  link.download='metadata.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  result.textContent=base+link.download;
};
paint();
Promise.all(['categories','designs'].map(async file=>{
  const response=await fetch('catalog/'+file+'.json');
  if(!response.ok)throw Error();
  return response.json();
})).then(([cats,designs])=>{
  categories=cats;
  occupied=new Set(designs.map(d=>BigInt(d.id)));
  let next=1n;
  for(const id of occupied)if(id>=next)next=id+1n;
  if(!controls.id.value)controls.id.value=String(next).padStart(3,'0');
  paint();
  submit.disabled=false;
}).catch(()=>result.textContent=t('Не вдалося прочитати каталог.','Could not read the catalog.'));
