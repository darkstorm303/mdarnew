/** Stable editorial vocabulary; an audience level is not a curriculum claim. */
export const educationTaxonomy={
 categories:{professional:'الملفات والسجلات المهنية',planning:'التحضير والتخطيط',assessment:'التقويم والاختبارات',materials:'الوسائل التعليمية',design:'التصميم التعليمي',online:'التعليم الإلكتروني',classroom:'إدارة الصف',training:'التدريب والتطوير المهني',administration:'الموارد الإدارية والتعليمية',study:'مهارات الدراسة',subjects:'المواد والمفاهيم',research:'البحث والعروض'},
 audiences:{teachers:'المعلمون والمعلمات',students:'الطلاب والطالبات',parents:'أولياء الأمور',trainers:'المدربون',supervisors:'المشرفون التربويون',administrators:'الإدارة المدرسية'},
 stages:{primary:'المرحلة الابتدائية',middle:'المرحلة المتوسطة',secondary:'المرحلة الثانوية'},
 subjects:{math:'الرياضيات',arabic:'اللغة العربية',english:'اللغة الإنجليزية',science:'العلوم',digital:'المهارات الرقمية والحاسب',study:'مهارات الدراسة',research:'البحث والعروض',teaching:'الممارسة التعليمية'},
 domains:{literacy:'القراءة والفهم',numeracy:'الرياضيات',technology:'التقنية',planning:'التخطيط',assessment:'التقويم',learning:'مهارات التعلم',communication:'التواصل والعروض'},
 types:{guide:'دليل عملي',activity:'نشاط تعليمي',article:'مقال تعليمي',exercise:'تمرين'},
 purposes:{understand:'الفهم',practice:'التطبيق',planning:'التخطيط',assessment:'التقويم',support:'الدعم'},
 terms:{first:'الفصل الأول',second:'الفصل الثاني',third:'الفصل الثالث'},
 grades:{'grade-1':'الصف الأول','grade-2':'الصف الثاني','grade-3':'الصف الثالث','grade-4':'الصف الرابع','grade-5':'الصف الخامس','grade-6':'الصف السادس','grade-7':'الصف السابع','grade-8':'الصف الثامن','grade-9':'الصف التاسع','grade-10':'الصف العاشر','grade-11':'الصف الحادي عشر','grade-12':'الصف الثاني عشر'}
} as const;
export const gradeStages:Record<keyof typeof educationTaxonomy.grades,keyof typeof educationTaxonomy.stages>={'grade-1':'primary','grade-2':'primary','grade-3':'primary','grade-4':'primary','grade-5':'primary','grade-6':'primary','grade-7':'middle','grade-8':'middle','grade-9':'middle','grade-10':'secondary','grade-11':'secondary','grade-12':'secondary'};
// Grade mapping is a structural validation convention, not attribution to a national curriculum.
/** Editorial categorisation rules; not a statement of a national curriculum. */
export const sectionCategories={teachers:['professional','planning','assessment','materials','design','online','classroom','training','administration'],school:['study','subjects','research']} as const;
export const subjectDomains:Record<keyof typeof educationTaxonomy.subjects,readonly (keyof typeof educationTaxonomy.domains)[]>={math:['numeracy'],arabic:['literacy','communication'],english:['literacy','communication'],science:['learning','numeracy'],digital:['technology','assessment','learning'],study:['learning','planning'],research:['communication','literacy'],teaching:['planning','assessment','learning','communication','technology']};
