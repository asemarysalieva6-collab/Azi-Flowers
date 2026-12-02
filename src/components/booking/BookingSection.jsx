import { CalendarDays, Clock3 } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import BookingForm from './BookingForm.jsx'

export default function BookingSection({ defaultProductId }) {
  const { t } = usePreferences()
  return (
    <section className="booking-section section-pad" id="booking" aria-labelledby="booking-title">
      <div className="booking-intro" data-reveal>
        <p className="eyebrow">{t('Өзүңүзгө жаккан гүлдестени тандаңыз')}</p>
        <h2 id="booking-title">{t('Гүлдестени алдын ала брондоңуз')}</h2>
        <p>{t('Керектүү гүлдестени жана санын белгилеңиз. Биз анын бар экенин текшерип, бронду ырастоо үчүн сизге чалабыз.')}</p>
        <div className="booking-promise"><CalendarDays size={18} /><span>{t('Алып кетүү күнүн жана убактысын тандаңыз')}</span></div>
        <div className="booking-promise"><Clock3 size={18} /><span>{t('Бронь дүкөн ырастагандан кийин күчүнө кирет')}</span></div>
      </div>
      <BookingForm defaultProductId={defaultProductId} />
    </section>
  )
}
