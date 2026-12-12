-- ============================================================
-- مِنهاج / Minhaj — demo seed
-- Run after schema.sql. Safe to run more than once.
-- Lesson media URLs point at the app's own /media files; replace them with
-- your Supabase Storage URLs after uploading the real videos and PDFs.
-- ============================================================

insert into public.categories (id, name_ar, name_en, hue) values
  ('cat-programming', 'برمجة', 'Programming', 248),
  ('cat-design', 'تصميم', 'Design', 318),
  ('cat-business', 'أعمال ومحاسبة', 'Business', 24),
  ('cat-languages', 'لغات', 'Languages', 200),
  ('cat-data', 'بيانات', 'Data', 160),
  ('cat-marketing', 'تسويق', 'Marketing', 348)
on conflict (id) do update
  set name_ar = excluded.name_ar, name_en = excluded.name_en, hue = excluded.hue;

insert into public.courses
  (slug, title_ar, title_en, summary_ar, summary_en, description_ar, description_en,
   category_id, level, price, instructor_ar, instructor_en, accent, glyph, published)
values
  ('python-basics',
   'أساسيات البرمجة بـ Python', 'Programming Foundations with Python',
   'من أول سطر كود لحد ما تبني برنامج صغير بنفسك، بتمارين عملية في كل درس.',
   'From your first line of code to a small program you build yourself, with hands-on exercises.',
   'الكورس ده مبني للي ماعندوش أي خلفية برمجية. بنبدأ من طريقة تفكير الكمبيوتر، وبعدها المتغيرات والشروط واللوبات والدوال، وكل جزء وراه تمرين بتحله بنفسك.',
   'Built for people with no programming background. We start with how a computer thinks, then variables, conditions, loops and functions, each with an exercise you solve yourself.',
   'cat-programming', 'beginner', 750, 'م. أحمد شوقي', 'Ahmed Shawky', '#3a2bf0', 'PY', true),
  ('ui-ux-foundations',
   'تصميم واجهات المستخدم من الصفر', 'UI/UX Design from Scratch',
   'شغل التصميم الحقيقي: بحث، تخطيط، نسخ، وأخيرًا واجهة جاهزة للتسليم للمبرمج.',
   'Real design work: research, wireframes, prototypes, and a handoff-ready interface.',
   'الكورس بيغطي المسار الكامل لتصميم منتج رقمي: تفهم المستخدم، ترتب المحتوى، ترسم wireframe، تختار نظام ألوان وخطوط، وتسلّم ملف منظم للمبرمج.',
   'The full path of designing a digital product: understand the user, structure the content, draw wireframes, pick a colour and type system, and hand off an organised file.',
   'cat-design', 'beginner', 950, 'مريم عبد الرحمن', 'Mariam Abdelrahman', '#b0287f', 'UX', true),
  ('financial-accounting',
   'المحاسبة المالية للمشروعات الصغيرة', 'Financial Accounting for Small Business',
   'تقرأ ميزانيتك بنفسك، وتفرّق بين الربح والكاش، وتقفل الشهر من غير محاسب.',
   'Read your own numbers, tell profit from cash, and close the month without an accountant.',
   'الكورس معمول لأصحاب المشروعات الصغيرة والمحاسبين الجدد. بنغطي القيود الأساسية، قائمة الدخل، الميزانية، والتدفق النقدي.',
   'For small business owners and junior accountants: core entries, the income statement, the balance sheet and cash flow.',
   'cat-business', 'intermediate', 1200, 'أ. هالة منصور', 'Hala Mansour', '#b4631a', 'AC', true),
  ('english-interviews',
   'الإنجليزية لمقابلات العمل', 'English for Job Interviews',
   'الأسئلة اللي بتتكرر، والجمل اللي بتخلي إجابتك واضحة وواثقة.',
   'The questions that keep coming back, and the sentences that make your answers clear.',
   'الكورس مركز على موقف واحد: المقابلة. بنتدرب على تعريف نفسك، الحكاية بصيغة STAR، والأسئلة الصعبة.',
   'Focused on one situation: the interview. Introducing yourself, the STAR story, and the hard questions.',
   'cat-languages', 'intermediate', 600, 'Mr. Karim Fathy', 'Karim Fathy', '#0f6f9c', 'EN', true),
  ('data-analysis',
   'تحليل البيانات بـ Excel و Power BI', 'Data Analysis with Excel and Power BI',
   'من جدول مليان بيانات لتقرير بياخد قرار، بـ Pivot و DAX ولوحات تفاعلية.',
   'From a messy table to a decision-ready report with Pivots, DAX and interactive dashboards.',
   'بنبدأ بتنضيف البيانات، بعدها Pivot Tables، وبعدها Power Query و Power BI لبناء موديل ولوحة تحكم.',
   'Start with cleaning data, then Pivot Tables, then Power Query and Power BI to build a model and a dashboard.',
   'cat-data', 'intermediate', 1400, 'م. يوسف الشريف', 'Youssef El Sherif', '#0d7a5f', 'DA', true),
  ('digital-marketing',
   'التسويق الرقمي وإدارة الحملات', 'Digital Marketing and Campaign Management',
   'تخطط حملة بميزانية محددة، وتقرأ الأرقام، وتعرف توقف الإعلان اللي بيخسر.',
   'Plan a campaign on a set budget, read the numbers, and know when to kill an ad that loses.',
   'الكورس بيغطي المسار كامل: الجمهور، الرسالة، الميزانية، الإعلانات المدفوعة، والمحتوى.',
   'The whole path: audience, message, budget, paid ads and content.',
   'cat-marketing', 'beginner', 850, 'نور حسن', 'Nour Hassan', '#c02a3c', 'DM', true),
  ('cybersecurity-intro',
   'مقدمة في الأمن السيبراني', 'Introduction to Cybersecurity',
   'تفهم الهجوم عشان تحمي نفسك: شبكات، تشفير، وتطبيقات ويب.',
   'Understand the attack to defend: networks, cryptography and web applications.',
   'مدخل عملي للأمن السيبراني: نموذج التهديد، أنواع الهجمات الشائعة، أساسيات الشبكات والتشفير، و OWASP Top 10.',
   'A practical entry to security: threat modelling, common attacks, network and crypto basics, and the OWASP Top 10.',
   'cat-programming', 'advanced', 1600, 'م. طارق عبد الله', 'Tarek Abdallah', '#1b2a4a', 'SEC', true),
  ('calculus-grade12',
   'التفاضل للثانوية العامة', 'Calculus for Grade 12',
   'شرح مبسط للنهايات والاشتقاق مع حل مسائل الامتحان سنة بسنة.',
   'Limits and derivatives explained simply, with exam problems solved step by step.',
   'كورس مراجعة لطلاب الثانوية: النهايات، الاتصال، قواعد الاشتقاق، تطبيقات الاشتقاق، وأسئلة الامتحانات السابقة.',
   'A revision course for grade 12: limits, continuity, differentiation rules, applications, and past exam questions.',
   'cat-data', 'intermediate', 400, 'أ. محمد الجوهري', 'Mohamed El Gohary', '#5b3ea8', '∂', true)
on conflict (slug) do nothing;

insert into public.lessons
  (course_id, position, title_ar, title_en, type, source_url, duration_min, free_preview, summary_ar, summary_en)
select c.id, v.position, v.title_ar, v.title_en, v.type::lesson_type, v.source_url, v.duration_min, v.free_preview,
       'درس مصوّر مع أمثلة على الشاشة وملف تمارين.', 'A screen-recorded lesson with examples and an exercise file.'
from (values
  ('python-basics', 1, 'مقدمة: إزاي الكمبيوتر بيفكر', 'Intro: how a computer thinks', 'video', '/media/lesson-01.mp4', 14, true),
  ('python-basics', 2, 'تنصيب Python وتشغيل أول ملف', 'Installing Python and running a first file', 'video', '/media/lesson-02.mp4', 18, false),
  ('python-basics', 3, 'المتغيرات وأنواع البيانات', 'Variables and data types', 'video', '/media/lesson-03.mp4', 22, false),
  ('ui-ux-foundations', 1, 'التصميم مش رسم.. التصميم حل مشكلة', 'Design is not drawing, it is solving a problem', 'video', '/media/lesson-01.mp4', 16, true),
  ('ui-ux-foundations', 2, 'فهم المستخدم: مقابلات ومهام', 'Understanding users: interviews and tasks', 'video', '/media/lesson-02.mp4', 24, false),
  ('ui-ux-foundations', 3, 'ملف التسليم للمبرمج (PDF)', 'Developer handoff file (PDF)', 'pdf', '/media/notes-02.pdf', 10, false),
  ('financial-accounting', 1, 'المصطلحات اللي لازم تفهمها الأول', 'The terms you need first', 'video', '/media/lesson-01.mp4', 20, true),
  ('financial-accounting', 2, 'القيود المزدوجة ببساطة', 'Double entry, simply', 'video', '/media/lesson-03.mp4', 26, false),
  ('english-interviews', 1, 'Tell me about yourself', 'Tell me about yourself', 'video', '/media/lesson-02.mp4', 17, true),
  ('english-interviews', 2, 'The STAR method for real answers', 'The STAR method for real answers', 'video', '/media/lesson-03.mp4', 22, false),
  ('data-analysis', 1, 'تنضيف البيانات قبل أي حاجة', 'Clean the data first', 'video', '/media/lesson-01.mp4', 24, true),
  ('data-analysis', 2, 'Pivot Tables من الصفر', 'Pivot tables from zero', 'video', '/media/lesson-02.mp4', 28, false),
  ('digital-marketing', 1, 'الجمهور قبل الإعلان', 'Audience before ads', 'video', '/media/lesson-03.mp4', 18, true),
  ('digital-marketing', 2, 'قراءة الأرقام: CTR و CPA و ROAS', 'Reading the numbers: CTR, CPA, ROAS', 'video', '/media/lesson-01.mp4', 24, false),
  ('cybersecurity-intro', 1, 'نموذج التهديد', 'Threat modelling', 'video', '/media/lesson-02.mp4', 22, true),
  ('cybersecurity-intro', 2, 'OWASP Top 10: الحقن', 'OWASP Top 10: injection', 'video', '/media/lesson-03.mp4', 30, false),
  ('calculus-grade12', 1, 'النهايات: الفكرة قبل القانون', 'Limits: the idea before the rule', 'video', '/media/lesson-01.mp4', 20, true),
  ('calculus-grade12', 2, 'ملخص ورق الامتحان (PDF)', 'Exam summary sheet (PDF)', 'pdf', '/media/notes-01.pdf', 9, false)
) as v(slug, position, title_ar, title_en, type, source_url, duration_min, free_preview)
join public.courses c on c.slug = v.slug
on conflict do nothing;

-- Promote the platform owner to admin after they sign up once:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
