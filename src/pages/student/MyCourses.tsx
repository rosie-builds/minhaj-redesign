import { Link } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { courseProgress, nextLesson, studentCourses, useStore } from '../../lib/store'
import { asset, dateLabel } from '../../lib/format'
import { Icon } from '../../components/Icon'

export function MyCourses() {
  const { t, L, lang } = useI18n()
  const { db, currentStudent } = useStore()

  if (!currentStudent) {
    return (
      <main className="page page-narrow">
        <div className="empty" style={{ marginTop: 40 }}>
          <p style={{ marginBottom: 14 }}>{t('checkout.needlogin')}</p>
          <Link to="/signin?next=/my" className="btn btn-accent">
            {t('nav.signin')}
          </Link>
        </div>
      </main>
    )
  }

  const courses = studentCourses(db, currentStudent.id)

  return (
    <main className="page">
      <div className="page-narrow">
        <div className="section" style={{ marginTop: 34 }}>
          <div className="section-head">
            <div>
              <h2>{t('my.title')}</h2>
              <p>{t('my.sub')}</p>
            </div>
            <span className="head-count">{currentStudent.email}</span>
          </div>

          {courses.length === 0 ? (
            <div className="empty">
              <p style={{ marginBottom: 14 }}>{t('my.empty')}</p>
              <Link to="/" className="btn btn-accent">
                {t('my.browse')}
              </Link>
            </div>
          ) : (
            <div className="stack" style={{ gap: 16 }}>
              {courses.map((course) => {
                const progress = courseProgress(db, currentStudent.id, course.id)
                const next = nextLesson(db, currentStudent.id, course.id)
                const enrolledAt = db.enrollments.find(
                  (e) => e.studentId === currentStudent.id && e.courseId === course.id,
                )?.createdAt
                return (
                  <div key={course.id} className="card enrolled-row">
                    <span className="thumb">
                      {course.cover ? (
                        <img src={asset(course.cover)} alt="" />
                      ) : (
                        <span style={{ display: 'block', height: '100%', background: course.accent }} />
                      )}
                    </span>
                    <div className="body">
                      <h3 style={{ fontSize: 17 }}>{L(course.title)}</h3>
                      <div className="row wrap" style={{ gap: 10, color: 'var(--muted)', fontSize: 12.5 }}>
                        <span className="mono">
                          {progress.done}/{progress.total} {t('my.lessons.done')}
                        </span>
                        <span className="badge">{t(`level.${course.level}` as 'level.beginner')}</span>
                        {enrolledAt && <span>{dateLabel(enrolledAt, lang)}</span>}
                        {progress.percent === 100 && <span className="badge ok">{t('my.completed')}</span>}
                      </div>
                      <div className="bar" style={{ maxWidth: 420 }}>
                        <i style={{ width: `${progress.percent}%` }} />
                      </div>
                    </div>
                    <div className="side">
                      <Link
                        to={next ? `/learn/${course.slug}/${next.id}` : `/course/${course.slug}`}
                        className="btn btn-sm btn-accent"
                      >
                        {t('my.continue')} <Icon name="arrow" size={15} />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {courses.length > 0 && (
            <div className="row" style={{ marginTop: 28 }}>
              <Link to="/" className="btn btn-ghost">
                {t('my.browse')} <Icon name="arrow" size={15} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
