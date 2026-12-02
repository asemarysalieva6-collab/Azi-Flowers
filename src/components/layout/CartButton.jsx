import { ShoppingBag } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'

export default function CartButton() {
  const { t } = usePreferences()
  const { cartCount, cartOpen, setCartOpen } = useShop()
  return (
    <button
      className="cart-button"
      type="button"
      data-cart-target
      aria-label={t('Открыть корзину, товаров: {count}', { count: cartCount })}
      aria-expanded={cartOpen}
      onClick={() => setCartOpen(true)}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.classList.remove('is-bumping')
      }}
    >
      <ShoppingBag size={18} strokeWidth={1.7} />
      <span className="cart-label">{t('Корзина')}</span>
      <span key={cartCount} className="cart-count">{cartCount}</span>
    </button>
  )
}
