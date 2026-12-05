// Run against an isolated build containing reviewed test fixtures, never production drafts.
import {chromium} from '@playwright/test';import AxeBuilder from '@axe-core/playwright';import assert from 'node:assert/strict';
const base=process.env.BROWSER_BASE_URL||'http://127.0.0.1:4321';const executablePath=process.env.BROWSER_EXECUTABLE_PATH;const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
try{
 for(const theme of ['light','dark'])for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of ['/teachers/','/school/','/school/primary/','/school/middle/','/school/secondary/','/teachers/student-tracking-excel/','/school/fractions-basics/']){
   const r=await page.goto(new URL(route,base).href);assert.equal(r?.status(),200,route);assert.equal(await page.locator('html').getAttribute('dir'),'rtl');assert.equal(await page.locator('html').getAttribute('data-theme'),theme);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route);assert.equal(await page.locator('h1').count(),1);const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(axe.violations.map(v=>v.id),[],`${route}: axe`);
  }
  await page.goto(new URL('/teachers/',base).href);await page.getByLabel('بحث في العنوان والوصف والتصنيف').fill('سجل');assert((await page.locator('[data-education-card]:visible').count())>0);await page.getByLabel('التصنيف').selectOption('professional');assert.equal(await page.locator('[data-education-card]:visible').count(),1);await page.getByLabel('بحث في العنوان والوصف والتصنيف').fill('لا تطابق إطلاقا');assert(await page.locator('[data-no-results]').isVisible());await page.getByRole('button',{name:'إعادة ضبط التصفية'}).focus();await page.keyboard.press('Enter');assert((await page.locator('[data-education-card]:visible').count())>1);assert.deepEqual(errors,[]);await context.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const page=await nojs.newPage();await page.goto(new URL('/teachers/',base).href);assert((await page.locator('[data-education-card]:visible').count())>0);assert.equal(await page.locator('[data-filter-form]').isVisible(),false);await nojs.close();console.log('Educational browser, filtering, axe, themes and no-JS checks passed.');
}finally{await browser.close()}
