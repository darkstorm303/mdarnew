import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {parse} from 'yaml';import {load} from 'cheerio';import {createHash} from 'node:crypto';
const root=process.cwd(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'growth02-'));
const files=['civil-engineering','statistics','accounting','psychology','mathematics','physics','nursing','pharmacy','law'];const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
try {
 const imported=spawnSync(process.execPath,['scripts/academic/import.mjs',path.join(tmp,'inventory.json')],{cwd:root,encoding:'utf8'});assert.equal(imported.status,0,imported.stderr);
 const source=JSON.parse(fs.readFileSync(path.join(tmp,'inventory.json'),'utf8'));const records=source.records.filter(x=>x.section==='8.3');assert.equal(records.length,399);assert.equal(new Set(records.map(x=>x.id)).size,399);
 // Run the original importer on an isolated bank copy: its ID includes both line and text.
 const fixture=path.join(tmp,'identity-fixture'), bank='docs/seo/MDAR_ALENJAZ_MASTER_KEYWORD_BANK.md';
 fs.mkdirSync(path.join(fixture,'docs/seo'),{recursive:true});fs.mkdirSync(path.join(fixture,'scripts/academic'),{recursive:true});
 fs.copyFileSync(path.join(root,'scripts/academic/import.mjs'),path.join(fixture,'scripts/academic/import.mjs'));
 const originalBank=fs.readFileSync(bank,'utf8');const lines=originalBank.split(/\r?\n/), target=records[0], line=target.bankLine-1;assert(lines[line].startsWith('|'));
 function fixtureImport(text){fs.writeFileSync(path.join(fixture,bank),text);const run=spawnSync(process.execPath,['scripts/academic/import.mjs','out.json'],{cwd:fixture,encoding:'utf8'});assert.equal(run.status,0,run.stderr);return JSON.parse(fs.readFileSync(path.join(fixture,'out.json'),'utf8')).records.filter(x=>x.section==='8.3');}
 const moved=[...lines];moved.splice(line,0,'');const movedRecords=fixtureImport(moved.join('\n'));const movedRecord=movedRecords.find(x=>x.bankLine===target.bankLine+1);assert.equal(movedRecord.name,target.name);assert.notEqual(movedRecord.id,target.id);
 const changed=[...lines];changed[line]=changed[line].replace(target.name,target.name+' تغير');const changedRecord=fixtureImport(changed.join('\n')).find(x=>x.bankLine===target.bankLine);assert.notEqual(changedRecord.id,target.id);

 const inventoryTest=spawnSync(process.env.PYTHON||'python3',['tests/academic_inventory.py',path.join(tmp,'inventory.json')],{cwd:root,encoding:'utf8'});assert.equal(inventoryTest.status,0,inventoryTest.stdout+inventoryTest.stderr);console.log(inventoryTest.stdout.trim());
 const semanticTest=spawnSync(process.env.PYTHON||'python3',['tests/growth02b.py',path.join(tmp,'inventory.json')],{cwd:root,encoding:'utf8'});assert.equal(semanticTest.status,0,semanticTest.stdout+semanticTest.stderr);console.log(semanticTest.stdout.trim());
 const sitemap=fs.readFileSync('dist/sitemap-0.xml','utf8');for(const id of files){assert(!fs.existsSync(`dist/programs/${id}/index.html`));assert(!sitemap.includes(`/programs/${id}/`));}
 const originals=files.map(id=>{let p=`private-content/programs/${id}.md`,raw=fs.readFileSync(p,'utf8'),data=parse(raw.split('---')[1]);assert.equal(data.status,'draft');assert.equal(data.editorialStatus,'review');return {p,raw,hash:hash(p),id}});
 fs.cpSync(root,tmp,{recursive:true,filter:s=>!['.git','node_modules','dist','.astro','.local-backup','docs','private-content'].some(n=>s===path.join(root,n)||s.startsWith(path.join(root,n)+path.sep))});fs.symlinkSync(path.join(root,'node_modules'),path.join(tmp,'node_modules'),'dir');
 for(const x of originals){fs.writeFileSync(path.join(tmp,'src/content/programs',x.id+'.md'),x.raw.replace('status: draft','status: published').replace('editorialStatus: review','editorialStatus: approved'));}
 const r=spawnSync(process.execPath,['node_modules/astro/bin/astro.mjs','build'],{cwd:tmp,encoding:'utf8',maxBuffer:40000000});assert.equal(r.status,0,(r.stdout+r.stderr).slice(-3000));
 const sm=fs.readFileSync(path.join(tmp,'dist/sitemap-0.xml'),'utf8');const index=fs.readFileSync(path.join(tmp,'dist/programs/index.html'),'utf8');assert(index.includes('academic-filter'));const listing=load(index);assert.equal(listing('#academic-list .guide-card').length,files.length);assert(listing('#academic-list a[href="/programs/accounting/"]').attr('data-search').includes('Accounting'));assert(listing('#academic-list a[href="/programs/physics/"] small').text().includes('العلوم'));assert.equal(new Set(originals.map(x=>parse(x.raw.split('---')[1]).uid)).size,files.length);
 for(const x of originals){let route=`/programs/${x.id}/`, $=load(fs.readFileSync(path.join(tmp,'dist',route,'index.html'),'utf8'));assert.equal($('link[rel="canonical"]').attr('href'),`https://mdaralenjaz.vercel.app${route}`);assert($('h1').text().trim());assert($('script[type="application/ld+json"]').length);assert(index.includes(route)&&sm.includes(route));assert.equal(hash(x.p),x.hash);}
 const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
 const html=(dir)=>new Set(walk(dir).filter(p=>p.endsWith('.html')).map(p=>path.relative(dir,p)));
 const baseline=html(path.join(root,'dist')), simulated=html(path.join(tmp,'dist'));
 for(const page of baseline)assert(simulated.has(page),`Lost baseline path ${page}`);
 const added=[...simulated].filter(p=>!baseline.has(p)).sort();
 assert.deepEqual(added,[path.join('programs','index.html'),...files.map(id=>path.join('programs',id,'index.html'))].sort());
 const count=(r.stdout.match(/\[build\] (\d+) page\(s\) built/)||[])[1];assert.equal(Number(count),simulated.size-Number(simulated.has('404.html')));
 for(const file of walk(path.join(root,'dist')).filter(p=>/\.(?:html|js|json|xml|txt)$/.test(p))){const text=fs.readFileSync(file,'utf8');for(const marker of ['PROGRAM_SOURCE_MAPPING.csv','MASTER_ACADEMIC_COVERAGE.csv','source_id,proposed_id,source_title','MDAR_ALENJAZ_MASTER_KEYWORD_BANK.md'])assert(!text.includes(marker),`Internal data marker leaked in ${file}`)}
 console.log(`Full source IDs mapped; draft exclusion and isolated build of ${count} pages with ${files.length} program guides passed; original files unchanged.`);
}finally {fs.rmSync(tmp,{recursive:true,force:true});}
