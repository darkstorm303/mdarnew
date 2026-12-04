# مدار الإنجاز | MDAR ALENJAZ

موقع خدمات أكاديمية وتقنية عربي RTL للسعودية والخليج، باستخدام Astro 7 وTypeScript strict وTailwind CSS 4. يولّد HTML ثابتاً لكل الصفحات دون SPA أو قاعدة بيانات أو تتبع خارجي.

## التشغيل
استخدم Node.js 24 ثم:
```bash
npm ci
npm run dev
```
افتح http://127.0.0.1:4321 . للفحص والبناء والمعاينة:
```bash
npm run check
npm run build
npm test
npm run preview
```
اختبار المتصفح: `node tests/browser.mjs` مع معاينة تعمل على 4321 وMicrosoft Edge محلي. النتائج واللقطات داخل docs.

## إضافة خدمة أو دليل
الصفحات في `src/content/pages.json` وتتحقق عبر `src/content.config.ts`. لكل صفحة id وurl وtitle وdescription وheading وhtml وfaqs وbreadcrumbs. HTML محلي موثوق فقط؛ لا تمرر مدخلات مستخدم إليه.

أضف سجل خدمة بمعرف `services/slug` ورابط `/services/slug/` وعنوان ووصف فريدين. ثم أضف بطاقة في `src/content/cards.json` وموضعها في صفحة الخدمات بواسطة `<div data-service-card="card-id"></div>`. حقل image هو اسم صورة المجال دون الامتداد. اربط الخدمة بأدلة وأعمال ذات صلة.

لإضافة دليل استخدم `guides/slug`، أضف مصادر الادعاءات وفهرساً وروابط سياقية، واربطه من صفحة الأدلة. لا تختلق تواريخ أو مؤلفين. يمكن إضافة مجموعة Markdown للأدلة الجديدة عند الحاجة؛ المجموعة الحالية تحفظ محتوى HTML المعقد دون خسارة روابط أو جداول.

## الهوية والصور وSEO
النطاق والاسم والهاتف والتنقل في `src/config/site.ts`. تغيير النطاق يتطلب إعادة البناء ومراجعة canonical وsitemap. Metadata من سجل الصفحة، وJSON-LD في `src/components/SEOHead.astro`، وFAQ مطابق للمحتوى الظاهر.

الشعاران في `public/brand`، وصورتا الواجهة في `src/assets/hero`، وصور المجالات في `src/assets/services`. راجع `docs/IMAGE_MAPPING.md`. صور الأعمال القديمة في `public/assets/images` للحفاظ على روابطها. لا تقص النصوص داخل الصور. الألوان والمسافات في `src/styles/global.css`.

## النشر والحماية
Vercel: Framework Astro، Build `npm run build`، Output `dist`، Install `npm ci`. راجع `docs/DEPLOYMENT_GUIDE.md`. لم تُنشر النسخة الجديدة.

المصدر القديم محفوظ ونسخته الكاملة في `.local-backup/original.zip`؛ لا تنشره أو research_sources. `scripts/migrate.mjs` للترحيل الأولي فقط وإعادة تشغيله تستبدل المحتوى المحرر في المجموعة.

راجع تقارير docs وAGENTS.md لقواعد العمل والنتائج والقيود.
