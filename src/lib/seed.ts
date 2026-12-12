import type { Course, DB, Enrollment, Lesson, Payment, ProgressRow, Student } from './types'

/** deterministic pseudo-random so the demo data looks the same on every machine */
const rng = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const DAY = 86400_000
const ago = (days: number, hours = 9) =>
  new Date(Date.now() - days * DAY - hours * 3600_000).toISOString()

const categories: DB['categories'] = [
  { id: 'cat-programming', name: { ar: 'برمجة', en: 'Programming' }, hue: 248 },
  { id: 'cat-design', name: { ar: 'تصميم', en: 'Design' }, hue: 318 },
  { id: 'cat-business', name: { ar: 'أعمال ومحاسبة', en: 'Business' }, hue: 24 },
  { id: 'cat-languages', name: { ar: 'لغات', en: 'Languages' }, hue: 200 },
  { id: 'cat-data', name: { ar: 'بيانات', en: 'Data' }, hue: 160 },
  { id: 'cat-marketing', name: { ar: 'تسويق', en: 'Marketing' }, hue: 348 },
]

type SeedCourse = {
  slug: string
  title: { ar: string; en: string }
  summary: { ar: string; en: string }
  description: { ar: string; en: string }
  categoryId: string
  level: Course['level']
  price: number
  instructor: { ar: string; en: string }
  cover: string
  rating: number
  ratingCount: number
  accent: string
  glyph: string
  lessons: [string, string, 'video' | 'pdf', number][]
}

const seedCourses: SeedCourse[] = [
  {
    slug: 'python-basics',
    title: { ar: 'أساسيات البرمجة بـ Python', en: 'Programming Foundations with Python' },
    summary: {
      ar: 'من أول سطر كود لحد ما تبني برنامج صغير بنفسك، بتمارين عملية في كل درس.',
      en: 'From your first line of code to a small program you build yourself, with hands-on exercises.',
    },
    description: {
      ar: 'الكورس ده مبني للي ماعندوش أي خلفية برمجية. بنبدأ من طريقة تفكير الكمبيوتر، وبعدها المتغيرات والشروط واللوبات والدوال، وكل جزء وراه تمرين بتحله بنفسك. في الآخر بنجمع كل حاجة في مشروع صغير: برنامج لإدارة مصاريفك اليومية، بيقرأ وبيحسب وبيحفظ في ملف. مش هتحتاج غير لابتوب وإنترنت.',
      en: 'Built for people with no programming background. We start with how a computer thinks, then variables, conditions, loops and functions, each with an exercise you solve yourself. At the end everything comes together in a small project: an expenses tracker that reads, calculates and saves to a file. All you need is a laptop and internet.',
    },
    categoryId: 'cat-programming',
    level: 'beginner',
    price: 750,
    instructor: { ar: 'م. أحمد شوقي', en: 'Ahmed Shawky' },
    cover: 'media/covers/python-basics.jpg',
    rating: 4.9,
    ratingCount: 412,
    accent: '#3a2bf0',
    glyph: 'PY',
    lessons: [
      ['مقدمة: إزاي الكمبيوتر بيفكر', 'Intro: how a computer thinks', 'video', 14],
      ['تنصيب Python وتشغيل أول ملف', 'Installing Python and running a first file', 'video', 18],
      ['المتغيرات وأنواع البيانات', 'Variables and data types', 'video', 22],
      ['الشروط والقرارات', 'Conditions and decisions', 'video', 26],
      ['اللوبات: تكرار الشغل', 'Loops: repeating work', 'video', 24],
      ['الدوال وتنظيم الكود', 'Functions and code structure', 'video', 28],
      ['ملخص الكورس وتمارين محلولة (PDF)', 'Course summary and solved exercises (PDF)', 'pdf', 12],
      ['المشروع: برنامج مصاريف شخصية', 'Project: a personal expenses app', 'video', 34],
    ],
  },
  {
    slug: 'ui-ux-foundations',
    title: { ar: 'تصميم واجهات المستخدم من الصفر', en: 'UI/UX Design from Scratch' },
    summary: {
      ar: 'شغل التصميم الحقيقي: بحث، تخطيط، نسخ، وأخيرًا واجهة جاهزة للتسليم للمبرمج.',
      en: 'Real design work: research, wireframes, prototypes, and a handoff-ready interface.',
    },
    description: {
      ar: 'الكورس بيغطي المسار الكامل لتصميم منتج رقمي: تفهم المستخدم، ترتب المحتوى، ترسم wireframe، تختار نظام ألوان وخطوط، وتسلّم ملف منظم للمبرمج. الشغل كله على مشروع واحد من أول يوم، وفي آخر الكورس بيطلع معاك ملف Figma كامل تقدر تحطه في شغلك.',
      en: 'The full path of designing a digital product: understand the user, structure the content, draw wireframes, pick a colour and type system, and hand off an organised file to a developer. Everything works on one project from day one, and you finish with a complete Figma file for your portfolio.',
    },
    categoryId: 'cat-design',
    level: 'beginner',
    price: 950,
    instructor: { ar: 'مريم عبد الرحمن', en: 'Mariam Abdelrahman' },
    cover: 'media/covers/ui-ux-foundations.jpg',
    rating: 4.8,
    ratingCount: 268,
    accent: '#b0287f',
    glyph: 'UX',
    lessons: [
      ['التصميم مش رسم.. التصميم حل مشكلة', 'Design is not drawing, it is solving a problem', 'video', 16],
      ['فهم المستخدم: مقابلات ومهام', 'Understanding users: interviews and tasks', 'video', 24],
      ['هيكل الصفحة والمحتوى', 'Page structure and content', 'video', 21],
      ['الألوان والتباين والوصول', 'Colour, contrast and accessibility', 'video', 25],
      ['نظام الخطوط والتسلسل البصري', 'Type system and visual hierarchy', 'video', 19],
      ['النماذج والـ components', 'Forms and components', 'video', 27],
      ['ملف التسليم للمبرمج (PDF)', 'Developer handoff file (PDF)', 'pdf', 10],
      ['مراجعة مشروع التخرج', 'Graduation project review', 'video', 31],
    ],
  },
  {
    slug: 'financial-accounting',
    title: { ar: 'المحاسبة المالية للمشروعات الصغيرة', en: 'Financial Accounting for Small Business' },
    summary: {
      ar: 'تقرأ ميزانيتك بنفسك، وتفرّق بين الربح والكاش، وتقفل الشهر من غير محاسب.',
      en: 'Read your own numbers, tell profit from cash, and close the month without an accountant.',
    },
    description: {
      ar: 'الكورس معمول لأصحاب المشروعات الصغيرة والمحاسبين الجدد. بنغطي القيود الأساسية، قائمة الدخل، الميزانية، والتدفق النقدي، وبعدها التطبيق على ملف Excel جاهز بتستخدمه في شغلك من أول يوم.',
      en: 'For small business owners and junior accountants. We cover core entries, the income statement, the balance sheet and cash flow, then apply it all on a ready Excel workbook you can use at work from day one.',
    },
    categoryId: 'cat-business',
    level: 'intermediate',
    price: 1200,
    instructor: { ar: 'أ. هالة منصور', en: 'Hala Mansour' },
    cover: 'media/covers/financial-accounting.jpg',
    rating: 4.7,
    ratingCount: 193,
    accent: '#b4631a',
    glyph: 'AC',
    lessons: [
      ['المصطلحات اللي لازم تفهمها الأول', 'The terms you need first', 'video', 20],
      ['القيود المزدوجة ببساطة', 'Double entry, simply', 'video', 26],
      ['قائمة الدخل: الربح منين؟', 'Income statement: where profit comes from', 'video', 23],
      ['الميزانية العمومية', 'The balance sheet', 'video', 25],
      ['الفرق بين الربح والكاش', 'Profit versus cash', 'video', 18],
      ['ملف Excel للحسابات (PDF + شيت)', 'Accounting workbook (PDF + sheet)', 'pdf', 15],
      ['قفل الشهر خطوة بخطوة', 'Closing the month step by step', 'video', 30],
    ],
  },
  {
    slug: 'english-interviews',
    title: { ar: 'الإنجليزية لمقابلات العمل', en: 'English for Job Interviews' },
    summary: {
      ar: 'الأسئلة اللي بتتكرر، والجمل اللي بتخلي إجابتك واضحة وواثقة.',
      en: 'The questions that keep coming back, and the sentences that make your answers clear.',
    },
    description: {
      ar: 'الكورس مركز على موقف واحد: المقابلة. بنتدرب على تعريف نفسك، الحكاية بصيغة STAR، الأسئلة الصعبة زي مرتبك المتوقع ونقاط ضعفك، والأسئلة اللي تسألها انت في الآخر. في كل درس نموذج إجابة صوتي وجُمل تقدر تستخدمها زي ما هي.',
      en: 'Focused on one situation: the interview. We practise introducing yourself, the STAR story, hard questions like salary and weaknesses, and the questions you ask at the end. Every lesson has a spoken model answer and sentences you can use as they are.',
    },
    categoryId: 'cat-languages',
    level: 'intermediate',
    price: 600,
    instructor: { ar: 'Mr. Karim Fathy', en: 'Karim Fathy' },
    cover: 'media/covers/english-interviews.jpg',
    rating: 4.8,
    ratingCount: 351,
    accent: '#0f6f9c',
    glyph: 'EN',
    lessons: [
      ['Tell me about yourself', 'Tell me about yourself', 'video', 17],
      ['The STAR method for real answers', 'The STAR method for real answers', 'video', 22],
      ['Talking about a failure', 'Talking about a failure', 'video', 19],
      ['Salary expectations', 'Salary expectations', 'video', 16],
      ['Questions you should ask', 'Questions you should ask', 'video', 15],
      ['نموذج مقابلة كاملة (PDF)', 'A full interview transcript (PDF)', 'pdf', 12],
    ],
  },
  {
    slug: 'data-analysis',
    title: { ar: 'تحليل البيانات بـ Excel و Power BI', en: 'Data Analysis with Excel and Power BI' },
    summary: {
      ar: 'من جدول مليان بيانات لتقرير بياخد قرار، بـ Pivot و DAX ولوحات تفاعلية.',
      en: 'From a messy table to a decision-ready report with Pivots, DAX and interactive dashboards.',
    },
    description: {
      ar: 'بنبدأ بتنضيف البيانات، بعدها Pivot Tables، وبعدها ننتقل لـ Power Query و Power BI لبناء موديل ولوحة تحكم بتتحدث لوحدها. في آخر الكورس بتسلّم لوحة تحكم كاملة على بيانات مبيعات حقيقية الشكل.',
      en: 'Start with cleaning data, then Pivot Tables, then Power Query and Power BI to build a model and a dashboard that refreshes itself. You finish by delivering a full dashboard on realistic sales data.',
    },
    categoryId: 'cat-data',
    level: 'intermediate',
    price: 1400,
    instructor: { ar: 'م. يوسف الشريف', en: 'Youssef El Sherif' },
    cover: 'media/covers/data-analysis.jpg',
    rating: 4.9,
    ratingCount: 224,
    accent: '#0d7a5f',
    glyph: 'DA',
    lessons: [
      ['تنضيف البيانات قبل أي حاجة', 'Clean the data first', 'video', 24],
      ['Pivot Tables من الصفر', 'Pivot tables from zero', 'video', 28],
      ['Power Query: شغل متكرر مرة واحدة', 'Power Query: repeated work, once', 'video', 26],
      ['أول موديل بيانات', 'Your first data model', 'video', 30],
      ['DAX: مقاييس بتحسب نفسها', 'DAX: measures that calculate themselves', 'video', 32],
      ['لوحة تحكم تفاعلية', 'An interactive dashboard', 'video', 35],
      ['ملف التمارين والبيانات (PDF)', 'Exercise book and dataset (PDF)', 'pdf', 14],
      ['تسليم المشروع النهائي', 'Final project submission', 'video', 21],
    ],
  },
  {
    slug: 'digital-marketing',
    title: { ar: 'التسويق الرقمي وإدارة الحملات', en: 'Digital Marketing and Campaign Management' },
    summary: {
      ar: 'تخطط حملة بميزانية محددة، وتقرأ الأرقام، وتعرف توقف الإعلان اللي بيخسر.',
      en: 'Plan a campaign on a set budget, read the numbers, and know when to kill an ad that loses.',
    },
    description: {
      ar: 'الكورس بيغطي المسار كامل: الجمهور، الرسالة، الميزانية، الإعلانات المدفوعة، والمحتوى. بنشتغل على حالة حقيقية لمشروع صغير في مصر، وبعدها نقيس النتيجة بـ CTR و CPA و ROAS ونعدل الخطة على أساس الأرقام.',
      en: 'The whole path: audience, message, budget, paid ads and content. We work a real case for a small Egyptian business, then measure with CTR, CPA and ROAS and adjust the plan on the numbers.',
    },
    categoryId: 'cat-marketing',
    level: 'beginner',
    price: 850,
    instructor: { ar: 'نور حسن', en: 'Nour Hassan' },
    cover: 'media/covers/digital-marketing.jpg',
    rating: 4.6,
    ratingCount: 158,
    accent: '#c02a3c',
    glyph: 'DM',
    lessons: [
      ['الجمهور قبل الإعلان', 'Audience before ads', 'video', 18],
      ['الرسالة اللي بتتحفظ', 'A message people remember', 'video', 20],
      ['ميزانية الحملة', 'Campaign budget', 'video', 22],
      ['إعلانات ميتا: الإعداد الصحيح', 'Meta ads: the right setup', 'video', 29],
      ['جوجل والبحث', 'Google and search', 'video', 26],
      ['قراءة الأرقام: CTR و CPA و ROAS', 'Reading the numbers: CTR, CPA, ROAS', 'video', 24],
      ['خطة تسويق جاهزة (PDF)', 'A ready marketing plan (PDF)', 'pdf', 11],
    ],
  },
  {
    slug: 'cybersecurity-intro',
    title: { ar: 'مقدمة في الأمن السيبراني', en: 'Introduction to Cybersecurity' },
    summary: {
      ar: 'تفهم الهجوم عشان تحمي نفسك: شبكات، تشفير، وتطبيقات ويب.',
      en: 'Understand the attack to defend: networks, cryptography and web applications.',
    },
    description: {
      ar: 'مدخل عملي للأمن السيبراني: نموذج التهديد، أنواع الهجمات الشائعة، أساسيات الشبكات والتشفير، وأشهر ثغرات تطبيقات الويب (OWASP Top 10) مع تمارين على بيئة معملية آمنة.',
      en: 'A practical entry to security: threat modelling, common attacks, network and crypto basics, and the OWASP Top 10 with exercises on a safe lab environment.',
    },
    categoryId: 'cat-programming',
    level: 'advanced',
    price: 1600,
    instructor: { ar: 'م. طارق عبد الله', en: 'Tarek Abdallah' },
    cover: 'media/covers/cybersecurity-intro.jpg',
    rating: 4.9,
    ratingCount: 97,
    accent: '#1b2a4a',
    glyph: 'SEC',
    lessons: [
      ['نموذج التهديد', 'Threat modelling', 'video', 22],
      ['الشبكات من ناحية المهاجم', 'Networks from the attacker side', 'video', 27],
      ['التشفير اللي بتستخدمه كل يوم', 'The crypto you use every day', 'video', 25],
      ['OWASP Top 10: الحقن', 'OWASP Top 10: injection', 'video', 30],
      ['المصادقة والجلسات', 'Authentication and sessions', 'video', 28],
      ['مراجعة كود آمن (PDF)', 'Secure code review (PDF)', 'pdf', 16],
    ],
  },
  {
    slug: 'calculus-grade12',
    title: { ar: 'التفاضل للثانوية العامة', en: 'Calculus for Grade 12' },
    summary: {
      ar: 'شرح مبسط للنهايات والاشتقاق مع حل مسائل الامتحان سنة بسنة.',
      en: 'Limits and derivatives explained simply, with exam problems solved step by step.',
    },
    description: {
      ar: 'كورس مراجعة لطلاب الثانوية: النهايات، الاتصال، قواعد الاشتقاق، تطبيقات الاشتقاق، وأسئلة الامتحانات السابقة مع حلول مفصلة. كل درس فيه ملخص PDF تقدر تطبعه.',
      en: 'A revision course for grade 12: limits, continuity, differentiation rules, applications, and past exam questions with full solutions. Every lesson has a printable PDF summary.',
    },
    categoryId: 'cat-data',
    level: 'intermediate',
    price: 400,
    instructor: { ar: 'أ. محمد الجوهري', en: 'Mohamed El Gohary' },
    cover: 'media/covers/calculus-grade12.jpg',
    rating: 4.7,
    ratingCount: 486,
    accent: '#5b3ea8',
    glyph: '∂',
    lessons: [
      ['النهايات: الفكرة قبل القانون', 'Limits: the idea before the rule', 'video', 20],
      ['الاتصال وأنواع عدم الاتصال', 'Continuity and its failures', 'video', 18],
      ['قواعد الاشتقاق', 'Differentiation rules', 'video', 24],
      ['تطبيقات الاشتقاق', 'Applications of derivatives', 'video', 26],
      ['ملخص ورق الامتحان (PDF)', 'Exam summary sheet (PDF)', 'pdf', 9],
      ['حل امتحان كامل', 'A full exam solved', 'video', 33],
    ],
  },
]

const videoPool = ['media/lesson-01.mp4', 'media/lesson-02.mp4', 'media/lesson-03.mp4']
const pdfPool = ['media/notes-01.pdf', 'media/notes-02.pdf']

export function buildSeed(): DB {
  const courses: Course[] = []
  const lessons: Lesson[] = []

  seedCourses.forEach((c, ci) => {
    const id = `course-${c.slug}`
    courses.push({
      id,
      slug: c.slug,
      title: c.title,
      summary: c.summary,
      description: c.description,
      categoryId: c.categoryId,
      level: c.level,
      price: c.price,
      currency: 'EGP',
      instructor: c.instructor,
      cover: c.cover,
      rating: c.rating,
      ratingCount: c.ratingCount,
      accent: c.accent,
      glyph: c.glyph,
      published: true,
      createdAt: ago(40 - ci * 3),
    })

    c.lessons.forEach(([ar, en, type, durationMin], li) => {
      lessons.push({
        id: `lesson-${c.slug}-${li + 1}`,
        courseId: id,
        order: li + 1,
        title: { ar, en },
        type,
        src: type === 'video' ? videoPool[(ci + li) % videoPool.length] : pdfPool[(ci + li) % pdfPool.length],
        durationMin,
        free: li === 0,
        summary: {
          ar: type === 'video' ? 'درس مصوّر مع أمثلة على الشاشة وملف تمارين.' : 'مذكرة مكتوبة تقدر تحملها وتطبعها.',
          en: type === 'video' ? 'A screen-recorded lesson with examples and an exercise file.' : 'Written notes you can download and print.',
        },
      })
    })
  })

  // one lesson deliberately points at a hosted video URL, to show both source kinds work
  const hosted = lessons.find((l) => l.courseId === 'course-ui-ux-foundations' && l.order === 2)
  if (hosted) hosted.src = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4'

  const names: [string, string, string][] = [
    ['سارة أحمد', 'sara.ahmed@example.com', '01012345678'],
    ['محمود عادل', 'mahmoud.adel@example.com', '01123456789'],
    ['ياسمين فؤاد', 'yasmin.fouad@example.com', '01234567890'],
    ['كريم مصطفى', 'karim.mostafa@example.com', '01098765432'],
    ['هبة سمير', 'heba.samir@example.com', '01187654321'],
    ['عمر خالد', 'omar.khaled@example.com', '01276543210'],
    ['منة الله حسن', 'menna.hassan@example.com', '01065432109'],
    ['أحمد جمال', 'ahmed.gamal@example.com', '01154321098'],
    ['دعاء إبراهيم', 'doaa.ibrahim@example.com', '01243210987'],
    ['زياد فتحي', 'ziad.fathy@example.com', '01032109876'],
    ['نهى عبد العزيز', 'noha.abdelaziz@example.com', '01121098765'],
    ['حسام الدين', 'hossam.eldin@example.com', '01210987654'],
    ['فاطمة الزهراء', 'fatma.zahra@example.com', '01010987653'],
    ['مصطفى شعبان', 'mostafa.shaban@example.com', '01109876542'],
  ]

  const students: Student[] = names.map(([name, email, phone], i) => ({
    id: `student-${i + 1}`,
    name,
    email,
    phone,
    joinedAt: ago(34 - i * 2, 11),
  }))

  const rand = rng(20261211)
  const enrollments: Enrollment[] = []
  const payments: Payment[] = []
  const progress: ProgressRow[] = []

  students.forEach((student, si) => {
    const take = 1 + Math.floor(rand() * 3)
    const picked = new Set<string>()
    for (let k = 0; k < take; k++) {
      const course = courses[Math.floor(rand() * courses.length)]
      if (picked.has(course.id)) continue
      picked.add(course.id)

      const method: Payment['method'] = rand() > 0.45 ? 'fawry' : 'vodafone'
      const paidDaysAgo = Math.max(1, Math.round(rand() * 20))
      const createdAt = ago(paidDaysAgo, 7 + Math.floor(rand() * 8))
      const paymentId = `pay-${si + 1}-${k + 1}`
      const pending = rand() > 0.88

      payments.push({
        id: paymentId,
        studentId: student.id,
        courseId: course.id,
        amount: course.price,
        method,
        status: pending ? 'pending' : 'paid',
        reference: method === 'fawry' ? String(10000000 + Math.floor(rand() * 89999999)) : `VC-${100000 + Math.floor(rand() * 899999)}`,
        createdAt,
        paidAt: pending ? null : createdAt,
        meta: method === 'fawry' ? { outlet: 'Fawry outlet' } : { wallet: student.phone },
      })

      if (pending) continue

      enrollments.push({
        id: `enr-${si + 1}-${k + 1}`,
        studentId: student.id,
        courseId: course.id,
        createdAt,
        paymentId,
      })

      const courseLessons = lessons.filter((l) => l.courseId === course.id)
      const done = Math.floor(rand() * (courseLessons.length + 1))
      courseLessons.slice(0, done).forEach((lesson, li) => {
        progress.push({
          id: `prog-${si + 1}-${k + 1}-${li + 1}`,
          studentId: student.id,
          courseId: course.id,
          lessonId: lesson.id,
          completedAt: ago(Math.max(0, paidDaysAgo - 1 - li), 10),
        })
      })
    }
  })

  return {
    categories,
    courses,
    lessons,
    students,
    enrollments,
    progress,
    payments,
    admins: [
      { id: 'admin-1', name: 'إدارة مِنهاج', email: 'admin@minhaj.app', password: 'minhaj2026' },
    ],
  }
}
