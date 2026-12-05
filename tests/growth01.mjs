import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as cheerio from 'cheerio';
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));
const slugs=['academic-support','research-support','graduation-project-planning','assignment-guidance','teacher-resources','programming-software','cybersecurity-dfir','network-engineering','ai-data-analysis','proofreading-formatting','presentations-translation'];
for(const slug of slugs){
 const p=pages.find(x=>x.url===`/services/${slug}/`);assert.ok(p,slug);assert.ok(p.title && p.description);
 const $=cheerio.load(p.html);assert.equal($('h1').length,1,slug);assert.ok($('article h2').length>=4,slug);assert.ok($('a[href="/contact/"]').length,slug);
 const output=fs.readFileSync(`dist/services/${slug}/index.html`,'utf8');const doc=cheerio.load(output);
 assert.equal(doc('link[rel="canonical"]').attr('href'),`https://mdaralenjaz.vercel.app/services/${slug}/`);
 assert.ok(doc('meta[name="description"]').attr('content'));assert.ok(doc('h1').length===1);
}
const gulf=pages.find(x=>x.url==='/services/academic-support/').html;
for(const country of ['السعودية','الإمارات','الكويت','قطر','البحرين','سلطنة عمان'])assert.ok(gulf.includes(country));
const robots=fs.readFileSync('dist/robots.txt','utf8');assert.ok(robots.includes('User-agent: *'));assert.ok(robots.includes('Allow: /'));
console.log('Growth 01 service pages, GCC and canonical checks passed');
