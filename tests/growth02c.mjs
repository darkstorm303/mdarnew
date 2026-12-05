import assert from 'node:assert/strict';
import fs from 'node:fs';
import {load} from 'cheerio';
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));
const services=pages.filter(p=>p.url.startsWith('/services/')&&p.url!='/services/');
assert.equal(services.length,32);
const improved=['teacher-resources','research-proposal-planning','literature-review-support','proofreading-formatting','presentations-translation','network-design-packet-tracer','python-programming-support','iot-esp32-arduino-projects'];
for(const p of services){
 const path=`dist${p.url}index.html`;assert.ok(fs.existsSync(path),p.url);
 const $=load(fs.readFileSync(path,'utf8'));assert.ok($('title').text().trim(),p.url);assert.ok($('meta[name=description]').attr('content'),p.url);
 const graph=JSON.parse($('script[type="application/ld+json"]').first().html())['@graph'];
 const faq=graph.find(x=>x['@type']==='FAQPage');assert.ok(faq,p.url);
 const visible=$('.faq').toArray().map(e=>({q:$(e).find('summary').text().trim(),a:$(e).find('p').text().trim()}));
 assert.equal(visible.length,p.faqs.length,p.url);assert.equal(faq.mainEntity.length,visible.length,p.url);
 faq.mainEntity.forEach((x,i)=>{assert.equal(x.name,visible[i].q,p.url);assert.equal(x.acceptedAnswer.text,visible[i].a,p.url)});
 if(improved.includes(p.url.split('/')[2])) assert.ok(visible.length>=4,p.url);
}
for(const x of improved)assert.ok(services.some(p=>p.url===`/services/${x}/`));
console.log('Growth 02.C: 32 rendered service pages, metadata and exact visible FAQ/schema questions and answers passed; 8 improved pages found.');
