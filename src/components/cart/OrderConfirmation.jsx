import { ArrowRight, Check, MessageCircle } from 'lucide-react'
import { TELEGRAM_URL } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function OrderConfirmation({ order, onContinue }) {
  const { t } = usePreferences()
  return (
    <div className="order-confirmation" role="status" aria-live="polite">
      <span className="order-confirmation-icon"><Check size={26} /></span>
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => <i key={index} style={{ '--i': index }} />)}
      </div>
      <h3>{t('Заказ принят')}</h3>
      <p>{t('Номер заказа: {id}', { id: order.id })}</p>
      {order.notificationStatus === 'sent' ? (
        <p>{t('Заказ отправлен магазину. Мы свяжемся с вами для подтверждения.')}</p>
      ) : (
        <div className="order-notification-warning">
          <p>{t('Заказ сохранён на сайте, но магазин пока не получил уведомление. Напишите нам в Telegram, указав номер заказа.')}</p>
          <a href={TELEGRAM_URL} target="_blank" rel="noreferrer">
            <MessageCircle size={16} aria-hidden="true" />{t('Написать в Telegram')}
          </a>
        </div>
      )}
      <button className="cart-checkout" type="button" onClick={onContinue}>
        {t('Продолжить покупки')}<ArrowRight size={16} />
      </button>
    </div>
  )
}
