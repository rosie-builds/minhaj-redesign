import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { Icon } from './Icon'
import { initials } from './CourseCard'

export function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="langswitch" role="group" aria-label="Language">
      <button type="button" className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>
        ع
      </button>
      <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
        EN
      </button>
    </div>
  )
}

export function Shell() {
  const { t } = useI18n()
  const { currentStudent, signOut } = useStore()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [term, setTerm] = useState('')

  const search = (value: string) => {
    const q = value.trim()
    setMenu(false)
    navigate(q ? `/?q=${encodeURIComponent(q)}#catalog` : '/')
  }

  const links = (
    <>
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMenu(false)}>
        {t('nav.catalog')}
      </NavLink>
      <NavLink to="/my" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMenu(false)}>
        {t('nav.my')}
      </NavLink>
      <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMenu(false)}>
        {t('nav.admin')}
      </NavLink>
    </>
  )

  return (
    <div className="shell">
      <div className="main">
        <header className="topbar">
          <div className="topbar-inner">
            <Link to="/" className="brand" aria-label={t('brand')}>
              <span className="brand-mark">م</span>
              <span className="brand-text">
                <b>{t('brand')}</b>
                <span>{t('brand.tagline')}</span>
              </span>
            </Link>

            <nav className="topbar-nav" aria-label={t('nav.menu')}>
              {links}
            </nav>

            <div className="topbar-right">
              <form
                className="search-mini"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault()
                  search(term)
                }}
              >
                <Icon name="search" size={15} />
                <input
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder={t('home.search')}
                  aria-label={t('home.search')}
                />
              </form>

              {currentStudent ? (
                <div className="row" style={{ gap: 6 }}>
                  <Link to="/my" title={currentStudent.name} aria-label={currentStudent.name}>
                    <span className="avatar-chip">{initials(currentStudent.name)}</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm hide-mobile"
                    onClick={() => {
                      signOut()
                      navigate('/')
                    }}
                  >
                    {t('nav.signout')}
                  </button>
                </div>
              ) : (
                <Link to="/signin" className="btn btn-accent btn-sm">
                  {t('nav.signin')}
                </Link>
              )}

              <LangSwitch />

              <button
                type="button"
                className="menu-btn"
                aria-label={t('nav.menu')}
                aria-expanded={menu}
                onClick={() => setMenu((prev) => !prev)}
              >
                <Icon name={menu ? 'close' : 'menu'} size={19} />
              </button>
            </div>
          </div>

          <div className={`mobile-nav${menu ? ' open' : ''}`}>
            {links}
            {currentStudent && (
              <div className="row" style={{ padding: '10px 14px 6px', justifyContent: 'space-between' }}>
                <span className="hint">{currentStudent.name}</span>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => {
                    signOut()
                    setMenu(false)
                    navigate('/')
                  }}
                >
                  {t('nav.signout')}
                </button>
              </div>
            )}
          </div>
        </header>

        <Outlet />
      </div>
    </div>
  )
}
