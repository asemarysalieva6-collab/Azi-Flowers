import { Heart } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'

export default function FavoriteButton({ product, className = '' }) {
  const { t } = usePreferences()
  const { favorites, toggleFavorite } = useShop()
  const active = favorites.includes(product.id)
  const name = t(product.name)

  return (
    <button
      className={`favorite-button ${active ? 'is-favorite' : ''} ${className}`}
      type="button"
      aria-label={t(active ? 'Убрать из избранного: {name}' : 'Добавить в избранное: {name}', { name })}
      aria-pressed={active}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggleFavorite(product.id)
      }}
    >
      <Heart size={17} />
      {active && <span className="heart-burst" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((index) => <i key={index} style={{ '--i': index }} />)}</span>}
    </button>
  )
}
