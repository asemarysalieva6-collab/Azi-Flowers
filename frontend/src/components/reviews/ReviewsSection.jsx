import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import useReviews from '../../hooks/useReviews.js'
import SectionHeading from '../ui/SectionHeading.jsx'
import ReviewForm from './ReviewForm.jsx'
import ReviewList from './ReviewList.jsx'
import ReviewSummary from './ReviewSummary.jsx'

export default function ReviewsSection() {
  const { t } = usePreferences()
  const { reviews, error } = useReviews()
  const [selectedProduct, setSelectedProduct] = useState('')
  const [submittedReviews, setSubmittedReviews] = useState([])
  const combinedReviews = [
    ...reviews,
    ...submittedReviews.filter((submitted) => !reviews.some((review) => review.id === submitted.id)),
  ]
  const matching = combinedReviews.filter((review) => !selectedProduct || review.productId === selectedProduct)

  return (
    <section className="reviews-section section-pad" id="reviews" aria-labelledby="reviews-title">
      <SectionHeading id="reviews-title" eyebrow={t('Впечатления покупателей')} title={t('Отзывы')} accent={`& ${t('рейтинг')}`} />
      <ReviewSummary reviews={matching} selectedProduct={selectedProduct} onSelectProduct={setSelectedProduct} />
      <ReviewForm onSubmitted={(review) => setSubmittedReviews((current) => [review, ...current.filter((item) => item.id !== review.id)])} />
      {error ? <p className="review-form-error" role="alert">{error}</p> : <ReviewList reviews={matching} />}
    </section>
  )
}
