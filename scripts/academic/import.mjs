// Local exploration only. The source bank is not an official university catalogue.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const source='docs/seo/MDAR_ALENJAZ_MASTER_KEYWORD_BANK.md';
const text=await readFile(source,'utf8'); const lines=text.split(/\r?\n/);let section='',context='',file=''; const records=[];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
for(let i=0;i<lines.length;i++){
 const line=lines[i]; const heading=line.match(/^#{2,3} (8\.[123])\s/);if(heading){section=heading[1];continue} if(/^##\s/.test(line)){section='';continue} if(!section)continue;
 if(section==='8.2'&&line.startsWith('### '))context=line.slice(4).trim();
 if(section==='8.2'&&line.startsWith('المصدر داخل الأرشيف:'))file=line.match(/`([^`]+)`/)?.[1]||'';
 if(!line.startsWith('|'))continue; const cells=line.split('|').slice(1,-1).map(s=>s.trim());
 if(cells.length<4||cells[0].startsWith('---')||['المقرر كما ورد','اسم البند كما ورد','الجامعة'].includes(cells[0]))continue;
 const name=section==='8.3'?cells[2]:cells[0];
 const id=createHash('sha256').update(`${source}:${i+1}:${line}`).digest('hex').slice(0,20);
 records.push({id,type:section==='8.3'?'program-candidate':'course-candidate',name,normalized:norm(name),section,bankLine:i+1,originalCells:cells,context:section==='8.2'?context:undefined,originalSource:section==='8.2'?file:section==='8.3'?cells[3]:undefined,reviewStatus:'unreviewed',officiallyVerified:false});
}
const groups=new Map();for(const r of records){const k=r.type+':'+r.normalized;const group=groups.get(k)||[];group.push(r.id);groups.set(k,group)}
for(const r of records){const ids=groups.get(r.type+':'+r.normalized);if(ids.length>1)r.sameNormalizedName=ids.filter(x=>x!==r.id)}
const counts=Object.fromEntries(['8.1','8.2','8.3'].map(s=>[s,records.filter(r=>r.section===s).length]));
const output={source,sourceSha256:createHash('sha256').update(text).digest('hex'),notice:'استكشاف فقط؛ التشابه ليس تطابقاً ولا يثبت المنهج أو الصفة الرسمية.',counts,records};
const target=process.argv[2]||'.local-backup/academic-import.json';await mkdir((await import('node:path')).dirname(target),{recursive:true});await writeFile(target,JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify({counts,normalizedDuplicateGroups:[...groups.values()].filter(x=>x.length>1).length,target}));
