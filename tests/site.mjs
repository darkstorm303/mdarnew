import fs from 'node:fs';
import path from 'node:path';
import {load} from 'cheerio';
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));
const errors=[];const titles=new Set(),descriptions=new Set();let linkCount=0,imageCount=0;
const resolve=p=>path.join('dist',decodeURIComponent(p),p.endsWith('/')?'index.html':'');
for(const page of pages){
 const file=resolve(page.url);if(!fs.existsSync(file)){errors.push('missing page '+page.url);continue}
 const $=load(fs.readFileSync(file,'utf8'));const title=$('title').text(),desc=$('meta[name=description]').attr('content');
 if(!title||titles.has(title))errors.push('duplicate/missing title '+page.url);titles.add(title);
 if(!desc||descriptions.has(desc))errors.push('duplicate/missing description '+page.url);descriptions.add(desc);
 if($('h1').length!==1)errors.push('H1 count '+page.url+' '+$('h1').length);
 if($('link[rel=canonical]').attr('href')!=='https://mdaralenjaz.vercel.app'+page.url)errors.push('canonical '+page.url);
 if(page.url!=='/404.html'&&$('meta[name=robots]').attr('content')?.includes('noindex'))errors.push('noindex '+page.url);
 $('script[type="application/ld+json"]').each((_,el)=>{try{const data=JSON.parse($(el).html());if(!data['@graph'])errors.push('schema graph '+page.url)}catch{errors.push('invalid schema '+page.url)}});
 $('a[href]').each((_,el)=>{linkCount++;const href=$(el).attr('href');if(href.startsWith('/')){const [p,hash]=href.split('#');const dest=resolve(p||page.url);if(!fs.existsSync(dest))errors.push('broken link '+page.url+' -> '+href);else if(hash&&p!==page.url){const d=load(fs.readFileSync(dest,'utf8'));if(!d('[id]').toArray().some(e=>d(e).attr('id')===hash))errors.push('broken fragment '+href)}}if(href.startsWith('#')&&!$('[id]').toArray().some(e=>$(e).attr('id')===href.slice(1)))errors.push('broken fragment '+page.url+href);if(href.includes('wa.me/')&&!href.includes('wa.me/966533409865'))errors.push('WhatsApp '+href)});
 $('img').each((_,el)=>{const im=$(el),src=im.attr('src');if(!src)return;imageCount++;if(im.attr('alt')===undefined)errors.push('missing alt '+page.url);if(src.startsWith('/')&&!fs.existsSync(resolve(src)))errors.push('missing image '+src);if(!im.attr('width')||!im.attr('height'))errors.push('missing dimensions '+page.url+' '+src)});
}
const sitemap=fs.readFileSync('dist/sitemap-0.xml','utf8');for(const p of pages.filter(p=>p.url!=='/404.html'))if(!sitemap.includes('https://mdaralenjaz.vercel.app'+p.url+'<'))errors.push('sitemap missing '+p.url);
for(const prohibited of ['research_sources','.local-backup','assets/images/manifest.json'])if(fs.existsSync('dist/'+prohibited))errors.push('private file published '+prohibited);
for(const f of ['robots.txt','sitemap.xml','BingSiteAuth.xml','googleda5388543b2d16d1.html'])if(!fs.existsSync('dist/'+f))errors.push('missing '+f);
const result={pages:pages.length,links:linkCount,images:imageCount,errors:[...new Set(errors)]};fs.writeFileSync('docs/static-test-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(errors.length)process.exitCode=1;
