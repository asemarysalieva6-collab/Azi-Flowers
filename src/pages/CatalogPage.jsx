import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CatalogFilters from '../components/catalog/CatalogFilters.jsx'
import CatalogToolbar from '../components/catalog/CatalogToolbar.jsx'
import ProductGrid from '../components/catalog/ProductGrid.jsx'
import ProductSkeleton from '../components/catalog/ProductSkeleton.jsx'
import PageHero from '../components/home/PageHero.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { FILTER_PARAMS } from '../constants.js'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { useShop } from '../context/ShopContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { priceCeil, priceFloor } from '../utils/format.js'

export default function CatalogPage() {
  const { t } = usePreferences()
  const { products, catalogLoaded, searchQuery, setSearchQuery } = useShop()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [priceSelection, setPriceSelection] = useState(null)
  useDocumentTitle('Букеты')

  const bounds = products.length ? [priceFloor(products), priceCeil(products)] : [0, 0]
  const price = [
    Math.max(bounds[0], priceSelection?.[0] ?? bounds[0]),
    Math.min(bounds[1], priceSelection?.[1] ?? bounds[1]),
  ]
  // URL params are the source of truth for category filters (shareable links).
  const filterValues = Object.fromEntries(Object.entries(FILTER_PARAMS).map(([key, config]) => {
    const value = searchParams.get(key) || ''
    return [key, config.options.includes(value) ? value : '']
  }))
  const query = searchQuery.trim().toLowerCase()

  const visible = products.filter((product) =>
    (!query || [product.name, product.detail, product.tag].filter(Boolean).some((value) => t(value).toLowerCase().includes(query))) &&
    product.price >= price[0] && product.price <= price[1] &&
    Object.entries(filterValues).every(([key, value]) => !value || FILTER_PARAMS[key].matches(product, value)))

  const hasActiveFilters = price[0] !== bounds[0] || price[1] !== bounds[1] || Object.values(filterValues).some(Boolean)

  function setFilter(key, value) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true })
  }

  function reset() {
    setPriceSelection(null)
    setSearchParams({}, { replace: true })
  }

  return (
    <>
      <PageHero
        eyebrow={t('Любовь с первого взгляда')}
        title={t('Все')}
        accent={t('букеты')}
        text={t('Собираем букеты с настроением и доставляем их бережно — прямо в ваш особенный момент.')}
      />
      <section className="bestsellers-section catalog-page section-pad" id="catalog" aria-label={t('Букеты')}>
        <CatalogToolbar
          filtersOpen={filtersOpen}
          onToggleFilters={() => setFiltersOpen((open) => !open)}
          count={visible.length}
          filtered={Boolean(query || hasActiveFilters)}
          hasActiveFilters={hasActiveFilters}
          onReset={reset}
          searchQuery={searchQuery.trim()}
          onClearSearch={() => setSearchQuery('')}
        />
        <CatalogFilters
          open={filtersOpen}
          bounds={bounds}
          price={price}
          onPriceChange={setPriceSelection}
          values={filterValues}
          onChange={setFilter}
        />
        {!catalogLoaded ? <ProductSkeleton count={6} /> : visible.length > 0 ? <ProductGrid products={visible} /> : (
          <EmptyState icon="❀" title={t('Эч нерсе табылган жок')}>
            <button className="button button-dark" type="button" onClick={() => { reset(); setSearchQuery('') }}>{t('Тазалоо')}</button>
          </EmptyState>
        )}
      </section>
    </>
  )
}
