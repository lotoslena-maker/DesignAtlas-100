"""Generate review candidates. Existing directories are never overwritten."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]

def read(name):
    return (HERE/name).read_text(encoding="utf8")

def rows(name):
    return [line.split('|', 1 if name in ('actions','panels') else -1) for line in read(name+'.txt').splitlines()]

def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2)

def artwork(kind):
    shapes = [
        '<ellipse rx="145" ry="42"/>','<rect x="-93" y="-93" width="186" height="186"/>',
        '<path d="M0 -155L120 70H-120Z"/>','<circle cx="67" r="76"/>',
        '<path d="M-142 0Q0 -245 142 0T-142 0"/>','<path d="M-135 0H135M0 -135V135"/>',
        '<path d="M-100 -96V100H90V-30H-36V38H24"/>','<ellipse cy="80" rx="24" ry="70"/>',
        '<path d="M0 -150L55 0L0 150L-55 0Z"/>','<path d="M-105 -105L105 105V-105Z"/>',
        '<circle cy="-110" r="40"/><circle r="64"/>']
    return '<svg viewBox="-165 -165 330 330" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4">'+''.join(
        f'<g transform="rotate({k*(13+kind)}) scale({1-k*.046})">{shapes[kind]}</g>' for k in range(12))+'</svg>'

def create(record):
    first,uk,topics=record
    code,en=first.split(' ',1)
    num=int(code)
    ident=code.zfill(3)
    slug=en.lower().replace(' ','-')
    cat,units=next((c,u) for limit,c,u in [
        (40,'military',[' подій',' events']),(55,'analytics',[' балів',' pts']),
        (70,'science',[' зразків',' samples']),(80,'education',[' занять',' classes']),
        (90,'patriotic',[' робіт',' works']),(100,'family',[' фото',' photos'])] if num<=limit)
    folder=Path('designs')/cat/(ident+'-'+slug)
    dest=ROOT/folder
    dest.mkdir(parents=True)
    def write(name,data):
        (dest/name).write_text(data.strip()+'\n',encoding='utf8')
    a,b=divmod(num,11)
    layout,nav,task,art,font,edge,color=[(b+a*k)%11 for k in range(7)]
    panel,body=rows('panels')[(b+a*7)%11]
    if num==4:
        panel,body=rows('panels')[0]
    if num==48:
        panel,body=rows('panels')[1]
    mobile,order,rules=rows('mobile')[(b+a*8)%11]
    if num==31:
        panel,body=rows('panels')[11]
    mobile_override={6:11,13:12,23:13,37:11}
    if num in mobile_override:
        mobile,order,rules=rows('mobile')[mobile_override[num]]
    style,grid,extra=rows('layouts')[layout]
    control,navjs=rows('nav')[nav]
    workflows={6:11,13:12,17:15,18:15,25:13,27:12,31:12,32:14,42:11,51:11,55:2,82:11}
    if num in workflows:
        control,navjs=rows('nav')[workflows[num]]
    feature,action=rows('actions')[task]
    for line in read('special.txt').splitlines():
        key,name,code_js=line.split('|',2)
        if int(key)==num:
            feature,action=name,code_js
    family=['Georgia','Arial','monospace','system-ui','serif','Arial','Georgia','monospace','system-ui','serif','Arial'][font]
    fontcss=['font-style:italic','font-weight:900','letter-spacing:-.08em','font-weight:300','text-transform:uppercase','font-weight:400','letter-spacing:.02em','text-transform:uppercase','font-style:italic','font-weight:400','text-transform:uppercase'][font]
    corners=['0','6px','18px','42px','0 32px','20px 0','3px','10px 30px','40px 5px','15%','12px'][edge]
    paper,accent=['fff4da 953421','f4f4ff 3838ab','e7f6ef 065744','ffecec 941449','eef3fe 004897','faf4eb 684221','f2edfc 5f2186','f6ffcd 364908','fffaf2 b62c00','def9fa 035464','f7f7f7 252525'][color].split()
    palette=['#'+paper,'#181921','#'+accent]
    tokens=dict(zip(['paper','ink','accent'],palette),edge=corners)
    write('tokens.json',dump(tokens))
    css=':root{'+''.join(f'--{k}:{v};' for k,v in tokens.items())+'}\n'+read('base.css')
    css+=f'h1{{font-family:{family};{fontcss}}}\n@media(min-width:960px){{main{{grid-template-areas:{grid}}}{extra}}}\n'
    css+='@media(max-width:959px){main{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "n" "f" "a" "s"}header strong{width:100%}}'
    css=css.replace('"t" "n" "f" "a" "s"', ' '.join('"'+x+'"' for x in order.split()))
    css+='\n'+read('modules.css')+'\n@media(max-width:959px){'+rules+'}'
    direction=read('directions.css').split('/* ')[art+1]
    css+='\n/* '+direction
    css+='\nheader button:focus-visible{outline-color:currentColor;outline-offset:-5px}\n'
    write('style.css',css)
    pairs=topics.split()
    labels=list(zip(pairs[1::2],pairs[::2]))
    assert len(labels)==3
    points=[16+(num*17+k*29)%80 for k in range(3)]
    js='"use strict";\n'+''.join(f'const {k}={dump(v)};\n' for k,v in dict(title=[uk,en],labels=labels,points=points,unit=units).items())
    js+='function navigation(nav){\n function add(x,k){const b=button(x,()=>choose(k));b.dataset.index=k;nav.append(b)}\n'+navjs+'\n}\n'
    js+='function paintPanel(area,days,total){\n'+body+'\n}\n'
    write('script.js',js+read('runtime.js').replace('// ACTION',action))
    svg=artwork(art)
    write('index.html',f'''<!doctype html>
<html lang="uk" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{uk}</title><link rel="stylesheet" href="style.css"><script defer src="script.js"></script></head>
<body><header><strong>{ident} / {en.upper()}</strong><button id="language">EN</button><button id="theme">Темна</button></header>
<main><h1 id="title">{uk}</h1><nav id="nav"></nav>
<figure><div id="art">{svg}</div><div id="panel" class="{panel}"></div></figure>
<article aria-live="polite"><h2 id="subject"></h2><div id="score"></div><div id="meter"></div></article>
<section><div id="task"></div><output id="result"></output></section></main>
<footer id="note"></footer></body></html>''')
    write('preview.svg',f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
<rect width="800" height="450" fill="#{paper}"/><g fill="#181921" font-family="{family}">
<text x="36" y="64" font-size="24">{ident} / {style}</text>
<text x="36" y="232" font-size="40">{en}</text>
<text x="36" y="398" font-size="22">{control} · {feature}</text></g>
<g transform="translate(454 55)" color="#{accent}">{svg.replace('<svg ','<svg width="330" height="330" ')}</g></svg>''')
    traits=dict(composition=style,typography=family+' '+fontcss,navigation=control,interaction=feature,illustration=art,components=panel,responsive=mobile,style=direction.split(" */")[0])
    desc=dict(uk=uk+' · '+' / '.join(x[0] for x in labels),en=en+' · '+' / '.join(x[1] for x in labels))
    meta=dict(id=ident,slug=slug,name=en,nameUk=uk,category=cat,subcategory='',country='International',style=style,status='candidate',version='0.2.0',author='DesignAtlas 100',license='Original, owner approval pending',description=desc,languages=['uk','en'],features=[feature,control,'theme-toggle','language-toggle'],entry=str(folder/'index.html'),preview=str(folder/'preview.svg'),passport=str(folder/'DESIGN.md'),palette=palette,uniqueness=traits)
    write('metadata.json',dump(meta))
    write('DESIGN.md',f'# {ident} · {uk} / {en}\n\n'+desc['en']+'\n\n'+'\n'.join(f'- {k}: {v}' for k,v in traits.items())+'\n\nShared collection runtime. Independent review pending.')
    write('AI_PROMPT.md',f'Explore {en} with {style} composition, {control} navigation and a {feature} tool. Use original artwork and fictional data.')
    write('SOURCES.md',f'{ident} · DesignAtlas original procedural SVG and code from scripts/collection. Fictional {units[1].strip()} counts. No external assets. Rights pending owner confirmation.')
    write('README.md',f'# {en}\n\nServe index.html over local HTTP. Try {control} and {feature} in both languages. State resets on reload.')

if __name__=='__main__':
    for record in rows('topics'):
        if not sys.argv[1:] or record[0].split()[0] in sys.argv[1:]:
            create(record)
