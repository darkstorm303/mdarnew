import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
const base=process.env.BROWSER_BASE_URL||'http://127.0.0.1:4321';
const channel=process.env.BROWSER_CHANNEL||'chromium';
const executablePath=process.env.BROWSER_EXECUTABLE_PATH;
const fixtures={article:process.env.BROWSER_ARTICLE_PATH,project:process.env.BROWSER_PROJECT_PATH,reviewText:process.env.BROWSER_REVIEW_TEXT};
const hasFixtures=Boolean(fixtures.article&&fixtures.project&&fixtures.reviewText);
if(process.env.BROWSER_REQUIRE_FIXTURES==='1'&&!hasFixtures)throw new Error('Set BROWSER_ARTICLE_PATH, BROWSER_PROJECT_PATH and BROWSER_REVIEW_TEXT');
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{channel})});
const routes=['/','/services/','/services/network-engineering/','/guides/','/portfolio/','/portfolio/customer-feedback/','/universities/','/guides/research-proposal-checklist/','/universities/king-saud/','/portfolio/multi-site-network/','/contact/','/privacy/','/terms/',...(hasFixtures?[fixtures.article,fixtures.project]:[])];
const errors=[];const results=[];let cases=0;const reportDir=path.join(process.env.BROWSER_REPORT_DIR||'browser-reports',new Date().toISOString().replace(/[:.]/g,'-'));fs.mkdirSync(reportDir,{recursive:true});
try{
 for(const theme of ['light','dark'])for(const width of [360,390,430,768,1024,1440,1920]){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme});const page=await context.newPage();
  page.on('pageerror',e=>errors.push(`JS: ${e.message}`));page.on('console',m=>{if(m.type()==='error')errors.push(`console: ${m.text()}`)});
  for(const route of routes){
   const res=await page.goto(new URL(route,base).href,{waitUntil:'networkidle'});assert.equal(res?.status(),200,route);assert.equal(await page.locator('h1').count(),1,route);assert.equal(await page.locator('html').getAttribute('data-theme'),theme,route);
   assert.equal(await page.locator('.whatsapp-float').getAttribute('href'),'https://wa.me/966533409865');
   await page.evaluate(async()=>{for(const i of document.images){i.loading='eager'}await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,broken:[...document.images].filter(i=>i.currentSrc&&!i.naturalWidth).map(i=>i.currentSrc)}));
   results.push({route,theme,width,...state});if([390,1440].includes(width)&&['/','/services/','/services/network-engineering/',fixtures.article,fixtures.project].includes(route)){await page.screenshot({path:path.join(reportDir,`${theme}-${width}-${route.split('/').filter(Boolean).join('-')||'home'}.png`),fullPage:true})}
   if(width===390){const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();if(axe.violations.length)errors.push(`axe ${route}: ${JSON.stringify(axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})))}`)}
   assert.equal(state.overflow,false,`${route} overflow ${width} ${theme}`);assert.deepEqual(state.broken,[],`${route} images`);cases++;
  }
  await page.goto(new URL('/',base).href);await page.locator('#theme-toggle').click();await page.reload();assert.notEqual(await page.locator('html').getAttribute('data-theme'),theme,'theme persistence');
  if(width===390){await page.locator('#menu-toggle').click();assert.ok(await page.locator('#mobile-menu').isVisible());await page.keyboard.press('Escape');assert.ok(!(await page.locator('#mobile-menu').isVisible()))}
  await page.goto(new URL('/portfolio/',base).href);await page.locator('[data-filter="network"]').click();assert.ok(await page.locator('[data-cat="network"]:visible').count()>0);assert.equal(await page.locator('[data-cat="cyber"]:visible').count(),0);
  await page.goto(new URL('/universities/',base).href);await page.locator('#uni-search').fill('الملك سعود');assert.ok(await page.locator('.uni-card:visible').count()>0);await page.locator('#uni-search').fill('');await page.locator('[data-uni-filter="أهلية"]').click();assert.equal(await page.locator('.uni-card:visible').count(),15);
  await page.goto(new URL(hasFixtures?fixtures.project:'/portfolio/multi-site-network/',base).href);const first=page.locator('.gallery-item').first();assert.ok(await first.count());await first.click();assert.ok(await page.locator('#image-dialog').isVisible());await page.keyboard.press('Escape');assert.equal(await first.evaluate(e=>document.activeElement===e),true);
  if(hasFixtures){await page.goto(new URL('/portfolio/customer-feedback/',base).href);assert.ok((await page.locator('body').innerText()).includes(fixtures.reviewText));await page.goto(new URL('/services/network-engineering/',base).href);assert.ok((await page.locator('body').innerText()).includes(fixtures.reviewText))}
  await context.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});try{const page=await nojs.newPage();await page.goto(new URL('/services/',base).href);assert.equal(await page.locator('h1').count(),1);assert.ok(await page.locator('.service-card').count()>=10);if(hasFixtures){for(const route of [fixtures.article,fixtures.project,'/portfolio/customer-feedback/']){await page.goto(new URL(route,base).href);assert.equal(await page.locator('h1').count(),1)}}}finally{await nojs.close()}
 assert.deepEqual(errors,[]);console.log(JSON.stringify({cases,fixturesTested:hasFixtures,errors},null,2));
 if(!hasFixtures)console.log('Fixture pages and new testimonials were not tested; set BROWSER_* fixture variables or run RUN_BROWSER=1 npm run test:content.');
}catch(e){errors.push(String(e));throw e}finally{fs.writeFileSync(path.join(reportDir,'results.json'),JSON.stringify({base,cases,fixturesTested:hasFixtures,results,errors},null,2));await browser.close()}
