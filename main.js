'use strict';
const by=id=>document.getElementById(id);
const mk=(tag,text,klass)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(klass)el.className=klass;return el;};
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const safe=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!/token|signature|x-amz-|password|access_key|session=|auth=/i.test(u.href)?u.href:null;}catch{return null;}};
const link=(v,klass)=>{const dest=safe(v.url);if(!dest)return null;const el=mk('a',v.label,klass);el.href=dest;el.target='_blank';el.rel='noopener noreferrer';return el;};
async function init(){
 const keyText=location.hash.slice(1);
 if(!/^[A-Za-z0-9_-]{43}$/.test(keyText)){by('status').textContent='Каталог закрыт. Открой личную ссылку, которую получил в чате.';return;}
 try{
  const data=await fetch('./catalog.enc.json',{cache:'no-store',credentials:'omit'});
  if(!data.ok)throw Error('fetch');const {iv,payload}=await data.json();
  const key=await crypto.subtle.importKey('raw',from64(keyText),'AES-GCM',false,['decrypt']);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(iv)},key,from64(payload));
  const d=JSON.parse(new TextDecoder().decode(plain));
  if(!Array.isArray(d.lessons)||!Array.isArray(d.resources))throw Error('shape');
  by('status').hidden=true;by('catalog').hidden=false;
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
  by('search').addEventListener('input',paint);by('month').addEventListener('change',paint);paint();
 }catch{by('status').textContent='Не удалось открыть каталог. Попробуй ещё раз открыть личную ссылку из чата.';}
}
init();
