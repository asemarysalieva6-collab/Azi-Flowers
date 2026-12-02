import { usePreferences } from '../../context/PreferencesContext.jsx'
import { formatPrice } from '../../utils/format.js'

/** Dual-thumb price slider with a highlighted selected range. */
export default function PriceRangeFilter({ min, max, value, onChange }) {
  const { t, locale } = usePreferences()
  const [low, high] = value
  const span = Math.max(1, max - min)
  const startPercent = ((low - min) / span) * 100
  const endPercent = ((high - min) / span) * 100

  return (
    <div className="price-filter">
      <div className="price-filter-heading">
        <span>{t('Баасы')}</span>
        <strong>{formatPrice(low, locale)} – {formatPrice(high, locale)}</strong>
      </div>
      <div className="price-range" style={{ '--start': `${startPercent}%`, '--end': `${endPercent}%` }}>
        <span className="price-range-fill" aria-hidden="true" />
        <label className="sr-only" htmlFor="min-price">{t('Минималдуу баа')}</label>
        <input
          id="min-price"
          type="range"
          min={min}
          max={max}
          step="100"
          value={low}
          aria-valuetext={`${t('Минималдуу баа')} ${formatPrice(low, locale)}`}
          onChange={(event) => onChange([Math.min(Number(event.target.value), high), high])}
        />
        <label className="sr-only" htmlFor="max-price">{t('Максималдуу баа')}</label>
        <input
          id="max-price"
          type="range"
          min={min}
          max={max}
          step="100"
          value={high}
          aria-valuetext={`${t('Максималдуу баа')} ${formatPrice(high, locale)}`}
          onChange={(event) => onChange([low, Math.max(Number(event.target.value), low)])}
        />
      </div>
      <div className="price-bounds"><span>{formatPrice(min, locale)}</span><span>{formatPrice(max, locale)}</span></div>
    </div>
  )
}
