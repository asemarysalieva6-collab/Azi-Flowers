import { useSearchParams } from 'react-router-dom'
import BookingSection from '../components/booking/BookingSection.jsx'
import PetalRain from '../components/motion/PetalRain.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function BookingPage() {
  const [searchParams] = useSearchParams()
  useDocumentTitle('Бронирование')
  return (
    <div className="booking-page">
      <PetalRain count={10} />
      <BookingSection defaultProductId={searchParams.get('product') || ''} />
    </div>
  )
}
