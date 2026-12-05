// Run only against an isolated build where the owner-approved fixture is published.
import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const base=process.env.TOOLS_TEST_BASE;
test.skip(!base,'Set TOOLS_TEST_BASE to the isolated simulation server.');
test('weighted grades: interaction, RTL, themes, mobile and accessibility',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(`${base}/tools/weighted-grades/`);
 const tool=page.locator('.weighted-tool');await expect(tool).toBeVisible();
 expect(await tool.evaluate(el=>getComputedStyle(el).direction)).toBe('rtl');
 await tool.getByRole('button',{name:'تحميل مثال'}).click();
 await tool.getByRole('button',{name:'احسب النتيجة'}).click();
 await expect(tool.locator('[data-results]')).toContainText('86%');
 await tool.getByRole('button',{name:'إضافة تقييم'}).click();
 await expect(tool.locator('fieldset')).toHaveCount(3);
 await tool.locator('fieldset').last().getByRole('button',{name:'حذف التقييم'}).click();
 await expect(tool.locator('fieldset')).toHaveCount(2);
 await tool.locator('fieldset').first().locator('[data-field="score"]').fill('101');
 await tool.getByRole('button',{name:'احسب النتيجة'}).click();await expect(tool.getByRole('alert')).toBeVisible();
 await tool.getByRole('button',{name:'إعادة ضبط'}).click();await expect(tool.locator('fieldset')).toHaveCount(1);await expect(tool.locator('[data-results]')).toBeHidden();
 for(const theme of ['light','dark']){await page.emulateMedia({colorScheme:theme});const findings=await new AxeBuilder({page}).include('.weighted-tool').analyze();expect(findings.violations).toEqual([])}
});
