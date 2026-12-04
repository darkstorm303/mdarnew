// Local editorial planning; no data enters HTML or metadata.
import fs from 'node:fs';
const file=process.argv[2];if(!file)throw Error('Usage: node scripts/intent-check.mjs local-plan.json');
const rows=JSON.parse(fs.readFileSync(file,'utf8')),allowed=new Set(['informational','commercial investigation','transactional','navigational','trust and safety','academic support']);if(!Array.isArray(rows))throw Error('Expected an array');
const groups=new Map();for(const r of rows){if(!allowed.has(r.intent)||typeof r.query!=='string'||!r.query.trim()||typeof r.url!=='string'||!/^\/(?:[a-z0-9-]+\/)*$/.test(r.url))throw Error('Invalid intent, query or local canonical route');const key=`${r.intent}|${r.query.normalize('NFKC').trim().toLocaleLowerCase('ar').replace(/\s+/g,' ')}`;const urls=groups.get(key)||new Set();urls.add(r.url);groups.set(key,urls)}
const collisions=[...groups].filter(([,urls])=>urls.size>1).map(([query,urls])=>({query,urls:[...urls]}));console.log(JSON.stringify({rows:rows.length,collisions,note:'Exact normalized query and intent overlap is a review candidate, not proven cannibalization; no search volume inferred.'},null,2));
