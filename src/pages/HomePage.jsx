import { FLOWER_TYPES } from '../constants.js'
import BestsellersSection from '../components/home/BestsellersSection.jsx'
import CareStrip from '../components/home/CareStrip.jsx'
import CategorySection from '../components/home/CategorySection.jsx'
import EditorialSection from '../components/home/EditorialSection.jsx'
import FeaturesSection from '../components/home/FeaturesSection.jsx'
import Hero from '../components/home/Hero.jsx'
import Marquee from '../components/motion/Marquee.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function HomePage() {
  useDocumentTitle('')
  return (
    <>
      <Hero />
      <Marquee items={FLOWER_TYPES} />
      <CategorySection />
      <BestsellersSection />
      <FeaturesSection />
      <EditorialSection />
      <CareStrip />
    </>
  )
}
