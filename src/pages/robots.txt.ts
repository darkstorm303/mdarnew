import {site} from '../config/site';
export function GET(){return new Response(`User-agent: *\nAllow: /\nDisallow: /assets/images/manifest.json\nSitemap: ${site.url}/sitemap.xml\n`,{headers:{'Content-Type':'text/plain'}})}
