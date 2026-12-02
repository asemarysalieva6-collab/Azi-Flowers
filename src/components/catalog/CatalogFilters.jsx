import { COLORS, FLOWER_TYPES, OCCASIONS, SIZE_FORMATS } from '../../constants.js'
import PriceRangeFilter from './PriceRangeFilter.jsx'
import SelectFilter from './SelectFilter.jsx'

const SELECTS = [
  { key: 'flower', id: 'flower-filter', label: 'Гүлдүн түрү', allLabel: 'Бардык түрлөрү', options: FLOWER_TYPES },
  { key: 'occasion', id: 'occasion-filter', label: 'Себеби / майрам', allLabel: 'Бардык учурлар', options: OCCASIONS },
  { key: 'size', id: 'size-filter', label: 'Өлчөмү / форматы', allLabel: 'Бардык өлчөмдөр', options: SIZE_FORMATS },
  { key: 'color', id: 'color-filter', label: 'Түсү', allLabel: 'Бардык түстөр', options: COLORS },
]

export default function CatalogFilters({ open, bounds, price, onPriceChange, values, onChange }) {
  return (
    <div className={`catalog-filters ${open ? 'is-open' : ''}`} id="catalog-filters">
      <PriceRangeFilter min={bounds[0]} max={bounds[1]} value={price} onChange={onPriceChange} />
      {SELECTS.map((select) => (
        <SelectFilter
          key={select.key}
          id={select.id}
          label={select.label}
          allLabel={select.allLabel}
          options={select.options}
          value={values[select.key] || ''}
          onChange={(value) => onChange(select.key, value)}
        />
      ))}
    </div>
  )
}
