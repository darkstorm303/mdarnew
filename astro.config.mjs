import {defineConfig} from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import {readFileSync,readdirSync,lstatSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {load} from 'cheerio';
import {createHash} from 'node:crypto';
import {site} from './src/config/site.ts';
import legacyFiles from './src/config/legacy-public-files.json' with {type:'json'};
let outputDir;
const guard={name:'content-safety',hooks:{
 'astro:config:done':({config})=>{outputDir=path.resolve(fileURLToPath(config.outDir))},
 'astro:build:start':()=>{
  const allowed=legacyFiles,root=path.resolve('public');
  function walk(dir){for(const name of readdirSync(dir)){const p=path.join(dir,name),rel=path.relative(root,p).split(path.sep).join('/'),stat=lstatSync(p);if(stat.isSymbolicLink())throw new Error(`Symlink in public: ${rel}`);if(stat.isDirectory())walk(p);else if(!stat.isFile()||!Object.hasOwn(allowed,rel))throw new Error(`Unapproved public file: ${rel}; use content-media instead`);else if(createHash('sha256').update(readFileSync(p)).digest('hex')!==allowed[rel])throw new Error(`Modified legacy public file: ${rel}`)}}
  if(lstatSync(root).isSymbolicLink())throw new Error('Symlink public root');
  walk(root);
 }
}};
// @astrojs/sitemap invokes filter during astro:build:done, after HTML generation.
function indexable(url){
 if(url.endsWith('/404/')||url.endsWith('/404.html'))return false;
 if(!outputDir)throw new Error('Sitemap output directory not configured');
 const pathname=decodeURIComponent(new URL(url).pathname);
 const file=path.resolve(outputDir,'.'+pathname,pathname.endsWith('/')?'index.html':'');
 if(!file.startsWith(outputDir+path.sep))throw new Error(`Invalid sitemap path: ${url}`);
 let html;try{html=readFileSync(file,'utf8')}catch{throw new Error(`Sitemap page missing: ${url} (${file})`)}
 const $=load(html),canonical=$('link[rel="canonical"]').attr('href'),robots=$('meta[name="robots"]').attr('content');
 if(!canonical||!robots)throw new Error(`Sitemap metadata missing: ${url}`);
 return !robots.split(',').map(x=>x.trim()).includes('noindex') && canonical===url;
}
const sitemapAlias={name:'sitemap-alias',hooks:{'astro:build:done':({dir})=>{const root=fileURLToPath(dir);copyFileSync(path.join(root,'sitemap-index.xml'),path.join(root,'sitemap.xml'))}}};
export default defineConfig({site:site.url,output:'static',trailingSlash:'always',integrations:[guard,sitemap({filter:indexable,...(process.env.SITEMAP_ENTRY_LIMIT?{entryLimit:Number(process.env.SITEMAP_ENTRY_LIMIT)}:{})}),sitemapAlias],vite:{plugins:[tailwindcss()]},devToolbar:{enabled:false}});
