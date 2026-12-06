import { Minus, Plus } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function QuantityControl({ name, quantity, onDecrease, onIncrease, min = 1, max = 99 }) {
  const { t } = usePreferences()
  return (
    <div className="quantity-control" role="group" aria-label={t('Количество букетов «{name}»', { name })}>
      <button type="button" aria-label={t('Уменьшить количество «{name}»', { name })} disabled={quantity <= min} onClick={onDecrease}>
        <Minus size={13} />
      </button>
      <span key={quantity} className="quantity-value" aria-live="polite">{quantity}</span>
      <button type="button" aria-label={t('Увеличить количество «{name}»', { name })} disabled={quantity >= max} onClick={onIncrease}>
        <Plus size={13} />
      </button>
    </div>
  )
}
