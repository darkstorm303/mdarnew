import {load} from 'cheerio';
import {site} from '../config/site';
import type {CollectionEntry} from 'astro:content';
export type PageKind='webpage'|'collection'|'about'|'contact'|'service'|'article'|'project'|'university'|'profile';
export type Person=CollectionEntry<'authors'>['data'];
export type PageSchema={kind:PageKind;people?:Person[];editors?:Person[];reviewers?:Person[];profile?:Person;founder?:Person;relatedServices?:string[];items?:{name:string;url:string}[];publishedAt?:string;updatedAt?:string;reviewedAt?:string;sources?:{title:string;url:string}[];image?:{src:string;alt:string};};
export type PageData=CollectionEntry<'pages'>['data'] & {seo?:{canonical?:string;noindex?:boolean};schema?:PageSchema};
type Node={'@type':string;'@id'?:string;[key:string]:unknown};
const org=site.url+'/#organization',website=site.url+'/#website';
const abs=(url:string)=>new URL(url,site.url).href;
const personId=(p:Person)=>abs(`/authors/${p.slug}/`)+'#person';
const person=(p:Person):Node=>({'@type':'Person','@id':personId(p),name:p.nameAr,url:abs(`/authors/${p.slug}/`)});
export function legacyPageKind(id:string):PageKind{
 if(id==='about')return 'about';if(id==='contact')return 'contact';if(id==='portfolio/customer-feedback')return 'collection';
 if(id.startsWith('services/'))return 'service';if(id.startsWith('guides/'))return 'article';if(id.startsWith('portfolio/'))return 'project';if(id.startsWith('universities/'))return 'university';
 return ['services','guides','portfolio','universities'].includes(id)?'collection':'webpage';
}
export function visibleBreadcrumbs(page:PageData){
 if(page.html){const $=load(page.html),crumb=$('.crumbs').first();if(!crumb.length)return [];return crumb.children().toArray().map(el=>{const text=$(el).text().trim();return text&&text!=='←'?{name:text,url:$(el).is('a')?$(el).attr('href'):undefined}:undefined}).filter((x):x is {name:string;url:string|undefined}=>Boolean(x));}
 return page.breadcrumbs.length?[...page.breadcrumbs,{name:page.heading,url:page.url}]:[];
}
export function buildSchema(page:PageData){
 const canonical=page.seo?.canonical||abs(page.url),cfg=page.schema||{kind:'webpage' as const};
 const webType=cfg.kind==='about'?'AboutPage':cfg.kind==='contact'?'ContactPage':cfg.kind==='collection'?'CollectionPage':cfg.kind==='profile'?'ProfilePage':'WebPage';
 const organization:Node={'@type':'Organization','@id':org,name:site.name,alternateName:site.englishName,url:site.url,telephone:site.phone,logo:abs('/brand/mdar-logo-light.webp')};
 if(cfg.founder)organization.founder={'@id':personId(cfg.founder)};
 const web:Node={'@type':webType,'@id':canonical+'#page',url:canonical,name:page.title,description:page.description,inLanguage:'ar-SA',isPartOf:{'@id':website}};
 const graph:Node[]=[organization,{'@type':'WebSite','@id':website,url:site.url,name:site.name,inLanguage:'ar-SA',publisher:{'@id':org}},web];
 if(cfg.kind==='service'){const id=canonical+'#service';web.mainEntity={'@id':id};graph.push({'@type':'Service','@id':id,name:page.heading,description:page.description,provider:{'@id':org},url:canonical})}
 if(cfg.kind==='article'){
  const id=canonical+'#article';web.mainEntity={'@id':id};const article:Node={'@type':'Article','@id':id,headline:page.heading,description:page.description,mainEntityOfPage:{'@id':canonical+'#page'},publisher:{'@id':org}};
  if(cfg.people?.length)article.author=cfg.people.map(person);if(cfg.editors?.length)article.editor=cfg.editors.map(person);if(cfg.reviewers?.length)web.reviewedBy=cfg.reviewers.map(person);
  if(cfg.publishedAt)article.datePublished=cfg.publishedAt;if(cfg.updatedAt)article.dateModified=cfg.updatedAt;if(cfg.reviewedAt)web.lastReviewed=cfg.reviewedAt;
  if(cfg.relatedServices?.length)article.about=cfg.relatedServices.map(url=>({'@id':abs(url)+'#service'}));
  if(cfg.sources?.length)article.citation=cfg.sources.map(s=>s.url);if(cfg.image)article.image=abs(cfg.image.src);graph.push(article);
 }
 if(cfg.kind==='project'){const id=canonical+'#work';web.mainEntity={'@id':id};graph.push({'@type':'CreativeWork','@id':id,name:page.heading,url:canonical,description:page.description,...(cfg.relatedServices?.length?{about:cfg.relatedServices.map(url=>({'@id':abs(url)+'#service'}))}:{})})}
 if(cfg.kind==='profile'&&cfg.profile){const p=person(cfg.profile);p.jobTitle=cfg.profile.roleAr;p.description=cfg.profile.biography;if(cfg.profile.image)p.image=abs(cfg.profile.image.src);graph.push(p);web.mainEntity={'@id':personId(cfg.profile)}}
 if(cfg.items?.length)graph.push({'@type':'ItemList','@id':canonical+'#list',itemListElement:cfg.items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,url:abs(item.url)}))});
 if(page.faqs.length)graph.push({'@type':'FAQPage','@id':canonical+'#faq',mainEntity:page.faqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))});
 const crumbs=visibleBreadcrumbs(page);if(crumbs.length>=2)graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumbs',itemListElement:crumbs.map((b,i)=>({'@type':'ListItem',position:i+1,name:b.name,...(b.url?{item:abs(b.url)}:{})}))});
 validateSchema(graph);return {'@context':'https://schema.org','@graph':graph};
}
const allowed:Record<string,string[]>={Organization:['name','alternateName','url','telephone','logo','founder'],WebSite:['url','name','inLanguage','publisher'],WebPage:['url','name','description','inLanguage','isPartOf','mainEntity','reviewedBy','lastReviewed'],AboutPage:['url','name','description','inLanguage','isPartOf'],ContactPage:['url','name','description','inLanguage','isPartOf'],CollectionPage:['url','name','description','inLanguage','isPartOf'],ProfilePage:['url','name','description','inLanguage','isPartOf','mainEntity'],Service:['name','description','provider','url'],Article:['headline','description','mainEntityOfPage','publisher','author','editor','datePublished','dateModified','citation','image','about'],CreativeWork:['name','url','description','about'],Person:['name','url','jobTitle','description','image'],ItemList:['itemListElement'],FAQPage:['mainEntity'],BreadcrumbList:['itemListElement']};
export function validateSchema(graph:Node[]){const ids=new Set<string>();for(const node of graph){if(!allowed[node['@type']])throw new Error(`Unsupported schema type ${node['@type']}`);for(const key of Object.keys(node))if(!['@type','@id',...allowed[node['@type']]].includes(key))throw new Error(`Unsupported schema property ${node['@type']}.${key}`);if(node['@id']){if(ids.has(node['@id']))throw new Error(`Duplicate schema ID ${node['@id']}`);ids.add(node['@id'])}if(!node['@id'])throw new Error(`Missing schema ID for ${node['@type']}`)}}
