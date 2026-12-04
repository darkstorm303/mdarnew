const root=document.documentElement;
const theme=document.querySelector<HTMLButtonElement>('#theme-toggle');
function syncTheme(){const dark=root.dataset.theme==='dark';theme?.setAttribute('aria-pressed',String(dark));if(theme){theme.textContent=dark?'الوضع الفاتح':'الوضع الداكن';theme.setAttribute('aria-label',theme.textContent)}}
syncTheme();theme?.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('madar-theme',root.dataset.theme)}catch{}syncTheme()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',e=>{try{if(localStorage.getItem('madar-theme'))return}catch{}root.dataset.theme=e.matches?'dark':'light';syncTheme()});
const toggle=document.querySelector<HTMLButtonElement>('#menu-toggle');const menu=document.querySelector<HTMLElement>('#mobile-menu');
function closeMenu(){if(menu)menu.hidden=true;toggle?.setAttribute('aria-expanded','false')}
toggle?.addEventListener('click',()=>{if(menu){menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu&&!menu.hidden){closeMenu();toggle?.focus()}});
const dialog=document.querySelector<HTMLDialogElement>('#image-dialog');let trigger:HTMLElement|null=null;
document.querySelectorAll<HTMLButtonElement>('.gallery-item').forEach(el=>el.addEventListener('click',()=>{const im=dialog?.querySelector('img');if(im&&el.dataset.full){trigger=el;im.src=el.dataset.full;im.alt=el.querySelector('img')?.alt||'صورة المشروع';dialog?.showModal()}}));
document.querySelector('#close-image')?.addEventListener('click',()=>dialog?.close());dialog?.addEventListener('close',()=>trigger?.focus());
document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));document.querySelectorAll<HTMLElement>('[data-cat]').forEach(c=>c.hidden=btn.dataset.filter!=='all'&&c.dataset.cat!==btn.dataset.filter)}));
const search=document.querySelector<HTMLInputElement>('#uni-search');let kind='الكل';
function filterUniversities(){let count=0;document.querySelectorAll<HTMLElement>('.uni-card').forEach(c=>{c.hidden=!(kind==='الكل'||c.dataset.kind===kind)||!c.textContent?.includes(search?.value||'');if(!c.hidden)count++});const label=document.querySelector('#uni-result-count');if(label)label.textContent=String(count);const empty=document.querySelector<HTMLElement>('.uni-empty');if(empty)empty.hidden=count>0}
search?.addEventListener('input',filterUniversities);
document.querySelectorAll<HTMLButtonElement>('[data-uni-filter]').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.uniFilter||'الكل';document.querySelectorAll('[data-uni-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filterUniversities()}));
