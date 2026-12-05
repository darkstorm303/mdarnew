import assert from 'node:assert/strict';
import fs from 'node:fs';
import {load} from 'cheerio';
import {parse} from 'yaml';
const dir='src/content/articles';
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.md'));
assert.equal(files.length,10);
const guides=load(fs.readFileSync('dist/guides/index.html','utf8'));
const sitemap=fs.readFileSync('dist/sitemap-0.xml','utf8');
for(const file of files){
 const data=parse(fs.readFileSync(`${dir}/${file}`,'utf8').split('---')[1]);
 const path=`/guides/${data.slug}/`, url=`https://mdaralenjaz.vercel.app${path}`;
 const $=load(fs.readFileSync(`dist/guides/${data.slug}/index.html`,'utf8'));
 assert.equal(data.status,'published');assert.equal($('h1').text().trim(),data.title);
 assert.equal($('link[rel="canonical"]').attr('href'),url);assert.ok($('meta[name="description"]').attr('content'));
 assert.ok(guides(`a[href="${path}"]`).length,`${path} missing in guides`);assert.ok(sitemap.includes(url),`${path} missing in sitemap`);
 const graphs=$('script[type="application/ld+json"]').toArray().flatMap(e=>JSON.parse($(e).html())['@graph']||[]);
 const article=graphs.find(e=>e['@type']==='Article');assert.ok(article);assert.ok(article.publisher);assert.ok(article.citation?.length);
 for(const source of data.sources)assert.ok(article.citation.includes(source.url));
 for(const service of data.relatedServices||[]){
  assert.ok($(`a[href="/services/${service}/"]`).length);
  const servicePage=load(fs.readFileSync(`dist/services/${service}/index.html`,'utf8'));
  assert.ok(servicePage(`a[href="${path}"]`).length,`${path} missing from ${service}`);
 }
}
console.log('10 approved articles: HTML, guides index, sitemap, canonical, citations, Article publisher and reciprocal service links passed.');
