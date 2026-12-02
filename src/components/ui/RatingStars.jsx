import { Star } from 'lucide-react'

export default function RatingStars({ rating, label, size = 17 }) {
  return (
    <span className="rating-stars" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} fill={star <= rating ? 'currentColor' : 'none'} aria-hidden="true" />
      ))}
    </span>
  )
}
