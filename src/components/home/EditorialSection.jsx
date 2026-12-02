import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import aboutLilies from '../../img/лилии2.jpg'

export default function EditorialSection({ ctaTo = '/about', ctaLabel = 'Узнать AZI ближе' }) {
  const { t } = usePreferences()
  return (
    <section className="editorial" data-reveal>
      <div className="editorial-image">
        <img src={aboutLilies} alt={t('Флорист бережно собирает букет в мастерской')} loading="lazy" />
      </div>
      <div className="editorial-copy">
        <p className="eyebrow">{t('Немного о нас')}</p>
        <h2>{t('Красота —')}<br /><em>{t('в настоящем.')}</em></h2>
        <p>{t('Каждый день выбираем свежие цветы и собираем букеты вручную.')}</p>
        <Link className="button button-light" to={ctaTo}>{t(ctaLabel)} <ArrowRight size={16} /></Link>
        <span className="editorial-signature">{t('с теплом, команда azi')}</span>
      </div>
    </section>
  )
}
