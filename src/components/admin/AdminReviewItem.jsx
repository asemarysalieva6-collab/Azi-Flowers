import { Star } from 'lucide-react'
import ConfirmButton from '../ui/ConfirmButton.jsx'
import { showDate } from './adminLabels.js'

const STATUS_LABELS = { pending: 'На проверке', published: 'Опубликован', rejected: 'Отклонён' }

export default function AdminReviewItem({ review, productName, onStatusChange, onDelete }) {
  return (
    <article className={`admin-entry review-status-${review.status}`}>
      <div className="admin-entry-head">
        <div>
          <h3>{review.name}</h3>
          <span className="post-meta">{productName} · {showDate(review.createdAt)}</span>
        </div>
        <span className="admin-stars" aria-label={`Оценка ${review.rating} из 5`}>
          {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={14} fill={star <= review.rating ? 'currentColor' : 'none'} aria-hidden="true" />)}
        </span>
      </div>
      <p className="admin-review-text">{review.text}</p>
      {review.photos?.length > 0 && (
        <div className="review-entry-photos">
          {review.photos.map((source, index) => <img key={index} src={source} alt="Фото из отзыва" />)}
        </div>
      )}
      <div className="post-meta">
        <span className="status-pill">{STATUS_LABELS[review.status] || review.status}</span>
        {review.tags?.length > 0 && ` · ${review.tags.join(', ')}`}
        {review.verifiedBuyer && ' · Проверенный покупатель'}
      </div>
      <div className="post-actions">
        {review.status !== 'published' && <button type="button" className="approve" onClick={() => onStatusChange(review, 'published')}>Опубликовать</button>}
        {review.status !== 'rejected' && <button type="button" onClick={() => onStatusChange(review, 'rejected')}>Отклонить</button>}
        <ConfirmButton onConfirm={() => onDelete(review)}>Удалить</ConfirmButton>
      </div>
    </article>
  )
}
