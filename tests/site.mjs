import fs from 'node:fs';
import path from 'node:path';
import {load} from 'cheerio';
const dist=path.resolve(process.env.SITE_DIST||'dist');
const site='https://mdaralenjaz.vercel.app';
const errors=[];const titles=new Set(),descriptions=new Set(),routes=new Set();let linkCount=0,imageCount=0;
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)])}
const files=walk(dist),htmlFiles=files.filter(f=>f.endsWith('.html')&&!path.basename(f).startsWith('googleda'));
const html=new Map();
for(const f of htmlFiles){const rel=path.relative(dist,f).split(path.sep).join('/');const url=rel==='index.html'?'/':rel.endsWith('/index.html')?'/'+rel.slice(0,-10):'/'+rel;if(routes.has(url))errors.push('duplicate route '+url);routes.add(url);html.set(url,load(fs.readFileSync(f,'utf8')))}
const sitemapFiles=files.filter(f=>/sitemap-\d+\.xml$/.test(f));if(!sitemapFiles.length)errors.push('missing sitemap chunks');
const index=load(fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8'),{xmlMode:true});const indexedChunks=new Set(index('sitemap > loc').toArray().map(e=>index(e).text()));for(const f of sitemapFiles)if(!indexedChunks.has(site+'/'+path.basename(f)))errors.push('sitemap index missing chunk '+f);if(indexedChunks.size!==sitemapFiles.length)errors.push('sitemap index chunk mismatch');
const sitemap=new Set();for(const file of sitemapFiles){const $=load(fs.readFileSync(file,'utf8'),{xmlMode:true});$('url > loc').each((_,e)=>{const loc=$(e).text();if(sitemap.has(loc))errors.push('duplicate sitemap '+loc);sitemap.add(loc)})}
const resolve=p=>{const decoded=decodeURIComponent(p);const dest=path.resolve(dist,'.'+decoded,decoded.endsWith('/')?'index.html':'');return dest.startsWith(dist+path.sep)?dest:''};
for(const [url,$] of html){
 const title=$('title').text().trim(),desc=$('meta[name=description]').attr('content')?.trim();
 if(!title||titles.has(title))errors.push('duplicate/missing title '+url);titles.add(title);
 if(!desc||descriptions.has(desc))errors.push('duplicate/missing description '+url);descriptions.add(desc);
 if($('h1').length!==1)errors.push('H1 count '+url);
 const canonical=$('link[rel=canonical]').attr('href');try{if(new URL(canonical).protocol!=='https:')throw 0}catch{errors.push('invalid canonical '+url)}
 const noindex=$('meta[name=robots]').attr('content')?.split(',').some(v=>v.trim()==='noindex');
 const shouldIndex=!noindex&&canonical===site+url;
 if(shouldIndex&&!sitemap.has(site+url))errors.push('sitemap missing '+url);
 if(!shouldIndex&&sitemap.has(site+url))errors.push('sitemap must exclude '+url);
 const schemas=$('script[type="application/ld+json"]');if(!schemas.length)errors.push('missing JSON-LD '+url);
 schemas.each((_,el)=>{try{const data=JSON.parse($(el).html());if(!data['@graph'])errors.push('schema graph '+url)}catch{errors.push('invalid schema '+url)}});
 $('a[href]').each((_,el)=>{linkCount++;const href=$(el).attr('href');if(!href)return;let parsed;try{parsed=new URL(href,site+url)}catch{errors.push('invalid link '+url+' '+href);return}if(parsed.origin===site){const dest=resolve(parsed.pathname);if(!dest||!fs.existsSync(dest))errors.push('broken link '+url+' -> '+href);else if(parsed.hash){const target=html.get(parsed.pathname);if(target&&!target('[id]').toArray().some(e=>target(e).attr('id')===decodeURIComponent(parsed.hash.slice(1))))errors.push('broken fragment '+url+' -> '+href)}}if(href.includes('wa.me/')&&!href.includes('wa.me/966533409865'))errors.push('WhatsApp '+href)});
 $('img').each((_,el)=>{const im=$(el),src=im.attr('src');if(!src)return;imageCount++;if(im.attr('alt')===undefined)errors.push('missing alt '+url);if(src.startsWith('/')&&!fs.existsSync(resolve(src)))errors.push('missing image '+url+' -> '+src);if(!im.attr('width')||!im.attr('height'))errors.push('missing dimensions '+url+' '+src)});
}
for(const loc of sitemap){if(!loc.startsWith(site+'/')||!html.has(loc.slice(site.length)))errors.push('unexpected sitemap URL '+loc)}
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));for(const p of pages)if(!html.has(p.url))errors.push('missing legacy page '+p.url);
for(const prohibited of ['research_sources','.local-backup','assets/images/manifest.json','docs','content-media-private'])if(fs.existsSync(path.join(dist,prohibited)))errors.push('private file published '+prohibited);
for(const f of ['robots.txt','sitemap.xml','BingSiteAuth.xml','googleda5388543b2d16d1.html'])if(!fs.existsSync(path.join(dist,f)))errors.push('missing '+f);
const result={pages:html.size,links:linkCount,images:imageCount,sitemaps:sitemapFiles.length,errors:[...new Set(errors)]};console.log(JSON.stringify(result,null,2));if(errors.length)process.exitCode=1;
