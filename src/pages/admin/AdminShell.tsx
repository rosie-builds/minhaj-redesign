import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { Icon } from '../../components/Icon'
import { LangSwitch } from '../../components/Shell'

export function AdminShell() {
  const { t } = useI18n()
  const { currentAdmin, adminSignOut } = useStore()
  const navigate = useNavigate()

  if (!currentAdmin) return <Navigate to="/admin/login" replace />

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-brand">
          <span className="rail-mark" style={{ margin: 0, width: 34, height: 34, fontSize: 16 }}>
            م
          </span>
          <div>
            <b>{t('brand')}</b>
            <span>{t('admin.title')}</span>
          </div>
        </div>
        <nav className="admin-nav" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name="chart" size={16} /> <span>{t('admin.nav.overview')}</span>
          </NavLink>
          <NavLink to="/admin/courses" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name="book" size={16} /> <span>{t('admin.nav.courses')}</span>
          </NavLink>
          <NavLink to="/admin/students" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name="user" size={16} /> <span>{t('admin.nav.students')}</span>
          </NavLink>
          <NavLink to="/admin/revenue" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name="wallet" size={16} /> <span>{t('admin.nav.revenue')}</span>
          </NavLink>
          <NavLink to="/" className={() => ''}>
            <Icon name="store" size={16} /> <span>{t('admin.nav.site')}</span>
          </NavLink>
        </nav>
        <div className="admin-side-foot">
          <p style={{ color: '#8b92a4', marginBottom: 10 }}>{currentAdmin.email}</p>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: 'transparent', borderColor: '#3a3f4d', color: '#cfd3de', width: '100%' }}
            onClick={() => {
              adminSignOut()
              navigate('/admin/login')
            }}
          >
            <Icon name="logout" size={14} /> {t('admin.signout')}
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <div className="row-between" style={{ marginBottom: 18 }}>
          <span className="micro">{t('admin.title')} · {t('brand')}</span>
          <LangSwitch />
        </div>
        <Outlet />
      </div>
    </div>
  )
}
