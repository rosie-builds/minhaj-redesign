import { Link, useParams } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import {
  completedLessons,
  courseLessons,
  courseMinutes,
  courseProgress,
  courseStudents,
  isEnrolled,
  nextLesson,
  useStore,
} from '../../lib/store'
import { asset, dateLabel, num } from '../../lib/format'
import { Icon, Star } from '../../components/Icon'
import { initials } from '../../components/CourseCard'

export function CoursePage() {
  const { slug } = useParams()
  const { t, L, lang } = useI18n()
  const { db, currentStudent } = useStore()

  const course = db.courses.find((c) => c.slug === slug)
  if (!course) {
    return (
      <main className="page page-narrow">
        <div className="empty" style={{ marginTop: 40 }}>{t('course.notfound')}</div>
      </main>
    )
  }

  const lessons = courseLessons(db, course.id)
  const category = db.categories.find((c) => c.id === course.categoryId)
  const enrolled = isEnrolled(db, currentStudent?.id ?? null, course.id)
  const done = new Set(completedLessons(db, currentStudent?.id ?? null, course.id))
  const progress = courseProgress(db, currentStudent?.id ?? null, course.id)
  const resume = nextLesson(db, currentStudent?.id ?? null, course.id)

  return (
    <main className="page page-narrow">
      <div className="detail">
        <div>
          <div className="detail-hero">
            {course.cover ? (
              <img src={asset(course.cover)} alt="" />
            ) : (
              <div style={{ aspectRatio: '21 / 9', background: course.accent }} />
            )}
            <div className="detail-hero-body">
              <div className="detail-hero-tags">
                <span className="cc-tag">{category ? L(category.name) : ''}</span>
                <span className="cc-tag level">{t(`level.${course.level}` as 'level.beginner')}</span>
              </div>
            </div>
          </div>
          <div className="detail-head">
            <div className="row-between wrap">
              <span className="detail-meta" style={{ gap: 8 }}>
                <Star size={14} />
                <b style={{ color: 'var(--ink)' }}>{course.rating.toFixed(1)}</b>
                <span>({num(course.ratingCount)})</span>
              </span>
              <span className="micro">{dateLabel(course.createdAt, lang)}</span>
            </div>
            <h1>{L(course.title)}</h1>
            <p style={{ color: 'var(--muted)', maxWidth: '62ch' }}>{L(course.summary)}</p>
            <div className="detail-meta" style={{ marginTop: 16 }}>
              <span>
                <Icon name="book" size={14} /> {lessons.length} {t('course.lessons')}
              </span>
              <span>
                <Icon name="clock" size={14} /> {courseMinutes(db, course.id)} {t('course.minutes')}
              </span>
              <span>
                <Icon name="users" size={14} /> {courseStudents(db, course.id)} {t('course.students')}
              </span>
              <span>
                <Icon name="user" size={14} /> {L(course.instructor)}
              </span>
            </div>
          </div>

          <section className="section">
            <div className="section-head">
              <h2 style={{ fontSize: 19 }}>{t('course.about')}</h2>
            </div>
            <p style={{ color: 'var(--ink-2)', maxWidth: '72ch', lineHeight: 1.9 }}>{L(course.description)}</p>
          </section>

          <section className="section">
            <div className="section-head">
              <div>
                <h2 style={{ fontSize: 19 }}>{t('course.curriculum')}</h2>
                <p>
                  {lessons.length} {t('course.lessons')} · {courseMinutes(db, course.id)} {t('course.minutes')}
                </p>
              </div>
              {enrolled && (
                <span className="badge accent">
                  {progress.done}/{progress.total} · {progress.percent}%
                </span>
              )}
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {lessons.map((lesson, index) => {
                const accessible = enrolled || lesson.free
                return (
                  <div key={lesson.id} className={`lesson-row${done.has(lesson.id) ? ' done' : ''}`}>
                    <span className="lesson-idx">{String(index + 1).padStart(2, '0')}</span>
                    <span className="lesson-type">{lesson.type === 'video' ? 'VIDEO' : 'PDF'}</span>
                    <span className="lesson-title">
                      {accessible ? (
                        <Link to={`/learn/${course.slug}/${lesson.id}`}>{L(lesson.title)}</Link>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {L(lesson.title)}
                          <Icon name="lock" size={13} />
                        </span>
                      )}
                      {lesson.free && !enrolled && (
                        <span className="badge ok" style={{ marginInlineStart: 8 }}>
                          {t('course.free.preview')}
                        </span>
                      )}
                    </span>
                    <span className="lesson-dur">{lesson.durationMin}′</span>
                    <span className={`lesson-check${done.has(lesson.id) ? ' on' : ''}`}>
                      <Icon name="check" size={10} strokeWidth={3} />
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="buybox">
          <div className="card pad stack">
            <div>
              <span className="micro">{t('course.price')}</span>
              <div className="buybox-price">
                <b>{num(course.price)}</b>
                <span>{lang === 'ar' ? 'ج.م' : 'EGP'}</span>
              </div>
            </div>
            {enrolled ? (
              <>
                <div>
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <span className="micro">{t('course.progress')}</span>
                    <span className="mono" style={{ fontSize: 12 }}>{progress.percent}%</span>
                  </div>
                  <div className="bar">
                    <i style={{ width: `${progress.percent}%` }} />
                  </div>
                </div>
                <Link to={resume ? `/learn/${course.slug}/${resume.id}` : `/course/${course.slug}`} className="btn btn-block">
                  {t('course.continue')} <Icon name="arrow" size={16} />
                </Link>
                <span className="badge ok" style={{ justifyContent: 'center' }}>{t('course.enrolled')}</span>
              </>
            ) : (
              <>
                <Link to={`/checkout/${course.slug}`} className="btn btn-accent btn-block btn-lg">
                  {t('course.enroll')}
                </Link>
                <p className="hint">{t('home.note')}</p>
              </>
            )}
            <hr className="hr" />
            <span className="micro">{t('course.includes')}</span>
            <ul className="buybox-list">
              <li><span className="tick">—</span> {t('course.include.1')}</li>
              <li><span className="tick">—</span> {t('course.include.2')}</li>
              <li><span className="tick">—</span> {t('course.include.3')}</li>
              <li><span className="tick">—</span> {t('course.include.4')}</li>
            </ul>
          </div>
          <div className="card pad">
            <span className="micro">{t('course.instructor')}</span>
            <div className="instructor-card" style={{ marginTop: 10 }}>
              <span className="big-avatar">{initials(L(course.instructor))}</span>
              <div>
                <p style={{ fontWeight: 600 }}>{L(course.instructor)}</p>
                <p className="hint" style={{ marginTop: 2 }}>
                  {category ? L(category.name) : ''}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {!enrolled && (
        <div className="mobile-buybar">
          <div className="mbp">
            <span className="micro">{t('course.price')}</span>
            <b>
              {num(course.price)} <small>{lang === 'ar' ? 'ج.م' : 'EGP'}</small>
            </b>
          </div>
          <Link to={`/checkout/${course.slug}`} className="btn btn-accent">
            {t('course.enroll')}
          </Link>
        </div>
      )}
    </main>
  )
}
