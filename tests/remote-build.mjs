import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {randomUUID,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const token=`remote-${randomUUID()}`;const marker=`PRIVATE-SENTINEL-${token}`;const owned=new Map(),createdDirs=[];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mdar-remote-'));
const digest=b=>createHash('sha256').update(b).digest('hex');
function dir(p){if(!fs.existsSync(p)){fs.mkdirSync(p);createdDirs.push(p)}}
function write(p,b){fs.writeFileSync(p,b,{flag:'wx'});owned.set(p,digest(fs.readFileSync(p)))}
function own(p){owned.set(p,digest(fs.readFileSync(p)))}
function command(script,args=[]){return spawnSync(process.execPath,[script,...args],{encoding:'utf8',maxBuffer:40_000_000})}
function expectOk(r){assert.equal(r.status,0,`${r.stdout}\n${r.stderr}`)}
function expectError(r,regex){assert.notEqual(r.status,0);assert.match(r.stdout+r.stderr,regex)}
const front=(uid,extra='')=>`---\nuid: ${uid}\nslug: ${uid}\ntitle: عنوان ${uid}\ndescription: وصف ${uid}\ncategory: اختبار\nstatus: published\n${extra}---\n\nمحتوى مؤقت للاختبار.\n`;
try{
 for(const d of ['private-content','private-content/articles','private-content/projects','private-content/testimonials','content-media/private'])dir(d);
 const a=`${token}-article`,p=`${token}-project`,t=`${token}-review`;
 const source=`content-media/private/${token}.jpg`,approved=`content-media/published/${token}.jpg`,url=`/content-media/published/${token}.jpg`;
 const original=await sharp({create:{width:31,height:17,channels:3,background:'red'}}).jpeg().withMetadata({orientation:6}).withExif({IFD0:{Artist:marker}}).toBuffer();
 write(source,original);assert.ok((await sharp(original).metadata()).exif);
 const margs=['--source',`${token}.jpg`,'--output',`${token}.jpg`];
 expectError(command('scripts/media-approve.mjs',margs),/Explicit --confirm/);
 expectError(command('scripts/media-approve.mjs',['--source','../outside.jpg','--confirm']),/Unsafe relative path/);
 const invalid=`content-media/private/${token}-invalid.jpg`;write(invalid,'not an image');expectError(command('scripts/media-approve.mjs',['--source',`${token}-invalid.jpg`,'--confirm']),/unsupported image|Input buffer/i);
 const link=`content-media/private/${token}-link.jpg`;try{fs.symlinkSync(path.resolve(source),link)}catch(e){throw new Error(`Symlink security test could not run: ${e.message}; enable Developer Mode or privileges on Windows`)}try{expectError(command('scripts/media-approve.mjs',['--source',`${token}-link.jpg`,'--confirm']),/Symlink not allowed/)}finally{if(fs.lstatSync(link).isSymbolicLink()&&fs.readlinkSync(link)===path.resolve(source))fs.unlinkSync(link);else throw new Error('Refusing to remove modified symlink')}
 expectOk(command('scripts/media-approve.mjs',[...margs,'--confirm']));own(approved);
 expectError(command('scripts/media-approve.mjs',[...margs,'--confirm']),/EEXIST/);
 const meta=await sharp(fs.readFileSync(approved)).metadata();assert.equal(meta.exif,undefined);assert.equal(meta.orientation,undefined);assert.equal(meta.width,17);assert.equal(meta.height,31);
 const aFile=`private-content/articles/${a}.md`,pFile=`private-content/projects/${p}.md`,tFile=`private-content/testimonials/${t}.json`;
 write(aFile,front(a,`image:\n  src: ${url}\n  alt: صورة اختبار\n`));write(pFile,front(p,`images:\n  - src: ${url}\n    alt: صورة مشروع\n`));
 write(tFile,JSON.stringify({uid:t,client:'عميل اختبار',quote:'رأي مؤقت معتمد للاختبار',serviceType:'اختبار',image:{src:url,alt:'صورة رأي'},status:'published',consent:true}));
 const secret=`private-content/articles/${token}-secret.md`;write(secret,marker);
 for(const [type,id,dirName] of [['article',a,'articles'],['project',p,'projects'],['testimonial',t,'testimonials']]){
  expectError(command('scripts/content-approve.mjs',['--type',type,'--id',id]),/Explicit --confirm/);
  const output=`src/content/${dirName}/${id}.${type==='testimonial'?'json':'md'}`;
  const r=command('scripts/content-approve.mjs',['--type',type,'--id',id,'--confirm']);expectOk(r);own(output);
  expectError(command('scripts/content-approve.mjs',['--type',type,'--id',id,'--confirm']),/EEXIST/);
 }
 const git=spawnSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8',maxBuffer:20_000_000});expectOk(git);
 const files=[...new Set(git.stdout.split('\0').filter(Boolean))];assert.ok(files.includes(approved));assert.ok(!files.includes(source)&&!files.includes(secret));
 for(const file of files){if(!fs.existsSync(file))continue;assert.ok(!fs.lstatSync(file).isSymbolicLink(),`symlink: ${file}`);const dst=path.join(temp,file);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(file,dst)}
 // Owner-authorized editorial drafts can be tracked; test-only secrets and private media must never enter the snapshot.
 assert.equal(fs.existsSync(path.join(temp,secret)),false);assert.equal(fs.existsSync(path.join(temp,'content-media/private')),false);
 for(const file of files.filter(f=>f.startsWith('private-content/')))assert.ok(fs.existsSync(path.join(temp,file)),`Tracked editorial file absent: ${file}`);
 const npmCli=process.env.npm_execpath;if(!npmCli||!fs.existsSync(npmCli))throw new Error('Run via npm run test:remote so npm_execpath is available');
 let r=spawnSync(process.execPath,[npmCli,'ci','--no-audit','--no-fund'],{cwd:temp,encoding:'utf8',maxBuffer:40_000_000});expectOk(r);
 const cli=path.join(temp,'node_modules','astro','bin','astro.mjs');const build=()=>spawnSync(process.execPath,[cli,'build'],{cwd:temp,encoding:'utf8',maxBuffer:40_000_000});
 r=build();expectOk(r);r=spawnSync(process.execPath,['tests/site.mjs'],{cwd:temp,encoding:'utf8',maxBuffer:20_000_000});expectOk(r);
 const dist=path.join(temp,'dist');assert.ok(fs.existsSync(path.join(dist,url)));assert.ok(fs.existsSync(path.join(dist,'guides',a,'index.html')));assert.ok(fs.existsSync(path.join(dist,'portfolio',p,'index.html')));assert.match(fs.readFileSync(path.join(dist,'portfolio/customer-feedback/index.html'),'utf8'),/رأي مؤقت معتمد للاختبار/);
 function scan(d){return fs.readdirSync(d,{withFileTypes:true}).some(e=>{const f=path.join(d,e.name);return e.name.includes('secret')||e.name.includes('PRIVATE-SENTINEL')||(e.isDirectory()?scan(f):/\.(html|xml|json|js)$/.test(e.name)&&fs.readFileSync(f,'utf8').includes(marker))})}assert.equal(scan(dist),false);assert.equal(fs.existsSync(path.join(dist,'content-media/private')),false);
 const remoteImage=path.join(temp,approved),approvedBytes=fs.readFileSync(remoteImage);fs.writeFileSync(remoteImage,original);r=build();expectError(r,/approved image contains metadata/);fs.writeFileSync(remoteImage,approvedBytes);
 fs.unlinkSync(path.join(temp,approved));r=build();expectError(r,/Invalid image.*remote-/);
 console.log('Clean Git-eligible snapshot: npm ci, build, 3 content types, approved image, privacy, stripped metadata/orientation, and missing-asset rejection passed.');
}finally{
 fs.rmSync(temp,{recursive:true,force:true});let errors=[];
 for(const [f,hash] of [...owned].reverse()){if(!fs.existsSync(f))continue;if(digest(fs.readFileSync(f))!==hash){errors.push(`Refusing to delete changed fixture ${f}`);continue}fs.unlinkSync(f)}
 for(const d of createdDirs.reverse())try{fs.rmdirSync(d)}catch(e){errors.push(`Refusing to delete nonempty ${d}: ${e.message}`)}
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log('Remote and local test fixtures removed.');
}
