import {writeFile} from 'node:fs/promises';
import readline from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import path from 'node:path';
import {ensureDirectory} from './safe-paths.mjs';
const args=process.argv.slice(2);const type=args[args.indexOf('--type')+1];
if(!['article','project','testimonial','author','program','subject','country','university','college','curriculum','resource','education','tool'].includes(type)){console.error('استخدم --type article أو project أو testimonial أو author أو program أو subject أو country أو university أو college أو curriculum أو resource أو education أو tool');process.exit(1)}
const rl=readline.createInterface({input:stdin,output:stdout});
try{
 const slug=(await rl.question('معرف لاتيني فريد (أحرف صغيرة وأرقام وشرطات): ')).trim();
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error('المعرف غير صالح');
 const title=(await rl.question(type==='testimonial'?'اسم العميل المصرح به: ':type==='author'?'اسم المؤلف المصرح به: ':'العنوان: ')).trim();
 if(!title)throw new Error('العنوان مطلوب');
 const dir=`private-content/${type==='article'?'articles':type==='project'?'projects':type==='author'?'authors':type==='program'?'programs':type==='subject'?'subjects':type==='country'?'countries':type==='university'?'universities':type==='college'?'colleges':type==='curriculum'?'curricula':type==='resource'?'resources':type==='education'?'education':type==='tool'?'tools':'testimonials'}`;ensureDirectory(dir);
 const file=path.join(dir,slug+(['testimonial','author'].includes(type)?'.json':'.md'));
 const q=JSON.stringify;
 const body=type==='tool'?`---\nuid: ${q('tool-'+slug)}\nslug: ${q(slug)}\nstrategicId: T-00\ntitle: ${q(title)}\ndescription: "أكمل الوصف قبل النشر"\ncategory: "حدد التصنيف"\naudience: ["المتعلمون"]\nversion: '1.0'\nimplementationId: ${q(slug)}\nstatus: draft\neditorialStatus: review\nsources: []\n---\n\nاكتب المحتوى الحقيقي هنا قبل النشر.\n`:type==='education'?`---\nuid: ${q('education-'+slug)}\nslug: ${q(slug)}\ntitle: ${q(title)}\ndescription: "أكمل الوصف قبل النشر"\ncategory: "حدد التصنيف"\nsection: teachers\naudience: ["المعلمون"]\ncategoryIds: ["planning"]\naudienceIds: ["teachers"]\nsubjectIds: ["teaching"]\ndomainIds: ["planning"]\npurposeIds: ["planning"]\nresourceTypeId: guide\nlearningObjectives: ["أكمل الهدف"]\nresourceType: "دليل"\nstatus: draft\neditorialStatus: review\nsources: []\n---\n\nاكتب المحتوى الحقيقي هنا قبل النشر.\n`:['program','subject','country','university','college','curriculum','resource','education','tool'].includes(type)?`---\nuid: ${q(type+'-'+slug)}\nslug: ${q(slug)}\ntitle: ${q(title)}\nnameAr: ${q(title)}\ndescription: "أكمل الوصف قبل النشر"\ncategory: "حدد التصنيف"\nstatus: draft\neditorialStatus: review\nofficialSources: []\n---\n\nاكتب المحتوى الحقيقي هنا قبل النشر.\n`:type==='author'?JSON.stringify({uid:'author-'+slug,slug,nameAr:title,status:'draft',founder:false},null,2)+'\n':type==='testimonial'?JSON.stringify({uid:slug,client:title,quote:'اكتب الرأي الحقيقي هنا',serviceType:'حدد الخدمة',relatedServices:[],consent:false,status:'draft',showOnHome:false},null,2)+'\n':`---\nuid: ${q(slug)}\nslug: ${q(slug)}\ntitle: ${q(title)}\ndescription: "أكمل الوصف قبل النشر"\ncategory: "حدد التصنيف"\nstatus: draft\nfeatured: false\nrelatedServices: []\nrelatedArticles: []\nrelatedProjects: []\n---\n\nاكتب المحتوى الحقيقي هنا قبل النشر.\n`;
 await writeFile(file,body,{flag:'wx'});console.log(`أنشئت مسودة ${file} — أكملها وراجعها قبل النشر.`);
}catch(e){console.error(e.message);process.exitCode=1}finally{rl.close()}
