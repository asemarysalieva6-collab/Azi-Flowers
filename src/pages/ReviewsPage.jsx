import ReviewsSection from '../components/reviews/ReviewsSection.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function ReviewsPage() {
  useDocumentTitle('Отзывы')
  return <ReviewsSection />
}
