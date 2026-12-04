import fs from 'node:fs';
import path from 'node:path';
import {load} from 'cheerio';
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
const groups=['academic-support','research-support','proofreading-formatting','presentations-translation','programming-software','network-engineering','cybersecurity-dfir','ai-data-analysis','iot-embedded','teacher-resources'];
const files=JSON.parse(fs.readFileSync('docs/audit-inventory.json','utf8')).filter(x=>x.url);
const images=fs.readdirSync('الصور الجديده/services').sort();
fs.mkdirSync('src/assets/services',{recursive:true});
images.forEach((f,i)=>fs.copyFileSync('الصور الجديده/services/'+f,'src/assets/services/'+groups[i]+'.webp'));
const copyFiles=(from,to)=>{fs.mkdirSync(to,{recursive:true});for(const name of fs.readdirSync(from))fs.copyFileSync(path.join(from,name),path.join(to,name))};
copyFiles('الصور الجديده/hero','src/assets/hero');
copyFiles('الصور الجديده/logos','public/brand');
copyFiles('assets/images','public/assets/images');
fs.rmSync('public/assets/images/manifest.json');
for(const f of ['assets/favicon.svg','BingSiteAuth.xml','googleda5388543b2d16d1.html']){fs.mkdirSync(path.dirname('public/'+f),{recursive:true});fs.copyFileSync(f,'public/'+f)}
const family={};groups.forEach(g=>{family[g]=g;const $=load(fs.readFileSync('services/'+g+'/index.html','utf8'));$('.article-content .service-card').each((_,el)=>{family[$(el).attr('href').split('/')[2]]=g})});
const cards={}; const pages=[];
for(const f of files){
 const $=load(fs.readFileSync(f.file,'utf8'));const main=$('main');const slug=f.url.split('/').filter(Boolean).at(-1);let hero=false;
 if(f.url==='/'){main.find('.hero').first().replaceWith('<div data-home-hero></div>');hero=true;}
 main.find('script, .service-icon, .card-arrow').remove();
 main.find('[style]').removeAttr('style');
 main.find('.tags-line').remove();
 main.find('a[href^="/research_sources/"]').each((_,el)=>{const official=$(el).closest('.uni-source-card').find('a[href^="https:"]').first().attr('href');if(official)$(el).attr('href',official).removeAttr('download').text('النسخة المنشورة لدى الجامعة');else $(el).parent().remove()});
 main.find('a.service-card').each((_,el)=>{const a=$(el),url=a.attr('href'),key='card-'+Object.keys(cards).length;cards[key]={title:a.find('h3').text(),description:a.find('p').text(),url,image:family[url?.split('/')[2]]||null};a.replaceWith(`<div data-service-card="${key}"></div>`)});
 if(f.url.startsWith('/services/')&&family[slug]) main.find('.page-hero-art').html(`<div data-service-image="${family[slug]}"></div>`);
 else if(f.url.startsWith('/services/')) main.find('.page-hero-art').remove();
 main.find('img').each((_,el)=>{const im=$(el);if(!im.attr('fetchpriority'))im.attr('loading','lazy');im.attr('decoding','async')});
 const toc=[];main.find('.article-content h2').each((i,el)=>{const id=$(el).attr('id')||'section-'+(i+1);$(el).attr('id',id);toc.push({id,title:$(el).text()})});
 if(f.url.startsWith('/guides/')&&toc.length)main.find('.article-content').prepend(`<nav class="toc" aria-label="محتويات الدليل"><strong>في هذا الدليل</strong><ol>${toc.map(x=>`<li><a href="#${x.id}">${x.title}</a></li>`).join('')}</ol></nav>`);
 const faqs=[];main.find('details').each((_,el)=>faqs.push({question:$(el).find('summary').text(),answer:$(el).find('p').text()}));
 const breadcrumbs=main.find('.crumbs a').map((_,e)=>({name:$(e).text(),url:$(e).attr('href')})).get();
 main.find('.crumbs').attr('role','navigation').attr('aria-label','مسار التصفح');
 const data={id:f.url==='/'?'home':f.url.replace(/^\/|\/$/g,''),url:f.url,title:$('title').text(),description:$('meta[name=description]').attr('content'),heading:hero?'خدمات أكاديمية وتقنية للطلاب والمعلمين في السعودية':main.find('h1').text(),html:main.html(),faqs,breadcrumbs};
 pages.push(data);
}
write('src/content/pages.json',JSON.stringify(pages,null,2));write('src/content/cards.json',JSON.stringify(cards,null,2));
write('docs/IMAGE_MAPPING.md','# ربط الصور\n\n'+groups.map((g,i)=>`- ${images[i]} → /services/${g}/ → src/assets/services/${g}.webp`).join('\n')+'\n\nصورتا hero للوضعين، الشعاران كاملان دون قص. التخصصات الفرعية ترث صورة مجالها. لا صور مجالات رئيسية مفقودة. الصور الأصلية محفوظة.');
console.log('Migrated',pages.length,'pages and',Object.keys(cards).length,'cards');
