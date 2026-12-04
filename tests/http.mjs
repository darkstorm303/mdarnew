import fs from 'node:fs';
const pages=JSON.parse(fs.readFileSync('src/content/pages.json','utf8'));
const results=[];for(const p of pages){const r=await fetch('http://127.0.0.1:4321'+p.url);results.push({url:p.url,status:r.status});}
const missing=await fetch('http://127.0.0.1:4321/this-page-does-not-exist/');
const result={pages:results,missingStatus:missing.status,errors:results.filter(r=>r.status!==200&&r.url!=='/404.html')};if(missing.status!==404)result.errors.push({url:'unknown route',status:missing.status});
fs.writeFileSync('docs/http-test-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify({pages:results.length,missingStatus:missing.status,errors:result.errors}));if(result.errors.length)process.exitCode=1;
