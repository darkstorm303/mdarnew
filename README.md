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

## إدارة المحتوى الجديدة
لإضافة مسودة مقال أو مشروع أو رأي عميل استخدم `npm run content:new -- --type article` (أو `project` أو `testimonial`). راجع `docs/CONTENT_MANAGEMENT_GUIDE.md` و`docs/CONTENT_TEMPLATES.md` قبل النشر و`docs/CONTENT_ARCHITECTURE.md` للمعمارية والقيود. اختبار الإضافة والتعارضات: `npm run test:content`. تتطلب حزمة Astro المثبتة Node 22.23.4 على الأقل؛ يوصى بـ Node 24.

مسودات المحتوى الجديدة في `private-content` والصور الخاصة في `content-media/private` مستثناة من Git. بعد مراجعة حقيقية تُعتمد الصور بأمر `npm run content:media:approve` والمحتوى بـ `npm run content:approve` كما في دليل الإدارة. صور `content-media/published` قابلة للتتبع والبناء البعيد، فلا تضع فيها بيانات خاصة. راجع الدليل لخطوات PowerShell وBash والاختبارات.
تأكيد جاهزية بناء نسخة محلية من الملفات القابلة للتتبع: `npm run test:remote`؛ تشغيله يتطلب إمكانية `npm ci` ويستخدم عينات مؤقتة دون نشر.

### المؤلفون والكيانات
راجع [دليل المؤلفين](docs/AUTHOR_MANAGEMENT_GUIDE.md) و[معمارية الكيانات](docs/ENTITY_ARCHITECTURE.md) و[محرك Schema](docs/SCHEMA_ENGINE.md). تحقق محلياً بأمر `npm run test:schema` إضافة إلى اختبارات المحتوى والموقع.

### تدقيق SEO المحلي
`npm run test:seo` ينتج تقريراً خاصاً في `docs/seo/reports/`، ويكمله اختبارا الموقع وSchema. انظر [حدود البوابة](docs/SEO_QUALITY_GATES.md) و[دليل التحليلات](docs/SEARCH_ANALYTICS_GUIDE.md). مرحلة SEO الثالثة قيد الاستكمال ولا تُعد نتائج البحث أو النشر مثبتة.

### ذكاء الكلمات والتحليلات (أولي)
للتشغيل المحلي انظر [دليل الكلمات](docs/KEYWORD_MANAGEMENT_GUIDE.md) و[استيراد التحليلات](docs/SEO_ANALYTICS_IMPORT_GUIDE.md). يتطلب محرك الكلمات وثائق الاستراتيجية الخاصة غير المضمنة في Git؛ لا تنشر مخرجاته. لا تزال المرحلة 03.1 غير مكتملة.

تقدم 03.2 وقيود التصنيف الآلي موثقة في [محرك الكلمات](docs/KEYWORD_INTELLIGENCE_ENGINE.md)؛ التقارير التفصيلية خاصة محلية وليست جاهزة للنشر.

مركز الثقة في `/about/#trust` يوضح الشروط التجارية المعتمدة بحسب الاتفاق، ولا يحل محل المراجعة القانونية للشروط والخصوصية. مراجعة صور الأعمال والمسودات قبل النشر لازمة.
