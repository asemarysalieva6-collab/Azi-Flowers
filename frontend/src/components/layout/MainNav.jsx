import { NavLink } from 'react-router-dom'
import { NAV_LINKS } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function MainNav() {
  const { t } = usePreferences()
  return (
    <nav className="main-nav" aria-label={t('Навигация')}>
      {NAV_LINKS.map((link) => (
        <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
          {t(link.label)}
        </NavLink>
      ))}
    </nav>
  )
}
