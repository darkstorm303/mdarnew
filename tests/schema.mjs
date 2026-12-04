import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {randomUUID,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
const site='https://mdaralenjaz.vercel.app',token=`schema-${randomUUID()}`,owned=new Map(),dirs=[];
const digest=x=>createHash('sha256').update(x).digest('hex');
function mkdir(p){fs.mkdirSync(p);dirs.push(p)}
function write(p,s){fs.writeFileSync(p,s,{flag:'wx'});owned.set(p,digest(fs.readFileSync(p)))}
function replace(p,s){assert.equal(digest(fs.readFileSync(p)),owned.get(p));fs.writeFileSync(p,s);owned.set(p,digest(fs.readFileSync(p)))}
function remove(p){assert.equal(digest(fs.readFileSync(p)),owned.get(p),'Refusing to remove externally modified fixture');fs.unlinkSync(p);owned.delete(p)}
const build=()=>spawnSync(process.execPath,[path.resolve('node_modules/astro/bin/astro.mjs'),'build'],{encoding:'utf8',maxBuffer:40_000_000});
function ok(){const b=build();assert.equal(b.status,0,b.stdout+b.stderr)}
function fail(expected){const b=build();assert.notEqual(b.status,0);assert.match(b.stdout+b.stderr,expected)}
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);
const allowed={Organization:['name','alternateName','url','telephone','logo','founder'],WebSite:['url','name','inLanguage','publisher'],WebPage:['url','name','description','inLanguage','isPartOf','mainEntity','reviewedBy','lastReviewed'],AboutPage:['url','name','description','inLanguage','isPartOf'],ContactPage:['url','name','description','inLanguage','isPartOf'],CollectionPage:['url','name','description','inLanguage','isPartOf'],ProfilePage:['url','name','description','inLanguage','isPartOf','mainEntity'],Service:['name','description','provider','url'],Article:['headline','description','mainEntityOfPage','publisher','author','editor','datePublished','dateModified','citation','image','about'],CreativeWork:['name','url','description','about'],Person:['name','url','jobTitle','description','image'],ItemList:['itemListElement'],FAQPage:['mainEntity'],BreadcrumbList:['itemListElement'],ListItem:['name','position','item','url'],Question:['name','acceptedAnswer'],Answer:['text']};
function validateNode(n){assert.equal(typeof n,'object');if(!n['@type']){assert.equal(typeof n['@id'],'string');return}assert.ok(allowed[n['@type']],`unknown type ${n['@type']}`);for(const [k,v] of Object.entries(n)){assert.ok(['@type','@id',...allowed[n['@type']]].includes(k),`invalid property ${n['@type']}.${k}`);if(v&&typeof v==='object')for(const x of Array.isArray(v)?v:[v])if(x&&typeof x==='object')validateNode(x)}}
function page(p){return load(fs.readFileSync(p,'utf8'))}
function validateSite(){
 for(const f of files('dist').filter(f=>f.endsWith('.html')&&!path.basename(f).startsWith('googleda'))){const $=page(f),s=$('script[type="application/ld+json"]').html();assert.ok(s,`missing JSON-LD: ${f}`);const data=JSON.parse(s);assert.equal(data['@context'],'https://schema.org');const ids=new Set();for(const node of data['@graph']){validateNode(node);assert.ok(node['@id']);assert.ok(!ids.has(node['@id']));ids.add(node['@id'])}
  const graph=data['@graph'],org=graph.find(n=>n['@type']==='Organization'),web=graph.find(n=>n['@type']==='WebSite');assert.equal(org['@id'],site+'/#organization');assert.equal(web.publisher['@id'],org['@id']);
  const crumbs=$('.crumbs').first().children().toArray().map(x=>({name:$(x).text().trim(),href:$(x).is('a')?$(x).attr('href'):null})).filter(x=>x.name&&x.name!=='←'),crumb=graph.find(n=>n['@type']==='BreadcrumbList');if(crumbs.length>=2){assert.ok(crumb,`missing breadcrumbs ${f}`);assert.deepEqual(crumb.itemListElement.map(n=>n.name),crumbs.map(n=>n.name));for(let i=0;i<crumbs.length;i++)if(crumbs[i].href)assert.equal(crumb.itemListElement[i].item,new URL(crumbs[i].href,site).href)}else assert.equal(crumb,undefined);
  const faq=graph.find(n=>n['@type']==='FAQPage');if(faq){const visible=$('.faq summary').toArray().map(e=>$(e).text().trim());for(const q of faq.mainEntity)assert.ok(visible.includes(q.name),`hidden FAQ ${f}`)}
  const canonical=$('link[rel=canonical]').attr('href'),webpage=graph.find(n=>['WebPage','AboutPage','ContactPage','CollectionPage','ProfilePage'].includes(n['@type']));assert.equal(webpage.url,canonical);assert.equal($('meta[property="og:url"]').attr('content'),canonical);
 }
}
try{
 mkdir(`src/content/authors/${token}`);mkdir(`src/content/articles/${token}`);
 const authorId=`author-${token}`,slug=`${token}-author`,authorFile=`src/content/authors/${token}/author.json`,articleFile=`src/content/articles/${token}/article.md`;
 const author=JSON.stringify({uid:authorId,slug,nameAr:'كاتب اختبار مؤقت',biography:'نبذة اختبار مؤقتة للمؤلف.',status:'published'});
 const article=`---\nuid: ${token}-article\nslug: ${token}-article\ntitle: مقال اختبار مخطط\ndescription: وصف فريد لاختبار المخطط\ncategory: اختبار\nstatus: published\nauthorIds: [author-mohammed, ${authorId}]\neditorIds: [${authorId}]\nreviewerIds: [author-mohammed]\npublishedAt: '2024-01-01'\nupdatedAt: '2024-02-01'\nreviewedAt: '2024-03-01'\nsources:\n  - title: مصدر تجريبي\n    url: https://example.org/reference\nrelatedServices: [network-engineering]\n---\n\nمحتوى اختبار مؤقت.\n`;
 write(authorFile,author);write(articleFile,article);ok();validateSite();
 const $=page(`dist/guides/${token}-article/index.html`),graph=JSON.parse($('script[type="application/ld+json"]').html())['@graph'];const a=graph.find(x=>x['@type']==='Article');assert.equal(a.author.length,2);assert.deepEqual(a.author.map(x=>x.name),['محمد','كاتب اختبار مؤقت']);assert.equal(a.editor[0].name,'كاتب اختبار مؤقت');assert.equal(graph.find(x=>x['@type']==='WebPage').reviewedBy[0].name,'محمد');assert.equal(a.datePublished,'2024-01-01');assert.ok($('body').text().includes('كاتب اختبار مؤقت'));assert.ok(page(`dist/authors/${slug}/index.html`)('body').text().includes('مقال اختبار مخطط'));
 assert.equal(fs.existsSync('dist/authors/sultan/index.html'),false);assert.equal(fs.existsSync('dist/authors/abdulrahman/index.html'),false);
 replace(articleFile,article.replace(authorId,'author-missing-temporary'));fail(/Missing or unpublished author author-missing-temporary/);replace(articleFile,article);
 replace(authorFile,JSON.stringify({...JSON.parse(author),status:'draft'}));fail(/Missing or unpublished author/);replace(authorFile,author);
 const duplicate=`src/content/authors/${token}/duplicate.json`;write(duplicate,JSON.stringify({...JSON.parse(author),slug:`${slug}-other`}));fail(/Duplicate content uid/);remove(duplicate);
 console.log('Schema tests: all HTML graphs, types/properties, unique IDs, canonical, visible breadcrumbs/FAQ, multiple authors, draft and missing relationships passed.');
}finally{let errors=[];for(const f of [...owned.keys()].reverse())try{remove(f)}catch(e){errors.push(String(e))}for(const d of dirs.reverse())try{fs.rmdirSync(d)}catch(e){errors.push(String(e))}const b=build();if(b.status!==0)errors.push(b.stdout+b.stderr);if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else{validateSite();console.log('Schema fixtures removed; clean build and graphs validated.')}}
