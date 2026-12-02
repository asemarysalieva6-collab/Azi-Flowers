import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CATEGORIES } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import CategoryCard from './CategoryCard.jsx'

export default function CategorySection() {
  const { t } = usePreferences()
  return (
    <section className="category-section section-pad" id="categories" aria-labelledby="categories-title">
      <SectionHeading id="categories-title" eyebrow={t('Найти своё')} title={t('Цветы')} accent={t('по чувству')}>
        <Link className="text-link desktop-link" to="/catalog">{t('Все букеты')} <ArrowUpRight size={15} /></Link>
      </SectionHeading>
      <div className="category-grid">
        {CATEGORIES.map((category, index) => <CategoryCard key={category.title} category={category} index={index} />)}
      </div>
      <Link className="text-link mobile-link" to="/catalog">{t('Все букеты')} <ArrowUpRight size={15} /></Link>
    </section>
  )
}
