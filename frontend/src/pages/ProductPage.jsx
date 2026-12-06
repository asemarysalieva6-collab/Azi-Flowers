import { apiAssetUrl } from '../utils/api.js'
import { ArrowLeft, CalendarDays, Leaf, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QuantityControl from '../components/cart/QuantityControl.jsx'
import AddToCartButton from '../components/catalog/AddToCartButton.jsx'
import FavoriteButton from '../components/catalog/FavoriteButton.jsx'
import ProductGrid from '../components/catalog/ProductGrid.jsx'
import ReviewList from '../components/reviews/ReviewList.jsx'
import RatingStars from '../components/ui/RatingStars.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { useShop } from '../context/ShopContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import useReviews from '../hooks/useReviews.js'
import { formatPrice } from '../utils/format.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function ProductPage() {
  const { productId } = useParams()
  const { t, locale } = usePreferences()
  const { products, catalogLoaded } = useShop()
  const { reviews } = useReviews()
  const [quantity, setQuantity] = useState(1)
  const product = products.find((entry) => entry.id === productId)
  useDocumentTitle(product?.name || 'Букеты', { description: product?.description || product?.detail, image: product?.image })

  if (!product) return catalogLoaded ? <NotFoundPage /> : <div className="page-loading" aria-busy="true" />

  const name = t(product.name)
  const productReviews = reviews.filter((review) => review.productId === product.id)
  const average = productReviews.length ? productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length : 0
  const related = products
    .filter((entry) => entry.id !== product.id && entry.flowerTypes?.some((type) => product.flowerTypes?.includes(type)))
    .concat(products.filter((entry) => entry.id !== product.id))
    .filter((entry, index, list) => list.findIndex((item) => item.id === entry.id) === index)
    .slice(0, 3)

  // schema.org Product data so search engines can show price, stock and rating.
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: t(product.description || product.detail),
    image: new URL(product.image, window.location.origin).href,
    brand: { '@type': 'Brand', name: 'AZI Flowers' },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'KGS',
      availability: product.isAvailable === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      url: window.location.href,
    },
    ...(productReviews.length > 0 && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: average.toFixed(1), reviewCount: productReviews.length },
    }),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <section className="product-page section-pad" data-product-card>
        <Link className="text-link back-to-catalog" to="/catalog"><ArrowLeft size={15} /> {t('Все букеты')}</Link>
        <div className="product-page-grid">
          <div className="product-page-media">
            <img src={apiAssetUrl(product.image)} alt={t('Букет «{name}»', { name })} />
            {product.tag && <span className="product-tag">{t(product.tag)}</span>}
            <FavoriteButton product={product} />
          </div>
          <div className="product-page-info">
            <p className="eyebrow">{product.flowerTypes?.map((type) => t(type)).join(' · ') || t('Букеты')}</p>
            <h1>{name}</h1>
            {productReviews.length > 0 && (
              <a className="product-page-rating" href="#product-reviews">
                <RatingStars rating={Math.round(average)} label={t('Оценка {rating} из 5', { rating: average.toFixed(1) })} />
                <span>{average.toFixed(1)} · {t('Отзывов опубликовано: {count}', { count: productReviews.length })}</span>
              </a>
            )}
            <p className="product-page-price">{formatPrice(product.price, locale)}</p>
            <p className="product-page-detail">{t(product.detail)}</p>
            {product.description && <p className="product-page-description">{t(product.description)}</p>}
            <div className="product-page-buy">
              <QuantityControl
                name={name}
                quantity={quantity}
                onDecrease={() => setQuantity((value) => Math.max(1, value - 1))}
                onIncrease={() => setQuantity((value) => Math.min(20, value + 1))}
                max={20}
              />
              <AddToCartButton product={product} quantity={quantity} imageSelector=".product-page-media img" />
            </div>
            <Link className="button button-light product-page-book" to={`/booking?product=${product.id}`}>
              <CalendarDays size={16} /> {t('Гүлдестени брондоо')}
            </Link>
            <ul className="product-page-perks">
              <li><Leaf size={16} aria-hidden="true" />{t('Свежие цветы каждый день')}</li>
              <li><Truck size={16} aria-hidden="true" />{t('Бережная доставка по Бишкеку каждый день')}</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="reviews-section section-pad" id="product-reviews" aria-labelledby="product-reviews-title">
        <SectionHeading id="product-reviews-title" eyebrow={t('Впечатления покупателей')} title={t('Отзывы')}>
          <Link className="text-link" to="/reviews">{t('Оставить отзыв')}</Link>
        </SectionHeading>
        <ReviewList reviews={productReviews} showToolbar={false} />
      </section>
      {related.length > 0 && (
        <section className="bestsellers-section section-pad" aria-labelledby="related-title">
          <SectionHeading id="related-title" eyebrow={t('Любовь с первого взгляда')} title={t('Вам может')} accent={t('понравиться')} />
          <ProductGrid products={related} />
        </section>
      )}
    </>
  )
}
