import { Moon, Sun } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function ThemeToggle({ variant = 'icon' }) {
  const { theme, toggleTheme, t } = usePreferences()
  const isDark = theme === 'dark'
  const label = isDark ? t('Включить светлую тему') : t('Включить тёмную тему')
  const Icon = isDark ? Sun : Moon

  if (variant === 'wide') {
    return (
      <button className="mobile-menu-theme" type="button" aria-pressed={isDark} onClick={toggleTheme}>
        <Icon size={18} aria-hidden="true" /><span>{label}</span>
      </button>
    )
  }
  return (
    <button className="icon-button theme-toggle" type="button" aria-label={label} title={label} aria-pressed={isDark} onClick={toggleTheme}>
      <Icon key={theme} className="theme-icon" size={19} strokeWidth={1.7} aria-hidden="true" />
    </button>
  )
}
