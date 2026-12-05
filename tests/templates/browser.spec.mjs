// Run against a separately served, isolated approval simulation only.
import {test,expect} from '@playwright/test';import AxeBuilder from '@axe-core/playwright';import {createHash} from 'node:crypto';import fs from 'node:fs';
const base=process.env.TEMPLATES_TEST_BASE,expected=process.env.TEMPLATES_TEST_SHA256;
test.skip(!base||!expected,'Set TEMPLATES_TEST_BASE and TEMPLATES_TEST_SHA256 for an isolated approved fixture.');
test('library, download, RTL, mobile and accessibility',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});const page=await context.newPage();await page.goto(`${base}/templates/`);await expect(page.getByRole('link',{name:'قالب سجل متابعة الطلاب باستخدام Excel'})).toBeVisible();await page.goto(`${base}/templates/student-tracker/`);await expect(page.locator('h1')).toContainText('سجل متابعة الطلاب');expect(await page.locator('html').getAttribute('dir')).toBe('rtl');const [download]=await Promise.all([page.waitForEvent('download'),page.locator('a[download]').click()]);expect(createHash('sha256').update(fs.readFileSync(await download.path())).digest('hex')).toBe(expected);
 for(const theme of ['light','dark']){await page.emulateMedia({colorScheme:theme});const report=await new AxeBuilder({page}).analyze();expect(report.violations).toEqual([])}await context.close();
});
