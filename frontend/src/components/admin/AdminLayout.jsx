import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import useAdminSession from '../../hooks/useAdminSession.js'
import useAdminStats from '../../hooks/useAdminStats.js'
import StatusMessage from '../ui/StatusMessage.jsx'
import AdminSidebar from './AdminSidebar.jsx'
import AdminTopbar from './AdminTopbar.jsx'
import { adminTitleFor } from './adminNav.js'
import { setAdminToken } from '../../utils/api.js'

/** Session gate + sidebar/topbar shell for every /admin/* page. */
export default function AdminLayout() {
  const session = useAdminSession()
  const authenticated = session.status === 'authenticated'
  const { stats, error: statsError, refresh } = useAdminStats(session.request, authenticated)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [logout, setLogout] = useState({ pending: false, error: '' })
  const title = adminTitleFor(pathname)

  useEffect(() => { document.title = `${title} — AZI Flowers` }, [title])
  useEffect(() => { setMenuOpen(false) }, [pathname])
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  if (session.status === 'anonymous') return <Navigate to="/login" replace />

  async function handleLogout() {
    setLogout({ pending: true, error: '' })
    try {
      await session.request('/api/admin/logout', { method: 'POST' })
      setAdminToken('')
      navigate('/login', { replace: true })
    } catch (error) {
      setLogout({ pending: false, error: error.message || 'Не удалось завершить сессию.' })
    }
  }

  return (
    <div className="admin-shell admin-app">
      <AdminSidebar stats={stats} open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={handleLogout} loggingOut={logout.pending} />
      <div className="admin-main">
        <AdminTopbar title={title} onOpenMenu={() => setMenuOpen(true)} onRefresh={refresh} />
        <StatusMessage message={session.status === 'loading' ? 'Проверяем сессию…' : session.error || logout.error || statsError} />
        {authenticated && (
          <div className="admin-content" key={pathname}>
            <Outlet context={{ request: session.request, stats, refreshStats: refresh }} />
          </div>
        )}
      </div>
    </div>
  )
}
