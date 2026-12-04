import {defineCollection} from 'astro:content';
import {z} from 'astro/zod';
import {file} from 'astro/loaders';
const pages=defineCollection({loader:file('src/content/pages.json'),schema:z.object({url:z.string(),title:z.string(),description:z.string(),heading:z.string(),html:z.string(),faqs:z.array(z.object({question:z.string(),answer:z.string()})),breadcrumbs:z.array(z.object({name:z.string(),url:z.string()}))})});
export const collections={pages};
