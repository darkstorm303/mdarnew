import fs from 'node:fs';
import path from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
const count=Number(process.env.PERF_COUNT||300);if(!Number.isInteger(count)||count<1||count>2000)throw new Error('PERF_COUNT must be 1..2000');
const dir=`src/content/articles/perf-${randomUUID()}`;const files=new Map();fs.mkdirSync(dir);
const build=()=>{const start=performance.now(),r=spawnSync(process.execPath,[path.resolve('node_modules/astro/bin/astro.mjs'),'build'],{encoding:'utf8',maxBuffer:100_000_000});if(r.status!==0)throw new Error(r.stdout+r.stderr);return Math.round(performance.now()-start)};
try{
 const baseline=build();
 for(let i=0;i<count;i++){const id=`perf-${i}`;const text=`---\nuid: ${id}\nslug: ${id}\ntitle: عنوان أداء ${i}\ndescription: وصف أداء ${i}\ncategory: مؤقت\nstatus: published\n---\n\nمحتوى أداء مؤقت.\n`;const f=`${dir}/${id}.md`;fs.writeFileSync(f,text,{flag:'wx'});files.set(f,createHash('sha256').update(text).digest('hex'))}
 const withFixtures=build();console.log(JSON.stringify({baselineMs:baseline,articleCount:count,withFixturesMs:withFixtures},null,2));
}finally{
 for(const [f,hash] of files){if(createHash('sha256').update(fs.readFileSync(f)).digest('hex')!==hash)throw new Error(`Refusing to delete modified fixture ${f}`);fs.unlinkSync(f)}fs.rmdirSync(dir);const final=build();console.log(`Clean rebuild: ${final} ms`);
}
