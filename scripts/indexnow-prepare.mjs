// Offline only: generate a reviewable payload, never send requests or create a key file.
import fs from 'node:fs';
const file=process.argv[2];if(!file)throw Error('Usage: node scripts/indexnow-prepare.mjs changes.json');
const changes=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(changes)||!changes.length)throw Error('Expected non-empty array');
const origin='https://mdaralenjaz.vercel.app',allowed=new Set(['added','updated','deleted']),seen=new Set();
for(const c of changes){if(!allowed.has(c.change))throw Error('Expected added, updated, or deleted');const u=new URL(c.url);if(u.origin!==origin||u.username||u.password||u.search||u.hash||u.href!==c.url||u.pathname.startsWith('/research_sources/')||u.pathname.startsWith('/docs/'))throw Error('Only canonical public site URLs allowed');if(seen.has(u.href))throw Error('Duplicate URL');seen.add(u.href)}
console.log(JSON.stringify({host:new URL(origin).host,urlList:[...seen],note:'OFFLINE PREPARATION ONLY. After deployment and authorization, add a verified key and submit to a participating IndexNow endpoint.'},null,2));
