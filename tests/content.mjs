import fs from 'node:fs';
import path from 'node:path';
import {spawnSync,spawn} from 'node:child_process';
import http from 'node:http';
import {createHash,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import sharp from 'sharp';

// Every test owns only its unique files; never recursively delete a directory or overwrite existing content.
const token=`fixture-${randomUUID()}`;const owned=new Map(),dirs=[];
function mkdir(p){fs.mkdirSync(p);dirs.push(p)}
function write(p,data){const buffer=Buffer.from(data);fs.writeFileSync(p,buffer,{flag:'wx'});owned.set(p,createHash('sha256').update(buffer).digest('hex'))}
function replace(p,data){assert.ok(owned.has(p));assert.equal(createHash('sha256').update(fs.readFileSync(p)).digest('hex'),owned.get(p),'fixture was externally modified');const buffer=Buffer.from(data);fs.writeFileSync(p,buffer);owned.set(p,createHash('sha256').update(buffer).digest('hex'))}
function remove(p){if(!owned.has(p))return;assert.equal(createHash('sha256').update(fs.readFileSync(p)).digest('hex'),owned.get(p),'refusing to remove modified fixture');fs.unlinkSync(p);owned.delete(p)}
const build=()=>spawnSync(process.execPath,[path.resolve('node_modules/astro/bin/astro.mjs'),'build'],{encoding:'utf8',maxBuffer:40_000_000});
function succeeds(){const r=build();assert.equal(r.status,0,r.stdout+r.stderr);return r}
function rejects(pattern){const r=build();assert.notEqual(r.status,0,'build unexpectedly succeeded');assert.match(r.stdout+r.stderr,pattern)}
const html=p=>load(fs.readFileSync(`dist/${p}/index.html`,'utf8'));
const front=(uid,extra='',body='محتوى حقيقي للاختبار المؤقت.')=>`---\nuid: ${uid}\nslug: ${uid}\ntitle: عنوان ${uid}\ndescription: وصف ${uid}\ncategory: اختبار\nstatus: published\n${extra}---\n\n${body}\n`;
try{
 for(const type of ['articles','projects','testimonials'])mkdir(`src/content/${type}/${token}`);
 if(!fs.existsSync('content-media/private'))mkdir('content-media/private');mkdir(`content-media/private/${token}`);mkdir(`content-media/published/${token}`);
 const a=`${token}-article`,p=`${token}-project`,d=`${token}-draft`,ni=`${token}-noindex`,canonical=`${token}-canonical`;
 const image=`/content-media/published/${token}/approved.png`,draftImage=`/content-media/private/${token}/draft.png`;
 const raster=await sharp({create:{width:31,height:17,channels:3,background:'#dca'}}).png().toBuffer();
 write(`content-media/published/${token}/approved.png`,raster);write(`content-media/private/${token}/draft.png`,raster);write(`content-media/published/${token}/bad.png`,'not a picture');
 const af=`src/content/articles/${token}/article.md`,pf=`src/content/projects/${token}/project.md`,tf=`src/content/testimonials/${token}/review.json`;
 const article=front(a,`relatedProjects: [${p}]\nrelatedServices: [network-engineering]\nimage:\n  src: ${image}\n  alt: صورة مؤقتة\n`);
 const project=front(p,`filterCategory: network\nimages:\n  - src: ${image}\n    alt: صورة مشروع مؤقتة\nrelatedArticles: [${a}]\n`);
 const review=JSON.stringify({uid:`${token}-review`,client:'عميل مؤقت',quote:'رأي حقيقي للاختبار فقط',serviceType:'شبكات',relatedServices:['network-engineering'],relatedProject:p,consent:true,status:'published',showOnHome:true});
 write(af,article);write(pf,project);write(tf,review);
 write(`src/content/articles/${token}/draft.md`,front(d,`image:\n  src: ${draftImage}\n  alt: صورة مسودة\n`).replace('status: published','status: draft'));
 write(`src/content/articles/${token}/noindex.md`,front(ni,'seo:\n  noindex: true\n'));
 write(`src/content/articles/${token}/canonical.md`,front(canonical,'seo:\n  canonical: https://example.org/canonical/\n'));
 let r=succeeds();
 assert.ok(fs.existsSync('dist'+image));assert.equal(fs.existsSync('dist'+draftImage),false);assert.equal(fs.existsSync(`dist/guides/${d}/index.html`),false);
 const $a=html(`guides/${a}`),$p=html(`portfolio/${p}`);
 assert.equal($a('img[alt="صورة مؤقتة"]').attr('width'),'31');assert.equal($a('img[alt="صورة مؤقتة"]').attr('height'),'17');
 assert.equal($a(`a[href="/portfolio/${p}/"]`).text(),`عنوان ${p}`);assert.match($a('a[href="/services/network-engineering/"]').last().text(),/الشبكات/);
 assert.equal($p(`a[href="/guides/${a}/"]`).text(),`عنوان ${a}`);
 assert.equal(html(`guides/${canonical}`)('link[rel=canonical]').attr('href'),'https://example.org/canonical/');
 assert.ok(html('guides')(`a[href="/guides/${a}/"]`).length);assert.ok(html('portfolio')(`a[href="/portfolio/${p}/"]`).length);
 for(const url of ['portfolio/customer-feedback','services/network-engineering',''])assert.match(html(url)('body').text(),/رأي حقيقي للاختبار فقط/);
 r=spawnSync(process.execPath,['tests/site.mjs'],{encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);
 if(process.env.RUN_BROWSER==='1'){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
  const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const root=path.resolve('dist'),file=path.resolve(root,'.'+decodeURIComponent(u.pathname),u.pathname.endsWith('/')?'index.html':'');if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}try{const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(bytes)}catch{res.writeHead(404).end()}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{const port=server.address().port;const child=spawn(process.execPath,['tests/browser.mjs'],{stdio:'inherit',env:{...process.env,BROWSER_BASE_URL:`http://127.0.0.1:${port}`,BROWSER_ARTICLE_PATH:`/guides/${a}/`,BROWSER_PROJECT_PATH:`/portfolio/${p}/`,BROWSER_REVIEW_TEXT:'رأي حقيقي للاختبار فقط',BROWSER_REQUIRE_FIXTURES:'1'}});const status=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',resolve)});assert.equal(status,0,'browser test failed')}finally{await new Promise(resolve=>server.close(resolve))}
 }
 const sm=fs.readdirSync('dist').filter(n=>/^sitemap-\d+\.xml$/.test(n)).map(n=>fs.readFileSync(`dist/${n}`,'utf8')).join('');assert.ok(sm.includes(`/guides/${a}/`));assert.ok(!sm.includes(`/guides/${canonical}/`)&&!sm.includes(`/guides/${ni}/`));
 const collision=`src/content/articles/${token}/collision.md`;write(collision,article.replace(`uid: ${a}`,`uid: ${token}-collision`));rejects(/Duplicate content route/);remove(collision);
 const uid=`src/content/projects/${token}/uid.md`;write(uid,project.replace(`slug: ${p}`,`slug: ${token}-other`).replace(`uid: ${p}`,`uid: ${a}`));rejects(/Duplicate content uid/);remove(uid);
 replace(af,article.replace(`slug: ${a}`,'slug: pcap-analysis-basics'));rejects(/Duplicate content route/);replace(af,article);
 replace(af,article.replace('status: published',"status: published\npublishedAt: '2024-02-30'"));rejects(/Invalid ISO date|Invalid date|Invalid input/);replace(af,article);
 replace(af,article.replace('محتوى حقيقي للاختبار المؤقت.','اكتب المحتوى الحقيقي هنا قبل النشر.'));rejects(/Placeholder in published content/);replace(af,article);
 replace(af,article.replace('محتوى حقيقي للاختبار المؤقت.','![x](https://example.org/image.jpg)'));rejects(/Images in published Markdown body/);replace(af,article);
 replace(af,article.replace('محتوى حقيقي للاختبار المؤقت.','<!-- empty -->'));rejects(/Empty published body/);replace(af,article);
 replace(pf,project.replace(`relatedArticles: [${a}]`,`relatedArticles: [${d}]`));rejects(/Missing or unpublished related content/);replace(pf,project);
 replace(pf,project.replace(image,draftImage));rejects(/Image outside allowed directories/);replace(pf,project);
 replace(pf,project.replace(image,`/content-media/published/${token}/bad.png`));rejects(/Invalid image/);replace(pf,project);
 replace(pf,project.replace(image,'/content-media/published/../assets/images/network-high-availability.webp'));rejects(/Unsafe image path/);replace(pf,project);
 const symlink=`content-media/published/${token}/link.png`;try{fs.symlinkSync(path.resolve(`content-media/published/${token}/approved.png`),symlink)}catch(e){throw new Error(`Symlink security test could not run: ${e.message}; enable Developer Mode or privileges on Windows`)}try{replace(pf,project.replace(image,`/content-media/published/${token}/link.png`));rejects(/Invalid image.*symlink/)}finally{if(fs.lstatSync(symlink).isSymbolicLink()&&fs.readlinkSync(symlink)===path.resolve(`content-media/published/${token}/approved.png`))fs.unlinkSync(symlink);else throw new Error('Refusing to remove modified symlink');replace(pf,project)}
 replace(tf,JSON.stringify({...JSON.parse(review),consent:false}));rejects(/Published testimonials require consent/);replace(tf,review);
 replace(tf,JSON.stringify({...JSON.parse(review),quote:'اكتب الرأي الحقيقي هنا'}));rejects(/Placeholder in published content/);replace(tf,review);
 const extra=`public/assets/images/${token}.png`;write(extra,raster);try{rejects(/Unapproved public file/)}finally{remove(extra)}
 console.log('Content tests passed: routes, listing, privacy, assets, dimensions, titles, consent, validation, relationships, canonical, sitemap, all-site tests.');
}finally{
 let failed=false;for(const f of [...owned.keys()].reverse()){try{remove(f)}catch(e){failed=true;console.error(e)}}
 for(const dir of dirs.reverse()){try{fs.rmdirSync(dir)}catch(e){failed=true;console.error('Refusing to delete nonempty fixture directory',dir,e.message)}}
 const r=build();if(r.status!==0){failed=true;console.error('Clean rebuild failed',r.stdout,r.stderr)}
 if(!failed){const scan=dir=>fs.readdirSync(dir,{withFileTypes:true}).some(e=>{const f=path.join(dir,e.name);return e.name.includes(token)||(e.isDirectory()?scan(f):/\.(html|xml)$/.test(e.name)&&fs.readFileSync(f,'utf8').includes(token))});if(scan('dist')){failed=true;console.error('Fixture remains in clean dist:',token)}}
 if(failed)process.exitCode=1;else console.log('Owned fixtures removed, clean build restored and scanned.');
}
