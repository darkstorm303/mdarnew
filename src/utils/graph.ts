import type {CollectionEntry} from 'astro:content';
import {site} from '../config/site';
import {universityGuideRelations,contextualRelations} from '../config/editorial-relations';
import {articleUrl,projectUrl} from './content';

export type EntityKind='Organization'|'WebSite'|'WebPage'|'Author'|'Service'|'Article'|'Project'|'Testimonial'|'University'|'College'|'AcademicProgram'|'Subject'|'Country'|'EducationalResource'|'TeacherResource'|'SchoolResource'|'Tool'|'Template'|'GlossaryTerm'|'Topic'|'Category'|'TrustEvidence'|'Source'|'Technology';
export type Entity={id:string;kind:EntityKind;name:string;url?:string};
export type Relation='founder'|'author'|'article'|'topic'|'source'|'service'|'project'|'relatedArticle'|'testimonial'|'technology';
export type Edge={from:string;relation:Relation;to:string};
const legacyKind=(id:string):EntityKind=>id.startsWith('services/')?'Service':id.startsWith('guides/')?'Article':id.startsWith('universities/')?'University':id.startsWith('portfolio/')&&id!=='portfolio/customer-feedback'?'Project':'WebPage';
type Data={pages:CollectionEntry<'pages'>[];authors:CollectionEntry<'authors'>[];articles:CollectionEntry<'articles'>[];projects:CollectionEntry<'projects'>[];testimonials:CollectionEntry<'testimonials'>[]};
export function entityGraph(data:Data){
 const nodes=new Map<string,Entity>(),edges:Edge[]=[];const byUrl=new Map<string,string>();
 function add(node:Entity){if(nodes.has(node.id))throw new Error(`Duplicate entity ${node.id}`);nodes.set(node.id,node);if(node.url)byUrl.set(node.url,node.id)}
 function edge(from:string,relation:Relation,to:string){if(!nodes.has(from)||!nodes.has(to))throw new Error(`Invalid entity relation ${from} ${relation} ${to}`);edges.push({from,relation,to})}
 add({id:'organization',kind:'Organization',name:site.name,url:site.url+'/'});add({id:'website',kind:'WebSite',name:site.name});
 for(const x of data.pages)add({id:`legacy:${x.id}`,kind:legacyKind(x.data.url.replace(/^\/|\/$/g,'')),name:x.data.heading,url:x.data.url});
 for(const x of data.authors)add({id:x.data.uid,kind:'Author',name:x.data.nameAr,url:`/authors/${x.data.slug}/`});
 for(const x of data.articles)add({id:x.data.uid,kind:'Article',name:x.data.title,url:articleUrl(x.data.slug)});
 for(const x of data.projects)add({id:x.data.uid,kind:'Project',name:x.data.title,url:projectUrl(x.data.slug)});
 for(const x of data.testimonials)add({id:x.data.uid,kind:'Testimonial',name:x.data.serviceType});
 for(const x of data.authors){edge('organization',x.data.founder?'founder':'author',x.data.uid);for(const topic of x.data.writingTopics){const id=`topic:${topic}`;if(!nodes.has(id))add({id,kind:'Topic',name:topic});edge(x.data.uid,'topic',id)}}
 for(const x of data.pages)if(legacyKind(x.data.url.replace(/^\/|\/$/g,''))==='Service')edge('organization','service',`legacy:${x.id}`);
 const link=(from:string,relation:Relation,url:string)=>{const id=byUrl.get(url);if(!id)throw new Error(`Missing graph relation ${url}`);edge(from,relation,id);return id};
 for(const [page,targets] of Object.entries(contextualRelations)){const from=byUrl.get(page);if(!from)throw new Error(`Missing graph source ${page}`);for(const url of targets)link(from,'relatedArticle',url)}
 for(const [university,guides] of Object.entries(universityGuideRelations)){const from=byUrl.get(university);if(!from)throw new Error(`Missing graph university ${university}`);for(const url of guides)link(from,'relatedArticle',url)}
 for(const x of data.articles){for(const id of x.data.authorIds){edge(x.data.uid,'author',id);edge(id,'article',x.data.uid)}for(const source of x.data.sources){const id=`source:${source.url}`;if(!nodes.has(id))add({id,kind:'Source',name:source.title,url:source.url});edge(x.data.uid,'source',id)}for(const s of x.data.relatedServices){const id=link(x.data.uid,'service',`/services/${s}/`);edge(id,'article',x.data.uid)}for(const s of x.data.relatedProjects)link(x.data.uid,'project',projectUrl(s));for(const s of x.data.relatedArticles)link(x.data.uid,'relatedArticle',articleUrl(s))}
 for(const x of data.projects){for(const s of x.data.relatedServices){const id=link(x.data.uid,'service',`/services/${s}/`);edge(id,'project',x.data.uid)}for(const t of x.data.technologies){const id=`technology:${t}`;if(!nodes.has(id))add({id,kind:'Technology',name:t});edge(x.data.uid,'technology',id)}}
 for(const x of data.testimonials)for(const s of x.data.relatedServices){const id=link(x.data.uid,'service',`/services/${s}/`);edge(id,'testimonial',x.data.uid)}
 return {nodes,edges,byUrl};
}
