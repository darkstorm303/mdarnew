# تجهيز Vercel

لم يُنشر المشروع ولم تُرفع تغييرات إلى GitHub.

1. استخدم Node.js 24 (البيئة المحلية 24.13.0) و`npm ci`.
2. نفّذ `npm run check` ثم `npm run build` ثم `npm test`.
3. Framework: Astro، Build: `npm run build`، Output: `dist`.
4. راجع النطاق في `src/config/site.ts` قبل البناء. لا تغير المسارات دون خريطة وتحويل دائم واحد مباشر.
5. Vercel يحتفظ بـcleanUrls وtrailingSlash. ملف 404.html هو صفحة الخطأ، لا rewrite شامل إلى الصفحة الرئيسية.
6. اختبر بيئة Preview: الملفات القديمة وملفات التحقق وsitemap وrobots وأكواد 404 و301/308 وإعدادات الحماية.
7. لا تفعّل noindex في الإنتاج. تأكد أن حماية Preview ليست سياسة robots الإنتاجية.

`public` وملفات البناء فقط تُنشر. `.local-backup` و`research_sources` والصور المرجعية والتقارير غير منشورة. CSP يسمح inline اللازمة لتهيئة المظهر وstyles؛ object-src none وframe-ancestors none وnosniff وسياسة referrer وصلاحيات مقيدة. موارد Astro المبصومة cache immutable؛ الصور القديمة cache يوم مع stale-while-revalidate كما في الأصل.

راجع سياسة CSP بعد كل وظيفة جديدة. لا تضع مفاتيح أو نماذج جمع بيانات أو تتبع خارجي دون قرار موثق. تفعيل الإنتاج يحتاج موافقة المالك الصريحة.
