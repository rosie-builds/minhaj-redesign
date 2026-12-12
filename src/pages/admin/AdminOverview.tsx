import { Link } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import {
  averageCompletion,
  courseLessons,
  courseProgress,
  courseStudents,
  revenueSeries,
  revenueSummary,
  useStore,
} from '../../lib/store'
import { dateLabel, money, num } from '../../lib/format'

export function AdminOverview() {
  const { t, L, lang } = useI18n()
  const { db } = useStore()
  const revenue = revenueSummary(db)
  const completion = averageCompletion(db)
  const series = revenueSeries(db, 14)
  const peak = Math.max(...series.map((s) => s.amount), 1)

  const topCourses = [...db.courses]
    .map((course) => ({ course, students: courseStudents(db, course.id) }))
    .sort((a, b) => b.students - a.students)
    .slice(0, 5)

  const latest = [...db.enrollments]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 6)
    .map((enrollment) => ({
      enrollment,
      student: db.students.find((s) => s.id === enrollment.studentId),
      course: db.courses.find((c) => c.id === enrollment.courseId),
    }))

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>{t('admin.nav.overview')}</h1>
          <p className="hint">{dateLabel(new Date().toISOString(), lang)}</p>
        </div>
        <Link to="/admin/courses" className="btn btn-sm">
          {t('admin.courses.new')}
        </Link>
      </div>

      <div className="kpis">
        <div className="kpi">
          <span className="kpi-label">{t('admin.kpi.students')}</span>
          <b>{num(db.students.length)}</b>
          <span>{num(db.enrollments.length)} {t('admin.kpi.enrollments')}</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">{t('admin.kpi.revenue')}</span>
          <b>{money(revenue.total, lang)}</b>
          <span>
            {revenue.pendingCount} {t('admin.kpi.pending')} · {money(revenue.pendingTotal, lang)}
          </span>
        </div>
        <div className="kpi">
          <span className="kpi-label">{t('admin.kpi.completion')}</span>
          <b>{completion}%</b>
          <span>{db.courses.filter((c) => c.published).length} / {db.courses.length} {t('admin.courses.published')}</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">{t('admin.revenue.byMethod')}</span>
          <b>{money(revenue.byMethod.fawry, lang)}</b>
          <span>فوري · {money(revenue.byMethod.vodafone, lang)}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginTop: 16 }}>
        <div className="card pad">
          <div className="row-between" style={{ marginBottom: 6 }}>
            <span className="micro">{t('admin.week')}</span>
            <span className="mono" style={{ fontSize: 12 }}>
              {money(series.reduce((sum, s) => sum + s.amount, 0), lang)}
            </span>
          </div>
          <div className="chart">
            {series.map((point) => (
              <div className="col" key={point.date} title={money(point.amount, lang)}>
                <i style={{ height: `${Math.max(2, (point.amount / peak) * 100)}%` }} />
                <span>{point.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card pad">
          <span className="micro">{t('admin.top')}</span>
          <div className="stack" style={{ gap: 12, marginTop: 12 }}>
            {topCourses.map(({ course, students }) => (
              <Link key={course.id} to={`/admin/courses/${course.id}`} className="stack" style={{ gap: 6 }}>
                <div className="row-between">
                  <span style={{ fontSize: 13 }}>{L(course.title)}</span>
                  <span className="mono" style={{ fontSize: 12 }}>{students}</span>
                </div>
                <div className="bar">
                  <i
                    style={{
                      width: `${Math.min(100, (students / Math.max(1, topCourses[0].students)) * 100)}%`,
                      background: course.accent,
                    }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16, overflow: 'hidden' }}>
        <div className="row-between pad" style={{ paddingBottom: 10 }}>
          <span className="micro">{t('admin.recent')}</span>
          <Link to="/admin/students" className="micro micro-ink">
            {t('admin.nav.students')} →
          </Link>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>{t('admin.revenue.student')}</th>
              <th>{t('admin.revenue.course')}</th>
              <th>{t('admin.students.avg')}</th>
              <th>{t('admin.revenue.date')}</th>
            </tr>
          </thead>
          <tbody>
            {latest.map(({ enrollment, student, course }) => {
              if (!student || !course) return null
              const progress = courseProgress(db, student.id, course.id)
              return (
                <tr key={enrollment.id}>
                  <td>
                    <b style={{ fontWeight: 500 }}>{student.name}</b>
                    <span className="hint" style={{ display: 'block' }} dir="ltr">
                      {student.email}
                    </span>
                  </td>
                  <td>
                    {L(course.title)}
                    <span className="hint" style={{ display: 'block' }}>
                      {courseLessons(db, course.id).length} {t('admin.courses.lessons')}
                    </span>
                  </td>
                  <td style={{ minWidth: 140 }}>
                    <div className="row" style={{ gap: 8 }}>
                      <div className="bar" style={{ width: 80 }}>
                        <i style={{ width: `${progress.percent}%` }} />
                      </div>
                      <span className="mono" style={{ fontSize: 12 }}>{progress.percent}%</span>
                    </div>
                  </td>
                  <td className="tnum">{dateLabel(enrollment.createdAt, lang)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
