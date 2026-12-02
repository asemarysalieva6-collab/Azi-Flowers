import { usePreferences } from '../../context/PreferencesContext.jsx'
import ConsentCheckbox from '../ui/ConsentCheckbox.jsx'
import PhoneInput from '../ui/PhoneInput.jsx'
import DeliveryTimePicker from './DeliveryTimePicker.jsx'

/** Delivery details; submitted by the button in CartSummary via form="order-form". */
export default function CheckoutForm({ onSubmit, error, customer }) {
  const { t } = usePreferences()
  return (
    <form id="order-form" className="order-form" onSubmit={onSubmit}>
      <h3>{t('Данные для доставки')}</h3>
      {customer && <p className="checkout-account">{t('Заказ от аккаунта')} <strong>{customer.email}</strong></p>}
      <label className="checkout-field">
        <span>{t('Имя и фамилия')}</span>
        <input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required defaultValue={customer?.name ?? ''} />
      </label>
      <label className="checkout-field" htmlFor="checkout-phone">
        <span>{t('Телефон номери')}</span>
        <PhoneInput id="checkout-phone" defaultValue={customer?.phone ?? ''} />
      </label>
      <label className="checkout-field">
        <span>{t('Адрес доставки')}</span>
        <textarea name="address" autoComplete="street-address" minLength={5} maxLength={300} rows={2} required />
      </label>
      <DeliveryTimePicker />
      <label className="checkout-field">
        <span>{t('Комментарий к заказу')}</span>
        <textarea name="notes" maxLength={500} rows={2} placeholder={t('Текст открытки, ориентир, имя получателя')} />
      </label>
      <ConsentCheckbox />
      <input className="order-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="order-error" role="alert">{error}</p>
    </form>
  )
}
