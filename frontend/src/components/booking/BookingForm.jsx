import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import { requestJson } from '../../utils/api.js'
import { formatPrice, getLocalDate } from '../../utils/format.js'
import { isValidPhone } from '../../utils/phone.js'
import ConsentCheckbox from '../ui/ConsentCheckbox.jsx'
import PhoneInput from '../ui/PhoneInput.jsx'
import BookingField from './BookingField.jsx'

export default function BookingForm({ defaultProductId = '' }) {
  const { t, locale } = usePreferences()
  const { products } = useShop()
  const [status, setStatus] = useState({ message: '', kind: '' })
  const [submitting, setSubmitting] = useState(false)
  // Bumped after a successful booking to remount the form (clears controlled fields too).
  const [formVersion, setFormVersion] = useState(0)
  const reservable = products.filter((product) => product.isAvailable !== false)
  const initialProduct = reservable.some((product) => product.id === defaultProductId) ? defaultProductId : ''

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const reservation = {
      name: String(data.get('name')).trim(),
      phone: String(data.get('phone')).trim(),
      productId: String(data.get('productId')),
      quantity: Number(data.get('quantity')),
      date: String(data.get('date')),
      time: String(data.get('time')),
      wishes: String(data.get('wishes')).trim(),
      website: String(data.get('website')).trim(),
      consent: data.get('consent') === 'on',
    }
    if (!isValidPhone(reservation.phone)) {
      setStatus({ message: 'Введите номер в формате +996 700 123 456', kind: 'error' })
      return
    }
    setSubmitting(true)
    setStatus({ message: '', kind: '' })
    try {
      if (new Date(`${reservation.date}T${reservation.time}`).getTime() <= Date.now()) {
        throw new Error('Брондоо үчүн келечектеги күндү жана убакытты тандаңыз.')
      }
      const result = await requestJson('/api/reservations', {
        method: 'POST',
        body: reservation,
        fallbackError: 'Букетти брондоо ишке ашкан жок.',
      })
      setFormVersion((version) => version + 1)
      setStatus({
        message: !result.accepted || result.notificationStatus === 'sent'
          ? 'Гүлдестени брондоо сурамы кабыл алынды. Биз ырастоо үчүн сиз менен байланышабыз.'
          : 'Гүлдестени брондоо сурамы сакталды.',
        kind: 'success',
        reservationId: result.accepted && result.notificationStatus !== 'sent' ? result.reservationId : '',
      })
    } catch (error) {
      setStatus({ message: error.message, kind: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="booking-form" onSubmit={submit} data-reveal key={`${initialProduct}-${formVersion}`}>
      <BookingField id="booking-product" label={t('Гүлдесте')} note={reservable.length === 0 ? t('Азырынча брондоого жеткиликтүү гүлдесте жок.') : ''}>
        <select id="booking-product" name="productId" defaultValue={initialProduct} required disabled={reservable.length === 0}>
          <option value="" disabled>{t('Гүлдестени тандаңыз')}</option>
          {reservable.map((product) => (
            <option value={product.id} key={product.id}>{t(product.name)} — {formatPrice(product.price, locale)}</option>
          ))}
        </select>
      </BookingField>
      <BookingField id="booking-quantity" label={t('Гүлдестелердин саны')}>
        <input id="booking-quantity" name="quantity" type="number" min="1" max="20" defaultValue="1" required />
      </BookingField>
      <BookingField id="booking-name" label={t('Аты-жөнү')}>
        <input id="booking-name" name="name" type="text" autoComplete="name" placeholder={t('Атыңызды жазыңыз')} minLength="2" maxLength="100" required />
      </BookingField>
      <BookingField id="booking-phone" label={t('Телефон номери')}>
        <PhoneInput id="booking-phone" />
      </BookingField>
      <div className="booking-fields-row">
        <BookingField id="booking-date" label={t('Күнү')}>
          <input id="booking-date" name="date" type="date" min={getLocalDate()} required />
        </BookingField>
        <BookingField id="booking-time" label={t('Убактысы')}>
          <input id="booking-time" name="time" type="time" step="900" required />
        </BookingField>
      </div>
      <BookingField id="booking-wishes" label={t('Каалоо же кошумча маалымат')} hint={t('милдеттүү эмес')}>
        <textarea id="booking-wishes" name="wishes" rows="3" maxLength="1000" placeholder={t('Түсү, куттуктоо картасы же жеткирүү боюнча каалооңуз болсо жазыңыз')} />
      </BookingField>
      <ConsentCheckbox />
      <div className="booking-trap" aria-hidden="true">
        <label htmlFor="booking-website">Website</label>
        <input id="booking-website" name="website" type="text" tabIndex="-1" autoComplete="off" />
      </div>
      <button className="booking-submit button-shine" type="submit" disabled={submitting || reservable.length === 0}>
        {submitting ? t('Бронь жөнөтүлүүдө…') : t('Гүлдестени брондоо')} <ArrowRight size={16} />
      </button>
      <div className={`booking-status ${status.kind}`} role="status" aria-live="polite">
        {status.message && <p>{t(status.message)}</p>}
        {status.reservationId && (
          <p>{t('Бронь номеру: {id}. Дүкөнгө билдирүү жеткен жок, бронду дүкөн менен тактаңыз.', { id: status.reservationId })}</p>
        )}
      </div>
    </form>
  )
}
