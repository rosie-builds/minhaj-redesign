import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { buildSeed } from './seed'
import type { Course, DB, Enrollment, Lesson, Payment, Session, Student } from './types'
import { I18nProvider } from './i18n'

const DB_KEY = 'minhaj.db.v2'
const SESSION_KEY = 'minhaj.session.v1'

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`

const loadDB = (): DB => {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DB
      if (parsed.courses && parsed.lessons && parsed.students) return parsed
    }
  } catch {
    /* corrupted storage: fall back to the seed */
  }
  return buildSeed()
}

const loadSession = (): Session => {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw) as Session
  } catch {
    /* ignore */
  }
  return { studentId: null, adminId: null }
}

type StoreValue = {
  db: DB
  session: Session
  currentStudent: Student | null
  currentAdmin: DB['admins'][number] | null
  toast: string | null
  notify: (message: string) => void
  signInStudent: (name: string, email: string) => Student
  signOut: () => void
  adminSignIn: (email: string, password: string) => boolean
  adminSignOut: () => void
  recordPayment: (payment: Omit<Payment, 'id'>) => Payment
  markPaymentPaid: (paymentId: string) => void
  markPaymentFailed: (paymentId: string) => void
  enroll: (studentId: string, courseId: string, paymentId: string | null) => void
  toggleLesson: (studentId: string, lessonId: string) => void
  completeLesson: (studentId: string, lessonId: string) => void
  createCourse: () => Course
  saveCourse: (course: Course) => void
  deleteCourse: (courseId: string) => void
  saveLesson: (lesson: Lesson) => void
  deleteLesson: (lessonId: string) => void
  moveLesson: (lessonId: string, direction: -1 | 1) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(loadDB)
  const [session, setSession] = useState<Session>(loadSession)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  }, [db])

  useEffect(() => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  }, [session])

  const notify = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const signInStudent = useCallback((name: string, email: string) => {
    const clean = email.trim().toLowerCase()
    let student: Student | undefined
    setDb((prev) => {
      student = prev.students.find((s) => s.email.toLowerCase() === clean)
      if (student) return prev
      const created: Student = {
        id: uid('student'),
        name: name.trim() || clean.split('@')[0],
        email: clean,
        phone: '',
        joinedAt: new Date().toISOString(),
      }
      student = created
      return { ...prev, students: [created, ...prev.students] }
    })
    // setDb's updater runs synchronously here, so `student` is filled by now
    const resolved = student ?? { id: uid('student'), name, email: clean, phone: '', joinedAt: new Date().toISOString() }
    setSession((prev) => ({ ...prev, studentId: resolved.id }))
    return resolved
  }, [])

  const signOut = useCallback(() => setSession((prev) => ({ ...prev, studentId: null })), [])

  const adminSignIn = useCallback(
    (email: string, password: string) => {
      const admin = db.admins.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password,
      )
      if (!admin) return false
      setSession((prev) => ({ ...prev, adminId: admin.id }))
      return true
    },
    [db.admins],
  )

  const adminSignOut = useCallback(() => setSession((prev) => ({ ...prev, adminId: null })), [])

  const recordPayment = useCallback((payment: Omit<Payment, 'id'>) => {
    const created: Payment = { ...payment, id: uid('pay') }
    setDb((prev) => ({ ...prev, payments: [created, ...prev.payments] }))
    return created
  }, [])

  const markPaymentPaid = useCallback((paymentId: string) => {
    setDb((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId ? { ...p, status: 'paid', paidAt: new Date().toISOString() } : p,
      ),
    }))
  }, [])

  const markPaymentFailed = useCallback((paymentId: string) => {
    setDb((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === paymentId ? { ...p, status: 'failed' } : p)),
    }))
  }, [])

  const enroll = useCallback((studentId: string, courseId: string, paymentId: string | null) => {
    setDb((prev) => {
      const exists = prev.enrollments.some(
        (e) => e.studentId === studentId && e.courseId === courseId,
      )
      if (exists) return prev
      const created: Enrollment = {
        id: uid('enr'),
        studentId,
        courseId,
        createdAt: new Date().toISOString(),
        paymentId,
      }
      return { ...prev, enrollments: [created, ...prev.enrollments] }
    })
  }, [])

  const completeLesson = useCallback((studentId: string, lessonId: string) => {
    setDb((prev) => {
      const lesson = prev.lessons.find((l) => l.id === lessonId)
      if (!lesson) return prev
      const exists = prev.progress.some((p) => p.studentId === studentId && p.lessonId === lessonId)
      if (exists) return prev
      return {
        ...prev,
        progress: [
          ...prev.progress,
          {
            id: uid('prog'),
            studentId,
            courseId: lesson.courseId,
            lessonId,
            completedAt: new Date().toISOString(),
          },
        ],
      }
    })
  }, [])

  const toggleLesson = useCallback((studentId: string, lessonId: string) => {
    setDb((prev) => {
      const lesson = prev.lessons.find((l) => l.id === lessonId)
      if (!lesson) return prev
      const exists = prev.progress.find((p) => p.studentId === studentId && p.lessonId === lessonId)
      if (exists) {
        return { ...prev, progress: prev.progress.filter((p) => p.id !== exists.id) }
      }
      return {
        ...prev,
        progress: [
          ...prev.progress,
          {
            id: uid('prog'),
            studentId,
            courseId: lesson.courseId,
            lessonId,
            completedAt: new Date().toISOString(),
          },
        ],
      }
    })
  }, [])

  const createCourse = useCallback((): Course => {
    const id = uid('course')
    const course: Course = {
      id,
      slug: `new-course-${id.slice(-5)}`,
      title: { ar: 'كورس جديد', en: 'New course' },
      summary: { ar: '', en: '' },
      description: { ar: '', en: '' },
      categoryId: db.categories[0]?.id ?? 'cat-programming',
      level: 'beginner',
      price: 500,
      currency: 'EGP',
      instructor: { ar: '', en: '' },
      cover: '',
      rating: 0,
      ratingCount: 0,
      accent: '#3a2bf0',
      glyph: 'NC',
      published: false,
      createdAt: new Date().toISOString(),
    }
    setDb((prev) => ({ ...prev, courses: [course, ...prev.courses] }))
    return course
  }, [db.categories])

  const saveCourse = useCallback((course: Course) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.some((c) => c.id === course.id)
        ? prev.courses.map((c) => (c.id === course.id ? course : c))
        : [course, ...prev.courses],
    }))
  }, [])

  const deleteCourse = useCallback((courseId: string) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
      lessons: prev.lessons.filter((l) => l.courseId !== courseId),
    }))
  }, [])

  const saveLesson = useCallback((lesson: Lesson) => {
    setDb((prev) => {
      const exists = prev.lessons.some((l) => l.id === lesson.id)
      const lessons = exists
        ? prev.lessons.map((l) => (l.id === lesson.id ? lesson : l))
        : [...prev.lessons, lesson]
      return { ...prev, lessons }
    })
  }, [])

  const deleteLesson = useCallback((lessonId: string) => {
    setDb((prev) => ({ ...prev, lessons: prev.lessons.filter((l) => l.id !== lessonId) }))
  }, [])

  const moveLesson = useCallback((lessonId: string, direction: -1 | 1) => {
    setDb((prev) => {
      const target = prev.lessons.find((l) => l.id === lessonId)
      if (!target) return prev
      const siblings = prev.lessons
        .filter((l) => l.courseId === target.courseId)
        .sort((a, b) => a.order - b.order)
      const index = siblings.findIndex((l) => l.id === lessonId)
      const swapWith = siblings[index + direction]
      if (!swapWith) return prev
      return {
        ...prev,
        lessons: prev.lessons.map((l) => {
          if (l.id === target.id) return { ...l, order: swapWith.order }
          if (l.id === swapWith.id) return { ...l, order: target.order }
          return l
        }),
      }
    })
  }, [])

  const resetDemo = useCallback(() => {
    setDb(buildSeed())
    setSession({ studentId: null, adminId: null })
    notify('reset')
  }, [notify])

  const value = useMemo<StoreValue>(() => {
    const currentStudent = db.students.find((s) => s.id === session.studentId) ?? null
    const currentAdmin = db.admins.find((a) => a.id === session.adminId) ?? null
    return {
      db,
      session,
      currentStudent,
      currentAdmin,
      toast,
      notify,
      signInStudent,
      signOut,
      adminSignIn,
      adminSignOut,
      recordPayment,
      markPaymentPaid,
      markPaymentFailed,
      enroll,
      toggleLesson,
      completeLesson,
      createCourse,
      saveCourse,
      deleteCourse,
      saveLesson,
      deleteLesson,
      moveLesson,
      resetDemo,
    }
  }, [
    db,
    session,
    toast,
    notify,
    signInStudent,
    signOut,
    adminSignIn,
    adminSignOut,
    recordPayment,
    markPaymentPaid,
    markPaymentFailed,
    enroll,
    toggleLesson,
    completeLesson,
    createCourse,
    saveCourse,
    deleteCourse,
    saveLesson,
    deleteLesson,
    moveLesson,
    resetDemo,
  ])

  return (
    <StoreContext.Provider value={value}>
      <I18nProvider>{children}</I18nProvider>
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside AppProvider')
  return ctx
}

/* ------------------------------ selectors ------------------------------ */

export const courseLessons = (db: DB, courseId: string): Lesson[] =>
  db.lessons.filter((l) => l.courseId === courseId).sort((a, b) => a.order - b.order)

export const courseMinutes = (db: DB, courseId: string) =>
  courseLessons(db, courseId).reduce((sum, l) => sum + l.durationMin, 0)

export const studentCourses = (db: DB, studentId: string | null): Course[] => {
  if (!studentId) return []
  const ids = db.enrollments.filter((e) => e.studentId === studentId).map((e) => e.courseId)
  return db.courses.filter((c) => ids.includes(c.id))
}

export const isEnrolled = (db: DB, studentId: string | null, courseId: string) =>
  Boolean(studentId) &&
  db.enrollments.some((e) => e.studentId === studentId && e.courseId === courseId)

export const completedLessons = (db: DB, studentId: string | null, courseId: string): string[] => {
  if (!studentId) return []
  return db.progress
    .filter((p) => p.studentId === studentId && p.courseId === courseId)
    .map((p) => p.lessonId)
}

export const courseProgress = (db: DB, studentId: string | null, courseId: string) => {
  const total = courseLessons(db, courseId).length
  const done = completedLessons(db, studentId, courseId).length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export const courseStudents = (db: DB, courseId: string) =>
  db.enrollments.filter((e) => e.courseId === courseId).length

export const nextLesson = (db: DB, studentId: string | null, courseId: string): Lesson | null => {
  const lessons = courseLessons(db, courseId)
  const done = new Set(completedLessons(db, studentId, courseId))
  return lessons.find((l) => !done.has(l.id)) ?? lessons[0] ?? null
}

export const revenueSummary = (db: DB) => {
  const paid = db.payments.filter((p) => p.status === 'paid')
  const pending = db.payments.filter((p) => p.status === 'pending')
  const total = paid.reduce((sum, p) => sum + p.amount, 0)
  const byMethod = {
    vodafone: paid.filter((p) => p.method === 'vodafone').reduce((s, p) => s + p.amount, 0),
    fawry: paid.filter((p) => p.method === 'fawry').reduce((s, p) => s + p.amount, 0),
  }
  return { total, pendingTotal: pending.reduce((s, p) => s + p.amount, 0), paidCount: paid.length, pendingCount: pending.length, byMethod }
}

export const averageCompletion = (db: DB) => {
  if (db.enrollments.length === 0) return 0
  const sum = db.enrollments.reduce((acc, e) => acc + courseProgress(db, e.studentId, e.courseId).percent, 0)
  return Math.round(sum / db.enrollments.length)
}

export const revenueSeries = (db: DB, days = 14) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const buckets: { label: string; date: string; amount: number }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400_000)
    buckets.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, date: d.toISOString(), amount: 0 })
  }
  db.payments
    .filter((p) => p.status === 'paid' && p.paidAt)
    .forEach((p) => {
      const paidAt = new Date(p.paidAt as string)
      paidAt.setHours(0, 0, 0, 0)
      const bucket = buckets.find((b) => new Date(b.date).toDateString() === paidAt.toDateString())
      if (bucket) bucket.amount += p.amount
    })
  return buckets
}
