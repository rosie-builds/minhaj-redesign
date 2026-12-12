import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { LangSwitch } from '../../components/Shell'

export function AdminLogin() {
  const { t } = useI18n()
  const { adminSignIn, currentAdmin, db } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (currentAdmin) return <Navigate to="/admin" replace />
  const demo = db.admins[0]

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (adminSignIn(email, password)) navigate('/admin')
    else setError(t('admin.login.error'))
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      <div
        style={{
          background: 'var(--ink)',
          color: '#f4f5f8',
          padding: '48px 44px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div className="row" style={{ gap: 10 }}>
          <span className="rail-mark" style={{ margin: 0, background: '#f4f5f8', color: 'var(--ink)' }}>
            م
          </span>
          <div>
            <b style={{ fontFamily: 'var(--font-display)' }}>{t('brand')}</b>
            <span className="micro" style={{ display: 'block', color: '#8f96a8' }}>
              {t('brand.tagline')}
            </span>
          </div>
        </div>
        <div>
          <h1 style={{ fontSize: 38, lineHeight: 1.15, maxWidth: '16ch' }}>{t('admin.login.title')}</h1>
          <p style={{ color: '#a7aebe', marginTop: 14, maxWidth: '34ch' }}>{t('admin.login.sub')}</p>
        </div>
        <p className="micro" style={{ color: '#6f7789' }}>
          {t('footer.demo')}
        </p>
      </div>

      <div style={{ display: 'grid', placeItems: 'center', padding: 32 }}>
        <div style={{ width: 'min(380px, 100%)' }}>
          <div className="row-between" style={{ marginBottom: 18 }}>
            <span className="micro">{t('admin.title')}</span>
            <LangSwitch />
          </div>
          <form className="stack" onSubmit={submit}>
            <div className="field">
              <label htmlFor="admin-email">{t('admin.login.email')}</label>
              <input
                id="admin-email"
                className="input"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="field">
              <label htmlFor="admin-password">{t('admin.login.password')}</label>
              <input
                id="admin-password"
                className="input"
                type="password"
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </div>
            {error && <p className="error">{error}</p>}
            <button type="submit" className="btn btn-block">
              {t('admin.login.go')}
            </button>
          </form>

          {demo && (
            <div className="card pad" style={{ marginTop: 18, background: 'var(--surface-2)' }}>
              <span className="micro">{t('admin.login.demo')}</span>
              <p className="mono" style={{ fontSize: 13, marginTop: 6 }} dir="ltr">
                {demo.email}
              </p>
              <p className="mono" style={{ fontSize: 13 }} dir="ltr">
                {demo.password}
              </p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => {
                  setEmail(demo.email)
                  setPassword(demo.password)
                }}
              >
                {t('admin.login.go')}
              </button>
            </div>
          )}
          <p style={{ marginTop: 18 }}>
            <Link to="/" className="hint">
              ← {t('admin.nav.site')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
