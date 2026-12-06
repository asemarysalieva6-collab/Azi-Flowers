import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function Wordmark({ className = '', onClick }) {
  const { t } = usePreferences()
  return (
    <Link className={`wordmark ${className}`} to="/" aria-label={t('AZI Flowers, главная')} onClick={onClick}>
      azi<span>flowers</span>
    </Link>
  )
}
