# مرجع قوالب المحتوى

الأوامر تنشئ مسودات قصيرة؛ جميع النصوص التالية وصف للحقول وليست محتوى للنشر. النصوص والقوائم YAML بين `---` ثم محتوى Markdown للمقالات والمشاريع. اقتبس التواريخ مثل `'2024-01-01'`. حقول مشتركة إلزامية: `uid`, `slug` (حروف لاتينية صغيرة وأرقام وشرطات)، `title`, `description`, `category`؛ `status: draft|published` الافتراضي draft. `uid` فريد في المجموعات الثلاث، وslug لا يكرر مساراً قديماً أو جديداً حتى في مسودة. اختياري: `featured: true`, `relatedServices`, `relatedArticles`, `relatedProjects` قوائم slugs، و`seo: {title, description, canonical, noindex}`. `canonical` عنوان HTTPS مطلق.

## مقال
إضافة إلى الحقول المشتركة: `topics`, `tags`, `audiences` قوائم نصوص؛ `image: {src, alt}`؛ `author` اسم حقيقي؛ `publishedAt`, `updatedAt` تواريخ فعلية ISO؛ `sources` قائمة `{title, url}`؛ `faqs` قائمة `{question, answer}`؛ `relatedSubjects` قائمة معرفات محجوزة للمستقبل. جسم Markdown هو المحتوى. المصادر والأسئلة تظهر بالصفحة؛ موضوعات ووسوم وجمهور ومقررات محفوظة للربط المستقبلي. لا يلزم تاريخ مجهول.

## مشروع
الحقول المشتركة بالإضافة إلى `filterCategory` (واحد من `network`, `cyber`, `forensics`, `mobile`, `iot`, `teacher`, `research`, `software`, `reverse`)، و`technologies`, `tools`, `requirements`, `stages`, `testResults`, `lessons` قوائم نصوص؛ `problem`, `methodology` نصان؛ `images` قائمة `{src, alt}`. الجسم Markdown. لا تضف نتائج غير موثقة.

## رأي JSON
`uid`, `client`, `quote`, `serviceType`, `consent` مطلوبة؛ و`status`, `relatedServices` قائمة، `relatedProject` slug، `image: {src, alt}`, `date` تاريخ ISO، `featured`, `showOnHome` اختيارية. النشر يتطلب حالة published وموافقة حقيقية `consent: true`. `featured` بيانات محفوظة و`showOnHome` مفتاح العرض في الرئيسية. القائمة والأسماء والصور تخضع لمراجعة الخصوصية اليدوية.

## تحديث 01.2 — المسودات والصور
تُكتب المسودات الحساسة في `private-content` لا في `src/content`. صورها في `content-media/private`. بعد الموافقة الفعلية استخدم أمر `content:media:approve`، ثم مرر المسار `/content-media/published/projects/example.webp` في `src` مع `alt`. حدد `status: published` في النسخة الخاصة المراجعة ثم `content:approve`. ملفات published متاحة في Git وعمومية؛ لا تنقل إليها سراً. لا تُعد بيانات EXIF المنزوعة بديلاً عن مراجعة محتوى الصورة وموافقة صاحبها. التفاصيل والأوامر في دليل الإدارة.
لا تُدرج صوراً داخل جسم Markdown للمحتوى المنشور؛ أدرجها في حقول `image` أو `images` لكي تمر عبر فحص الاعتماد. يجوز تحرير المسودات الخاصة بحرية قبل تحويلها إلى نسخة مراجعة للنشر.
