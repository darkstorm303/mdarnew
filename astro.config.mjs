import {defineConfig} from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import {site} from './src/config/site.ts';
export default defineConfig({site:site.url,output:'static',trailingSlash:'always',integrations:[sitemap({filter:url=>!url.endsWith('/404/')&&!url.endsWith('/404.html')})],vite:{plugins:[tailwindcss()]},devToolbar:{enabled:false}});
