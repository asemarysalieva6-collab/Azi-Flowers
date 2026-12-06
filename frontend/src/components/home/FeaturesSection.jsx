import { CalendarHeart, Flower2, HandHeart, Truck } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import FeatureCard from './FeatureCard.jsx'

const FEATURES = [
  { icon: Flower2, title: 'Свежие цветы каждый день', text: 'Каждый день выбираем свежие цветы и собираем букеты вручную.' },
  { icon: Truck, title: 'Бережная доставка', text: 'Доставляем по Бишкеку ежедневно с 9:00 до 00:00.' },
  { icon: CalendarHeart, title: 'Бронь на нужное время', text: 'Забронируйте букет заранее и заберите его в удобное время.' },
  { icon: HandHeart, title: 'С вниманием к деталям', text: 'Учтём пожелания по цвету, открытке и упаковке.' },
]

export default function FeaturesSection() {
  const { t } = usePreferences()
  return (
    <section className="features-section section-pad" aria-labelledby="features-title">
      <SectionHeading id="features-title" eyebrow={t('Почему AZI')} title={t('Больше, чем')} accent={t('просто букет')} />
      <div className="feature-grid">
        {FEATURES.map((feature, index) => (
          <FeatureCard key={feature.title} icon={feature.icon} title={t(feature.title)} text={t(feature.text)} index={index} />
        ))}
      </div>
    </section>
  )
}
