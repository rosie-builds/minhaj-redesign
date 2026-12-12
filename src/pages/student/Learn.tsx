import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { completedLessons, courseLessons, courseProgress, isEnrolled, useStore } from '../../lib/store'
import { asset } from '../../lib/format'
import { isLocalUpload, resolveSrc } from '../../lib/media'
import { Icon } from '../../components/Icon'

export function Learn() {
  const { slug, lessonId } = useParams()
  const { t, L } = useI18n()
  const { db, currentStudent, completeLesson, toggleLesson } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'overview' | 'file'>('overview')
  const [mediaSrc, setMediaSrc] = useState('')
  const completedOnce = useRef<string | null>(null)

  const course = db.courses.find((c) => c.slug === slug)
  const lessons = useMemo(() => (course ? courseLessons(db, course.id) : []), [db, course])

  const enrolled = course ? isEnrolled(db, currentStudent?.id ?? null, course.id) : false
  const done = useMemo(
    () => new Set(course && currentStudent ? completedLessons(db, currentStudent.id, course.id) : []),
    [db, course, currentStudent],
  )

  const lesson =
    lessons.find((item) => item.id === lessonId) ??
    lessons.find((item) => !done.has(item.id)) ??
    lessons[0] ??
    null

  const rawSrc = !lesson
    ? ''
    : lesson.src.startsWith('http') || isLocalUpload(lesson.src)
      ? lesson.src
      : asset(lesson.src)

  useEffect(() => {
    setTab('overview')
    completedOnce.current = null
  }, [lesson?.id])

  useEffect(() => {
    let alive = true
    resolveSrc(rawSrc)
      .then((url) => {
        if (alive) setMediaSrc(url)
      })
      .catch(() => setMediaSrc(''))
    return () => {
      alive = false
    }
  }, [rawSrc])

  if (!course || !lesson) {
    return (
      <main className="page page-narrow">
        <div className="empty" style={{ marginTop: 40 }}>{t('course.notfound')}</div>
      </main>
    )
  }

  const accessible = enrolled || lesson.free
  const progress = courseProgress(db, currentStudent?.id ?? null, course.id)
  const index = lessons.findIndex((item) => item.id === lesson.id)
  const prev = lessons[index - 1]
  const next = lessons[index + 1]
  const src = mediaSrc || rawSrc

  const markDone = () => {
    if (!currentStudent) return
    completeLesson(currentStudent.id, lesson.id)
  }

  if (!accessible || !currentStudent) {
    return (
      <main className="page page-narrow">
        <div className="empty" style={{ marginTop: 40 }}>
          <p style={{ marginBottom: 14 }}>{t('learn.noaccess')}</p>
          <Link to={`/course/${course.slug}`} className="btn">
            {t('learn.back')}
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page page-narrow">
      <div className="row-between wrap" style={{ marginTop: 20 }}>
        <div>
          <span className="micro">{L(course.title)}</span>
          <h1 style={{ fontSize: 22, marginTop: 4 }}>{L(lesson.title)}</h1>
        </div>
        <div className="row" style={{ gap: 14 }}>
          <div style={{ minWidth: 160 }}>
            <div className="row-between" style={{ marginBottom: 5 }}>
              <span className="micro">{t('learn.progress')}</span>
              <span className="mono" style={{ fontSize: 11 }}>{progress.percent}%</span>
            </div>
            <div className="bar">
              <i style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
          <Link to={`/course/${course.slug}`} className="btn btn-ghost btn-sm">
            {t('learn.back')}
          </Link>
        </div>
      </div>

      <div className="learn">
        <div>
          <div className="player-wrap">
            {lesson.type === 'video' ? (
              <video
                key={lesson.id}
                controls
                preload="metadata"
                src={src}
                onEnded={markDone}
                onTimeUpdate={(event) => {
                  const el = event.currentTarget
                  if (!el.duration) return
                  if (el.currentTime / el.duration > 0.95 && completedOnce.current !== lesson.id) {
                    completedOnce.current = lesson.id
                    markDone()
                  }
                }}
              >
                <p className="player-fallback">{t('learn.video.unsupported')}</p>
              </video>
            ) : (
              <iframe className="pdf-frame" style={{ height: '100%', border: 0 }} src={src} title={L(lesson.title)} />
            )}
          </div>

          <div className="learn-body">
            <div className="tabs">
              <button type="button" className={`tab${tab === 'overview' ? ' on' : ''}`} onClick={() => setTab('overview')}>
                {t('learn.tab.overview')}
              </button>
              <button type="button" className={`tab${tab === 'file' ? ' on' : ''}`} onClick={() => setTab('file')}>
                {t('learn.tab.file')}
              </button>
            </div>

            {tab === 'overview' ? (
              <>
                <p style={{ color: 'var(--ink-2)', maxWidth: '70ch' }}>{L(lesson.summary)}</p>
                <div className="row wrap" style={{ gap: 10 }}>
                  <button
                    type="button"
                    className={`btn btn-sm${done.has(lesson.id) ? ' btn-ghost' : ''}`}
                    onClick={() => toggleLesson(currentStudent.id, lesson.id)}
                  >
                    <Icon name="check" size={14} />
                    {done.has(lesson.id) ? t('learn.completed') : t('learn.complete')}
                  </button>
                  {prev && (
                    <button
                      type="button"
                      className="btn btn-quiet btn-sm"
                      onClick={() => navigate(`/learn/${course.slug}/${prev.id}`)}
                    >
                      {t('learn.prev')}
                    </button>
                  )}
                  {next && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => navigate(`/learn/${course.slug}/${next.id}`)}
                    >
                      {t('learn.next')} <Icon name="arrow" size={14} />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="row-between wrap">
                  <span className="micro">
                    {lesson.type === 'pdf' ? 'PDF' : 'VIDEO'} · {lesson.durationMin}′
                  </span>
                  <a className="btn btn-ghost btn-sm" href={src} target="_blank" rel="noreferrer">
                    {t('learn.open')} <Icon name="arrow" size={14} />
                  </a>
                </div>
                {lesson.type === 'pdf' ? (
                  <>
                    <iframe className="pdf-frame" src={src} title={L(lesson.title)} />
                    <p className="hint">{t('learn.pdf.fallback')}</p>
                  </>
                ) : (
                  <video controls preload="metadata" src={src} style={{ width: '100%', borderRadius: 2 }} />
                )}
              </>
            )}
          </div>
        </div>

        <aside className="learn-side">
          <div className="learn-side-head">
            <span className="micro">{t('course.curriculum')}</span>
            <p className="hint" style={{ marginTop: 4 }}>
              {progress.done}/{progress.total} · {progress.percent}%
            </p>
          </div>
          <div className="learn-list">
            {lessons.map((item, i) => {
              const itemDone = done.has(item.id)
              const locked = !enrolled && !item.free
              return (
                <div
                  key={item.id}
                  className={`learn-item${item.id === lesson.id ? ' active' : ''}${itemDone ? ' done' : ''}`}
                  onClick={() => {
                    if (locked) return
                    navigate(`/learn/${course.slug}/${item.id}`)
                  }}
                  style={{ opacity: locked ? 0.5 : 1, cursor: locked ? 'not-allowed' : 'pointer' }}
                >
                  <span className={`lesson-check${itemDone ? ' on' : ''}`}>
                    <Icon name="check" size={10} strokeWidth={3} />
                  </span>
                  <span className="learn-item-title">
                    {String(i + 1).padStart(2, '0')} · {L(item.title)}
                  </span>
                  <span className="lesson-type">{item.type === 'video' ? 'VID' : 'PDF'}</span>
                </div>
              )
            })}
          </div>
        </aside>
      </div>
    </main>
  )
}
