import { apiAssetUrl } from '../../utils/api.js'
import { Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import { formatPrice } from '../../utils/format.js'
import QuantityControl from './QuantityControl.jsx'

export default function CartItem({ item, index }) {
  const { t, locale } = usePreferences()
  const { changeQuantity, removeFromCart, setCartOpen } = useShop()
  const name = t(item.name)

  return (
    <article className="cart-item" style={{ '--i': index }}>
      <Link to={`/catalog/${item.id}`} onClick={() => setCartOpen(false)}>
        <img src={apiAssetUrl(item.image)} alt={t('Букет «{name}»', { name })} />
      </Link>
      <div className="cart-item-info">
        <div className="cart-item-heading">
          <div>
            <h3>{name}</h3>
            <p>{formatPrice(item.price, locale)}</p>
          </div>
          <button className="cart-remove" type="button" aria-label={t('Удалить букет «{name}»', { name })} onClick={() => removeFromCart(item.id)}>
            <Trash2 size={16} />
          </button>
        </div>
        <div className="cart-item-bottom">
          <QuantityControl
            name={name}
            quantity={item.quantity}
            onDecrease={() => changeQuantity(item.id, -1)}
            onIncrease={() => changeQuantity(item.id, 1)}
          />
          <strong>{formatPrice(item.price * item.quantity, locale)}</strong>
        </div>
      </div>
    </article>
  )
}
