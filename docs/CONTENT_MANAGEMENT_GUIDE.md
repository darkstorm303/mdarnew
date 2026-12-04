# إدارة المحتوى والخصوصية

استخدم Node 22.23.4 أو أحدث (الأفضل Node 24) ثم `npm ci`. أنشئ مسودة محلية:

```sh
npm run content:new -- --type article
npm run content:new -- --type project
npm run content:new -- --type testimonial
```
تُحفظ في `private-content/articles` أو `projects` أو `testimonials`، وهي مستثناة من Git وVercel والبناء. لا تستبدل الأداة ملفاً موجوداً. املأ البيانات الحقيقية حسب `CONTENT_TEMPLATES.md`، واترك التواريخ والمؤلف والنتائج غير المعروفة فارغة. **لا تحفظ بيانات حساسة أو مسودات خاصة في `src/content` أو `public` أو GitHub العام**؛ `draft` و`noindex` ليسا حماية للملفات المتتبعة. الملفات الخاصة هنا غير مشفرة، ولحمايتها من مستخدمين آخرين استخدم صلاحيات الجهاز المناسبة.

## اعتماد صورة
ضع الصورة الخاصة تحت `content-media/private/` مثلاً `projects/sample.jpg`. بعد موافقة العميل ومراجعة الصورة ومحتواها، نفذ:

```sh
npm run content:media:approve -- --source projects/sample.jpg --output projects/sample.jpg --confirm
```
تنشئ الأداة نسخة منزوعة metadata بالاتجاه الصحيح في `content-media/published/projects/sample.jpg` دون استبدال موجود أو حذف الأصل. استخدم `/content-media/published/projects/sample.jpg` مع نص بديل دقيق. تُقبل JPEG وPNG وWebP وAVIF غير المتحركة بأسماء لاتينية وأرقام وشرطات ونقاط، ولا تُقبل symlinks أو `..`. يتحقق البناء من الملف ويستخدم أبعاده. الروابط القديمة المسموح بها في `public/assets/images` مستمرة. لا تضع صوراً جديدة في public. لإلزام سياسة الاعتماد لا تُدرج صور Markdown أو HTML داخل جسم مقال أو مشروع منشور؛ استخدم حقول `image` أو `images` فقط.

**المجلد المعتمد قابل للرفع إلى Git العام:** لا تعتمد صورة أو اسماً أو ملفاً خاصاً قبل الإذن الحقيقي ومراجعة الصورة بأكملها؛ إزالة EXIF لا تزيل بيانات مرئية أو تضمن الموافقة. ملفات `private-content` و`content-media/private` مستثناة من Git وVercel؛ المجلد `content-media/published` ليس مستثنى، كي يعمل البناء البعيد. أي ملف معتمد متتبع قد يُشاهد حتى قبل ظهوره في الموقع.

## اعتماد محتوى
بعد المراجعة استبدل كل تعليمات القالب بمعلومات موثقة واضبط `status: published`، وفي رأي العميل `consent: true` بعد الحصول على الموافقة الفعلية. ثم:

```sh
npm run content:approve -- --type article --id my-article --confirm
npm run content:approve -- --type project --id my-project --confirm
npm run content:approve -- --type testimonial --id my-review --confirm
```
اسم ID هو اسم ملف المسودة دون الامتداد. يبني الأمر في مجلد مؤقت للتأكد من المخطط والعلاقات والأصول قبل الإبقاء على النسخة في `src/content`. لا يستبدل الملفات هناك، ويبقى الأصل في المسودات الخاصة. راجع فرق Git مجدداً قبل حفظ أو رفع النسخة التحريرية. يمكن تعديل السجل المعتمد مباشرة بعد المراجعة، لكن لا تنقل إليه بيانات سرية. إعادة الاعتماد تتطلب إدارة التعديلات يدوياً بعد مراجعة الملف القائم؛ لا حذف تلقائي.

## اختبارات Bash
```sh
npm run check
npm run build
npm test
npm run test:content
npm run test:remote
npx playwright install chromium
RUN_BROWSER=1 npm run test:content
# أو Edge:
BROWSER_CHANNEL=msedge RUN_BROWSER=1 npm run test:content
# خادم خارجي للاختبار:
BROWSER_BASE_URL=http://127.0.0.1:4321 npm run test:browser
```

## PowerShell على Windows
```powershell
npm run check
npm run build
npm test
npm run test:content
npm run test:remote
npx playwright install chromium
$env:RUN_BROWSER='1'; npm run test:content; Remove-Item Env:RUN_BROWSER
$env:BROWSER_CHANNEL='msedge'; $env:RUN_BROWSER='1'; npm run test:content
Remove-Item Env:BROWSER_CHANNEL, Env:RUN_BROWSER
$env:BROWSER_BASE_URL='http://127.0.0.1:4321'; npm run test:browser
Remove-Item Env:BROWSER_BASE_URL
```
يمكن تحديد `BROWSER_EXECUTABLE_PATH` لمتصفح مثبت و`BROWSER_REPORT_DIR` لمسار التقارير؛ اللقطات ونتائج JSON تُحفظ في `browser-reports` افتراضياً ولا تدخل Git. دون إعداد عينات أو `RUN_BROWSER=1` لا يُختبر المحتوى الجديد ويُعلن ذلك. اختبار symlink يفشل برسالة واضحة إذا لم تتوفر الصلاحية؛ فعّل Developer Mode أو صلاحية مناسبة في Windows وأعده. لم يُختبر Windows في بيئة التنفيذ هذه.

اختبارات المحتوى والنسخة النظيفة تنشئ ملفات فريدة وتزيل ما تملكه فقط وتعيد البناء؛ لا تشغلها بالتوازي مع التحرير أو اختبارات أخرى أو خادم تطوير على المستودع نفسه. `test:remote` ينشئ نسخة Git-eligible محلية مؤقتة وينفذ `npm ci` دون رفع. لا تنفذ أي نشر من هذه التعليمات.
