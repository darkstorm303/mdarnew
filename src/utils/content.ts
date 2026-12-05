import {getCollection} from 'astro:content';
import type {CollectionEntry} from 'astro:content';
import {imageInfo,type ImageInfo} from './images';
import {entityGraph} from './graph';
import {implementation} from '../config/tool-implementations';
import {verifyTemplateFile} from '../template-files/verify.mjs';

type Article=CollectionEntry<'articles'>;
type Project=CollectionEntry<'projects'>;
type Testimonial=CollectionEntry<'testimonials'>;
export const articleUrl=(slug:string)=>`/guides/${slug}/`;
export const projectUrl=(slug:string)=>`/portfolio/${slug}/`;
const placeholders=['أكمل الوصف قبل النشر','حدد التصنيف','اكتب المحتوى الحقيقي هنا قبل النشر','اكتب الرأي الحقيقي هنا','حدد الخدمة'];
function validatePublished(entry:Article|Project|Testimonial){
 const serialized=JSON.stringify(entry.data)+(('body' in entry&&entry.body)||'');
 if(placeholders.some(s=>serialized.includes(s)))throw new Error(`Placeholder in published content: ${entry.data.uid}`);
 if('body' in entry){if(/!\[|<\s*(?:img|picture|source)\b/i.test(entry.body||''))throw new Error(`Images in published Markdown body are not allowed; use image fields: ${entry.data.uid}`);const plain=(entry.body||'').replace(/<!--(?:.|\n)*?-->/g,'').replace(/[\s#*`_~>\-\[\]()!]/g,'');if(!plain)throw new Error(`Empty published body: ${entry.data.uid}`)}
}
export async function content(){
 const [pages,articles,projects,testimonials,authors,programs,subjects,countries,universities,colleges,curricula,resources,education,tools,templates]=await Promise.all([getCollection('pages'),getCollection('articles'),getCollection('projects'),getCollection('testimonials'),getCollection('authors'),getCollection('programs'),getCollection('subjects'),getCollection('countries'),getCollection('universities'),getCollection('colleges'),getCollection('curricula'),getCollection('resources'),getCollection('education'),getCollection('tools'),getCollection('templates')]);
 const ids=new Set<string>();
 for(const entry of [...articles,...projects,...testimonials,...authors,...programs,...subjects,...countries,...universities,...colleges,...curricula,...resources,...education,...tools,...templates]){if(ids.has(entry.data.uid))throw new Error(`Duplicate content uid: ${entry.data.uid}`);ids.add(entry.data.uid)}
 const routes=new Set<string>();const titles=new Map<string,string>();
 for(const page of pages){if(routes.has(page.data.url))throw new Error(`Duplicate legacy route: ${page.data.url}`);routes.add(page.data.url);titles.set(page.data.url,page.data.heading)}
 for(const url of ['/404/','/robots.txt','/sitemap.xml','/sitemap-index.xml','/programs/','/subjects/','/teachers/','/school/','/school/primary/','/school/middle/','/school/secondary/','/tools/','/templates/','/template-files/']){if(routes.has(url))throw new Error(`Reserved route collision: ${url}`);routes.add(url)};
 for(const entry of articles){const url=articleUrl(entry.data.slug);if(routes.has(url))throw new Error(`Duplicate content route: ${url}`);routes.add(url)}
 for(const entry of projects){const url=projectUrl(entry.data.slug);if(routes.has(url))throw new Error(`Duplicate content route: ${url}`);routes.add(url)}
 for(const [entries,base] of [[programs,'programs'],[subjects,'subjects']] as const)for(const entry of entries){const url=`/${base}/${entry.data.slug}/`;if(routes.has(url))throw new Error(`Duplicate academic route: ${url}`);routes.add(url)}
 for(const entry of education){const url=`/${entry.data.section}/${entry.data.slug}/`;if(routes.has(url))throw new Error(`Duplicate education route: ${url}`);routes.add(url)}
 for(const entry of tools){const url=`/tools/${entry.data.slug}/`;if(routes.has(url))throw new Error(`Duplicate tool route: ${url}`);routes.add(url)}
 for(const entry of templates){const url=`/templates/${entry.data.slug}/`;if(routes.has(url))throw new Error(`Duplicate template route: ${url}`);routes.add(url)}
 for(const entry of authors){const url=`/authors/${entry.data.slug}/`;if(routes.has(url)||url==='/authors/')throw new Error(`Duplicate content route: ${url}`);routes.add(url)}
 if(routes.has('/authors/'))throw new Error('Duplicate content route: /authors/');routes.add('/authors/');
 const academicCountries=countries.filter(e=>e.data.status==='published'),academicUniversities=universities.filter(e=>e.data.status==='published'),academicColleges=colleges.filter(e=>e.data.status==='published'),academicCurricula=curricula.filter(e=>e.data.status==='published'),academicResources=resources.filter(e=>e.data.status==='published');
 const academicPrograms=programs.filter(e=>e.data.status==='published'),academicSubjects=subjects.filter(e=>e.data.status==='published');
 const universityUrls=new Set<string>();for(const u of academicUniversities){const url=u.data.legacyUrl;if(!url||!pages.some(p=>p.data.url===url)||universityUrls.has(url))throw new Error(`Missing, invalid or duplicate legacy university route: ${u.data.uid}`);universityUrls.add(url)}
 for(const entry of [...academicPrograms,...academicSubjects,...academicCountries,...academicUniversities,...academicColleges,...academicCurricula,...academicResources]){if(!entry.body?.trim()||!entry.data.officialSources.length)throw new Error(`Academic content needs body and sources: ${entry.data.uid}`);const value=JSON.stringify(entry.data)+entry.body;if(placeholders.some(s=>value.includes(s)))throw new Error(`Placeholder in academic content: ${entry.data.uid}`);for(const id of [entry.data.countryId,entry.data.universityId,entry.data.collegeId,...entry.data.curriculumIds,...(entry.collection==='curricula'||entry.data.universityId||entry.data.collegeId?[...entry.data.programIds,...entry.data.subjectIds]:[])].filter(Boolean)){if(!entry.data.relationEvidence.some(e=>e.targetId===id&&entry.data.officialSources.some(s=>s.url===e.url)))throw new Error(`Official relation evidence missing: ${entry.data.uid} ${id}`)}}
 const educational=education.filter(e=>e.data.status==='published');for(const e of educational){if(!e.body?.trim()||!e.data.sources.length)throw new Error(`Education body and sources required: ${e.data.uid}`);if(placeholders.some(p=>(JSON.stringify(e.data)+e.body).includes(p)))throw new Error(`Education placeholder: ${e.data.uid}`);}
 const publicTools=tools.filter(e=>e.data.status==='published');
 for(const e of publicTools){const impl=implementation(e.data.implementationId);if(!impl||impl.uid!==e.data.uid||impl.slug!==e.data.slug||impl.strategicId!==e.data.strategicId)throw new Error(`Missing or mismatched tool implementation: ${e.data.uid}`);if(!e.body?.trim()||!e.data.sources.length)throw new Error(`Tool body and sources required: ${e.data.uid}`);if(/<\s*[!/?a-z]|(?:javascript|data|vbscript)\s*:/i.test(e.body))throw new Error(`Unsafe tool content: ${e.data.uid}`);if(placeholders.some(p=>(JSON.stringify(e.data)+e.body).includes(p)))throw new Error(`Tool placeholder: ${e.data.uid}`)}
 const publicTemplates=templates.filter(e=>e.data.status==='published');const templateFiles=new Map<string,{file:string;size:number;sha256:string;mime:string}>();
 for(const e of publicTemplates){if(!e.body?.trim()||!e.data.sources.length)throw new Error(`Template body and sources required: ${e.data.uid}`);if(/<\s*[!/?a-z]|(?:javascript|data|vbscript)\s*:/i.test(e.body)||placeholders.some(p=>(JSON.stringify(e.data)+e.body).includes(p)))throw new Error(`Unsafe or incomplete template content: ${e.data.uid}`);for(const f of e.data.files){if(templateFiles.has(f.id))throw new Error(`Duplicate template file ${f.id}`);const fileRoute=`/template-files/${f.id}.xlsx`;if(routes.has(fileRoute))throw new Error(`Duplicate template file route ${fileRoute}`);routes.add(fileRoute);templateFiles.set(f.id,await verifyTemplateFile('content-media/templates',f))}}
 const publicAuthors=authors.filter(e=>e.data.status==='published');const authorById=new Map(publicAuthors.map(e=>[e.data.uid,e]));
 const a=articles.filter(e=>e.data.status==='published');const p=projects.filter(e=>e.data.status==='published');const t=testimonials.filter(e=>e.data.status==='published'&&e.data.consent);
 for(const e of [...a,...p,...t])validatePublished(e);
 for(const e of a){for(const id of [...e.data.authorIds,...e.data.editorIds,...e.data.reviewerIds])if(!authorById.has(id))throw new Error(`Missing or unpublished author ${id} in ${e.data.uid}`)}
 for(const e of a)titles.set(articleUrl(e.data.slug),e.data.title);
 for(const e of p)titles.set(projectUrl(e.data.slug),e.data.title);
 const images=new Map<string,ImageInfo>();
 async function addImage(im:{src:string;alt:string},owner:string){if(!images.has(im.src))images.set(im.src,await imageInfo(im,owner))}
 for(const e of a)if(e.data.image)await addImage(e.data.image,e.data.uid);
 for(const e of p)for(const im of e.data.images)await addImage(im,e.data.uid);
 for(const e of t)if(e.data.image)await addImage(e.data.image,e.data.uid);
 for(const e of publicAuthors)if(e.data.image)await addImage(e.data.image,e.data.uid);
 const check=(url:string,owner:string)=>{if(!titles.has(url))throw new Error(`Missing or unpublished related content ${url} in ${owner}`)};
 for(const e of [...a,...p]){for(const s of e.data.relatedServices)check(`/services/${s}/`,e.data.uid);for(const s of e.data.relatedArticles)check(articleUrl(s),e.data.uid);for(const s of e.data.relatedProjects)check(projectUrl(s),e.data.uid)}
 for(const e of publicAuthors){for(const s of e.data.relatedServices)check(`/services/${s}/`,e.data.uid);for(const s of e.data.relatedProjects)check(projectUrl(s),e.data.uid)}
 for(const e of t){for(const s of e.data.relatedServices)check(`/services/${s}/`,e.data.uid);if(e.data.relatedProject)check(projectUrl(e.data.relatedProject),e.data.uid)}
 const latest=(x:Article,y:Article)=>(y.data.publishedAt||'').localeCompare(x.data.publishedAt||'')||x.data.title.localeCompare(y.data.title,'ar');
 const serviceReviews=new Map<string,Testimonial[]>();for(const e of t)for(const s of e.data.relatedServices){const list=serviceReviews.get(s)||[];list.push(e);serviceReviews.set(s,list)}
 const authorArticles=new Map<string,Article[]>();for(const entry of a)for(const id of entry.data.authorIds){const list=authorArticles.get(id)||[];list.push(entry);authorArticles.set(id,list)}
 const registry={pages,publicTools,publicTemplates,templateFiles,educational,academicPrograms,academicSubjects,academicCountries,academicUniversities,academicColleges,academicCurricula,academicResources,authors:publicAuthors,authorById,authorArticles,articles:a.sort(latest),projects:p.sort((x:Project,y:Project)=>Number(y.data.featured)-Number(x.data.featured)||x.data.title.localeCompare(y.data.title,'ar')),testimonials:t.sort((x:Testimonial,y:Testimonial)=>(y.data.date||'').localeCompare(x.data.date||'')),serviceReviews,titles,images};
 return {...registry,graph:entityGraph(registry)};
}
export type ContentRegistry=Awaited<ReturnType<typeof content>>;
