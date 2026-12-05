import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parse} from 'yaml';
import {safeFile,safeDestination} from './safe-paths.mjs';
import {verifyTemplateFile} from '../src/template-files/verify.mjs';
const args=process.argv.slice(2);const get=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1]};
let candidate,temp,hash;const copied=[];
try{
 if(!args.includes('--confirm'))throw new Error('Explicit --confirm required after privacy and editorial review');
 const type=get('--type'),id=get('--id');if(!['article','project','testimonial','author','program','subject','country','university','college','curriculum','resource','education','tool','template'].includes(type)||!id||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))throw new Error('Use --type article|project|testimonial|author|program|subject|country|university|college|curriculum|resource|education|tool|template --id slug --confirm');
 const dir=type==='article'?'articles':type==='project'?'projects':type==='author'?'authors':type==='program'?'programs':type==='subject'?'subjects':type==='country'?'countries':type==='university'?'universities':type==='college'?'colleges':type==='curriculum'?'curricula':type==='resource'?'resources':type==='education'?'education':type==='tool'?'tools':type==='template'?'templates':'testimonials',name=id+(['testimonial','author'].includes(type)?'.json':'.md');
 const source=safeFile(`private-content/${dir}`,name);const bytes=fs.readFileSync(source),text=bytes.toString('utf8');
 const match=text.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);const data=['testimonial','author'].includes(type)?JSON.parse(text):match?parse(match[1]):null;
 if(!data||data.status!=='published'||(['program','subject','country','university','college','curriculum','resource','education','tool','template'].includes(type)&&data.editorialStatus!=='approved')||(type==='testimonial'&&data.consent!==true))throw new Error('Reviewed file must explicitly set published status and testimonial consent');
 if(type==='template'){
  if(!Array.isArray(data.files)||!data.files.length||data.files.some(f=>f.licenseStatus!=='approved'))throw new Error('Explicit file license approval required');
  const ids=new Set();for(const f of data.files){if(ids.has(f.id))throw new Error('Duplicate file ID');ids.add(f.id);await verifyTemplateFile('private-content/template-files',f);safeFile('private-content/template-files',f.name);safeDestination('content-media/templates',f.name)}
  for(const f of data.files){const source=safeFile('private-content/template-files',f.name),dest=safeDestination('content-media/templates',f.name),fileBytes=fs.readFileSync(source);fs.writeFileSync(dest,fileBytes,{flag:'wx'});copied.push({dest,hash:createHash('sha256').update(fileBytes).digest('hex')})}
 }
 candidate=safeDestination(`src/content/${dir}`,name);fs.writeFileSync(candidate,bytes,{flag:'wx'});hash=createHash('sha256').update(bytes).digest('hex');
 temp=fs.mkdtempSync(path.join(os.tmpdir(),'mdar-content-validate-'));
 const cli=path.resolve('node_modules/astro/bin/astro.mjs');const result=spawnSync(process.execPath,[cli,'build','--outDir',temp],{encoding:'utf8',maxBuffer:40_000_000});
 if(result.status!==0)throw new Error(`Validation build failed:\n${result.stdout}\n${result.stderr}`);
 console.log(`Reviewed content approved: ${candidate}. The private source remains in place.`);candidate=undefined;copied.length=0;
}catch(e){console.error(e.message);process.exitCode=1}finally{
 if(candidate&&hash&&fs.existsSync(candidate)){if(createHash('sha256').update(fs.readFileSync(candidate)).digest('hex')===hash)fs.unlinkSync(candidate);else{console.error('Refusing to remove changed candidate:',candidate);process.exitCode=1}}
 for(const item of copied){if(fs.existsSync(item.dest)){if(createHash('sha256').update(fs.readFileSync(item.dest)).digest('hex')===item.hash)fs.unlinkSync(item.dest);else{console.error('Refusing to remove changed file:',item.dest);process.exitCode=1}}}
 if(temp)fs.rmSync(temp,{recursive:true,force:true});
}
