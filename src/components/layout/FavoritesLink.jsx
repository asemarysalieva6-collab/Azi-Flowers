import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'

export default function FavoritesLink() {
  const { t } = usePreferences()
  const { favorites } = useShop()
  return (
    <Link className="favorites-link" to="/favorites" aria-label={t('Открыть избранное: {count}', { count: favorites.length })}>
      <Heart size={19} strokeWidth={1.7} aria-hidden="true" />
      <span key={favorites.length} className="favorites-count">{favorites.length}</span>
    </Link>
  )
}
