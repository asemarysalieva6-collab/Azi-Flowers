import { Truck } from 'lucide-react'
import { FREE_DELIVERY_THRESHOLD } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { formatPrice } from '../../utils/format.js'

/** Animated progress towards free delivery. */
export default function DeliveryProgress({ subtotal }) {
  const { t, locale } = usePreferences()
  const progress = Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD)
  const reached = progress >= 1

  return (
    <div className={`delivery-progress ${reached ? 'is-complete' : ''}`}>
      <p>
        <Truck size={15} aria-hidden="true" />
        {reached
          ? t('Доставка бесплатная!')
          : t('До бесплатной доставки осталось {price}', { price: formatPrice(FREE_DELIVERY_THRESHOLD - subtotal, locale) })}
      </p>
      <span className="delivery-progress-track" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </span>
    </div>
  )
}
