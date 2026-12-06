import { apiAssetUrl } from '../../utils/api.js'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { formatPrice } from '../../utils/format.js'
import AddToCartButton from './AddToCartButton.jsx'
import FavoriteButton from './FavoriteButton.jsx'

export default function ProductCard({ product, index = 0 }) {
  const { t, locale } = usePreferences()
  const name = t(product.name)

  return (
    <article className="product-card" data-product-card data-reveal data-tilt style={{ '--d': index % 6 }}>
      <Link className="product-image-wrap" to={`/catalog/${product.id}`} aria-label={name}>
        <img src={apiAssetUrl(product.image)} alt={t('Букет «{name}»', { name })} loading="lazy" />
        <span className="card-shine" aria-hidden="true" />
        {product.tag && <span className="product-tag">{t(product.tag)}</span>}
        {product.isAvailable === false && <span className="product-tag availability-tag">{t('Нет в наличии')}</span>}
        <span className="product-quick" aria-hidden="true">{t('Подробнее')}</span>
      </Link>
      <FavoriteButton product={product} />
      <div className="product-details">
        <div>
          <h3><Link to={`/catalog/${product.id}`}>{name}</Link></h3>
          <p>{t(product.detail)}</p>
        </div>
        <span className="product-price">{formatPrice(product.price, locale)}</span>
      </div>
      {product.description && <p className="product-description">{t(product.description)}</p>}
      <AddToCartButton product={product} />
    </article>
  )
}
