import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n'
import { courseLessons, courseMinutes, courseProgress, isEnrolled, useStore } from '../lib/store'
import { asset, num } from '../lib/format'
import { Icon, Star } from './Icon'
import type { Course } from '../lib/types'

export function initials(name: string) {
  const clean = name.replace(/^(م\.|أ\.|Mr\.|Mrs\.|Ms\.)\s*/i, '').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '؟'
  if (parts.length === 1) return parts[0].slice(0, 2)
  return `${parts[0][0]}${parts[1][0]}`
}

export function CourseCard({ course }: { course: Course; index?: number }) {
  const { t, L, lang } = useI18n()
  const { db, currentStudent } = useStore()
  const lessons = courseLessons(db, course.id)
  const minutes = courseMinutes(db, course.id)
  const progress = courseProgress(db, currentStudent?.id ?? null, course.id)
  const enrolled = isEnrolled(db, currentStudent?.id ?? null, course.id)
  const category = db.categories.find((c) => c.id === course.categoryId)
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  const unit = (n: number, ar: string, en: string) => `${num(n)} ${lang === 'ar' ? ar : en}`
  const duration =
    hours > 0 && mins > 0
      ? `${unit(hours, 'س', 'h')} ${unit(mins, 'د', 'm')}`
      : hours > 0
        ? unit(hours, 'س', 'h')
        : unit(mins, 'د', 'm')

  return (
    <article className="course-card">
      <Link to={`/course/${course.slug}`} className="cc-media" aria-label={L(course.title)}>
        {course.cover ? (
          <img src={asset(course.cover)} alt="" loading="lazy" decoding="async" />
        ) : (
          <div style={{ width: '100%', height: '100%', background: course.accent }} />
        )}
        <div className="cc-tags">
          <span className="cc-tag">{category ? L(category.name) : ''}</span>
          <span className="cc-tag level">{t(`level.${course.level}` as 'level.beginner')}</span>
        </div>
        <span className="cc-duration">
          <Icon name="clock" size={12} /> {duration}
        </span>
        <span className="cc-hover">
          {t('card.view')} <Icon name={lang === 'ar' ? 'arrowLeft' : 'arrow'} size={12} strokeWidth={2} />
        </span>
      </Link>

      <div className="cc-body">
        <div className="cc-rating">
          <Star size={13} />
          <span className="score">{course.rating.toFixed(1)}</span>
          <span className="count">({num(course.ratingCount)})</span>
          <span className="sep" />
          <span>
            {num(lessons.length)} {t('card.lessons.short')}
          </span>
        </div>

        <h3 className="cc-title">
          <Link to={`/course/${course.slug}`}>{L(course.title)}</Link>
        </h3>

        <div className="cc-inst">
          <span className="mini-avatar">{initials(L(course.instructor))}</span>
          {L(course.instructor)}
        </div>

        <div className="cc-foot">
          {enrolled ? (
            <>
              <div className="cc-progress">
                <div className="row-between">
                  <span>
                    {progress.done}/{progress.total} {t('card.lessons.short')}
                  </span>
                  <span className="mono">{progress.percent}%</span>
                </div>
                <div className="bar">
                  <i style={{ width: `${progress.percent}%` }} />
                </div>
              </div>
              <Link to={`/learn/${course.slug}`} className="cc-cta">
                {t('course.continue')}
                <Icon name={lang === 'ar' ? 'arrowLeft' : 'arrow'} size={13} strokeWidth={2} />
              </Link>
            </>
          ) : (
            <>
              <div className="cc-price">
                {num(course.price)}
                <small>{lang === 'ar' ? 'ج.م' : 'EGP'}</small>
              </div>
              <Link to={`/course/${course.slug}`} className="cc-cta">
                {t('card.enroll')}
                <Icon name={lang === 'ar' ? 'arrowLeft' : 'arrow'} size={13} strokeWidth={2} />
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
