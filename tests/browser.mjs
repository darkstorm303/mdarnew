import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'msedge',headless:true});
fs.mkdirSync('docs/screenshots',{recursive:true});const results=[];const errors=[];
const routes=['/','/services/','/services/network-engineering/','/guides/research-proposal-checklist/','/universities/king-saud/','/portfolio/multi-site-network/','/contact/','/privacy/','/terms/'];
for(const theme of ['light','dark']){
 const context=await browser.newContext({colorScheme:theme});const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 for(const width of [360,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:900});
  for(const route of routes){await page.goto('http://127.0.0.1:4321'+route);await page.evaluate(()=>document.fonts.ready);const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,broken:[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src),theme:document.documentElement.dataset.theme}));results.push({theme,width,route,...state});if(state.overflow||state.broken.length)errors.push(JSON.stringify(results.at(-1)));
   if([390,1440].includes(width)&&routes.indexOf(route)<3){await page.evaluate(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}await Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode().catch(()=>{})));scrollTo(0,0)});await page.waitForFunction(()=>scrollY===0);await page.screenshot({path:`docs/screenshots/${route==='/'?'home':route.split('/').filter(Boolean).join('-')}-${theme}-${width}.png`,fullPage:true});}
  }
 }
 await page.setViewportSize({width:390,height:900});await page.goto('http://127.0.0.1:4321/');await page.locator('#menu-toggle').click();if(!await page.locator('#mobile-menu').isVisible())errors.push('menu failed');await page.keyboard.press('Escape');if(await page.locator('#mobile-menu').isVisible())errors.push('escape failed');await page.locator('#theme-toggle').click();await page.reload();if(await page.locator('html').getAttribute('data-theme')==theme)errors.push('theme persistence failed');
 await page.locator('#theme-toggle').click();
 for(const route of routes){await page.goto('http://127.0.0.1:4321'+route);const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();if(a.violations.length)errors.push({theme,route,axe:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))})}
 await page.goto('http://127.0.0.1:4321/universities/');await page.locator('#uni-search').fill('الملك سعود');if(await page.locator('.uni-card:visible').count()<1)errors.push('university search failed');await page.locator('#uni-search').fill('');await page.locator('[data-uni-filter="أهلية"]').click();if(await page.locator('.uni-card:visible').count()!==15)errors.push('university filter failed');
 await page.goto('http://127.0.0.1:4321/portfolio/multi-site-network/');const first=page.locator('.gallery-item').first();await first.click();if(!await page.locator('#image-dialog').isVisible())errors.push('gallery failed');await page.keyboard.press('Escape');if(!await first.evaluate(e=>document.activeElement===e))errors.push('gallery focus restore failed');
 await context.close();
}
const nojs=await browser.newContext({javaScriptEnabled:false});const page=await nojs.newPage();await page.goto('http://127.0.0.1:4321/services/');if(await page.locator('h1').count()!==1||await page.locator('.service-card').count()<10)errors.push('no JS content failed');await nojs.close();await browser.close();
fs.writeFileSync('docs/browser-test-results.json',JSON.stringify({cases:results.length,results,errors},null,2));console.log(JSON.stringify({cases:results.length,errors},null,2));if(errors.length)process.exitCode=1;
