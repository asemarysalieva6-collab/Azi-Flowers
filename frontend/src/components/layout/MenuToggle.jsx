import { forwardRef } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'

const MenuToggle = forwardRef(function MenuToggle({ open, onToggle }, ref) {
  const { t } = usePreferences()
  return (
    <button
      ref={ref}
      className={`icon-button menu-toggle ${open ? 'is-open' : ''}`}
      type="button"
      aria-label={open ? t('Закрыть меню') : t('Открыть меню')}
      aria-expanded={open}
      aria-controls="mobile-menu"
      onClick={onToggle}
    >
      <span className="menu-toggle-lines" aria-hidden="true"><span /><span /><span /></span>
    </button>
  )
})

export default MenuToggle
