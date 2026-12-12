import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { asset, num } from '../../lib/format'
import { Icon } from '../../components/Icon'

export function SignIn() {
  const { t, lang } = useI18n()
  const { signInStudent, db } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError(lang === 'ar' ? 'اكتب بريد إلكتروني صحيح.' : 'Enter a valid email.')
      return
    }
    signInStudent(name, email)
    navigate(params.get('next') || '/my')
  }

  const demo = db.students.slice(0, 3)
  const lessons = db.lessons.length

  return (
    <main className="page">
      <div className="page-narrow">
        <div className="auth">
          <div className="auth-media">
            <img src={asset('media/hero.jpg')} alt="" />
            <div className="auth-media-body">
              <span className="hero-pill">
                <i />
                {t('home.hero.badge')}
              </span>
              <h2>{t('home.h1')}</h2>
              <p>{t('home.sub')}</p>
              <div className="auth-media-stats">
                <span>
                  <b>{num(db.courses.filter((c) => c.published).length)}</b>
                  {t('home.stat.courses')}
                </span>
                <span>
                  <b>{num(lessons)}</b>
                  {t('home.stat.lessons')}
                </span>
                <span>
                  <b>{num(db.students.length)}</b>
                  {t('home.stat.students')}
                </span>
              </div>
            </div>
          </div>

          <div className="auth-form">
            <span className="micro">{t('auth.title')}</span>
            <h1>{t('auth.title')}</h1>
            <p className="hint" style={{ marginBottom: 18 }}>
              {t('auth.sub')}
            </p>

            <form className="card pad stack" onSubmit={submit}>
              <div className="field">
                <label htmlFor="name">{t('auth.name')}</label>
                <input
                  id="name"
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: سارة أحمد' : 'e.g. Sara Ahmed'}
                />
              </div>
              <div className="field">
                <label htmlFor="email">{t('auth.email')}</label>
                <input
                  id="email"
                  className="input"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              {error && <p className="error">{error}</p>}
              <button type="submit" className="btn btn-accent btn-block btn-lg">
                {t('auth.go')}
              </button>
              <p className="hint">{t('auth.have')}</p>
            </form>

            <div style={{ marginTop: 22 }}>
              <span className="micro">{t('auth.demo')}</span>
              <div className="stack" style={{ marginTop: 10, gap: 10 }}>
                {demo.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    className="row-between card pad demo-account"
                    onClick={() => {
                      signInStudent(student.name, student.email)
                      navigate(params.get('next') || '/my')
                    }}
                  >
                    <span>
                      <b style={{ fontSize: 14 }}>{student.name}</b>
                      <span className="hint" style={{ display: 'block' }} dir="ltr">
                        {student.email}
                      </span>
                    </span>
                    <Icon name={lang === 'ar' ? 'arrowLeft' : 'arrow'} size={15} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
