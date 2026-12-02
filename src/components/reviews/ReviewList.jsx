import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Lightbox from '../ui/Lightbox.jsx'
import ReviewCard from './ReviewCard.jsx'

export default function ReviewList({ reviews, showToolbar = true }) {
  const { t } = usePreferences()
  const [sort, setSort] = useState('newest')
  const [photosOnly, setPhotosOnly] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState('')

  const visible = reviews
    .filter((review) => !photosOnly || review.photos?.length > 0)
    .sort((left, right) => (sort === 'highest' ? right.rating - left.rating : 0) || right.createdAt.localeCompare(left.createdAt))

  return (
    <>
      {showToolbar && (
        <div className="reviews-toolbar">
          <h3>{t('Отзывы покупателей')}</h3>
          <label><input type="checkbox" checked={photosOnly} onChange={(event) => setPhotosOnly(event.target.checked)} />{t('Только с фото')}</label>
          <label className="reviews-sort">
            {t('Сортировка')}
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">{t('Сначала новые')}</option>
              <option value="highest">{t('С высокой оценкой')}</option>
            </select>
          </label>
        </div>
      )}
      {visible.length === 0
        ? <EmptyState icon="✿" title={t('Пока нет опубликованных отзывов.')} />
        : <div className="review-list">{visible.map((review, index) => (
          <ReviewCard key={review.id} review={review} index={index} onOpenPhoto={setLightboxPhoto} />
        ))}</div>}
      <Lightbox src={lightboxPhoto} alt={t('Увеличенное фото отзыва')} onClose={() => setLightboxPhoto('')} />
    </>
  )
}
