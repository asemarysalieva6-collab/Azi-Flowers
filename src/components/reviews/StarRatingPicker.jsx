import { Star } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function StarRatingPicker({ value, onChange }) {
  const { t } = usePreferences()
  const [hover, setHover] = useState(0)
  const shown = hover || value

  return (
    <fieldset className="review-rating-picker">
      <legend>{t('Ваша оценка')}</legend>
      <div onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            type="button"
            key={score}
            className={score <= shown ? 'is-selected' : ''}
            style={{ '--i': score }}
            aria-label={t('Оценка {rating} из 5', { rating: score })}
            aria-pressed={value === score}
            onMouseEnter={() => setHover(score)}
            onFocus={() => setHover(score)}
            onBlur={() => setHover(0)}
            onClick={() => onChange(score)}
          ><Star size={27} fill={score <= shown ? 'currentColor' : 'none'} /></button>
        ))}
      </div>
    </fieldset>
  )
}
