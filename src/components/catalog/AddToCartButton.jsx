import { ArrowUpRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAccount } from '../../context/AccountContext.jsx'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import { flyToCart } from '../../utils/flyToCart.js'

/** Adds to cart with a fly-to-cart animation and a short "added" state. */
export default function AddToCartButton({ product, imageSelector = 'img', quantity = 1, className = '' }) {
  const { t } = usePreferences()
  const { addToCart } = useShop()
  const { requireAccount } = useAccount()
  const [added, setAdded] = useState(false)
  const unavailable = product.isAvailable === false

  useEffect(() => {
    if (!added) return undefined
    const timeout = window.setTimeout(() => setAdded(false), 1400)
    return () => window.clearTimeout(timeout)
  }, [added])

  return (
    <button
      className={`add-button ${added ? 'is-added' : ''} ${className}`}
      type="button"
      disabled={unavailable}
      onClick={(event) => {
        const card = event.currentTarget.closest('[data-product-card]')
        // Guests see the sign-in window first; the item is added right after they sign in.
        requireAccount(() => {
          if (card?.isConnected) flyToCart(card.querySelector(imageSelector))
          addToCart(product, quantity)
          setAdded(true)
        })
      }}
    >
      <span>{unavailable ? t('Нет в наличии') : added ? t('Добавлено') : t('Добавить в корзину')}</span>
      <span className="add-icon">{added ? <Check size={16} /> : <ArrowUpRight size={16} />}</span>
    </button>
  )
}
