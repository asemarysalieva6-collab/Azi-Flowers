import { Star } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import RatingStars from '../ui/RatingStars.jsx'
import ProductSelect from './ProductSelect.jsx'

export default function ReviewSummary({ reviews, selectedProduct, onSelectProduct }) {
  const { t } = usePreferences()
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0
  const distribution = [5, 4, 3, 2, 1].map((score) => ({
    score,
    count: reviews.filter((review) => review.rating === score).length,
  }))

  return (
    <div className="review-summary" data-reveal>
      <div className="review-summary-score">
        <label htmlFor="review-product-filter">{t('Рейтинг для')}</label>
        <ProductSelect id="review-product-filter" value={selectedProduct} onChange={onSelectProduct} emptyLabel="Все отзывы" />
        <strong>{reviews.length ? average.toFixed(1) : '—'}</strong>
        <RatingStars rating={Math.round(average)} label={t('Оценка {rating} из 5', { rating: average.toFixed(1) })} size={20} />
        <span>{t('Отзывов опубликовано: {count}', { count: reviews.length })}</span>
      </div>
      <div className="review-distribution" aria-label={t('Распределение оценок')}>
        {distribution.map(({ score, count }) => (
          <div className="review-distribution-row" key={score}>
            <span>{score} <Star size={12} fill="currentColor" aria-hidden="true" /></span>
            <span className="review-bar"><span style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }} /></span>
            <span>{count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
