import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function AnnouncementBar() {
  const { t } = usePreferences()
  return (
    <Link className="announcement" to="/catalog">
      <span className="announcement-shimmer">{t('Бережная доставка по Бишкеку каждый день')}</span>
      <ArrowUpRight size={13} aria-hidden="true" />
    </Link>
  )
}
