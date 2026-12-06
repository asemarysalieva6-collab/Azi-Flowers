import { ExternalLink, LogOut, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import ThemeToggle from '../layout/ThemeToggle.jsx'
import { ADMIN_NAV } from './adminNav.js'

export default function AdminSidebar({ stats, open, onClose, onLogout, loggingOut }) {
  return (
    <>
      <button className={`admin-backdrop ${open ? 'is-open' : ''}`} type="button" aria-label="Закрыть меню" tabIndex={open ? 0 : -1} onClick={onClose} />
      <aside className={`admin-sidebar ${open ? 'is-open' : ''}`} id="admin-sidebar" aria-label="Разделы админки">
        <div className="admin-sidebar-head">
          <Link className="admin-brand" to="/admin" onClick={onClose}>
            <span className="admin-brand-mark" aria-hidden="true">✿</span>
            <span>azi<small>admin</small></span>
          </Link>
          <button className="admin-icon-button admin-sidebar-close" type="button" aria-label="Закрыть меню" onClick={onClose}><X size={18} /></button>
        </div>

        <nav className="admin-nav">
          {ADMIN_NAV.map((item, index) => {
            const count = item.badge ? stats?.[item.badge] ?? 0 : 0
            const Icon = item.icon
            return (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={onClose} style={{ '--i': index }}>
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
                {count > 0 && <span className="admin-badge" aria-label={`новых: ${count}`}>{count}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <Link className="admin-foot-link" to="/" target="_blank" rel="noreferrer"><ExternalLink size={16} /> Открыть сайт</Link>
          <div className="admin-foot-row">
            <ThemeToggle />
            <button className="admin-foot-link admin-logout" type="button" onClick={onLogout} disabled={loggingOut}>
              <LogOut size={16} /> {loggingOut ? 'Выходим…' : 'Выйти'}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
