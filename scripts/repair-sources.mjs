import fs from 'node:fs';
import {load} from 'cheerio';
const results=JSON.parse(fs.readFileSync('docs/external-link-results.json','utf8'));
const replacements=new Map([
['https://developer.android.com/privacy-and-security','https://developer.android.com/privacy-and-security/security-tips'],
['https://support.google.com/docs/topic/9055404','https://support.google.com/docs/answer/2763168?hl=ar'],
['https://www.kau.edu.sa/Home.aspx','https://www.kau.edu.sa/'],
['https://www.pnu.edu.sa/ar/Pages/home.aspx','https://pnu.edu.sa/ar/'],
]);
const pnuOld=results.find(x=>x.status===404&&x.url.includes('/Documents/1445/'))?.url;
if(pnuOld)replacements.set(pnuOld,'https://pnu.edu.sa/ar/Deanship/postgraduate/Lists/Guidelines/Attachments/5/'+encodeURIComponent('الدليل الإرشادي  لطالبــةالدراسات العليا ١٤٤٥هـ ٣٠-٨-٢٠٢٤م.pdf'));
const umOld=results.find(x=>x.status===404&&x.url.includes('um.edu.sa'))?.url;
if(fs.existsSync('docs/repaired-source-links.json'))for(const x of JSON.parse(fs.readFileSync('docs/repaired-source-links.json','utf8')))if(x.status===404&&x.url.includes('pnu.edu.sa'))replacements.set(x.url,'https://pnu.edu.sa/ar/Deanship/postgraduate/pages/guid.aspx');
if(umOld)replacements.set(umOld,'https://www.um.edu.sa/');
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));
for(const page of pages){const $=load(page.html,null,false);$('a[href]').each((_,el)=>{const a=$(el),url=a.attr('href');if(replacements.has(url)){a.attr('href',replacements.get(url));if(url===umOld)a.text('بوابة جامعة المعرفة — ابحث عن المصدر الحالي')}});if(page.url==='/universities/almaarefa/'&&!page.html.includes('تحديث رابط المصدر:'))$('.article-content').prepend('<p class="notice">تحديث رابط المصدر: أعاد رابط العمادة السابق حالة 404 عند فحصه في 4 ديسمبر 2026. أُبقي وصف المرجع السابق للتوضيح، ويمكن الرجوع إلى بوابة الجامعة لطلب النسخة الحالية؛ لا يمثل رابط البوابة دليلاً مستقلاً للرسائل.</p>');page.html=$.html()}
fs.writeFileSync('src/content/pages.json',JSON.stringify(pages,null,2));
const v=JSON.parse(fs.readFileSync('vercel.json','utf8'));v.redirects.forEach(r=>{if(replacements.has(r.destination))r.destination=replacements.get(r.destination)});fs.writeFileSync('vercel.json',JSON.stringify(v,null,2));
let csv=fs.readFileSync('docs/URL_MIGRATION_MAP.csv','utf8');for(const [old,url] of replacements)csv=csv.replaceAll(old,url);fs.writeFileSync('docs/URL_MIGRATION_MAP.csv',csv);
const checks=[];for(const [old,url] of replacements){try{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});checks.push({old,url,status:r.status});await r.body?.cancel()}catch(e){checks.push({old,url,error:e.message})}}fs.writeFileSync('docs/repaired-source-links.json',JSON.stringify(checks,null,2));console.log(checks);
