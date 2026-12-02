import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PetalRain from '../components/motion/PetalRain.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function NotFoundPage() {
  const { t } = usePreferences()
  useDocumentTitle('Страница не найдена')
  return (
    <section className="not-found section-pad">
      <PetalRain count={12} />
      <p className="not-found-code" aria-hidden="true">4<span>✿</span>4</p>
      <h1>{t('Страница не найдена')}</h1>
      <p>{t('Кажется, этот цветок ещё не распустился.')}</p>
      <Link className="button button-dark button-shine" to="/">{t('На главную')} <ArrowRight size={16} /></Link>
    </section>
  )
}
