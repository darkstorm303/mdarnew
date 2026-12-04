# بيانات البحث والمقارنة
خط أساس المالك للنسخة القديمة خاص في `docs/seo/baselines/`. `node scripts/search-compare.mjs earlier.json later.json` يقارن ملفين محليين موحدين بصيغة `{source,start,end,metrics:{clicks,impressions,ctr,averagePosition,indexedUrls,aiCitations,whatsappClicks}}` ويترك المفقود null؛ لا يجمع بيانات شخصية. لا يعد نقرة واتساب محادثة أو طلباً أو عميلاً. تتطلب مقارنة 30/60/90 يوماً مستقبلاً تحديد فترات متكافئة ومصدر واحد؛ السكربت لا يتحقق بعد من تساوي مدة الفترات أو يستورد CSV الأصلي أو تفاصيل الاستعلامات والصفحات والبلدان وgrounding queries. لا تتبع خارجي أو بيانات تحويل متاحة حالياً.

## IndexNow
`node scripts/indexnow-prepare.mjs changes.json` يقبل مصفوفة `{change:'added'|'updated'|'deleted',url}` على النطاق الحالي ويعد قائمة بلا شبكة أو مفتاح. ليست آلية إرسال بعد؛ يلزم لاحقاً تنفيذ الإرسال الاختياري الآمن بعد نشر معتمد، وتحقيق ملكية المفتاح وفق https://www.indexnow.org/documentation . لم تُرسل طلبات. لا تستخدم Google Indexing API لمحتوى غير مؤهل.

أُضيف مستورد CSV أولي؛ راجع SEO_ANALYTICS_IMPORT_GUIDE.md وحدوده قبل الاعتماد. الاستيراد اختُبر بعينات اصطناعية لا تقارير فعلية من المالك.

لم تتوفر تقارير المالك الأصلية، ولم تُوسع تغطية أعمدة المستورد في 03.2؛ استخدام CSV الاصطناعي لا يثبت جميع صيغ Google/Bing. راجع SEO_ANALYTICS_IMPORT_GUIDE.md.
