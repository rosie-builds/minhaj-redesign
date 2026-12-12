export type Loc = { ar: string; en: string };

export type Level = 'beginner' | 'intermediate' | 'advanced';
export type LessonType = 'video' | 'pdf';
export type PaymentMethod = 'vodafone' | 'fawry';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired';

export type Category = {
  id: string;
  name: Loc;
  hue: number;
};

export type Course = {
  id: string;
  slug: string;
  title: Loc;
  summary: Loc;
  description: Loc;
  categoryId: string;
  level: Level;
  price: number;
  currency: 'EGP';
  instructor: Loc;
  /** cover photo path under public/, e.g. media/covers/python-basics.jpg */
  cover: string;
  /** average rating out of 5, shown on the catalogue card */
  rating: number;
  ratingCount: number;
  accent: string;
  glyph: string;
  published: boolean;
  createdAt: string;
};

export type Lesson = {
  id: string;
  courseId: string;
  order: number;
  title: Loc;
  type: LessonType;
  src: string;
  durationMin: number;
  free: boolean;
  summary: Loc;
};

export type Student = {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinedAt: string;
};

export type Enrollment = {
  id: string;
  studentId: string;
  courseId: string;
  createdAt: string;
  paymentId: string | null;
};

export type ProgressRow = {
  id: string;
  studentId: string;
  courseId: string;
  lessonId: string;
  completedAt: string;
};

export type Payment = {
  id: string;
  studentId: string;
  courseId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string;
  createdAt: string;
  paidAt: string | null;
  /** Demo-only breadcrumbs (sender wallet number, fawry outlet code, ...) */
  meta: Record<string, string>;
};

export type Admin = {
  id: string;
  name: string;
  email: string;
  password: string;
};

export type DB = {
  categories: Category[];
  courses: Course[];
  lessons: Lesson[];
  students: Student[];
  enrollments: Enrollment[];
  progress: ProgressRow[];
  payments: Payment[];
  admins: Admin[];
};

export type Session = {
  studentId: string | null;
  adminId: string | null;
};
