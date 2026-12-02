import { ArrowRight } from 'lucide-react'
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import { formatPrice } from '../../utils/format.js'
import DeliveryProgress from './DeliveryProgress.jsx'

export default function CartSummary({ checkoutOpen, submitting, onCheckout, onBack }) {
  const { t, locale } = usePreferences()
  const { subtotal, deliveryFee, total } = useShop()

  return (
    <div className="cart-summary">
      <DeliveryProgress subtotal={subtotal} />
      <div><span>{t('Товары')}</span><span>{formatPrice(subtotal, locale)}</span></div>
      <div><span>{t('Доставка')}</span><span>{deliveryFee === 0 ? t('Бесплатно') : formatPrice(deliveryFee, locale)}</span></div>
      <div className="cart-total"><strong>{t('Итого')}</strong><strong>{formatPrice(total, locale)}</strong></div>
      {checkoutOpen ? (
        <>
          <button className="cart-checkout" type="submit" form="order-form" disabled={submitting}>
            {submitting ? t('Отправляем заказ...') : t('Подтвердить заказ')}<ArrowRight size={16} />
          </button>
          <button className="checkout-back" type="button" onClick={onBack}>{t('Назад в корзину')}</button>
        </>
      ) : (
        <button className="cart-checkout" type="button" onClick={onCheckout}>
          {t('Перейти к оформлению')} <ArrowRight size={16} />
        </button>
      )}
      <p className="delivery-caption">{t('Бесплатная доставка от {price}. До этого — {fee}.', {
        price: formatPrice(FREE_DELIVERY_THRESHOLD, locale),
        fee: formatPrice(DELIVERY_FEE, locale),
      })}</p>
    </div>
  )
}
