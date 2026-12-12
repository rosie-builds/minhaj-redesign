import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { courseLessons, courseMinutes, useStore } from '../../lib/store'
import { CourseCard, initials } from '../../components/CourseCard'
import { CategorySkeleton, CourseCardSkeleton, StatsSkeleton, useFirstPaint } from '../../components/Skeleton'
import { Icon, Star } from '../../components/Icon'
import { asset, num } from '../../lib/format'
import type { Level } from '../../lib/types'
import type { IconName } from '../../components/Icon'

const levels: Level[] = ['beginner', 'intermediate', 'advanced']

const categoryIcon: Record<string, IconName> = {
  'cat-programming': 'code',
  'cat-design': 'palette',
  'cat-business': 'briefcase',
  'cat-languages': 'globe',
  'cat-data': 'chart',
  'cat-marketing': 'megaphone',
}

export function Home() {
  const { t, L, lang } = useI18n()
  const { db, currentStudent, resetDemo, notify } = useStore()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [category, setCategory] = useState<string>('all')
  const [level, setLevel] = useState<'all' | Level>('all')
  const ready = useFirstPaint(480)

  useEffect(() => {
    const incoming = params.get('q')
    if (incoming !== null) setQuery(incoming)
  }, [params])

  const published = useMemo(() => db.courses.filter((c) => c.published), [db.courses])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return published.filter((course) => {
      if (category !== 'all' && course.categoryId !== category) return false
      if (level !== 'all' && course.level !== level) return false
      if (!q) return true
      return (
        course.title.ar.toLowerCase().includes(q) ||
        course.title.en.toLowerCase().includes(q) ||
        course.summary.ar.toLowerCase().includes(q) ||
        course.summary.en.toLowerCase().includes(q) ||
        course.instructor.ar.toLowerCase().includes(q) ||
        course.instructor.en.toLowerCase().includes(q)
      )
    })
  }, [published, category, level, query])

  const totals = useMemo(() => {
    const lessonCount = published.reduce((sum, c) => sum + courseLessons(db, c.id).length, 0)
    const minutes = published.reduce((sum, c) => sum + courseMinutes(db, c.id), 0)
    const rating =
      published.length === 0 ? 0 : published.reduce((sum, c) => sum + c.rating, 0) / published.length
    return {
      courses: published.length,
      students: db.students.length,
      lessons: lessonCount,
      hours: Math.round(minutes / 60),
      rating,
    }
  }, [db, published])

  const featured = published[0]
  const toCatalog = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const pickCategory = (id: string) => {
    setCategory(id)
    toCatalog()
  }

  const sampleAvatars = db.students.slice(0, 3).map((s) => initials(s.name))

  return (
    <main className="page">
      <div className="page-narrow">
        <section className="hero">
          <div className="hero-main">
            <span className="hero-pill">
              <i />
              {t('home.hero.badge')}
            </span>
            <h1>
              {t('home.h1')} <em>{t('home.h1b')}</em>
            </h1>
            <p className="hero-sub">{t('home.sub')}</p>

            <form
              className="hero-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault()
                toCatalog()
              }}
            >
              <Icon name="search" size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('home.search')}
                aria-label={t('home.search')}
              />
              <button type="submit" className="btn btn-accent">
                {t('home.hero.search.cta')}
              </button>
            </form>

            <div className="hero-trust">
              <div className="avatar-stack" aria-hidden="true">
                {sampleAvatars.map((item, i) => (
                  <span key={i}>{item}</span>
                ))}
              </div>
              <span className="hero-trust-text">{t('home.hero.trust')}</span>
            </div>
          </div>

          <div className="hero-side">
            {featured && (
              <Link to={`/course/${featured.slug}`} className="hero-card">
                <div className="hero-card-media">
                  <img src={asset(featured.cover)} alt="" />
                  <span className="hero-card-tag">{t('home.featured')}</span>
                  <span className="hero-float">
                    <i>
                      <Star size={12} />
                    </i>
                    {featured.rating.toFixed(1)}
                  </span>
                </div>
                <div className="hero-card-body">
                  <strong>{L(featured.title)}</strong>
                  <div className="hero-card-meta">
                    <span>{L(featured.instructor)}</span>
                    <span className="dot" />
                    <span>
                      {courseLessons(db, featured.id).length} {t('course.lessons')}
                    </span>
                  </div>
                  <div className="hero-card-foot">
                    <b>
                      {num(featured.price)}
                      <small>{lang === 'ar' ? 'ج.م' : 'EGP'}</small>
                    </b>
                    <span className="hero-card-cta">
                      {t('card.view')}
                      <Icon name={lang === 'ar' ? 'arrowLeft' : 'arrow'} size={12} strokeWidth={2} />
                    </span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </section>

        {ready ? (
          <div className="stats">
            <div className="stat">
              <b>{num(totals.courses)}</b>
              <span>{t('home.stat.courses')}</span>
            </div>
            <div className="stat">
              <b>{num(totals.students)}</b>
              <span>{t('home.stat.students')}</span>
            </div>
            <div className="stat">
              <b>{num(totals.lessons)}</b>
              <span>{t('home.stat.lessons')}</span>
            </div>
            <div className="stat">
              <b>{num(totals.hours)}</b>
              <span>{t('home.stat.hours')}</span>
            </div>
          </div>
        ) : (
          <StatsSkeleton />
        )}

        <section className="section">
          <div className="section-head">
            <div>
              <h2>{t('home.cat.title')}</h2>
              <p>{t('home.cat.sub')}</p>
            </div>
          </div>
          <div className="cat-row">
            <button
              type="button"
              className={`cat-pill${category === 'all' ? ' on' : ''}`}
              onClick={() => pickCategory('all')}
            >
              <span className="cat-ico">
                <Icon name="grid" size={14} />
              </span>
              {t('home.all')}
              <span className="cat-n">{num(published.length)}</span>
            </button>
            {ready ? (
              db.categories.map((cat) => {
                const count = published.filter((c) => c.categoryId === cat.id).length
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`cat-pill${category === cat.id ? ' on' : ''}`}
                    onClick={() => pickCategory(cat.id)}
                  >
                    <span className="cat-ico">
                      <Icon name={categoryIcon[cat.id] ?? 'grid'} size={14} />
                    </span>
                    {L(cat.name)}
                    <span className="cat-n">{num(count)}</span>
                  </button>
                )
              })
            ) : (
              <CategorySkeleton count={5} />
            )}
          </div>
        </section>

        <section className="section" id="catalog">
          <div className="section-head">
            <div>
              <h2>{t('home.catalog.title')}</h2>
              <p>{t('home.catalog.sub')}</p>
            </div>
            <span className="head-count">
              {num(filtered.length)} {t('home.catalog.count')}
            </span>
          </div>

          <div className="filterbar">
            <label className="search">
              <Icon name="search" size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('home.search')}
                aria-label={t('home.search')}
              />
            </label>
            <div className="filters">
              <button type="button" className={`chip${level === 'all' ? ' on' : ''}`} onClick={() => setLevel('all')}>
                {t('level.all')}
              </button>
              {levels.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip${level === item ? ' on' : ''}`}
                  onClick={() => setLevel(item)}
                >
                  {t(`level.${item}` as 'level.beginner')}
                </button>
              ))}
            </div>
          </div>

          {!ready ? (
            <div className="grid-courses">
              {Array.from({ length: 6 }).map((_, i) => (
                <CourseCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <p style={{ marginBottom: 14 }}>{t('home.empty')}</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                  setLevel('all')
                }}
              >
                {t('home.all')}
              </button>
            </div>
          ) : (
            <div className="grid-courses">
              {filtered.map((course, index) => (
                <CourseCard key={course.id} course={course} index={index} />
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <h2>{t('home.why.title')}</h2>
              <p>{t('home.why.sub')}</p>
            </div>
          </div>
          <div className="feature-grid">
            <div className="feature">
              <span className="feature-ico">
                <Icon name="book" size={20} />
              </span>
              <h3>{t('home.why.1.title')}</h3>
              <p>{t('home.why.1.body')}</p>
            </div>
            <div className="feature">
              <span className="feature-ico">
                <Icon name="file" size={20} />
              </span>
              <h3>{t('home.why.2.title')}</h3>
              <p>{t('home.why.2.body')}</p>
            </div>
            <div className="feature">
              <span className="feature-ico">
                <Icon name="chart" size={20} />
              </span>
              <h3>{t('home.why.3.title')}</h3>
              <p>{t('home.why.3.body')}</p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="cta-band">
            <div>
              <h2>{t('home.band.title')}</h2>
              <p>{t('home.band.sub')}</p>
            </div>
            <div className="row" style={{ gap: 10 }}>
              <button type="button" className="btn btn-lg" onClick={toCatalog}>
                {t('home.band.cta')}
                <Icon name={lang === 'ar' ? 'arrowLeft' : 'arrow'} size={16} strokeWidth={2} />
              </button>
              <Link to={currentStudent ? '/my' : '/signin'} className="btn btn-ghost btn-lg" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.28)' }}>
                {currentStudent ? t('nav.my') : t('nav.signin')}
              </Link>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="stack" style={{ gap: 6 }}>
            <span className="footer-brand">
              <span className="brand-mark" style={{ width: 26, height: 26, borderRadius: 9, fontSize: 13 }}>
                م
              </span>
              {t('brand')}
            </span>
            <span>{t('footer.built')}</span>
          </div>
          <div className="stack" style={{ gap: 6, alignItems: 'flex-end', textAlign: 'end' }}>
            <span className="footer-links">
              <Link to="/">{t('nav.catalog')}</Link>
              <Link to="/my">{t('nav.my')}</Link>
              <Link to="/admin">{t('nav.admin')}</Link>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                style={{ padding: 0, height: 'auto', fontSize: 'inherit' }}
                onClick={() => {
                  resetDemo()
                  notify(t('common.reset.done'))
                }}
              >
                {t('common.reset')}
              </button>
            </span>
            <span>{t('footer.demo')}</span>
            <span className="micro" style={{ letterSpacing: '0.02em', textTransform: 'none' }}>
              {t('footer.credits')}
            </span>
          </div>
        </footer>
      </div>
    </main>
  )
}
