import { Menu, RefreshCw } from 'lucide-react'
import { useState } from 'react'

export default function AdminTopbar({ title, onOpenMenu, onRefresh }) {
  const [spinning, setSpinning] = useState(false)
  const today = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <header className="admin-topbar">
      <button className="admin-icon-button admin-menu-button" type="button" aria-label="Открыть меню" aria-controls="admin-sidebar" onClick={onOpenMenu}>
        <Menu size={20} />
      </button>
      <div className="admin-topbar-title">
        <p>{today}</p>
        <h1 key={title}>{title}</h1>
      </div>
      <button
        className={`secondary-button admin-refresh ${spinning ? 'is-spinning' : ''}`}
        type="button"
        onClick={async () => {
          setSpinning(true)
          await onRefresh()
          setSpinning(false)
        }}
      >
        <RefreshCw size={15} aria-hidden="true" /> <span>Обновить данные</span>
      </button>
    </header>
  )
}
