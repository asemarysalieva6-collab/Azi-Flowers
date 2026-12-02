import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import ProductGrid from '../catalog/ProductGrid.jsx'
import ProductSkeleton from '../catalog/ProductSkeleton.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'

/** Home-page teaser: tagged bouquets first, then the rest, up to `limit`. */
export default function BestsellersSection({ limit = 6 }) {
  const { t } = usePreferences()
  const { products, catalogLoaded } = useShop()
  const featured = [...products]
    .sort((left, right) => Number(Boolean(right.tag)) - Number(Boolean(left.tag)))
    .slice(0, limit)

  return (
    <section className="bestsellers-section section-pad" aria-labelledby="bestsellers-title">
      <SectionHeading id="bestsellers-title" eyebrow={t('Любовь с первого взгляда')} title={t('Выбирают')} accent={t('чаще')}>
        <Link className="button button-dark button-shine" to="/catalog">{t('Весь каталог')} <ArrowRight size={16} /></Link>
      </SectionHeading>
      {catalogLoaded ? <ProductGrid products={featured} /> : <ProductSkeleton count={3} />}
    </section>
  )
}
