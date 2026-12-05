import assert from 'node:assert/strict';
import fs from 'node:fs';
import {load} from 'cheerio';
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));
const services=pages.filter(p=>p.url.startsWith('/services/')&&p.url!='/services/');
assert.equal(services.length,32);
assert.equal(new Set(services.map(p=>p.url)).size,32);
assert.equal(new Set(services.map(p=>p.title)).size,32);
const improved=['teacher-resources','research-proposal-planning','literature-review-support','proofreading-formatting','presentations-translation','network-design-packet-tracer','python-programming-support','iot-esp32-arduino-projects'];
for(const p of services){
 const path=`dist${p.url}index.html`;assert.ok(fs.existsSync(path),p.url);
 const $=load(fs.readFileSync(path,'utf8'));assert.ok($('title').text().trim(),p.url);assert.ok($('meta[name=description]').attr('content'),p.url);
 const graph=JSON.parse($('script[type="application/ld+json"]').first().html())['@graph'];
 assert.ok(graph.some(x=>x['@type']==='Service'),p.url);assert.ok(graph.some(x=>x['@type']==='BreadcrumbList'),p.url);
 assert.equal($('h1').length,1,p.url);assert.ok($('link[rel=canonical]').attr('href')?.endsWith(p.url),p.url);
 const faq=graph.find(x=>x['@type']==='FAQPage');assert.ok(faq,p.url);
 const visible=$('.faq').toArray().map(e=>({q:$(e).find('summary').text().trim(),a:$(e).find('p').text().trim()}));
 assert.equal(visible.length,p.faqs.length,p.url);assert.equal(faq.mainEntity.length,visible.length,p.url);
 faq.mainEntity.forEach((x,i)=>{assert.equal(x.name,visible[i].q,p.url);assert.equal(x.acceptedAnswer.text,visible[i].a,p.url)});
 if(improved.includes(p.url.split('/')[2])) assert.ok(visible.length>=4,p.url);
}
for(const x of ['cv-ats-resume-design','database-system-analysis','presentation-poster-infographic','teacher-assessment-resources','academic-translation-summaries','python-programming-support','web-security-owasp-labs','assignment-guidance','graduation-project-planning','academic-reports-case-studies','literature-review-support','research-proposal-planning','cloud-security-governance','devops-linux-docker']) {const $=load(fs.readFileSync(`dist/services/${x}/index.html`,'utf8')); assert.equal($('.related-project').length,0,x);}
for(const x of improved)assert.ok(services.some(p=>p.url===`/services/${x}/`));
console.log('Growth 02.C: 32 rendered service pages, metadata and exact visible FAQ/schema questions and answers passed; 8 improved pages found.');
