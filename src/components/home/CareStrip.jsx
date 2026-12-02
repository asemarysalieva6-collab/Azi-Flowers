import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function CareStrip() {
  const { t } = usePreferences()
  return (
    <section className="care-strip section-pad" data-reveal>
      <div>
        <p className="eyebrow">{t('Журнал AZI')}</p>
        <h2>{t('Для цветов не нужен повод')}</h2>
      </div>
      <p>{t('Небольшие советы по уходу, сезонные заметки и истории цветов — от наших флористов.')}</p>
      <Link className="round-arrow" to="/journal" aria-label={t('Читать журнал')}><ArrowUpRight size={18} /></Link>
    </section>
  )
}
