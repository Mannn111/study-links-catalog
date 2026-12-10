'use strict';
const by=id=>document.getElementById(id);
const mk=(tag,text,klass)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(klass)el.className=klass;return el;};
const safe=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!/token|signature|x-amz-|password|access_key|session=|auth=/i.test(u.href)?u.href:null;}catch{return null;}};
const link=(v,klass)=>{const dest=safe(v.url);if(!dest)return null;const el=mk('a',v.label,klass);el.href=dest;el.target='_blank';el.rel='noopener noreferrer';return el;};
async function load(file){
 if(!file)return;
 try{
  if(file.size>2_000_000)throw Error('size');
  const d=JSON.parse(await file.text());
  const okLink=x=>!!x&&typeof x.label==='string'&&typeof x.url==='string'&&!!safe(x.url);
  if(!Array.isArray(d.lessons)||!Array.isArray(d.resources)||!d.resources.every(okLink)||!d.lessons.every(v=>v&&['title','month','date'].every(k=>typeof v[k]==='string')&&Array.isArray(v.links)&&v.links.every(okLink)))throw Error('shape');
  by('status').textContent='Файл открыт.';by('catalog').hidden=false;by('month').replaceChildren(new Option('Все месяцы',''));by('resources').replaceChildren();
  for(const name of new Set(d.lessons.map(v=>v.month))){const el=mk('option',name);el.value=name;by('month').append(el);}
  for(const v of d.resources){const a=link(v,'resource');if(a)by('resources').append(a);}
  by('coverage').textContent=d.coverage||'';
  const norm=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е');
  const paint=()=>{
   const q=norm(by('search').value.trim());const m=by('month').value;
   const rows=d.lessons.filter(v=>(!m||v.month===m)&&norm([v.title,v.date,...v.links.map(i=>i.label)].join(' ')).includes(q));
   by('count').textContent=rows.length+' из '+d.lessons.length+' тем';
   by('list').replaceChildren();let last='';
   for(const v of rows){
    if(last!==v.month){by('list').append(mk('h2',v.month));last=v.month;}
    const block=mk('article',null,'card'), heading=mk('header'), links=mk('div',null,'links');
    heading.append(mk('h3',v.title),mk('span',v.date,'date'));block.append(heading);
    for(const x of v.links){const a=link(x,'chip');if(a)links.append(a);}
    block.append(links);if(v.note)block.append(mk('p',v.note,'mini'));
    by('list').append(block);
   }
   if(!rows.length)by('list').append(mk('p','Ничего не нашлось. Проверь запрос или сбрось месяц.','empty'));
  };
  by('search').oninput=paint;by('month').onchange=paint;paint();
 }catch{by('status').textContent='Не удалось открыть файл. Выбери catalog.json из закрытого репозитория.';}
}
by('import').addEventListener('change',e=>load(e.target.files[0]));
