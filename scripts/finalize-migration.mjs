import fs from 'node:fs';
import {load} from 'cheerio';
const inventory=JSON.parse(fs.readFileSync('docs/audit-inventory.json','utf8'));
const redirects=new Map();
for(const item of inventory.filter(x=>x.url)){
 const $=load(fs.readFileSync(item.file,'utf8'));
 $('a[href^="/research_sources/"]').each((_,el)=>{const a=$(el);const official=a.closest('.uni-source-card').find('a[href^="https:"]').first().attr('href');if(official)redirects.set(a.attr('href'),official)});
}
const config=JSON.parse(fs.readFileSync('vercel.json','utf8'));config.redirects=[...redirects].map(([source,destination])=>({source,destination,permanent:true}));fs.writeFileSync('vercel.json',JSON.stringify(config,null,2)+'\n');
let csv=fs.readFileSync('docs/URL_MIGRATION_MAP.csv','utf8');for(const [source,destination] of redirects)if(!csv.includes(source))csv+=`"${source}","${destination}",308,"official source; private archive excluded"\n`;fs.writeFileSync('docs/URL_MIGRATION_MAP.csv',csv);
const imageInventory=inventory.filter(x=>x.dimensions);const seen=new Map(),duplicates=[];for(const i of imageInventory){if(seen.has(i.sha256))duplicates.push([seen.get(i.sha256),i.file]);else seen.set(i.sha256,i.file)}
fs.writeFileSync('docs/image-audit.json',JSON.stringify({images:imageInventory.length,duplicates,originalsPreserved:true},null,2));
console.log('Official source redirects:',redirects.size,'exact image duplicates:',duplicates.length);
