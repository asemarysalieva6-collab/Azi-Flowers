import { SlidersHorizontal, X } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { formatProductCount } from '../../utils/format.js'

export default function CatalogToolbar({ filtersOpen, onToggleFilters, count, filtered, hasActiveFilters, onReset, searchQuery, onClearSearch }) {
  const { t, locale } = usePreferences()
  return (
    <div className="catalog-tools">
      <button
        className={`filter-toggle ${filtersOpen ? 'is-open' : ''}`}
        type="button"
        aria-expanded={filtersOpen}
        aria-controls="catalog-filters"
        onClick={onToggleFilters}
      >
        <SlidersHorizontal size={16} />
        {t('Чыпкалар')}
        {hasActiveFilters && <span className="filter-active-dot" aria-label={t('Чыпкалар колдонулду')} />}
      </button>
      {searchQuery && (
        <button className="search-chip" type="button" onClick={onClearSearch} aria-label={t('Закрыть поиск')}>
          «{searchQuery}» <X size={13} aria-hidden="true" />
        </button>
      )}
      <p className="catalog-result-count" aria-live="polite">{formatProductCount(count, locale, filtered)}</p>
      {hasActiveFilters && <button className="filter-reset" type="button" onClick={onReset}>{t('Тазалоо')}</button>}
    </div>
  )
}
