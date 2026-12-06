import CareStrip from '../components/home/CareStrip.jsx'
import EditorialSection from '../components/home/EditorialSection.jsx'
import FeaturesSection from '../components/home/FeaturesSection.jsx'
import PageHero from '../components/home/PageHero.jsx'
import Marquee from '../components/motion/Marquee.jsx'
import { OCCASIONS } from '../constants.js'
import { usePreferences } from '../context/PreferencesContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function AboutPage() {
  const { t } = usePreferences()
  useDocumentTitle('О нас')
  return (
    <>
      <PageHero
        eyebrow={t('Немного о нас')}
        title={t('Цветы, которые')}
        accent={t('говорят за вас.')}
        text={t('Каждый день выбираем свежие цветы и собираем букеты вручную.')}
      />
      <EditorialSection ctaTo="/catalog" ctaLabel="Выбрать букет" />
      <Marquee items={OCCASIONS} reverse />
      <FeaturesSection />
      <CareStrip />
    </>
  )
}
