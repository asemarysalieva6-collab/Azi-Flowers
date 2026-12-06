import { BadgeCheck } from 'lucide-react'
import { REVIEW_TAGS } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import { formatDate } from '../../utils/format.js'
import RatingStars from '../ui/RatingStars.jsx'

const TAG_LABELS = Object.fromEntries(REVIEW_TAGS)

export default function ReviewCard({ review, index, onOpenPhoto }) {
  const { t, locale } = usePreferences()
  const { products } = useShop()
  const productName = review.productId === 'service'
    ? t('Сервис в целом')
    : t(products.find((product) => product.id === review.productId)?.name || '')

  return (
    <article className="review-card" data-reveal style={{ '--d': index % 4 }}>
      <div className="review-card-heading">
        <div className="review-author">
          <span className="review-avatar" aria-hidden="true">{review.name.trim().charAt(0).toUpperCase()}</span>
          <div><h4>{review.name}</h4><time dateTime={review.createdAt}>{formatDate(review.createdAt, locale)}</time></div>
        </div>
        <RatingStars rating={review.rating} label={t('Оценка {rating} из 5', { rating: review.rating })} />
      </div>
      {productName && <p className="review-product-name">{productName}</p>}
      {review.verifiedBuyer && <span className="verified-buyer"><BadgeCheck size={13} aria-hidden="true" />{t('Проверенный покупатель')}</span>}
      {review.status === 'pending' && <span className="review-pending">{t('На проверке')}</span>}
      <p className="review-copy">{review.text}</p>
      {review.tags?.length > 0 && (
        <div className="review-tags">{review.tags.map((tag) => <span key={tag}>{t(TAG_LABELS[tag] || tag)}</span>)}</div>
      )}
      {review.photos?.length > 0 && (
        <div className="review-gallery">
          {review.photos.map((photo, photoIndex) => (
            <button type="button" key={photoIndex} onClick={() => onOpenPhoto(photo)} aria-label={t('Увеличить фото {index}', { index: photoIndex + 1 })}>
              <img src={photo} alt={t('Фото от покупателя {index}', { index: photoIndex + 1 })} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </article>
  )
}
