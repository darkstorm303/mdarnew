// Normalized local JSON input only. Values may be absent and are never inferred.
import fs from 'node:fs';
const [a,b]=process.argv.slice(2);if(!a||!b)throw Error('Usage: node scripts/search-compare.mjs earlier.json later.json');
const fields=['clicks','impressions','ctr','averagePosition','indexedUrls','aiCitations','whatsappClicks'];
const parse=f=>{const d=JSON.parse(fs.readFileSync(f,'utf8'));if(!d.source||!d.start||!d.end||!d.metrics||typeof d.metrics!=='object')throw Error('source, start, end, metrics required');for(const k of fields)if(d.metrics[k]!=null&&(typeof d.metrics[k]!=='number'||!Number.isFinite(d.metrics[k])||d.metrics[k]<0))throw Error(`Invalid ${k}`);return d};
const x=parse(a),y=parse(b);if(x.source!==y.source)throw Error('Cannot compare different sources');
const metrics={};for(const k of fields)metrics[k]=x.metrics[k]!=null&&y.metrics[k]!=null?{earlier:x.metrics[k],later:y.metrics[k],delta:y.metrics[k]-x.metrics[k]}:null;
console.log(JSON.stringify({source:x.source,earlier:{start:x.start,end:x.end},later:{start:y.start,end:y.end},metrics,note:'No implied attribution or conversions; WhatsApp clicks do not establish conversations, orders or customers.'},null,2));
